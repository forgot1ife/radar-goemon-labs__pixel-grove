window.pixelBatch("9281-hi",[
function(){
const furn_cushion_pile_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);

  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mix(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    const r2 = c2 & 255, g2 = (c2 >> 8) & 255, b2 = (c2 >> 16) & 255;
    return pack(
      Math.round(r1 + (r2 - r1) * k),
      Math.round(g1 + (g2 - g1) * k),
      Math.round(b1 + (b2 - b1) * k)
    );
  }
  function makeRamp(stops, steps) {
    const cols = stops.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(p));
      r[i] = mix(cols[k], cols[k + 1], p - k);
    }
    return r;
  }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function ditherVal(x, y) {
    return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  }
  function sampleRamp(ramp, l, x, y, amt) {
    const idx = clamp(Math.floor(l * (ramp.length - 1) + ditherVal(x, y) * amt + 0.5), 0, ramp.length - 1);
    return ramp[idx];
  }

  const blueRamp = makeRamp(["#172f54", "#244d82", "#3a74b5", "#5fa3de", "#8ecaf5", "#c2e7ff", "#edf9ff"], 12);
  const yellowRamp = makeRamp(["#693810", "#9c5916", "#cf871d", "#f0b42c", "#ffd654", "#ffea8a", "#fff7c8"], 12);
  const redRamp = makeRamp(["#420d22", "#751731", "#ad263c", "#d83f4a", "#f26b64", "#ffa396", "#ffd8cf"], 12);
  const goldRamp = makeRamp(["#5e340e", "#9e6118", "#d89628", "#f7cc54", "#fff3ab"], 8);

  function buildPillow(opts) {
    const {
      rx, ry, rot, ramp, pipeCol, stitchCol, outlineCol,
      hasTassels, hasButton, buttonCol, seamTint, weaveAngle, seed
    } = opts;
    const pad = 16;
    const w = Math.ceil(rx * 2 + pad * 2);
    const h = Math.ceil(ry * 2 + pad * 2);
    const cx = w * 0.5;
    const cy = h * 0.5;
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const raw = new Uint32Array(w * h);

    for (let y = 2; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        const ax = Math.abs(lx), ay = Math.abs(ly);
        // Squircle pillow silhouette with puffed rounded corners
        const ear = 0.14 * ax * ax * ay * ay;
        const dist = Math.pow(ax, 2.75) + Math.pow(ay, 2.75) - ear * 1.15;
        if (dist > 1.0) continue;

        const edgeDist = 1.0 - dist;
        // Surface dome curvature for plump 3D pillow feel
        const puff = Math.sqrt(clamp(edgeDist * 1.08, 0, 1));
        const nxL = lx * Math.pow(ax + 0.001, 0.7) * 0.82;
        const nyL = ly * Math.pow(ay + 0.001, 0.7) * 0.92;
        const nz = Math.max(0.18, puff);
        const nLen = Math.hypot(nxL, nyL, nz);
        const gx = (nxL * ca - nyL * sa) / nLen;
        const gy = (nxL * sa + nyL * ca) / nLen;
        const gz = nz / nLen;

        // Upper-left key light plus warm ambient wrap
        let light = 0.20 + Math.max(0, -0.44 * gx - 0.58 * gy + 0.68 * gz) * 0.78;
        if (gy > 0.35 && edgeDist < 0.36) light -= (0.36 - edgeDist) * 0.55;
        // Lower side gusset bevel band for cushion thickness
        if (ly > 0.40) {
          const gus = clamp((ly - 0.40) / 0.55, 0, 1);
          light -= gus * 0.36;
          if (Math.abs(ly - 0.45) < 0.04) light += 0.10;
        }
        // Corner radiating compression folds
        const ang = Math.atan2(ly, lx);
        const diag = Math.abs(ax - ay);
        if (dist > 0.28 && dist < 0.86 && diag < 0.18) {
          const wave = Math.sin(diag * 26.0 + seed) * 0.045;
          light -= (0.18 - diag) * 0.48 + wave;
        }
        // Soft organic fabric wrinkles
        const wr = (vnoise(lx * 3.8 + seed, ly * 3.8 - seed) - 0.5) * 0.10;
        light += wr;

        // Central button tuft indentation and radial pleats
        if (hasButton) {
          const bdx = lx * rx;
          const bdy = (ly + 0.08) * ry;
          const bd = Math.hypot(bdx, bdy);
          if (bd < 24) {
            const k = 1 - bd / 24;
            const bAng = Math.atan2(bdy, bdx);
            const pleats = Math.cos(bAng * 6 + seed * 0.5) * 0.5 + 0.5;
            light -= k * k * 0.38 + pleats * k * 0.16;
            if (bd > 9 && bd < 15 && bdy > 0) light += k * 0.10;
          }
          if (bd < 5.6) {
            const u = bdx / 5.6, v = bdy / 5.6;
            const bz = Math.sqrt(clamp(1 - u * u - v * v, 0, 1));
            const bl = 0.25 + clamp(-0.5 * u - 0.55 * v + 0.68 * bz, 0, 1) * 0.78;
            if (bd > 4.4) {
              raw[y * w + x] = seamTint;
            } else if (Math.hypot(bdx + 1.4, bdy + 0.2) < 0.9 || Math.hypot(bdx - 1.4, bdy + 0.2) < 0.9) {
              raw[y * w + x] = outlineCol;
            } else {
              raw[y * w + x] = sampleRamp(buttonCol, bl, x, y, 0.35);
            }
            continue;
          }
        }

        // Woven linen / twill micro-texture aligned with cushion angle
        const wx = dx * Math.cos(weaveAngle) + dy * Math.sin(weaveAngle);
        const wy = -dx * Math.sin(weaveAngle) + dy * Math.cos(weaveAngle);
        const tx = ((Math.floor(wx) % 3) + 3) % 3;
        const ty = ((Math.floor(wy) % 3) + 3) % 3;
        const weave = (tx === 0) !== (ty === 0) ? -0.042 : (tx === 1 && ty === 1 ? 0.032 : 0.008);
        light += weave;

        // Piped outer cord trim
        if (dist > 0.895) {
          const cord = (dist - 0.895) / 0.105;
          const rim = Math.sin(cord * Math.PI);
          if (ly < -0.15 && lx < 0.45) {
            raw[y * w + x] = sampleRamp(ramp, clamp(0.68 + rim * 0.28 - lx * 0.12, 0.35, 0.98), x, y, 0.25);
          } else {
            raw[y * w + x] = rim > 0.55 ? pipeCol : seamTint;
          }
          continue;
        }
        // Subtle inner piping crease highlight
        if (dist > 0.845 && dist <= 0.895) {
          raw[y * w + x] = ly < 0 ? sampleRamp(ramp, clamp(light + 0.16, 0, 1), x, y, 0.2) : pipeCol;
          continue;
        }
        // Delicate double-row saddle stitching near edges
        if (dist > 0.745 && dist < 0.79 && ly < 0.52) {
          const stPhase = Math.sin((ang + 0.35) * 28.0);
          if (stPhase > 0.42) {
            raw[y * w + x] = stitchCol;
            continue;
          }
        }
        // Crisp satin top-left fabric sheen
        if (lx > -0.68 && lx < -0.02 && ly > -0.64 && ly < -0.22) {
          const sheen = Math.exp(-Math.pow((lx + 0.34) / 0.30, 2) - Math.pow((ly + 0.44) / 0.18, 2));
          light += sheen * 0.14;
        }

        raw[y * w + x] = sampleRamp(ramp, clamp(light, 0.03, 0.97), x, y, 0.48);
      }
    }

    // Corner plump drooping golden tassels attached snugly to pillow seams
    if (hasTassels) {
      const corners = [[-0.86, -0.70], [0.86, -0.70], [-0.86, 0.70], [0.86, 0.70]];
      for (const [ux, uy] of corners) {
        const bx = cx + ux * rx * ca - uy * ry * sa;
        const by = cy + ux * rx * sa + uy * ry * ca;
        const ox = ux < 0 ? -1.0 : 1.0;
        const oy = uy < 0 ? -0.15 : 0.65;
        // Knot bead tucked close to corner seam
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= 3.1) {
              const tx = Math.round(bx + ox * 1.8 + dx);
              const ty = Math.round(by + oy * 1.4 + dy);
              if (tx >= 1 && ty >= 1 && tx < w - 1 && ty < h - 1) {
                raw[ty * w + tx] = sampleRamp(goldRamp, clamp(0.70 - dx * 0.12 - dy * 0.14, 0.1, 0.98), tx, ty, 0.2);
              }
            }
          }
        }
        // Soft drooping fringe tuft curving gently downward with gravity
        for (let s = -2; s <= 2; s++) {
          for (let t = 0; t <= 7; t++) {
            const fx = bx + ox * (2.6 + t * 0.62) + s * (0.48 + t * 0.12);
            const fy = by + oy * (2.0 + t * 0.45) + t * 0.92 + (t * t) * 0.05;
            const ix = Math.round(fx), iy = Math.round(fy);
            if (ix >= 1 && iy >= 1 && ix < w - 1 && iy < h - 1) {
              const shade = 0.74 - t * 0.065 + (s < 0 ? 0.12 : -0.05);
              raw[iy * w + ix] = sampleRamp(goldRamp, clamp(shade, 0.08, 0.96), ix, iy, 0.15);
            }
          }
        }
      }
    }

    // Selective dark tinted outline (1px crisp, thicker soft underside)
    const buf = new Uint32Array(w * h);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (raw[i]) {
          buf[i] = raw[i];
        } else if (raw[i - 1] || raw[i + 1] || raw[i - w] || raw[i + w]) {
          buf[i] = y > cy + 4 ? outlineCol : seamTint;
        }
      }
    }
    return { w, h, cx, cy, buf };
  }

  const bottomPillow = buildPillow({
    rx: 53, ry: 25, rot: -0.035,
    ramp: blueRamp, pipeCol: hex("#1f406e"), stitchCol: hex("#dcf2ff"),
    outlineCol: hex("#142442"), seamTint: hex("#224273"),
    hasTassels: true, hasButton: false, buttonCol: goldRamp,
    weaveAngle: -0.035, seed: 1.7
  });
  const middlePillow = buildPillow({
    rx: 46, ry: 22.5, rot: 0.085,
    ramp: yellowRamp, pipeCol: hex("#7d4812"), stitchCol: hex("#fff7d1"),
    outlineCol: hex("#3b220d"), seamTint: hex("#6e3e12"),
    hasTassels: false, hasButton: true, buttonCol: goldRamp,
    weaveAngle: 0.085, seed: 4.3
  });
  const topPillow = buildPillow({
    rx: 39, ry: 21, rot: -0.105,
    ramp: redRamp, pipeCol: hex("#591229"), stitchCol: hex("#ffe0dc"),
    outlineCol: hex("#2e0f1e"), seamTint: hex("#5e162c"),
    hasTassels: true, hasButton: true, buttonCol: goldRamp,
    weaveAngle: -0.105, seed: 7.9
  });

  function stampScaled(p, cx, cy, sx, sy, castShadow) {
    const dw = Math.ceil(p.w * sx);
    const dh = Math.ceil(p.h * sy);
    const x0 = Math.max(4, Math.floor(cx - dw * 0.5));
    const x1 = Math.min(N - 5, Math.ceil(cx + dw * 0.5));
    const y0 = Math.max(4, Math.floor(cy - dh * 0.5));
    const y1 = Math.min(N - 5, Math.ceil(cy + dh * 0.5));
    for (let y = y0; y <= y1; y++) {
      const syi = Math.floor(((y - cy) / sy) + p.cy);
      if (syi < 0 || syi >= p.h) continue;
      const sRow = syi * p.w;
      const dRow = y * N;
      for (let x = x0; x <= x1; x++) {
        const sxi = Math.floor(((x - cx) / sx) + p.cx);
        if (sxi < 0 || sxi >= p.w) continue;
        const c = p.buf[sRow + sxi];
        if (c) {
          fb[dRow + x] = c;
        } else if (castShadow && syi > 4 && p.buf[(syi - 5) * p.w + sxi]) {
          // Subtle contact darkening on the cushion directly underneath
          const dst = fb[dRow + x];
          if (dst) {
            fb[dRow + x] = mix(dst, hex("#1a1026"), 0.28);
          }
        }
      }
    }
  }

  function put(x, y, c) {
    if (x >= 3 && y >= 3 && x < N - 3 && y < N - 3) fb[y * N + x] = c;
  }
  function sparkle(cx, cy, r, mainCol, rimCol) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy);
    put(cx, cy, hex("#ffffff"));
    for (let i = 1; i <= r; i++) {
      const c = i === r ? rimCol : i > r * 0.55 ? mainCol : hex("#ffffff");
      put(cx - i, cy, c); put(cx + i, cy, c);
      put(cx, cy - i, c); put(cx, cy + i, c);
    }
    if (r >= 4) {
      put(cx - 1, cy - 1, mainCol); put(cx + 1, cy - 1, mainCol);
      put(cx - 1, cy + 1, mainCol); put(cx + 1, cy + 1, mainCol);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    fb.fill(0);

    // Staggered plush bouncy squash-and-stretch
    const b1 = Math.sin(ph);
    const b2 = Math.sin(ph - 0.85);
    const b3 = Math.sin(ph - 1.65);

    stampScaled(bottomPillow, 80, 117 + b1 * 2.0, 1 + b1 * 0.036, 1 - b1 * 0.048, false);
    stampScaled(middlePillow, 86, 82 + b1 * 2.2 + b2 * 2.6, 1 + b2 * 0.042, 1 - b2 * 0.055, true);
    stampScaled(topPillow, 78, 49 + b1 * 1.8 + b2 * 2.8 + b3 * 3.4, 1 + b3 * 0.046, 1 - b3 * 0.062, true);

    // Delicate cheerful sparkles at bounce peaks
    const s1 = f % 18;
    if (s1 >= 2 && s1 <= 9) {
      const rad = s1 <= 5 ? s1 - 1 : 10 - s1;
      sparkle(f < 18 ? 131 : 29, f < 18 ? 31 : 40, rad, hex("#ffe46b"), hex("#c78822"));
    }
    const s2 = (f + 9) % 18;
    if (s2 >= 3 && s2 <= 8) {
      const rad = s2 <= 5 ? s2 - 2 : 9 - s2;
      sparkle(f < 18 ? 22 : 140, f < 18 ? 78 : 74, rad, hex("#b8ecff"), hex("#4792cc"));
    }

    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_cushion_pile_hi;
},
function(){
const furn_kotatsu_table_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);

  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mix(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    const r2 = c2 & 255, g2 = (c2 >> 8) & 255, b2 = (c2 >> 16) & 255;
    return pack(Math.round(r1 + (r2 - r1) * k), Math.round(g1 + (g2 - g1) * k), Math.round(b1 + (b2 - b1) * k));
  }
  function makeRamp(stops, steps) {
    const cols = stops.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(p));
      r[i] = mix(cols[k], cols[k + 1], p - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sampleRamp(ramp, l, x, y, amt) {
    const d = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * (ramp.length - 1) + d * amt + 0.5), 0, ramp.length - 1)];
  }

  const redCloth = makeRamp(["#380a16", "#641222", "#941d2c", "#bf2e38", "#de4a4a", "#f27668", "#ffa896"], 12);
  const darkBand = makeRamp(["#220710", "#3d0c19", "#5c1522", "#7c202c", "#9c303a"], 8);
  const goldLine = makeRamp(["#6e3e0e", "#aa6b1d", "#deb044", "#f7dc7a", "#fff3bd"], 8);
  const creamLine = makeRamp(["#8c6b4e", "#bea07d", "#e3cfb0", "#f7ecd7"], 6);
  const woodTop = makeRamp(["#5c2b14", "#844320", "#ac5f2c", "#ce803d", "#e6a45c", "#f5c988"], 12);
  const woodSide = makeRamp(["#38180d", "#5c2b16", "#824120", "#a6592c", "#c87b40"], 8);
  const bamboo = makeRamp(["#3d210d", "#663a17", "#945b26", "#bf823c", "#e0b060", "#f4d694"], 10);
  const orange = makeRamp(["#7a2208", "#b33b0c", "#de6014", "#f5881e", "#ffb436", "#ffda6e", "#fff2b5"], 12);
  const leaf = makeRamp(["#153d1c", "#26632a", "#418f38", "#6ec24f", "#a8e67e"], 8);
  const outK = hex("#26121b");
  const outWood = hex("#36180f");

  // Pre-bake static wooden tabletop + bamboo basket + mikans
  const topBuf = new Uint32Array(N * N);
  const topOcc = new Uint8Array(N * N);

  function paintTableTop() {
    const raw = new Uint32Array(N * N);
    // Side edge thickness of the wooden kotatsu top
    for (let y = 76; y <= 94; y++) {
      const t = (y - 76) / 18;
      const hw = 56.5 - t * 1.4;
      for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
        const nx = (x - 82) / hw;
        if (y > 88 && Math.abs(nx) > 0.985 - (y - 88) * 0.015) continue;
        const grain = Math.sin(x * 0.14 + vnoise(x * 0.08, y * 0.28) * 3.0) * 0.08;
        let l = 0.56 - nx * 0.28 - t * 0.28 + grain;
        if (y === 77 || y === 78) l += 0.20;
        if (y >= 91) l -= 0.18;
        raw[y * N + x] = sampleRamp(woodSide, clamp(l, 0.05, 0.96), x, y, 0.35);
      }
    }
    // Rounded trapezoidal glossy wooden top surface
    for (let y = 47; y <= 82; y++) {
      const t = (y - 47) / 35;
      const hw = 44.5 + t * 12.2;
      for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
        const nx = (x - 82) / hw;
        const crTop = t < 0.22 ? 1 - (0.22 - t) * 0.65 : 1;
        const crBot = t > 0.80 ? 1 - (t - 0.80) * 0.55 : 1;
        if (Math.abs(nx) > Math.min(crTop, crBot)) continue;
        // Organic wood grain planks
        const warp = vnoise(x * 0.06, y * 0.18) * 5.0;
        const rings = Math.sin((y * 0.72 + warp) * 1.15);
        const fine = (vnoise(x * 0.45, y * 0.12) - 0.5) * 0.08;
        let l = 0.68 - nx * 0.22 - t * 0.20 + rings * 0.085 + fine;
        // Subtle plank join lines
        if (Math.abs(y - 59) < 0.65 || Math.abs(y - 71) < 0.65) l -= 0.16;
        // Beveled rim catchlight & soft front drop
        if (y <= 50) l += 0.18 * (1 - (y - 47) / 3);
        if (y >= 79) l -= 0.14 * ((y - 79) / 3);
        // Glossy top-left sheen streak
        if (nx < -0.15 && t > 0.1 && t < 0.68) {
          l += Math.exp(-Math.pow((nx + 0.52) / 0.28, 2)) * 0.12;
        }
        // Soft ambient occlusion beneath the bamboo basket
        const bDist = Math.hypot((x - 82) / 30, (y - 59) / 11);
        if (bDist < 1.15) l -= (1.15 - bDist) * 0.22;
        raw[y * N + x] = sampleRamp(woodTop, clamp(l, 0.06, 0.98), x, y, 0.42);
      }
    }
    for (let y = 45; y <= 96; y++) {
      for (let x = 22; x <= 142; x++) {
        const i = y * N + x;
        if (raw[i]) { topBuf[i] = raw[i]; topOcc[i] = 1; }
        else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
          topBuf[i] = y > 82 ? outWood : hex("#472113");
          topOcc[i] = 1;
        }
      }
    }
  }

  function paintMikan(dst, cx, cy, rx, ry) {
    const raw = new Uint32Array(N * N);
    const x0 = Math.floor(cx - rx - 4), x1 = Math.ceil(cx + rx + 4);
    const y0 = Math.floor(cy - ry - 5), y1 = Math.ceil(cy + ry + 4);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const d = u * u + v * v * (v > 0 ? 1.06 : 0.95);
        if (d > 1.0) continue;
        const z = Math.sqrt(clamp(1 - d, 0, 1));
        let l = 0.24 + clamp(-0.46 * u - 0.56 * v + 0.68 * z, 0, 1) * 0.72;
        // Fine citrus peel dimples
        const dimple = vnoise(x * 0.95, y * 0.95);
        if (dimple > 0.72 && d < 0.88) l -= 0.11;
        else if (dimple < 0.25) l += 0.05;
        // Subtle warm bounce glow on lower right rim
        if (v > 0.45 && u > 0.05 && d > 0.65) l += 0.10;
        raw[y * N + x] = sampleRamp(orange, clamp(l, 0.05, 0.98), x, y, 0.4);
      }
    }
    // Star-shaped green calyx stem
    for (let a = 0; a < 5; a++) {
      const ang = a * Math.PI * 2 / 5 - 0.3;
      for (let r = 0; r <= 3.6; r += 0.4) {
        const sx = Math.round(cx + Math.cos(ang) * r);
        const sy = Math.round(cy - ry + 1.8 + Math.sin(ang) * r * 0.45);
        if (sx >= 2 && sy >= 2 && sx < N - 2 && sy < N - 2) {
          raw[sy * N + sx] = sampleRamp(leaf, clamp(0.65 - Math.sin(ang) * 0.25 - r * 0.05, 0.15, 0.92), sx, sy, 0.2);
        }
      }
    }
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (raw[i]) dst[i] = raw[i];
        else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) dst[i] = hex("#4c1b0c");
      }
    }
  }

  function paintBasketAndMikans() {
    // Back woven interior rim of bamboo colander
    const back = new Uint32Array(N * N);
    for (let y = 34; y <= 58; y++) {
      const t = (y - 34) / 24;
      const hw = 27.5 - t * 6.0;
      for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
        const u = (x - 82) / hw;
        const v = (y - 44) / 10.5;
        if (u * u + v * v > 1.0 && y < 44) continue;
        back[y * N + x] = sampleRamp(bamboo, y < 43 ? 0.28 : 0.14, x, y, 0.35);
      }
    }
    for (let y = 32; y <= 60; y++) {
      for (let x = 52; x <= 112; x++) {
        const i = y * N + x;
        if (back[i]) { topBuf[i] = back[i]; topOcc[i] = 1; }
        else if (back[i - 1] || back[i + 1] || back[i - N] || back[i + N]) {
          topBuf[i] = hex("#30190c"); topOcc[i] = 1;
        }
      }
    }

    // Four plump glossy mikans stacked happily inside
    paintMikan(topBuf, 68, 41, 10.8, 9.2);
    paintMikan(topBuf, 96, 41, 10.8, 9.2);
    paintMikan(topBuf, 82, 43, 10.5, 9.0);
    paintMikan(topBuf, 82, 29, 10.8, 9.2);

    // Front handwoven split-bamboo wall
    const front = new Uint32Array(N * N);
    for (let y = 43; y <= 62; y++) {
      const t = (y - 43) / 19;
      const hw = 28.0 - Math.pow(t, 1.18) * 6.8;
      for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
        const nx = (x - 82) / hw;
        const topArc = 43.2 + Math.pow(Math.abs(nx), 1.9) * 3.0;
        const botArc = 60.5 - Math.pow(Math.abs(nx), 1.9) * 2.2;
        if (y < topArc || y > botArc) continue;
        // Over-under woven bamboo slats
        const row = Math.floor((y - topArc) / 3.4);
        const col = Math.floor((x - 54) / 4.8);
        const over = ((row + col) & 1) === 0;
        const ry = ((y - topArc) / 3.4) - row;
        const rx = ((x - 54) / 4.8) - col;
        const slatBump = over ? Math.sin(ry * Math.PI) : Math.sin(rx * Math.PI) * 0.65;
        let l = 0.36 - nx * 0.24 - t * 0.22 + slatBump * 0.34;
        // Thick wrapped bamboo rim binding
        if (y < topArc + 3.0) {
          l = 0.56 - nx * 0.22 + Math.sin(((y - topArc) / 3.0) * Math.PI) * 0.24;
          if (Math.floor((x - 50) / 5) % 2 === 0 && Math.abs((x - 50) % 5) < 1.2) l -= 0.18;
        }
        front[y * N + x] = sampleRamp(bamboo, clamp(l, 0.06, 0.96), x, y, 0.32);
      }
    }
    for (let y = 41; y <= 64; y++) {
      for (let x = 52; x <= 112; x++) {
        const i = y * N + x;
        if (front[i]) { topBuf[i] = front[i]; topOcc[i] = 1; }
        else if (front[i - 1] || front[i + 1] || front[i - N] || front[i + N]) {
          topBuf[i] = hex("#2e180c"); topOcc[i] = 1;
        }
      }
    }
  }

  paintTableTop();
  paintBasketAndMikans();

  // Dynamic billowy red tartan kotatsu futon renderer
  function renderFuton(ph) {
    const raw = new Uint32Array(N * N);
    const topY = 74;
    const botY = 143;
    const swayAmt = Math.sin(ph);

    for (let y = topY; y <= botY; y++) {
      const t = (y - topY) / (botY - topY);
      const halfW = 41.0 + Math.pow(t, 0.68) * 26.5;
      const sway = Math.sin(ph + t * 1.35) * (0.6 + t * 1.7);
      const foldAmp = 1.6 + t * 4.4;
      const xStart = Math.max(8, Math.floor(82 + sway - halfW - 4));
      const xEnd = Math.min(N - 9, Math.ceil(82 + sway + halfW + 4));

      for (let x = xStart; x <= xEnd; x++) {
        const nx = (x - (82 + sway)) / halfW;
        if (Math.abs(nx) > 1.03) continue;
        // Billowing pleated drape profile
        const pleatA = Math.sin(nx * Math.PI * 3.1 + swayAmt * 0.22);
        const pleatB = Math.cos(nx * Math.PI * 6.2 - swayAmt * 0.14) * 0.25;
        const drape = pleatA + pleatB;
        const hemY = botY - 6.8 * Math.pow(Math.abs(nx), 2.3) + drape * foldAmp;
        if (y > hemY) continue;
        if (t < 0.14 && Math.abs(nx) > 0.84 + t * 1.1) continue;

        // Curved tartan / plaid fabric coordinates following cloth folds
        const u = (nx * (1 + t * 0.56)) * 52.0 + drape * 2.2;
        const v = (y - topY) * 1.12 + drape * 3.6 + (1 - Math.abs(nx)) * 2.0;
        const mu = ((Math.floor(u) % 24) + 24) % 24;
        const mv = ((Math.floor(v) % 22) + 22) % 22;

        const darkU = mu >= 0 && mu <= 7;
        const darkV = mv >= 0 && mv <= 6;
        const goldU = mu === 14 || mu === 15;
        const goldV = mv === 13;
        const creamU = mu === 19;
        const creamV = mv === 17;

        // Wool weave texture + fold shading + tabletop overhang shadow
        const wool = (vnoise(x * 0.72, y * 0.72) - 0.5) * 0.08 + (((x + y) & 1) ? 0.02 : -0.02);
        let light = 0.48 - nx * 0.24 - (t - 0.30) * 0.28 + drape * 0.19 + wool;
        if (t < 0.28) light -= (0.28 - t) * 1.25; // Cast shadow under wooden top
        if (y > hemY - 6.0) light -= (6.0 - (hemY - y)) * 0.032;

        let col;
        if (creamU || creamV) {
          col = sampleRamp(creamLine, clamp(light + 0.16, 0.1, 0.96), x, y, 0.25);
        } else if (goldU || goldV) {
          col = sampleRamp(goldLine, clamp(light + 0.10, 0.12, 0.96), x, y, 0.25);
        } else if (darkU && darkV) {
          col = sampleRamp(darkBand, clamp(light, 0.04, 0.94), x, y, 0.38);
        } else if (darkU || darkV) {
          col = sampleRamp(redCloth, clamp(light - 0.14, 0.05, 0.90), x, y, 0.38);
        } else {
          col = sampleRamp(redCloth, clamp(light, 0.06, 0.96), x, y, 0.45);
        }

        // Quilted dashed stitching line running along the plump hem
        const hemDist = hemY - y;
        if (Math.abs(hemDist - 9.5) < 1.1 && ((Math.floor(x + sway) % 7) < 4)) {
          col = sampleRamp(creamLine, clamp(light + 0.22, 0.35, 0.98), x, y, 0.15);
        }
        // Subtle fluffy hem binding edge
        if (hemDist < 2.2) {
          col = sampleRamp(darkBand, clamp(light - 0.12, 0.02, 0.65), x, y, 0.25);
        }
        raw[y * N + x] = col;
      }
    }

    // Selective crisp dark outline
    for (let y = topY - 1; y <= botY + 2; y++) {
      for (let x = 6; x < N - 6; x++) {
        const i = y * N + x;
        if (raw[i]) fb[i] = raw[i];
        else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) fb[i] = outK;
      }
    }
  }

  function put(x, y, c) {
    if (x >= 3 && y >= 3 && x < N - 3 && y < N - 3) fb[y * N + x] = c;
  }
  function drawMikanGlint(cx, cy, ph) {
    const shift = Math.sin(ph) * 1.1;
    const gx = Math.round(cx + shift), gy = Math.round(cy);
    put(gx, gy, hex("#ffffff"));
    put(gx + 1, gy, hex("#ffffff"));
    put(gx, gy + 1, hex("#fff5bf"));
    put(gx + 2, gy, hex("#ffe480"));
    put(gx - 1, gy + 1, hex("#ffe480"));
  }
  function sparkle(cx, cy, r, c1, c2) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy);
    put(cx, cy, hex("#ffffff"));
    for (let i = 1; i <= r; i++) {
      const c = i === r ? c2 : c1;
      put(cx - i, cy, c); put(cx + i, cy, c);
      put(cx, cy - i, c); put(cx, cy + i, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    fb.fill(0);

    // 1. Billowing plaid futon base
    renderFuton(ph);

    // 2. Crisp wooden tabletop + woven bamboo basket + four mikans
    for (let i = 0; i < N * N; i++) {
      if (topOcc[i]) fb[i] = topBuf[i];
    }

    // 3. Glossy specular reflections moving gently on mikans
    drawMikanGlint(78, 25, ph);
    drawMikanGlint(64, 37, ph + 1.2);
    drawMikanGlint(92, 37, ph + 2.4);
    drawMikanGlint(78, 39, ph + 0.6);

    // 4. Twinkling winter warmth sparkles
    const tw = f % 18;
    if (tw >= 2 && tw <= 8) {
      const r = tw <= 5 ? tw - 1 : 9 - tw;
      sparkle(f < 18 ? 72 : 108, f < 18 ? 19 : 27, r, hex("#ffe985"), hex("#cf8421"));
    }
    const tw2 = (f + 9) % 36;
    if (tw2 < 16) {
      const px = Math.round(135 + Math.sin(tw2 * 0.45) * 3);
      const py = Math.round(92 - tw2 * 1.1);
      put(px, py, hex("#ffe68a"));
      if (tw2 % 4 < 2) { put(px + 1, py, hex("#fff7d1")); put(px, py - 1, hex("#ffb94a")); }
    }

    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_kotatsu_table_hi;
},
function(){
const app_oven_toaster_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mix(c1, c2, t) {
    const k = clamp(t, 0, 1);
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function makeRamp(stops, steps) {
    const cols = stops.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(p));
      r[i] = mix(cols[k], cols[k + 1], p - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sampleRamp(ramp, l, x, y, amt) {
    const d = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * (ramp.length - 1) + d * amt + 0.5), 0, ramp.length - 1)];
  }
  function rrectSDF(x, y, x0, y0, x1, y1, rad) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hx = (x1 - x0) * 0.5 - rad, hy = (y1 - y0) * 0.5 - rad;
    const dx = Math.abs(x - cx) - hx, dy = Math.abs(y - cy) - hy;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - rad;
  }

  const redEnamel = makeRamp(["#420d1a", "#781728", "#ad2634", "#d93c42", "#f26158", "#ff9685", "#ffd4cb"], 14);
  const chrome = makeRamp(["#262b3b", "#49526b", "#7a86a3", "#b2bed6", "#dee6f5", "#ffffff"], 12);
  const darkMetal = makeRamp(["#15111e", "#282236", "#403752", "#5d5270"], 8);
  const ovenGlow = makeRamp(["#381010", "#6e1c0e", "#a83310", "#d95c16", "#f78d20", "#ffbd3e", "#ffe580", "#fff7cc"], 16);
  const crust = makeRamp(["#3f1c0c", "#6c3314", "#9a501e", "#c4722e"], 8);
  const crumb = makeRamp(["#8c4a1a", "#bc712c", "#e09d42", "#f5c465", "#ffe596"], 10);
  const butter = makeRamp(["#c98c1e", "#f0c642", "#ffe67a", "#fff7c8"], 6);
  const timerLed = makeRamp(["#6b220c", "#d95516", "#ff9a2e", "#ffe87a", "#ffffff"], 8);
  const outK = hex("#26121b");

  // Pre-bake static outer retro enameled toaster shell + feet + handle + bezel
  const bodyBuf = new Uint32Array(N * N);
  const bodyOcc = new Uint8Array(N * N);
  const winX0 = 28, winY0 = 61, winX1 = 112, winY1 = 111;

  function buildBody() {
    const raw = new Uint32Array(N * N);
    // Rubber feet
    for (const fx of [29, 121]) {
      for (let y = 129; y <= 140; y++) {
        for (let x = fx; x <= fx + 13; x++) {
          if (rrectSDF(x, y, fx, 129, fx + 13, 140, 3.5) <= 0) {
            const nx = (x - (fx + 6.5)) / 6.5;
            raw[y * N + x] = sampleRamp(darkMetal, clamp(0.45 - nx * 0.35 - (y - 129) * 0.03, 0.05, 0.9), x, y, 0.25);
          }
        }
      }
    }
    // Retro curved top deck with cooling louver slots
    for (let y = 32; y <= 55; y++) {
      const t = (y - 32) / 23;
      const x0 = 33 - Math.pow(t, 0.85) * 16;
      const x1 = 131 + Math.pow(t, 0.85) * 16;
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (y < 36 && (x < x0 + (36 - y) * 2.2 || x > x1 - (36 - y) * 2.2)) continue;
        const nx = (x - 82) / ((x1 - x0) * 0.5);
        let l = 0.72 - t * 0.22 - nx * 0.16;
        if (t < 0.25) l += 0.14;
        // Cooling louver vents across top deck
        if (y >= 39 && y <= 46 && x >= 44 && x <= 112) {
          const slot = (x - 44) % 9;
          if (slot < 4) {
            const sv = (y - 39) / 7;
            raw[y * N + x] = sampleRamp(darkMetal, sv < 0.35 ? 0.08 : 0.28, x, y, 0.15);
            continue;
          }
        }
        raw[y * N + x] = sampleRamp(redEnamel, clamp(l, 0.08, 0.98), x, y, 0.35);
      }
    }
    // Rounded glossy red front chassis
    for (let y = 48; y <= 133; y++) {
      for (let x = 17; x <= 147; x++) {
        const d = rrectSDF(x, y, 17, 48, 147, 133, 12);
        if (d > 0) continue;
        const nx = (x - 82) / 65;
        const ny = (y - 90) / 42;
        let l = 0.56 - nx * 0.22 - ny * 0.24;
        if (d > -6 && ny < 0.2) l += (6 + d) * 0.036;
        if (d > -4 && ny > 0.3) l -= (4 + d) * 0.06;
        // High-gloss enamel curved reflection along left bevel
        if (x >= 20 && x <= 25 && y >= 56 && y <= 118) {
          l += (1 - Math.abs(x - 22.5) / 2.8) * 0.28;
        }
        // Horizontal brushed chrome molding strip below door
        if (y >= 119 && y <= 122 && x >= 18 && x <= 146) {
          const cy = (y - 119) / 3;
          raw[y * N + x] = sampleRamp(chrome, clamp(0.84 - cy * 0.35 - nx * 0.20, 0.1, 0.99), x, y, 0.2);
          continue;
        }
        if (y === 123 && x >= 18 && x <= 146) {
          raw[y * N + x] = hex("#470d1a");
          continue;
        }
        raw[y * N + x] = sampleRamp(redEnamel, clamp(l, 0.05, 0.96), x, y, 0.38);
      }
    }
    // Outer brushed chrome door bezel
    for (let y = 57; y <= 115; y++) {
      for (let x = 24; x <= 116; x++) {
        const d = rrectSDF(x, y, 24, 57, 116, 115, 7);
        if (d > 0) continue;
        const nx = (x - 70) / 46, ny = (y - 86) / 29;
        const brush = (vnoise(x * 0.55, y * 0.08) - 0.5) * 0.08;
        let l = 0.62 - nx * 0.24 - ny * 0.26 + brush;
        if (y <= 60) l += 0.22;
        if (x <= 27) l += 0.18;
        if (y >= 112 || x >= 113) l -= 0.18;
        raw[y * N + x] = sampleRamp(chrome, clamp(l, 0.08, 0.99), x, y, 0.25);
      }
    }
    // Crisp cast shadow line beneath handle bar so it lifts off bezel
    for (let x = 38; x <= 102; x++) {
      raw[57 * N + x] = mix(raw[57 * N + x], hex("#1c1726"), 0.55);
      raw[58 * N + x] = mix(raw[58 * N + x], hex("#1c1726"), 0.30);
    }
    // Cylindrical tubular chrome door handle bar
    for (let y = 50; y <= 56; y++) {
      for (let x = 35; x <= 105; x++) {
        if (rrectSDF(x, y, 35, 50, 105, 56, 2.8) <= 0) {
          const v = (y - 50) / 6;
          const l = 0.94 - Math.abs(v - 0.30) * 1.25 - (x - 35) * 0.002;
          raw[y * N + x] = sampleRamp(chrome, clamp(l, 0.10, 1.0), x, y, 0.18);
        }
      }
    }
    for (const bx of [41, 95]) {
      for (let y = 55; y <= 60; y++) {
        for (let x = bx; x <= bx + 4; x++) {
          raw[y * N + x] = sampleRamp(chrome, x < bx + 2 ? 0.85 : 0.28, x, y, 0.15);
        }
      }
    }
    // Right control panel recess (zero text!)
    for (let y = 58; y <= 114; y++) {
      for (let x = 120; x <= 141; x++) {
        const d = rrectSDF(x, y, 120, 58, 141, 114, 5);
        if (d > 0) continue;
        const nx = (x - 130.5) / 10.5;
        let l = 0.34 - nx * 0.14 - (y - 58) * 0.003;
        if (d > -2) l -= 0.18;
        raw[y * N + x] = sampleRamp(darkMetal, clamp(l, 0.04, 0.85), x, y, 0.2);
      }
    }
    for (let y = 30; y <= 142; y++) {
      for (let x = 14; x <= 150; x++) {
        const i = y * N + x;
        if (raw[i]) { bodyBuf[i] = raw[i]; bodyOcc[i] = 1; }
        else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
          bodyBuf[i] = outK; bodyOcc[i] = 1;
        }
      }
    }
  }
  buildBody();

  // Helper to draw a thick artisan mountain-top slice of shokupan toast
  function drawToastSlice(x0, y0, glow) {
    const tw = 34, th = 38;
    for (let j = 0; j < th; j++) {
      for (let i = 0; i < tw; i++) {
        let inside = false;
        let edgeDist = 4;
        if (j >= 10) {
          inside = i >= 2 && i <= tw - 3;
          edgeDist = Math.min(i - 2, tw - 3 - i, th - 1 - j);
        } else {
          const u = (i - (tw - 1) * 0.5) / (tw * 0.5);
          const v = (j - 10) / 10.2;
          const d = u * u + v * v;
          inside = d <= 1.0;
          edgeDist = (1 - Math.sqrt(Math.max(0, d))) * 9;
        }
        if (!inside) continue;
        const x = x0 + i, y = y0 + j;
        if (x < winX0 + 1 || x >= winX1 || y < winY0 + 1 || y >= winY1) continue;
        const pores = vnoise(i * 0.8, j * 0.8);
        if (edgeDist < 2.2) {
          const cl = 0.45 + (j < 12 ? 0.35 : 0.05) + glow * 0.25 - (i > tw - 6 ? 0.2 : 0);
          fb[y * N + x] = sampleRamp(crust, clamp(cl, 0.08, 0.96), x, y, 0.3);
        } else {
          // Warm golden-toasted center with subtle wire-grate sear stripes
          const radial = Math.hypot((i - tw * 0.5) / 16, (j - 21) / 18);
          let l = 0.55 + (1 - radial) * 0.22 + glow * 0.22 + (pores - 0.5) * 0.16;
          if (j >= 26 && j <= 29 && ((i - 4) % 8) < 2) l -= 0.28;
          fb[y * N + x] = sampleRamp(crumb, clamp(l, 0.08, 0.98), x, y, 0.45);
        }
      }
    }
    // Melting butter pat glistening on top center
    for (let j = 16; j <= 22; j++) {
      for (let i = 12; i <= 21; i++) {
        const x = x0 + i, y = y0 + j;
        const d = rrectSDF(i, j, 12, 16, 21, 22, 2);
        if (d <= 0) {
          const bl = 0.55 + (16 - j) * -0.05 + (i < 16 ? 0.22 : -0.1) + glow * 0.15;
          fb[y * N + x] = sampleRamp(butter, clamp(bl, 0.15, 0.98), x, y, 0.2);
        } else if (d < 1.2) {
          fb[y * N + x] = mix(fb[y * N + x], hex("#ffae33"), 0.5);
        }
      }
    }
  }

  function drawDial(cx, cy, r, ang, dotCol) {
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.hypot(dx, dy);
        const x = cx + dx, y = cy + dy;
        if (d > r + 0.6) continue;
        if (d > r - 0.9) {
          // Knurled metallic rim
          const knurl = Math.sin(Math.atan2(dy, dx) * 16) * 0.16;
          fb[y * N + x] = sampleRamp(chrome, clamp(0.45 - dx * 0.05 - dy * 0.06 + knurl, 0.08, 0.96), x, y, 0.2);
        } else {
          const l = 0.66 - dx * 0.05 - dy * 0.065;
          fb[y * N + x] = sampleRamp(chrome, clamp(l, 0.15, 0.99), x, y, 0.25);
        }
      }
    }
    // Center recessed boss
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4) fb[(cy + dy) * N + (cx + dx)] = darkMetal[1];
      }
    }
    // Pointer indicator mark
    for (let t = 3; t <= r - 2.4; t += 0.6) {
      const px = Math.round(cx + Math.cos(ang) * t);
      const py = Math.round(cy + Math.sin(ang) * t);
      fb[py * N + px] = dotCol;
    }
  }

  function put(x, y, c) {
    if (x >= 3 && y >= 3 && x < N - 3 && y < N - 3) fb[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);
    const shimmer = 0.5 + 0.5 * Math.sin(ph * 2);

    fb.fill(0);
    for (let i = 0; i < N * N; i++) if (bodyOcc[i]) fb[i] = bodyBuf[i];

    // Glowing oven chamber interior
    for (let y = winY0; y <= winY1; y++) {
      for (let x = winX0; x <= winX1; x++) {
        const distTop = Math.abs(y - 66);
        const distBot = Math.abs(y - 107);
        const radH = Math.max(0, 1 - Math.min(distTop, distBot) / 22);
        const center = 1 - Math.abs(x - 70) / 56;
        const lv = radH * 0.48 + center * 0.28 + glow * 0.30;
        fb[y * N + x] = sampleRamp(ovenGlow, clamp(lv, 0.08, 0.96), x, y, 0.45);
      }
    }

    // Incandescent quartz heating tubes (upper and lower)
    for (let x = winX0 + 3; x <= winX1 - 3; x++) {
      for (let t = 0; t < 4; t++) {
        const hl = 0.72 + glow * 0.25 + (t === 1 || t === 2 ? 0.14 : -0.18);
        const c = sampleRamp(ovenGlow, clamp(hl, 0.2, 1.0), x, 64 + t, 0.18);
        fb[(64 + t) * N + x] = (x % 11 === 0 && shimmer > 0.55 && t === 1) ? hex("#ffffff") : c;
        fb[(104 + t) * N + x] = sampleRamp(ovenGlow, clamp(hl - 0.04, 0.2, 0.99), x, 104 + t, 0.18);
      }
    }

    // Two artisan shokupan toast slices inside
    drawToastSlice(33, 66, glow);
    drawToastSlice(73, 66, glow);

    // Chrome wire grate rack in front of toast bottom
    for (let x = winX0; x <= winX1; x++) {
      fb[99 * N + x] = sampleRamp(chrome, glow > 0.5 ? 0.85 : 0.60, x, 99, 0.15);
      fb[100 * N + x] = glow > 0.4 ? hex("#c96b20") : chrome[3];
      fb[101 * N + x] = darkMetal[1];
    }
    for (let x = winX0 + 6; x <= winX1 - 4; x += 9) {
      for (let y = 93; y <= 98; y++) {
        fb[y * N + x] = chrome[8];
        fb[y * N + x + 1] = darkMetal[2];
      }
    }

    // Inner recessed chamber shadow line
    for (let x = winX0; x <= winX1; x++) {
      fb[winY0 * N + x] = hex("#261214");
      fb[winY1 * N + x] = hex("#261214");
    }
    for (let y = winY0; y <= winY1; y++) {
      fb[y * N + winX0] = hex("#261214");
      fb[y * N + winX1] = hex("#261214");
    }

    // Crisp diagonal glass reflection streaks overlaid cleanly
    for (let k = 0; k < 42; k++) {
      const gx = 34 + k, gy = 107 - k;
      if (gx >= winX0 + 2 && gx <= winX1 - 2 && gy >= winY0 + 2 && gy <= winY1 - 2) {
        if ((k > 3 && k < 32)) fb[gy * N + gx] = mix(fb[gy * N + gx], hex("#eef8ff"), 0.52);
        if ((k > 8 && k < 27)) fb[gy * N + gx + 1] = mix(fb[gy * N + gx + 1], hex("#ffffff"), 0.72);
      }
    }
    for (let k = 0; k < 20; k++) {
      const gx = 84 + k, gy = 98 - k;
      if (gx >= winX0 + 2 && gx <= winX1 - 2 && gy >= winY0 + 2 && gy <= winY1 - 2) {
        fb[gy * N + gx] = mix(fb[gy * N + gx], hex("#d8f0ff"), 0.45);
      }
    }

    // Right panel glowing timer indicator pill (no text!)
    for (let y = 63; y <= 67; y++) {
      for (let x = 125; x <= 136; x++) {
        if ((y === 63 || y === 67) && (x === 125 || x === 136)) continue;
        const core = 1 - Math.hypot((x - 130.5) / 6.5, (y - 65) / 3.2);
        fb[y * N + x] = sampleRamp(timerLed, clamp(0.35 + glow * 0.45 + core * 0.35, 0.1, 1.0), x, y, 0.12);
      }
    }

    // Upper timer dial & lower heat dial
    drawDial(131, 82, 7.5, -1.5 + Math.sin(ph) * 0.35, hex("#e03c38"));
    drawDial(131, 102, 7.5, -0.55, hex("#f57c1c"));

    // Power LED beneath chrome strip
    const ledOn = glow > 0.28;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        fb[(127 + dy) * N + (131 + dx)] = (dx === 0 && dy === 0)
          ? (ledOn ? hex("#c8ffda") : hex("#42965c"))
          : (ledOn ? hex("#3ee076") : hex("#1f6137"));
      }
    }

    // Warm shimmer motes gently rising from top louver vents
    for (let m = 0; m < 3; m++) {
      const t = ((f + m * 12) % PERIOD) / PERIOD;
      const mx = 52 + m * 24 + Math.sin(t * Math.PI * 2 + m) * 4;
      const my = 31 - t * 18;
      if (t < 0.78) {
        const c = t < 0.4 ? hex("#ffd566") : hex("#ff9e38");
        put(Math.round(mx), Math.round(my), c);
        if (t > 0.18 && t < 0.6) {
          put(Math.round(mx) + 1, Math.round(my), hex("#fff3bd"));
          put(Math.round(mx), Math.round(my) - 1, c);
        }
      }
    }

    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_oven_toaster_hi;
},
function(){
const app_blender_mixer_hi = (() => {
  const N = 164;
  const PERIOD = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c1, c2, t) {
    const k = clamp(t, 0, 1);
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function makeRamp(stops, steps) {
    const cols = stops.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(p));
      r[i] = mix(cols[k], cols[k + 1], p - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sampleRamp(ramp, l, x, y, amt) {
    const d = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * (ramp.length - 1) + d * amt + 0.5), 0, ramp.length - 1)];
  }
  function rrectSDF(x, y, x0, y0, x1, y1, rad) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hx = (x1 - x0) * 0.5 - rad, hy = (y1 - y0) * 0.5 - rad;
    const dx = Math.abs(x - cx) - hx, dy = Math.abs(y - cy) - hy;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - rad;
  }

  const white = makeRamp(["#5d6680", "#8993b0", "#bcc5db", "#e1e7f5", "#f5f8ff", "#ffffff"], 12);
  const dark = makeRamp(["#15111f", "#272136", "#3d3552", "#5c5273", "#857a9e"], 10);
  const steel = makeRamp(["#353d52", "#5d6882", "#919eb8", "#cbd4e8", "#ffffff"], 10);
  const glass = makeRamp(["#49779e", "#76a9cf", "#a8d3f0", "#d9f1ff", "#ffffff"], 10);
  const juice = makeRamp(["#7a1e08", "#ba3c0e", "#e66614", "#fa911e", "#ffbd36", "#ffdf6e", "#fff4b8"], 14);
  const redBtn = makeRamp(["#5c1220", "#a62234", "#e3424c", "#ff8e84"], 8);
  const outK = hex("#22172b");
  const ox = 76;

  // Pre-bake static cord, motor base, lid, handle, spout
  const staticBuf = new Uint32Array(N * N);
  const staticOcc = new Uint8Array(N * N);

  function buildStatic() {
    const raw = new Uint32Array(N * N);
    // Short trailing power cord stub curving off the right base
    for (let i = 0; i <= 26; i++) {
      const cx = 109 + i;
      const cy = 132 + Math.sin(i * 0.28) * 3.2;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.5) {
            const x = Math.round(cx + dx), y = Math.round(cy + dy);
            raw[y * N + x] = sampleRamp(dark, clamp(0.45 - dy * 0.16, 0.05, 0.85), x, y, 0.15);
          }
        }
      }
    }
    // Rubber leveling feet
    for (const fx of [48, 97]) {
      for (let y = 139; y <= 147; y++) {
        for (let x = fx; x <= fx + 11; x++) {
          if (rrectSDF(x, y, fx, 139, fx + 11, 147, 2.5) <= 0) {
            raw[y * N + x] = sampleRamp(dark, x < fx + 4 ? 0.45 : 0.15, x, y, 0.2);
          }
        }
      }
    }
    // Ergonomic sculpted right carafe handle
    for (let y = 39; y <= 92; y++) {
      const t = (y - 39) / 53;
      const arch = Math.sin(t * Math.PI);
      const xIn = ox + 30 - t * 6.5;
      const xOut = xIn + 8.5 + arch * 13.5;
      for (let x = Math.floor(xIn); x <= Math.ceil(xOut); x++) {
        if (y >= 46 && y <= 84 && x < xOut - 7.5 && x > xIn + 2.5) continue;
        const l = 0.56 - ((x - xIn) / Math.max(1, xOut - xIn)) * 0.35 - t * 0.16 + (y < 46 ? 0.22 : 0);
        raw[y * N + x] = sampleRamp(dark, clamp(l, 0.05, 0.92), x, y, 0.28);
      }
    }
    // Left pouring spout lip
    for (let y = 34; y <= 46; y++) {
      const w = (46 - y) * 0.72;
      for (let x = Math.floor(ox - 34 - w); x <= ox - 28; x++) {
        raw[y * N + x] = sampleRamp(glass, clamp(0.86 - (y - 34) * 0.045, 0.15, 0.98), x, y, 0.18);
      }
    }
    // Pearl-white trapezoidal motor housing
    for (let y = 98; y <= 143; y++) {
      const t = (y - 98) / 45;
      const hw = 25.0 + Math.pow(t, 0.78) * 14.2;
      for (let x = Math.floor(ox - hw); x <= Math.ceil(ox + hw); x++) {
        const nx = (x - ox) / hw;
        if (y >= 140 && Math.abs(nx) > 0.95 - (y - 140) * 0.02) continue;
        let l = 0.66 - nx * 0.34 - t * 0.14;
        if (y <= 104) l -= (104 - y) * 0.035;
        if (y >= 136) l -= (y - 136) * 0.03;
        // High-gloss curved highlight stripe on left
        if (nx > -0.68 && nx < -0.46) l += (1 - Math.abs(nx + 0.57) / 0.12) * 0.24;
        raw[y * N + x] = sampleRamp(white, clamp(l, 0.06, 0.99), x, y, 0.32);
      }
    }
    // Ribbed charcoal drive collar ring
    for (let y = 91; y <= 101; y++) {
      for (let x = ox - 26; x <= ox + 26; x++) {
        const nx = (x - ox) / 26;
        const flute = Math.sin(nx * 24) * 0.10;
        const l = 0.44 - nx * 0.28 + (y === 91 ? 0.22 : y === 101 ? -0.18 : 0) + flute;
        raw[y * N + x] = sampleRamp(dark, clamp(l, 0.04, 0.92), x, y, 0.22);
      }
    }
    // Control panel recess (zero text!)
    for (let y = 112; y <= 133; y++) {
      for (let x = ox - 19; x <= ox + 19; x++) {
        const d = rrectSDF(x, y, ox - 19, 112, ox + 19, 133, 5);
        if (d > 0) continue;
        const l = 0.26 - (y - 112) * 0.008 - (x - ox) * 0.004;
        raw[y * N + x] = sampleRamp(dark, clamp(l, 0.04, 0.7), x, y, 0.15);
      }
    }
    // Red glossy power button
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.2) {
          const x = ox - 9 + dx, y = 122 + dy;
          raw[y * N + x] = sampleRamp(redBtn, clamp(0.66 - dx * 0.08 - dy * 0.1, 0.08, 0.98), x, y, 0.18);
        }
      }
    }
    // Sculpted white speed buttons
    for (const bx of [ox + 2, ox + 10]) {
      for (let y = 117; y <= 123; y++) {
        for (let x = bx; x <= bx + 5; x++) {
          if (rrectSDF(x, y, bx, 117, bx + 5, 123, 1.4) <= 0) {
            raw[y * N + x] = sampleRamp(white, clamp(0.84 - (y - 117) * 0.09 - (x - bx) * 0.03, 0.15, 0.99), x, y, 0.15);
          }
        }
      }
    }
    // Top charcoal dome lid
    for (let y = 24; y <= 36; y++) {
      const t = (y - 24) / 12;
      const hw = 24.5 + Math.pow(t, 0.7) * 11.2;
      for (let x = Math.floor(ox - hw); x <= Math.ceil(ox + hw); x++) {
        const nx = (x - ox) / hw;
        const l = 0.56 - nx * 0.30 - (t - 0.3) * 0.25 + (y <= 27 ? 0.18 : 0);
        raw[y * N + x] = sampleRamp(dark, clamp(l, 0.06, 0.95), x, y, 0.25);
      }
    }
    // Transparent measuring center cap on top of lid
    for (let y = 17; y <= 25; y++) {
      for (let x = ox - 11; x <= ox + 11; x++) {
        const nx = (x - ox) / 11;
        if (y === 17 && Math.abs(nx) > 0.75) continue;
        raw[y * N + x] = sampleRamp(glass, clamp(0.72 - nx * 0.34 - (y - 17) * 0.03, 0.15, 0.99), x, y, 0.2);
      }
    }
    for (let y = 15; y <= 149; y++) {
      for (let x = 35; x <= 140; x++) {
        const i = y * N + x;
        if (raw[i]) { staticBuf[i] = raw[i]; staticOcc[i] = 1; }
        else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
          staticBuf[i] = outK; staticOcc[i] = 1;
        }
      }
    }
  }
  buildStatic();

  function put(x, y, c) {
    if (x >= 3 && y >= 3 && x < N - 3 && y < N - 3) fb[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const vib = (f % 4 === 1) ? 1 : 0;

    fb.fill(0);
    // Copy static motor base, handle, lid with gentle motor hum offset on upper assembly
    for (let y = 15; y <= 149; y++) {
      const sy = (y < 93 && vib) ? y + 1 : y;
      const dRow = y * N;
      const sRow = sy * N;
      for (let x = 35; x <= 140; x++) {
        if (staticOcc[sRow + x]) fb[dRow + x] = staticBuf[sRow + x];
      }
    }

    // Blinking power LED on panel
    const ledLit = (f % 8) < 5;
    for (let dy = 0; dy < 3; dy++) {
      for (let dx = 0; dx < 12; dx++) {
        const x = ox + 3 + dx, y = 126 + dy;
        fb[y * N + x] = ledLit
          ? (dx < 4 ? hex("#b8ffd0") : hex("#42de76"))
          : hex("#1d5932");
      }
    }

    // Transparent fluted glass carafe with swirling vibrant orange juice
    const jTop = 35 + vib, jBot = 92 + vib;
    for (let y = jTop; y <= jBot; y++) {
      const t = (y - jTop) / (jBot - jTop);
      const hw = 33.8 - Math.pow(t, 1.08) * 9.8;
      for (let x = Math.floor(ox - hw - 1); x <= Math.ceil(ox + hw + 1); x++) {
        const nx = (x - ox) / hw;
        const absNx = Math.abs(nx);
        if (absNx > 1.04) continue;
        if (absNx > 0.99) {
          fb[y * N + x] = outK;
          continue;
        }
        // Thick glass outer walls
        if (absNx > 0.90) {
          const wallL = nx < 0 ? 0.88 - (absNx - 0.90) * 3 : 0.25 + (1 - absNx) * 2;
          fb[y * N + x] = sampleRamp(glass, clamp(wallL, 0.12, 0.99), x, y, 0.15);
          continue;
        }

        // Dynamic concave vortex liquid surface
        const wave = Math.sin(nx * 5.8 - ph * 3.0) * 3.2 + Math.cos(ph * 2.0 + nx * 3.1) * 1.8;
        const funnel = (1 - Math.min(1, absNx * 1.5)) * 7.8;
        const surfY = jTop + 12.0 + funnel + wave;

        if (y < surfY) {
          // Empty upper glass with dynamic orange splash droplets
          const splash = Math.sin(x * 0.82 + ph * 4.0) * Math.cos(y * 0.55 - ph * 2.0);
          if (splash > 0.72 && y > surfY - 12 && absNx < 0.78) {
            fb[y * N + x] = splash > 0.85 ? hex("#ffdb66") : hex("#ff9924");
          } else {
            let gl = 0.58 - nx * 0.24;
            if (nx > -0.66 && nx < -0.46) gl = 0.95;
            else if (nx > 0.54 && nx < 0.68) gl = 0.76;
            fb[y * N + x] = sampleRamp(glass, clamp(gl, 0.2, 0.99), x, y, 0.2);
          }
          continue;
        }

        // Frothy pale foam crest
        if (y < surfY + 4.4) {
          const fWave = Math.sin(x * 0.65 - ph * 4.0) * 0.25;
          fb[y * N + x] = sampleRamp(juice, clamp(0.84 + fWave + (y < surfY + 1.8 ? 0.15 : -0.08), 0.55, 1.0), x, y, 0.35);
          continue;
        }

        // High-speed helical swirl currents inside orange juice
        const depth = (y - surfY) / Math.max(1, jBot - surfY);
        const swirl = Math.sin(nx * 4.8 + y * 0.26 - ph * 2.0) * 0.5 + Math.cos(nx * 3.1 - y * 0.19 + ph * 2.0) * 0.5;
        let jl = 0.48 - nx * 0.24 + swirl * 0.26 + (1 - depth) * 0.18;

        // Orbiting citrus bubbles & pulp specks
        const b1 = Math.hypot(x - (ox + Math.sin(ph * 2) * 14), y - (66 + Math.cos(ph * 2) * 8));
        const b2 = Math.hypot(x - (ox - Math.sin(ph * 2 + 1.1) * 12), y - (78 - Math.cos(ph * 2 + 1.1) * 6));
        const b3 = Math.hypot(x - (ox + Math.cos(ph * 3) * 8), y - (56 + Math.sin(ph * 3) * 4));
        if (b1 < 3.0 || b2 < 2.5 || b3 < 2.1) {
          fb[y * N + x] = b1 < 1.3 || b2 < 1.1 || b3 < 1.0 ? hex("#ffffff") : hex("#ffed9e");
          continue;
        }

        // Spinning stainless-steel cross blades visible near carafe floor
        if (y >= jBot - 8 && absNx < 0.62) {
          const bladeSweep = Math.sin(ph * 4 + nx * 6.5);
          if (bladeSweep > 0.28 && y >= jBot - 5 && y <= jBot - 2) {
            fb[y * N + x] = sampleRamp(steel, clamp(0.65 + bladeSweep * 0.3, 0.2, 1.0), x, y, 0.15);
            continue;
          }
          if (y >= jBot - 3 && absNx < 0.28) {
            fb[y * N + x] = steel[3];
            continue;
          }
        }

        // Vertical glossy carafe refraction streak overlaying the juice
        if (nx > -0.68 && nx < -0.50 && y > jTop + 6 && y < jBot - 5) {
          const sheen = Math.exp(-Math.pow((nx + 0.59) / 0.08, 2));
          fb[y * N + x] = mix(sampleRamp(juice, clamp(jl, 0.08, 0.96), x, y, 0.4), hex("#e8f8ff"), sheen * 0.72);
          continue;
        }

        // Minimal tick marks (no numbers!)
        if (nx > -0.34 && nx < -0.14 && ((y - jTop - 16) % 12 === 0 || (y - jTop - 16) % 12 === 1) && y > jTop + 14 && y < jBot - 8) {
          fb[y * N + x] = hex("#eef9ff");
          continue;
        }

        fb[y * N + x] = sampleRamp(juice, clamp(jl, 0.08, 0.96), x, y, 0.4);
      }
    }

    // Crisp sparkle highlights dancing near swirling carafe
    const sp = f % 12;
    if (sp < 6) {
      const gx = sp < 3 ? ox - 25 : ox + 22;
      const gy = 50 + sp * 2;
      const r = sp % 3 === 1 ? 3 : 2;
      put(gx, gy, hex("#ffffff"));
      for (let k = 1; k <= r; k++) {
        put(gx - k, gy, hex("#ffea8f")); put(gx + k, gy, hex("#ffea8f"));
        put(gx, gy - k, hex("#e0f6ff")); put(gx, gy + k, hex("#e0f6ff"));
      }
    }

    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_blender_mixer_hi;
},
function(){
const app_vacuum_canister_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c1, c2, t) {
    const k = clamp(t, 0, 1);
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function makeRamp(stops, steps) {
    const cols = stops.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(p));
      r[i] = mix(cols[k], cols[k + 1], p - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sampleRamp(ramp, l, x, y, amt) {
    const d = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * (ramp.length - 1) + d * amt + 0.5), 0, ramp.length - 1)];
  }

  const red = makeRamp(["#420c1a", "#781728", "#b02636", "#dc3f47", "#f56a62", "#ff9e90", "#ffd9cf"], 14);
  const dark = makeRamp(["#1a1524", "#2e2840", "#49405e", "#6b6185", "#968cb0"], 10);
  const steel = makeRamp(["#384159", "#606c8a", "#94a2bd", "#cfd8ec", "#ffffff"], 10);
  const outK = hex("#221426");

  function drawCircleBuf(buf, cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) continue;
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) buf[y * N + x] = fn(dx, dy, r, x, y);
      }
    }
  }
  function drawSegBuf(buf, x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const x = Math.round(cx + dx), y = Math.round(cy + dy);
            if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) buf[y * N + x] = fn(dx, dy, t, x, y);
          }
        }
      }
    }
  }
  function flushOutline(raw) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (raw[i]) fb[i] = raw[i];
        else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) fb[i] = outK;
      }
    }
  }

  // Pre-bake static canister body, wheels, nozzle head
  const bodyBuf = new Uint32Array(N * N);
  const bodyOcc = new Uint8Array(N * N);

  function buildBody() {
    const raw = new Uint32Array(N * N);
    // Floor suction nozzle head
    for (let y = 114; y <= 130; y++) {
      const t = (y - 114) / 16;
      const x0 = 29 + (1 - t) * 11;
      const x1 = 68 - (1 - t) * 5;
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (y === 114 && x < x0 + 3) continue;
        const nx = (x - 48) / 20;
        if (y <= 121) {
          const l = 0.68 - nx * 0.24 - (y - 114) * 0.04;
          raw[y * N + x] = sampleRamp(red, clamp(l, 0.12, 0.96), x, y, 0.3);
        } else if (y <= 123) {
          raw[y * N + x] = sampleRamp(dark, 0.56 - nx * 0.2, x, y, 0.15);
        } else {
          raw[y * N + x] = sampleRamp(dark, y >= 128 ? 0.12 : 0.30 - nx * 0.12, x, y, 0.2);
        }
      }
    }
    // Head side guide wheel & intake lip slot
    drawCircleBuf(raw, 61, 127, 3.6, (dx, dy, r, x, y) => sampleRamp(steel, clamp(0.7 - dx * 0.1 - dy * 0.1, 0.15, 0.98), x, y, 0.15));
    for (let y = 126; y <= 129; y++) for (let x = 31; x <= 37; x++) raw[y * N + x] = hex("#0e0a14");

    // Sculpted glossy red canister body (smooth tapered nose)
    for (let y = 71; y <= 124; y++) {
      for (let x = 76; x <= 148; x++) {
        const u = (x - 113) / 36.0;
        const v = (y - 101) / 26.0;
        const boost = u > 0 ? u * 0.18 : -u * 0.12;
        const d = u * u + Math.pow(v + boost, 2);
        if (d > 1.03 || y > 121) continue;
        const z = Math.sqrt(clamp(1 - d, 0, 1));
        if (y >= 112) {
          // Dark bumper skirt
          raw[y * N + x] = sampleRamp(dark, clamp(0.42 - u * 0.25 - (y - 112) * 0.03, 0.05, 0.8), x, y, 0.22);
          continue;
        }
        if (x <= 91 && y >= 90 && y <= 105) {
          // Hose intake collar
          raw[y * N + x] = sampleRamp(dark, clamp(0.48 - (y - 97) * 0.05, 0.06, 0.82), x, y, 0.2);
          continue;
        }
        if (x >= 127 && x <= 141 && y >= 86 && y <= 104 && ((y - 86) % 4 < 2)) {
          // Rear exhaust louver slits
          raw[y * N + x] = hex("#181220");
          continue;
        }
        let l = 0.26 + clamp(-0.36 * u - 0.56 * v + 0.66 * z, 0, 1) * 0.72;
        // High-gloss curved studio highlight band
        const glossDist = Math.abs(v + 0.52 + u * 0.18);
        if (u > -0.68 && u < 0.22 && glossDist < 0.16) {
          l += (0.16 - glossDist) * 1.4;
        }
        raw[y * N + x] = sampleRamp(red, clamp(l, 0.05, 0.98), x, y, 0.4);
      }
    }
    // Silver foot buttons (power & cord rewind)
    drawCircleBuf(raw, 108, 86, 6.2, (dx, dy, r, x, y) => {
      const d = Math.hypot(dx, dy);
      if (d > r - 1.2) return dark[2];
      return sampleRamp(steel, clamp(0.76 - dx * 0.08 - dy * 0.08, 0.18, 0.99), x, y, 0.2);
    });
    drawCircleBuf(raw, 124, 84, 4.6, (dx, dy, r, x, y) => {
      const d = Math.hypot(dx, dy);
      if (d > r - 1.0) return dark[2];
      return sampleRamp(steel, clamp(0.72 - dx * 0.08 - dy * 0.08, 0.18, 0.99), x, y, 0.2);
    });
    // Large rubber-treaded rear wheel with multi-spoke metallic hubcap
    drawCircleBuf(raw, 129, 118, 15.2, (dx, dy, r, x, y) => {
      const d = Math.hypot(dx, dy);
      if (d > r - 4.5) {
        const tread = Math.sin(Math.atan2(dy, dx) * 18) * 0.06;
        return sampleRamp(dark, clamp(0.35 - dy * 0.025 + tread, 0.04, 0.72), x, y, 0.2);
      }
      if (d > r - 9.2) {
        const spoke = Math.abs(Math.sin(Math.atan2(dy, dx) * 3)) < 0.22;
        return sampleRamp(steel, clamp((spoke ? 0.42 : 0.74) - dx * 0.03 - dy * 0.04, 0.12, 0.99), x, y, 0.2);
      }
      return sampleRamp(dark, clamp(0.42 - dy * 0.05, 0.06, 0.8), x, y, 0.15);
    });
    // Front caster wheel
    drawCircleBuf(raw, 88, 124, 5.8, (dx, dy, r, x, y) => {
      return sampleRamp(dark, clamp(0.44 - dy * 0.06, 0.05, 0.75), x, y, 0.18);
    });

    for (let y = 69; y <= 136; y++) {
      for (let x = 27; x <= 152; x++) {
        const i = y * N + x;
        if (raw[i]) { bodyBuf[i] = raw[i]; bodyOcc[i] = 1; }
        else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
          bodyBuf[i] = outK; bodyOcc[i] = 1;
        }
      }
    }
  }
  buildBody();

  function put(x, y, c) {
    if (x >= 3 && y >= 3 && x < N - 3 && y < N - 3) fb[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const bob = Math.sin(ph) * 2.1;

    fb.fill(0);

    // 1. Dynamic arching corrugated flexible accordion hose
    tmp.fill(0);
    const p0x = 58, p0y = 58 + bob * 0.7;
    const p1x = 80, p1y = 26 - bob * 0.5;
    const p2x = 114, p2y = 32 + bob * 0.4;
    const p3x = 89, p3y = 97;
    const steps = 112;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      const hx = u * u * u * p0x + 3 * u * u * t * p1x + 3 * u * t * t * p2x + t * t * t * p3x;
      const hy = u * u * u * p0y + 3 * u * u * t * p1y + 3 * u * t * t * p2y + t * t * t * p3y;
      const ridge = (i % 3 === 0);
      drawCircleBuf(tmp, hx, hy, ridge ? 6.2 : 4.8, (dx, dy, r, x, y) => {
        const l = (ridge ? 0.66 : 0.28) - dy * 0.09 - dx * 0.025;
        return sampleRamp(dark, clamp(l, 0.04, 0.98), x, y, 0.2);
      });
    }
    flushOutline(tmp);

    // 2. Telescoping stainless steel wand & ergonomic handle grip
    tmp.fill(0);
    drawSegBuf(tmp, 56, 56 + bob * 0.7, 46, 118, 4.4, (dx, dy, t, x, y) => {
      const l = 0.66 - dx * 0.14 - dy * 0.03;
      return sampleRamp(steel, clamp(l, 0.10, 1.0), x, y, 0.18);
    });
    // Handle grip curve
    drawSegBuf(tmp, 60, 52 + bob * 0.7, 53, 68 + bob * 0.5, 5.6, (dx, dy, t, x, y) => {
      const l = 0.50 - dx * 0.08 - dy * 0.04;
      return sampleRamp(dark, clamp(l, 0.06, 0.88), x, y, 0.2);
    });
    // Red telescopic locking collar ring
    drawCircleBuf(tmp, 51, 86 + bob * 0.35, 5.6, (dx, dy, r, x, y) => {
      return sampleRamp(red, clamp(0.68 - dx * 0.1 - dy * 0.1, 0.12, 0.95), x, y, 0.18);
    });
    flushOutline(tmp);

    // 3. Static canister body, wheels & floor nozzle
    for (let i = 0; i < N * N; i++) {
      if (bodyOcc[i]) fb[i] = bodyBuf[i];
    }

    // Power indicator LED on canister nose
    const ledBright = (f % 12) < 8;
    for (let dy = 0; dy < 3; dy++) {
      for (let dx = 0; dx < 5; dx++) {
        fb[(92 + dy) * N + (95 + dx)] = ledBright
          ? (dx === 1 && dy === 1 ? hex("#d6ffe0") : hex("#42e076"))
          : hex("#23663a");
      }
    }

    // 4. Sparkling suction motes & crisp wind lines zipping into nozzle
    const motes = [
      { off: 0, sx: 10, sy: 104, c1: hex("#7ae0ff"), c2: hex("#ffffff") },
      { off: 9, sx: 8, sy: 122, c1: hex("#ffe46e"), c2: hex("#ffffff") },
      { off: 18, sx: 11, sy: 113, c1: hex("#b8f5ff"), c2: hex("#ffffff") },
      { off: 27, sx: 9, sy: 128, c1: hex("#78e3ff"), c2: hex("#e8fcff") },
      { off: 5, sx: 14, sy: 109, c1: hex("#fff0a8"), c2: hex("#ffffff") }
    ];
    for (const m of motes) {
      const t = ((f + m.off) % PERIOD) / PERIOD;
      const ease = t * t;
      const mx = Math.round(m.sx + (32 - m.sx) * ease);
      const my = Math.round(m.sy + (126 - m.sy) * ease + Math.sin(t * Math.PI * 2) * 2.0);
      if (t < 0.88) {
        put(mx, my, m.c2);
        if (t > 0.16 && t < 0.72) {
          put(mx - 1, my, m.c1); put(mx + 1, my, m.c1);
          put(mx, my - 1, m.c1); put(mx, my + 1, m.c1);
          put(mx - 2, my, m.c1);
        }
      }
    }
    for (let k = 0; k < 2; k++) {
      const wt = ((f + k * 18) % PERIOD) / PERIOD;
      const wx = Math.round(10 + wt * 20);
      const wy = k === 0 ? Math.round(115 + wt * 9) : 124;
      if (wx < 30) {
        for (let i = 0; i < 6; i++) put(wx + i, wy, i > 3 ? hex("#ffffff") : hex("#9ceeff"));
      }
    }

    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_vacuum_canister_hi;
},
function(){
const app_iron_steam_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c1, c2, t) {
    const k = clamp(t, 0, 1);
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function makeRamp(stops, steps) {
    const cols = stops.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(p));
      r[i] = mix(cols[k], cols[k + 1], p - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sampleRamp(ramp, l, x, y, amt) {
    const d = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * (ramp.length - 1) + d * amt + 0.5), 0, ramp.length - 1)];
  }

  const white = makeRamp(["#5d6985", "#8a96b3", "#bcc7de", "#e0e7f5", "#f4f7ff", "#ffffff"], 12);
  const aqua = makeRamp(["#164d73", "#2570a1", "#3b98cc", "#64c0eb", "#9ee0fa", "#d9f6ff"], 12);
  const water = makeRamp(["#186299", "#2c89c9", "#55b8f0", "#96e0ff", "#e6faff"], 10);
  const steel = makeRamp(["#31384c", "#59637d", "#8d9ab5", "#c8d2e6", "#eef3fc", "#ffffff"], 12);
  const steamR = makeRamp(["#7a8ba8", "#a8bad6", "#cfe0f5", "#eaf4ff", "#ffffff"], 10);
  const steamEdge = hex("#617599");
  const outK = hex("#20172b");

  // Pre-bake static upper iron body (handle, soleplate, rear heel, nozzle, dial)
  const ironBuf = new Uint32Array(N * N);
  const ironOcc = new Uint8Array(N * N);

  function buildIron() {
    const raw = new Uint32Array(N * N);
    // Pointed brushed stainless-steel soleplate with sleek nose curve
    for (let y = 96; y <= 109; y++) {
      const t = (y - 96) / 13;
      const xStart = Math.round(33 - Math.pow(t, 0.85) * 12);
      const xEnd = 136;
      for (let x = xStart; x <= xEnd; x++) {
        if (y === 109 && (x < xStart + 2 || x > xEnd - 2)) continue;
        const nx = (x - 76) / 60;
        let l = 0.78 - t * 0.56 - nx * 0.14;
        if (y <= 98 && nx < -0.35) l += 0.15;
        if (y >= 102 && y <= 105 && (x === 40 || x === 57 || x === 75 || x === 93 || x === 111)) {
          raw[y * N + x] = hex("#181524");
        } else {
          raw[y * N + x] = sampleRamp(steel, clamp(l, 0.08, 0.99), x, y, 0.25);
        }
      }
    }
    // Lower pearl-white skirt around transparent water tank opening
    for (let y = 78; y <= 96; y++) {
      const t = (y - 78) / 18;
      const xStart = Math.round(50 - Math.pow(t, 0.92) * 23);
      const xEnd = Math.round(135 + t * 1.5);
      for (let x = xStart; x <= xEnd; x++) {
        const slopeTop = 96 - Math.pow(clamp((x - 27) / 108, 0, 1), 0.72) * 34;
        if (y < slopeTop && x < 102) continue;
        // Leave opening for dynamic sloshing tank water
        if (x >= 52 && x <= 106 && y >= 81 && y <= 94) continue;
        const nx = (x - 84) / 54;
        let l = 0.74 - t * 0.22 - nx * 0.18;
        if (y <= 80) l += 0.18;
        raw[y * N + x] = sampleRamp(white, clamp(l, 0.10, 0.99), x, y, 0.3);
      }
    }
    // Arched aqua & pearl-white ergonomic handle
    for (let y = 34; y <= 92; y++) {
      for (let x = 44; x <= 138; x++) {
        const isRear = x >= 112 && y >= 48 && y <= 94 && x <= 133 + (y - 48) * 0.07;
        const topArc = 40 + Math.pow((x - 94) / 54, 2) * 34;
        const botArc = topArc + 16.5;
        const isArc = x >= 52 && x <= 132 && y >= topArc && y <= botArc;
        const isFrontNose = x >= 45 && x <= 74 && y >= 65 - (x - 45) * 0.44 && y <= 90;
        if (!(isArc || isRear || isFrontNose)) continue;
        // Smooth inner handle grip cutout opening
        const u = (x - 88) / 23.5;
        const v = (y - 70.5) / 12.0;
        if (u * u + v * v < 0.96) continue;
        if (x > 134 && y > 88) continue;

        const isAqua = (isArc && y < botArc - 4.0) || (x <= 63 && y < 79);
        if (isAqua) {
          const band = (y - topArc) / 16.5;
          let l = 0.78 - band * 0.42 - (x - 92) * 0.004;
          if (band < 0.22) l += 0.22;
          raw[y * N + x] = sampleRamp(aqua, clamp(l, 0.08, 0.99), x, y, 0.32);
        } else {
          let l = 0.76 - (x - 80) * 0.005 - (y - 50) * 0.004;
          if (y > 84) l -= 0.16;
          raw[y * N + x] = sampleRamp(white, clamp(l, 0.10, 0.99), x, y, 0.28);
        }
      }
    }
    // Top aqua steam-burst push button & front mist spray nozzle
    for (let y = 37; y <= 43; y++) {
      for (let x = 67; x <= 81; x++) {
        const u = (x - 74) / 7;
        const l = 0.85 - (y - 37) * 0.10 - u * 0.12;
        raw[y * N + x] = sampleRamp(aqua, clamp(l, 0.12, 0.99), x, y, 0.18);
      }
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) {
          raw[(61 + dy) * N + (52 + dx)] = (dx === 0 && dy === 0) ? hex("#181524") : aqua[8];
        }
      }
    }
    // Center knurled metallic temperature dial seated cleanly below cutout
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.2) {
          const x = 114 + dx, y = 84 + dy;
          raw[y * N + x] = d > 4.2
            ? hex("#26293d")
            : sampleRamp(steel, clamp(0.75 - dx * 0.07 - dy * 0.08, 0.1, 0.99), x, y, 0.2);
        }
      }
    }

    for (let y = 32; y <= 112; y++) {
      for (let x = 16; x <= 142; x++) {
        const i = y * N + x;
        if (raw[i]) { ironBuf[i] = raw[i]; ironOcc[i] = 1; }
        else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
          ironBuf[i] = outK; ironOcc[i] = 1;
        }
      }
    }
  }
  buildIron();

  function addPuff(buf, cx, cy, r) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r)), x1 = Math.min(N - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r)), y1 = Math.min(N - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) {
          const l = 0.62 - (dx / r) * 0.22 - (dy / r) * 0.42;
          const col = sampleRamp(steamR, clamp(l, 0.15, 0.99), x, y, 0.3);
          const cur = buf[y * N + x];
          if (!cur || col > cur) buf[y * N + x] = col;
        }
      }
    }
  }

  function put(x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) fb[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 3.0);

    fb.fill(0);
    tmp.fill(0);

    // 1. Billowing multi-lobed fresh steam clouds jetting out beneath soleplate
    for (let i = 0; i < 11; i++) {
      const t = ((f + i * 3.27) % PERIOD) / PERIOD;
      const spread = (i - 5) * 10.6;
      const sx = 78 + spread * (0.62 + t * 0.48) + Math.sin(t * Math.PI * 2 + i) * 4.5;
      const sy = 109 + bob * 0.25 + Math.sin(t * Math.PI) * 15.5 - t * 6.5;
      const r = t < 0.18 ? 3.5 + t * 34 : t < 0.72 ? 9.6 - (t - 0.18) * 3.8 : 7.5 * (1 - (t - 0.72) / 0.28);
      if (r > 1.8) addPuff(tmp, sx, sy, r);
    }
    for (let y = 80; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (tmp[i]) fb[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) fb[i] = steamEdge;
      }
    }

    // 2. Iron main assembly with smooth hovering glide
    const dy = bob - 4;
    for (let y = 32; y <= 112; y++) {
      const ty = y + dy;
      if (ty < 4 || ty >= N - 4) continue;
      const dRow = ty * N;
      const sRow = y * N;
      for (let x = 16; x <= 142; x++) {
        if (ironOcc[sRow + x]) fb[dRow + x] = ironBuf[sRow + x];
      }
    }

    // 3. Dynamic translucent sloshing water tank opening
    for (let y = 81; y <= 94; y++) {
      for (let x = 52; x <= 106; x++) {
        const ty = y + dy;
        const slopeTop = 96 - Math.pow(clamp((x - 27) / 108, 0, 1), 0.72) * 34;
        if (y < slopeTop) continue;
        const wave = 86.2 + Math.sin(ph * 2 + x * 0.16) * 1.5;
        if (y < wave) {
          const gl = x < 68 ? 0.96 : 0.72;
          fb[ty * N + x] = sampleRamp(aqua, gl, x, ty, 0.18);
        } else if (y < wave + 1.5) {
          fb[ty * N + x] = hex("#eefcff");
        } else {
          const depth = (y - wave) / 10;
          fb[ty * N + x] = sampleRamp(water, clamp(0.68 - depth * 0.48 - (x - 52) * 0.004, 0.08, 0.95), x, ty, 0.25);
        }
      }
    }

    // Ready indicator LED on rear handle shoulder
    const amber = (f % 12) < 6;
    for (let jy = -1; jy <= 2; jy++) {
      for (let jx = -2; jx <= 2; jx++) {
        fb[(64 + dy + jy) * N + (119 + jx)] = (jx === 0 && jy === 0)
          ? hex("#ffffff")
          : (amber ? hex("#ff9933") : hex("#40de78"));
      }
    }

    // Crisp side puffs & highlight sparkle on upper aqua arch
    const sp = f % 12;
    if (sp < 8) {
      put(22 - sp, 118 + dy - Math.floor(sp * 0.4), hex("#ffffff"));
      put(136 + Math.floor(sp * 0.8), 114 + dy - Math.floor(sp * 0.5), hex("#e6f6ff"));
    }
    const tw = f % 18;
    if (tw >= 4 && tw <= 9) {
      const r = tw <= 6 ? tw - 3 : 10 - tw;
      const gx = 68, gy = 53 + dy;
      put(gx, gy, hex("#ffffff"));
      for (let k = 1; k <= r; k++) {
        put(gx - k, gy, hex("#c8f4ff")); put(gx + k, gy, hex("#c8f4ff"));
        put(gx, gy - k, hex("#c8f4ff")); put(gx, gy + k, hex("#c8f4ff"));
      }
    }

    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_iron_steam_hi;
},
function(){
const app_tv_flat_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c1, c2, t) {
    const k = clamp(t, 0, 1);
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function makeRamp(stops, steps) {
    const cols = stops.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(p));
      r[i] = mix(cols[k], cols[k + 1], p - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sampleRamp(ramp, l, x, y, amt) {
    const d = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * (ramp.length - 1) + d * amt + 0.5), 0, ramp.length - 1)];
  }
  function rrectSDF(x, y, x0, y0, x1, y1, rad) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hx = (x1 - x0) * 0.5 - rad, hy = (y1 - y0) * 0.5 - rad;
    const dx = Math.abs(x - cx) - hx, dy = Math.abs(y - cy) - hy;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - rad;
  }

  const bezel = makeRamp(["#10101c", "#1e1f30", "#30324a", "#4b4f6e", "#767b9c"], 10);
  const chrome = makeRamp(["#394054", "#6b7591", "#a6b2cc", "#dee6f7", "#ffffff"], 10);
  const sky = makeRamp(["#1f78d6", "#3899ee", "#62bafa", "#99d9ff", "#d4f2ff"], 14);
  const hillBack = makeRamp(["#1f6b3e", "#31944c", "#54bf5e", "#8ee079"], 8);
  const hillFront = makeRamp(["#22783d", "#3ca84e", "#6cd463", "#aaf08a"], 8);
  const cloudR = makeRamp(["#bdd8f2", "#e0f0ff", "#f5fbff", "#ffffff"], 8);
  const rainbowBase = ["#f03848", "#ff8224", "#ffde38", "#42d45a", "#38aaf8", "#8b5cf0"].map(hex);
  const rainbowLite = ["#ff99a3", "#ffc888", "#fff5a8", "#a4f7b0", "#a6e2ff", "#cfb8ff"].map(hex);
  const outK = hex("#140f1c");

  const sx0 = 20, sy0 = 39, sx1 = 144, sy1 = 108;

  // Pre-bake static TV chassis, side depth, metallic splayed stand
  const chassisBuf = new Uint32Array(N * N);
  const chassisOcc = new Uint8Array(N * N);

  function buildChassis() {
    const raw = new Uint32Array(N * N);
    // Center neck column
    for (let y = 117; y <= 132; y++) {
      for (let x = 73; x <= 91; x++) {
        const nx = (x - 82) / 9;
        raw[y * N + x] = sampleRamp(bezel, clamp(0.42 - nx * 0.28, 0.08, 0.85), x, y, 0.2);
      }
    }
    // Wide splayed V-shaped metallic stand feet
    for (let y = 128; y <= 138; y++) {
      const t = (y - 128) / 10;
      const spread = 28 + t * 14;
      for (let x = Math.floor(82 - spread); x <= Math.ceil(82 + spread); x++) {
        const nx = (x - 82) / spread;
        if (y >= 136 && Math.abs(nx) > 0.94) continue;
        // Cut subtle arch underneath between the two feet
        if (y >= 134 && Math.abs(nx) < 0.62) continue;
        const l = y <= 130 ? 0.82 - Math.abs(nx) * 0.22 : y <= 133 ? 0.45 - nx * 0.16 : 0.18;
        raw[y * N + x] = sampleRamp(chrome, clamp(l, 0.06, 0.99), x, y, 0.2);
      }
    }
    // Thin rear chassis 3D depth edge on top and right
    for (let x = 18; x <= 151; x++) {
      for (let y = 29; y <= 33; y++) {
        raw[y * N + x] = sampleRamp(bezel, 0.78 - (x - 18) * 0.002, x, y, 0.15);
      }
    }
    for (let y = 29; y <= 118; y++) {
      for (let x = 148; x <= 151; x++) {
        raw[y * N + x] = sampleRamp(bezel, 0.15 + (x === 148 ? 0.14 : 0), x, y, 0.15);
      }
    }
    // Sleek black beveled LCD front bezel frame
    for (let y = 32; y <= 120; y++) {
      for (let x = 13; x <= 150; x++) {
        if (rrectSDF(x, y, 13, 32, 150, 120, 4) > 0) continue;
        let l = 0.30;
        if (y <= 34 || x <= 15) l = 0.74;
        else if (y >= 118 || x >= 148) l = 0.10;
        else if (y >= 111) l = 0.38 - (y - 111) * 0.02;
        raw[y * N + x] = sampleRamp(bezel, clamp(l, 0.05, 0.92), x, y, 0.2);
      }
    }
    // Subtle metallic bottom chin emblem strip (no text!)
    for (let y = 113; y <= 115; y++) {
      for (let x = 72; x <= 92; x++) {
        raw[y * N + x] = sampleRamp(chrome, clamp(0.75 - (x - 72) * 0.022 - (y - 113) * 0.18, 0.18, 0.99), x, y, 0.15);
      }
    }
    for (let y = 27; y <= 140; y++) {
      for (let x = 11; x <= 153; x++) {
        const i = y * N + x;
        if (raw[i]) { chassisBuf[i] = raw[i]; chassisOcc[i] = 1; }
        else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
          chassisBuf[i] = outK; chassisOcc[i] = 1;
        }
      }
    }
  }
  buildChassis();

  function drawCloud(cx, cy, s) {
    const puffs = [
      [0, 0, 9.2 * s],
      [-8.5 * s, 2.8 * s, 6.8 * s],
      [8.6 * s, 3.0 * s, 6.4 * s],
      [3.2 * s, -3.5 * s, 6.0 * s],
      [-3.5 * s, -2.5 * s, 5.2 * s]
    ];
    for (const [ox, oy, r] of puffs) {
      const r2 = r * r;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const x = Math.round(cx + ox + dx), y = Math.round(cy + oy + dy);
          if (x < sx0 || x > sx1 || y < sy0 || y > sy1) continue;
          const l = 0.68 - (dy / r) * 0.42 - (dx / r) * 0.14;
          fb[y * N + x] = sampleRamp(cloudR, clamp(l, 0.12, 1.0), x, y, 0.25);
        }
      }
    }
  }

  function putScreen(x, y, c) {
    if (x >= sx0 && x <= sx1 && y >= sy0 && y <= sy1) fb[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const shimmerPos = (f / PERIOD) * 1.45 - 0.22;

    fb.fill(0);
    for (let i = 0; i < N * N; i++) if (chassisOcc[i]) fb[i] = chassisBuf[i];

    // 1. Vibrant azure blue sky & shimmering curved rainbow landscape inside screen
    for (let y = sy0; y <= sy1; y++) {
      const ty = (y - sy0) / (sy1 - sy0);
      for (let x = sx0; x <= sx1; x++) {
        let col = sampleRamp(sky, clamp(ty * 0.96, 0.02, 0.98), x, y, 0.55);
        const dx = x - 82, dy = y - 101;
        const dist = Math.hypot(dx, dy);
        if (dist >= 27 && dist <= 51 && y <= 101) {
          const band = Math.floor((51 - dist) / 4.0);
          if (band >= 0 && band < 6) {
            const ang = 1 - Math.atan2(-dy, dx) / Math.PI;
            const glint = Math.abs(ang - shimmerPos) < 0.095;
            col = glint ? rainbowLite[band] : rainbowBase[band];
          }
        }
        fb[y * N + x] = col;
      }
    }

    // 2. Fluffy sunlit drifting cumulus clouds
    const c1x = 46 + Math.sin(ph) * 6.5;
    const c2x = 119 - Math.sin(ph) * 5.2;
    drawCloud(c1x, 59, 0.96);
    drawCloud(c2x, 70, 0.84);

    // 3. Layered rolling sunlit green meadow hills
    for (let x = sx0; x <= sx1; x++) {
      const h1 = 91 + Math.sin((x - 18) * 0.048) * 7.8 + Math.cos(x * 0.11) * 1.4;
      const h2 = 97 + Math.cos((x - 24) * 0.056) * 6.2;
      for (let y = Math.floor(Math.min(h1, h2)); y <= sy1; y++) {
        if (y >= h2) {
          const d = (y - h2) / Math.max(1, sy1 - h2);
          fb[y * N + x] = sampleRamp(hillFront, clamp(y - h2 < 2.2 ? 0.96 : 0.72 - d * 0.55, 0.06, 0.99), x, y, 0.35);
        } else if (y >= h1) {
          const d = (y - h1) / Math.max(1, h2 - h1);
          fb[y * N + x] = sampleRamp(hillBack, clamp(y - h1 < 2.0 ? 0.92 : 0.65 - d * 0.45, 0.08, 0.96), x, y, 0.35);
        }
      }
    }

    // 4. Twinkling sparkles along the luminous rainbow
    const sIdx = f % 18;
    if (sIdx >= 2 && sIdx <= 9) {
      const r = sIdx <= 5 ? sIdx - 1 : 10 - sIdx;
      const gx = f < 18 ? 60 : 106;
      const gy = f < 18 ? 55 : 58;
      putScreen(gx, gy, hex("#ffffff"));
      for (let k = 1; k <= r; k++) {
        const c = k === r ? hex("#fff49e") : hex("#ffffff");
        putScreen(gx - k, gy, c); putScreen(gx + k, gy, c);
        putScreen(gx, gy - k, c); putScreen(gx, gy + k, c);
      }
    }

    // 5. Crisp diagonal LCD glass sheen streak + inner recessed border
    for (let k = 0; k < 32; k++) {
      const gx = sx0 + 4 + k, gy = sy0 + 34 - k;
      if (gx <= sx1 && gy >= sy0) {
        fb[gy * N + gx] = mix(fb[gy * N + gx], hex("#f2fbff"), 0.48);
        if (k > 3 && k < 24 && gy + 1 <= sy1) fb[(gy + 1) * N + gx] = mix(fb[(gy + 1) * N + gx], hex("#ffffff"), 0.34);
      }
    }
    for (let x = sx0; x <= sx1; x++) {
      fb[sy0 * N + x] = hex("#10101c");
      fb[sy1 * N + x] = hex("#10101c");
    }
    for (let y = sy0; y <= sy1; y++) {
      fb[y * N + sx0] = hex("#10101c");
      fb[y * N + sx1] = hex("#10101c");
    }

    // 6. Pulsing emerald-green power LED on lower right bezel
    const led = 0.5 + 0.5 * Math.sin(ph * 2);
    for (let dy = 0; dy < 3; dy++) {
      for (let dx = 0; dx < 7; dx++) {
        const core = (dx >= 2 && dx <= 4 && dy === 1);
        fb[(113 + dy) * N + (131 + dx)] = core && led > 0.45
          ? hex("#d4ffe2")
          : (led > 0.3 ? hex("#40de7c") : hex("#1b7341"));
      }
    }

    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_tv_flat_hi;
},
function(){
const app_halogen_heater_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c1, c2, t) {
    const k = clamp(t, 0, 1);
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function makeRamp(stops, steps) {
    const cols = stops.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(p));
      r[i] = mix(cols[k], cols[k + 1], p - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sampleRamp(ramp, l, x, y, amt) {
    const d = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * (ramp.length - 1) + d * amt + 0.5), 0, ramp.length - 1)];
  }

  const white = makeRamp(["#5d6680", "#8b94b0", "#bcc5dc", "#e0e6f5", "#f4f7ff", "#ffffff"], 12);
  const chrome = makeRamp(["#383a4f", "#646982", "#9ca3bd", "#d4dcf0", "#ffffff"], 10);
  const heat = makeRamp(["#401412", "#782012", "#b33814", "#e36119", "#ff9428", "#ffc94c", "#ffec99", "#ffffff"], 16);
  const outK = hex("#261626");

  const cx = 82, cy = 67, R = 48.0, innerR = 39.2;

  // Pre-bake static pedestal base, neck column, and outer white parabolic rim
  const staticBuf = new Uint32Array(N * N);
  const staticOcc = new Uint8Array(N * N);

  function buildStatic() {
    const raw = new Uint32Array(N * N);
    // Weighted circular pearl-white base pedestal
    for (let y = 120; y <= 146; y++) {
      const t = (y - 120) / 26;
      const hw = 32.0 + Math.sin(clamp(t * 1.18, 0, 1) * Math.PI * 0.5) * 14.5;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x - cx) / hw;
        if (y === 120 && Math.abs(nx) > 0.72) continue;
        if (y >= 143 && Math.abs(nx) > 0.90 - (y - 143) * 0.04) continue;
        let l = 0.68 - nx * 0.28 - t * 0.34;
        if (y <= 125) l += 0.16;
        if (y >= 140) l -= 0.16;
        raw[y * N + x] = sampleRamp(white, clamp(l, 0.06, 0.99), x, y, 0.32);
      }
    }
    // Center rotary switch dial on pedestal
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 6.2) {
          const l = d > 5 ? 0.25 : 0.74 - dx * 0.07 - dy * 0.08;
          raw[(133 + dy) * N + (cx + dx)] = sampleRamp(chrome, clamp(l, 0.1, 0.99), cx + dx, 133 + dy, 0.18);
        }
      }
    }
    for (let y = 128; y <= 132; y++) raw[y * N + cx] = hex("#221b2e");

    // Tapered neck column supporting dish
    for (let y = 104; y <= 122; y++) {
      const t = (y - 104) / 18;
      const hw = 11.5 + t * 2.2;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x - cx) / hw;
        let l = 0.62 - nx * 0.36;
        if (y <= 108) l -= 0.22;
        raw[y * N + x] = sampleRamp(white, clamp(l, 0.06, 0.98), x, y, 0.26);
      }
    }

    // Outer white parabolic dish rim shell
    for (let y = Math.floor(cy - R - 1); y <= Math.ceil(cy + R + 1); y++) {
      for (let x = Math.floor(cx - R - 1); x <= Math.ceil(cx + R + 1); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R || d < innerR) continue;
        const nx = dx / R, ny = dy / R;
        let l = 0.66 - nx * 0.30 - ny * 0.32;
        if (d < innerR + 3.0) l -= 0.22;
        if (d > R - 2.2) l -= 0.14;
        raw[y * N + x] = sampleRamp(white, clamp(l, 0.08, 0.99), x, y, 0.3);
      }
    }

    for (let y = 16; y <= 148; y++) {
      for (let x = 31; x <= 133; x++) {
        const i = y * N + x;
        if (raw[i]) { staticBuf[i] = raw[i]; staticOcc[i] = 1; }
        else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
          staticBuf[i] = outK; staticOcc[i] = 1;
        }
      }
    }
  }
  buildStatic();

  function put(x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) fb[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph);

    fb.fill(0);
    for (let i = 0; i < N * N; i++) if (staticOcc[i]) fb[i] = staticBuf[i];

    // 1. Concave faceted parabolic reflector bowl illuminated by halogen tube
    for (let y = Math.floor(cy - innerR); y <= Math.ceil(cy + innerR); y++) {
      for (let x = Math.floor(cx - innerR); x <= Math.ceil(cx + innerR); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > innerR) continue;
        const rt = d / innerR;
        // Faceted metallic dish flutes reflecting alternating warm rays
        const ang = Math.atan2(dy, dx);
        const facet = Math.cos(ang * 12) * 0.075 + Math.cos(ang * 6) * 0.04;
        if (rt > 0.87) {
          const rimL = 0.58 - (dx / innerR) * 0.25 - (dy / innerR) * 0.28 + pulse * 0.14;
          fb[y * N + x] = mix(sampleRamp(chrome, clamp(rimL, 0.12, 0.99), x, y, 0.2), hex("#ff9e38"), 0.28 + pulse * 0.18);
          continue;
        }
        let hVal = (1 - rt * 0.78) * 0.68 + pulse * 0.24 + facet;
        if (d >= 8.2 && d <= 14.8) {
          // Bright glowing circular halogen quartz element ring
          const ringCenter = 1 - Math.abs(d - 11.5) / 3.3;
          hVal = 0.76 + ringCenter * 0.24 + pulse * 0.10;
        } else if (d < 8.2) {
          // Central ceramic core hub glowing warmly
          hVal = 0.42 + (1 - d / 8.2) * 0.34 + pulse * 0.12;
        }
        fb[y * N + x] = sampleRamp(heat, clamp(hVal, 0.06, 1.0), x, y, 0.42);
      }
    }

    // 2. Crisp concentric metallic wire safety guard in front of reflector bowl
    for (let y = Math.floor(cy - innerR); y <= Math.ceil(cy + innerR); y++) {
      for (let x = Math.floor(cx - innerR); x <= Math.ceil(cx + innerR); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        const ringHit = Math.abs(d - 19.5) < 0.95 || Math.abs(d - 28.5) < 0.95 || Math.abs(d - 35.8) < 0.9;
        const spokeHit = (Math.abs(dx) < 1.0 || Math.abs(dy) < 1.0) && d > 6.5 && d < innerR;
        if (ringHit || spokeHit) {
          const lit = (dx < 0 && dy < 0) ? 0.92 : (dx > 0 && dy > 0) ? 0.42 : 0.68;
          fb[y * N + x] = mix(sampleRamp(chrome, lit, x, y, 0.12), hex("#ffd588"), 0.22);
        }
      }
    }

    // Center guard mounting medallion
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.2) {
          fb[(cy + dy) * N + (cx + dx)] = d > 4.1
            ? hex("#381c18")
            : sampleRamp(chrome, clamp(0.84 - dx * 0.08 - dy * 0.09, 0.2, 1.0), cx + dx, cy + dy, 0.15);
        }
      }
    }

    // 3. Base power pilot lamp pulsing red-orange
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.5) {
          const core = dx <= 0 && dy <= 0;
          fb[(133 + dy) * N + (62 + dx)] = core && pulse > 0.45
            ? hex("#fff4c4")
            : (pulse > 0.25 ? hex("#f04038") : hex("#8a1e20"));
        }
      }
    }

    // 4. Gentle floating radiant heat sparkles around upper dish rim
    for (let k = 0; k < 5; k++) {
      const t = ((f + k * 7.2) % PERIOD) / PERIOD;
      const ang = -Math.PI * 0.84 + k * 0.42;
      const rad = R + 5.5 + t * 11.5;
      const hx = Math.round(cx + Math.cos(ang) * rad);
      const hy = Math.round(cy + Math.sin(ang) * rad);
      if (t < 0.78) {
        const c = t < 0.35 ? hex("#ffdb66") : hex("#ff962e");
        put(hx, hy, c);
        if (t > 0.15 && t < 0.56) {
          put(hx - 1, hy, hex("#fff5c2"));
          put(hx + 1, hy, c);
          put(hx, hy - 1, hex("#fff5c2"));
        }
      }
    }

    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_halogen_heater_hi;
},
function(){
const app_rice_warmer_pot_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c1, c2, t) {
    const k = clamp(t, 0, 1);
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function makeRamp(stops, steps) {
    const cols = stops.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(p));
      r[i] = mix(cols[k], cols[k + 1], p - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sampleRamp(ramp, l, x, y, amt) {
    const d = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * (ramp.length - 1) + d * amt + 0.5), 0, ramp.length - 1)];
  }
  function rrectSDF(x, y, x0, y0, x1, y1, rad) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hx = (x1 - x0) * 0.5 - rad, hy = (y1 - y0) * 0.5 - rad;
    const dx = Math.abs(x - cx) - hx, dy = Math.abs(y - cy) - hy;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - rad;
  }

  const white = makeRamp(["#707a94", "#9da7c2", "#c8d1e6", "#e4eaf7", "#f6f8ff", "#ffffff"], 12);
  const steel = makeRamp(["#343b4f", "#5e6882", "#94a0ba", "#ccd5e8", "#eef3fc", "#ffffff"], 12);
  const dark = makeRamp(["#1a1726", "#312b42", "#4d4463", "#706587"], 8);
  const water = makeRamp(["#195699", "#2a84cc", "#57bcf2", "#a2e4ff", "#e8fbff"], 10);
  const steamR = makeRamp(["#8a99b8", "#b5c5e0", "#dbe8f7", "#f2f8ff", "#ffffff"], 8);
  const red = makeRamp(["#691424", "#b82a38", "#f05458", "#ff9e96"], 8);
  const outK = hex("#22172b");
  const ox = 85;

  const potBuf = new Uint32Array(N * N);
  const potOcc = new Uint8Array(N * N);

  function buildPot() {
    const raw = new Uint32Array(N * N);
    // Ergonomic rear handle loop along right side
    for (let y = 44; y <= 116; y++) {
      for (let x = ox + 30; x <= ox + 47; x++) {
        if (y > 55 && y < 107 && x < ox + 40) continue;
        if (rrectSDF(x, y, ox + 26, 44, ox + 47, 116, 8) > 0) continue;
        const l = 0.50 - (x - (ox + 30)) * 0.025 + (y < 52 ? 0.16 : 0);
        raw[y * N + x] = sampleRamp(dark, clamp(l, 0.05, 0.90), x, y, 0.22);
      }
    }
    // Overhanging brushed-silver pouring spout nozzle on left
    for (let y = 51; y <= 73; y++) {
      const t = (y - 51) / 22;
      const x0 = ox - 50 + Math.pow(t, 1.35) * 9;
      for (let x = Math.floor(x0); x <= ox - 30; x++) {
        if (y >= 64 && x < ox - 40) continue;
        const l = 0.84 - t * 0.58 - (x - ox + 50) * 0.008;
        raw[y * N + x] = sampleRamp(steel, clamp(l, 0.08, 0.99), x, y, 0.22);
      }
    }
    for (let x = ox - 48; x <= ox - 41; x++) raw[65 * N + x] = hex("#181524");

    // Dark swivel turntable base ring
    for (let y = 134; y <= 146; y++) {
      const hw = 36.5 - (y >= 143 ? (y - 142) * 1.4 : 0);
      for (let x = Math.floor(ox - hw); x <= Math.ceil(ox + hw); x++) {
        const nx = (x - ox) / hw;
        raw[y * N + x] = sampleRamp(steel, clamp(0.48 - nx * 0.30 - (y - 134) * 0.025, 0.06, 0.88), x, y, 0.2);
      }
    }

    // Cylindrical white & brushed-steel thermo pot body
    for (let y = 49; y <= 135; y++) {
      const t = (y - 49) / 86;
      const hw = 36.0 + Math.sin(t * Math.PI) * 3.8;
      for (let x = Math.floor(ox - hw); x <= Math.ceil(ox + hw); x++) {
        const nx = (x - ox) / hw;
        const isSteel = y >= 117 || y <= 57;
        let l = 0.66 - nx * 0.40 - t * 0.08;
        if (y >= 57 && y <= 60) l -= 0.16;
        // Crisp vertical high-gloss cylindrical highlight ribbon
        if (nx > -0.68 && nx < -0.46) l += (1 - Math.abs(nx + 0.57) / 0.12) * 0.28;
        raw[y * N + x] = sampleRamp(isSteel ? steel : white, clamp(l, 0.06, 0.99), x, y, 0.3);
      }
    }

    // Brushed-silver hinged lid dome
    for (let y = 34; y <= 51; y++) {
      const t = (y - 34) / 17;
      const hw = 31.5 + Math.sin(t * Math.PI * 0.5) * 6.0;
      for (let x = Math.floor(ox - hw); x <= Math.ceil(ox + hw); x++) {
        const nx = (x - ox) / hw;
        if (y < 37 && Math.abs(nx) > 0.72 + t * 0.6) continue;
        let l = 0.72 - nx * 0.34 - t * 0.16;
        if (y <= 37) l += 0.16;
        raw[y * N + x] = sampleRamp(steel, clamp(l, 0.08, 0.99), x, y, 0.25);
      }
    }
    // Sculpted white push-dispense button on lid (no text!)
    for (let y = 31; y <= 41; y++) {
      for (let x = ox - 18; x <= ox - 1; x++) {
        if (rrectSDF(x, y, ox - 18, 31, ox - 1, 41, 3) <= 0) {
          const l = 0.90 - (y - 31) * 0.065 - (x - ox + 18) * 0.012;
          raw[y * N + x] = sampleRamp(white, clamp(l, 0.15, 1.0), x, y, 0.18);
        }
      }
    }
    // Red safety lock slider button & steam vent slot
    for (let y = 34; y <= 39; y++) {
      for (let x = ox + 3; x <= ox + 9; x++) {
        raw[y * N + x] = sampleRamp(red, clamp(0.75 - (y - 34) * 0.1 - (x - ox - 3) * 0.04, 0.12, 0.98), x, y, 0.15);
      }
    }
    for (let y = 36; y <= 39; y++) {
      for (let x = ox + 13; x <= ox + 22; x++) {
        raw[y * N + x] = hex("#181422");
      }
    }

    for (let y = 29; y <= 148; y++) {
      for (let x = 32; x <= 136; x++) {
        const i = y * N + x;
        if (raw[i]) { potBuf[i] = raw[i]; potOcc[i] = 1; }
        else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
          potBuf[i] = outK; potOcc[i] = 1;
        }
      }
    }
  }
  buildPot();

  function addSteam(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(5, Math.floor(cy - r)); y <= Math.min(40, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(60, Math.floor(cx - r)); x <= Math.min(140, Math.ceil(cx + r)); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) {
          const l = 0.66 - (dy / r) * 0.35 - (dx / r) * 0.2;
          const col = sampleRamp(steamR, clamp(l, 0.18, 1.0), x, y, 0.25);
          if (!tmp[y * N + x] || col > tmp[y * N + x]) tmp[y * N + x] = col;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    fb.fill(0);
    tmp.fill(0);

    // 1. Delicate wispy steam ribbons rising cleanly from top lid vent
    for (let s = 0; s < 2; s++) {
      const bx = ox + 15 + s * 6;
      for (let k = 0; k < 24; k++) {
        const cyc = (k - f * 0.66 + s * 11 + 72) % 22;
        if (cyc >= 13) continue;
        const sx = bx + Math.sin(k * 0.28 - ph + s * 2.1) * (3.2 + k * 0.14);
        const sy = 32 - k;
        const rad = 1.6 + Math.sin((cyc / 13) * Math.PI) * (s === 0 ? 2.8 : 2.2);
        addSteam(sx, sy, rad);
      }
    }
    for (let y = 5; y <= 39; y++) {
      for (let x = 60; x <= 140; x++) {
        const i = y * N + x;
        if (tmp[i]) fb[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) fb[i] = hex("#7686a8");
      }
    }

    // 2. Main thermo water pot body
    for (let i = 0; i < N * N; i++) if (potOcc[i]) fb[i] = potBuf[i];

    // 3. Clear vertical water-level gauge pane (zero text/digits!)
    const gx0 = ox - 10, gy0 = 70, gx1 = ox + 10, gy1 = 112;
    const waterTop = 82 + Math.sin(ph) * 1.1;
    const shimY = 82 + ((f / PERIOD) * 32);
    for (let y = gy0; y <= gy1; y++) {
      for (let x = gx0; x <= gx1; x++) {
        if (x === gx0 || x === gx1 || y === gy0 || y === gy1) {
          fb[y * N + x] = (x === gx0 || y === gy0) ? steel[7] : steel[2];
          continue;
        }
        if (y < waterTop) {
          fb[y * N + x] = x < ox - 3 ? hex("#ffffff") : hex("#dde6f5");
        } else if (y < waterTop + 2) {
          fb[y * N + x] = hex("#f0fcff");
        } else {
          const nx = (x - ox) / 10;
          const glint = Math.abs(y - shimY) < 2.6 && nx < 0.3;
          const wl = (glint ? 0.90 : 0.58 - nx * 0.34);
          fb[y * N + x] = sampleRamp(water, clamp(wl, 0.08, 0.99), x, y, 0.25);
        }
        // Minimal gauge graduation ticks on left glass edge
        if (x >= gx0 + 1 && x <= gx0 + 3 && ((y - gy0) % 7 === 0)) {
          fb[y * N + x] = hex("#262b3b");
        }
      }
    }
    // Bobbing crimson float indicator bead resting at water meniscus
    const fy = Math.round(waterTop);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.5) {
          fb[(fy + dy) * N + (ox + 2 + dx)] = (dx < 0 && dy < 0) ? red[6] : red[3];
        }
      }
    }

    // 4. Keep-warm red indicator LED and ready green LED
    const warm = 0.5 + 0.5 * Math.sin(ph * 2);
    for (let dy = 0; dy < 4; dy++) {
      for (let dx = 0; dx < 6; dx++) {
        const core = (dx === 2 && dy === 1);
        fb[(72 + dy) * N + (ox + 16 + dx)] = core && warm > 0.4 ? hex("#ffd8d4") : (warm > 0.3 ? hex("#eb4648") : hex("#9c222e"));
        fb[(80 + dy) * N + (ox + 16 + dx)] = core ? hex("#d6ffe3") : hex("#42de78");
      }
    }

    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_rice_warmer_pot_hi;
},
function(){
const app_sewing_electric_hi = (() => {
  const N = 164;
  const PERIOD = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c1, c2, t) {
    const k = clamp(t, 0, 1);
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function makeRamp(stops, steps) {
    const cols = stops.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(p));
      r[i] = mix(cols[k], cols[k + 1], p - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sampleRamp(ramp, l, x, y, amt) {
    const d = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * (ramp.length - 1) + d * amt + 0.5), 0, ramp.length - 1)];
  }
  function rrectSDF(x, y, x0, y0, x1, y1, rad) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hx = (x1 - x0) * 0.5 - rad, hy = (y1 - y0) * 0.5 - rad;
    const dx = Math.abs(x - cx) - hx, dy = Math.abs(y - cy) - hy;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - rad;
  }

  const white = makeRamp(["#5d6985", "#8a96b3", "#bcc7de", "#e0e7f5", "#f4f7ff", "#ffffff"], 12);
  const aqua = makeRamp(["#1a5c8a", "#2c84ba", "#52b1e3", "#8fd7f7", "#d4f4ff"], 10);
  const steel = makeRamp(["#343c52", "#5f6a85", "#94a2bd", "#cfd8ec", "#ffffff"], 10);
  const fabric = makeRamp(["#152f69", "#214b9e", "#3670cf", "#5f9bf0", "#9cc7ff"], 12);
  const red = makeRamp(["#631426", "#a82436", "#e0464e", "#ff9690"], 8);
  const outK = hex("#22172b");

  // Pre-bake static C-frame sewing machine housing + spool + needle plate
  const bodyBuf = new Uint32Array(N * N);
  const bodyOcc = new Uint8Array(N * N);

  function buildBody() {
    const raw = new Uint32Array(N * N);
    // Upper spool pin and crimson thread spool
    for (let y = 26; y <= 46; y++) {
      for (let x = 109; x <= 111; x++) raw[y * N + x] = steel[6];
    }
    for (let y = 28; y <= 45; y++) {
      for (let x = 101; x <= 118; x++) {
        if (y <= 30 || y >= 43) {
          raw[y * N + x] = sampleRamp(steel, 0.80 - (x - 101) * 0.03, x, y, 0.15);
        } else {
          const wound = (y % 2 === 0) ? 0.08 : -0.06;
          raw[y * N + x] = sampleRamp(red, clamp(0.68 - (x - 101) * 0.035 + wound, 0.08, 0.98), x, y, 0.2);
        }
      }
    }

    // Flatbed base chassis
    for (let y = 110; y <= 133; y++) {
      for (let x = 27; x <= 136; x++) {
        if (rrectSDF(x, y, 27, 110, 136, 133, 6) > 0) continue;
        let l = 0.72 - (y - 110) * 0.024 - (x - 27) * 0.0018;
        if (y >= 120 && y <= 123) {
          raw[y * N + x] = sampleRamp(aqua, clamp(0.76 - (x - 27) * 0.003, 0.2, 0.96), x, y, 0.18);
          continue;
        }
        raw[y * N + x] = sampleRamp(white, clamp(l, 0.08, 0.99), x, y, 0.28);
      }
    }
    // Brushed metallic needle plate inset
    for (let y = 109; y <= 113; y++) {
      for (let x = 35; x <= 61; x++) {
        raw[y * N + x] = sampleRamp(steel, clamp(0.84 - (x - 35) * 0.015 - (y - 109) * 0.14, 0.18, 1.0), x, y, 0.15);
      }
    }

    // Right vertical column + sweeping top arm + left needle head
    for (let y = 44; y <= 116; y++) {
      for (let x = 34; x <= 136; x++) {
        const inCol = rrectSDF(x, y, 89, 44, 136, 116, 11) <= 0;
        const inArm = rrectSDF(x, y, 34, 44, 128, 74, 9) <= 0;
        const inHead = rrectSDF(x, y, 34, 44, 62, 89, 7) <= 0;
        if (!(inCol || inArm || inHead)) continue;
        let l = 0.72 - (x - 34) * 0.0035 - (y - 44) * 0.005;
        if (y < 52 || x < 42) l += 0.16;
        if (y > 106 || x > 126) l -= 0.18;
        // Sky-aqua decorative ribbon band across upper arm
        if (y >= 59 && y <= 63 && x >= 63 && x <= 122) {
          raw[y * N + x] = sampleRamp(aqua, clamp(0.78 - (x - 63) * 0.004 - (y - 59) * 0.08, 0.15, 0.98), x, y, 0.2);
          continue;
        }
        // Subtle head seam panel groove
        if (x === 62 && y >= 47 && y <= 84) {
          raw[y * N + x] = white[3];
          continue;
        }
        raw[y * N + x] = sampleRamp(white, clamp(l, 0.08, 0.99), x, y, 0.3);
      }
    }

    // Metallic thread tension knob & reverse sewing lever
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx + dy * dy <= 16) raw[(72 + dy) * N + (56 + dx)] = sampleRamp(steel, 0.76 - dx * 0.08 - dy * 0.08, 56 + dx, 72 + dy, 0.15);
      }
    }
    for (let y = 104; y <= 107; y++) {
      for (let x = 97; x <= 111; x++) raw[y * N + x] = sampleRamp(steel, 0.72 - (y - 104) * 0.15, x, y, 0.15);
    }

    for (let y = 24; y <= 135; y++) {
      for (let x = 25; x <= 139; x++) {
        const i = y * N + x;
        if (raw[i]) { bodyBuf[i] = raw[i]; bodyOcc[i] = 1; }
        else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
          bodyBuf[i] = outK; bodyOcc[i] = 1;
        }
      }
    }
  }
  buildBody();

  function put(x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) fb[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const needleDrop = Math.round(7.0 * (0.5 + 0.5 * Math.sin(ph * 4)));
    const stitchShift = Math.floor(f / 2) % 6;

    fb.fill(0);
    tmp.fill(0);

    // 1. Rotating ribbed right-hand flywheel pulley (smoothly domed outer profile)
    for (let y = 51; y <= 84; y++) {
      const d = (y - 67.5) / 16.5;
      const xMax = Math.floor(146.5 - d * d * 4.5);
      for (let x = 132; x <= xMax; x++) {
        const rib = ((y + Math.floor(f * 1.5)) % 6) < 2;
        tmp[y * N + x] = sampleRamp(white, clamp((rib ? 0.90 : 0.56) - Math.abs(d) * 0.28 - (x - 132) * 0.022, 0.08, 0.99), x, y, 0.18);
      }
    }
    for (let y = 49; y <= 86; y++) {
      for (let x = 130; x <= 148; x++) {
        const i = y * N + x;
        if (tmp[i]) fb[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) fb[i] = outK;
      }
    }

    // 2. Static sewing machine body
    for (let i = 0; i < N * N; i++) if (bodyOcc[i]) fb[i] = bodyBuf[i];

    // 3. Rotating stitch selector dial & blinking green power lamp
    const dcx = 112, dcy = 90;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 9.2) continue;
        if (d > 7.6) fb[(dcy + dy) * N + (dcx + dx)] = aqua[2];
        else fb[(dcy + dy) * N + (dcx + dx)] = sampleRamp(white, clamp(0.76 - dx * 0.04 - dy * 0.05, 0.18, 0.99), dcx + dx, dcy + dy, 0.2);
      }
    }
    for (let t = 2; t <= 6; t += 0.5) {
      const px = Math.round(dcx + Math.cos(ph) * t);
      const py = Math.round(dcy + Math.sin(ph) * t);
      fb[py * N + px] = red[3];
    }
    for (let dy = 0; dy < 4; dy++) {
      for (let dx = 0; dx < 5; dx++) {
        fb[(82 + dy) * N + (96 + dx)] = (f % 8 < 4) ? hex("#45e078") : hex("#90e2ff");
      }
    }

    // 4. Taut red thread running from spool across top arm to needle eye
    for (let x = 44; x <= 102; x++) {
      const y = Math.round(31 + ((102 - x) / 58) * 12);
      put(x, y, red[4]);
    }
    for (let y = 76; y <= 92 + needleDrop; y++) put(42, y, red[4]);

    // 5. Bobbing polished steel needle & presser foot
    const nTop = 87 + needleDrop;
    const nBot = 104 + needleDrop;
    for (let y = nTop; y <= nBot; y++) {
      fb[y * N + 47] = steel[8];
      fb[y * N + 48] = steel[4];
    }
    for (let y = nTop - 2; y <= nTop + 2; y++) {
      for (let x = 45; x <= 50; x++) fb[y * N + x] = sampleRamp(steel, x < 48 ? 0.85 : 0.35, x, y, 0.15);
    }
    for (let x = 40; x <= 55; x++) {
      fb[102 * N + x] = steel[7];
      fb[103 * N + x] = steel[2];
    }

    // 6. Royal-blue woven fabric draping softly off the left edge
    tmp.fill(0);
    for (let y = 98; y <= 135; y++) {
      for (let x = 14; x <= 74; x++) {
        const topY = x >= 27 ? 105 : 105 + Math.pow((27 - x) / 13, 1.55) * 12;
        const botY = x >= 27 ? 115 + Math.sin(x * 0.22) * 1.4 : 119 + Math.pow((27 - x) / 13, 1.45) * 13;
        if (y < topY || y > botY) continue;
        const fold = Math.sin(x * 0.25 - stitchShift * 0.22) * 0.13;
        const twill = (((x + y) & 3) === 0 ? 0.05 : ((x - y) & 3) === 0 ? -0.04 : 0);
        let l = 0.62 - ((y - topY) / Math.max(1, botY - topY)) * 0.38 + fold + twill;
        if (x < 27) l -= 0.16;
        tmp[y * N + x] = sampleRamp(fabric, clamp(l, 0.08, 0.96), x, y, 0.32);
      }
    }
    for (let y = 96; y <= 137; y++) {
      for (let x = 12; x <= 76; x++) {
        const i = y * N + x;
        if (tmp[i]) fb[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) fb[i] = hex("#121f40");
      }
    }

    // 7. Advancing white dashed running stitch marching leftward
    for (let x = 28; x <= 47; x++) {
      if (((x + stitchShift) % 6) < 4) {
        put(x, 108, hex("#ffffff"));
        put(x, 109, hex("#e3efff"));
      }
    }
    for (let x = 17; x <= 27; x++) {
      if (((x + stitchShift) % 6) < 4) {
        const sy = Math.round(108 + Math.pow((27 - x) / 13, 1.55) * 11.5);
        put(x, sy, hex("#f0f7ff"));
      }
    }

    // Crisp sparkle pop at needle strike
    if (needleDrop >= 5) {
      put(54, 96, hex("#ffffff"));
      put(53, 96, hex("#a8e4ff")); put(55, 96, hex("#a8e4ff"));
      put(54, 95, hex("#a8e4ff")); put(54, 97, hex("#a8e4ff"));
    }

    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_sewing_electric_hi;
}
]);
