window.pixelBatch("9081-hi",[
function(){
const play_dartboard_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bg = new Uint32Array(N * N);
  const dartLayer = new Uint32Array(N * N);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  };
  const ramp = (arr) => arr.map(hex);
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const h2 = (x, y) => {
    let s = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    s = Math.imul(s ^ (s >>> 13), 1274126177);
    return ((s ^ (s >>> 16)) >>> 0) / 4294967296;
  };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };
  const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, amt = 0.45) => {
    const d = (b4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * amt;
    const i = clamp(Math.floor(v * r.length + d), 0, r.length - 1);
    return r[i];
  };
  const dim = (c, k) => pack(
    clamp(Math.round((c & 255) * k), 0, 255),
    clamp(Math.round(((c >> 8) & 255) * k), 0, 255),
    clamp(Math.round(((c >> 16) & 255) * k), 0, 255)
  );

  const OUT_DARK = hex("#1f111d");
  const OUT_WARM = hex("#381b1a");
  const WHT = hex("#fffdf5");
  const GL = hex("#ffe875");

  const R_WOOD = ramp(["#2c1412", "#472119", "#64301f", "#834227", "#a55c32", "#c77d46", "#e4a364", "#f7cc8f"]);
  const R_BRASS = ramp(["#59360c", "#825216", "#ad7221", "#d4992f", "#f0c14b", "#ffe382", "#fff6c2"]);
  const R_STEEL = ramp(["#3a4154", "#58627a", "#7c87a1", "#a3aec7", "#ccd4e8", "#edf2fc"]);
  const R_CHAR = ramp(["#15121d", "#221e2e", "#322d42", "#453f59", "#5c5573", "#756d8f"]);
  const R_CREAM = ramp(["#9c8d73", "#b8a88b", "#cfc1a5", "#e3d6bc", "#f2e8d4", "#faf3e6", "#fffbf2"]);
  const R_RED = ramp(["#4f0c1a", "#781324", "#a61c2e", "#cf2936", "#eb4244", "#ff6b5c", "#ff9b87", "#ffd0be"]);
  const R_GRN = ramp(["#0b3021", "#124d34", "#1b6e47", "#269459", "#37ba6c", "#62db83", "#a2f2b0"]);

  const CX = 67, CY = 86;
  const RX = 52.0, RY = 57.5;
  const SEG_ANGLE = (Math.PI * 2) / 20;

  // Build static 3/4 walnut cabinet dartboard with sisal fiber grain & metallic spider wires
  for (let y = 14; y < N - 14; y++) {
    for (let x = 10; x < N - 10; x++) {
      const idx = y * N + x;

      // 3/4 extruded walnut cabinet rim behind face (shifted down-right)
      const dxC = (x - (CX + 12.2)) / (RX + 7.4);
      const dyC = (y - (CY + 3.4)) / (RY + 7.0);
      const dCab = Math.hypot(dxC, dyC);

      const dxR = (x - (CX + 6.4)) / (RX + 5.6);
      const dyR = (y - (CY + 1.8)) / (RY + 5.2);
      const dBrass = Math.hypot(dxR, dyR);

      const dx = (x - CX) / RX;
      const dy = (y - CY) / RY;
      const d = Math.hypot(dx, dy);

      if (d <= 1.0) {
        const light = 0.48 - 0.34 * dx - 0.38 * dy;
        let ang = Math.atan2(dy, dx) + Math.PI / 20;
        if (ang < 0) ang += Math.PI * 2;
        const seg = Math.floor(ang / SEG_ANGLE) % 20;
        const frac = ang / SEG_ANGLE - seg;
        const distWireArc = Math.min(frac, 1 - frac) * d * 55;
        const even = (seg & 1) === 0;
        const bristle = (h2(x, y) - 0.5) * 0.16 + (vnoise(x * 0.45, y * 0.45) - 0.5) * 0.14;

        // Outer beveled walnut bezel frame (0.93..1.0)
        if (d > 0.935) {
          const grain = Math.sin((ang * 9) + vnoise(x * 0.18, y * 0.18) * 5.0) * 0.12;
          const rimCurve = 1 - Math.abs((d - 0.968) / 0.033);
          const v = clamp(light * 0.85 + grain + rimCurve * 0.25, 0.05, 0.98);
          bg[idx] = pick(R_WOOD, v, x, y, 0.4);
          continue;
        }
        // Brass inner inlay fillet ring
        if (d > 0.916) {
          const v = clamp(light * 0.92 + 0.18 + Math.cos(ang * 2 + 0.7) * 0.12, 0.1, 0.99);
          bg[idx] = pick(R_BRASS, v, x, y, 0.3);
          continue;
        }
        // Black outer number ring with carved metallic marker pips (zero text!)
        if (d > 0.822) {
          let v = clamp(light * 0.72 + bristle * 0.35 + 0.08, 0.04, 0.9);
          bg[idx] = pick(R_CHAR, v, x, y, 0.35);
          // Decorative brass pip bars centered per wedge
          if (d > 0.846 && d < 0.896 && Math.abs(frac - 0.5) < (even ? 0.15 : 0.09)) {
            const pV = clamp(0.45 + light * 0.55 + (d > 0.87 ? -0.15 : 0.18), 0.15, 0.99);
            bg[idx] = pick(even ? R_STEEL : R_BRASS, pV, x, y, 0.25);
          }
          continue;
        }

        // Raised metallic spider wires separating rings & wedges
        const onWire =
          (d > 0.165 && (distWireArc < 0.58 || Math.abs(d - 0.822) < 0.014 || Math.abs(d - 0.715) < 0.013 || Math.abs(d - 0.482) < 0.013 || Math.abs(d - 0.388) < 0.013)) ||
          Math.abs(d - 0.172) < 0.013 ||
          Math.abs(d - 0.096) < 0.012;
        if (onWire) {
          const wv = clamp(0.42 + light * 0.62 + (Math.sin(ang * 3) * 0.08), 0.15, 0.99);
          bg[idx] = pick(R_STEEL, wv, x, y, 0.25);
          continue;
        }

        // Sisal board scoring zones with authentic fibrous texture + dart dimples
        const pinHole = h2(x * 3 + 7, y * 5 + 11) > 0.992 && d > 0.18 && d < 0.79;
        const innerTint = clamp(light + bristle + (pinHole ? -0.35 : 0), 0.04, 0.97);
        const isDouble = d >= 0.715 && d <= 0.822;
        const isTriple = d >= 0.388 && d <= 0.482;

        if (d <= 0.096) {
          bg[idx] = pick(R_RED, clamp(innerTint + 0.12, 0.1, 0.98), x, y, 0.3);
        } else if (d <= 0.172) {
          bg[idx] = pick(R_GRN, clamp(innerTint + 0.06, 0.08, 0.95), x, y, 0.3);
        } else if (isDouble || isTriple) {
          bg[idx] = pick(even ? R_RED : R_GRN, clamp(innerTint + 0.04, 0.06, 0.96), x, y, 0.35);
        } else {
          bg[idx] = pick(even ? R_CHAR : R_CREAM, clamp(innerTint + (even ? -0.02 : 0.06), 0.05, 0.96), x, y, 0.4);
        }
      } else if (dBrass <= 1.0 && x > CX - 6) {
        const ang = Math.atan2(dyR, dxR);
        const v = clamp(0.28 + 0.48 * (-Math.sin(ang + 0.6)) + (dBrass > 0.94 ? -0.18 : 0.06), 0.05, 0.95);
        bg[idx] = pick(R_BRASS, v, x, y, 0.35);
      } else if (dCab <= 1.0 && x > CX - 8) {
        const ang = Math.atan2(dyC, dxC);
        const band = Math.sin(y * 0.24 + vnoise(x * 0.12, y * 0.2) * 4.2) * 0.11;
        const v = clamp(0.26 - 0.22 * dxC - 0.34 * dyC + band + (dCab > 0.96 ? -0.18 : 0.05), 0.04, 0.88);
        bg[idx] = pick(R_WOOD, v, x, y, 0.45);
      }
    }
  }

  // Brass corner rivets around the walnut outer bezel
  for (let i = 0; i < 8; i++) {
    const a = i * (Math.PI / 4) + Math.PI / 8;
    const rx = Math.round(CX + Math.cos(a) * (RX * 0.968));
    const ry = Math.round(CY + Math.sin(a) * (RY * 0.968));
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const dist = Math.hypot(dx, dy);
        if (dist > 2.2) continue;
        const v = clamp(0.65 - 0.22 * dx - 0.26 * dy + (dist > 1.5 ? -0.35 : 0.08), 0.06, 0.99);
        bg[(ry + dy) * N + (rx + dx)] = pick(R_BRASS, v, rx + dx, ry + dy, 0.15);
      }
    }
  }

  // Soft cast shadow from the stuck dart falling across the upper-right face
  for (let s = 1; s < 52; s++) {
    const sx = CX + s * 1.02;
    const sy = CY - s * 0.22 + 5.5 + s * 0.05;
    const spread = 2.0 + s * 0.06 + (s > 30 ? 4.5 : 0);
    for (let dy = -Math.ceil(spread); dy <= Math.ceil(spread); dy++) {
      const px = Math.round(sx);
      const py = Math.round(sy + dy);
      if (px < 10 || py < 10 || px >= N - 10 || py >= N - 10) continue;
      const dx = (px - CX) / RX, dyN = (py - CY) / RY;
      if (Math.hypot(dx, dyN) > 0.92) continue;
      const i = py * N + px;
      const fade = 1 - Math.abs(dy) / (spread + 0.5);
      if (bg[i] && fade > 0.18) bg[i] = dim(bg[i], 0.62 + 0.22 * (1 - fade));
    }
  }

  // Selective crisp outline around board silhouette
  const snap = bg.slice();
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!snap[i]) {
        if (snap[i - 1] || snap[i + 1] || snap[i - N] || snap[i + N]) {
          bg[i] = y < CY - 28 && x < CX + 18 ? OUT_WARM : OUT_DARK;
        }
      }
    }
  }
  for (let y = 1; y < N - 2; y++) {
    for (let x = 1; x < N - 2; x++) {
      const i = y * N + x;
      if (!bg[i] && y > CY && snap[i - N]) bg[i] = OUT_DARK;
    }
  }

  const dpx = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix < N - 5 && iy < N - 5) dartLayer[iy * N + ix] = c;
  };
  const dpoly = (pts, fn) => {
    let y0 = N, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          dpx(x, y, fn(x, y));
        }
      }
    }
  };
  const dline = (x0, y0, x1, y1, col, rad = 0.8) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mx = x0 + (x1 - x0) * t, my = y0 + (y1 - y0) * t;
      const rr = Math.ceil(rad);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.2) dpx(mx + dx, my + dy, col);
        }
      }
    }
  };
  const sparkle = (x, y, r, col) => {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    out[y * N + x] = WHT;
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? col : WHT;
      out[y * N + x - k] = c; out[y * N + x + k] = c;
      out[(y - k) * N + x] = c; out[(y + k) * N + x] = c;
    }
    if (r >= 4) {
      out[(y - 1) * N + x - 1] = WHT; out[(y - 1) * N + x + 1] = WHT;
      out[(y + 1) * N + x - 1] = WHT; out[(y + 1) * N + x + 1] = WHT;
    }
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(bg);
    dartLayer.fill(0);

    // Subtle damped vibration twang after dart sticks
    const fLoc = f < 24 ? f : f - 24;
    const amp = f < 24 ? 0.165 : 0.085;
    const wob = Math.exp(-fLoc * 0.15) * Math.sin(fLoc * 1.48) * amp;
    const ang = -0.66 + wob;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const vx = -uy, vy = ux;
    const pt = (s, n) => [CX + ux * s + vx * n, CY + uy * s + vy * n];

    // Back-to-front layered 3D dart flight wings with textured nylon weave sheen
    const upWing = [pt(48, -1.5), pt(63, -20), pt(88, -18), pt(91, -1.5)];
    dpoly(upWing, (x, y) => {
      const s = (x - CX) * ux + (y - CY) * uy;
      const n = (x - CX) * vx + (y - CY) * vy;
      const weave = ((x + y) % 3 === 0 ? 0.05 : -0.02);
      const chevron = Math.abs(s - 68 + n * 0.7) < 2.3 ? 0.14 : 0;
      const v = clamp(0.66 - n * 0.015 - (s - 60) * 0.012 + weave + chevron, 0.15, 0.99);
      return pick(R_RED, v, x, y, 0.35);
    });
    const loWing = [pt(48, 1.5), pt(63, 19.5), pt(88, 17.5), pt(91, 1.5)];
    dpoly(loWing, (x, y) => {
      const s = (x - CX) * ux + (y - CY) * uy;
      const n = (x - CX) * vx + (y - CY) * vy;
      const weave = ((x - y) % 3 === 0 ? 0.04 : -0.03);
      const v = clamp(0.45 - n * 0.018 - (s - 60) * 0.010 + weave, 0.06, 0.76);
      return pick(R_RED, v, x, y, 0.35);
    });
    // Glossy molded flight rib seams & bright gold trim stripe
    const uLine0 = pt(56, -10.5), uLine1 = pt(84, -10.8);
    dline(uLine0[0], uLine0[1], uLine1[0], uLine1[1], R_RED[7], 0.9);
    const lLine0 = pt(56, 10.0), lLine1 = pt(84, 10.2);
    dline(lLine0[0], lLine0[1], lLine1[0], lLine1[1], R_RED[1], 0.9);
    const gStripe0 = pt(69, -18), gStripe1 = pt(74, -2.5);
    dline(gStripe0[0], gStripe0[1], gStripe1[0], gStripe1[1], R_BRASS[5], 1.1);
    const gStripe2 = pt(69, 17), gStripe3 = pt(74, 2.5);
    dline(gStripe2[0], gStripe2[1], gStripe3[0], gStripe3[1], R_BRASS[3], 1.1);

    // Tapered steel needle embedded in bullseye
    for (let s = 0; s <= 16; s += 0.5) {
      const r = 1.6 + s * 0.06;
      for (let n = -r; n <= r; n += 0.5) {
        const p = pt(s, n);
        const v = clamp(0.68 - n * 0.25, 0.2, 0.99);
        dpx(p[0], p[1], pick(R_STEEL, v, Math.round(p[0]), Math.round(p[1]), 0.15));
      }
    }

    // Knurled brass & brushed chrome dart barrel
    for (let s = 15.5; s <= 40.5; s += 0.4) {
      const bulge = Math.sin(((s - 15.5) / 25) * Math.PI);
      const r = 2.6 + bulge * 2.5;
      const isRing = (s > 19.5 && s < 35.5 && (Math.floor(s * 0.72) & 1) === 0);
      const isChrome = s < 19.2 || s > 36.2 || (s > 26.8 && s < 28.8);
      for (let n = -r; n <= r; n += 0.45) {
        const p = pt(s, n);
        const nv = n / r;
        const knurl = isRing && !isChrome ? ((Math.floor(n * 1.4 + s * 1.3) & 1) ? 0.1 : -0.18) : 0;
        const shade = clamp(0.55 - nv * 0.42 + Math.exp(-Math.pow(nv + 0.42, 2) * 8) * 0.35 + knurl, 0.06, 0.99);
        dpx(p[0], p[1], pick(isChrome ? R_STEEL : R_BRASS, shade, Math.round(p[0]), Math.round(p[1]), 0.2));
      }
    }

    // Dark anodized shaft + brass ferrule collar + rear fin cap
    for (let s = 40.5; s <= 92.5; s += 0.45) {
      const r = s < 48 ? 2.5 : s < 53 ? 2.1 : 1.75;
      const collar = s > 47.2 && s < 50.2;
      for (let n = -r; n <= r; n += 0.45) {
        const p = pt(s, n);
        const nv = n / r;
        const shade = clamp(0.52 - nv * 0.45 + (collar ? 0.18 : 0), 0.1, 0.99);
        dpx(p[0], p[1], pick(collar ? R_BRASS : R_CHAR, shade, Math.round(p[0]), Math.round(p[1]), 0.2));
      }
    }

    // Traveling metal specular glint along barrel
    const glS = 17 + ((f % 24) / 24) * 23;
    const glP = pt(glS, -1.9);
    dline(glP[0], glP[1], pt(glS + 2, -1.9)[0], pt(glS + 2, -1.9)[1], WHT, 0.8);

    // Composite dart layer with crisp 1px selective outline
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (dartLayer[i]) {
          out[i] = dartLayer[i];
        } else if (dartLayer[i - 1] || dartLayer[i + 1] || dartLayer[i - N] || dartLayer[i + N]) {
          out[i] = OUT_DARK;
        }
      }
    }

    // Bullseye impact pin shadow
    out[CY * N + CX] = R_STEEL[0];
    out[(CY + 1) * N + CX] = OUT_DARK;
    out[CY * N + CX - 1] = R_RED[7];

    // Sparkling accents on bullseye hit & wing rim
    if (f < 10) sparkle(CX - 9, CY - 7, [1, 3, 5, 6, 4, 3, 2, 1, 1, 0][f], GL);
    if (f >= 12 && f < 22) sparkle(128, 30, [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][f - 12], WHT);
    if (f >= 26 && f < 35) sparkle(CX + 7, CY + 6, [0, 1, 3, 4, 3, 2, 1, 0, 0][f - 26], GL);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_dartboard_hi;
},
function(){
const play_jigsaw_puzzle_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, amt = 0.42) => {
    const d = (b4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * amt;
    return r[clamp(Math.floor(v * r.length + d), 0, r.length - 1)];
  };
  const h2 = (x, y) => {
    let s = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    s = Math.imul(s ^ (s >>> 13), 1274126177);
    return ((s ^ (s >>> 16)) >>> 0) / 4294967296;
  };
  const dim = (c, k) => pack(
    clamp(Math.round((c & 255) * k), 0, 255),
    clamp(Math.round(((c >> 8) & 255) * k), 0, 255),
    clamp(Math.round(((c >> 16) & 255) * k), 0, 255)
  );

  const INK = hex("#221526");
  const WHT = hex("#ffffff");
  const GOLD = hex("#ffea7a");
  const PULP = ["#4a3228", "#6e4b38", "#91664c", "#b88869", "#d9b08e"].map(hex);
  const TONES = {
    red:    { out: hex("#3b0e19"), r: ["#570e1d", "#7d1425", "#a81d2c", "#cc2c35", "#e84546", "#fc6b60", "#ff9d8c", "#ffd4c7"].map(hex) },
    blue:   { out: hex("#111f3d"), r: ["#10254f", "#173c7a", "#1f59a8", "#2b7cd4", "#44a1f0", "#76c4ff", "#ade0ff", "#e0f4ff"].map(hex) },
    green:  { out: hex("#0e3020"), r: ["#0d3623", "#145737", "#1e7d4b", "#2ba35f", "#40c76f", "#70e38c", "#aef5b6", "#e0ffe2"].map(hex) },
    yellow: { out: hex("#452b0d"), r: ["#6b3f0b", "#965b10", "#c27c17", "#e6a322", "#f7c431", "#ffde5c", "#fff09e", "#fffbe0"].map(hex) }
  };

  const PW = 51, PH = 49, TH = 12, PAD = 18;
  const SW = PW + PAD * 2 + 8, SH = PH + PAD * 2 + TH + 4;

  function insidePiece(lx, ly, tT, rT, bT, lT) {
    const cx = PW * 0.5, cy = PH * 0.5;
    const knobR = 11.4, neckW = 6.2, outD = 10.2;
    let d = Math.max(-lx, lx - PW, -ly, ly - PH);
    const cr = 7.5;
    if (tT === 0 && lT === 0 && lx < cr && ly < cr) d = Math.max(d, Math.hypot(lx - cr, ly - cr) - cr);
    if (tT === 0 && rT === 0 && lx > PW - cr && ly < cr) d = Math.max(d, Math.hypot(lx - (PW - cr), ly - cr) - cr);
    if (bT === 0 && lT === 0 && lx < cr && ly > PH - cr) d = Math.max(d, Math.hypot(lx - cr, ly - (PH - cr)) - cr);
    if (bT === 0 && rT === 0 && lx > PW - cr && ly > PH - cr) d = Math.max(d, Math.hypot(lx - (PW - cr), ly - (PH - cr)) - cr);

    const knobDist = (u, v) => {
      const ball = Math.hypot(u, v - outD) - knobR;
      const neck = Math.max(Math.abs(u) - neckW, -v - 2, v - outD);
      const k = 4.2, h = Math.max(k - Math.abs(ball - neck), 0) / k;
      return Math.min(ball, neck) - h * h * k * 0.25;
    };
    if (tT === 1) d = Math.min(d, knobDist(lx - cx, -ly));
    if (bT === 1) d = Math.min(d, knobDist(lx - cx, ly - PH));
    if (lT === 1) d = Math.min(d, knobDist(ly - cy, -lx));
    if (rT === 1) d = Math.min(d, knobDist(ly - cy, lx - PW));
    if (tT === -1) d = Math.max(d, -(knobDist(lx - cx, ly) - 0.55));
    if (bT === -1) d = Math.max(d, -(knobDist(lx - cx, PH - ly) - 0.55));
    if (lT === -1) d = Math.max(d, -(knobDist(ly - cy, lx) - 0.55));
    if (rT === -1) d = Math.max(d, -(knobDist(ly - cy, PW - lx) - 0.55));
    return d;
  }

  // Pre-bake each die-cut puzzle tile (laminated cardboard ply + linen-weave face + bevel + outline) once at init!
  function buildSprite(key, tT, rT, bT, lT) {
    const tone = TONES[key], R = tone.r;
    const w = PW + PAD * 2, h = PH + PAD * 2;
    const dist = new Float32Array(w * h);
    const mask = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const d = insidePiece(x - PAD, y - PAD, tT, rT, bT, lT);
        dist[y * w + x] = d;
        if (d <= 0) mask[y * w + x] = 1;
      }
    }
    const raw = new Uint32Array(SW * SH);
    const topMask = new Uint8Array(SW * SH);
    const topVal = new Float32Array(SW * SH);

    for (let d = TH; d >= 1; d--) {
      const dx = Math.round(d * 0.28), dy = d;
      const ply = d % 4 === 0 ? 0.14 : d % 4 === 2 ? -0.14 : 0;
      const isTopPly = d <= 3;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (!mask[y * w + x]) continue;
          const sx = x + dx + 1, sy = y + dy + 1;
          const lx = x - PAD;
          if (isTopPly) {
            raw[sy * SW + sx] = pick(R, clamp(0.28 - (d / TH) * 0.18 + (lx < PW * 0.45 ? 0.12 : -0.06), 0.02, 0.46), sx, sy, 0.3);
          } else {
            raw[sy * SW + sx] = pick(PULP, clamp(0.46 - (d / TH) * 0.34 + ply + (h2(sx, sy) - 0.5) * 0.12 + (lx < PW * 0.42 ? 0.16 : -0.08), 0.04, 0.92), sx, sy, 0.38);
          }
        }
      }
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idxT = y * w + x;
        if (!mask[idxT]) continue;
        const sx = x + 1, sy = y + 1;
        const dEdge = -dist[idxT];
        const gx = (x + 1 < w ? dist[idxT + 1] : 2) - (x > 0 ? dist[idxT - 1] : 2);
        const gy = (y + 1 < h ? dist[idxT + w] : 2) - (y > 0 ? dist[idxT - w] : 2);
        const gl = Math.hypot(gx, gy) || 1;
        const nx = gx / gl, ny = gy / gl;
        const lx = x - PAD, ly = y - PAD;
        const linen = ((lx % 2 === 0) !== (ly % 2 === 0) ? 0.025 : -0.025) + (h2(lx, ly) - 0.5) * 0.04;
        let v = 0.62 - (lx / PW) * 0.22 - (ly / PH) * 0.24 + linen;
        if (dEdge < 3.6) v = 0.52 + (-0.65 * nx - 0.76 * ny) * 0.42 + linen * 0.4;
        const hx = (lx - 13) / 10.5, hy = (ly - 9) / 4.2;
        if ((Math.hypot(hx + hy * 0.3, hy - hx * 0.15) < 1.0 && dEdge > 2.2) || (Math.hypot(lx - 8, ly - 17) < 2.3 && dEdge > 2.2)) {
          raw[sy * SW + sx] = pick(R, 0.95, sx, sy, 0.2);
        } else {
          raw[sy * SW + sx] = pick(R, clamp(v, 0.06, 0.99), sx, sy, 0.35);
          if (dEdge > 1.8) { topMask[sy * SW + sx] = 1; topVal[sy * SW + sx] = v; }
        }
      }
    }
    const spr = raw.slice();
    for (let y = 1; y < SH - 1; y++) {
      for (let x = 1; x < SW - 1; x++) {
        const i = y * SW + x;
        if (!raw[i] && (raw[i - 1] || raw[i + 1] || raw[i - SW] || raw[i + SW])) {
          spr[i] = y > PAD + PH ? INK : tone.out;
        }
      }
    }
    return { R, spr, topMask, topVal, mask, w, h };
  }

  const TILES = {
    red:    buildSprite("red",    0,  1, -1,  0),
    blue:   buildSprite("blue",   0,  0,  1, -1),
    green:  buildSprite("green",  1,  1,  0,  0),
    yellow: buildSprite("yellow", -1, 0,  0, -1)
  };

  function blitTile(tile, ox, oy, sheenPos, lift) {
    const { R, spr, topMask, topVal } = tile;
    const xBase = ox - PAD - 1, yBase = oy - PAD - 1;
    for (let y = 0; y < SH; y++) {
      const py = yBase + y;
      if (py < 4 || py >= N - 4) continue;
      for (let x = 0; x < SW; x++) {
        const i = y * SW + x;
        const c = spr[i];
        if (!c) continue;
        const px = xBase + x;
        if (px < 4 || px >= N - 4) continue;
        if (topMask[i]) {
          const lx = x - PAD - 1, ly = y - PAD - 1;
          const diag = lx * 0.85 + ly * 0.55 - sheenPos;
          if (lift || Math.abs(diag) < 7.5) {
            const boost = (lift ? 0.08 : 0) + (Math.abs(diag) < 7.5 ? (1 - Math.abs(diag) / 7.5) * 0.16 : 0);
            scene[py * N + px] = pick(R, clamp(topVal[i] + boost, 0.06, 0.99), px, py, 0.34);
            continue;
          }
        }
        scene[py * N + px] = c;
      }
    }
  }

  function star(x, y, r, col) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.55 ? col : WHT;
      scene[y * N + x + k] = c; scene[(y + k) * N + x] = c;
    }
    const core = Math.floor(r * 0.3);
    for (let dy = -core; dy <= core; dy++) {
      for (let dx = -core; dx <= core; dx++) scene[(y + dy) * N + x + dx] = WHT;
    }
  }

  const BX = 26, BY = 39;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);

    let offX = 0, offY = 0, bump = 0, hovLift = 0;
    if (f <= 9) {
      offX = 16; offY = -17 - Math.round(Math.sin((f / 9) * Math.PI) * 3.5); hovLift = 1;
    } else if (f <= 17) {
      const t = (f - 9) / 8, e = 1 - Math.pow(1 - t, 2.3);
      offX = Math.round(16 * (1 - e)); offY = Math.round(-17 * (1 - e)); hovLift = offX > 2 ? 1 : 0;
    } else if (f <= 20) {
      bump = f === 18 ? 2 : f === 19 ? 1 : 0;
    } else if (f <= 35) {
      offX = 0; offY = 0;
    } else if (f <= 44) {
      const t = (f - 35) / 9, e = t * t * (3 - 2 * t);
      offX = Math.round(16 * e); offY = Math.round(-17 * e); hovLift = offX > 2 ? 1 : 0;
    } else {
      offX = 16; offY = -17 + Math.round(Math.sin(((f - 44) / 4) * Math.PI) * 1.2); hovLift = 1;
    }

    const gap = (f >= 18 && f <= 35) ? 0 : 2;
    const by = BY + bump;
    const sheen = ((f % 48) / 48) * 120 - 30;

    blitTile(TILES.red, BX - gap, by - gap, sheen, false);
    blitTile(TILES.green, BX - gap, by + PH + gap, sheen - 22, false);
    blitTile(TILES.yellow, BX + PW + gap, by + PH + gap, sheen - 40, false);

    if (offX > 0 || offY < 0) {
      const sx0 = BX + PW + gap + offX - 5, sy0 = by - gap + offY + 14;
      const t = TILES.blue;
      for (let y = 0; y < t.h; y++) {
        const py = sy0 - PAD + y;
        if (py < 4 || py >= N - 4) continue;
        for (let x = 0; x < t.w; x++) {
          if (!t.mask[y * t.w + x]) continue;
          const px = sx0 - PAD + x;
          if (px < 4 || px >= N - 4) continue;
          const i = py * N + px;
          if (scene[i]) scene[i] = dim(scene[i], 0.72);
        }
      }
      blitTile(TILES.blue, BX + PW + gap + offX, by - gap + offY, sheen + 8, hovLift > 0);
    } else {
      blitTile(TILES.blue, BX + PW, by, sheen + 10, f <= 21);
      if (f === 18 || f === 19) {
        for (let y = by + 4; y <= by + PH - 4; y++) {
          if (f === 18 || (y & 1) === 0) { scene[y * N + (BX + PW)] = WHT; scene[y * N + (BX + PW + 1)] = GOLD; }
        }
        for (let x = BX + PW + 2; x <= BX + PW * 2 - 4; x++) {
          if (f === 18 || (x & 1) === 0) { scene[(by + PH) * N + x] = WHT; scene[(by + PH + 1) * N + x] = GOLD; }
        }
      }
    }

    if (f >= 18 && f <= 23) {
      const t = f - 18, cxS = BX + PW + 2, cyS = by + 4;
      const d0 = 6 + t * 5, d1 = d0 + (t < 3 ? 6 : 3);
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        for (let k = d0; k <= d1; k++) {
          const px = cxS + dx * k, py = cyS + dy * k;
          if (px > 5 && py > 5 && px < N - 5 && py < N - 5) {
            scene[py * N + px] = k < d0 + 2 ? WHT : GOLD;
            scene[py * N + px + 1] = GOLD;
          }
        }
      }
    }

    if (f >= 19 && f <= 29) star(BX + PW + 32, by + 18, [2, 4, 7, 9, 8, 6, 4, 3, 2, 1, 0][f - 19], GOLD);
    if (f >= 23 && f <= 32) star(BX + 18, by + 22, [1, 3, 5, 6, 5, 3, 2, 1, 0, 0][f - 23], WHT);
    if (f >= 27 && f <= 36) star(BX + PW + 28, by + PH + 25, [0, 2, 4, 6, 5, 4, 2, 1, 0, 0][f - 27], GOLD);
    if (f >= 2 && f <= 9) star(BX + PW + 34 + offX, by + 14 + offY, [0, 2, 4, 5, 4, 2, 1, 0][f - 2], WHT);

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_jigsaw_puzzle_hi;
},
function(){
const play_pinwheel_rainbow_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const part = new Uint32Array(N * N);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const h2 = (x, y) => {
    let s = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    s = Math.imul(s ^ (s >>> 13), 1274126177);
    return ((s ^ (s >>> 16)) >>> 0) / 4294967296;
  };
  const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, amt = 0.42) => {
    const d = (b4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * amt;
    return r[clamp(Math.floor(v * r.length + d), 0, r.length - 1)];
  };

  const INK = hex("#221324");
  const WHT = hex("#ffffff");
  const WOOD = ["#3d2014", "#5c331d", "#7e4828", "#a16236", "#c4824c", "#e3a96e", "#f7cfa0"].map(hex);
  const BRASS = ["#54330b", "#7d4f14", "#ab711f", "#d69a2e", "#f2c44e", "#ffe68c", "#fff9cc"].map(hex);

  const SPECTRUM = [
    { out: hex("#420d1b"), r: ["#611022", "#8a182d", "#b52538", "#de3a43", "#f75a54", "#ff8775", "#ffbeb0"].map(hex) },
    { out: hex("#4a1c0a"), r: ["#6e280b", "#993d12", "#c7591a", "#eb7923", "#ff9d3b", "#ffc069", "#ffe5ad"].map(hex) },
    { out: hex("#4a330a"), r: ["#704b0c", "#9e6e12", "#cc951a", "#edbc28", "#ffd84d", "#ffea82", "#fff9c7"].map(hex) },
    { out: hex("#0d3322"), r: ["#10422b", "#17633f", "#228a52", "#2fb364", "#4fd47a", "#85eb9d", "#cbfad3"].map(hex) },
    { out: hex("#0e214a"), r: ["#11285c", "#183e87", "#235ab5", "#317ce0", "#54a2f7", "#8cc7ff", "#cfe9ff"].map(hex) },
    { out: hex("#281242"), r: ["#36175c", "#4d2380", "#6932a8", "#8b49d1", "#ad70eb", "#cca1fa", "#ebd6ff"].map(hex) }
  ];

  let minX = N, minY = N, maxX = 0, maxY = 0;
  const resetBox = () => { minX = N; minY = N; maxX = 0; maxY = 0; };
  const flush = (edgeCol) => {
    if (maxX >= minX) {
      const xA = Math.max(2, minX - 1), xB = Math.min(N - 3, maxX + 1);
      const yA = Math.max(2, minY - 1), yB = Math.min(N - 3, maxY + 1);
      for (let y = yA; y <= yB; y++) {
        for (let x = xA; x <= xB; x++) {
          const i = y * N + x;
          if (part[i]) { scene[i] = part[i]; part[i] = 0; }
          else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) scene[i] = edgeCol;
        }
      }
    }
    resetBox();
  };

  const ppx = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix < N - 5 && iy < N - 5) {
      part[iy * N + ix] = c;
      if (ix < minX) minX = ix;
      if (ix > maxX) maxX = ix;
      if (iy < minY) minY = iy;
      if (iy > maxY) maxY = iy;
    }
  };
  const rot = (cx, cy, lx, ly, ca, sa) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];

  function polyFill(pts, fn) {
    let y0 = N, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          ppx(x, y, fn(x, y));
        }
      }
    }
  }

  function drawDowel(cx, cy) {
    part.fill(0);
    // Turned hardwood dowel stick with wood grain striations & tapered knob base
    const hw = 5.4;
    for (let y = cy; y <= 145; y++) {
      const bottomRound = y > 139 ? Math.sqrt(Math.max(0, 1 - Math.pow((y - 139) / 6.5, 2))) : 1.0;
      const w = hw * bottomRound;
      const isCollar = y >= cy + 33 && y <= cy + 43;
      const isRim = y === cy + 33 || y === cy + 43;
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        const nx = dx / (w || 1);
        if (isCollar) {
          const band = isRim ? -0.14 : Math.abs(y - (cy + 38)) < 2 ? 0.14 : 0;
          const v = clamp(0.58 - nx * 0.44 + Math.exp(-Math.pow(nx + 0.42, 2) * 7) * 0.3 + band, 0.06, 0.99);
          ppx(cx + dx, y, pick(BRASS, v, Math.round(cx + dx), y, 0.25));
        } else {
          const grain = Math.sin(y * 0.18 + Math.sin(dx * 0.7) * 1.4) * 0.09 + (h2(dx + 10, Math.floor(y * 0.4)) - 0.5) * 0.09;
          const v = clamp(0.54 - nx * 0.42 + grain + (y > 140 ? -0.18 : 0), 0.08, 0.96);
          ppx(cx + dx, y, pick(WOOD, v, Math.round(cx + dx), y, 0.35));
        }
      }
    }
    // Cast soft ambient shadow under the wheel hub onto stick top
    for (let y = cy; y <= cy + 20; y++) {
      for (let dx = -5; dx <= 5; dx++) {
        const i = y * N + Math.round(cx + dx);
        if (part[i] && y < cy + 16) part[i] = pick(WOOD, 0.18 + (y - cy) * 0.025, Math.round(cx + dx), y, 0.3);
      }
    }
    flush(INK);
  }

  function drawBlade(cx, cy, ang, pal) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = pal.r;

    // Back flat origami wing
    const back = [
      rot(cx, cy, 1.0, 0.0, ca, sa),
      rot(cx, cy, 24.5, -28.0, ca, sa),
      rot(cx, cy, 50.0, -14.5, ca, sa),
      rot(cx, cy, 43.0, 8.5, ca, sa),
      rot(cx, cy, 13.0, 6.2, ca, sa)
    ];
    part.fill(0);
    polyFill(back, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const lx = dx * ca + dy * sa;
      const ly = -dx * sa + dy * ca;
      const dist = Math.hypot(lx, ly);
      const fiber = (h2(x, y) - 0.5) * 0.07 + (((lx * 0.4 + ly * 0.4) | 0) % 2 === 0 ? 0.025 : -0.02);
      const dirLight = -0.35 * (dx / 50) - 0.45 * (dy / 50);
      const crease = Math.abs(ly + lx * 0.25 - 1.5) < 1.6 ? -0.18 : 0;
      const v = clamp(0.30 + (dist / 56) * 0.25 + dirLight * 0.22 + (ly < -8 ? 0.06 : -0.10) + fiber + crease, 0.05, 0.85);
      return pick(R, v, x, y, 0.38);
    });
    flush(pal.out);

    // Front curled origami paper pocket curving smoothly into hub
    const front = [
      rot(cx, cy, 0.0, 0.0, ca, sa),
      rot(cx, cy, 19.5, 14.2, ca, sa),
      rot(cx, cy, 39.2, 8.2, ca, sa),
      rot(cx, cy, 43.0, -2.5, ca, sa),
      rot(cx, cy, 29.0, -10.5, ca, sa),
      rot(cx, cy, 11.5, -5.5, ca, sa)
    ];
    part.fill(0);
    polyFill(front, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const lx = dx * ca + dy * sa;
      const ly = -dx * sa + dy * ca;
      const fiber = (h2(x, y) - 0.5) * 0.065;
      // Curved paper roll shading: bright crest at ly ~ -4, soft valley near ly ~ +10
      const roll = Math.cos(((ly + 4.0) / 14.0) * 1.45);
      const dirLight = -0.3 * (dx / 45) - 0.38 * (dy / 45);
      const rimEdge = (lx > 37 && Math.abs(ly) < 5) ? 0.14 : 0;
      const v = clamp(0.38 + roll * 0.44 + dirLight * 0.16 + fiber + rimEdge, 0.10, 0.98);
      return pick(R, v, x, y, 0.38);
    });
    // Crisp paper highlight curve along curl ridge
    for (let i = 0; i < 32; i++) {
      const t = i / 31;
      const lx = 9 + t * 31;
      const ly = -4.2 - Math.sin(t * Math.PI) * 5.0;
      const p = rot(cx, cy, lx, ly, ca, sa);
      ppx(p[0], p[1], R[6]);
      if (i > 4 && i < 26) ppx(p[0], p[1] + 1, R[5]);
    }
    flush(pal.out);
  }

  function drawHub(cx, cy) {
    part.fill(0);
    const rad = 9.6;
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        const nd = d / rad;
        const nz = Math.sqrt(Math.max(0, 1 - nd * nd));
        const light = 0.25 + 0.72 * Math.max(0, -0.45 * (dx / rad) - 0.55 * (dy / rad) + 0.65 * nz);
        const rim = nd > 0.78 ? -0.22 : 0;
        const c = pick(BRASS, clamp(light + rim, 0.05, 0.99), Math.round(cx + dx), Math.round(cy + dy), 0.25);
        ppx(cx + dx, cy + dy, c);
      }
    }
    // Pin dimple highlight
    ppx(cx - 3, cy - 3, WHT); ppx(cx - 2, cy - 3, WHT);
    ppx(cx - 3, cy - 2, WHT); ppx(cx - 2, cy - 2, BRASS[6]);
    flush(INK);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    scene.fill(0);

    const swayY = Math.round(Math.sin((f / 18) * Math.PI * 2) * 1.4);
    const cx = 82, cy = 70 + swayY;

    drawDowel(cx, cy);

    const baseAng = (f * Math.PI * 2) / 36;
    for (let i = 0; i < 6; i++) {
      drawBlade(cx, cy, baseAng + i * (Math.PI / 3), SPECTRUM[i]);
    }

    drawHub(cx, cy);

    // Subtle delicate spinning breeze arcs orbiting outer edge
    for (let k = 0; k < 2; k++) {
      const a0 = ((f + k * 18) / 36) * Math.PI * 2;
      const rArc = 62;
      for (let s = 0; s < 10; s++) {
        const a = a0 + s * 0.045;
        const px = Math.round(cx + Math.cos(a) * rArc);
        const py = Math.round(cy + Math.sin(a) * rArc);
        if (px > 6 && py > 6 && px < N - 6 && py < N - 6 && !scene[py * N + px]) {
          scene[py * N + px] = s < 3 ? WHT : SPECTRUM[(k * 3 + 4) % 6].r[5];
        }
      }
    }

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_pinwheel_rainbow_hi;
},
function(){
const med_penlight_doc_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const part = new Uint32Array(N * N);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bd = (x, y) => (b4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const pick = (r, v, x, y, amt = 0.35) => r[clamp(Math.floor(v * r.length + (bd(x, y) - 0.5) * amt), 0, r.length - 1)];

  const INK = hex("#1b1a2e");
  const WHT = hex("#ffffff");
  const GL = hex("#fff5b0");

  const STEEL = ["#2b3347", "#414c66", "#5e6c8a", "#7f8fad", "#a3b3cf", "#c8d5eb", "#e5edf8", "#f7faff"].map(hex);
  const COBALT = ["#123461", "#1b508f", "#2770bd", "#4296e3", "#73bdf7", "#b5e0ff"].map(hex);
  const BEAM = ["#8dbbe6", "#b2d6f5", "#d1ebff", "#e8f6ff", "#f7fcff", "#fffde8", "#ffffff"].map(hex);

  const TX = 26, TY = 134;
  const ANG = -0.785;
  const UX = Math.cos(ANG), UY = Math.sin(ANG);
  const VX = -UY, VY = UX;

  const ppx = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix < N - 5 && iy < N - 5) part[iy * N + ix] = c;
  };
  const flush = (edge) => {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (part[i]) scene[i] = part[i];
        else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) scene[i] = edge;
      }
    }
    part.fill(0);
  };
  const star = (x, y, r, col) => {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x >= N - 7 || y >= N - 7) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.55 ? col : WHT;
      scene[y * N + x + k] = c;
      scene[(y + k) * N + x] = c;
    }
    const core = Math.floor(r * 0.32);
    for (let dy = -core; dy <= core; dy++) {
      for (let dx = -core; dx <= core; dx++) {
        scene[(y + dy) * N + x + dx] = WHT;
      }
    }
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    scene.fill(0);

    // Light activation pulse envelope + gentle click switch depression
    let power = 0.78, btnPush = 0;
    if (f < 8) {
      power = 0.66 + 0.14 * Math.sin((f / 8) * Math.PI);
      if (f >= 5) btnPush = 3.2;
    } else if (f < 16) {
      power = 0.80 + 0.24 * Math.sin(((f - 8) / 8) * Math.PI * 0.68);
      btnPush = 2.4;
    } else if (f < 28) {
      power = 0.90 + 0.10 * Math.sin(((f - 16) / 12) * Math.PI * 2);
    } else {
      power = 0.90 - 0.24 * ((f - 28) / 8);
    }

    // 1. Soft feathered volumetric light cone expanding from bezel lens
    const beamLen = 68 + Math.round(power * 20);
    part.fill(0);
    for (let y = 7; y < N - 26; y++) {
      for (let x = 52; x < N - 7; x++) {
        const dx = x - TX, dy = y - TY;
        const s = dx * UX + dy * UY;
        const v = dx * VX + dy * VY;
        const ds = s - 80.5;
        if (ds < 0 || ds > beamLen) continue;
        const half = 10.5 + ds * 0.44;
        if (Math.abs(v) > half) continue;

        const rF = Math.abs(v) / half;
        const lF = ds / beamLen;
        const d = bd(x, y);
        // Delicate Bayer-dithered beam edge dissipation (no semi-transparency)
        if (lF > 0.84 && d > ((1 - lF) / 0.16) * 1.15) continue;
        if (rF > 0.84 && d > ((1 - rF) / 0.16) * 1.15) continue;

        // Subtle longitudinal light rays inside cone
        const rays = Math.sin((v / (half || 1)) * Math.PI * 5) * 0.045 * (1 - lF * 0.5);
        const intensity = power * (1 - lF * 0.66) * (1 - rF * rF * 0.58) + rays;
        ppx(x, y, pick(BEAM, clamp(intensity * 1.1, 0.04, 0.99), x, y, 0.48));
      }
    }
    flush(BEAM[0]);

    // 2. Machined stainless steel medical penlight body
    part.fill(0);
    for (let y = 44; y < N - 8; y++) {
      for (let x = 8; x < 118; x++) {
        const dx = x - TX, dy = y - TY;
        const s = dx * UX + dy * UY;
        const v = dx * VX + dy * VY;

        // Ribbed anodized blue tail click switch
        if (s >= -5.5 + btnPush && s <= 5.5 && Math.abs(v) <= 5.8) {
          const nv = v / 5.8;
          const rib = Math.floor((s - btnPush) * 0.9) & 1 ? -0.10 : 0.06;
          const shade = clamp(0.56 - nv * 0.45 + Math.exp(-Math.pow(nv + 0.4, 2) * 8) * 0.34 + rib, 0.06, 0.99);
          ppx(x, y, pick(COBALT, shade, x, y, 0.25));
          continue;
        }

        // Main cylindrical brushed stainless barrel
        if (s >= 5.5 && s <= 70.0) {
          const half = s > 64.5 ? 10.6 : s < 9.5 ? 9.2 : 9.8;
          if (Math.abs(v) <= half) {
            const nv = v / half;
            // Authentic metallic cylindrical dual-highlight reflection banding
            let metal = 0.46 - nv * 0.26 + Math.exp(-Math.pow(nv + 0.48, 2) * 14) * 0.56 + Math.exp(-Math.pow(nv - 0.56, 2) * 16) * 0.16;
            // Subtle longitudinal brushed steel micro-grain
            metal += Math.sin(v * 2.2) * 0.03 + Math.sin(s * 0.15 + v) * 0.015;

            let pal = STEEL;
            // Blue anodized medical accent ring near tail
            if (s >= 16.5 && s <= 22.5) {
              pal = COBALT;
              metal -= (s < 17.5 || s > 21.5) ? 0.18 : 0;
            } else if (s >= 30.5 && s <= 43.0 && Math.abs(v) <= 5.4) {
              // Crisp engraved blue medical cross emblem
              const dsC = Math.abs(s - 36.8);
              if ((dsC <= 1.8 && Math.abs(v) <= 4.7) || (dsC <= 4.7 && Math.abs(v) <= 1.8)) {
                pal = COBALT;
                metal = 0.62 - nv * 0.25;
              }
            } else if (s >= 50.5 && s <= 61.5) {
              // Diamond-knurled precision grip band
              const k1 = Math.abs(((s * 0.72 + v * 0.72) % 2.4) - 1.2);
              const k2 = Math.abs(((s * 0.72 - v * 0.72) % 2.4) - 1.2);
              metal += (k1 < 0.42 || k2 < 0.42) ? -0.22 : 0.08;
            } else if (s >= 63.4 && s <= 64.9) {
              metal -= 0.34; // machined collar thread groove
            }
            ppx(x, y, pick(pal, clamp(metal, 0.04, 0.99), x, y, 0.26));
            continue;
          }
        }

        // Tapered chrome emitter bezel hood
        if (s > 70.0 && s <= 81.0) {
          const half = 10.6 + (s - 70.0) * 0.26;
          if (Math.abs(v) <= half) {
            const nv = v / half;
            let metal = 0.50 - nv * 0.28 + Math.exp(-Math.pow(nv + 0.46, 2) * 14) * 0.56;
            if (s > 78.2) metal = Math.max(metal, 0.88 - nv * 0.12);
            ppx(x, y, pick(STEEL, clamp(metal, 0.08, 0.99), x, y, 0.22));
            continue;
          }
        }

        // Sculpted chrome pocket clip riding along upper-left barrel edge
        if (s >= 9.0 && s <= 47.0 && v >= -16.8 && v <= -10.5) {
          const inTip = Math.hypot(s - 43.2, v + 13.6) <= 3.1;
          if (s <= 13.5 || v <= -12.8 || inTip) {
            const shade = clamp(0.68 - (v + 15.8) * 0.09 + (inTip ? 0.16 : 0), 0.18, 0.99);
            ppx(x, y, pick(STEEL, shade, x, y, 0.2));
          }
        }
        // Clip mount bridge & rivet collar
        if (s >= 8.5 && s <= 15.2 && v >= -13.0 && v <= -8.4) {
          ppx(x, y, pick(STEEL, clamp(0.45 - (v + 10) * 0.08, 0.12, 0.88), x, y, 0.2));
        }
      }
    }

    // Domed glass LED bulb glowing at bezel tip
    const lx0 = TX + UX * 80.5, ly0 = TY + UY * 80.5;
    for (let y = 44; y < 108; y++) {
      for (let x = 52; x < 118; x++) {
        const dx = x - lx0, dy = y - ly0;
        const s = dx * UX + dy * UY, v = dx * VX + dy * VY;
        if (s >= -1.5 && s <= 5.8 && (s * s * 0.85 + v * v * 0.14) <= 19.5) {
          ppx(x, y, s > 1.8 && Math.abs(v) < 6.5 ? WHT : s > 0.2 ? BEAM[5] : BEAM[3]);
        }
      }
    }
    flush(INK);

    // Sparkling lens flare & floating soft illumination dust motes
    if (f >= 7 && f <= 17) star(89, 71, [2, 5, 8, 10, 8, 6, 4, 3, 2, 1, 0][f - 7], GL);
    const d1 = 15 + ((f * 2.4) % 44);
    star(89 + Math.round(UX * d1 - VX * 6), 71 + Math.round(UY * d1 - VY * 6), f % 12 < 4 ? 3 : 1, BEAM[5]);
    const d2 = 24 + ((f * 2.1 + 18) % 40);
    star(89 + Math.round(UX * d2 + VX * 10), 71 + Math.round(UY * d2 + VY * 10), (f + 5) % 14 < 5 ? 2 : 0, WHT);
    if (f >= 19 && f <= 27) star(129, 36, [0, 2, 4, 5, 4, 2, 1, 0, 0][f - 19], GL);

    // Gliding specular bead along brushed barrel
    const gS = 12 + ((f % 36) / 36) * 56;
    const gx = Math.round(TX + UX * gS - VX * 5.2);
    const gy = Math.round(TY + UY * gS - VY * 5.2);
    if (gx > 6 && gy > 6 && gx < N - 6 && gy < N - 6) {
      scene[gy * N + gx] = WHT;
      scene[gy * N + gx + 1] = WHT;
      scene[(gy - 1) * N + gx] = WHT;
    }

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_penlight_doc_hi;
},
function(){
const med_medicine_bag_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const part = new Uint32Array(N * N);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const h2 = (x, y) => {
    let s = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    s = Math.imul(s ^ (s >>> 13), 1274126177);
    return ((s ^ (s >>> 16)) >>> 0) / 4294967296;
  };
  const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, amt = 0.4) => {
    const d = (b4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * amt;
    return r[clamp(Math.floor(v * r.length + d), 0, r.length - 1)];
  };

  const INK = hex("#211b2e");
  const INK_G = hex("#0f3827");
  const WHT = hex("#ffffff");
  const GL = hex("#fff5a8");

  const PAPER = ["#8592b0", "#a1aec9", "#bdc8de", "#d6def0", "#e9eef8", "#f6f8fd", "#ffffff"].map(hex);
  const GUSSET = ["#576582", "#71809e", "#8e9cb8", "#aebad1", "#cbd4e6"].map(hex);
  const EMERALD = ["#0b3d29", "#10593b", "#17784c", "#229c60", "#34bf73", "#64de90", "#a6f5bd", "#dcffe6"].map(hex);
  const FOIL = ["#404b63", "#5e6c87", "#7f8fa8", "#a4b3c9", "#c9d4e6", "#e6edf7", "#ffffff"].map(hex);
  const BLISTER = ["#2c659c", "#4b91cf", "#7ec0f5", "#b8e1ff", "#e8f6ff"].map(hex);

  const ppx = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix < N - 5 && iy < N - 5) part[iy * N + ix] = c;
  };
  const flush = (edge) => {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (part[i]) scene[i] = part[i];
        else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) scene[i] = edge;
      }
    }
    part.fill(0);
  };
  const poly = (pts, fn) => {
    let y0 = N, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          ppx(x, y, fn(x, y));
        }
      }
    }
  };
  const star = (x, y, r, col) => {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.55 ? col : WHT;
      scene[y * N + x + k] = c;
      scene[(y + k) * N + x] = c;
    }
    const core = Math.floor(r * 0.3);
    for (let dy = -core; dy <= core; dy++) {
      for (let dx = -core; dx <= core; dx++) {
        scene[(y + dy) * N + x + dx] = WHT;
      }
    }
  };

  const pivX = 82, pivY = 140;
  const xform = (x, y, ang) => {
    const dx = x - pivX, dy = y - pivY;
    const c = Math.cos(ang), s = Math.sin(ang);
    return [pivX + dx * c - dy * s, pivY + dx * s + dy * c];
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);

    const sway = Math.sin((f / 48) * Math.PI * 2) * 0.048;
    const pillRise = Math.sin((f / 24) * Math.PI * 2) * 2.6;
    const P = (x, y) => xform(x, y, sway);
    const inv = (x, y) => xform(x, y, -sway);

    // 1. Open rear mouth flap & interior shadow cavity
    part.fill(0);
    poly([P(38, 43), P(116, 40), P(129, 50), P(120, 62), P(38, 60)], (x, y) => {
      const [, ly] = inv(x, y);
      const fiber = (h2(x, y) - 0.5) * 0.07;
      return pick(PAPER, clamp(0.62 - (ly - 40) * 0.02 + fiber, 0.12, 0.85), x, y, 0.35);
    });
    poly([P(43, 47), P(112, 45), P(116, 65), P(43, 65)], (x, y) => {
      const [, ly] = inv(x, y);
      return pick(GUSSET, clamp(0.16 + (ly - 45) * 0.012, 0.05, 0.42), x, y, 0.35);
    });
    flush(INK);

    // 2. Foil tablet blister pack peeking out with embossed diamond grid & glossy pills
    part.fill(0);
    const pyOff = pillRise - 2.0;
    const foilPts = [P(54, 18 + pyOff), P(102, 13 + pyOff), P(109, 56 + pyOff), P(60, 58 + pyOff)];
    const bandPos = ((f * 1.45) % 40) - 8;
    poly(foilPts, (x, y) => {
      const [lx, ly] = inv(x, y);
      const grid = (Math.abs((lx * 0.8 + ly * 0.8) % 5) < 0.85 || Math.abs((lx * 0.8 - ly * 0.8) % 5) < 0.85) ? -0.10 : 0.04;
      const diag = (lx - 54) * 0.85 - (ly - 16 - pyOff) * 0.65;
      const sheen = Math.abs(diag - bandPos) < 4.5 ? 0.36 : Math.abs(diag - bandPos) < 8 ? 0.14 : 0;
      const edgeDark = (lx < 58 || lx > 104 || ly < 17 + pyOff) ? -0.12 : 0;
      const v = clamp(0.56 - (lx - 54) * 0.006 + grid + sheen + edgeDark, 0.08, 0.99);
      return pick(FOIL, v, x, y, 0.32);
    });
    // Domed white scored tablets inside translucent sky-blue blister bubbles
    const pills = [[71, 31 + pyOff], [90, 28 + pyOff], [75, 49 + pyOff], [94, 46 + pyOff]];
    for (const [cx0, cy0] of pills) {
      const [sx, sy] = P(cx0, cy0);
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 8.6) continue;
          if (d > 6.9) {
            const rimV = clamp(0.45 - dx * 0.05 - dy * 0.06, 0.06, 0.92);
            ppx(sx + dx, sy + dy, pick(BLISTER, rimV, Math.round(sx + dx), Math.round(sy + dy), 0.25));
          } else {
            const nd = d / 6.9;
            const nz = Math.sqrt(Math.max(0, 1 - nd * nd));
            let v = 0.28 + 0.72 * Math.max(0, -0.42 * (dx / 6.9) - 0.52 * (dy / 6.9) + 0.7 * nz);
            if (Math.abs(dy + dx * 0.15) < 0.75 && Math.abs(dx) < 5.0) v -= 0.24; // score notch
            if (dx < -1.5 && dy < -1.5 && d < 5.2) v = Math.max(v, 0.97);
            ppx(sx + dx, sy + dy, pick(PAPER, clamp(v, 0.18, 0.99), Math.round(sx + dx), Math.round(sy + dy), 0.2));
          }
        }
      }
    }
    flush(INK);

    // 3. 3D folded kraft paper side gusset (right thickness)
    part.fill(0);
    poly([P(116, 53), P(129, 50), P(131, 138), P(116, 145)], (x, y) => {
      const [lx, ly] = inv(x, y);
      const fiber = (h2(Math.floor(lx), Math.floor(ly * 0.5)) - 0.5) * 0.08;
      const crease = Math.abs(lx - 123) < 1.3 ? -0.20 : 0;
      const fold = lx > 123 ? -0.14 : 0.06;
      const v = clamp(0.56 - (ly - 50) * 0.004 + fold + crease + fiber, 0.06, 0.88);
      return pick(GUSSET, v, x, y, 0.36);
    });
    flush(INK);

    // 4. Crisp front face of white paper medicine bag with subtle fiber grain & fold shadows
    part.fill(0);
    const crossPos = ((f % 36) / 36) * 58 - 12;
    poly([P(36, 53), P(116, 53), P(118, 145), P(36, 145)], (x, y) => {
      const [lx, ly] = inv(x, y);
      const fiber = (h2(Math.floor(lx), Math.floor(ly * 0.45)) - 0.5) * 0.045;
      const micro = (h2(Math.floor(lx * 1.4), Math.floor(ly * 1.4)) - 0.5) * 0.03;

      // Clean mint-emerald accent header & footer bands
      if ((ly >= 62 && ly <= 66) || (ly >= 129 && ly <= 134)) {
        const gV = clamp(0.66 - (lx - 36) * 0.0045 - (ly > 132 ? 0.22 : 0) + micro, 0.14, 0.92);
        return pick(EMERALD, gV, x, y, 0.25);
      }

      // Blank minimalist ruled note lines (no letters/numbers)
      if ((ly >= 114 && ly <= 115.6 || ly >= 121 && ly <= 122.6) && lx >= 51 && lx <= 102) {
        return pick(PAPER, 0.38, x, y, 0.2);
      }

      // Subtle diagonal bottom-left paper flap crease
      const flapD = (lx - 36) + (ly - 145);
      let shade = 0.88 - (lx - 36) * 0.0032 - (ly - 53) * 0.0022 + fiber + micro;
      if (ly < 57) shade += 0.10; // sunlit front mouth lip
      if (ly > 57 && ly < 60) shade -= 0.09; // tiny crease below lip
      if (lx < 42) shade += 0.08;
      if (lx > 109) shade -= 0.16;
      if (ly > 138) shade -= 0.14;
      if (Math.abs(flapD + 16) < 1.2 && lx < 54 && ly > 127) shade -= 0.16;

      return pick(PAPER, clamp(shade, 0.16, 0.99), x, y, 0.32);
    });

    // Embossed emerald medical cross emblem with beveled highlights & animated sparkle band
    for (let y = 71; y <= 110; y++) {
      for (let x = 56; x <= 97; x++) {
        const ax = Math.abs(x - 76.5);
        const ay = Math.abs(y - 90.5);
        const inCross = (ax <= 6.8 && ay <= 16.2) || (ax <= 16.2 && ay <= 6.8);
        if (!inCross) continue;
        const [sx, sy] = P(x, y);
        const isEdge = (ax > 4.6 && ay > 4.6) || ax > 14.0 || ay > 14.0;
        let v = 0.58 - (x - 60) * 0.008 - (y - 74) * 0.009;
        if (isEdge) v += (x > 79 || y > 93) ? -0.32 : 0.24;
        // Soft shadow ring just around cross bottom-right edge
        const diag = (x - 60) + (y - 74);
        if (f < 28 && Math.abs(diag - crossPos) < 4.5) v += 0.34;
        if (f < 28 && Math.abs(diag - crossPos) < 1.8) {
          ppx(sx, sy, WHT);
          continue;
        }
        ppx(sx, sy, pick(EMERALD, clamp(v, 0.04, 0.98), Math.round(sx), Math.round(sy), 0.28));
      }
    }
    // Delicate bevel outline around cross corners
    for (let y = 70; y <= 111; y++) {
      for (let x = 55; x <= 98; x++) {
        const ax = Math.abs(x - 76.5), ay = Math.abs(y - 90.5);
        const inside = (ax <= 6.8 && ay <= 16.2) || (ax <= 16.2 && ay <= 6.8);
        const expand = (ax <= 7.8 && ay <= 17.2) || (ax <= 17.2 && ay <= 7.8);
        if (!inside && expand) {
          const [sx, sy] = P(x, y);
          if (x > 76 || y > 90) ppx(sx, sy, INK_G);
        }
      }
    }
    flush(INK);

    // Crisp twinkling stars
    if (f >= 9 && f <= 19) star(90, 77, [1, 3, 5, 8, 7, 5, 3, 2, 1, 0, 0][f - 9], EMERALD[7]);
    if (f >= 27 && f <= 36) star(100, 23 + pillRise, [0, 2, 4, 6, 5, 3, 2, 1, 0, 0][f - 27], WHT);
    if (f >= 1 && f <= 9) star(52, 84, [0, 1, 3, 4, 3, 2, 1, 0, 0][f - 1], GL);

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_medicine_bag_hi;
},
function(){
const med_pill_organizer_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const part = new Uint32Array(N * N);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, amt = 0.36) => {
    const d = (b4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * amt;
    return r[clamp(Math.floor(v * r.length + d), 0, r.length - 1)];
  };

  const INK = hex("#181a2e");
  const WHT = hex("#ffffff");
  const GL = hex("#fff59e");

  const ICE = ["#153359", "#1f4f85", "#2d71b5", "#4397de", "#6ebbf2", "#a2d8fa", "#d1eeff", "#f0faff"].map(hex);
  const W_PLASTIC = ["#8b98b3", "#aeb9cf", "#cfd7e8", "#e8edf7", "#f8faff", "#ffffff"].map(hex);
  const RUBY = ["#520c1c", "#7d1427", "#ab2032", "#d6363e", "#f55c58", "#ff9185", "#ffd1c7"].map(hex);
  const LEMON = ["#8c5b0b", "#bf8315", "#e8b127", "#ffd84f", "#fff09e"].map(hex);
  const MINT = ["#124d34", "#1d7a50", "#30ad6c", "#66d990", "#bdfad0"].map(hex);
  const ROSE = ["#6e1c47", "#a6306a", "#db5690", "#ff8cb8", "#ffd4e4"].map(hex);

  const ppx = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix < N - 5 && iy < N - 5) part[iy * N + ix] = c;
  };
  const flush = (edge) => {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (part[i]) scene[i] = part[i];
        else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) scene[i] = edge;
      }
    }
    part.fill(0);
  };
  const poly = (pts, fn) => {
    let y0 = N, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          ppx(x, y, fn(x, y));
        }
      }
    }
  };
  const star = (x, y, r, col) => {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.55 ? col : WHT;
      scene[y * N + x + k] = c;
      scene[(y + k) * N + x] = c;
    }
    const core = Math.floor(r * 0.3);
    for (let dy = -core; dy <= core; dy++) {
      for (let dx = -core; dx <= core; dx++) {
        scene[(y + dy) * N + x + dx] = WHT;
      }
    }
  };

  function drawCapsule(cx, cy, tilt, rad) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        const cl = clamp(u, -6.4, 6.4);
        const d = Math.hypot(u - cl, v);
        if (d > rad) continue;
        const nd = d / rad;
        const nz = Math.sqrt(Math.max(0, 1 - nd * nd));
        const isRed = u < 0;
        let shade = 0.28 + 0.72 * Math.max(0, -0.35 * (v / rad) * 0.25 - 0.65 * (v / rad) + 0.68 * nz);
        if (Math.abs(u) < 1.1) shade -= 0.36; // gelatin cap seam
        if (u > -9.2 && u < -2.0 && v > -4.2 && v < -1.8) shade = 0.99; // glossy pill arc
        if (u > 1.8 && u < 7.2 && v > -3.8 && v < -2.1) shade = Math.max(shade, 0.96);
        ppx(cx + dx, cy + dy, pick(isRed ? RUBY : W_PLASTIC, clamp(shade, 0.06, 0.99), Math.round(cx + dx), Math.round(cy + dy), 0.22));
      }
    }
  }

  function drawTablet(cx, cy, r, pal, scoreAng) {
    const ca = Math.cos(scoreAng), sa = Math.sin(scoreAng);
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nd = d / r;
        const nz = Math.sqrt(Math.max(0, 1 - nd * nd));
        let shade = 0.24 + 0.76 * Math.max(0, -0.45 * (dx / r) - 0.52 * (dy / r) + 0.72 * nz);
        const sv = -dx * sa + dy * ca;
        if (Math.abs(sv) < 0.75 && d < r * 0.76) shade -= 0.28;
        if (nd > 0.80 && nd < 0.94 && dx + dy < 0) shade += 0.14;
        ppx(cx + dx, cy + dy, pick(pal, clamp(shade, 0.06, 0.99), Math.round(cx + dx), Math.round(cy + dy), 0.2));
      }
    }
  }

  const SLOT_W = 31.5;
  const X0 = 19, Y_TOP = 74;
  const DX = 10, DY = -22;
  const BH = 47;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);

    const lidRock = Math.sin((f / 24) * Math.PI * 2) * 3.8;
    const gleam = ((f % 48) / 48) * 155 - 18;
    const s1x = X0 + SLOT_W;
    const lidTopY = Math.round(29 + lidRock);
    const lidShiftX = Math.round(lidRock * 0.65);

    // 1. Open frosted translucent hinged lid rising from slot #2
    part.fill(0);
    const lidPoly = [
      [s1x + DX, Y_TOP + DY + 5],
      [s1x + SLOT_W + DX + 2, Y_TOP + DY + 5],
      [s1x + SLOT_W + DX + 7 + lidShiftX, lidTopY],
      [s1x + DX + 3 + lidShiftX, lidTopY]
    ];
    poly(lidPoly, (x, y) => {
      const frac = (y - lidTopY) / (Y_TOP + DY + 5 - lidTopY || 1);
      const streak = Math.abs((x - s1x) - (y - lidTopY) * 0.52 - 6) < 4.5 ? 0.25 : 0;
      const border = frac < 0.08 ? 0.34 : frac > 0.88 ? -0.26 : (x < lidPoly[0][0] + 4 || x > lidPoly[1][0] + 2 ? -0.14 : 0);
      const frost = ((x + y) & 1) ? 0.025 : -0.02;
      return pick(ICE, clamp(0.68 - frac * 0.22 + streak + border + frost, 0.14, 0.99), x, y, 0.34);
    });
    // Snap latch tab at lip + twin molded hinge knuckles
    for (let x = Math.round(s1x + 17 + lidShiftX); x <= Math.round(s1x + 28 + lidShiftX); x++) {
      ppx(x, lidTopY - 2, ICE[6]); ppx(x, lidTopY - 1, ICE[7]); ppx(x, lidTopY, ICE[5]);
    }
    for (const hx of [s1x + DX + 5, s1x + SLOT_W + DX - 5]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) ppx(hx + dx, Y_TOP + DY + 3 + dy, dy < 0 ? ICE[4] : ICE[1]);
      }
    }
    flush(INK);

    // 2. Main 3D frosted polypropylene pill organizer body
    part.fill(0);
    const bx1 = X0 + SLOT_W * 4;
    // Right perspective depth wall
    poly([[bx1, Y_TOP], [bx1 + DX + 2, Y_TOP + DY], [bx1 + DX + 2, Y_TOP + DY + BH], [bx1, Y_TOP + BH]], (x, y) => {
      const ly = y - (Y_TOP + DY);
      return pick(ICE, clamp(0.46 - ly * 0.0068 + (ly < 4 ? 0.15 : 0), 0.06, 0.84), x, y, 0.32);
    });
    // Top flat 4-compartment deck
    poly([[X0, Y_TOP], [bx1, Y_TOP], [bx1 + DX + 2, Y_TOP + DY], [X0 + DX + 2, Y_TOP + DY]], (x, y) => {
      const relX = x - X0 - ((Y_TOP - y) * DX) / -DY;
      const slot = Math.floor(relX / SLOT_W);
      const inX = relX - slot * SLOT_W;
      const ly = y - (Y_TOP + DY);
      if (inX < 2.8 || inX > SLOT_W - 2.8 || y <= Y_TOP + DY + 2.5 || y >= Y_TOP - 2.5) {
        return pick(ICE, 0.62 - (slot * 0.03), x, y, 0.25);
      }
      if (slot === 1) {
        // Recessed crisp white plastic interior tray
        return pick(W_PLASTIC, clamp(0.40 + ly * 0.022, 0.18, 0.90), x, y, 0.28);
      }
      // Subtle translucent blurred pill silhouettes visible beneath closed lids
      let v = 0.72 - ly * 0.009 + (((x + y) & 1) ? 0.02 : -0.02);
      if (Math.abs(x + y - (X0 + Y_TOP + gleam)) < 7.0) v += 0.24;
      if (slot === 0 && Math.hypot(inX - 16, ly - 11.5) < 6.8) return pick(W_PLASTIC, 0.84, x, y, 0.2);
      if (slot === 2 && Math.hypot(inX - 15.5, ly - 12.2) < 6.8) return pick(ROSE, 0.72, x, y, 0.25);
      if (slot === 3 && Math.hypot(inX - 16.5, ly - 11.6) < 7.0) return pick(LEMON, 0.78, x, y, 0.25);
      return pick(ICE, clamp(v, 0.16, 0.99), x, y, 0.34);
    });
    // Front translucent frosted wall with interior ribs & pill silhouettes
    poly([[X0, Y_TOP], [bx1, Y_TOP], [bx1, Y_TOP + BH], [X0, Y_TOP + BH]], (x, y) => {
      const relX = x - X0;
      const slot = clamp(Math.floor(relX / SLOT_W), 0, 3);
      const inX = relX - slot * SLOT_W;
      const ly = y - Y_TOP;
      if (inX <= 2.4 || inX >= SLOT_W - 2.4) {
        return pick(ly < 10 ? W_PLASTIC : ICE, clamp(0.54 - ly * 0.006, 0.16, 0.92), x, y, 0.28);
      }
      if (ly <= 5.5) {
        return pick(slot === 1 ? W_PLASTIC : ICE, ly < 2.2 ? 0.95 : 0.42, x, y, 0.22);
      }
      // Subtle round color-coded indicator pips (zero text!)
      const dPip = Math.hypot(inX - SLOT_W * 0.5, ly - 39.2);
      if (dPip <= 3.6) {
        const pal = [W_PLASTIC, RUBY, MINT, LEMON][slot];
        return pick(pal, clamp(0.76 - (inX - SLOT_W * 0.5) * 0.06 - (ly - 39.2) * 0.08, 0.2, 0.99), x, y, 0.18);
      }
      // Softly visible pills inside frosted walls
      if (slot === 0 && Math.hypot(inX - 15.5, ly - 24.5) < 7.6) return pick(W_PLASTIC, 0.72 - (ly - 22) * 0.02, x, y, 0.28);
      if (slot === 2 && Math.hypot(inX - 15.5, ly - 26.0) < 7.8) return pick(MINT, 0.58 - (ly - 22) * 0.025, x, y, 0.28);
      if (slot === 3 && Math.hypot(inX - 16.0, ly - 25.0) < 8.0) return pick(LEMON, 0.68 - (ly - 22) * 0.025, x, y, 0.28);

      let v = 0.64 - ly * 0.0095 - (relX / (SLOT_W * 4)) * 0.08 + (((x ^ y) & 1) ? 0.02 : -0.02);
      if (Math.abs(x - y - (X0 - Y_TOP + gleam - 26)) < 5.5) v += 0.28;
      return pick(ICE, clamp(v, 0.06, 0.99), x, y, 0.36);
    });
    // Molded snap clasp lips along closed slots 0, 2, 3
    for (const si of [0, 2, 3]) {
      const lx = Math.round(X0 + si * SLOT_W + 10);
      for (let dy = 0; dy < 5; dy++) {
        for (let dx = 0; dx < 12; dx++) {
          ppx(lx + dx, Y_TOP + 6 + dy, pick(ICE, dy < 2 ? 0.85 : 0.34, lx + dx, Y_TOP + 6 + dy, 0.2));
        }
      }
    }
    flush(INK);

    // 3. Detailed glossy pills peeking proudly out of open compartment #2
    part.fill(0);
    drawTablet(s1x + 26.5, Y_TOP - 4.5, 6.8, W_PLASTIC, 0.2);
    drawTablet(s1x + 11.5, Y_TOP - 9.0, 6.6, LEMON, -0.4);
    drawCapsule(s1x + 20.5, Y_TOP - 13.5, -0.52, 6.9);
    flush(INK);

    // Grounded subtle contact shadow along base edge
    for (let x = X0 + 4; x <= bx1 + 4; x++) {
      if (!scene[(Y_TOP + BH + 1) * N + x]) scene[(Y_TOP + BH + 1) * N + x] = ICE[0];
    }

    // Sparkling stars on capsule & frosted lid
    if (f >= 6 && f <= 16) star(s1x + 31, Y_TOP - 23, [1, 3, 5, 7, 6, 4, 3, 2, 1, 0, 0][f - 6], GL);
    if (f >= 22 && f <= 31) star(s1x + 12, lidTopY + 8, [0, 2, 4, 6, 5, 3, 2, 1, 0, 0][f - 22], WHT);
    if (f >= 35 && f <= 43) star(X0 + SLOT_W * 3 + 14, Y_TOP + 5, [0, 1, 3, 5, 4, 2, 1, 0, 0][f - 35], WHT);

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_pill_organizer_hi;
},
function(){
const med_cooling_patch_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const part = new Uint32Array(N * N);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const h2 = (x, y) => {
    let s = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    s = Math.imul(s ^ (s >>> 13), 1274126177);
    return ((s ^ (s >>> 16)) >>> 0) / 4294967296;
  };
  const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, amt = 0.38) => {
    const d = (b4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * amt;
    return r[clamp(Math.floor(v * r.length + d), 0, r.length - 1)];
  };
  const dim = (c, k) => pack(
    clamp(Math.round((c & 255) * k), 0, 255),
    clamp(Math.round(((c >> 8) & 255) * k), 0, 255),
    clamp(Math.round(((c >> 16) & 255) * k), 0, 255)
  );

  const INK = hex("#1b2438");
  const WHT = hex("#ffffff");
  const FILM = ["#7f92b3", "#a2b3cf", "#c3cfe3", "#dde5f2", "#eff3fa", "#f8faff", "#ffffff"].map(hex);
  const GEL = ["#124d78", "#1c6da3", "#2991cf", "#45b4eb", "#76d1f7", "#aee8ff", "#dbf7ff", "#f5fdff"].map(hex);
  const FROST = ["#3b93c9", "#85d7ff", "#c7f2ff", "#ffffff"].map(hex);

  const ppx = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix < N - 5 && iy < N - 5) part[iy * N + ix] = c;
  };
  const flush = (edge) => {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (part[i]) scene[i] = part[i];
        else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) scene[i] = edge;
      }
    }
    part.fill(0);
  };

  function snowflake(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (cx < 8 || cy < 8 || cx >= N - 8 || cy >= N - 8) return;
    for (let a = 0; a < 6; a++) {
      const ang = a * (Math.PI / 3);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let k = 0; k <= r; k += 0.6) {
        const px = Math.round(cx + ca * k), py = Math.round(cy + sa * k);
        scene[py * N + px] = k < r * 0.6 ? WHT : FROST[2];
        if (k > r * 0.45 && k < r * 0.72) {
          for (const side of [-1, 1]) {
            const ba = ang + side * 0.85;
            const bx = Math.round(px + Math.cos(ba) * r * 0.28);
            const by = Math.round(py + Math.sin(ba) * r * 0.28);
            scene[by * N + bx] = FROST[2];
          }
        }
      }
    }
    scene[cy * N + cx] = WHT;
  }

  function chillCrystal(cx, cy, r) {
    if (r <= 0) return;
    cx = Math.round(cx); cy = Math.round(cy);
    if (cx < 7 || cy < 7 || cx >= N - 7 || cy >= N - 7) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.55 ? FROST[1] : WHT;
      scene[cy * N + cx + k] = c;
      scene[(cy + k) * N + cx] = c;
    }
    if (r >= 4) {
      const d = Math.round(r * 0.45);
      for (let k = -d; k <= d; k++) {
        scene[(cy + k) * N + cx + k] = FROST[2];
        scene[(cy + k) * N + cx - k] = FROST[2];
      }
    }
  }

  const CX = 80, CY = 86;
  const ANG = -0.34;
  const CA = Math.cos(ANG), SA = Math.sin(ANG);
  const toScreen = (u, v) => [CX + u * CA - v * SA, CY + u * SA + v * CA];

  // Pre-render matte white protective release backing film once at init
  const baseFilm = new Uint32Array(N * N);
  const filmMask = new Uint8Array(N * N);
  for (let y = 18; y < N - 18; y++) {
    for (let x = 14; x < N - 14; x++) {
      const dx = x - CX, dy = y - CY;
      const u = dx * CA + dy * SA - 4.0;
      const v = -dx * SA + dy * CA - 3.0;
      if (Math.abs(u) > 54.0 || Math.abs(v) > 37.0) continue;
      const ax = Math.max(0, Math.abs(u) - 41.0);
      const ay = Math.max(0, Math.abs(v) - 23.5);
      if (Math.hypot(ax, ay) > 12.2) continue;
      const tex = (h2(Math.floor(u * 0.7), Math.floor(v * 0.7)) - 0.5) * 0.045;
      let val = 0.78 - (u / 100) * 0.14 - (v / 70) * 0.22 + tex;
      if (Math.abs(u - 22) < 1.0 && Math.abs(v) < 34) val -= 0.24;
      if ((Math.round(u + 60) % 16 === 0) && u > 12) val -= 0.06;
      if (Math.hypot(ax, ay) > 10.6) val += (u < 0 && v < 0) ? 0.12 : -0.18;
      filmMask[y * N + x] = 1;
      part[y * N + x] = pick(FILM, clamp(val, 0.08, 0.99), x, y, 0.34);
    }
  }
  for (let y = 16; y < N - 16; y++) {
    for (let x = 12; x < N - 12; x++) {
      const i = y * N + x;
      if (part[i]) baseFilm[i] = part[i];
      else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) baseFilm[i] = INK;
    }
  }
  part.fill(0);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.set(baseFilm);

    const wave = Math.sin((f / 48) * Math.PI * 2);
    const wave2 = Math.cos((f / 24) * Math.PI * 2);
    const peelDist = 28.0 + wave * 5.2;
    const gleam = ((f % 36) / 36) * 138 - 69;

    // Soft cast shadow dropped by curling gel sheet onto white backing film
    const curlX = 54 - peelDist;
    for (let y = 26; y < 130; y++) {
      for (let x = 28; x < 138; x++) {
        const i = y * N + x;
        if (!filmMask[i]) continue;
        const dx = x - CX, dy = y - CY;
        const u = dx * CA + dy * SA, v = -dx * SA + dy * CA;
        if (u > curlX - 11.5 && u < curlX + 6.5 && Math.abs(v) < 33) {
          scene[i] = dim(scene[i], 0.76 + Math.abs(u - curlX + 2) * 0.015);
        }
      }
    }

    // 2. Plump translucent aqua cooling hydrogel pad gently rippling
    part.fill(0);
    for (let v = -36; v <= 36; v += 0.85) {
      const vw = Math.sin(v * 0.095 + (f / 48) * Math.PI * 2) * 2.5;
      for (let u = -54; u <= curlX; u += 0.85) {
        const ax = Math.max(0, Math.abs(u) - 41.0);
        const ay = Math.max(0, Math.abs(v) - 23.0);
        const dRound = Math.hypot(ax, ay);
        if (dRound > 11.8) continue;

        const lift = Math.sin(((u + 54) / 72) * Math.PI + (f / 48) * Math.PI * 2) * 2.3 + vw * 0.55;
        const [px, py] = toScreen(u, v - lift);
        const micro = (h2(Math.floor(u * 0.6), Math.floor(v * 0.6)) - 0.5) * 0.05;
        let val = 0.56 - (v / 52) * 0.22 - (u / 100) * 0.14 + micro;
        if (dRound > 8.8) val += (u < 0 && v < 0) ? 0.22 : -0.26;
        if ((Math.floor(u + 60) % 15 === 0) && (Math.floor(v + 40) % 13 === 0)) val += 0.14;
        const diag = u - v * 0.75 - gleam;
        if (Math.abs(diag) < 7.0) val += (1 - Math.abs(diag) / 7.0) * 0.34;
        ppx(px, py, pick(GEL, clamp(val, 0.06, 0.99), Math.round(px), Math.round(py), 0.36));
      }
    }
    for (let u = -42; u <= curlX; u += 0.9) {
      const [px, py] = toScreen(u, 36.2);
      ppx(px, py, GEL[1]);
      ppx(px, py + 1, GEL[0]);
    }
    for (let y = 18; y < N - 18; y++) {
      for (let x = 14; x < N - 14; x++) {
        const i = y * N + x;
        if (part[i]) scene[i] = part[i];
        else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) scene[i] = INK;
      }
    }
    part.fill(0);

    // 3. Curled peeling flap folding back smoothly with satin white adhesive underside
    for (let v = -33; v <= 33; v += 0.85) {
      const flapLen = peelDist * 0.9 + Math.sin(v * 0.11 + (f / 24) * Math.PI * 2) * 1.8;
      for (let t = 0; t <= flapLen; t += 0.85) {
        const uOrig = curlX + t;
        const ax = Math.max(0, Math.abs(uOrig) - 41.0);
        const ay = Math.max(0, Math.abs(v) - 23.0);
        if (Math.hypot(ax, ay) > 11.8) continue;

        const arcA = (t / (flapLen || 1)) * 1.48;
        const uCurl = curlX - Math.sin(arcA) * flapLen * 0.66;
        const vCurl = v - (1 - Math.cos(arcA)) * 15.0 - 2.5 + wave2 * 1.3;
        const [px, py] = toScreen(uCurl, vCurl);

        if (t < 5.5) {
          ppx(px, py, pick(GEL, clamp(0.76 - (t / 5.5) * 0.18, 0.4, 0.99), Math.round(px), Math.round(py), 0.25));
        } else if (t > flapLen - 4.8) {
          ppx(px, py, FILM[6]);
        } else {
          const fv = clamp(0.84 - (t < 11 ? 0.22 : 0) - (v > 6 ? 0.12 : 0) + (h2(Math.floor(t), Math.floor(v)) - 0.5) * 0.04, 0.24, 0.99);
          ppx(px, py, pick(FILM, fv, Math.round(px), Math.round(py), 0.3));
        }
      }
    }
    for (let y = 18; y < N - 18; y++) {
      for (let x = 14; x < N - 14; x++) {
        const i = y * N + x;
        if (part[i]) scene[i] = part[i];
        else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) scene[i] = INK;
      }
    }
    part.fill(0);

    // 4. Crisp embossed crystalline snowflakes on the cool hydrogel surface
    const sf1 = toScreen(-25, -4);
    const sf2 = toScreen(-3, 10);
    const sf3 = toScreen(-35, 15);
    snowflake(sf1[0], sf1[1], 10);
    snowflake(sf2[0], sf2[1], 7);
    snowflake(sf3[0], sf3[1], 5);

    // 5. Drifting chill crystals around the patch
    chillCrystal(43, 35 - ((f * 0.95) % 18), [2, 4, 7, 5, 3, 1][Math.floor(f / 8) % 6]);
    chillCrystal(122, 49 - (((f + 18) * 0.9) % 21), [1, 3, 6, 7, 4, 2][Math.floor((f + 8) / 8) % 6]);
    chillCrystal(126, 126 - (((f + 30) * 0.8) % 15), [2, 4, 5, 4, 2, 1][Math.floor((f + 16) / 8) % 6]);

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_cooling_patch_hi;
},
function(){
const med_medical_mask_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const part = new Uint32Array(N * N);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const h2 = (x, y) => {
    let s = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    s = Math.imul(s ^ (s >>> 13), 1274126177);
    return ((s ^ (s >>> 16)) >>> 0) / 4294967296;
  };
  const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, amt = 0.38) => {
    const d = (b4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * amt;
    return r[clamp(Math.floor(v * r.length + d), 0, r.length - 1)];
  };

  const INK = hex("#211f36");
  const WHT = hex("#ffffff");
  const MASK = ["#6a7ca3", "#8798bd", "#a5b5d4", "#c3cfe6", "#dde5f4", "#eff3fc", "#f9fbff", "#ffffff"].map(hex);
  const STRAP = ["#8d9bb8", "#b3bfd6", "#d8e0f0", "#f2f5fc", "#ffffff"].map(hex);
  const BREEZE = ["#64b8ed", "#a8e0ff", "#e0f6ff", "#ffffff"].map(hex);

  const ppx = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix < N - 5 && iy < N - 5) part[iy * N + ix] = c;
  };
  const flush = (edge) => {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (part[i]) scene[i] = part[i];
        else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) scene[i] = edge;
      }
    }
    part.fill(0);
  };

  function earLoop(side, xAtt, yTop, yBot, puff) {
    const reach = 19.5 + puff * 1.1;
    const steps = 90;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = t * Math.PI;
      const cx = xAtt + side * Math.sin(a) * reach;
      const cy = yTop + (yBot - yTop) * t - Math.sin(a) * 3.0;
      const rib = (i % 4 === 0) ? -0.10 : 0.04;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 2.8) continue;
          const v = clamp(0.76 - dy * 0.14 - side * dx * 0.06 + rib, 0.14, 0.99);
          ppx(cx + dx, cy + dy, pick(STRAP, v, Math.round(cx + dx), Math.round(cy + dy), 0.25));
        }
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r <= 0) return;
    cx = Math.round(cx); cy = Math.round(cy);
    if (cx < 7 || cy < 7 || cx >= N - 7 || cy >= N - 7) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.55 ? BREEZE[1] : WHT;
      scene[cy * N + cx + k] = c;
      scene[(cy + k) * N + cx] = c;
    }
    const core = Math.floor(r * 0.3);
    for (let dy = -core; dy <= core; dy++) {
      for (let dx = -core; dx <= core; dx++) {
        scene[(cy + dy) * N + cx + dx] = WHT;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);

    const breath = 0.5 - 0.5 * Math.cos((f / 48) * Math.PI * 2);
    const puff = breath * 5.2;
    const cx = 82, cy = 83;
    const halfW = 41.0 + breath * 2.8;
    const halfH = 33.0 + breath * 3.8;

    // 1. Soft ribbed elastic ear loops
    part.fill(0);
    earLoop(-1, cx - halfW + 2.5, cy - halfH + 11.5, cy + halfH - 11.5, puff);
    earLoop(1,  cx + halfW - 2.5, cy - halfH + 11.5, cy + halfH - 11.5, puff);
    flush(INK);

    // 2. Back rim peek for plump 3D cupped mask volume
    part.fill(0);
    for (let x = Math.ceil(cx - halfW + 2); x <= Math.floor(cx + halfW - 2); x++) {
      const nx = (x - cx) / halfW;
      const arch = cy - halfH - Math.cos(nx * Math.PI * 0.5) * (8.0 + puff * 1.1);
      for (let dy = -2; dy <= 1; dy++) ppx(x, arch + dy, dy < 0 ? MASK[2] : MASK[4]);
    }
    flush(INK);

    // 3. Contoured surgical non-woven pleated mask face with spunbond diamond embossing
    part.fill(0);
    for (let y = Math.floor(cy - halfH - 16); y <= Math.ceil(cy + halfH + 16); y++) {
      for (let x = Math.floor(cx - halfW - 3); x <= Math.ceil(cx + halfW + 3); x++) {
        const nx = (x - cx) / halfW;
        if (Math.abs(nx) > 1.0) continue;

        const archCurve = Math.cos(nx * Math.PI * 0.5);
        const topE = cy - halfH - archCurve * (8.2 + puff * 1.1);
        const botE = cy + halfH + archCurve * (9.0 + puff * 1.6);
        if (y < topE || y > botE) continue;
        const ny = (y - topE) / (botE - topE || 1);

        // Embossed spunbond diamond micro-texture across non-woven fabric
        const diamond = ((Math.abs((x + y) % 5) === 0 && Math.abs((x - y) % 5) === 0) ? -0.045 : 0.015) + (h2(x, y) - 0.5) * 0.025;
        const sideSeam = Math.abs(nx) > 0.835;

        let val = 0.82;
        if (sideSeam) {
          val = (nx < 0 ? 0.62 : 0.44) + diamond * 0.5;
          // Crisp ultrasonic heat-sealed crimp dot pattern along both side borders
          if ((y % 9 >= 2 && y % 9 <= 5) && Math.abs(nx) > 0.875 && Math.abs(nx) < 0.965) {
            if (((x - Math.round(cx)) % 4 === 0) || Math.abs(nx) > 0.92) val -= 0.28;
          }
        } else {
          // 3D curved cylindrical lighting across cheeks + inhale puff bloom
          const cyl = 0.80 - nx * 0.14 - Math.pow(nx, 2) * 0.18 + breath * (1 - nx * nx) * 0.09;
          const pY = ny + archCurve * 0.045;
          const phase = pY * 3.85;
          const frac = phase - Math.floor(phase);

          if (ny < 0.135) {
            // Embedded flexible nose-bridge bar ridge
            val = cyl + (ny < 0.06 ? 0.16 : 0.06);
            if (ny > 0.08 && ny < 0.118 && Math.abs(nx) < 0.66) val -= 0.18;
          } else if (ny > 0.885) {
            val = cyl - (ny > 0.94 ? 0.44 : 0.22);
          } else {
            // Overlapping surgical pleats: sunlit rounded top crest -> crisp valley shadow
            if (frac < 0.18) val = cyl + 0.18;
            else if (frac < 0.60) val = cyl + 0.06 - (frac - 0.18) * 0.28;
            else if (frac < 0.82) val = cyl - 0.26 - (frac - 0.60) * 0.48;
            else val = cyl - 0.48 + (frac - 0.82) * 0.65;
          }
          val += diamond;
        }
        if (nx > 0.52 && ny > 0.72) val -= 0.10;
        ppx(x, y, pick(MASK, clamp(val, 0.04, 0.99), x, y, 0.34));
      }
    }

    // Crisp ultrasonic stitch dashes along upper nose border
    for (let x = Math.ceil(cx - halfW + 5); x <= Math.floor(cx + halfW - 5); x++) {
      const nx = (x - cx) / halfW;
      const topE = cy - halfH - Math.cos(nx * Math.PI * 0.5) * (8.2 + puff * 1.1);
      if (Math.floor(x / 3) & 1) ppx(x, Math.round(topE + 4.5), MASK[2]);
    }
    flush(INK);

    // Subtle drifting clean-air sparkles synchronized with breath
    if (f >= 10 && f <= 22) sparkle(133, 38 - Math.round((f - 10) * 0.8), [1, 3, 5, 7, 6, 4, 3, 2, 1, 0, 0, 0, 0][f - 10]);
    if (f >= 28 && f <= 40) sparkle(32, 34 - Math.round((f - 28) * 0.8), [0, 2, 4, 6, 7, 5, 4, 2, 1, 0, 0, 0, 0][f - 28]);
    if (f >= 18 && f <= 27) sparkle(74, 63, [0, 2, 4, 5, 4, 2, 1, 0, 0, 0][f - 18]);

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_medical_mask_hi;
},
function(){
const body_smiling_eye_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const part = new Uint32Array(N * N);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, amt = 0.36) => {
    const d = (b4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * amt;
    return r[clamp(Math.floor(v * r.length + d), 0, r.length - 1)];
  };

  const INK = hex("#201326");
  const WHT = hex("#ffffff");
  const GOLD = hex("#fff199");

  const BROW = ["#3d231c", "#5c3628", "#825138", "#a86e4c", "#c99068"].map(hex);
  const LASH = ["#1c1124", "#301d38", "#4d2f54", "#6b4370"].map(hex);
  const SCLERA = ["#8f9fc2", "#b3c0db", "#d5ddef", "#edf2fb", "#f8faff", "#ffffff"].map(hex);
  const TEAR = ["#ba566b", "#de7b8e", "#f7aab8", "#ffd4dc"].map(hex);
  const IRIS = ["#0a1e47", "#113370", "#1a4ea1", "#246ecc", "#3694eb", "#60b8ff", "#9ce0ff", "#d4f4ff"].map(hex);
  const PUPIL = hex("#110d1f");

  const ppx = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix < N - 5 && iy < N - 5) part[iy * N + ix] = c;
  };
  const stroke = (x0, y0, x1, y1, col, rad = 1.6) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mx = x0 + (x1 - x0) * t, my = y0 + (y1 - y0) * t;
      const r = rad * (1 - t * 0.68);
      const rr = Math.ceil(r);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) ppx(mx + dx, my + dy, col);
        }
      }
    }
  };
  const flush = (edge) => {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (part[i]) scene[i] = part[i];
        else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) scene[i] = edge;
      }
    }
    part.fill(0);
  };
  const star = (x, y, r, col) => {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.55 ? col : WHT;
      scene[y * N + x + k] = c;
      scene[(y + k) * N + x] = c;
    }
    const core = Math.floor(r * 0.3);
    for (let dy = -core; dy <= core; dy++) {
      for (let dx = -core; dx <= core; dx++) {
        scene[(y + dy) * N + x + dx] = WHT;
      }
    }
  };

  const CX = 80, CY = 88;
  const HW = 56.0;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);

    let blink = 0;
    if (f >= 18 && f <= 21) blink = (f - 17) / 4;
    else if (f === 22 || f === 23) blink = 1.0;
    else if (f >= 24 && f <= 27) blink = (28 - f) / 4;

    const browLift = blink * -4.2 + Math.sin((f / 48) * Math.PI * 2) * 1.6;
    const irisDx = Math.sin((f / 48) * Math.PI * 2) * 2.0;

    // 1. Expressive arched eyebrow built with layered directional brow hairs
    part.fill(0);
    for (let x = CX - 48; x <= CX + 48; x++) {
      const u = (x - CX) / 48;
      const by = 40 + u * u * 13.0 - (u > 0 ? u * 2.5 : 0) + browLift;
      const th = (1 - Math.abs(u) * 0.55) * 5.6;
      for (let dy = -Math.ceil(th); dy <= Math.ceil(th); dy++) {
        const strand = Math.sin((x * 0.72 + dy * 1.1) + u * 2.5) * 0.14;
        const v = clamp(0.62 - (dy / (th || 1)) * 0.35 + strand, 0.08, 0.96);
        ppx(x, by + dy, pick(BROW, v, x, Math.round(by + dy), 0.3));
      }
    }
    flush(INK);

    // Subtle soft eyelid crease line above lash line
    for (let x = CX - 42; x <= CX + 44; x++) {
      const u = (x - CX) / 44;
      if (Math.abs(u) > 0.92) continue;
      const ly = Math.round(52 + u * u * 14.0 + blink * 15.0);
      scene[ly * N + x] = BROW[1];
      if (Math.abs(u) < 0.72) scene[(ly + 1) * N + x] = BROW[2];
    }

    if (blink >= 0.88) {
      // Joyful closed smiling crescent eyelid with sweeping curled lashes
      part.fill(0);
      for (let x = CX - 50; x <= CX + 50; x++) {
        const u = (x - CX) / 50;
        const arcY = CY + 6 - (1 - u * u) * 19.0;
        const th = 4.6 + (1 - u * u) * 2.8;
        for (let dy = -th; dy <= th; dy++) {
          ppx(x, arcY + dy, pick(LASH, dy < -th * 0.3 ? 0.78 : 0.14, x, Math.round(arcY + dy), 0.25));
        }
      }
      stroke(CX + 44, CY + 6, CX + 62, CY - 7, INK, 3.0);
      stroke(CX + 35, CY - 4, CX + 52, CY - 20, INK, 2.6);
      stroke(CX - 45, CY + 5, CX - 56, CY - 4, INK, 2.2);
      flush(INK);
    } else {
      const openK = 1 - blink * 0.85;
      const topAmp = 36.5 * openK;
      const botAmp = 28.0 * (1 - blink * 0.22);

      part.fill(0);
      for (let x = Math.ceil(CX - HW); x <= Math.floor(CX + HW); x++) {
        const u = (x - CX) / HW;
        const curve = 1 - u * u;
        const lift = u > 0 ? -u * 5.6 : u * -1.2;
        const yTop = CY - curve * topAmp + lift + blink * 12.5;
        const yBot = CY + curve * botAmp + lift * 0.4;

        for (let y = Math.ceil(yTop); y <= Math.floor(yBot); y++) {
          const dTop = y - yTop;
          const dBot = yBot - y;

          // Delicate moist pink inner tear duct caruncle
          if (u < -0.78 && Math.abs(y - (yTop + yBot) * 0.5) < 7.5) {
            const tv = clamp(0.66 - Math.abs(u + 0.86) * 2.8 - (dTop < 4 ? 0.24 : 0), 0.1, 0.96);
            ppx(x, y, pick(TEAR, tv, x, y, 0.28));
            continue;
          }

          // Smooth curved sclera shaded softly under upper eyelid overhang
          let scV = 0.96 - Math.pow(Math.abs(u), 2.1) * 0.22;
          if (dTop < 12.0) scV -= (1 - dTop / 12.0) * 0.56;
          if (dBot < 4.5) scV -= (1 - dBot / 4.5) * 0.26;
          let col = pick(SCLERA, clamp(scV, 0.08, 0.99), x, y, 0.34);

          // Jewel-like sapphire-cyan radial fiber iris
          const ix = x - (CX + irisDx);
          const iy = y - (CY + 1.2);
          const ir = Math.hypot(ix, iy);
          const irisR = 28.5;
          if (ir <= irisR) {
            if (ir > irisR - 3.6) {
              // Dark limbal outer ring with soft inner edge
              col = pick(IRIS, clamp(0.08 + ((irisR - ir) / 3.6) * 0.12, 0.02, 0.25), x, y, 0.25);
            } else if (ir < 11.4) {
              col = PUPIL;
            } else {
              const ang = Math.atan2(iy, ix);
              const rf = (ir - 11.4) / (irisR - 15.0);
              const fibers = Math.sin(ang * 22 + Math.sin(rf * 5) * 0.6) * 0.09 + Math.sin(ang * 37) * 0.06;
              const nv = iy / irisR;
              let iv = 0.42 + nv * 0.36 + fibers;
              // Bright glowing aqua crescent pool inside lower iris
              if (nv > 0.28 && Math.abs(ix) < 18.0) iv += (nv - 0.28) * 0.45 * (1 - Math.abs(ix) / 20.0);
              // Rich lid shadow across top of iris
              if (dTop < 8.0) iv -= (1 - dTop / 8.0) * 0.52;
              if (ir < 14.5) iv += 0.14; // golden-cyan pupil rim
              col = pick(IRIS, clamp(iv, 0.06, 0.99), x, y, 0.32);
            }
          }

          // Large crisp glossy highlight reflection + secondary lower bounce dot
          const hx = (x - (CX + irisDx - 10.5)) / 7.8;
          const hy = (y - (CY - 8.5)) / 6.6;
          if (Math.hypot(hx + hy * 0.22, hy - hx * 0.22) <= 1.0) col = WHT;
          if (Math.hypot(x - (CX + irisDx + 10.5), y - (CY + 9.2)) <= 4.3) col = WHT;
          if (Math.hypot(x - (CX + irisDx - 4.0), y - (CY + 14.5)) <= 1.8) col = IRIS[7];

          ppx(x, y, col);
        }
      }

      // Lush dark upper eyelid rim & subtle lower lash line
      for (let x = Math.ceil(CX - HW - 2); x <= Math.floor(CX + HW + 2); x++) {
        const u = (x - CX) / HW;
        const curve = 1 - u * u;
        const lift = u > 0 ? -u * 5.6 : u * -1.2;
        const yTop = CY - curve * topAmp + lift + blink * 12.5;
        const th = 4.5 + curve * 3.8;
        for (let dy = -th; dy <= 1.6; dy++) {
          const lv = dy < -th * 0.45 ? 0.72 : 0.12;
          ppx(x, yTop + dy, pick(LASH, lv, x, Math.round(yTop + dy), 0.22));
        }
        if (Math.abs(u) < 0.88) {
          const yBot = CY + curve * botAmp + lift * 0.4;
          ppx(x, yBot + 1, LASH[2]);
          ppx(x, yBot + 2, LASH[1]);
        }
      }
      // Curved expressive outer eyelashes
      if (blink < 0.45) {
        stroke(CX + 46, CY - 9, CX + 64, CY - 23, INK, 3.1);
        stroke(CX + 35, CY - 24, CX + 52, CY - 39, INK, 2.7);
        stroke(CX + 18, CY - 32, CX + 28, CY - 46, INK, 2.4);
      }
      // Soft lower smiling eye bag crease
      for (let x = CX - 32; x <= CX + 34; x++) {
        const u = (x - CX) / 34;
        if (Math.abs(u) > 0.86) continue;
        ppx(x, CY + 34.5 - u * u * 6.5, BROW[2]);
      }
      flush(INK);
    }

    // Joyful twinkling stars around the eye
    if (f >= 4 && f <= 14) star(27, 54, [1, 3, 5, 7, 6, 4, 3, 2, 1, 0, 0][f - 4], GOLD);
    if (f >= 28 && f <= 38) star(133, 38, [1, 3, 6, 8, 9, 7, 5, 3, 2, 1, 0][f - 28], WHT);
    if (f >= 33 && f <= 42) star(141, 111, [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][f - 33], GOLD);

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_smiling_eye_hi;
},
function(){
const body_red_heart_organ_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const part = new Uint32Array(N * N);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, amt = 0.4) => {
    const d = (b4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * amt;
    return r[clamp(Math.floor(v * r.length + d), 0, r.length - 1)];
  };

  const INK = hex("#2a0b19");
  const WHT = hex("#ffffff");
  const HEART = ["#47091b", "#6b0e25", "#941630", "#bd2037", "#df3042", "#f5494e", "#ff726e", "#ffa299", "#ffd1ca", "#fff0ed"].map(hex);
  const WAVE = ["#ff8fa0", "#ffc4cc", "#fff2f4"].map(hex);

  // Smooth C1-continuous classic heart SDF (no sharp vertical centerline crease!)
  const smin = (a, b, k) => {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
  };
  function heartSDF(nx, ny) {
    // Classic smooth rounded heart made of a tilted lobe pair fused smoothly with a lower teardrop
    const x = Math.abs(nx);
    const lX = nx < 0 ? nx + 0.42 : nx - 0.42;
    const lobeL = Math.hypot((nx + 0.43) / 0.56, (ny + 0.28) / 0.54) - 1.0;
    const lobeR = Math.hypot((nx - 0.43) / 0.56, (ny + 0.28) / 0.54) - 1.0;
    // Lower plump tapered wedge pointing gently downward
    const bot = Math.hypot((x * 1.12), (ny - 0.14) * 0.90) - 0.85;
    const point = (x * 0.82 + (ny - 0.86) * 0.62);
    void lX; void bot;
    // Smooth union of lobes and rounded triangular body using standard algebraic heart implicit
    const a = x;
    const b = -ny + 0.24;
    if (a + b > 1.0) {
      return Math.hypot(a - 0.25, b - 0.75) - 0.74;
    }
    const base = Math.min(lobeL, lobeR);
    // Use smooth polynomial blend between upper lobes and smooth rounded lower taper
    const dy = ny - 0.02;
    const widthAtY = dy <= 0 ? 0.99 : Math.max(0.06, Math.pow(Math.max(0, 1.0 - dy / 0.98), 0.72) * 0.95);
    const lower = (x - widthAtY) / 0.65;
    const capY = Math.max(dy - 0.96, 0) * 1.2;
    const dLow = Math.max(lower, capY);
    void point; void base;
    return smin(Math.min(lobeL, lobeR) * 0.62, dLow, 0.28);
  }

  // Exact fast SDF using classic IQ 2D heart distance (zero crease, silky smooth pillow normals!)
  function iqHeart(px, py) {
    const x = Math.abs(px);
    const y = -py + 0.56;
    if (y + x > 1.0) {
      return Math.hypot(x - 0.25, y - 0.75) - Math.SQRT2 * 0.25;
    }
    const d1 = Math.hypot(x, y - 1.0);
    const t = 0.5 * Math.max(x + y, 0.0);
    const d2 = Math.hypot(x - t, y - t);
    const sign = (x - y < 0) ? -1.0 : 1.0;
    return Math.min(d1, d2) * sign;
  }

  // Pre-compute canonical heart SDF distance + smooth normal field on a 128x128 grid once at init
  const G = 128;
  const df = new Float32Array(G * G);
  for (let j = 0; j < G; j++) {
    const py = (j / (G - 1) - 0.5) * 1.55;
    for (let i = 0; i < G; i++) {
      const px = (i / (G - 1) - 0.5) * 1.55;
      df[j * G + i] = iqHeart(px, py);
    }
  }
  void heartSDF;

  function pulseArc(side, cx, cy, rad, col, thick) {
    for (let a = -0.74; a <= 0.44; a += 0.03) {
      const ang = side > 0 ? a - 0.24 : Math.PI - a + 0.24;
      const mx = cx + Math.cos(ang) * rad;
      const my = cy + Math.sin(ang) * rad;
      for (let dy = -thick; dy <= thick; dy++) {
        for (let dx = -thick; dx <= thick; dx++) {
          const px = Math.round(mx + dx), py = Math.round(my + dy);
          if (px > 5 && py > 5 && px < N - 5 && py < N - 5 && dx * dx + dy * dy <= thick * thick + 0.2) {
            scene[py * N + px] = col;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    part.fill(0);

    let beat = 0, wPhase = -1;
    if (f >= 3 && f <= 11) {
      const t = (f - 3) / 8;
      beat = Math.sin(t * Math.PI);
      wPhase = t;
    } else if (f >= 13 && f <= 20) {
      const t = (f - 13) / 7;
      beat = Math.sin(t * Math.PI) * 0.68;
      wPhase = t;
    } else {
      beat = Math.sin((f / 48) * Math.PI * 2) * 0.07 + 0.07;
    }

    const cx = 82, cy = 83;
    const span = 104 + beat * 9.5;
    const invSpan = (G - 1) / span;
    const half = span * 0.5;
    const x0 = Math.max(12, Math.floor(cx - half - 2));
    const x1 = Math.min(N - 13, Math.ceil(cx + half + 2));
    const y0 = Math.max(12, Math.floor(cy - half - 2));
    const y1 = Math.min(N - 13, Math.ceil(cy + half + 2));

    for (let y = y0; y <= y1; y++) {
      const gy = (y - (cy - half)) * invSpan;
      const j = gy | 0;
      if (j < 1 || j >= G - 2) continue;
      for (let x = x0; x <= x1; x++) {
        const gx = (x - (cx - half)) * invSpan;
        const i = gx | 0;
        if (i < 1 || i >= G - 2) continue;
        const idx = j * G + i;
        const d = df[idx];
        if (d > 0) continue;

        const nx = (x - cx) / half;
        const ny = (y - cy) / half;
        // Soft dome depth + gentle lobe cushion (zero sharp centerline split!)
        const depth = Math.min(1, -d * 3.1);
        const nz = Math.sqrt(depth);
        const domeX = nx * 0.72;
        const domeY = ny * 0.78;
        const cleft = Math.exp(-nx * nx * 28) * Math.max(0, -ny - 0.15) * 0.25;

        let val = 0.44 + (-0.42 * domeX - 0.48 * domeY + 0.68 * nz) * 0.48 - cleft + beat * 0.08;
        // Soft warm subsurface rim bounce hugging lower-left curve
        if (d > -0.14 && d < -0.025 && nx < -0.18 && ny > 0.08 && ny < 0.68) val += 0.22;
        // Deep velvet core shadow right against lower-right edge
        if (d > -0.055 && (nx > 0.04 || ny > 0.28)) val -= 0.26;

        // Glossy curved pill specular highlight on upper-left lobe
        const hx = nx + 0.42, hy = ny + 0.34;
        const hr = Math.hypot((hx + hy * 0.55) / 0.24, (hy - hx * 0.55) / 0.11);
        if (hr <= 1.0) {
          part[y * N + x] = hr < 0.56 ? WHT : HEART[8];
          continue;
        }
        if (Math.hypot(nx + 0.18, ny + 0.16) <= 0.06) {
          part[y * N + x] = HEART[8];
          continue;
        }
        if (Math.hypot(nx - 0.35, ny + 0.36) <= 0.09) {
          part[y * N + x] = HEART[8];
          continue;
        }
        part[y * N + x] = pick(HEART, clamp(val, 0.03, 0.96), x, y, 0.42);
      }
    }

    for (let y = y0 - 2; y <= y1 + 2; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        const i = y * N + x;
        if (part[i]) scene[i] = part[i];
        else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) scene[i] = INK;
      }
    }
    for (let y = cy + 6; y <= y1 + 3; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!scene[i] && part[i - N]) scene[i] = INK;
      }
    }

    if (wPhase >= 0.08 && wPhase <= 0.94) {
      const r1 = 55 + wPhase * 11;
      pulseArc(-1, cx, cy - 4, r1, wPhase < 0.5 ? WAVE[2] : WAVE[0], wPhase < 0.5 ? 2 : 1);
      pulseArc(1, cx, cy - 4, r1, wPhase < 0.5 ? WAVE[2] : WAVE[0], wPhase < 0.5 ? 2 : 1);
    }

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_red_heart_organ_hi;
}
]);
