window.pixelBatch("6611-mono",[
function(){
const quilted_down_mitten_mono = (() => {
  // もこもこキルトの赤い手袋 12fps・48コマ
  const W = 156;
  const K = 0xff1a1010;
  const P = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(W * W);
  const tmp = new Uint32Array(W * W);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

  function dot(arr, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= W - 4 && iy <= W - 4) arr[iy * W + ix] = c;
  }

  function disc(arr, cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) dot(arr, x, y, c);
      }
    }
  }

  // Always clear full tmp only inside exact tracked dirty bounds or full pass in init
  function stamp(arr, x0, y0, x1, y1, r) {
    const xa = Math.max(3, Math.floor(x0) - r), xb = Math.min(W - 4, Math.ceil(x1) + r);
    const ya = Math.max(3, Math.floor(y0) - r), yb = Math.min(W - 4, Math.ceil(y1) + r);
    const r2 = r * r + 0.3;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const idx = y * W + x;
        if (tmp[idx]) { arr[idx] = tmp[idx]; continue; }
        let hit = false;
        for (let dy = -r; dy <= r && !hit; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < W && ny < W && tmp[ny * W + nx]) { hit = true; break; }
          }
        }
        if (hit) arr[idx] = K;
      }
    }
    for (let y = ya; y <= yb; y++) tmp.fill(0, y * W + xa, y * W + xb + 1);
  }

  // Pre-bake each cozy quilted puffer mitten once during init for razor-fast deterministic animation!
  function bakeMitten(cx, cy, side, tilt) {
    const layer = new Uint32Array(W * W);
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    tmp.fill(0);
    for (let ly = -44; ly <= 22; ly++) {
      for (let lx = -24; lx <= 24; lx++) {
        const dMain = Math.hypot(lx / 21.0, (ly + 10) / 31.5);
        const tdx = (lx - (-side * 17.5)) / 10.8;
        const tdy = (ly - 1.5) / 14.2;
        const dThumb = Math.hypot(tdx, tdy);
        if (dMain > 1.0 && dThumb > 1.0) continue;

        const bafflePhase = ((ly + 36) / 14.5) % 1;
        const seam = bafflePhase < 0.13 || bafflePhase > 0.87;
        const puff = Math.sin(bafflePhase * Math.PI);

        let tone;
        if (dThumb < 1.0 && lx * (-side) > 8 && ly > -12 && ly < 16) {
          tone = 0.22 + (1 - Math.abs(tdy)) * -0.14 + (side < 0 ? tdx * 0.2 : -tdx * 0.2);
          if (tdy > 0.45) tone += 0.34;
        } else {
          const u = lx / 21.0;
          tone = 0.40 - puff * 0.28 + u * 0.18 * (side < 0 ? 1 : -1) + (side > 0 ? 0.12 : 0);
          if (seam) tone = 0.88;
          else if (u < -0.18 && puff > 0.62 && ly < 10) tone = 0.02;
          if (Math.abs(lx - (-side * 11.5)) < 1.2 && ly > -10 && ly < 16) tone = 0.92;
        }
        const wx = Math.round(cx + lx * cos - ly * sin);
        const wy = Math.round(cy + lx * sin + ly * cos);
        dot(tmp, wx, wy, dth(wx, wy) < clamp(tone, 0.0, 0.92) ? K : P);
      }
    }
    stamp(layer, 3, 3, W - 4, W - 4, 3);

    // Fluffy scalloped white sherpa fleece cuff
    tmp.fill(0);
    const cuffPts = [
      [-19, 17], [-11, 14], [-3, 15], [5, 14], [13, 15], [19, 18],
      [21, 27], [18, 35], [11, 38], [2, 37], [-6, 39], [-14, 37], [-20, 33], [-21, 24]
    ];
    for (let i = 0; i < cuffPts.length; i++) {
      const [px, py] = cuffPts[i];
      disc(tmp, cx + px * cos - py * sin, cy + px * sin + py * cos, 7.2, P);
    }
    for (let ly = 16; ly <= 38; ly++) {
      for (let lx = -21; lx <= 21; lx++) {
        const wx = Math.round(cx + lx * cos - ly * sin);
        const wy = Math.round(cy + lx * sin + ly * cos);
        const under = ly > 31;
        const curl = ((lx + 24) % 7 === 0 && Math.abs(ly - 25) < 4) || ((lx + 20) % 9 === 0 && ly > 28);
        const shade = under ? 0.24 : 0.04;
        dot(tmp, wx, wy, (curl || dth(wx, wy) < shade) ? K : P);
      }
    }
    stamp(layer, 3, 3, W - 4, W - 4, 2);
    return layer;
  }

  const leftMitten = bakeMitten(52, 74, -1, -0.14);
  const rightMitten = bakeMitten(104, 74, 1, 0.14);

  function blitShift(src, dy) {
    const y0 = Math.max(3, 16 - dy), y1 = Math.min(W - 4, 140 - dy);
    for (let y = y0; y <= y1; y++) {
      const dstRow = (y + dy) * W;
      const srcRow = y * W;
      for (let x = 10; x < W - 10; x++) {
        const c = src[srcRow + x];
        if (c) buf[dstRow + x] = c;
      }
    }
  }

  function drawSnowflake(cx, cy, r) {
    if (r < 2) return;
    const ir = Math.round(r);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI;
      const dx = Math.cos(a) * ir, dy = Math.sin(a) * ir;
      const steps = Math.ceil(ir * 2);
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        dot(tmp, cx - dx + dx * 2 * f, cy - dy + dy * 2 * f, P);
      }
    }
    stamp(buf, cx - ir - 2, cy - ir - 2, cx + ir + 2, cy + ir + 2, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const u = t / 48;
    const phase = u * Math.PI * 2;
    buf.fill(0);
    tmp.fill(0);

    const bobL = Math.round(Math.sin(phase) * 3.0);
    const bobR = Math.round(Math.sin(phase + 0.85) * 3.0);

    // Dangling braided mittens cord connecting wrists
    for (let i = 0; i <= 32; i++) {
      const f = i / 32;
      const x = 52 + f * 52;
      const y = 112 + bobL * (1 - f) + bobR * f + Math.sin(f * Math.PI) * 18;
      disc(tmp, x, y, 2.2, (i % 2 === 0) ? P : K);
    }
    stamp(buf, 44, 104, 112, 144, 1);

    blitShift(leftMitten, bobL);
    blitShift(rightMitten, bobR);

    // Delicate 6-pointed engraved snowflakes floating gently down around the pair
    const f1 = u;
    const f2 = (u + 0.45) % 1;
    const f3 = (u + 0.78) % 1;
    drawSnowflake(24 + Math.sin(f1 * Math.PI * 2) * 3, 22 + f1 * 48, 5.5 + Math.sin(f1 * Math.PI) * 1.5);
    drawSnowflake(132 - Math.sin(f2 * Math.PI * 2) * 4, 28 + f2 * 52, 4.8 + Math.sin(f2 * Math.PI) * 1.5);
    drawSnowflake(79 + Math.sin(f3 * Math.PI * 2) * 5, 18 + f3 * 22, 4.0 * Math.sin(f3 * Math.PI) + 1.5);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return quilted_down_mitten_mono;
},
function(){
const matcha_bamboo_whisk_cup_mono = (() => {
  // 泡立つ抹茶の黒い茶碗 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const view = new Uint32Array(img.data.buffer);
  const bowlBase = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);
  const mask = new Uint32Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function put(arr, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= N - 4 && iy <= N - 4) arr[iy * N + ix] = c;
  }

  function disc(arr, cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(arr, x, y, c);
      }
    }
  }

  function stamp(arr, x0, y0, x1, y1, r) {
    const xa = Math.max(3, x0 - r), xb = Math.min(N - 4, x1 + r);
    const ya = Math.max(3, y0 - r), yb = Math.min(N - 4, y1 + r);
    const r2 = r * r + 0.3;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const idx = y * N + x;
        if (mask[idx]) { arr[idx] = mask[idx]; continue; }
        let hit = false;
        for (let dy = -r; dy <= r && !hit; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < N && ny < N && mask[ny * N + nx]) { hit = true; break; }
          }
        }
        if (hit) arr[idx] = K;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * N + xa, y * N + xb + 1);
  }

  const cx = 71;

  // Bake handcrafted Kuro-raku black ceramic chawan tea bowl into `bowlBase`
  function buildBowl() {
    // 1. Unglazed rough stoneware foot ring (kodai)
    for (let y = 120; y <= 133; y++) {
      const v = (y - 120) / 13;
      const half = 25 - v * 2;
      for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) {
        const u = (x - cx) / half;
        const grit = hash(x >> 1, y >> 1) > 0.78;
        const tone = 0.44 + (u + 0.4) * 0.28 + (grit ? 0.28 : 0);
        mask[y * N + x] = dth(x, y) < clamp(tone, 0.14, 0.88) ? K : W;
      }
    }
    stamp(bowlBase, cx - 28, 118, cx + 28, 135, 3);

    // 2. Plump hand-thrown bowl wall with rich kiln-glaze sheen & organic raku dimples
    for (let y = 58; y <= 125; y++) {
      const v = (y - 58) / 67;
      // Wide rounded chawan profile tapering gently to foot
      const wobble = Math.sin(v * 9.5) * 1.1;
      const half = v < 0.55
        ? 47 + Math.sin((v / 0.55) * Math.PI * 0.5) * 3.5 + wobble
        : 50.5 * Math.cos(((v - 0.55) / 0.45) * Math.PI * 0.34) + wobble;
      for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) {
        const u = (x - cx) / half;
        // Dark matte ceramic glaze — NEVER flat black! Show wheel grooves, sheen, and earthy specks
        const throwRing = Math.sin(y * 0.55 + Math.sin(x * 0.12) * 0.9) > 0.65;
        const crossH = ((x + y) % 5 === 0) && u > 0.25 && u < 0.74;
        let tone = 0.58 + u * 0.14 + v * 0.08;
        // Glossy curved kiln reflection bands along left wall!
        if (u > -0.78 && u < -0.44 && v > 0.14 && v < 0.68) {
          tone = Math.abs(u + 0.61) < 0.09 ? 0.02 : 0.20;
        }
        // Subtle warm bounce-light reflection along right lower ceramic curve
        if (u > 0.72 && v > 0.25 && v < 0.72) tone -= 0.26;
        // Subtle vertical potter's glaze drip near right front
        if (Math.abs(u - 0.28) < 0.1 && v > 0.15 && v < 0.6) tone -= 0.24;
        if (throwRing && u > -0.42 && u < 0.72) tone += 0.20;
        if (crossH) tone += 0.10;
        // Bare iron-rich clay flecks peeking along lower skirt
        if (v > 0.76 && hash(x >> 1, y >> 1) > 0.70) tone = 0.30;
        mask[y * N + x] = dth(x, y) < clamp(tone, 0.04, 0.85) ? K : P_OR_W(tone);
      }
    }
    stamp(bowlBase, cx - 54, 56, cx + 54, 127, 3);

    // 3. Thick undulating hand-molded ceramic rim lip (wide oval)
    for (let y = 40; y <= 76; y++) {
      for (let x = cx - 50; x <= cx + 50; x++) {
        const outD = Math.hypot((x - cx) / 48.5, (y - 58) / 16.5);
        const inD = Math.hypot((x - cx) / 41.5, (y - 58) / 12.2);
        if (outD > 1.0) continue;
        if (inD > 1.0) {
          // Rim lip: sunlit crisp upper highlight edge so bowl mouth separates unmistakably
          const tone = (y < 52 && x < cx + 22) ? 0.08 : (y > 63 ? 0.52 : 0.28);
          mask[y * N + x] = dth(x, y) < tone ? K : W;
        }
      }
    }
    stamp(bowlBase, cx - 51, 38, cx + 51, 78, 2);
  }
  function P_OR_W() { return W; }
  buildBowl();

  // Draw bamboo tea whisk / scoop handle leaning casually out the upper-right rim
  function drawWhiskHandle(arr, bob) {
    const ax = 0.52, ay = -0.854;
    const nx = -0.854, ny = -0.52;
    const ox = 104, oy = 56 + bob;
    for (let y = 18; y <= 68; y++) {
      for (let x = 90; x <= 136; x++) {
        const dx = x - ox, dy = y - oy;
        const s = dx * ax + dy * ay;
        const p = dx * nx + dy * ny;
        if (s < -4 || s > 40) continue;
        const hw = s > 34 ? 5.6 - (s - 34) * 0.45 : 5.0;
        if (Math.abs(p) > hw) continue;
        const node = Math.abs(s - 18) < 1.1 || Math.abs(s - 32) < 1.1;
        const fiber = Math.abs(p - 1.5) < 0.7;
        let tone = 0.14 + clamp((hw - p) / (hw * 2), 0, 1) * 0.42;
        if (p > 1.8) tone = 0.02;
        if (node) tone = 0.94;
        else if (fiber) tone += 0.22;
        mask[y * N + x] = dth(x, y) < clamp(tone, 0, 0.9) ? K : W;
      }
    }
    stamp(arr, 88, 14, 138, 70, 2);
  }

  function drawSteam(arr, bx, by, p) {
    for (let i = 0; i <= 14; i++) {
      const f = i / 14;
      const sx = bx + Math.sin(f * Math.PI * 2 + p * Math.PI * 2) * 3.0;
      const sy = by - f * 21 - p * 8;
      if (sy < 8 || sy > 52) continue;
      const r = (1 - Math.abs(f - 0.35)) * 2.1 + 0.5;
      disc(mask, sx, sy, r, W);
    }
    stamp(arr, bx - 9, by - 32, bx + 9, by + 4, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const u = t / 48;
    const phase = u * Math.PI * 2;
    buf.set(bowlBase);

    // Animated whisked foamy matcha green tea surface inside the oval mouth
    for (let y = 46; y <= 70; y++) {
      for (let x = cx - 41; x <= cx + 41; x++) {
        const dx = (x - cx) / 41.2;
        const dy = (y - 58) / 12.2;
        const r = Math.hypot(dx, dy);
        if (r > 1.0) continue;
        // Creamy swirling micro-foam in center transitioning to darker tea rim
        const swirl = Math.sin(Math.atan2(dy, dx) * 2 + r * 6 - phase);
        let tone = 0.08 + r * r * 0.42 + (swirl > 0.45 ? 0.14 : 0);
        if (r < 0.45) tone = 0.05; // bright creamy whisked froth peak!
        if (r > 0.88) tone = 0.68; // darker green tea meniscus at rim
        // Fine bubbly froth pores
        const bubble = hash(x >> 1, y >> 1) > 0.85 && r > 0.25 && r < 0.85;
        buf[y * N + x] = (dth(x, y) < clamp(tone, 0, 0.85) || bubble) ? K : W;
      }
    }

    // Subtle floating froth bubble rings drifting along the tea swirl
    for (let k = 0; k < 5; k++) {
      const a = phase + k * 1.25;
      const bx = Math.round(cx + Math.cos(a) * (12 + (k & 1) * 10));
      const by = Math.round(58 + Math.sin(a) * (3.5 + (k & 1) * 2.5));
      put(buf, bx, by, K);
      put(buf, bx + 1, by, W);
    }

    // Bamboo whisk handle leaning out upper-right rim (gentle cozy settle bob)
    drawWhiskHandle(buf, Math.round(Math.sin(phase) * 1.2));

    // Slender curling black-rimmed white steam wisps ascending softly
    drawSteam(buf, 54, 42, u);
    drawSteam(buf, 74, 38, (u + 0.5) % 1);

    view.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return matcha_bamboo_whisk_cup_mono;
},
function(){
const clockwork_tin_duck_mono = (() => {
  // ねじ巻きブリキの黄色いアヒル 12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

  function dot(arr, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) arr[iy * S + ix] = c;
  }

  function oval(arr, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) dot(arr, x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function line(arr, x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      oval(arr, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, r, r, c);
    }
  }

  function stamp(arr, x0, y0, x1, y1, r) {
    const xa = Math.max(3, x0 - r), xb = Math.min(S - 4, x1 + r);
    const ya = Math.max(3, y0 - r), yb = Math.min(S - 4, y1 + r);
    const r2 = r * r + 0.3;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const idx = y * S + x;
        if (tmp[idx]) { arr[idx] = tmp[idx]; continue; }
        let hit = false;
        for (let dy = -r; dy <= r && !hit; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && tmp[ny * S + nx]) { hit = true; break; }
          }
        }
        if (hit) arr[idx] = K;
      }
    }
    for (let y = ya; y <= yb; y++) tmp.fill(0, y * S + xa, y * S + xb + 1);
  }

  // Spinning stamped-steel wind-up key jutting from duck's back
  function drawWindupKey(arr, ox, oy, spinCos) {
    // Key shaft
    for (let y = oy - 4; y <= oy + 4; y++) {
      for (let x = ox - 13; x <= ox + 4; x++) {
        tmp[y * S + x] = dth(x, y) < (y > oy ? 0.56 : 0.14) ? K : W;
      }
    }
    // Foreshortened bow loop rotating around horizontal shaft!
    const bowH = Math.max(4, Math.abs(spinCos) * 16.5);
    const kx = ox - 20;
    for (let y = Math.floor(oy - bowH - 2); y <= Math.ceil(oy + bowH + 2); y++) {
      for (let x = kx - 10; x <= kx + 10; x++) {
        const dy = y - oy;
        const dTop = Math.hypot((x - kx) / 8.5, (dy + bowH * 0.5) / (bowH * 0.52 + 1.5));
        const dBot = Math.hypot((x - kx) / 8.5, (dy - bowH * 0.5) / (bowH * 0.52 + 1.5));
        if (dTop > 1.0 && dBot > 1.0) continue;
        // Cut out hollow bow eyelets when viewed broadside
        if (Math.abs(spinCos) > 0.35 && (dTop < 0.45 || dBot < 0.45)) continue;
        const shade = (dy > 0 ? 0.42 : 0.12) + (Math.abs(x - kx) > 5 ? 0.2 : 0);
        dot(tmp, x, y, dth(x, y) < clamp(shade, 0.04, 0.8) ? K : W);
      }
    }
    stamp(arr, ox - 34, oy - 22, ox + 6, oy + 22, 2);
  }

  // Flat painted tin webbed foot
  function drawFoot(arr, fx, fy, swing) {
    const cx = fx + swing;
    oval(tmp, cx + 5, fy + 2, 13, 5.5, (x, y, u, v) => {
      const tone = 0.28 + v * 0.4 + (u > 0.4 ? 0.15 : 0);
      return dth(x, y) < clamp(tone, 0.06, 0.85) ? K : W;
    });
    // Ankle peg
    for (let y = fy - 12; y <= fy; y++) {
      for (let x = cx - 4; x <= cx + 3; x++) {
        tmp[y * S + x] = dth(x, y) < (x > cx ? 0.68 : 0.24) ? K : W;
      }
    }
    stamp(arr, cx - 12, fy - 13, cx + 21, fy + 10, 2);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const u = t / 48;
    const phase = u * Math.PI * 2;
    buf.fill(0);

    // Joyful waddle rhythm (2 brisk steps per 48 frames!)
    const stepPhase = phase * 2;
    const bobY = Math.round(Math.abs(Math.sin(stepPhase)) * -3.5);
    const tiltShift = Math.sin(stepPhase) * 2.0;

    // 1. Rear webbed foot first
    drawFoot(buf, 82, 126, Math.round(-Math.sin(stepPhase) * 8));

    // 2. Spinning wind-up key behind back!
    drawWindupKey(buf, 48, 86 + bobY, Math.cos(phase * 2));

    // 3. Plump retro yellow tin duck body (bright sunlit enamel woodcut value!)
    const bx = 76 + Math.round(tiltShift * 0.5), by = 92 + bobY;
    oval(tmp, bx, by, 34, 26, (x, y, u, v) => {
      // Smooth enamel shading: mostly pure luminous paper on top, soft Bayer warm shade underneath
      let tone = 0.0;
      if (v > 0.18) tone = (v - 0.18) * 0.58 + (u < 0 ? -u * 0.12 : 0);
      if (u < -0.58 && v < 0.3) tone = Math.max(tone, 0.24);
      // Tin mold seam line curving subtly across belly
      if (Math.abs(u * 0.3 + v - 0.45) < 0.04) tone = 0.45;
      // Classic bright curved specular enamel highlight
      if (v > -0.68 && v < -0.35 && u > -0.3 && u < 0.35) tone = 0.0;
      return dth(x, y) < clamp(tone, 0.0, 0.78) ? K : W;
    });
    // Cute upturned duck tail
    for (let y = by - 22; y <= by + 4; y++) {
      for (let x = bx - 44; x <= bx - 22; x++) {
        const dx = (x - (bx - 28)) / 15;
        const dy = (y - (by - 10)) / 12;
        if (dx * dx + dy * dy <= 1.0 && y < by + 2) {
          tmp[y * S + x] = dth(x, y) < (y > by - 4 ? 0.34 : 0.04) ? K : W;
        }
      }
    }
    // Smooth connecting chest/neck bridge between head and plump body
    oval(tmp, bx + 18, by - 22, 16, 18, (x, y, u, v) => {
      const tone = u < -0.35 ? 0.16 : 0.0;
      return dth(x, y) < tone ? K : W;
    });
    // Round head facing right + cute tuft feather on crown
    const hx = 96 + Math.round(tiltShift * 0.6), hy = 52 + bobY;
    oval(tmp, hx, hy, 24, 22, (x, y, u, v) => {
      let tone = 0.0;
      if (v > 0.32) tone = (v - 0.32) * 0.50;
      if (u < -0.55) tone = Math.max(tone, 0.18 + v * 0.2);
      if (u > -0.45 && u < 0.1 && v > -0.75 && v < -0.45) tone = 0.0;
      return dth(x, y) < clamp(tone, 0.0, 0.72) ? K : W;
    });
    // Cute curved feather tuft atop head
    oval(tmp, hx - 7, hy - 23, 6.5, 4.5, W);
    oval(tmp, hx - 2, hy - 26, 4.5, 6.0, W);
    stamp(buf, 28, 20, 128, 126, 3);

    // 4. Molded tin wing with embossed scalloped feathers & rivet dots
    const wx = bx - 5, wy = by - 1;
    oval(tmp, wx, wy, 23, 14.5, (x, y, u, v) => {
      const feather = Math.sin(u * 11.0) * 0.14;
      let tone = 0.14 + Math.max(0, v + 0.16 + feather) * 0.56;
      if (v < -0.35 && u < 0.4) tone = 0.0;
      return dth(x, y) < clamp(tone, 0.0, 0.78) ? K : W;
    });
    stamp(buf, wx - 25, wy - 17, wx + 25, wy + 17, 2);
    // Tiny stamped tin rivets on wing rim
    dot(buf, wx + 15, wy - 3, K);
    dot(buf, wx - 15, wy - 3, K);
    // Subtle stippled cheek spot
    oval(buf, hx + 4, hy + 8, 5.5, 3.5, (x, y) => dth(x, y) < 0.28 ? K : 0);

    // 5. Flat cheerful orange-equivalent tin bill pointing right
    oval(tmp, hx + 25, hy + 4, 12, 6.5, (x, y, u, v) => {
      const tone = v > 0.2 ? 0.65 : 0.28 + (u > 0.3 ? 0.18 : 0);
      return dth(x, y) < clamp(tone, 0.08, 0.85) ? K : W;
    });
    stamp(buf, hx + 11, hy - 5, hx + 40, hy + 13, 2);
    line(buf, hx + 18, hy + 4, hx + 33, hy + 5, 0.6, K);

    // 6. Cute glossy dark button eye
    oval(buf, hx + 8, hy - 4, 5.5, 6.2, K);
    oval(buf, hx + 9.5, hy - 6, 2.0, 2.0, W);

    // 7. Front webbed foot
    drawFoot(buf, 86, 128, Math.round(Math.sin(stepPhase) * 9));

    // 8. Tiny playful waddle puffs popping behind marching feet
    const p1 = (t % 24) / 24;
    if (p1 < 0.7) {
      const px = 42 - p1 * 14, py = 128 - p1 * 8;
      oval(tmp, px, py, 3.2 - p1 * 2, 2.4 - p1 * 1.4, W);
      stamp(buf, Math.floor(px - 6), Math.floor(py - 6), Math.ceil(px + 6), Math.ceil(py + 6), 1);
    }

    view.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockwork_tin_duck_mono;
},
function(){
const stained_glass_suncatcher_mono = (() => {
  // ステンドグラスの青い小鳥飾り 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const view = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function dot(arr, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= N - 4 && iy <= N - 4) arr[iy * N + ix] = c;
  }

  function disc(arr, cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) dot(arr, x, y, c);
      }
    }
  }

  function seg(arr, x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      disc(arr, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, r, c);
    }
  }

  function fillPane(arr, pts, mode) {
    let minY = N, maxY = 0;
    for (const q of pts) { minY = Math.min(minY, q[1]); maxY = Math.max(maxY, q[1]); }
    for (let y = Math.max(3, Math.floor(minY)); y <= Math.min(N - 4, Math.ceil(maxY)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(3, Math.round(xs[i])); x <= Math.min(N - 4, Math.round(xs[i + 1])); x++) {
          let c = W;
          // Distinct stained-glass mosaic pane textures so lead came shines!
          if (mode === "light") {
            const glint = ((x + y) % 11 === 0) || ((x + y) % 11 === 1);
            c = glint ? W : (dth(x, y) < 0.14 ? K : W);
          } else if (mode === "mid") {
            const glint = (x + y) % 12 < 2;
            c = glint ? W : (dth(x, y) < 0.36 ? K : W);
          } else if (mode === "hatch") {
            const line = ((x - y) % 4 + 4) % 4 === 0;
            c = line ? K : (dth(x, y) < 0.18 ? K : W);
          } else if (mode === "deep") {
            const glint = (x + y) % 13 === 0;
            c = glint ? W : (dth(x, y) < 0.68 ? K : W);
          } else if (mode === "bright") {
            c = dth(x, y) < 0.04 ? K : W;
          }
          arr[y * N + x] = c;
        }
      }
    }
    // Thick dark lead-came solder borders outlining every glass pane!
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      seg(arr, a[0], a[1], b[0], b[1], 1.25, K);
    }
  }

  function stamp(arr, x0, y0, x1, y1, r) {
    const xa = Math.max(3, x0 - r), xb = Math.min(N - 4, x1 + r);
    const ya = Math.max(3, y0 - r), yb = Math.min(N - 4, y1 + r);
    const r2 = r * r + 0.3;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const idx = y * N + x;
        if (tmp[idx]) { arr[idx] = tmp[idx]; continue; }
        let edge = false;
        for (let dy = -r; dy <= r && !edge; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < N && ny < N && tmp[ny * N + nx]) { edge = true; break; }
          }
        }
        if (edge) arr[idx] = K;
      }
    }
    for (let y = ya; y <= yb; y++) tmp.fill(0, y * N + xa, y * N + xb + 1);
  }

  function drawSparkle(arr, cx, cy, r) {
    if (r < 2) return;
    const ir = Math.round(r);
    for (let i = -ir; i <= ir; i++) { dot(tmp, cx + i, cy, W); dot(tmp, cx, cy + i, W); }
    dot(tmp, cx - 1, cy - 1, W); dot(tmp, cx + 1, cy + 1, W);
    dot(tmp, cx - 1, cy + 1, W); dot(tmp, cx + 1, cy - 1, W);
    stamp(arr, Math.floor(cx - ir - 2), Math.floor(cy - ir - 2), Math.ceil(cx + ir + 2), Math.ceil(cy + ir + 2), 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    buf.fill(0);

    // Gentle pendulum sway around top metal hanging ring (78, 22)
    const pivX = 78, pivY = 22;
    const ang = Math.sin(phase) * 0.06;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const rot = (pts) => pts.map(([px, py]) => {
      const dx = px - pivX, dy = py - pivY;
      return [pivX + dx * cos - dy * sin, pivY + dx * sin + dy * cos];
    });

    // Hanging delicate chain links from jump ring down to bird's back
    const chainEnd = rot([[78, 54]])[0];
    for (let k = 0; k < 3; k++) {
      const cy = pivY + 10 + k * 8.5;
      const cx = pivX + (chainEnd[0] - pivX) * ((k + 1) / 3.5);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        dot(buf, cx + Math.cos(a) * (k % 2 ? 2.8 : 1.8), cy + Math.sin(a) * 4.2, K);
      }
    }
    // Metallic top jump ring
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      disc(buf, pivX + Math.cos(a) * 7.0, pivY + Math.sin(a) * 7.0, 1.6, K);
      disc(buf, pivX + Math.cos(a) * 7.0, pivY + Math.sin(a) * 7.0, 0.6, W);
    }

    // Faceted stained-glass bluebird panes (flying gracefully up-right!)
    const panes = [
      // Fanning layered wing feathers (upper-left)
      { pts: [[64, 62], [26, 40], [42, 30], [74, 50]], mode: "bright" },
      { pts: [[62, 69], [20, 56], [26, 40], [64, 62]], mode: "light" },
      { pts: [[60, 76], [24, 72], [20, 56], [62, 69]], mode: "hatch" },
      { pts: [[62, 82], [34, 86], [26, 72], [60, 76]], mode: "mid" },
      // Sleek body chest & back mosaic panes
      { pts: [[74, 50], [98, 46], [96, 70], [64, 62]], mode: "mid" },
      { pts: [[64, 62], [96, 70], [84, 94], [60, 76]], mode: "deep" },
      { pts: [[96, 70], [112, 70], [100, 94], [84, 94]], mode: "hatch" },
      { pts: [[60, 76], [84, 94], [68, 104], [52, 92]], mode: "light" },
      // Slender fanning tail feathers (down-left)
      { pts: [[52, 92], [24, 112], [32, 94], [60, 76]], mode: "mid" },
      { pts: [[52, 92], [38, 124], [24, 112]], mode: "deep" },
      // Bird head & pointed glass beak (facing right!)
      { pts: [[96, 70], [98, 46], [118, 46], [118, 66]], mode: "deep" },
      { pts: [[118, 49], [134, 54], [118, 61]], mode: "bright" }
    ];
    for (const p of panes) fillPane(buf, rot(p.pts), p.mode);

    // Bright glass bead eye
    const eye = rot([[108, 54]])[0];
    disc(buf, eye[0], eye[1], 3.2, W);
    disc(buf, eye[0] + 0.5, eye[1], 1.5, K);

    // Dangling teardrop faceted crystal prism hanging underneath (lags slightly behind sway!)
    const lagAng = Math.sin(phase - 0.55) * 0.09;
    const attach = rot([[76, 98]])[0];
    const px = attach[0] + Math.sin(lagAng) * 20;
    const py = attach[1] + Math.cos(lagAng) * 20;
    seg(buf, attach[0], attach[1], px, py - 9, 0.9, K);
    fillPane(buf, [[px, py - 9], [px + 8, py + 4], [px, py + 15], [px - 8, py + 4]], "bright");
    // Internal crystal facet lines
    seg(buf, px, py - 9, px, py + 15, 0.65, K);
    seg(buf, px - 8, py + 4, px + 8, py + 4, 0.65, K);

    // Scattering prismatic starlight glints twinkling around the suncatcher!
    const s1 = Math.max(0, Math.sin(phase));
    const s2 = Math.max(0, Math.sin(phase + 2.0));
    const s3 = Math.max(0, Math.sin(phase + 4.1));
    const s4 = Math.max(0, Math.sin(phase + 1.1));
    if (s1 > 0.25) drawSparkle(buf, 126, 36, 2.5 + s1 * 5.5);
    if (s2 > 0.25) drawSparkle(buf, 26, 32, 2.5 + s2 * 5.0);
    if (s3 > 0.25) drawSparkle(buf, 122, 108, 2.5 + s3 * 5.0);
    if (s4 > 0.35) drawSparkle(buf, 30, 126, 2.0 + s4 * 4.5);

    view.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stained_glass_suncatcher_mono;
},
function(){
const wooden_bocce_ball_set_mono = (() => {
  // 芝生に転がる木製ボッチャ球 12fps・48コマ
  const W = 156;
  const K = 0xff1a1010;
  const P = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const lawnBase = new Uint32Array(W * W);
  const buf = new Uint32Array(W * W);
  const mask = new Uint32Array(W * W);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function dot(arr, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= W - 4 && iy <= W - 4) arr[iy * W + ix] = c;
  }

  function disc(arr, cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) dot(arr, x, y, c);
      }
    }
  }

  function stamp(arr, x0, y0, x1, y1, r) {
    const xa = Math.max(3, x0 - r), xb = Math.min(W - 4, x1 + r);
    const ya = Math.max(3, y0 - r), yb = Math.min(W - 4, y1 + r);
    const r2 = r * r + 0.3;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const idx = y * W + x;
        if (mask[idx]) { arr[idx] = mask[idx]; continue; }
        let edge = false;
        for (let dy = -r; dy <= r && !edge; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < W && ny < W && mask[ny * W + nx]) { edge = true; break; }
          }
        }
        if (edge) arr[idx] = K;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * W + xa, y * W + xb + 1);
  }

  // Bake rounded oval lawn patch island with mowed turf stripes & earth rim
  function buildLawn() {
    for (let y = 66; y <= 122; y++) {
      for (let x = 14; x <= 142; x++) {
        const dx = (x - 78) / 61;
        const dy = (y - 92) / 22;
        const topOval = dx * dx + dy * dy <= 1.0;
        const botLip = dx * dx + Math.pow((y - 98) / 22, 2) <= 1.0 && y > 91;
        if (!topOval && !botLip) continue;
        if (!topOval || y > 106) {
          // Dark earthy soil side rim under turf
          const tone = 0.72 + (x > 88 ? 0.14 : 0) + (y > 112 ? 0.12 : 0);
          mask[y * W + x] = dth(x, y) < clamp(tone, 0.2, 0.92) ? K : P;
        } else {
          // Alternating mowed grass stripes with delicate tuft marks
          const mowed = ((Math.floor((x + y * 0.4) / 14)) & 1) === 0;
          const tuft = ((x + y * 3) % 11 === 0) && (y % 4 === 0);
          const tone = (mowed ? 0.16 : 0.30) + (dy > 0.3 ? 0.16 : 0) + (tuft ? 0.34 : 0);
          mask[y * W + x] = dth(x, y) < clamp(tone, 0.08, 0.74) ? K : P;
        }
      }
    }
    stamp(lawnBase, 12, 64, 144, 124, 3);

    // Crisp lush grass blade tufts peeking around the oval lawn perimeter!
    const blades = [
      [21, 86], [26, 80], [34, 75], [46, 72], [62, 70], [78, 69],
      [94, 70], [110, 72], [122, 76], [130, 81], [135, 88],
      [30, 108], [125, 108]
    ];
    for (const [bx, by] of blades) {
      dot(lawnBase, bx, by, K);
      dot(lawnBase, bx - 1, by - 2, K);
      dot(lawnBase, bx - 2, by - 4, K);
      dot(lawnBase, bx + 1, by - 3, K);
      dot(lawnBase, bx + 2, by - 5, K);
      dot(lawnBase, bx, by - 1, P);
      dot(lawnBase, bx + 1, by - 2, P);
    }
  }
  buildLawn();

  // Draw a striped glossy painted wooden bocce ball with rolling 3D sphere stripe rotation!
  function drawStripedBall(arr, cx, cy, r, rotAngle, darkBase) {
    const cosR = Math.cos(rotAngle), sinR = Math.sin(rotAngle);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const u = (x - cx) / r, v = (y - cy) / r;
        const r2 = u * u + v * v;
        if (r2 > 1.0) continue;
        const z = Math.sqrt(Math.max(0, 1 - r2));
        // Rotate horizontal X/Z around Y axis to simulate real rolling ball!
        const rx = u * cosR + z * sinR;
        const isStripe = Math.abs(rx) < 0.24;
        const lit = clamp(-0.46 * u - 0.56 * v + 0.68 * z, 0, 1);
        let tone;
        if (isStripe) {
          // Crisp contrasting equatorial wooden stripe
          tone = darkBase ? 0.08 + (1 - lit) * 0.34 : 0.68 + (1 - lit) * 0.22;
        } else {
          // Painted wood shell tone (red ~ heavier mid-dark, blue ~ light-mid balanced)
          tone = darkBase ? 0.56 - lit * 0.34 : 0.34 - lit * 0.26;
          if (Math.hypot(u + 0.36, v + 0.38) < 0.22) tone = 0.0; // crisp varnish sheen dot!
        }
        // Subtle wood-grain stipple
        if (!isStripe && Math.sin(v * 14 + rx * 3) > 0.85) tone += 0.1;
        dot(mask, x, y, dth(x, y) < clamp(tone, 0.0, 0.90) ? K : P);
      }
    }
    stamp(arr, Math.floor(cx - r - 2), Math.floor(cy - r - 2), Math.ceil(cx + r + 2), Math.ceil(cy + r + 2), 2);
  }

  function drawShadow(arr, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (Math.hypot((x - cx) / rx, (y - cy) / ry) <= 1.0 && dth(x, y) < 0.58) {
          dot(arr, x, y, K);
        }
      }
    }
  }

  function drawTapSpark(arr, cx, cy, p) {
    if (p <= 0) return;
    const len = 3 + p * 6;
    for (const [dx, dy] of [[0, -1], [-0.7, -0.7], [0.7, -0.7], [0, 1]]) {
      const steps = Math.ceil(len);
      for (let i = 0; i <= steps; i++) {
        dot(mask, cx + dx * (2 + i), cy + dy * (2 + i), P);
      }
    }
    stamp(arr, Math.floor(cx - 12), Math.floor(cy - 12), Math.ceil(cx + 12), Math.ceil(cy + 12), 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    buf.set(lawnBase);

    // Steady blue-striped ball on right-back
    drawShadow(buf, 110, 91, 17, 5);
    drawStripedBall(buf, 110, 74, 18.5, -0.45, false);

    // Red-striped ball rolls smoothly right across grass to stop snugly beside white pallino!
    const xStart = 35, xStop = 61;
    let rollP = 0;
    if (t < 18) {
      const f = t / 18;
      rollP = 1 - Math.pow(1 - f, 2.2);
    } else if (t < 33) {
      rollP = 1.0;
    } else {
      const f = (t - 33) / 15;
      rollP = 0.5 + 0.5 * Math.cos(f * Math.PI);
    }
    const redX = xStart + (xStop - xStart) * rollP;
    const redY = 77 + rollP * 5;
    const redRot = ((redX - xStart) / 18.5) * 2.2;

    // Ground contact shadows first
    drawShadow(buf, 83, 98, 9.5, 3.2);
    drawShadow(buf, redX, redY + 17, 17, 4.8);

    // Rolling red-striped wooden ball
    drawStripedBall(buf, redX, redY, 18.5, redRot, true);

    // Small crisp snowy white target pallino jack ball
    for (let y = 82; y <= 100; y++) {
      for (let x = 73; x <= 93; x++) {
        const u = (x - 83) / 8.8, v = (y - 91) / 8.8;
        if (u * u + v * v > 1.0) continue;
        const tone = (u + v > 0.65) ? 0.36 : 0.0;
        mask[y * W + x] = dth(x, y) < tone ? K : P;
      }
    }
    stamp(buf, 72, 80, 94, 102, 2);

    // Tiny crisp "tock!" ping sparkle right when the red ball stops next to the white pallino!
    if (t >= 18 && t <= 27) {
      drawTapSpark(buf, 76, 75, Math.sin(((t - 18) / 9) * Math.PI));
    }

    // Little rolling turf dust puffs behind moving red ball
    if (t > 1 && t < 15) {
      const f = t / 15;
      disc(mask, redX - 20 - f * 6, redY + 13 - f * 5, 2.5 * (1 - f * 0.5), P);
      stamp(buf, Math.floor(redX - 32), Math.floor(redY + 2), Math.ceil(redX - 10), Math.ceil(redY + 22), 1);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_bocce_ball_set_mono;
},
function(){
const wooden_kalimba_thumb_mono = (() => {
  // 親指で弾く木製カリンバ　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  function bayerVal(x, y) {
    return BAYER[((y & 3) << 2) | (x & 3)];
  }
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function roundedRectDist(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  // Bake static carved mahogany resonance box, bevels, bridges, and soundhole
  const cx = 78;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      // Gently tapered trapezoid box wider near bottom like classic kalimba
      const tY = clamp((y - 31) / 108, 0, 1);
      const halfW = 46 + tY * 4.5 + Math.sin(tY * Math.PI) * 1.4;
      const dOuter = roundedRectDist(x, y, cx, 85, halfW, 54, 13);
      if (dOuter > 0.2) continue;

      const idx = y * S + x;
      // Outer engraved ink rim (slightly thicker on shadow bottom/right)
      const rim = (y > 122 || x > 118) ? 3.1 : 2.6;
      if (dOuter > -rim) {
        base[idx] = INK;
        continue;
      }

      // Top tilted plane (narrow chamfer showing lid thickness)
      const topLidEdge = 42 + Math.abs(x - cx) * 0.025;
      if (y < topLidEdge) {
        const u = clamp((x - 30) / 96, 0, 1);
        const v = clamp((y - 31) / 11, 0, 1);
        let d = 1.6 + u * 3.8 + (1 - v) * 1.4;
        // Flowing horizontal grain across top lid
        const grain = Math.sin(y * 1.35 + Math.sin(x * 0.09) * 1.8);
        if (grain > 0.72) d += 3.2;
        if (v < 0.25) d = 0.0; // bright top edge highlight
        if (y > topLidEdge - 2.0) d = 16; // crisp bevel crease
        base[idx] = bayerVal(x, y) < d ? INK : PAPER;
        continue;
      }

      // Lower front lip bevel
      if (y > 129) {
        const v = clamp((y - 129) / 11, 0, 1);
        const u = clamp((x - 25) / 106, 0, 1);
        let d = 9.0 + v * 5.2 + u * 2.0;
        if (y < 131.5) d = 16;
        else if (y < 133.2 && x < 108) d = 4.0;
        // Diagonal woodcut shadow hatch on base apron
        if (((x + y) & 3) === 0 && v > 0.25) d += 3.0;
        base[idx] = bayerVal(x, y) < d ? INK : PAPER;
        continue;
      }

      // Left & right sculpted side bevels for real wooden thickness
      const sideInset = Math.abs(x - cx) / halfW;
      const inBevelR = x > cx && sideInset > 0.85;
      const inBevelL = x < cx && sideInset > 0.87;

      // Soundhole with stepped inlaid rosette ring
      const shx = x - cx;
      const shy = y - 101;
      const shR = Math.hypot(shx, shy);
      if (shR < 21.5) {
        if (shR < 15.2) {
          // Deep recessed acoustic cavity (lit inner rim at bottom-right)
          const innerLit = Math.hypot(shx + 2.5, shy + 2.5);
          if (innerLit > 14.5 && shx > 1 && shy > 1) {
            base[idx] = bayerVal(x, y) < 6 ? INK : PAPER;
          } else {
            const cav = 13.5 + (15.2 - shR) * 0.4;
            base[idx] = bayerVal(x, y) < cav ? INK : PAPER;
          }
          continue;
        }
        // Decorative carved rosette ring around hole
        if (shR < 17.2 || shR > 19.8) {
          base[idx] = INK;
        } else {
          const ang = Math.atan2(shy, shx);
          const tick = Math.sin(ang * 20) > 0.2;
          base[idx] = tick ? INK : PAPER;
        }
        continue;
      }

      // Soundboard face: rich warm woodcut mahogany grain & volume shading
      const u = clamp((x - 28) / 100, 0, 1);
      const v = clamp((y - 39) / 90, 0, 1);
      // Warm mid-tone: brighter upper-left, richer lower-right
      let dens = 2.8 + u * 3.8 + v * 3.4;

      // Sculpted wood grain lines curving subtly around the soundhole
      const warp = Math.exp(-(shR * shR) / 900) * Math.sign(shx || 1) * 6.5;
      const gx = x + warp + Math.sin(y * 0.085 + u * 2.1) * 2.6;
      const woodWave = Math.sin(gx * 0.62) + Math.sin(gx * 1.45 + y * 0.03) * 0.45;
      if (woodWave > 0.92) dens += 5.5;
      else if (woodWave > 0.68) dens += 2.2;
      else if (woodWave < -0.9) dens -= 2.2;

      // Soft ambient shadow cast directly beneath soundhole
      if (shR >= 21.5 && shR < 26 && shy > 0) {
        dens += (26 - shR) * 0.7;
      }
      // Subtle engraved vertical corner panel line
      if (inBevelL) {
        if (sideInset < 0.895) dens = 0.8;
        else dens = Math.max(dens, 4.0 + v * 2.2);
      } else if (inBevelR) {
        if (sideInset < 0.875) dens = 15.5;
        else dens = Math.max(dens, 9.2 + v * 3.2);
      }
      // Carved lower decorative border line above lip
      if (y > 125.5 && y < 127.5 && Math.abs(x - cx) < halfW - 9) {
        dens = 15.5;
      }
      // Tiny hand-stippled wood pore flecks
      if (hash2(x, y >> 1) > 0.94 && u > 0.15) dens += 3.5;

      base[idx] = bayerVal(x, y) < dens ? INK : PAPER;
    }
  }

  // Bake horizontal wooden backstop, shiny saddle bar, and riveted pressure bar
  function putBase(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) base[yi * S + xi] = c;
  }
  function baseRect(x0, y0, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        putBase(x0 + i, y0 + j, fn(x0 + i, y0 + j, i, j));
      }
    }
  }

  // Upper wooden bridge rail
  baseRect(34, 41, 88, 7, (x, y, i, j) => {
    if (j === 0 || j === 6 || i === 0 || i === 87) return INK;
    if (j === 1) return PAPER;
    return bayerVal(x, y) < 8 + (j * 0.8) ? INK : PAPER;
  });
  // Lower metal saddle bar beneath pressure clamp
  baseRect(33, 55, 90, 6, (x, y, i, j) => {
    if (j === 0 || j === 5 || i === 0 || i === 89) return INK;
    if (j === 1 || j === 2) return PAPER;
    return ((x + y) & 1) === 0 ? INK : PAPER;
  });
  // 5 rivets / screws along wooden pressure bar
  const screwXs = [41, 59, 78, 97, 115];
  for (const sx of screwXs) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.1) {
          let c = PAPER;
          if (d > 2.0) c = INK;
          else if (Math.abs(dx - dy) < 0.7 && d < 1.8) c = INK;
          putBase(sx + dx, 45 + dy, c);
        }
      }
    }
  }
  // Tiny carved side pegs / decorative dot inlays near bottom corners
  for (const [px, py] of [[42, 120], [114, 120]]) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.3) putBase(px + dx, py + dy, d > 1.3 ? INK : PAPER);
      }
    }
  }

  // Nine steel tines (classic fanned kalimba layout)
  const tines = [
    { x: 40, len: 31, phase: 0.0 },
    { x: 49, len: 39, phase: 1.6 },
    { x: 59, len: 47, phase: 3.1 },
    { x: 68, len: 55, phase: 4.5 },
    { x: 78, len: 63, phase: 0.8 },
    { x: 88, len: 55, phase: 2.3 },
    { x: 97, len: 47, phase: 3.9 },
    { x: 107, len: 39, phase: 5.2 },
    { x: 116, len: 31, phase: 1.2 }
  ];

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = c;
  }

  function drawTine(tx, len, vib, glow) {
    const yStart = 46;
    const yEnd = yStart + len;
    const half = 3;
    // Soft shadow under tine shifted right-down onto box
    for (let y = yStart + 3; y <= yEnd + 2; y++) {
      const f = (y - yStart) / len;
      const sx = tx + f * vib + 2;
      plot(sx + half + 1, y, INK);
      if (y > yEnd - 1) {
        for (let dx = -half + 1; dx <= half + 1; dx++) plot(sx + dx, y + 1, INK);
      }
    }
    // Steel tine body with rounded tip and engraved metallic reflection
    for (let y = yStart; y <= yEnd; y++) {
      const f = (y - yStart) / len;
      const off = f * f * vib;
      const tipCut = y > yEnd - 2 ? (y === yEnd ? 2 : 1) : 0;
      const xCenter = tx + off;
      for (let dx = -half + tipCut; dx <= half - tipCut; dx++) {
        const px = Math.round(xCenter + dx);
        const isEdge = dx === -half + tipCut || dx === half - tipCut || y === yEnd || y === yStart;
        if (isEdge) {
          plot(px, y, INK);
        } else if (dx === -half + tipCut + 1) {
          plot(px, y, PAPER); // crisp left steel glint
        } else if (glow && y > yEnd - 10) {
          plot(px, y, PAPER);
        } else if (dx === half - tipCut - 1) {
          plot(px, y, bayerVal(px, y) < 10 ? INK : PAPER);
        } else {
          // Subtle diagonal brushed steel sheen
          const band = Math.sin(y * 0.25 + (glow ? 1.5 : 0));
          plot(px, y, band > 0.35 && bayerVal(px, y) < 6 ? INK : PAPER);
        }
      }
    }
    // Crisp black ink vibration brackets when plucked
    if (Math.abs(vib) > 1.1) {
      const tipX = Math.round(tx + vib);
      for (let k = 0; k < 2; k++) {
        const vy = yEnd - 4 - k * 6;
        plot(tipX - 6 - k, vy - 1, INK);
        plot(tipX - 7 - k, vy, INK);
        plot(tipX - 6 - k, vy + 1, INK);
        plot(tipX + 6 + k, vy - 1, INK);
        plot(tipX + 7 + k, vy, INK);
        plot(tipX + 6 + k, vy + 1, INK);
      }
    }
  }

  function sparkle(x, y, r) {
    if (r < 2) return;
    x = Math.round(x);
    y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(x + i, y - 1, INK);
      plot(x + i, y + 1, INK);
      plot(x - 1, y + i, INK);
      plot(x + 1, y + i, INK);
    }
    plot(x - r - 1, y, INK);
    plot(x + r + 1, y, INK);
    plot(x, y - r - 1, INK);
    plot(x, y + r + 1, INK);
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) plot(x + i, y + j, PAPER);
    }
    for (let i = -r; i <= r; i++) {
      plot(x + i, y, PAPER);
      plot(x, y + i, PAPER);
    }
  }

  function drawNote(nx, ny, sizeMode) {
    nx = Math.round(nx);
    ny = Math.round(ny);
    const stemH = sizeMode ? 11 : 8;
    // Black halo for crisp visibility over wood or air
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx * 0.7 + dy * dy <= 5.2) plot(nx + dx, ny + dy, INK);
      }
    }
    // White inner note head dot
    plot(nx - 1, ny, PAPER);
    plot(nx, ny - 1, PAPER);
    plot(nx, ny, PAPER);
    // Stem
    for (let j = 0; j < stemH; j++) {
      plot(nx + 2, ny - j, INK);
      plot(nx + 3, ny - j, INK);
    }
    // White inner highlight on head/flag
    plot(nx + 4, ny - stemH + 1, INK);
    plot(nx + 5, ny - stemH + 2, INK);
    plot(nx + 6, ny - stemH + 3, INK);
    plot(nx + 5, ny - stemH + 3, PAPER);
    plot(nx + 4, ny - stemH + 2, PAPER);
    plot(nx + 6, ny - stemH + 4, INK);
    plot(nx + 7, ny - stemH + 5, INK);
    plot(nx + 5, ny - stemH + 4, INK);
  }

  function pulse(t, start, peak, end) {
    if (t < start || t > end) return 0;
    if (t < peak) return (t - start) / (peak - start);
    return (end - t) / (end - peak);
  }

  // Alternating pluck schedule across the 48-frame loop
  const plucks = [
    { ti: 4, start: 0 },
    { ti: 2, start: 8 },
    { ti: 6, start: 16 },
    { ti: 3, start: 24 },
    { ti: 5, start: 32 },
    { ti: 1, start: 40 }
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    out.set(base);

    for (let i = 0; i < tines.length; i++) {
      const tn = tines[i];
      let vib = 0;
      let glow = false;
      for (const p of plucks) {
        if (p.ti !== i) continue;
        const dt = (t - p.start + 48) % 48;
        if (dt < 12) {
          const damp = 1 - dt / 12;
          vib = Math.sin(dt * 2.1) * 2.8 * damp;
          glow = dt < 5;
        }
      }
      drawTine(tn.x, tn.len, vib, glow);
    }

    // Rising engraved sound notes floating from upper center (kept safely inside y >= 15)
    for (let k = 0; k < 2; k++) {
      const ph = ((t + k * 24) % 48) / 48;
      if (ph < 0.72) {
        const u = ph / 0.72;
        const nx = 78 + (k === 0 ? -7 : 9) + Math.sin(u * Math.PI * 2 + k) * 5;
        const ny = 31 - u * 11;
        if (ny >= 17) drawNote(nx, ny, k === 0);
      }
    }

    // Crisp glinting tone sparkles near plucked tines & soundhole
    const sp1 = pulse((t + 4) % 48, 0, 4, 14);
    if (sp1 > 0.25) sparkle(78, 96, Math.round(6 * sp1));
    const sp2 = pulse((t + 26) % 48, 0, 4, 12);
    if (sp2 > 0.25) sparkle(98, 86, Math.round(5 * sp2));
    const sp3 = pulse((t + 14) % 48, 0, 3, 10);
    if (sp3 > 0.25) sparkle(56, 82, Math.round(5 * sp3));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_kalimba_thumb_mono;
},
function(){
const iridescent_abalone_shell_mono = (() => {
  // 虹色に輝くアワビの貝殻素材　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  // Precomputed per-pixel basin map: >0 means inside glossy mother-of-pearl bowl
  const basinDepth = new Float32Array(S * S);
  const basinAngle = new Float32Array(S * S);
  const basinU = new Float32Array(S * S);
  const basinV = new Float32Array(S * S);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  function bayerVal(x, y) {
    return BAYER[((y & 3) << 2) | (x & 3)];
  }
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  // Organic ear-shaped abalone contour matching 16bit pose (wide top-right, curled tip lower-left)
  function shellSDF(x, y) {
    // Rotate into shell local axes (~-22 deg tilt)
    const dx = x - 78;
    const dy = y - 79;
    const ca = 0.927, sa = -0.375;
    const lx = dx * ca - dy * sa;
    const ly = dx * sa + dy * ca;
    // Asymmetric pear/ear bulge: wider right side, tapered hook lower-left
    const t = clamp((lx + 60) / 120, 0, 1);
    const widthScale = 0.56 + 0.52 * Math.pow(t, 0.72) + Math.sin(t * Math.PI) * 0.14;
    const curveY = Math.sin(t * Math.PI * 1.15) * 9 - (1 - t) * 5;
    // Slight scalloped fluted wave along the outer rim
    const ang = Math.atan2(ly - curveY, lx);
    const flute = Math.sin(ang * 13 + t * 2) * 1.8 + Math.cos(ang * 7) * 1.2;
    const rx = 59 + flute;
    const ry = 46 * widthScale + flute * 0.65;
    const qx = (lx - 1) / rx;
    const qy = (ly - curveY) / ry;
    return (Math.hypot(qx, qy) - 1) * 44;
  }

  // Respiratory pore positions tucked neatly inside the upper-left pearl shoulder
  const pores = [
    [39, 71],
    [48, 60],
    [59, 51],
    [72, 44],
    [86, 40]
  ];

  // Bake outer calcified shell crust, thick pearly lip, underside drop thickness, and pores
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const idx = y * S + x;
      const d = shellSDF(x, y);
      if (d > 1.2) {
        // Lower-right thick exterior shell belly shadow rim (classic abalone bowl depth)
        const dShift = shellSDF(x - 6, y - 9);
        if (dShift < 0.8 && x > 32 && y > 62) {
          if (dShift > -2.4 || d > 10.5) {
            base[idx] = INK;
          } else {
            // Ribbed stony outer shell crust texture with woodcut cross-hatching
            const rib = Math.sin(x * 0.45 - y * 0.35);
            let dens = 9.5 + (d * 0.45);
            if (rib > 0.55) dens += 4.5;
            if (((x + y) & 3) === 0) dens += 2.5;
            base[idx] = bayerVal(x, y) < dens ? INK : PAPER;
          }
        }
        continue;
      }

      // Outer 2.8px black woodcut contour
      if (d > -2.8) {
        base[idx] = INK;
        continue;
      }

      // Fluted thick pearlescent rim band (d in [-12, -2.8])
      if (d > -11.5) {
        const ang = Math.atan2(y - 79, x - 78);
        const ridge = Math.sin(ang * 24 + d * 0.15);
        // Brighter upper-left lip catching overhead light, shaded lower-right lip
        const light = clamp(1 - ((x - 78) * 0.008 + (y - 79) * 0.009 + 0.38), 0, 1);
        let dens = (1 - light) * 6.5 + 1.5;
        if (ridge > 0.55) dens += 4.8;
        if (d < -9.5) dens = 15.5; // crisp inner rim lip ridge
        else if (d > -4.6 && light > 0.4) dens = 0.0;
        base[idx] = bayerVal(x, y) < dens ? INK : PAPER;
        continue;
      }

      // Inside mother-of-pearl bowl! Mark for fast per-frame iridescent sheen rendering
      basinDepth[idx] = clamp((-d - 11.5) / 28, 0.01, 1.0);
      basinAngle[idx] = Math.atan2(y - 82, x - 80);
      basinU[idx] = (x - 78) / 52;
      basinV[idx] = (y - 79) / 42;
      base[idx] = PAPER;
    }
  }

  // Bake inner rim respiratory holes strictly inside the shell interior
  for (const [px, py] of pores) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const xi = px + dx, yi = py + dy;
        if (xi < 3 || yi < 3 || xi >= S - 3 || yi >= S - 3) continue;
        if (shellSDF(xi, yi) > -3.5) continue;
        const dist = Math.hypot(dx * 0.9, dy * 1.15);
        if (dist < 2.2) {
          base[yi * S + xi] = INK;
          basinDepth[yi * S + xi] = 0;
        } else if (dist < 3.4) {
          base[yi * S + xi] = (dx + dy < 0) ? PAPER : INK;
          basinDepth[yi * S + xi] = 0;
        }
      }
    }
  }

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = c;
  }

  function sparkle(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(x + i, y - 1, INK);
      plot(x + i, y + 1, INK);
      plot(x - 1, y + i, INK);
      plot(x + 1, y + i, INK);
    }
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) plot(x + i, y + j, PAPER);
    }
    for (let i = -r; i <= r; i++) {
      plot(x + i, y, PAPER);
      plot(x, y + i, PAPER);
    }
  }

  function pulse(t, start, peak, end) {
    if (t < start || t > end) return 0;
    if (t < peak) return (t - start) / (peak - start);
    return (end - t) / (end - peak);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    out.set(base);

    // Smoothly sweeping iridescent nacre bands rendered in true 1-bit engraving tones
    for (let y = 26; y < 130; y++) {
      const row = y * S;
      for (let x = 20; x < 138; x++) {
        const idx = row + x;
        const depth = basinDepth[idx];
        if (depth <= 0) continue;

        const u = basinU[idx];
        const v = basinV[idx];
        // Flowing undulating nacre interference field (diagonal wavy ribbon bands)
        const warp = Math.sin(u * 3.8 + v * 2.1 + Math.sin(phase) * 0.4) * 0.65
                   + Math.cos(u * 2.2 - v * 3.9 - phase) * 0.45;
        const wave = Math.sin((u * 3.6 - v * 2.8) * 1.9 + warp * 2.6 - phase);
        const crest = Math.sin((u * 1.9 + v * 2.4) * 2.3 + phase * 1.0 + warp);

        // Outer concave wall slightly shaded, bright central pearly mirror
        const bowlShade = (1 - depth) * 4.2 + (v > 0.25 ? v * 2.4 : 0);

        let isInk = false;
        if (wave > 0.58) {
          // Luminous white pearlescent sheen ribbon with crisp sparse contour edge
          isInk = false;
        } else if (wave > 0.36) {
          // Fine crisp ink fringe border accentuating the iridescent band edge
          isInk = bayerVal(x, y) < (3.0 + bowlShade * 0.5);
        } else if (wave > -0.18) {
          // Diagonal woodcut engraving hatch representing turquoise-blue pearl zone
          const hatch = ((x + y * 2) % 4) === 0;
          isInk = hatch || bayerVal(x, y) < (4.5 + bowlShade);
        } else if (wave > -0.62) {
          // Rich stippled Bayer mid-dark representing violet-teal sheen band
          const d = 8.2 + bowlShade + crest * 1.8;
          isInk = bayerVal(x, y) < d;
        } else {
          // Deep velvety iridescent trough with crisp diagonal glint ticks
          const hatchCross = ((x - y) & 3) === 0 || ((x + y) & 7) === 0;
          isInk = hatchCross ? (bayerVal(x, y) < 12.5) : (bayerVal(x, y) < 9.5 + bowlShade * 0.4);
        }

        // Sharp inner highlight spiral curl near wide right muscle scar
        const scarD = Math.hypot(x - 95, y - 78);
        if (scarD < 14 && scarD > 10.5 && crest > -0.2) {
          isInk = bayerVal(x, y) < 11.5;
        }

        out[idx] = isInk ? INK : PAPER;
      }
    }

    // Crisp glinting pearl sparkles sliding along the moving bright sheen crests
    const s1 = pulse((t + 4) % 48, 0, 5, 16);
    if (s1 > 0.2) sparkle(92, 62, Math.round(7 * s1));
    const s2 = pulse((t + 20) % 48, 0, 5, 16);
    if (s2 > 0.2) sparkle(66, 92, Math.round(6 * s2));
    const s3 = pulse((t + 34) % 48, 0, 5, 16);
    if (s3 > 0.2) sparkle(108, 86, Math.round(6 * s3));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iridescent_abalone_shell_mono;
},
function(){
const cedar_bath_stool_mono = (() => {
  // ひのき香る木製風呂椅子　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  function bayerVal(x, y) {
    return BAYER[((y & 3) << 2) | (x & 3)];
  }
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) hit = !hit;
    }
    return hit;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  // Isometric hinoki bath stool matching 16bit perspective (facing front-left)
  const tBL = [26, 62], tBR = [104, 64], tTR = [130, 54], tTL = [56, 48];
  const fBL = [24, 134], fBR = [102, 138];
  const sBR = [128, 123];

  const topPlank = [tTL, tTR, tBR, tBL];
  const frontFull = [tBL, tBR, fBR, fBL];
  const sideFull = [tBR, tTR, sBR, fBR];

  function paintPoly(pts, fillFn, rimW = 2.4) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const [x, y] of pts) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    minX = Math.max(2, Math.floor(minX - 3));
    maxX = Math.min(S - 3, Math.ceil(maxX + 3));
    minY = Math.max(2, Math.floor(minY - 3));
    maxY = Math.min(S - 3, Math.ceil(maxY + 3));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const d = polyDist(x, y, pts);
        if (d >= 0) {
          base[y * S + x] = d < rimW ? INK : fillFn(x, y, d);
        }
      }
    }
  }

  // 1. Interior recessed shadow wall behind arch cutouts (drawn FIRST for depth!)
  paintPoly([[34, 96], [96, 98], [95, 128], [33, 126]], (x, y) => {
    const hatch = ((x + y) & 1) === 0 || ((x - y) % 4 === 0);
    return hatch ? INK : PAPER;
  }, 2.0);
  paintPoly([[105, 88], [123, 82], [122, 118], [104, 124]], (x, y) => {
    return bayerVal(x, y) < 13.5 ? INK : PAPER;
  }, 1.8);

  // Subtle floor back leg foot peeking under front arch
  paintPoly([[48, 122], [62, 122], [62, 131], [48, 131]], (x, y) => {
    return bayerVal(x, y) < 9.5 ? INK : PAPER;
  }, 2.0);
  paintPoly([[82, 123], [94, 123], [94, 133], [82, 133]], (x, y) => {
    return bayerVal(x, y) < 11.5 ? INK : PAPER;
  }, 2.0);

  // 2. Front panel with graceful semicircular hinoki bath-stool arch cutout
  for (let y = 60; y <= 140; y++) {
    for (let x = 22; x <= 106; x++) {
      const d = polyDist(x, y, frontFull);
      if (d < 0) continue;
      // Arched opening centered under front board
      const ax = (x - 63) / 21;
      const ay = (y - 117) / 22;
      const inArch = (y >= 117 && Math.abs(x - 63) < 21) || (y < 117 && (ax * ax + ay * ay) < 1);
      if (inArch && y < 140) continue;

      // Crisp inner rim stroke along arch opening
      let archEdge = false;
      if (y >= 117) {
        if (Math.abs(Math.abs(x - 63) - 21) < 2.6 && y <= 139) archEdge = true;
      } else {
        const rr = Math.hypot(ax, ay);
        if (rr >= 0.87 && rr <= 1.09) archEdge = true;
      }

      if (d < 2.6 || archEdge) {
        base[y * S + x] = INK;
        continue;
      }

      // Separate seat slab lip from vertical leg apron
      const apronY = tBL[1] + (x - tBL[0]) / (tBR[0] - tBL[0]) * 2 + 14;
      if (Math.abs(y - apronY) < 1.2) {
        base[y * S + x] = INK;
        continue;
      }

      // Horizontal hinoki wood grain lines + soft sunlit shading
      const u = clamp((x - 24) / 78, 0, 1);
      const v = clamp((y - 62) / 74, 0, 1);
      let dens = y < apronY ? (1.2 + u * 1.4) : (2.6 + v * 2.2 + u * 1.6);
      // Warm lip drop shadow immediately under seat overhang
      if (y >= apronY && y < apronY + 4.5) dens += (apronY + 4.5 - y) * 2.2;
      // Wood grain waves
      const g = Math.sin(y * 0.52 + Math.sin(x * 0.08 + v * 2) * 1.8) + Math.sin(y * 1.25) * 0.35;
      if (g > 0.95) dens += 6.0;
      else if (g > 0.65) dens += 2.2;
      // Bright sunlit left chamfer edge
      if (x < 30) dens = 0.0;
      // Slight shadow right corner seam
      if (x > 96) dens += 2.6;
      base[y * S + x] = bayerVal(x, y) < dens ? INK : PAPER;
    }
  }

  // 3. Right shaded side panel with arched leg cutout
  for (let y = 52; y <= 140; y++) {
    for (let x = 100; x <= 132; x++) {
      const d = polyDist(x, y, sideFull);
      if (d < 0) continue;
      // Side arch cutout centered at x=115
      const sx = (x - 115) / 6.5;
      const sy = (y - 108) / 14;
      const inSideArch = (y >= 108 && Math.abs(x - 115) < 6.5) || (y < 108 && sx * sx + sy * sy < 1);
      if (inSideArch && y < 134) continue;
      const archEdge = (y >= 108 && Math.abs(Math.abs(x - 115) - 6.5) < 2.2)
                    || (y < 108 && Math.hypot(sx, sy) >= 0.72 && Math.hypot(sx, sy) <= 1.08);
      if (d < 2.5 || archEdge) {
        base[y * S + x] = INK;
        continue;
      }
      // Side lip overhang seam
      const lipY = 76 - (x - 102) * 0.38;
      if (Math.abs(y - lipY) < 1.3) {
        base[y * S + x] = INK;
        continue;
      }
      // Shaded right wood face: balanced engraving mid-tone + diagonal hatch
      const v = clamp((y - 60) / 70, 0, 1);
      let dens = y < lipY ? 6.0 : (7.8 + v * 2.5);
      if (y >= lipY && y < lipY + 4) dens += 4.0;
      const g = Math.sin((y + x * 0.35) * 0.65);
      if (g > 0.75) dens += 3.5;
      if (((x + y) & 3) === 0 && y > lipY) dens += 2.0;
      base[y * S + x] = bayerVal(x, y) < dens ? INK : PAPER;
    }
  }

  // 4. Crisp sunlit white-wood top plank with oval finger-grip hole
  paintPoly(topPlank, (x, y, d) => {
    // Oval carry-hole centered on seat
    const hx = (x - 79) / 14.5;
    const hy = (y - 55.5) / 5.2;
    const hDist = Math.hypot(hx, hy);
    if (hDist < 1.0) {
      if (hDist > 0.78) return INK;
      // Shaded vertical edge inside carry-hole
      return (hy < -0.15) ? (bayerVal(x, y) < 13 ? INK : PAPER) : (bayerVal(x, y) < 9 ? INK : PAPER);
    }
    if (d < 4.4 && y < 58) return PAPER;
    // Delicate clean pale cedar wood grain lines
    const grain = Math.sin((y - x * 0.08) * 1.15 + Math.sin(x * 0.07) * 1.6);
    if (grain > 0.9 && (x & 3) !== 0) return INK;
    if (d < 6 && x > 108) return bayerVal(x, y) < 3.0 ? INK : PAPER;
    return PAPER;
  }, 2.4);

  // Subtle carved carpentry joinery dowels on front legs
  for (const [px, py] of [[35, 70], [93, 71], [35, 118], [93, 120]]) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.1) {
          base[(py + dy) * S + (px + dx)] = Math.hypot(dx, dy) > 1.1 ? INK : PAPER;
        }
      }
    }
  }

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = c;
  }

  // Smooth airy tapered black-rimmed white steam curl rising above hinoki seat
  function drawSteamWisp(bx, by, h, wobble, amp) {
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const f = i / 16;
      const wx = bx + Math.sin(f * Math.PI * 2.2 + wobble) * amp * (0.25 + f * 0.78);
      const wy = by - f * h;
      const env = Math.pow(Math.sin(f * Math.PI), 1.35);
      const rw = env * 3.1 + 0.35;
      pts.push([wx, wy, rw]);
    }
    for (const [px, py, rw] of pts) {
      const r = Math.ceil(rw + 1.0);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= (rw + 1.0) * (rw + 1.0)) plot(px + dx, py + dy, INK);
        }
      }
    }
    for (const [px, py, rw] of pts) {
      if (rw < 0.9) continue;
      const r = Math.ceil(rw);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= (rw - 0.25) * (rw - 0.25)) plot(px + dx, py + dy, PAPER);
        }
      }
    }
  }

  // Sparkling water droplet bead resting on wood edge or twinkling
  function drawDrop(dx, dy, r) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.hypot(i, j * 0.9);
        if (d <= r + 0.8) plot(dx + i, dy + j, INK);
      }
    }
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j * 0.9);
        if (d <= r - 0.4) {
          plot(dx + i, dy + j, (i < 0 && j < 0) || d < r - 1.1 ? PAPER : INK);
        }
      }
    }
  }

  function sparkle(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(x + i, y - 1, INK); plot(x + i, y + 1, INK);
      plot(x - 1, y + i, INK); plot(x + 1, y + i, INK);
    }
    for (let i = -r; i <= r; i++) {
      plot(x + i, y, PAPER); plot(x, y + i, PAPER);
    }
  }

  const wisps = [
    { x: 54, lag: 0, h: 28, amp: 4.5 },
    { x: 78, lag: 16, h: 33, amp: 5.5 },
    { x: 103, lag: 31, h: 26, amp: 4.0 }
  ];
  const drops = [
    [41, 60, 2, 0],
    [114, 55, 2, 18],
    [60, 62, 2, 30]
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    out.set(base);

    // Rising gentle steam wisps above the bath stool (staying safely inside y >= 10)
    for (const w of wisps) {
      const f = ((t + w.lag) % 48) / 48;
      const lift = f * 18;
      const env = Math.sin(f * Math.PI);
      const h = w.h * (0.45 + env * 0.55);
      drawSteamWisp(w.x, 47 - lift * 0.55, h, f * Math.PI * 2, w.amp);
    }

    // Glinting water beads on the warm hinoki rim
    for (const [dx, dy, r, lag] of drops) {
      drawDrop(dx, dy, r);
      const dt = (t - lag + 48) % 48;
      if (dt < 8) {
        const sp = Math.sin((dt / 8) * Math.PI);
        sparkle(dx, dy - 1, Math.round(5 * sp));
      }
    }

    // Subtle sparkle on edge of front face
    const st = (t + 22) % 48;
    if (st < 10) sparkle(30, 88, Math.round(5 * Math.sin((st / 10) * Math.PI)));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cedar_bath_stool_mono;
},
function(){
const golden_petal_spiral_mono = (() => {
  // 舞い散る黄金花びらの渦　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  function bayerVal(x, y) {
    return BAYER[((y & 3) << 2) | (x & 3)];
  }
  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = c;
  }

  // Silky smooth sweeping white/ink spiral wind-ribbon connecting the vortex flow
  function drawRibbon(startA, turns, yBot, yTop, rBase, phaseShift, backPass) {
    const steps = 220;
    // Two-pass rendering for crisp unbroken black-rimmed white foreground ribbon
    if (backPass) {
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const ang = startA + f * Math.PI * 2 * turns + phaseShift;
        if (Math.sin(ang) > 0.05) continue;
        const taper = Math.sin(f * Math.PI);
        if (taper < 0.14) continue;
        const r = rBase * (0.58 + 0.45 * Math.sin(f * Math.PI));
        plot(78 + Math.cos(ang) * r, yBot - f * (yBot - yTop) + Math.sin(ang) * 9, INK);
      }
      return;
    }
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const ang = startA + f * Math.PI * 2 * turns + phaseShift;
      if (Math.sin(ang) <= 0.05) continue;
      const taper = Math.sin(f * Math.PI);
      if (taper < 0.16) continue;
      const r = rBase * (0.58 + 0.45 * Math.sin(f * Math.PI));
      const px = 78 + Math.cos(ang) * r;
      const py = yBot - f * (yBot - yTop) + Math.sin(ang) * 9;
      plot(px, py - 2, INK);
      plot(px, py + 2, INK);
    }
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const ang = startA + f * Math.PI * 2 * turns + phaseShift;
      if (Math.sin(ang) <= 0.05) continue;
      const taper = Math.sin(f * Math.PI);
      if (taper < 0.16) continue;
      const r = rBase * (0.58 + 0.45 * Math.sin(f * Math.PI));
      const px = 78 + Math.cos(ang) * r;
      const py = yBot - f * (yBot - yTop) + Math.sin(ang) * 9;
      plot(px, py - 1, PAPER);
      plot(px, py, PAPER);
      plot(px, py + 1, PAPER);
    }
  }

  // Plump expressive 1-bit blossom petal with notched heart tip, curl fold & crisp veins
  function drawPetal(cx, cy, rot, len, wid, shadedStyle, curl) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const bound = Math.ceil(len + wid + 5);
    const x0 = Math.max(3, Math.floor(cx - bound));
    const x1 = Math.min(S - 4, Math.ceil(cx + bound));
    const y0 = Math.max(3, Math.floor(cy - bound));
    const y1 = Math.min(S - 4, Math.ceil(cy + bound));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / len;
        const vRaw = (-dx * sa + dy * ca) / wid;
        const v = vRaw - curl * u * u;
        if (u < -1.12 || u > 1.12 || Math.abs(v) > 1.32) continue;

        const t = (u + 1) * 0.5;
        let widthEnv = Math.sin(Math.pow(Math.max(0, Math.min(1, t)), 0.68) * Math.PI) * 1.08;
        if (u > 0.66) {
          // Iconic sakura V-notch cleft on outer petal crown
          const notch = Math.max(0, 1 - Math.abs(v) * 3.8) * ((u - 0.66) / 0.34) * 0.34;
          widthEnv -= notch;
        }
        const inside = Math.abs(v) - widthEnv;
        const dEdge = Math.max(inside * wid, (Math.abs(u) - 1.0) * len);
        if (dEdge > 0.15) continue;

        if (dEdge > -2.1) {
          out[y * S + x] = INK;
          continue;
        }

        if (shadedStyle === 0) {
          // Bright luminous "gold" petal: clean snowy white with delicate vein lines & base shade
          let isInk = false;
          if (Math.abs(v) < 0.08 && u > -0.7 && u < 0.45) isInk = true;
          else if (Math.abs(v - 0.38 * (u + 0.25)) < 0.055 && u > -0.25 && u < 0.3) isInk = true;
          else if (Math.abs(v + 0.38 * (u + 0.25)) < 0.055 && u > -0.25 && u < 0.3) isInk = true;
          else if (u < -0.45) isInk = bayerVal(x, y) < ((-u - 0.45) * 11);
          out[y * S + x] = isInk ? INK : PAPER;
        } else if (shadedStyle === 1) {
          // Shaded "pink" petal: refined Bayer stipple + bright curled top edge highlight
          let dens = 4.6 + (v + 0.45) * 4.2 + (1 - t) * 2.8;
          if (v < -0.35) dens = 0.0;
          if (Math.abs(v) < 0.075 && u > -0.68 && u < 0.42) dens = 16;
          out[y * S + x] = bayerVal(x, y) < dens ? INK : PAPER;
        } else {
          // Far back-arc petal: fine diagonal woodcut hatching
          const hatch = ((x + y) % 3) === 0;
          out[y * S + x] = (hatch || (u < -0.35 && bayerVal(x, y) < 11)) ? INK : PAPER;
        }
      }
    }
  }

  function sparkle(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(x + i, y - 1, INK); plot(x + i, y + 1, INK);
      plot(x - 1, y + i, INK); plot(x + 1, y + i, INK);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) plot(x + i, y + j, PAPER);
    for (let i = -r; i <= r; i++) {
      plot(x + i, y, PAPER); plot(x, y + i, PAPER);
    }
  }

  const petalSeeds = [];
  for (let i = 0; i < 16; i++) {
    const strand = i & 1;
    petalSeeds.push({
      f0: i / 16,
      angBias: strand * Math.PI + ((i % 3) - 1) * 0.22,
      rMul: 0.78 + ((i * 29) % 7) * 0.055,
      style: i % 2 === 0 ? 0 : 1,
      spinDir: strand === 0 ? 1 : -1,
      curl: ((i % 5) - 2) * 0.16
    });
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const uLoop = t / 48;
    const phase = uLoop * Math.PI * 2;
    out.fill(0);

    // Sweeping back spiral breeze lines
    drawRibbon(0.0, 1.8, 134, 22, 47, phase, true);
    drawRibbon(3.14, 1.7, 130, 26, 42, phase, true);

    const items = petalSeeds.map(p => {
      const h = (p.f0 + uLoop) % 1;
      const py = 132 - h * 108;
      const cone = 0.56 + Math.sin(h * Math.PI) * 0.48;
      const ang = h * Math.PI * 3.4 + p.angBias + phase;
      const r = 46 * cone * p.rMul;
      const px = 78 + Math.cos(ang) * r;
      const depth = Math.sin(ang);
      const env = 0.70 + 0.34 * Math.sin(h * Math.PI);
      const len = (14.5 + 4.2 * (depth * 0.5 + 0.5)) * env;
      const wid = (9.2 + 2.8 * (depth * 0.5 + 0.5)) * env;
      const rot = ang * 0.65 * p.spinDir + Math.sin(phase + p.f0 * 6) * 0.28;
      const style = depth < -0.4 ? 2 : p.style;
      return { px, py, depth, len, wid, rot, style, curl: p.curl };
    });

    items.sort((a, b) => a.depth - b.depth);

    let drewFrontRibbons = false;
    for (const it of items) {
      if (!drewFrontRibbons && it.depth >= 0.05) {
        drawRibbon(0.0, 1.8, 134, 22, 47, phase, false);
        drawRibbon(3.14, 1.7, 130, 26, 42, phase, false);
        drewFrontRibbons = true;
      }
      drawPetal(it.px, it.py, it.rot, it.len, it.wid, it.style, it.curl);
    }

    // Crisp floating star sparkles dancing around the swirling vortex
    const sparks = [
      [0.14, 0, 7], [0.36, 10, 6], [0.56, 20, 7], [0.78, 30, 6], [0.92, 40, 5]
    ];
    for (const [h0, lag, maxR] of sparks) {
      const f = ((t + lag) % 48) / 48;
      const pulseR = Math.sin(f * Math.PI);
      if (pulseR < 0.28) continue;
      const ang = h0 * Math.PI * 3.4 + phase;
      const r = 51 * (0.64 + Math.sin(h0 * Math.PI) * 0.36);
      sparkle(78 + Math.cos(ang) * r, 130 - h0 * 104, Math.round(maxR * pulseR));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return golden_petal_spiral_mono;
},
function(){
const health_bar_gem_frame_mono = (() => {
  // 宝石付き体力ゲージ枠　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  function bayerVal(x, y) {
    return BAYER[((y & 3) << 2) | (x & 3)];
  }
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }
  function roundedRectDist(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  // Clean plump faceted heart gem silhouette matching classic video game emblem
  function heartPolyDist(px, py) {
    const hx = 41, hy = 78;
    const x = Math.abs(px - hx);
    const y = py - hy;
    const normX = x / 24;
    const normY = y / 26;
    if (normY < -0.10) {
      const dLobe = Math.hypot(normX - 0.46, normY + 0.36) - 0.52;
      return dLobe * 24;
    }
    const halfWidth = Math.max(0.0, (1.0 - Math.pow(clamp((normY + 0.10) / 1.10, 0, 1), 1.24)) * 0.985);
    if (normY > 1.0) return Math.hypot(x, normY * 26 - 26);
    return (normX - halfWidth) * 23;
  }

  // Bake horizontal gold-trimmed gauge bezel (x: 42..145, y: 57..99)
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const idx = y * S + x;

      // Right ornate end-cap finial bead extending past gauge frame
      const dFinial = Math.hypot((x - 137) * 0.85, (y - 78) * 0.72) - 4.8;
      // Main rounded rectangular frame
      const dFrame = roundedRectDist(x, y, 93, 78, 47, 19.5, 11);
      // Small top & bottom decorative clasp tabs
      const dClaspT = roundedRectDist(x, y, 98, 56, 12, 3.5, 2);
      const dClaspB = roundedRectDist(x, y, 98, 100, 12, 3.5, 2);

      const dOuter = Math.min(dFrame, dFinial, dClaspT, dClaspB);
      if (dOuter <= 0.2) {
        if (dOuter > -2.6) {
          base[idx] = INK;
          continue;
        }
        // Inner meter recessed channel (x: 61..133, y: 66..90)
        const dSlot = roundedRectDist(x, y, 97, 78, 36, 11.5, 5.5);
        if (dSlot < 0) {
          if (dSlot > -2.0) base[idx] = INK;
          else base[idx] = PAPER; // replaced dynamically per frame
          continue;
        }
        // Metallic gold bezel shading (top sunlit ridge, bottom engraved shadow)
        const v = clamp((y - 58) / 40, 0, 1);
        let dens = v < 0.22 ? 0.8 : (v < 0.45 ? 3.2 : (v < 0.72 ? 6.8 : 10.6));
        if (dSlot < 2.2) dens = 15.5; // crisp dark rim framing meter glass
        else if (dSlot < 4.0 && y > 78) dens = 1.6; // specular inner bevel catchlight
        // Diagonal subtle burnished gold hatch on lower bezel
        if (v > 0.65 && ((x + y) & 3) === 0) dens += 3.0;
        base[idx] = bayerVal(x, y) < dens ? INK : PAPER;
      }
    }
  }

  // Add riveted corner studs on frame bezel
  for (const [rx, ry] of [[68, 62], [126, 62], [68, 94], [126, 94], [140, 78]]) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.3) base[(ry + dy) * S + (rx + dx)] = d > 1.25 ? INK : PAPER;
      }
    }
  }

  // Bake ornate heart-gem bezel socket + top/bottom scrolled prongs at left end
  for (let y = 38; y <= 118; y++) {
    for (let x = 8; x <= 74; x++) {
      const dh = heartPolyDist(x, y);
      const dBezel = dh - 5.2;
      if (dBezel <= 0.3) {
        const idx = y * S + x;
        if (dBezel > -2.5) {
          base[idx] = INK;
        } else if (dh > 0.2) {
          // Gold filigree collar surrounding heart gem
          const light = clamp(1 - ((x - 36) * 0.015 + (y - 72) * 0.018 + 0.3), 0, 1);
          let dens = (1 - light) * 9.5 + 1.2;
          if (dh < 2.2) dens = 15.5;
          base[idx] = bayerVal(x, y) < dens ? INK : PAPER;
        } else if (dh > -1.8) {
          base[idx] = INK;
        } else {
          // Faceted heart ruby interior rendered dynamically/with fixed crisp facets!
          const lx = x - 41;
          const ly = y - 78;
          // Faceted crystal planes (bright upper-left mirror, mid cross-hatch, deep lower-right ruby)
          if (lx < -2 && ly < 1 && dh < -4.5) {
            base[idx] = (lx < -7 && ly < -4 && dh < -6) ? PAPER : (bayerVal(x, y) < 2.2 ? INK : PAPER);
          } else if (dh > -6.8) {
            // Crisp beveled outer table facets
            const topSide = ly < -2 || lx < -8;
            base[idx] = bayerVal(x, y) < (topSide ? 4.0 : 12.2) ? INK : PAPER;
          } else if (lx + ly * 0.85 < -4) {
            // Bright central ruby crown facet
            base[idx] = bayerVal(x, y) < 3.6 ? INK : PAPER;
          } else if (lx - ly * 0.5 < 5) {
            // Diagonal engraved mid facet
            const hatch = ((x + y) & 1) === 0;
            base[idx] = (hatch && bayerVal(x, y) < 11.5) ? INK : PAPER;
          } else {
            // Deep rich lower-right ruby facet with subtle crisp diagonal sheen
            base[idx] = bayerVal(x, y) < 13.0 ? INK : PAPER;
          }
        }
      }
    }
  }
  // Tiny crisp white specular diamond on upper-left lobe of heart gem
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 3) base[(68 + dy) * S + (30 + dx)] = PAPER;
    }
  }

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = c;
  }

  function sparkle(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(x + i, y - 1, INK); plot(x + i, y + 1, INK);
      plot(x - 1, y + i, INK); plot(x + 1, y + i, INK);
    }
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) plot(x + i, y + j, PAPER);
    }
    for (let i = -r; i <= r; i++) {
      plot(x + i, y, PAPER); plot(x, y + i, PAPER);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    out.set(base);

    // Smooth looping gauge fill starting visually rich (~68% at frame 0), rising to 100%, pulsing, resetting
    let fillFrac;
    if (t < 20) fillFrac = 0.65 + 0.35 * (t / 20);
    else if (t < 30) fillFrac = 1.0;
    else if (t < 42) fillFrac = 1.0 - 0.58 * ((t - 30) / 12);
    else fillFrac = 0.42 + 0.23 * ((t - 42) / 6);

    const xLeft = 65;
    const xRight = 131;
    const fillX = Math.round(xLeft + (xRight - xLeft) * fillFrac);
    const sheenX = xLeft + ((t * 4.5) % 90) - 12;

    for (let y = 68; y <= 88; y++) {
      for (let x = xLeft; x <= xRight; x++) {
        // Keep rounded slot inner corners clean
        if (roundedRectDist(x, y, 97, 78, 34, 9.8, 4.0) >= 0) continue;
        const idx = y * S + x;
        if (x <= fillX) {
          // Active vitality bar: bright top specular strip, crisp diagonal energy ribs, rich lower edge
          const vy = (y - 68) / 20;
          const onSheen = Math.abs((x - sheenX) + (y - 78) * 0.65) < 4.5;
          if (x >= fillX - 1 && fillFrac < 0.99) {
            out[idx] = INK; // sharp moving meniscus cap
          } else if (onSheen || vy < 0.22) {
            out[idx] = PAPER; // bright glossy top highlight & moving glint band
          } else if (vy > 0.80) {
            out[idx] = bayerVal(x, y) < 11.5 ? INK : PAPER;
          } else {
            // Crisp diagonal striped mid-tone energy fill (reads as vibrant bar vs dark empty slot!)
            const stripe = ((x + y * 0) % 6) === 0;
            const d = 3.2 + vy * 3.8 + (stripe ? 2.5 : 0);
            out[idx] = bayerVal(x, y) < d ? INK : PAPER;
          }
        } else {
          // Empty recessed dark channel with delicate graduation tick marks
          const isTick = (x === 81 || x === 98 || x === 114) && (y < 72 || y > 84);
          if (isTick) out[idx] = PAPER;
          else {
            const hatch = ((x + y) & 1) === 0 || ((x - y) & 3) === 0;
            out[idx] = hatch ? INK : PAPER;
          }
        }
      }
    }

    // Crisp glinting stars on upper bezel crown & gem rim when gauge crests
    const sGem = Math.sin(((t + 4) % 24) / 24 * Math.PI);
    if (sGem > 0.35) sparkle(28, 56, Math.round(6 * sGem));
    if (t >= 18 && t < 32) {
      const pFull = Math.sin(((t - 18) / 14) * Math.PI);
      sparkle(131, 61, Math.round(6 * pFull));
      sparkle(56, 95, Math.round(5 * pFull));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return health_bar_gem_frame_mono;
}
]);
