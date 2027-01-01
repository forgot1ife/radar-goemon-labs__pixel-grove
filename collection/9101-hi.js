window.pixelBatch("9101-hi",[
function(){
const food_tarako_pasta_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, t, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * (amt || 0.36);
    const i = clamp(Math.floor(t * (r.length - 1) + d), 0, r.length - 1);
    return r[i];
  }
  function put(buf, x, y, c, m) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    const i = y * N + x;
    buf[i] = c;
    if (m) mask[i] = m;
  }

  const plateR = ["#64739a", "#8697bd", "#abbbe0", "#cbd6f0", "#e4ebf8", "#f6f8fd", "#ffffff"].map(col);
  const cobaltR = ["#233768", "#355399", "#4f74c2", "#759ae0"].map(col);
  const pastaR = ["#8c3d4b", "#b35562", "#d6747e", "#eb939a", "#f5aeb2", "#fccad0", "#ffe3e6", "#fff4f5"].map(col);
  const roeDots = ["#a82a3b", "#d14153", "#f06875"].map(col);
  const noriR = ["#121418", "#222926", "#354037", "#4d594c"].map(col);
  const shisoR = ["#153d28", "#21613c", "#348752", "#4dab68", "#74c980", "#a6e3a4", "#d6f5cc"].map(col);

  const cx = 82, cy = 104;

  // Ceramic plate (outer rim, scalloped bevel, blue double-band, inner well)
  for (let y = 62; y <= 148; y++) {
    for (let x = 10; x <= 154; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx / 65, dy / 34);
      const belly = Math.hypot(dx / 62, (dy - 8) / 30);
      if (d <= 1.0) {
        let t = 0.72 - dx * 0.004 - dy * 0.008;
        const rimBand = d > 0.855 && d < 0.905;
        const rimLine = d > 0.79 && d < 0.818;
        const well = d < 0.73;
        if (well) {
          t = 0.38 - dx * 0.003 + dy * 0.005;
          if (d < 0.62) t -= 0.14;
          base[y * N + x] = rampPick(plateR, clamp(t, 0, 1), x, y, 0.32);
        } else if (rimBand || rimLine) {
          const lt = clamp(0.62 - dx * 0.006 - dy * 0.007 + (rimLine ? -0.1 : 0.08), 0, 1);
          base[y * N + x] = rampPick(cobaltR, lt, x, y, 0.28);
        } else {
          if (d > 0.945) t += dy < 0 ? 0.18 : -0.22;
          if (d > 0.73 && d <= 0.79) t += dy > 0 ? 0.12 : -0.06;
          t += (noise(x * 0.18, y * 0.18) - 0.5) * 0.06;
          base[y * N + x] = rampPick(plateR, clamp(t, 0, 1), x, y, 0.28);
        }
        mask[y * N + x] = 1;
      } else if (dy > 0 && belly <= 1.0) {
        // Under-rim ceramic bevel & foot
        const drop = clamp((belly - 0.78) / 0.22, 0, 1);
        let t = 0.42 - dx * 0.006 - drop * 0.32;
        if (dy > 28) t -= 0.12;
        base[y * N + x] = rampPick(plateR, clamp(t, 0, 1), x, y, 0.32);
        mask[y * N + x] = 1;
      }
    }
  }
  // Subtle lower ceramic foot pedestal
  for (let y = 132; y <= 145; y++) {
    const u = (y - 132) / 13;
    const hw = Math.round(44 - u * 8);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const n = (x - cx) / hw;
      if (Math.hypot(n, (y - 130) / 15) <= 1.03 && !mask[y * N + x]) {
        const t = 0.36 - n * 0.28 - u * 0.24;
        base[y * N + x] = rampPick(plateR, clamp(t, 0, 1), x, y, 0.3);
        mask[y * N + x] = 1;
      }
    }
  }

  // Soft cast shadow & creamy sauce pool beneath pasta mound
  for (let y = 78; y <= 127; y++) {
    for (let x = 28; x <= 136; x++) {
      const d = Math.hypot((x - 82) / 50, (y - 102) / 23);
      if (d <= 1.0) {
        const pNoise = noise(x * 0.22, y * 0.22);
        if (d < 0.88 + pNoise * 0.12) {
          let t = 0.32 + (1 - d) * 0.26 - (x - 82) * 0.003 - (y - 102) * 0.008;
          if (hash(x * 3, y * 3) > 0.90) base[y * N + x] = roeDots[1];
          else base[y * N + x] = rampPick(pastaR, clamp(t, 0, 1), x, y, 0.35);
          mask[y * N + x] = 2;
        }
      }
    }
  }

  // Draw a 3D cylindrical sauce-coated pasta ribbon
  const glazePts = [];
  function drawStrand(pts, width, depthBias) {
    const samples = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const steps = 10;
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        samples.push([
          0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    samples.push(pts[pts.length - 1]);
    const r = width;
    for (let s = 0; s < samples.length; s++) {
      const [px, py] = samples[s];
      const nxP = samples[Math.min(samples.length - 1, s + 1)];
      const pvP = samples[Math.max(0, s - 1)];
      let tx = nxP[0] - pvP[0], ty = nxP[1] - pvP[1];
      const tl = Math.hypot(tx, ty) || 1;
      tx /= tl; ty /= tl;
      const sx = -ty, sy = tx;
      // Dark crevice outline beneath ribbon
      for (let oy = -Math.ceil(r + 1); oy <= Math.ceil(r + 1); oy++) {
        for (let ox = -Math.ceil(r + 1); ox <= Math.ceil(r + 1); ox++) {
          const dd = Math.hypot(ox, oy);
          const ix = Math.round(px + ox), iy = Math.round(py + oy);
          if (dd <= r + 1.1 && dd > r - 0.1) {
            if (oy >= -0.2 && ix > 8 && ix < N - 8 && iy > 8 && iy < N - 8) {
              const ii = iy * N + ix;
              if (mask[ii] >= 2) base[ii] = pastaR[0];
            }
          }
        }
      }
      // Shaded ribbon body
      for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) {
        for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
          const dd = Math.hypot(ox, oy);
          if (dd > r) continue;
          const ix = Math.round(px + ox), iy = Math.round(py + oy);
          if (ix < 8 || iy < 8 || ix >= N - 8 || iy >= N - 8) continue;
          const across = (ox * sx + oy * sy) / r;
          const nz = Math.sqrt(Math.max(0, 1 - (dd / r) * (dd / r) * 0.85));
          const nnx = ox / r * 0.55 + sx * across * 0.45;
          const nny = oy / r * 0.55 + sy * across * 0.45;
          let l = 0.42 + depthBias + (-0.38 * nnx - 0.58 * nny + 0.52 * nz) * 0.52;
          l += (noise(ix * 0.35, iy * 0.35) - 0.5) * 0.08;
          // Tarako roe micro-specks
          const roeH = hash(ix * 5 + 17, iy * 7 + 31);
          const ii = iy * N + ix;
          if (roeH > 0.91 && l > 0.22 && l < 0.88) {
            base[ii] = roeH > 0.965 ? roeDots[0] : roeH > 0.94 ? roeDots[1] : roeDots[2];
          } else {
            if (l > 0.86 && s % 11 === 0 && dd < r * 0.55) {
              glazePts.push([ix, iy]);
            }
            base[ii] = rampPick(pastaR, clamp(l, 0, 1), ix, iy, 0.28);
          }
          mask[ii] = 2;
        }
      }
    }
  }

  // Coiled layers back-to-front / bottom-to-top for authentic twirled height
  const strands = [
    [[34, 108], [46, 118], [72, 121], [102, 118], [124, 107]],
    [[32, 100], [50, 110], [82, 115], [116, 109], [130, 99]],
    [[42, 92], [58, 102], [86, 108], [112, 101], [126, 91]],
    [[38, 104], [58, 96], [78, 104], [100, 112], [118, 103]],
    [[48, 86], [70, 96], [96, 101], [118, 92], [124, 83]],
    [[40, 95], [56, 86], [78, 92], [96, 102], [116, 97]],
    [[52, 82], [68, 76], [88, 82], [108, 88], [122, 85]],
    [[46, 99], [66, 113], [88, 112], [104, 102], [116, 90]],
    [[54, 78], [72, 86], [92, 92], [110, 84], [114, 75]],
    [[60, 74], [78, 81], [98, 79], [110, 73]],
    [[50, 89], [66, 99], [86, 94], [100, 83], [92, 71]],
    [[62, 69], [76, 76], [96, 74], [105, 67]],
    [[58, 82], [74, 68], [92, 70], [104, 79], [96, 88]],
    [[68, 65], [82, 72], [96, 67], [88, 60]],
    [[74, 102], [88, 108], [106, 104], [118, 94]],
    [[38, 98], [48, 88], [64, 92], [72, 106]]
  ];
  strands.forEach((pts, idx) => {
    const db = -0.10 + (idx / strands.length) * 0.24;
    drawStrand(pts, 4.1 - (idx > 11 ? 0.45 : 0), db);
  });

  // Extra scattered creamy sauce pool & roe clusters on top ridges
  for (let i = 0; i < 65; i++) {
    const ang = hash(i, 7) * Math.PI * 2;
    const rad = Math.sqrt(hash(i, 19)) * 34;
    const rx = Math.round(82 + Math.cos(ang) * rad * 1.15);
    const ry = Math.round(92 + Math.sin(ang) * rad * 0.58);
    if (mask[ry * N + rx] === 2) {
      base[ry * N + rx] = roeDots[i % 3];
      if (i % 3 === 0 && mask[ry * N + rx + 1] === 2) base[ry * N + rx + 1] = roeDots[1];
    }
  }

  // Glossy crisp kizami nori shreds fanned on the pasta peak
  function drawNoriStrip(pts, w) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = 18;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const px = x0 + (x1 - x0) * t;
        const py = y0 + (y1 - y0) * t;
        for (let oy = -w; oy <= w; oy++) {
          for (let ox = -w; ox <= w; ox++) {
            if (Math.hypot(ox, oy) > w + 0.2) continue;
            const ix = Math.round(px + ox), iy = Math.round(py + oy);
            if (ix < 8 || iy < 8 || ix >= N - 8 || iy >= N - 8) continue;
            const hi = (ox + oy < 0) ? 0.72 : (ox + oy === 0) ? 0.42 : 0.14;
            base[iy * N + ix] = rampPick(noriR, clamp(hi + (hash(ix, iy) - 0.5) * 0.2, 0, 1), ix, iy, 0.2);
            mask[iy * N + ix] = 3;
          }
        }
      }
    }
  }
  const noriStrips = [
    [[56, 76], [68, 71], [80, 70]],
    [[64, 67], [75, 73], [88, 74]],
    [[86, 64], [95, 70], [108, 72]],
    [[58, 85], [70, 81], [83, 83]],
    [[81, 77], [94, 81], [108, 79]],
    [[69, 87], [83, 85], [96, 89]],
    [[75, 62], [86, 66], [98, 63]],
    [[52, 81], [62, 77], [73, 80]],
    [[94, 76], [105, 80], [115, 76]]
  ];
  noriStrips.forEach((s) => drawNoriStrip(s, 0.95));

  // Precompute selective colored outline around plate & pasta base
  const outlinedBase = new Uint32Array(N * N);
  const outPlate = col("#313a59");
  const outPlateHi = col("#5e709e");
  const outFood = col("#4f1c2b");
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (mask[i]) {
        outlinedBase[i] = base[i];
        continue;
      }
      const n = mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N];
      if (n) {
        if (n >= 2) outlinedBase[i] = outFood;
        else outlinedBase[i] = (y < 92) ? outPlateHi : outPlate;
      }
    }
  }
  // 1px extra crisp bottom shadow outline under plate belly
  for (let y = 104; y < N - 2; y++) {
    for (let x = 16; x < N - 16; x++) {
      const i = y * N + x;
      if (!outlinedBase[i] && mask[i - N] && !mask[i + N]) outlinedBase[i] = outPlate;
    }
  }

  // Pre-build veined serrated Shiso (perilla) leaf sprite tilted organically
  const lw = 58, lh = 56;
  const leafBuf = new Uint32Array(lw * lh);
  const leafMask = new Uint8Array(lw * lh);
  const leafOut = col("#0f2b1c");
  const leafOutL = col("#286942");
  for (let ly = 0; ly < lh; ly++) {
    for (let lx = 0; lx < lw; lx++) {
      // Gentle natural right tilt
      const rx = (lx - 27) * 0.95 + (ly - 44) * 0.28;
      const ry = (44 - ly) * 0.95 + (lx - 27) * 0.28;
      const u = rx / 19;
      const v = ry / 36; // 0 base -> 1 tip
      if (v < -0.22 || v > 1.06) continue;
      // Stem
      if (v < 0.08 && Math.abs(rx - Math.sin(v * 7) * 1.6) <= 1.35) {
        leafBuf[ly * lw + lx] = shisoR[v < -0.05 ? 1 : 2];
        leafMask[ly * lw + lx] = 1;
        continue;
      }
      if (v < 0 || v > 1) continue;
      // Soft heart-shaped serrated perilla silhouette (fuller belly, curved tip)
      const env = Math.sin(Math.pow(v, 0.56) * Math.PI) * (1.02 - 0.14 * v);
      const serration = 0.095 * Math.sin(v * Math.PI * 9.5) * Math.sin(v * Math.PI);
      const bendX = u - 0.16 * Math.sin(v * Math.PI);
      const aw = Math.abs(bendX);
      const maxW = Math.max(0, env + serration);
      if (aw <= maxW) {
        const edgeRatio = aw / (maxW || 1);
        const veinMain = Math.abs(bendX) < (0.055 * (1 - v * 0.5));
        const latPhase = (v * 5.6 - Math.abs(bendX) * 1.9);
        const veinLat = Math.abs(latPhase - Math.round(latPhase)) < 0.075 && aw > 0.08 && v > 0.12 && v < 0.88;
        let t = 0.58 - bendX * 0.34 + v * 0.14 - edgeRatio * edgeRatio * 0.26;
        t += (noise(lx * 0.4, ly * 0.4) - 0.5) * 0.12;
        if (veinMain) t = 0.84 - v * 0.1;
        else if (veinLat) t += 0.22;
        if (bendX < 0 && edgeRatio < 0.82 && !veinLat) t += 0.08;
        leafBuf[ly * lw + lx] = rampPick(shisoR, clamp(t, 0, 1), lx, ly, 0.26);
        leafMask[ly * lw + lx] = 1;
      }
    }
  }
  const leafSprite = new Uint32Array(lw * lh);
  for (let ly = 1; ly < lh - 1; ly++) {
    for (let lx = 1; lx < lw - 1; lx++) {
      const i = ly * lw + lx;
      if (leafMask[i]) { leafSprite[i] = leafBuf[i]; continue; }
      if (leafMask[i - 1] || leafMask[i + 1] || leafMask[i - lw] || leafMask[i + lw]) {
        leafSprite[i] = ly < 28 ? leafOutL : leafOut;
      }
    }
  }

  // Secondary smaller back shiso leaf tint
  const leafSmall = new Uint32Array(32 * 32);
  const lsM = new Uint8Array(32 * 32);
  for (let ly = 1; ly < 31; ly++) {
    for (let lx = 1; lx < 31; lx++) {
      const u = (lx - 16) / 11;
      const v = (27 - ly) / 22;
      if (v < 0 || v > 1) continue;
      const env = Math.sin(Math.pow(v, 0.72) * Math.PI) * (0.9 - 0.12 * v);
      const serr = 0.09 * Math.sin(v * Math.PI * 7.5);
      if (Math.abs(u) <= Math.max(0, env + serr)) {
        const vm = Math.abs(u) < 0.07;
        const t = vm ? 0.66 : clamp(0.40 - u * 0.25 + v * 0.16, 0, 1);
        leafSmall[ly * 32 + lx] = rampPick(shisoR, t, lx, ly, 0.25);
        lsM[ly * 32 + lx] = 1;
      }
    }
  }

  // Opaque steam layer helper (crisp pixel ribbons with pale lavender-slate rim)
  const stBuf = new Uint8Array(N * N);
  const stBody = col("#f8fbff");
  const stShade = col("#d9e1f5");
  const stEdge = col("#8e99bd");
  function stampPuff(cx0, cy0, rad) {
    const r2 = rad * rad;
    const x0 = Math.max(10, Math.floor(cx0 - rad));
    const x1 = Math.min(N - 11, Math.ceil(cx0 + rad));
    const y0 = Math.max(10, Math.floor(cy0 - rad));
    const y1 = Math.min(N - 11, Math.ceil(cy0 + rad));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if ((x - cx0) * (x - cx0) + (y - cy0) * (y - cy0) <= r2) stBuf[y * N + x] = 1;
      }
    }
  }
  function drawSteam(bx, by, h, f, phase) {
    for (let k = 0; k <= h; k += 0.9) {
      const cyc = ((k * 0.72 - f * 0.75 + phase * 11) % 36 + 36) % 36;
      if (cyc > 26) continue;
      const sx = bx + Math.sin(k * 0.22 - f * Math.PI / 24 + phase) * 3.8;
      const r = (1.1 + 1.9 * Math.sin(clamp(cyc / 26, 0, 1) * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      stampPuff(sx, by - k, r);
    }
  }

  function drawSparkle(x, y, size, cCore, cArm) {
    if (size <= 0) return;
    put(out, x, y, cCore);
    for (let i = 1; i <= size; i++) {
      const c = i === size ? cArm : cCore;
      put(out, x - i, y, c); put(out, x + i, y, c);
      put(out, x, y - i, c); put(out, x, y + i, c);
    }
  }
  const spW = col("#ffffff"), spP = col("#ffd4dc");

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(outlinedBase);

    // Subtle secondary leaf tucked behind right side of peak
    const s2 = Math.round(Math.sin(f * Math.PI / 24 + 1.2) * 1.4);
    for (let ly = 1; ly < 31; ly++) {
      const sway = Math.round(((31 - ly) / 30) * s2);
      const oy = 47 + ly;
      for (let lx = 1; lx < 31; lx++) {
        const i = ly * 32 + lx;
        if (lsM[i]) out[oy * N + (78 + lx + sway)] = leafSmall[i];
        else if (lsM[i - 1] || lsM[i + 1] || lsM[i - 32] || lsM[i + 32]) {
          out[oy * N + (78 + lx + sway)] = leafOut;
        }
      }
    }

    // Swaying front veined shiso leaf crowning the pasta
    const tilt = Math.sin(f * Math.PI / 24) * 2.4;
    for (let ly = 0; ly < lh; ly++) {
      const flex = (lh - ly) / lh;
      const sx = Math.round(tilt * flex * flex);
      const oy = 27 + ly;
      if (oy < 8 || oy >= N - 8) continue;
      for (let lx = 0; lx < lw; lx++) {
        const c = leafSprite[ly * lw + lx];
        if (c) out[oy * N + (56 + lx + sx)] = c;
      }
    }

    // Animated glossy creamy sauce sheen traveling subtly across pasta coils
    const sweep = 42 + ((f * 2.1) % 86);
    for (let i = 0; i < glazePts.length; i++) {
      const [gx, gy] = glazePts[i];
      if (Math.abs(gx - sweep) < 13) {
        out[gy * N + gx] = spW;
        if (Math.abs(gx - sweep) < 6) put(out, gx + 1, gy, pastaR[7]);
      }
    }

    // Appetizing tiny glints on wet sauce peak
    const p1 = Math.sin((f / 48) * Math.PI * 2);
    if (p1 > 0.65) drawSparkle(68, 92, p1 > 0.88 ? 2 : 1, spW, spP);
    const p2 = Math.sin(((f + 22) / 48) * Math.PI * 2);
    if (p2 > 0.68) drawSparkle(103, 98, p2 > 0.90 ? 2 : 1, spW, spP);

    // Rising delicate opaque steam wisps
    stBuf.fill(0);
    drawSteam(50, 74, 38, f, 0);
    drawSteam(82, 34, 18, f, 1.8);
    drawSteam(114, 74, 40, f, 3.3);
    for (let y = 10; y < 80; y++) {
      for (let x = 28; x < 136; x++) {
        const i = y * N + x;
        if (stBuf[i]) out[i] = (stBuf[i + 1] && stBuf[i + N]) ? stBody : stShade;
        else if (!out[i] && (stBuf[i - 1] || stBuf[i + 1] || stBuf[i - N] || stBuf[i + N])) out[i] = stEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_tarako_pasta_hi;
},
function(){
const food_genovese_pasta_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, t, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * (amt || 0.34);
    const i = clamp(Math.floor(t * (r.length - 1) + d), 0, r.length - 1);
    return r[i];
  }
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    buf[y * N + x] = c;
  }

  const plateR = ["#7c695c", "#a38c76", "#c7b093", "#e0ccb0", "#efe2cb", "#f8f0e2", "#fffaf2"].map(col);
  const goldRim = ["#7a5b2c", "#a88240", "#d4b064", "#f0d490"].map(col);
  const pestoR = ["#162e14", "#244d1d", "#376e24", "#4f912f", "#6eb53c", "#98d455", "#c4eb7c"].map(col);
  const tomR = ["#5e0d1a", "#8f1624", "#c4232d", "#e63c3e", "#ff6659", "#ff9e8f", "#ffd8d1"].map(col);
  const mozR = ["#8c8ea8", "#b3b7cc", "#d7dae8", "#eceef5", "#f7f8fc", "#ffffff"].map(col);
  const basilR = ["#12381f", "#1e592d", "#32803e", "#4da852", "#75cc6c", "#a7e892", "#daf7c6"].map(col);

  const cx = 82, cy = 104;

  // Scalloped warm rustic ivory-cream ceramic plate
  for (let y = 60; y <= 148; y++) {
    for (let x = 10; x <= 154; x++) {
      const dx = x - cx, dy = y - cy;
      const ang = Math.atan2(dy, dx);
      const scallop = 1 + 0.032 * Math.cos(ang * 14);
      const d = Math.hypot(dx / 65, dy / 35) / scallop;
      const belly = Math.hypot(dx / 62, (dy - 8) / 30) / (1 + 0.018 * Math.cos(ang * 14));
      if (d <= 1.0) {
        let t = 0.72 - dx * 0.004 - dy * 0.007;
        const n = noise(x * 0.16, y * 0.16);
        if (d < 0.72) {
          t = 0.36 - dx * 0.003 + dy * 0.004;
          base[y * N + x] = rampPick(plateR, clamp(t, 0, 1), x, y, 0.3);
        } else if (d > 0.80 && d < 0.855) {
          base[y * N + x] = rampPick(goldRim, clamp(0.62 - dx * 0.006 - dy * 0.006, 0, 1), x, y, 0.25);
        } else {
          if (d > 0.94) t += dy < 0 ? 0.16 : -0.22;
          if (d > 0.72 && d <= 0.80) t += dy > 0 ? 0.11 : -0.05;
          t += (n - 0.5) * 0.08;
          // Tiny stoneware speckles
          if (hash(x * 3, y * 7) > 0.975) t -= 0.26;
          base[y * N + x] = rampPick(plateR, clamp(t, 0, 1), x, y, 0.3);
        }
        mask[y * N + x] = 1;
      } else if (dy > 0 && belly <= 1.0) {
        const drop = clamp((belly - 0.76) / 0.24, 0, 1);
        const t = 0.40 - dx * 0.006 - drop * 0.34;
        base[y * N + x] = rampPick(plateR, clamp(t, 0, 1), x, y, 0.3);
        mask[y * N + x] = 1;
      }
    }
  }

  // Deep basil oil base pool
  for (let y = 78; y <= 125; y++) {
    for (let x = 30; x <= 134; x++) {
      const d = Math.hypot((x - 82) / 50, (y - 102) / 22);
      if (d <= 0.94 + noise(x * 0.25, y * 0.25) * 0.1) {
        const t = clamp(0.26 + (1 - d) * 0.22 - (x - 82) * 0.002 - (y - 102) * 0.005, 0, 1);
        base[y * N + x] = rampPick(pestoR, t, x, y, 0.34);
        mask[y * N + x] = 2;
      }
    }
  }

  // 3D basil-coated pasta coils with crushed herb flecks & parmesan snow
  const oilGlints = [];
  function drawStrand(pts, width, bias) {
    const samples = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let s = 0; s < 16; s++) {
        const t = s / 16, t2 = t * t, t3 = t2 * t;
        samples.push([
          0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    samples.push(pts[pts.length - 1]);
    const r = width;
    for (let s = 0; s < samples.length; s++) {
      const [px, py] = samples[s];
      const pN = samples[Math.min(samples.length - 1, s + 1)];
      const pP = samples[Math.max(0, s - 1)];
      let tx = pN[0] - pP[0], ty = pN[1] - pP[1];
      const tl = Math.hypot(tx, ty) || 1;
      tx /= tl; ty /= tl;
      const sx = -ty, sy = tx;
      for (let oy = -Math.ceil(r + 1); oy <= Math.ceil(r + 1); oy++) {
        for (let ox = -Math.ceil(r + 1); ox <= Math.ceil(r + 1); ox++) {
          const dd = Math.hypot(ox, oy);
          const ix = Math.round(px + ox), iy = Math.round(py + oy);
          if (dd <= r + 1.0 && dd > r - 0.15 && oy >= 0 && ix > 8 && ix < N - 8 && iy > 8 && iy < N - 8) {
            if (mask[iy * N + ix] >= 2) base[iy * N + ix] = pestoR[0];
          }
        }
      }
      for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) {
        for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
          const dd = Math.hypot(ox, oy);
          if (dd > r) continue;
          const ix = Math.round(px + ox), iy = Math.round(py + oy);
          if (ix < 8 || iy < 8 || ix >= N - 8 || iy >= N - 8) continue;
          const across = (ox * sx + oy * sy) / r;
          const nz = Math.sqrt(Math.max(0, 1 - (dd / r) * (dd / r) * 0.85));
          const nnx = ox / r * 0.52 + sx * across * 0.48;
          const nny = oy / r * 0.52 + sy * across * 0.48;
          let l = 0.40 + bias + (-0.36 * nnx - 0.58 * nny + 0.54 * nz) * 0.52;
          l += (noise(ix * 0.35, iy * 0.35) - 0.5) * 0.12;
          const h = hash(ix * 7 + 13, iy * 5 + 29);
          const ii = iy * N + ix;
          if (h > 0.945) base[ii] = col("#e8e0c2"); // pine nut / parmesan speck
          else if (h < 0.085) base[ii] = pestoR[0]; // dark crushed basil fleck
          else base[ii] = rampPick(pestoR, clamp(l, 0, 1), ix, iy, 0.30);
          if (l > 0.84 && s % 14 === 0 && dd < r * 0.5) oilGlints.push([ix, iy]);
          mask[ii] = 2;
        }
      }
    }
  }

  const strands = [
    [[34, 108], [50, 118], [76, 120], [108, 117], [126, 105]],
    [[34, 99], [52, 109], [86, 113], [118, 107], [130, 96]],
    [[40, 90], [60, 101], [90, 106], [116, 98], [126, 88]],
    [[44, 105], [64, 95], [84, 102], [102, 111], [120, 101]],
    [[48, 84], [72, 95], [98, 99], [118, 89], [122, 81]],
    [[42, 93], [60, 84], [80, 90], [98, 99], [118, 93]],
    [[52, 79], [70, 74], [90, 80], [108, 87], [120, 82]],
    [[48, 99], [70, 110], [90, 109], [106, 98], [114, 87]],
    [[56, 76], [74, 84], [94, 88], [110, 80], [112, 72]],
    [[60, 71], [78, 79], [96, 77], [108, 70]],
    [[54, 88], [70, 96], [88, 90], [102, 80], [94, 68]],
    [[64, 68], [80, 74], [98, 70], [92, 62]],
    [[60, 80], [74, 66], [90, 68], [100, 77]]
  ];
  strands.forEach((pts, i) => drawStrand(pts, 4.0 - (i > 9 ? 0.35 : 0), -0.08 + i * 0.018));

  // Creamy white mozzarella bocconcini pearls
  function drawMozzarella(mx, my, rx, ry) {
    for (let y = Math.floor(my - ry - 1); y <= Math.ceil(my + ry + 1); y++) {
      for (let x = Math.floor(mx - rx - 1); x <= Math.ceil(mx + rx + 1); x++) {
        const u = (x - mx) / rx, v = (y - my) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1.25 && d2 > 1.0 && mask[y * N + x] >= 2 && v > -0.2) base[y * N + x] = pestoR[0];
        if (d2 <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - d2));
          let t = 0.24 + 0.78 * clamp(-0.48 * u - 0.54 * v + 0.68 * z, 0, 1);
          t += (noise(x * 0.55, y * 0.55) - 0.5) * 0.07;
          base[y * N + x] = rampPick(mozR, clamp(t, 0, 1), x, y, 0.26);
          mask[y * N + x] = 3;
        }
      }
    }
    put(base, mx - rx * 0.35, my - ry * 0.38, col("#ffffff"));
    put(base, mx - rx * 0.35 + 1, my - ry * 0.38, col("#ffffff"));
  }
  drawMozzarella(61, 88, 7.6, 6.4);
  drawMozzarella(104, 86, 7.2, 6.0);
  drawMozzarella(84, 108, 7.8, 6.4);
  drawMozzarella(73, 73, 6.2, 5.4);

  // Glossy cherry tomatoes nestled among basil coils
  const tomGlints = [];
  function drawTomato(tx, ty, rx, ry) {
    for (let y = Math.floor(ty - ry - 1); y <= Math.ceil(ty + ry + 1); y++) {
      for (let x = Math.floor(tx - rx - 1); x <= Math.ceil(tx + rx + 1); x++) {
        const u = (x - tx) / rx, v = (y - ty) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1.28 && d2 > 1.0 && mask[y * N + x] >= 2) base[y * N + x] = tomR[0];
        if (d2 <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - d2));
          let t = 0.20 + 0.80 * clamp(-0.45 * u - 0.58 * v + 0.68 * z, 0, 1);
          // Warm bounced light at lower right rim
          if (u > 0.25 && v > 0.2 && d2 > 0.55) t += 0.12;
          base[y * N + x] = rampPick(tomR, clamp(t, 0, 1), x, y, 0.26);
          mask[y * N + x] = 4;
        }
      }
    }
    const hx = Math.round(tx - rx * 0.34), hy = Math.round(ty - ry * 0.36);
    put(base, hx, hy, col("#ffffff"));
    put(base, hx + 1, hy, col("#fff2f0"));
    put(base, hx, hy + 1, col("#ffd8d1"));
    put(base, hx + 2, hy + 1, col("#fff8f7"));
    tomGlints.push([hx, hy]);
  }
  drawTomato(49, 98, 7.6, 6.8);
  drawTomato(113, 99, 7.6, 6.7);
  drawTomato(81, 88, 7.0, 6.4);
  drawTomato(98, 71, 6.2, 5.5);

  // Subtle grated parmesan specks
  for (let i = 0; i < 42; i++) {
    const a = hash(i, 11) * Math.PI * 2;
    const r = Math.sqrt(hash(i, 23)) * 38;
    const px = Math.round(82 + Math.cos(a) * r * 1.1);
    const py = Math.round(93 + Math.sin(a) * r * 0.56);
    if (mask[py * N + px] === 2) base[py * N + px] = col("#f7f0d2");
  }

  // Selective colored outlines for base
  const outlinedBase = new Uint32Array(N * N);
  const outPlate = col("#4f3e32");
  const outPlateHi = col("#8f7862");
  const outHerb = col("#102916");
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (mask[i]) { outlinedBase[i] = base[i]; continue; }
      const n = mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N];
      if (n) outlinedBase[i] = n >= 2 ? outHerb : (y < 92 ? outPlateHi : outPlate);
    }
  }
  for (let y = 104; y < N - 2; y++) {
    for (let x = 16; x < N - 16; x++) {
      const i = y * N + x;
      if (!outlinedBase[i] && mask[i - N] && !mask[i + N]) outlinedBase[i] = outPlate;
    }
  }

  // Pre-build cupped arched fresh basil leaf sprites (rotated outward naturally!)
  function makeBasilLeaf(w, h, len, wid, curveDir, rotRad) {
    const buf = new Uint32Array(w * h);
    const m = new Uint8Array(w * h);
    const outC = col("#0d2b16");
    const ca = Math.cos(rotRad || 0), sa = Math.sin(rotRad || 0);
    const ox0 = w * 0.5, oy0 = h - 6;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const lx = (x - ox0) * ca - (y - oy0) * sa;
        const ly = (x - ox0) * sa + (y - oy0) * ca;
        const dx = lx / wid;
        const dy = -ly / len;
        if (dy < 0 || dy > 1.02) continue;
        const bx = dx - curveDir * 0.16 * dy * dy;
        const env = Math.sin(Math.pow(dy, 0.56) * Math.PI) * (1.06 - 0.10 * dy);
        if (Math.abs(bx) <= env) {
          const mid = Math.abs(bx) < 0.085;
          const arch = Math.cos((bx / (env || 1)) * Math.PI * 0.5);
          const vein = Math.abs((dy * 4.2 - Math.abs(bx) * 1.8) - Math.round(dy * 4.2 - Math.abs(bx) * 1.8)) < 0.08;
          let t = 0.28 + 0.44 * arch + 0.20 * dy - (curveDir > 0 ? 0.06 * bx : -0.06 * bx);
          if (mid) t += 0.16;
          else if (vein) t -= 0.14;
          buf[y * w + x] = rampPick(basilR, clamp(t, 0, 1), x, y, 0.25);
          m[y * w + x] = 1;
        }
      }
    }
    const spr = new Uint32Array(w * h);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (m[i]) { spr[i] = buf[i]; continue; }
        if (m[i - 1] || m[i + 1] || m[i - w] || m[i + w]) spr[i] = outC;
      }
    }
    return { w, h, spr };
  }
  const leafLeft = makeBasilLeaf(40, 38, 25, 11.5, -0.5, -0.78);
  const leafRight = makeBasilLeaf(40, 38, 25, 11.5, 0.5, 0.78);
  const leafTop = makeBasilLeaf(38, 42, 30, 13.5, 0.25, 0.08);

  function blitLeaf(leaf, px, py, swayAmt) {
    for (let y = 0; y < leaf.h; y++) {
      const flex = (leaf.h - y) / leaf.h;
      const sx = Math.round(swayAmt * flex * flex);
      const oy = py + y;
      if (oy < 6 || oy >= N - 6) continue;
      for (let x = 0; x < leaf.w; x++) {
        const c = leaf.spr[y * leaf.w + x];
        if (c) out[oy * N + (px + x + sx)] = c;
      }
    }
  }

  // Opaque steam layer
  const stBuf = new Uint8Array(N * N);
  const stBody = col("#f8fcf8"), stShade = col("#d7e8d8"), stEdge = col("#7f9e85");
  function stampPuff(cx0, cy0, rad) {
    const r2 = rad * rad;
    for (let y = Math.max(10, Math.floor(cy0 - rad)); y <= Math.min(N - 11, Math.ceil(cy0 + rad)); y++) {
      for (let x = Math.max(10, Math.floor(cx0 - rad)); x <= Math.min(N - 11, Math.ceil(cx0 + rad)); x++) {
        if ((x - cx0) * (x - cx0) + (y - cy0) * (y - cy0) <= r2) stBuf[y * N + x] = 1;
      }
    }
  }
  function drawSteam(bx, by, h, f, phase) {
    for (let k = 0; k <= h; k += 0.9) {
      const cyc = ((k * 0.72 - f * 0.75 + phase * 11) % 36 + 36) % 36;
      if (cyc > 26) continue;
      const sx = bx + Math.sin(k * 0.23 - f * Math.PI / 24 + phase) * 3.6;
      const r = (1.05 + 1.85 * Math.sin(clamp(cyc / 26, 0, 1) * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      stampPuff(sx, by - k, r);
    }
  }

  const spW = col("#ffffff"), spG = col("#d6ffd1");

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(outlinedBase);

    const s1 = Math.sin(f * Math.PI / 24) * 2.1;
    const s2 = Math.sin(f * Math.PI / 24 + 1.8) * 1.8;
    const s3 = Math.sin(f * Math.PI / 24 + 3.1) * 2.0;
    blitLeaf(leafLeft, 43, 47, s2 - 1);
    blitLeaf(leafRight, 81, 47, s3 + 1);
    blitLeaf(leafTop, 63, 35, s1);

    // Subtle olive-oil sheen across pasta & cherry tomatoes
    const sweep = 36 + ((f * 2.0) % 92);
    for (let i = 0; i < oilGlints.length; i++) {
      const [gx, gy] = oilGlints[i];
      if (Math.abs(gx - sweep) < 12) out[gy * N + gx] = spG;
    }
    const tp = Math.sin(f * Math.PI / 24);
    if (tp > 0.55) {
      const [tx, ty] = tomGlints[0];
      put(out, tx - 1, ty, spW); put(out, tx + 1, ty, spW);
      put(out, tx, ty - 1, spW); put(out, tx, ty + 1, spW);
    }
    if (tp < -0.55) {
      const [tx, ty] = tomGlints[1];
      put(out, tx - 1, ty, spW); put(out, tx + 1, ty, spW);
      put(out, tx, ty - 1, spW); put(out, tx, ty + 1, spW);
    }

    stBuf.fill(0);
    drawSteam(47, 72, 36, f, 0.4);
    drawSteam(82, 36, 17, f, 2.0);
    drawSteam(116, 72, 36, f, 3.8);
    for (let y = 10; y < 78; y++) {
      for (let x = 28; x < 136; x++) {
        const i = y * N + x;
        if (stBuf[i]) out[i] = (stBuf[i + 1] && stBuf[i + N]) ? stBody : stShade;
        else if (!out[i] && (stBuf[i - 1] || stBuf[i + 1] || stBuf[i - N] || stBuf[i + N])) out[i] = stEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_genovese_pasta_hi;
},
function(){
const food_cream_stew_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, t, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * (amt || 0.34);
    return r[clamp(Math.floor(t * (r.length - 1) + d), 0, r.length - 1)];
  }
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    buf[y * N + x] = c;
  }

  const bowlR = ["#607094", "#8192b5", "#a7b7d6", "#cad6eb", "#e3eaf5", "#f4f7fc", "#ffffff"].map(col);
  const cobaltR = ["#203463", "#325296", "#4d75c4", "#7da0e3"].map(col);
  const stewR = ["#b59e7c", "#d1bc99", "#e6d6b8", "#f2e7d0", "#faf3e3", "#fdfaf2", "#ffffff"].map(col);
  const chickR = ["#8c6244", "#b5855f", "#d6aa81", "#ebc8a4", "#f7e0c6"].map(col);
  const carrotR = ["#9e3010", "#cc4918", "#e86820", "#fa8832", "#ffad59", "#ffd18c"].map(col);
  const potR = ["#917042", "#b59158", "#d4b477", "#ebd199", "#f7e7bf"].map(col);
  const brocR = ["#13361c", "#1e5927", "#308233", "#4dab43", "#78cc58", "#aee880"].map(col);

  const cx = 82, rimY = 89;

  // Deep flaring white porcelain bowl exterior & foot
  for (let y = 89; y <= 146; y++) {
    const v = (y - 89) / 57; // 0 rim -> 1 foot
    let hw;
    if (v < 0.78) {
      const k = v / 0.78;
      hw = 62 * Math.sqrt(Math.max(0, 1 - k * k * 0.58));
    } else {
      const k = (v - 0.78) / 0.22;
      hw = 40.2 - k * 6;
    }
    const maxCurve = Math.sqrt(Math.max(0, 1 - Math.pow((y - 89) / 58, 2)));
    hw = Math.min(62, v < 0.76 ? 62 * (0.42 + 0.58 * maxCurve) : 34.5 + (1 - v) * 24);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (v > 0.78 && y > 134 + (1 - u * u) * 7) continue;
      if (v <= 0.78 && y > 130 + (1 - u * u) * 10) continue;
      const nz = Math.sqrt(Math.max(0, 1 - u * u * 0.85));
      let t = 0.22 + 0.68 * clamp(-0.55 * u - 0.22 * v + 0.65 * nz, 0, 1);
      // Warm rim reflection bounce
      if (u > 0.5 && u < 0.86 && v < 0.55) t += 0.14;
      // Foot bevel shadow
      if (v > 0.82) t -= 0.22;
      // Specular porcelain arc on left belly
      if (u > -0.68 && u < -0.46 && v > 0.18 && v < 0.66) t += 0.28;
      // Painted cobalt decorative rim band on outer curved lip
      const bandTop = 98 + (1 - u * u) * 14;
      const bandBot = bandTop + 5;
      const stripe2 = bandBot + 3;
      if (y >= bandTop && y <= bandBot) {
        const dotP = (Math.atan2(0.5, u) * 12);
        const isDot = Math.abs(dotP - Math.round(dotP)) < 0.26 && Math.abs(y - (bandTop + bandBot) * 0.5) < 2.0;
        base[y * N + x] = isDot ? col("#dce8fa") : rampPick(cobaltR, clamp(0.28 + 0.65 * nz - u * 0.25, 0, 1), x, y, 0.26);
      } else if (Math.abs(y - stripe2) < 1.1) {
        base[y * N + x] = rampPick(cobaltR, clamp(0.32 + 0.55 * nz - u * 0.25, 0, 1), x, y, 0.22);
      } else {
        base[y * N + x] = rampPick(bowlR, clamp(t, 0, 1), x, y, 0.28);
      }
      mask[y * N + x] = 1;
    }
  }

  // Upper flared porcelain rim lip (ellipse top)
  for (let y = 60; y <= 120; y++) {
    for (let x = 18; x <= 146; x++) {
      const dx = x - cx, dy = y - rimY;
      const d = Math.hypot(dx / 62, dy / 28);
      if (d <= 1.0 && d >= 0.84) {
        const inner = d < 0.89;
        let t = 0.78 - dx * 0.004 - dy * 0.008;
        if (inner) t -= 0.16;
        if (d > 0.94 && dy < 0) t += 0.16;
        base[y * N + x] = rampPick(bowlR, clamp(t, 0, 1), x, y, 0.24);
        mask[y * N + x] = 1;
      } else if (d < 0.84) {
        // Creamy porcelain inner wall just above stew line
        const stD = Math.hypot(dx / 52, (dy - 4) / 22);
        if (stD > 1.0) {
          let t = 0.48 - dx * 0.005 + dy * 0.008;
          if (d > 0.74 && d < 0.80) {
            base[y * N + x] = rampPick(cobaltR, clamp(0.55 - dx * 0.004, 0, 1), x, y, 0.22);
          } else {
            base[y * N + x] = rampPick(bowlR, clamp(t, 0, 1), x, y, 0.26);
          }
          mask[y * N + x] = 1;
        }
      }
    }
  }

  // Creamy white stew surface with velvety swirl & golden oil droplets
  const stewPts = [];
  for (let y = 69; y <= 116; y++) {
    for (let x = 28; x <= 136; x++) {
      const dx = x - cx, dy = y - (rimY + 4);
      const d = Math.hypot(dx / 52, dy / 22);
      if (d <= 1.0) {
        const n = noise(x * 0.13, y * 0.13);
        const swirl = Math.sin(d * 8.0 + n * 4.2) * 0.06;
        let t = 0.62 - d * 0.24 - dx * 0.003 - dy * 0.006 + swirl;
        if (d > 0.86) t -= 0.14 * ((d - 0.86) / 0.14);
        base[y * N + x] = rampPick(stewR, clamp(t, 0, 1), x, y, 0.26);
        mask[y * N + x] = 2;
        if (d < 0.78 && (x + y) % 13 === 0 && hash(x, y) > 0.90) stewPts.push([x, y]);
      }
    }
  }
  // Tiny subtle golden herb oil drops on stew
  for (let i = 0; i < 18; i++) {
    const a = hash(i, 5) * Math.PI * 2;
    const r = Math.sqrt(hash(i, 17)) * 42;
    const ox = Math.round(cx + Math.cos(a) * r);
    const oy = Math.round(rimY + 4 + Math.sin(a) * r * 0.42);
    if (mask[oy * N + ox] === 2) {
      base[oy * N + ox] = col("#e8cf82");
      if (i % 3 === 0 && mask[oy * N + ox + 1] === 2) base[oy * N + ox + 1] = col("#f5e4aa");
    }
  }

  // Helper to stamp creamy stew meniscus collar around chunky ingredients
  function drawMeniscus(ix, iy, rx, ry) {
    for (let y = Math.floor(iy - ry - 2); y <= Math.ceil(iy + ry + 3); y++) {
      for (let x = Math.floor(ix - rx - 3); x <= Math.ceil(ix + rx + 3); x++) {
        const d = Math.hypot((x - ix) / (rx + 1.5), (y - iy - 1.5) / (ry + 1.0));
        if (d > 0.92 && d <= 1.24 && mask[y * N + x] === 2) {
          base[y * N + x] = d < 1.05 ? stewR[0] : stewR[2];
        }
      }
    }
  }

  // Chunky potato
  function drawPotato(px, py, rx, ry, rot) {
    drawMeniscus(px, py, rx, ry);
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let y = Math.floor(py - ry - 2); y <= Math.ceil(py + ry + 2); y++) {
      for (let x = Math.floor(px - rx - 2); x <= Math.ceil(px + rx + 2); x++) {
        const u = ((x - px) * ca + (y - py) * sa) / rx;
        const v = ((y - py) * ca - (x - px) * sa) / ry;
        const d = Math.pow(Math.abs(u), 2.5) + Math.pow(Math.abs(v), 2.5);
        if (d <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - d));
          let t = 0.25 + 0.72 * clamp(-0.48 * u - 0.52 * v + 0.65 * z, 0, 1);
          t += (noise(x * 0.4, y * 0.4) - 0.5) * 0.08;
          base[y * N + x] = rampPick(potR, clamp(t, 0, 1), x, y, 0.28);
          mask[y * N + x] = 3;
        }
      }
    }
  }

  // Chunky tender chicken piece with seared golden skin specks
  function drawChicken(chx, chy, rx, ry, rot) {
    drawMeniscus(chx, chy, rx, ry);
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let y = Math.floor(chy - ry - 2); y <= Math.ceil(chy + ry + 2); y++) {
      for (let x = Math.floor(chx - rx - 2); x <= Math.ceil(chx + rx + 2); x++) {
        const u = ((x - chx) * ca + (y - chy) * sa) / rx;
        const v = ((y - chy) * ca - (x - chx) * sa) / ry;
        const wob = 1 + 0.1 * noise(x * 0.35, y * 0.35);
        const d2 = (u * u + v * v) / wob;
        if (d2 <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - d2));
          let t = 0.24 + 0.76 * clamp(-0.44 * u - 0.55 * v + 0.68 * z, 0, 1);
          if (hash(x * 3, y * 5) > 0.90) t -= 0.18;
          base[y * N + x] = rampPick(chickR, clamp(t, 0, 1), x, y, 0.32);
          mask[y * N + x] = 3;
        }
      }
    }
  }

  // Chamfered vibrant orange carrot chunk
  function drawCarrot(kx, ky, rx, ry, rot) {
    drawMeniscus(kx, ky, rx, ry);
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let y = Math.floor(ky - ry - 2); y <= Math.ceil(ky + ry + 2); y++) {
      for (let x = Math.floor(kx - rx - 2); x <= Math.ceil(kx + rx + 2); x++) {
        const u = ((x - kx) * ca + (y - ky) * sa) / rx;
        const v = ((y - ky) * ca - (x - kx) * sa) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - d2));
          let t = 0.26 + 0.72 * clamp(-0.42 * u - 0.56 * v + 0.70 * z, 0, 1);
          if (Math.hypot(u, v) < 0.38) t += 0.10; // lighter inner ring
          base[y * N + x] = rampPick(carrotR, clamp(t, 0, 1), x, y, 0.28);
          mask[y * N + x] = 3;
        }
      }
    }
    put(base, kx - rx * 0.3, ky - ry * 0.32, col("#ffe6b8"));
  }

  // Fluffy stippled broccoli floret
  function drawBroccoli(bx, by, rad) {
    drawMeniscus(bx, by + 2, rad * 1.15, rad * 0.7);
    const puffs = [[-rad * 0.45, 0, rad * 0.56], [rad * 0.45, 0.5, rad * 0.55], [0, -rad * 0.32, rad * 0.62], [-rad * 0.15, rad * 0.22, rad * 0.52], [rad * 0.22, -rad * 0.18, rad * 0.48]];
    for (let y = Math.floor(by - rad - 3); y <= Math.ceil(by + rad + 3); y++) {
      for (let x = Math.floor(bx - rad - 4); x <= Math.ceil(bx + rad + 4); x++) {
        let best = -1, bestT = 0;
        for (const [ox, oy, rr] of puffs) {
          const u = (x - (bx + ox)) / rr, v = (y - (by + oy)) / rr;
          const d2 = u * u + v * v;
          if (d2 <= 1.0) {
            const z = Math.sqrt(Math.max(0, 1 - d2));
            const sc = z + (oy < 0 ? 0.15 : 0);
            if (sc > best) {
              best = sc;
              bestT = 0.18 + 0.78 * clamp(-0.42 * u - 0.58 * v + 0.68 * z, 0, 1);
            }
          }
        }
        if (best >= 0) {
          const bud = (hash(x * 7, y * 11) - 0.5) * 0.28 + (noise(x * 0.85, y * 0.85) - 0.5) * 0.22;
          base[y * N + x] = rampPick(brocR, clamp(bestT + bud, 0, 1), x, y, 0.24);
          mask[y * N + x] = 4;
        }
      }
    }
  }

  // Place appetizing colorful stew chunks
  drawChicken(55, 86, 12.2, 8.6, -0.35);
  drawPotato(86, 79, 11.2, 8.0, 0.25);
  drawCarrot(108, 88, 9.0, 7.6, -0.2);
  drawCarrot(62, 99, 8.5, 7.2, 0.35);
  drawChicken(102, 98, 11.4, 8.0, 0.28);
  drawPotato(47, 94, 8.2, 6.6, -0.5);
  drawBroccoli(78, 92, 12.2);
  drawBroccoli(90, 96, 9.2);
  drawBroccoli(70, 81, 8.8);

  // Subtle green parsley flecks floating on cream
  for (let i = 0; i < 16; i++) {
    const a = hash(i, 31) * Math.PI * 2;
    const r = 20 + hash(i, 41) * 26;
    const px = Math.round(cx + Math.cos(a) * r);
    const py = Math.round(rimY + 4 + Math.sin(a) * r * 0.4);
    if (mask[py * N + px] === 2) {
      base[py * N + px] = brocR[2];
      if (i % 2 === 0 && mask[py * N + px + 1] === 2) base[py * N + px + 1] = brocR[3];
    }
  }

  // Selective colored outline around bowl
  const outlinedBase = new Uint32Array(N * N);
  const outBowl = col("#2d395c");
  const outBowlHi = col("#6377a6");
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (mask[i]) { outlinedBase[i] = base[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        outlinedBase[i] = y < 84 ? outBowlHi : outBowl;
      }
    }
  }
  for (let y = 112; y < N - 2; y++) {
    for (let x = 22; x < N - 22; x++) {
      const i = y * N + x;
      if (!outlinedBase[i] && mask[i - N] && !mask[i + N]) outlinedBase[i] = outBowl;
    }
  }

  // Opaque steam layer
  const stBuf = new Uint8Array(N * N);
  const stBody = col("#f8fbff"), stShade = col("#d8e2f5"), stEdge = col("#8e99bd");
  function stampPuff(cx0, cy0, rad) {
    const r2 = rad * rad;
    for (let y = Math.max(10, Math.floor(cy0 - rad)); y <= Math.min(N - 11, Math.ceil(cy0 + rad)); y++) {
      for (let x = Math.max(10, Math.floor(cx0 - rad)); x <= Math.min(N - 11, Math.ceil(cx0 + rad)); x++) {
        if ((x - cx0) * (x - cx0) + (y - cy0) * (y - cy0) <= r2) stBuf[y * N + x] = 1;
      }
    }
  }
  function drawSteam(bx, by, h, f, phase) {
    for (let k = 0; k <= h; k += 0.9) {
      const cyc = ((k * 0.72 - f * 0.75 + phase * 11) % 36 + 36) % 36;
      if (cyc > 26) continue;
      const sx = bx + Math.sin(k * 0.22 - f * Math.PI / 24 + phase) * 3.8;
      const r = (1.1 + 2.0 * Math.sin(clamp(cyc / 26, 0, 1) * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      stampPuff(sx, by - k, r);
    }
  }

  // Simmering bubble helper
  function drawBubble(bx, by, ph) {
    if (ph < 0 || ph > 1) return;
    const rad = Math.round(1 + ph * 3.0);
    if (ph < 0.72) {
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= rad + 0.2 && d >= rad - 0.8) put(out, bx + dx, by + dy, stewR[0]);
          else if (d < rad - 0.8) put(out, bx + dx, by + dy, stewR[6]);
        }
      }
      put(out, bx - Math.floor(rad * 0.3), by - Math.floor(rad * 0.3), col("#ffffff"));
    } else {
      for (let a = 0; a < 8; a++) {
        const px = Math.round(bx + Math.cos(a * Math.PI / 4) * (rad + 1));
        const py = Math.round(by + Math.sin(a * Math.PI / 4) * (rad + 1) * 0.55);
        put(out, px, py, stewR[1]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(outlinedBase);

    // Gentle simmering bubbles & creamy ripple shimmer
    const b1 = ((f + 4) % 48) / 22;
    drawBubble(42, 86, b1);
    const b2 = ((f + 22) % 48) / 20;
    drawBubble(117, 92, b2);
    const b3 = ((f + 35) % 48) / 18;
    drawBubble(73, 107, b3);
    const shimmer = 0.5 + 0.5 * Math.sin(f * Math.PI / 24);
    for (let i = 0; i < stewPts.length; i++) {
      if ((i + Math.floor(shimmer * 4)) % 4 === 0) {
        put(out, stewPts[i][0], stewPts[i][1], col("#ffffff"));
      }
    }

    stBuf.fill(0);
    drawSteam(56, 68, 42, f, 0.2);
    drawSteam(82, 65, 48, f, 1.9);
    drawSteam(108, 69, 41, f, 3.6);
    for (let y = 10; y < 74; y++) {
      for (let x = 34; x < 130; x++) {
        const i = y * N + x;
        if (stBuf[i]) out[i] = (stBuf[i + 1] && stBuf[i + N]) ? stBody : stShade;
        else if (!out[i] && (stBuf[i - 1] || stBuf[i + 1] || stBuf[i - N] || stBuf[i + N])) out[i] = stEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_cream_stew_hi;
},
function(){
const food_pot_au_feu_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, t, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * (amt || 0.34);
    return r[clamp(Math.floor(t * (r.length - 1) + d), 0, r.length - 1)];
  }
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    buf[y * N + x] = c;
  }

  const ironR = ["#16131c", "#25202e", "#373045", "#4d455e", "#6a627d", "#8d86a3", "#b8b3cc"].map(col);
  const brothR = ["#5e340c", "#8c5214", "#ba771c", "#de9f2e", "#f2c44e", "#fce082", "#fff4c2"].map(col);
  const sausR = ["#4a160c", "#782614", "#a63a1e", "#cf552d", "#e87846", "#f5a573", "#ffd4b0"].map(col);
  const cabR = ["#325920", "#51822d", "#7aad3f", "#a8cf5d", "#cfe88c", "#ecf5c1"].map(col);
  const carrotR = ["#912d0f", "#bf4215", "#e3621c", "#fa852e", "#ffad54", "#ffd58f"].map(col);
  const potR = ["#876838", "#ad8b4c", "#cfaf6b", "#ebd191", "#f7e8bd"].map(col);

  const cx = 82, rimY = 86;

  // Stout cast-iron side loop handles (drawn first behind body)
  for (const side of [-1, 1]) {
    const hx = cx + side * 56;
    const hy = 98;
    for (let y = hy - 9; y <= hy + 12; y++) {
      for (let x = hx - 14; x <= hx + 14; x++) {
        const u = (x - hx) / 13, v = (y - hy) / 8.5;
        const d = Math.hypot(u, v);
        if (d <= 1.0 && d >= 0.44) {
          const z = Math.sqrt(Math.max(0, 1 - Math.pow((d - 0.72) / 0.28, 2)));
          let t = 0.16 + 0.56 * clamp(-0.35 * u - 0.65 * v + 0.55 * z, 0, 1);
          if (side < 0) t += 0.12;
          t += (noise(x * 0.5, y * 0.5) - 0.5) * 0.12;
          base[y * N + x] = rampPick(ironR, clamp(t, 0, 1), x, y, 0.30);
          mask[y * N + x] = 1;
        }
      }
    }
  }

  // Heavy rounded cast-iron pot body with hammered texture
  for (let y = 86; y <= 145; y++) {
    const v = (y - 86) / 59; // 0 rim -> 1 base
    const bulge = 53 + Math.sin(clamp(v, 0, 0.85) * Math.PI) * 3.5 - (v > 0.72 ? (v - 0.72) * 38 : 0);
    for (let x = Math.round(cx - bulge); x <= Math.round(cx + bulge); x++) {
      const u = (x - cx) / bulge;
      if (v > 0.78 && y > 137 + (1 - u * u) * 7) continue;
      if (v <= 0.78 && y > 131 + (1 - u * u) * 10) continue;
      const nz = Math.sqrt(Math.max(0, 1 - u * u * 0.88));
      let t = 0.10 + 0.56 * clamp(-0.52 * u - 0.18 * v + 0.68 * nz, 0, 1);
      // Warm cast-iron matte rim highlight & broad brushed sheen left
      if (u > -0.72 && u < -0.45 && v > 0.14 && v < 0.72) t += 0.24;
      if (u > 0.58 && u < 0.84 && v > 0.18 && v < 0.68) t += 0.12;
      // Molded subtle horizontal collar ridge near top
      const collarY = 98 + (1 - u * u) * 12;
      if (Math.abs(y - collarY) < 1.3) t += 0.22;
      if (Math.abs(y - (collarY + 2.2)) < 1.2) t -= 0.14;
      // Hammered matte micro-grain
      t += (noise(x * 0.45, y * 0.45) - 0.5) * 0.14;
      if (v > 0.82) t -= 0.16;
      base[y * N + x] = rampPick(ironR, clamp(t, 0, 1), x, y, 0.30);
      mask[y * N + x] = 1;
    }
  }

  // Thick matte cast-iron top lip
  for (let y = 60; y <= 114; y++) {
    for (let x = 24; x <= 140; x++) {
      const dx = x - cx, dy = y - rimY;
      const d = Math.hypot(dx / 53, dy / 23);
      if (d <= 1.0 && d >= 0.82) {
        const outer = d > 0.90;
        let t = outer ? 0.58 : 0.32;
        t += -dx * 0.005 - dy * 0.012 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.10;
        if (d > 0.92 && dy > 0 && Math.abs(dx) < 38) t += 0.12;
        base[y * N + x] = rampPick(ironR, clamp(t, 0, 1), x, y, 0.28);
        mask[y * N + x] = 1;
      } else if (d < 0.82) {
        const bD = Math.hypot(dx / 45, (dy - 4) / 18);
        if (bD > 1.0) {
          let t = 0.20 - dx * 0.003 + dy * 0.004;
          base[y * N + x] = rampPick(ironR, clamp(t, 0, 1), x, y, 0.25);
          mask[y * N + x] = 1;
        }
      }
    }
  }

  // Clear golden consommé broth surface with soft amber glow
  const brothOil = [];
  for (let y = 70; y <= 109; y++) {
    for (let x = 35; x <= 129; x++) {
      const dx = x - cx, dy = y - (rimY + 4);
      const d = Math.hypot(dx / 45, dy / 18.5);
      if (d <= 1.0) {
        const n = noise(x * 0.16, y * 0.16);
        let t = 0.62 - d * 0.30 - dx * 0.002 - dy * 0.006 + (n - 0.5) * 0.12;
        if (d > 0.86) t -= 0.18;
        base[y * N + x] = rampPick(brothR, clamp(t, 0, 1), x, y, 0.26);
        mask[y * N + x] = 2;
        if (d < 0.82 && hash(x * 5, y * 3) > 0.985) brothOil.push([x, y]);
      }
    }
  }

  // Braised layered cabbage wedge on left side
  for (let y = 70; y <= 98; y++) {
    for (let x = 41; x <= 74; x++) {
      const u = (x - 56) / 15, v = (y - 84) / 12;
      const d = Math.hypot(u, v) / (1 + 0.14 * Math.sin(Math.atan2(v, u) * 5));
      if (d <= 1.0) {
        const rib = Math.sin((u * 4.2 + v * 2.5) + noise(x * 0.2, y * 0.2) * 1.4);
        const z = Math.sqrt(Math.max(0, 1 - d * d));
        let t = 0.34 + 0.44 * z - 0.18 * u - 0.16 * v + rib * 0.15;
        if (Math.abs(u + 0.1) < 0.14 && v > -0.2) t += 0.24; // tender white cabbage core rib
        base[y * N + x] = rampPick(cabR, clamp(t, 0, 1), x, y, 0.28);
        mask[y * N + x] = 3;
      }
    }
  }

  // Chunks of carrot & golden boiled potato
  function drawVeg(vx, vy, rx, ry, rot, ramp) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let y = Math.floor(vy - ry - 1); y <= Math.ceil(vy + ry + 1); y++) {
      for (let x = Math.floor(vx - rx - 1); x <= Math.ceil(vx + rx + 1); x++) {
        const u = ((x - vx) * ca + (y - vy) * sa) / rx;
        const v = ((y - vy) * ca - (x - vx) * sa) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - d2));
          let t = 0.24 + 0.72 * clamp(-0.42 * u - 0.56 * v + 0.68 * z, 0, 1);
          base[y * N + x] = rampPick(ramp, clamp(t, 0, 1), x, y, 0.28);
          mask[y * N + x] = 3;
        }
      }
    }
    put(base, vx - rx * 0.3, vy - ry * 0.3, ramp[ramp.length - 1]);
  }
  drawVeg(107, 89, 8.5, 7.0, 0.25, carrotR);
  drawVeg(58, 96, 8.2, 6.2, -0.35, carrotR);
  drawVeg(71, 77, 8.5, 6.6, 0.12, potR);
  drawVeg(95, 97, 8.8, 6.6, -0.22, potR);

  // Two plump curved grilled sausages with diagonal sizzle score marks
  function drawSausage(pts, r) {
    const samples = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let s = 0; s < 18; s++) {
        const t = s / 18, t2 = t * t, t3 = t2 * t;
        samples.push([
          0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    samples.push(pts[pts.length - 1]);
    for (let s = 0; s < samples.length; s++) {
      const [px, py] = samples[s];
      for (let oy = -Math.ceil(r + 1); oy <= Math.ceil(r + 1); oy++) {
        for (let ox = -Math.ceil(r + 1); ox <= Math.ceil(r + 1); ox++) {
          const dd = Math.hypot(ox, oy);
          const ix = Math.round(px + ox), iy = Math.round(py + oy);
          if (dd <= r + 1.0 && dd > r - 0.1 && oy >= 0 && mask[iy * N + ix] >= 2) base[iy * N + ix] = sausR[0];
        }
      }
      for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) {
        for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
          const dd = Math.hypot(ox, oy);
          if (dd > r) continue;
          const ix = Math.round(px + ox), iy = Math.round(py + oy);
          const z = Math.sqrt(Math.max(0, 1 - (dd / r) * (dd / r)));
          let l = 0.24 + 0.72 * clamp(-0.32 * (ox / r) - 0.58 * (oy / r) + 0.72 * z, 0, 1);
          // Diagonal grilled score marks across sausage skin
          if ((s === 14 || s === 26 || s === 38) && oy < 2) l = 0.12;
          else if ((s === 15 || s === 27 || s === 39) && oy < 1) l += 0.18;
          // Crisp glossy highlight line
          if (oy < -r * 0.28 && oy > -r * 0.58 && s > 6 && s < samples.length - 6) l += 0.2;
          base[iy * N + ix] = rampPick(sausR, clamp(l, 0, 1), ix, iy, 0.25);
          mask[iy * N + ix] = 4;
        }
      }
    }
  }
  drawSausage([[66, 86], [81, 80], [97, 79], [108, 84]], 6.2);
  drawSausage([[73, 93], [88, 88], [103, 89]], 5.6);

  // Scattered black pepper specks & herb flecks in broth
  for (let i = 0; i < 12; i++) {
    const a = hash(i, 9) * Math.PI * 2;
    const r = 18 + hash(i, 21) * 20;
    const px = Math.round(cx + Math.cos(a) * r);
    const py = Math.round(rimY + 4 + Math.sin(a) * r * 0.36);
    if (mask[py * N + px] === 2) base[py * N + px] = i % 3 === 0 ? col("#325920") : col("#2b1c12");
  }

  // Selective colored outline around iron pot
  const outlinedBase = new Uint32Array(N * N);
  const outIron = col("#0f0c14");
  const outIronHi = col("#4a4259");
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (mask[i]) { outlinedBase[i] = base[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        outlinedBase[i] = y < 80 ? outIronHi : outIron;
      }
    }
  }
  for (let y = 118; y < N - 2; y++) {
    for (let x = 22; x < N - 22; x++) {
      const i = y * N + x;
      if (!outlinedBase[i] && mask[i - N] && !mask[i + N]) outlinedBase[i] = outIron;
    }
  }

  // Warm steam wisps
  const stBuf = new Uint8Array(N * N);
  const stBody = col("#fffdf7"), stShade = col("#e8dec8"), stEdge = col("#9e9280");
  function stampPuff(cx0, cy0, rad) {
    const r2 = rad * rad;
    for (let y = Math.max(10, Math.floor(cy0 - rad)); y <= Math.min(N - 11, Math.ceil(cy0 + rad)); y++) {
      for (let x = Math.max(10, Math.floor(cx0 - rad)); x <= Math.min(N - 11, Math.ceil(cx0 + rad)); x++) {
        if ((x - cx0) * (x - cx0) + (y - cy0) * (y - cy0) <= r2) stBuf[y * N + x] = 1;
      }
    }
  }
  function drawSteam(bx, by, h, f, phase) {
    for (let k = 0; k <= h; k += 0.9) {
      const cyc = ((k * 0.72 - f * 0.75 + phase * 11) % 36 + 36) % 36;
      if (cyc > 26) continue;
      const sx = bx + Math.sin(k * 0.22 - f * Math.PI / 24 + phase) * 3.8;
      const r = (1.1 + 2.0 * Math.sin(clamp(cyc / 26, 0, 1) * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      stampPuff(sx, by - k, r);
    }
  }

  function drawRing(rx, ry, ph) {
    if (ph < 0 || ph > 1) return;
    const radX = 2 + ph * 6;
    const radY = 1 + ph * 2.5;
    for (let a = 0; a < 14; a++) {
      const px = Math.round(rx + Math.cos(a * Math.PI * 2 / 14) * radX);
      const py = Math.round(ry + Math.sin(a * Math.PI * 2 / 14) * radY);
      if (mask[py * N + px] === 2) out[py * N + px] = ph < 0.5 ? brothR[6] : brothR[5];
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(outlinedBase);

    // Floating golden broth oil droplets shimmering & gentle simmer rings
    drawRing(46, 86, ((f + 2) % 48) / 26);
    drawRing(116, 94, ((f + 24) % 48) / 24);
    for (let i = 0; i < brothOil.length; i++) {
      const [ox, oy] = brothOil[i];
      if (((f + i * 7) % 24) < 8) {
        put(out, ox, oy, col("#fff8d6"));
        put(out, ox + 1, oy, brothR[5]);
      } else {
        put(out, ox, oy, brothR[4]);
      }
    }
    // Gloss glint on top sausage
    const sp = Math.sin(f * Math.PI / 24);
    if (sp > 0.6) {
      put(out, 86, 77, col("#fff4eb")); put(out, 87, 77, col("#fff4eb"));
      put(out, 85, 77, sausR[6]);
    }

    stBuf.fill(0);
    drawSteam(58, 66, 44, f, 0.0);
    drawSteam(82, 64, 48, f, 1.8);
    drawSteam(106, 67, 42, f, 3.4);
    for (let y = 10; y < 74; y++) {
      for (let x = 34; x < 130; x++) {
        const i = y * N + x;
        if (stBuf[i]) out[i] = (stBuf[i + 1] && stBuf[i + N]) ? stBody : stShade;
        else if (!out[i] && (stBuf[i - 1] || stBuf[i + 1] || stBuf[i - N] || stBuf[i + N])) out[i] = stEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_pot_au_feu_hi;
},
function(){
const food_menchi_katsu_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, t, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * (amt || 0.34);
    return r[clamp(Math.floor(t * (r.length - 1) + d), 0, r.length - 1)];
  }
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    buf[y * N + x] = c;
  }

  const plateR = ["#4f5e59", "#6e827a", "#93aba1", "#b7ccc3", "#d4e3dc", "#e8f2ed", "#f7fbf9"].map(col);
  const cabR = ["#1f4a21", "#357530", "#55a140", "#82c95b", "#b2e37d", "#dff5b0", "#f4fbe0"].map(col);
  const pankoR = ["#592408", "#853c0c", "#b35b12", "#d97d1c", "#f0a12b", "#ffcb54", "#ffe896", "#fff6cc"].map(col);
  const meatR = ["#2e120d", "#4d1f15", "#703020", "#964631", "#bd6348", "#db8668", "#f0b49c"].map(col);
  const onionR = ["#d9c6a3", "#f0e3c7", "#fff7e8"].map(col);
  const juiceR = ["#8c410d", "#c76e14", "#f0a426", "#ffd866", "#fff5cc"].map(col);

  const cx = 82, cy = 109;

  // Soft celadon-sage ceramic plate
  for (let y = 70; y <= 148; y++) {
    for (let x = 12; x <= 152; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx / 66, dy / 31);
      const belly = Math.hypot(dx / 63, (dy - 7) / 28);
      if (d <= 1.0) {
        let t = 0.72 - dx * 0.004 - dy * 0.008;
        if (d < 0.74) {
          t = 0.42 - dx * 0.003 + dy * 0.004;
          if (d < 0.62) t -= 0.14;
        } else {
          if (d > 0.93) t += dy < 0 ? 0.18 : -0.22;
          if (d > 0.74 && d < 0.80) t += dy > 0 ? 0.12 : -0.06;
        }
        t += (noise(x * 0.18, y * 0.18) - 0.5) * 0.07;
        base[y * N + x] = rampPick(plateR, clamp(t, 0, 1), x, y, 0.28);
        mask[y * N + x] = 1;
      } else if (dy > 0 && belly <= 1.0) {
        const drop = clamp((belly - 0.78) / 0.22, 0, 1);
        base[y * N + x] = rampPick(plateR, clamp(0.42 - dx * 0.005 - drop * 0.34, 0, 1), x, y, 0.28);
        mask[y * N + x] = 1;
      }
    }
  }

  // Contact shadow under cabbage & cutlets
  for (let y = 96; y <= 129; y++) {
    for (let x = 22; x <= 136; x++) {
      const s1 = Math.hypot((x - 48) / 24, (y - 110) / 13) < 1;
      const s2 = Math.hypot((x - 106) / 24, (y - 108) / 13) < 1;
      const s3 = Math.hypot((x - 79) / 26, (y - 116) / 11) < 1;
      if ((s1 || s2 || s3) && mask[y * N + x] === 1) {
        base[y * N + x] = plateR[0];
      }
    }
  }

  // Crisp finely shredded cabbage pile on left
  for (let i = 0; i < 62; i++) {
    const t0 = hash(i, 3);
    const sx = 24 + t0 * 28;
    const sy = 76 + hash(i, 9) * 32;
    const len = 10 + hash(i, 17) * 14;
    const ang = -1.1 + hash(i, 23) * 1.4;
    const bend = (hash(i, 31) - 0.5) * 6;
    for (let s = 0; s <= 18; s++) {
      const u = s / 18;
      const px = Math.round(sx + Math.cos(ang) * len * u + Math.sin(u * Math.PI) * bend);
      const py = Math.round(sy + Math.sin(ang) * len * u);
      if (px < 12 || py < 66 || px >= N - 12 || py >= N - 12) continue;
      const isEdge = u < 0.08 || u > 0.92;
      const shadeT = clamp((i / 62) * 0.65 + (1 - u) * 0.25 - (sy - 80) * 0.008, 0, 1);
      base[py * N + px] = isEdge ? cabR[0] : rampPick(cabR, shadeT, px, py, 0.26);
      base[(py + 1) * N + px] = cabR[clamp(Math.floor(shadeT * 4), 0, 4)];
      mask[py * N + px] = 2;
      mask[(py + 1) * N + px] = 2;
    }
  }

  // Helper: flaky golden-brown procedural panko crumb surface
  function pankoShade(x, y, baseLight) {
    const c1 = noise(x * 0.65, y * 0.65);
    const c2 = noise(x * 1.35 + 4, y * 1.35 - 3);
    const h = hash(x, y);
    const flake = (c1 - 0.5) * 0.34 + (c2 - 0.5) * 0.28 + (h > 0.88 ? 0.22 : h < 0.14 ? -0.22 : 0);
    return rampPick(pankoR, clamp(baseLight + flake, 0, 1), x, y, 0.24);
  }

  // Back whole golden plump menchi katsu cutlet
  const bkx = 107, bky = 89;
  for (let y = 58; y <= 118; y++) {
    for (let x = 78; x <= 138; x++) {
      const u = (x - bkx) / 25, v = (y - bky) / 22;
      const crag = 1 + 0.095 * (noise(x * 0.52, y * 0.52) - 0.4) + 0.045 * (noise(x * 1.2, y * 1.2) - 0.5);
      const d2 = (u * u + v * v) / (crag * crag);
      if (d2 <= 1.0) {
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const light = 0.22 + 0.72 * clamp(-0.42 * u - 0.56 * v + 0.70 * z, 0, 1);
        base[y * N + x] = pankoShade(x, y, light);
        mask[y * N + x] = 3;
      }
    }
  }

  // Front halved menchi katsu cutlet (thick crunchy crust ring + juicy cross-section)
  const fkx = 77, fky = 96;
  const crustEdge = [];
  for (let y = 66; y <= 128; y++) {
    for (let x = 44; x <= 110; x++) {
      const u = (x - fkx) / 25.5, v = (y - fky) / 22.5;
      const crag = 1 + 0.09 * (noise(x * 0.55 + 7, y * 0.55 - 4) - 0.4) + 0.04 * (noise(x * 1.3, y * 1.3) - 0.5);
      const dOuter = Math.hypot(u, v) / crag;
      // Slightly domed back shell visible above the cut face
      const backU = (x - (fkx - 3)) / 25.5, backV = (y - (fky - 6)) / 22.5;
      const dBack = Math.hypot(backU, backV) / crag;

      if (dBack <= 1.0 && dOuter > 0.92 && y < fky + 2) {
        const z = Math.sqrt(Math.max(0, 1 - dBack * dBack));
        const light = 0.30 + 0.65 * clamp(-0.4 * backU - 0.6 * backV + 0.68 * z, 0, 1);
        base[y * N + x] = pankoShade(x, y, light);
        mask[y * N + x] = 4;
        continue;
      }
      if (dOuter <= 1.0) {
        if (dOuter > 0.76) {
          // Crunchy thick panko breading ring surrounding the juicy meat cut
          const light = clamp(0.46 - u * 0.28 - v * 0.34, 0, 1);
          base[y * N + x] = pankoShade(x, y, light);
          mask[y * N + x] = 4;
          if (dOuter > 0.80 && dOuter < 0.92 && v < -0.2 && hash(x, y) > 0.94) crustEdge.push([x, y]);
        } else {
          // Rich juicy minced meat interior with fat/onion speckles!
          const m1 = noise(x * 0.55, y * 0.55);
          const m2 = hash(x * 5 + 3, y * 7 + 11);
          let t = 0.46 - u * 0.16 - v * 0.20 + (m1 - 0.5) * 0.42;
          if (dOuter > 0.68) t -= 0.26; // seared dark meat rim
          if (m2 > 0.935) {
            base[y * N + x] = onionR[m2 > 0.975 ? 2 : m2 > 0.955 ? 1 : 0]; // juicy minced onion speck
          } else if (m2 < 0.14) {
            base[y * N + x] = meatR[0]; // caramelized sear pore
          } else {
            base[y * N + x] = rampPick(meatR, clamp(t, 0, 1), x, y, 0.28);
          }
          // Subtle wet sheen highlight across meat pores
          if (dOuter < 0.52 && m1 > 0.68 && m2 > 0.74) {
            base[y * N + x] = juiceR[3];
          }
          mask[y * N + x] = 4;
        }
      }
    }
  }

  // Glistening amber meat juice pool just under the cut face
  for (let y = 114; y <= 122; y++) {
    for (let x = 62; x <= 93; x++) {
      const d = Math.hypot((x - 77) / 14, (y - 117) / 4);
      if (d <= 1.0 && mask[y * N + x] === 1) {
        base[y * N + x] = d < 0.65 ? juiceR[2] : juiceR[1];
      }
    }
  }
  put(base, 73, 117, juiceR[4]);
  put(base, 74, 117, juiceR[3]);

  // Scattered tiny golden panko crumbs on plate
  for (let i = 0; i < 16; i++) {
    const rx = Math.round(52 + hash(i, 5) * 76);
    const ry = Math.round(115 + hash(i, 13) * 14);
    if (mask[ry * N + rx] === 1) {
      base[ry * N + rx] = i % 2 === 0 ? pankoR[4] : pankoR[2];
    }
  }

  // Selective colored outlines
  const outlinedBase = new Uint32Array(N * N);
  const outPlate = col("#2d3834");
  const outPlateHi = col("#5e736b");
  const outFried = col("#381506");
  const outCab = col("#123015");
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (mask[i]) { outlinedBase[i] = base[i]; continue; }
      const n = mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N];
      if (n) {
        if (n >= 3) outlinedBase[i] = outFried;
        else if (n === 2) outlinedBase[i] = outCab;
        else outlinedBase[i] = y < 96 ? outPlateHi : outPlate;
      }
    }
  }
  for (let y = 112; y < N - 2; y++) {
    for (let x = 16; x < N - 16; x++) {
      const i = y * N + x;
      if (!outlinedBase[i] && mask[i - N] && !mask[i + N]) outlinedBase[i] = outPlate;
    }
  }

  // Warm steam wisps
  const stBuf = new Uint8Array(N * N);
  const stBody = col("#fffdf7"), stShade = col("#e8dfd0"), stEdge = col("#9e9080");
  function stampPuff(cx0, cy0, rad) {
    const r2 = rad * rad;
    for (let y = Math.max(10, Math.floor(cy0 - rad)); y <= Math.min(N - 11, Math.ceil(cy0 + rad)); y++) {
      for (let x = Math.max(10, Math.floor(cx0 - rad)); x <= Math.min(N - 11, Math.ceil(cx0 + rad)); x++) {
        if ((x - cx0) * (x - cx0) + (y - cy0) * (y - cy0) <= r2) stBuf[y * N + x] = 1;
      }
    }
  }
  function drawSteam(bx, by, h, f, phase) {
    for (let k = 0; k <= h; k += 0.9) {
      const cyc = ((k * 0.72 - f * 0.75 + phase * 11) % 36 + 36) % 36;
      if (cyc > 26) continue;
      const sx = bx + Math.sin(k * 0.22 - f * Math.PI / 24 + phase) * 3.8;
      const r = (1.1 + 1.9 * Math.sin(clamp(cyc / 26, 0, 1) * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      stampPuff(sx, by - k, r);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(outlinedBase);

    // Animated glistening meat juice drop rolling down from cut face
    const d1 = (f % 24) / 24;
    const dy1 = Math.round(99 + d1 * 18);
    put(out, 71, dy1, juiceR[2]);
    put(out, 72, dy1, juiceR[3]);
    put(out, 71, dy1 - 1, juiceR[4]);
    const d2 = ((f + 12) % 24) / 24;
    const dy2 = Math.round(101 + d2 * 16);
    put(out, 85, dy2, juiceR[2]);
    put(out, 86, dy2, juiceR[4]);

    // Subtle crisp panko twinkle sparkles
    const sp = Math.sin(f * Math.PI / 24);
    for (let i = 0; i < crustEdge.length; i++) {
      if ((i + Math.floor((sp + 1) * 3)) % 5 === 0) {
        put(out, crustEdge[i][0], crustEdge[i][1], col("#fffce0"));
      }
    }
    if (sp > 0.72) {
      put(out, 73, 117, col("#ffffff"));
      put(out, 72, 117, juiceR[4]); put(out, 74, 117, juiceR[4]);
      put(out, 73, 116, juiceR[4]); put(out, 73, 118, juiceR[4]);
    }

    stBuf.fill(0);
    drawSteam(62, 68, 42, f, 0.3);
    drawSteam(86, 62, 42, f, 2.0);
    drawSteam(112, 64, 40, f, 3.7);
    for (let y = 10; y < 74; y++) {
      for (let x = 36; x < 134; x++) {
        const i = y * N + x;
        if (stBuf[i]) out[i] = (stBuf[i + 1] && stBuf[i + N]) ? stBody : stShade;
        else if (!out[i] && (stBuf[i - 1] || stBuf[i + 1] || stBuf[i - N] || stBuf[i + N])) out[i] = stEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_menchi_katsu_hi;
},
function(){
const food_ham_katsu_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, t, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * (amt || 0.34);
    return r[clamp(Math.floor(t * (r.length - 1) + d), 0, r.length - 1)];
  }
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    buf[y * N + x] = c;
  }

  const plateR = ["#5d6c87", "#7d8eab", "#a1b2cc", "#c4d1e3", "#dee6f0", "#f0f4fa", "#ffffff"].map(col);
  const cabR = ["#1d4720", "#32732d", "#519e3c", "#7ec957", "#aee37d", "#ddf5b0", "#f4fbe0"].map(col);
  const pankoR = ["#5c2608", "#873e0e", "#b55d14", "#db801e", "#f2a530", "#ffcf5c", "#ffe99e", "#fff7d4"].map(col);
  const hamR = ["#8c2e45", "#b84660", "#de6882", "#f08ea2", "#f7b0be", "#fcccd6", "#ffe6eb"].map(col);

  const cx = 82, cy = 110;

  // Blue-tinted porcelain oval plate
  for (let y = 72; y <= 148; y++) {
    for (let x = 12; x <= 152; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx / 66, dy / 31);
      const belly = Math.hypot(dx / 63, (dy - 7) / 28);
      if (d <= 1.0) {
        let t = 0.72 - dx * 0.004 - dy * 0.008;
        if (d < 0.74) {
          t = 0.42 - dx * 0.003 + dy * 0.004;
          if (d < 0.62) t -= 0.14;
        } else {
          if (d > 0.93) t += dy < 0 ? 0.16 : -0.22;
          if (d > 0.74 && d < 0.80) t += dy > 0 ? 0.12 : -0.05;
        }
        base[y * N + x] = rampPick(plateR, clamp(t, 0, 1), x, y, 0.28);
        mask[y * N + x] = 1;
      } else if (dy > 0 && belly <= 1.0) {
        const drop = clamp((belly - 0.78) / 0.22, 0, 1);
        base[y * N + x] = rampPick(plateR, clamp(0.40 - dx * 0.005 - drop * 0.34, 0, 1), x, y, 0.28);
        mask[y * N + x] = 1;
      }
    }
  }

  // Contact shadow beneath cabbage and cutlets
  for (let y = 96; y <= 130; y++) {
    for (let x = 22; x <= 136; x++) {
      const s1 = Math.hypot((x - 45) / 22, (y - 110) / 13) < 1;
      const s2 = Math.hypot((x - 86) / 33, (y - 119) / 11) < 1;
      const s3 = Math.hypot((x - 108) / 26, (y - 107) / 12) < 1;
      if ((s1 || s2 || s3) && mask[y * N + x] === 1) base[y * N + x] = plateR[0];
    }
  }

  // Finely shredded crisp cabbage mound on left
  for (let i = 0; i < 66; i++) {
    const sx = 24 + hash(i, 3) * 28;
    const sy = 71 + hash(i, 11) * 35;
    const len = 10 + hash(i, 19) * 14;
    const ang = -1.1 + hash(i, 29) * 1.4;
    const bend = (hash(i, 37) - 0.5) * 6;
    for (let s = 0; s <= 18; s++) {
      const u = s / 18;
      const px = Math.round(sx + Math.cos(ang) * len * u + Math.sin(u * Math.PI) * bend);
      const py = Math.round(sy + Math.sin(ang) * len * u);
      if (px < 14 || py < 64 || px >= N - 14 || py >= N - 14) continue;
      const shadeT = clamp((i / 66) * 0.68 + (1 - u) * 0.25 - (sy - 76) * 0.008, 0, 1);
      base[py * N + px] = (u < 0.07 || u > 0.93) ? cabR[0] : rampPick(cabR, shadeT, px, py, 0.24);
      base[(py + 1) * N + px] = cabR[clamp(Math.floor(shadeT * 4), 0, 4)];
      mask[py * N + px] = 2;
      mask[(py + 1) * N + px] = 2;
    }
  }

  // Flaky crunchy panko shader
  function panko(x, y, baseLight) {
    const n1 = noise(x * 0.65, y * 0.65);
    const n2 = noise(x * 1.4 + 5, y * 1.4 - 2);
    const h = hash(x, y);
    const flake = (n1 - 0.5) * 0.34 + (n2 - 0.5) * 0.26 + (h > 0.88 ? 0.22 : h < 0.14 ? -0.22 : 0);
    return rampPick(pankoR, clamp(baseLight + flake, 0, 1), x, y, 0.24);
  }

  // Rounded-rect SDF helper
  function rRectSDF(x, y, cx0, cy0, hw, hh, rad, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const lx = (x - cx0) * ca + (y - cy0) * sa;
    const ly = (y - cy0) * ca - (x - cx0) * sa;
    const qx = Math.max(Math.abs(lx) - (hw - rad), 0);
    const qy = Math.max(Math.abs(ly) - (hh - rad), 0);
    return Math.hypot(qx, qy) + Math.min(Math.max(Math.abs(lx) - (hw - rad), Math.abs(ly) - (hh - rad)), 0) - rad;
  }

  const glints = [];

  // Back angled golden rectangular ham katsu piece
  for (let y = 50; y <= 116; y++) {
    for (let x = 70; x <= 138; x++) {
      const crag = (noise(x * 0.58, y * 0.58) - 0.45) * 2.6 + (noise(x * 1.3, y * 1.3) - 0.5) * 1.4;
      const d = rRectSDF(x, y, 102, 82, 26, 21, 5, 0.18) + crag;
      if (d <= 0) {
        const l = clamp(0.68 - (x - 102) * 0.012 - (y - 82) * 0.014 + (d > -3 ? -0.14 : 0.04), 0, 1);
        base[y * N + x] = panko(x, y, l);
        mask[y * N + x] = 3;
        if (d > -4 && d < -1 && y < 74 && hash(x, y) > 0.93) glints.push([x, y]);
      }
    }
  }

  // Front thick halved rectangular ham katsu (extruded top-right edge + thick pink ham face!)
  for (let y = 66; y <= 128; y++) {
    for (let x = 44; x <= 120; x++) {
      const crag = (noise(x * 0.58 + 7, y * 0.58 - 4) - 0.45) * 2.5 + (noise(x * 1.35, y * 1.35) - 0.5) * 1.2;
      const dBack = rRectSDF(x, y, 86, 91, 26, 20, 4.5, -0.09) + crag;
      const dFront = rRectSDF(x, y, 79, 98, 26, 20, 4.5, -0.09) + crag;

      if (dBack <= 0 && dFront > -1) {
        const l = clamp(0.76 - (x - 86) * 0.010 - (y - 91) * 0.014, 0, 1);
        base[y * N + x] = panko(x, y, l);
        mask[y * N + x] = 4;
        if (y < 84 && hash(x, y) > 0.93) glints.push([x, y]);
        continue;
      }
      if (dFront <= 0) {
        const dHam = rRectSDF(x, y, 79, 98, 20.5, 14.5, 2.2, -0.09);
        if (dHam > 0) {
          // Thick crisp golden panko coating frame
          const l = clamp(0.56 - (x - 79) * 0.011 - (y - 98) * 0.013, 0, 1);
          base[y * N + x] = panko(x, y, l);
          if (dHam < 1.3 && y > 88) base[y * N + x] = pankoR[0];
        } else {
          // Thick marbled rosy-pink cured ham slice
          const m = noise(x * 0.35, y * 0.35);
          const streak = Math.sin((x * 0.16 + y * 0.12) + m * 3.8);
          let t = 0.58 - (x - 79) * 0.008 - (y - 98) * 0.010 + (m - 0.5) * 0.14;
          if (streak > 0.84) t += 0.24; // delicate white-pink fat marbling
          if (dHam > -1.8) t -= 0.34; // cured deeper rose outer rind
          if (dHam > -0.7) t -= 0.20;
          // Crisp tiny ham sheen pores
          if (hash(x * 5, y * 7) > 0.96) t -= 0.12;
          base[y * N + x] = rampPick(hamR, clamp(t, 0, 1), x, y, 0.24);
        }
        mask[y * N + x] = 4;
      }
    }
  }

  // Scattered tiny golden panko crumbs on plate
  for (let i = 0; i < 18; i++) {
    const rx = Math.round(52 + hash(i, 7) * 76);
    const ry = Math.round(118 + hash(i, 13) * 14);
    if (mask[ry * N + rx] === 1) base[ry * N + rx] = i % 2 === 0 ? pankoR[4] : pankoR[2];
  }

  // Selective colored outlines
  const outlinedBase = new Uint32Array(N * N);
  const outPlate = col("#2d384f");
  const outPlateHi = col("#637494");
  const outFried = col("#381506");
  const outCab = col("#102e14");
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (mask[i]) { outlinedBase[i] = base[i]; continue; }
      const n = mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N];
      if (n) outlinedBase[i] = n >= 3 ? outFried : n === 2 ? outCab : (y < 96 ? outPlateHi : outPlate);
    }
  }
  for (let y = 112; y < N - 2; y++) {
    for (let x = 16; x < N - 16; x++) {
      const i = y * N + x;
      if (!outlinedBase[i] && mask[i - N] && !mask[i + N]) outlinedBase[i] = outPlate;
    }
  }

  // Opaque steam wisps
  const stBuf = new Uint8Array(N * N);
  const stBody = col("#fffdf7"), stShade = col("#e8dfd0"), stEdge = col("#9e9080");
  function stampPuff(cx0, cy0, rad) {
    const r2 = rad * rad;
    for (let y = Math.max(10, Math.floor(cy0 - rad)); y <= Math.min(N - 11, Math.ceil(cy0 + rad)); y++) {
      for (let x = Math.max(10, Math.floor(cx0 - rad)); x <= Math.min(N - 11, Math.ceil(cx0 + rad)); x++) {
        if ((x - cx0) * (x - cx0) + (y - cy0) * (y - cy0) <= r2) stBuf[y * N + x] = 1;
      }
    }
  }
  function drawSteam(bx, by, h, f, phase) {
    for (let k = 0; k <= h; k += 0.9) {
      const cyc = ((k * 0.72 - f * 0.75 + phase * 11) % 36 + 36) % 36;
      if (cyc > 26) continue;
      const sx = bx + Math.sin(k * 0.22 - f * Math.PI / 24 + phase) * 3.8;
      const r = (1.1 + 1.9 * Math.sin(clamp(cyc / 26, 0, 1) * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      stampPuff(sx, by - k, r);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(outlinedBase);

    // Subtle sheen diagonal sweeping across thick pink ham slice
    const diag = -24 + ((f * 1.9) % 72);
    for (let y = 84; y <= 112; y++) {
      for (let x = 60; x <= 98; x++) {
        const d = (x - 79) + (y - 98) * 1.2;
        if (Math.abs(d - diag) < 3.2 && mask[y * N + x] === 4) {
          const c = out[y * N + x];
          // Only brighten ham pixels (red > green+20)
          const r = c & 255, g = (c >> 8) & 255;
          if (r > g + 35) out[y * N + x] = Math.abs(d - diag) < 1.2 ? hamR[6] : hamR[5];
        }
      }
    }

    // Crisp panko sparkles
    const sp = Math.sin(f * Math.PI / 24);
    for (let i = 0; i < glints.length; i++) {
      if ((i + Math.floor((sp + 1) * 3)) % 5 === 0) put(out, glints[i][0], glints[i][1], col("#fffde6"));
    }

    stBuf.fill(0);
    drawSteam(62, 69, 41, f, 0.2);
    drawSteam(86, 61, 41, f, 1.9);
    drawSteam(110, 56, 36, f, 3.6);
    for (let y = 10; y < 74; y++) {
      for (let x = 36; x < 134; x++) {
        const i = y * N + x;
        if (stBuf[i]) out[i] = (stBuf[i + 1] && stBuf[i + N]) ? stBody : stShade;
        else if (!out[i] && (stBuf[i - 1] || stBuf[i + 1] || stBuf[i - N] || stBuf[i + N])) out[i] = stEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_ham_katsu_hi;
},
function(){
const food_jam_bread_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, t, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * (amt || 0.34);
    return r[clamp(Math.floor(t * (r.length - 1) + d), 0, r.length - 1)];
  }
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    buf[y * N + x] = c;
  }

  const crustR = ["#5e260c", "#8c3d15", "#b85c20", "#db8232", "#f2a952", "#ffce7a", "#ffe6ad", "#fff4d6"].map(col);
  const crumbR = ["#a8825a", "#ccac7e", "#e6d0a8", "#f5e7c9", "#fcf4e3", "#fffcf5"].map(col);
  const jamR = ["#3d0314", "#6e0922", "#a6102c", "#d61e36", "#f23d4f", "#ff757c", "#ffb5b8", "#ffe8e8"].map(col);
  const seedCol = col("#ffdc85");

  // Render static torn bun halves first into baseBuf
  const baseBuf = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);

  function drawHalfBun(cx0, cy0, rx, ry, tearSide) {
    // tearSide: +1 means right edge is torn open, -1 means left edge is torn open
    for (let y = Math.floor(cy0 - ry - 4); y <= Math.ceil(cy0 + ry + 6); y++) {
      for (let x = Math.floor(cx0 - rx - 4); x <= Math.ceil(cx0 + rx + 4); x++) {
        const u = (x - cx0) / rx, v = (y - cy0) / ry;
        // Slightly flat bottom bun contour
        const effV = v > 0.35 ? 0.35 + (v - 0.35) * 1.48 : v;
        const wob = 0.03 * noise(x * 0.14, y * 0.14);
        const d2 = u * u + effV * effV - wob;
        if (d2 > 1.0) continue;

        // Softly curved torn vertical opening facing center
        const curveOpen = 15 + 11 * Math.pow(Math.abs(v - 0.12), 1.4) + Math.sin(v * 3.8) * 3.2;
        const tearX = cx0 + tearSide * (curveOpen + (noise(x * 0.22, y * 0.25) - 0.5) * 6.5);
        const isCutOut = tearSide > 0 ? x > tearX : x < tearX;
        if (isCutOut) continue;

        const distTear = Math.abs(x - tearX);
        if (distTear < 18 && (tearSide > 0 ? u > -0.05 : u < 0.05)) {
          // Fluffy matte pale torn crumb face with baked air pockets
          const pore = noise(x * 0.65, y * 0.65);
          const fine = hash(x * 3, y * 5);
          let t = 0.72 - v * 0.20 - (1 - distTear / 16) * 0.16;
          if (pore < 0.28) t -= 0.24;
          else if (pore > 0.68) t += 0.12;
          if (fine > 0.94 && pore < 0.42) t -= 0.28;
          // Slightly toasted crust rim along top/bottom edge of tear
          if (d2 > 0.80) t -= 0.25;
          baseBuf[y * N + x] = rampPick(crumbR, clamp(t, 0, 1), x, y, 0.26);
          baseMask[y * N + x] = 2;
        } else {
          // Plump glossy egg-wash golden crust dome
          const z = Math.sqrt(Math.max(0, 1 - Math.min(1, d2)));
          let t = 0.20 + 0.78 * clamp(-0.42 * u - 0.58 * v + 0.70 * z, 0, 1);
          // Pale un-toasted golden-cream "baker's band" along lower flank
          if (v > 0.22 && v < 0.68) {
            const pale = 0.45 + 0.35 * clamp(-0.4 * u + 0.6 * z, 0, 1);
            baseBuf[y * N + x] = rampPick(crumbR, clamp(pale + (noise(x * 0.35, y * 0.35) - 0.5) * 0.1, 0, 1), x, y, 0.28);
          } else {
            // Egg-wash sheen patch & fine crust blister noise
            if (u * tearSide < -0.15 && v < -0.15 && z > 0.55) t += 0.16;
            t += (noise(x * 0.45, y * 0.45) - 0.5) * 0.10;
            baseBuf[y * N + x] = rampPick(crustR, clamp(t, 0, 1), x, y, 0.26);
          }
          baseMask[y * N + x] = 1;
        }
      }
    }
  }

  // Left and right plump torn bun halves framing the rich red jam cavity
  drawHalfBun(50, 86, 37, 41, 1);
  drawHalfBun(114, 86, 37, 41, -1);

  // Inner soft toasted bread shadow cavity behind oozing strawberry jam
  for (let y = 56; y <= 122; y++) {
    for (let x = 62; x <= 102; x++) {
      const d = Math.hypot((x - 82) / 21, (y - 90) / 31);
      if (d <= 1.0 && !baseMask[y * N + x]) {
        baseBuf[y * N + x] = rampPick(crumbR, clamp(0.18 + (82 - Math.abs(x - 82)) * 0.002, 0, 1), x, y, 0.24);
        baseMask[y * N + x] = 3;
      }
    }
  }

  // Pre-build tiny bread crumb specks scattered softly around base
  const crumbs = [[44, 134], [52, 137], [116, 135], [125, 131], [72, 139], [97, 138]];

  const outCrust = col("#421908");
  const outCrustHi = col("#8c441c");
  const outJam = col("#380310");

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    work.fill(0);
    mask.fill(0);

    // Soft pillowy bread breathing lift (smooth 1-2px plump bounce)
    const breathe = Math.sin(f * Math.PI / 24);
    const lift = Math.round(breathe * 1.4);
    const squish = Math.round(Math.sin(f * Math.PI / 24 + 0.4) * 1.0);

    // Copy halves with slight opening pulse
    for (let y = 40; y <= 136; y++) {
      const sy = y + lift;
      if (sy < 0 || sy >= N) continue;
      for (let x = 12; x < 82; x++) {
        const sx = x + squish;
        if (sx >= 10 && sx < N && baseMask[sy * N + sx]) {
          work[y * N + x] = baseBuf[sy * N + sx];
          mask[y * N + x] = baseMask[sy * N + sx];
        }
      }
      for (let x = 82; x <= 152; x++) {
        const sx = x - squish;
        if (sx >= 0 && sx < N - 10 && baseMask[sy * N + sx]) {
          work[y * N + x] = baseBuf[sy * N + sx];
          mask[y * N + x] = baseMask[sy * N + sx];
        }
      }
    }

    // Lush glossy strawberry jam overflowing and dripping dynamically between halves
    const dripSlide = Math.sin(f * Math.PI / 24) * 3.0;
    for (let y = 62; y <= 132; y++) {
      for (let x = 59; x <= 105; x++) {
        const dx = x - 82;
        const dy = y - (87 - lift);
        const topDome = Math.hypot(dx / 20.5, dy / 23.0);
        const midPool = Math.hypot((dx - 1) / 17.5, (dy - 14) / 16);
        const dripDrop = Math.hypot(dx / 7.5, (dy - (27 + dripSlide * 0.65)) / 10.5);
        const sideDrip = Math.hypot((dx - 10) / 5.5, (dy - 16) / 10);
        const val = Math.min(topDome, midPool, dripDrop, sideDrip);
        if (val <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - Math.min(1, val * val)));
          let t = 0.22 + 0.76 * clamp(-0.38 * (dx / 19) - 0.56 * (dy / 26) + 0.72 * z, 0, 1);
          // Rich dark translucent depth toward center & edge meniscus
          if (val > 0.80) t -= 0.28;
          if (Math.hypot(dx + 4, dy + 6) < 9) t += 0.14;
          const jj = y * N + x;
          work[jj] = rampPick(jamR, clamp(t, 0, 1), x, y, 0.22);
          mask[jj] = 4;
        }
      }
    }

    // Golden strawberry seeds nested in the red jam
    const seeds = [[74, 83], [86, 86], [79, 96], [89, 99], [73, 102], [83, 109], [80, 118], [91, 91]];
    for (const [sx, sy] of seeds) {
      put(work, sx, sy - lift, seedCol);
      put(work, sx + 1, sy - lift, jamR[3]);
    }

    // Glossy moving specular arcs on jam dome and drip
    const glossOff = Math.round(Math.sin(f * Math.PI / 24) * 1.6);
    const arcY = 82 - lift;
    put(work, 74, arcY, jamR[7]); put(work, 75, arcY - 1, col("#ffffff"));
    put(work, 76, arcY - 1, col("#ffffff")); put(work, 77, arcY - 1, jamR[6]);
    put(work, 73, arcY + 1, jamR[6]); put(work, 73, arcY + 2, jamR[5]);
    put(work, 74, arcY + 3, jamR[5]);
    // Drip specular gleam
    const dyGleam = Math.round(115 - lift + dripSlide * 0.7 + glossOff * 0.3);
    put(work, 80, dyGleam, col("#ffffff"));
    put(work, 81, dyGleam, jamR[6]);
    put(work, 80, dyGleam + 1, jamR[6]);

    // Selective colored outlines around bun & jam
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (mask[i]) { out[i] = work[i]; continue; }
        const n = mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N];
        if (n) out[i] = n === 4 ? outJam : (y < 70 ? outCrustHi : outCrust);
      }
    }
    for (let y = 110; y < N - 2; y++) {
      for (let x = 16; x < N - 16; x++) {
        const i = y * N + x;
        if (!out[i] && mask[i - N] && !mask[i + N]) out[i] = mask[i - N] === 4 ? outJam : outCrust;
      }
    }

    // Scattered little crumbs resting below bun
    for (let i = 0; i < crumbs.length; i++) {
      const [cx1, cy1] = crumbs[i];
      put(out, cx1, cy1, crustR[4]);
      put(out, cx1 + 1, cy1, crumbR[2]);
      put(out, cx1, cy1 + 1, outCrust);
    }

    // Traveling wet gloss shimmer dot down jam face
    const glY = Math.round(74 - lift + ((f * 0.9) % 44));
    put(out, 77 + Math.round(Math.sin(glY * 0.14) * 2), glY, col("#fff7f7"));

    // Cute sparkling glints on the glossy red jam
    const sp1 = Math.sin(f * Math.PI / 24);
    if (sp1 > 0.58) {
      const s = sp1 > 0.85 ? 4 : 2;
      const sx = 76, sy = 80 - lift;
      put(out, sx, sy, col("#ffffff"));
      for (let k = 1; k <= s; k++) {
        const c = k > s - 2 ? col("#ffd1d6") : col("#ffffff");
        put(out, sx - k, sy, c); put(out, sx + k, sy, c);
        put(out, sx, sy - k, c); put(out, sx, sy + k, c);
      }
    }
    const sp2 = Math.sin((f + 24) * Math.PI / 24);
    if (sp2 > 0.65) {
      const sx = 94, sy = 96 - lift;
      put(out, sx, sy, col("#ffffff"));
      put(out, sx - 1, sy, col("#ffe0e4")); put(out, sx + 1, sy, col("#ffe0e4"));
      put(out, sx, sy - 1, col("#ffe0e4")); put(out, sx, sy + 1, col("#ffe0e4"));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_jam_bread_hi;
},
function(){
const food_raisin_bread_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, t, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * (amt || 0.32);
    return r[clamp(Math.floor(t * (r.length - 1) + d), 0, r.length - 1)];
  }
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    buf[y * N + x] = c;
  }

  const crustR = ["#52220b", "#7d3812", "#a8541c", "#cf762b", "#e89d46", "#f7c16c", "#ffe09e", "#fff2cc"].map(col);
  const baseBandR = ["#8c5b32", "#b8824f", "#d9ab75", "#efd0a0", "#fae7c5"].map(col);
  const raisinR = ["#1f101a", "#381c2b", "#572a3e", "#783c54", "#9e5770", "#d498ab"].map(col);

  const cx = 82, cy = 96;

  // Plump glossy golden-brown round roll with baked swirl sheen
  for (let y = 48; y <= 144; y++) {
    for (let x = 14; x <= 150; x++) {
      const u = (x - cx) / 60, v = (y - cy) / 41;
      // Gently flattened cushion base
      const effV = v > 0.38 ? 0.38 + (v - 0.38) * 1.48 : v;
      const wob = 0.03 * (noise(x * 0.14, y * 0.14) - 0.5);
      const d2 = u * u + effV * effV + wob;
      if (d2 > 1.0) continue;

      const z = Math.sqrt(Math.max(0, 1 - Math.min(1, d2)));
      let l = 0.18 + 0.80 * clamp(-0.40 * u - 0.58 * v + 0.70 * z, 0, 1);

      // Subtle egg-wash highlight arc & fine golden bread pores
      const pore = (noise(x * 0.48, y * 0.48) - 0.5) * 0.10;
      const fine = hash(x * 5, y * 7);
      if (u * u * 0.8 + (v + 0.38) * (v + 0.38) < 0.24) l += 0.14;
      // Soft swirl tuck lines across bread crown
      const swirl = Math.sin(Math.atan2(v + 0.1, u) * 2.0 + Math.hypot(u, v) * 4.2);
      if (Math.hypot(u, v) < 0.85 && v < 0.25 && swirl > 0.90) l -= 0.14;

      if (v > 0.52) {
        // Warm toasted underside band
        const bt = clamp(0.42 + 0.45 * clamp(-0.35 * u + 0.65 * z, 0, 1) - (v - 0.52) * 0.7, 0, 1);
        base[y * N + x] = rampPick(baseBandR, bt, x, y, 0.28);
      } else {
        if (fine > 0.97 && l > 0.4) l -= 0.16; // tiny golden blister speck
        base[y * N + x] = rampPick(crustR, clamp(l + pore, 0, 1), x, y, 0.28);
      }
      mask[y * N + x] = 1;
    }
  }

  // Plump dark raisin chunks tucked organically into dough folds
  const raisins = [
    [52, 87, 5.4, 4.0, -0.45], [72, 76, 5.8, 4.4, 0.25], [97, 73, 5.2, 3.8, -0.35],
    [116, 86, 5.4, 4.0, 0.45], [63, 102, 5.6, 4.1, 0.20], [83, 94, 6.2, 4.5, -0.22],
    [105, 100, 5.2, 3.9, 0.32], [41, 101, 4.8, 3.6, -0.52], [124, 102, 4.6, 3.5, 0.48],
    [77, 113, 5.0, 3.7, 0.14], [95, 114, 4.8, 3.6, -0.28]
  ];
  const rGlints = [];
  for (const [rx, ry, rw, rh, rot] of raisins) {
    // Soft warm golden-brown baked dough pocket shadow around each raisin
    for (let y = Math.floor(ry - rh - 2); y <= Math.ceil(ry + rh + 2); y++) {
      for (let x = Math.floor(rx - rw - 2); x <= Math.ceil(rx + rw + 2); x++) {
        const d = Math.hypot((x - rx) / (rw + 1.5), (y - ry - 0.5) / (rh + 1.4));
        if (d > 0.88 && d <= 1.15 && mask[y * N + x] === 1) {
          base[y * N + x] = crustR[d < 0.99 ? 1 : 2];
        }
      }
    }
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let y = Math.floor(ry - rh - 1); y <= Math.ceil(ry + rh + 1); y++) {
      for (let x = Math.floor(rx - rw - 1); x <= Math.ceil(rx + rw + 1); x++) {
        const u = ((x - rx) * ca + (y - ry) * sa) / rw;
        const v = ((y - ry) * ca - (x - rx) * sa) / rh;
        const crinkle = 0.08 * (noise(x * 0.7, y * 0.7) - 0.5);
        const d2 = u * u + v * v + crinkle;
        if (d2 <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - d2));
          let t = 0.16 + 0.74 * clamp(-0.42 * u - 0.56 * v + 0.70 * z, 0, 1);
          // Raisin wrinkle crease
          const wr = Math.sin(u * 6.5 + noise(x * 0.5, y * 0.5) * 2.5);
          if (wr > 0.82) t -= 0.22;
          base[y * N + x] = rampPick(raisinR, clamp(t, 0, 1), x, y, 0.22);
          mask[y * N + x] = 2;
        }
      }
    }
    const hx = Math.round(rx - rw * 0.30), hy = Math.round(ry - rh * 0.32);
    put(base, hx, hy, raisinR[5]);
    put(base, hx + 1, hy, col("#eed6f7"));
    rGlints.push([hx, hy]);
  }

  // Selective warm brown outlines
  const outlinedBase = new Uint32Array(N * N);
  const outRoll = col("#3d1707");
  const outRollHi = col("#823b16");
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (mask[i]) { outlinedBase[i] = base[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        outlinedBase[i] = y < 86 ? outRollHi : outRoll;
      }
    }
  }
  for (let y = 114; y < N - 2; y++) {
    for (let x = 20; x < N - 20; x++) {
      const i = y * N + x;
      if (!outlinedBase[i] && mask[i - N] && !mask[i + N]) outlinedBase[i] = outRoll;
    }
  }

  // Steam wisps
  const stBuf = new Uint8Array(N * N);
  const stBody = col("#fffdf7"), stShade = col("#ebdfd0"), stEdge = col("#9e8f7e");
  function stampPuff(cx0, cy0, rad) {
    const r2 = rad * rad;
    for (let y = Math.max(10, Math.floor(cy0 - rad)); y <= Math.min(N - 11, Math.ceil(cy0 + rad)); y++) {
      for (let x = Math.max(10, Math.floor(cx0 - rad)); x <= Math.min(N - 11, Math.ceil(cx0 + rad)); x++) {
        if ((x - cx0) * (x - cx0) + (y - cy0) * (y - cy0) <= r2) stBuf[y * N + x] = 1;
      }
    }
  }
  function drawSteam(bx, by, h, f, phase) {
    for (let k = 0; k <= h; k += 0.9) {
      const cyc = ((k * 0.72 - f * 0.75 + phase * 11) % 36 + 36) % 36;
      if (cyc > 26) continue;
      const sx = bx + Math.sin(k * 0.22 - f * Math.PI / 24 + phase) * 3.8;
      const r = (1.1 + 1.9 * Math.sin(clamp(cyc / 26, 0, 1) * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      stampPuff(sx, by - k, r);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.fill(0);
    // Warm fluffy breathing shift (1px)
    const lift = Math.round(Math.sin(f * Math.PI / 24) * 1.1);
    for (let y = 50; y < N - 8; y++) {
      const sy = y + lift;
      if (sy < 0 || sy >= N) continue;
      const src = sy * N, dst = y * N;
      for (let x = 14; x < N - 14; x++) {
        const c = outlinedBase[src + x];
        if (c) out[dst + x] = c;
      }
    }
    // Twinkle raisin highlights
    const idx = Math.floor((f / 48) * rGlints.length);
    const [gx, gy] = rGlints[idx];
    put(out, gx, gy - lift, col("#ffffff"));
    put(out, gx + 1, gy - lift, col("#ffffff"));

    stBuf.fill(0);
    drawSteam(56, 62, 42, f, 0.3);
    drawSteam(82, 56, 42, f, 2.1);
    drawSteam(108, 63, 41, f, 3.8);
    for (let y = 10; y < 70; y++) {
      for (let x = 34; x < 130; x++) {
        const i = y * N + x;
        if (stBuf[i]) out[i] = (stBuf[i + 1] && stBuf[i + N]) ? stBody : stShade;
        else if (!out[i] && (stBuf[i - 1] || stBuf[i + 1] || stBuf[i - N] || stBuf[i + N])) out[i] = stEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_raisin_bread_hi;
},
function(){
const food_cheese_bread_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, t, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * (amt || 0.34);
    return r[clamp(Math.floor(t * (r.length - 1) + d), 0, r.length - 1)];
  }
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    buf[y * N + x] = c;
  }

  const breadR = ["#b59876", "#d4be9f", "#e8dac2", "#f5ede0", "#faf6ee", "#fffdf9"].map(col);
  const cheeseR = ["#692006", "#9c3808", "#cc5d0d", "#eb8615", "#fcb221", "#ffd64a", "#fff091", "#fffce3"].map(col);

  const cx = 82, cy = 98;

  // Soft pillowy white bakery loaf cushion base
  for (let y = 52; y <= 142; y++) {
    for (let x = 16; x <= 148; x++) {
      const u = (x - cx) / 60, v = (y - cy) / 39;
      const effV = v > 0.35 ? 0.35 + (v - 0.35) * 1.48 : v;
      const d2 = u * u + effV * effV + 0.02 * (noise(x * 0.16, y * 0.16) - 0.5);
      if (d2 > 1.0) continue;
      const z = Math.sqrt(Math.max(0, 1 - Math.min(1, d2)));
      let t = 0.24 + 0.72 * clamp(-0.38 * u - 0.52 * v + 0.68 * z, 0, 1);
      // Soft spongy bread crumb pores
      const pore = noise(x * 0.6, y * 0.6);
      if (pore < 0.25) t -= 0.18;
      if (hash(x * 3, y * 5) > 0.94 && v > 0.1) t -= 0.20;
      // Soft toasted lower base rim
      if (v > 0.58) t -= 0.22;
      base[y * N + x] = rampPick(breadR, clamp(t, 0, 1), x, y, 0.28);
      mask[y * N + x] = 1;
    }
  }

  // Thick melted cheddar cheese blanket with organic dripping lobes!
  function dripLen(u) {
    return 0.22 + 0.34 * Math.pow(0.5 + 0.5 * Math.sin(u * 13.5 + 0.6), 2.0)
         + 0.20 * Math.pow(0.5 + 0.5 * Math.sin(u * 23.0 + 2.1), 2.8);
  }
  const bubbles = [
    [52, 78, 8.2, 5.6], [80, 70, 10.2, 6.8], [108, 76, 8.6, 5.8],
    [66, 92, 7.6, 5.2], [96, 89, 8.0, 5.4], [122, 90, 6.2, 4.4]
  ];
  const sheenPts = [];

  for (let y = 50; y <= 132; y++) {
    for (let x = 16; x <= 148; x++) {
      const u = (x - cx) / 61.5, v = (y - (cy - 10)) / 34;
      if (mask[y * N + x] !== 1 && Math.hypot(u, v) > 0.98) continue;
      const topLimit = Math.hypot(u, v);
      const bottomEdge = 0.08 + dripLen(u);
      const insideTop = y < cy - 8 && topLimit <= 0.98;
      const insideDrip = y >= cy - 8 && v <= bottomEdge && Math.abs(u) < 0.99 && (mask[y * N + x] === 1 || v < bottomEdge - 0.06);
      if (!insideTop && !insideDrip) continue;

      // Cast shadow right below cheese drip edges onto white bread
      const distBottom = bottomEdge - v;
      const isEdgeRim = y >= cy - 8 && distBottom < 0.07;

      const n1 = noise(x * 0.20, y * 0.20);
      const n2 = noise(x * 0.48 + 3, y * 0.48 - 2);
      const z = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u * 0.8 + (y < cy - 8 ? v * v * 0.7 : 0.15))));
      let l = 0.46 + 0.36 * clamp(-0.32 * u - 0.56 * v + 0.65 * z, 0, 1);

      // Raised melty toasted cheese bubbles!
      for (const [bx, by, brx, bry] of bubbles) {
        const bu = (x - bx) / brx, bv = (y - by) / bry;
        const bd2 = bu * bu + bv * bv;
        if (bd2 < 1.0) {
          const bz = Math.sqrt(1 - bd2);
          l = 0.64 + 0.32 * clamp(-0.4 * bu - 0.5 * bv + 0.6 * bz, 0, 1);
          // Crispy golden-brown caramelized spot on bubble crown!
          if (bd2 < 0.32 && (n1 > 0.48 || bx === 80)) l -= 0.44;
          if (bd2 < 0.6 && bu < -0.25 && bv < -0.25) sheenPts.push([x, y]);
        } else if (bd2 < 1.25 && bv > 0) {
          l -= 0.18;
        }
      }

      // Toasted mottled orange-brown broiler blisters across cheese sheet
      const toast = n1 * 0.6 + n2 * 0.4;
      if (toast > 0.64) l -= 0.42 * ((toast - 0.64) / 0.36);
      if (isEdgeRim) l -= 0.24;
      if (y < cy - 16 && v < -0.68) l -= 0.16;

      base[y * N + x] = rampPick(cheeseR, clamp(l, 0, 1), x, y, 0.26);
      mask[y * N + x] = 2;

      // Cast thin shadow under bottom edge of drip on white bread
      if (isEdgeRim && y + 2 < N && mask[(y + 1) * N + x] === 1) {
        base[(y + 1) * N + x] = breadR[0];
        if (mask[(y + 2) * N + x] === 1) base[(y + 2) * N + x] = breadR[1];
      }
    }
  }

  // Soft glossy highlight droplets on drip tips
  for (const [bx, by, brx, bry] of bubbles) {
    put(base, bx - brx * 0.38, by - bry * 0.38, cheeseR[7]);
    put(base, bx - brx * 0.38 + 1, by - bry * 0.38, col("#ffffff"));
  }

  // Subtle green parsley flecks baked into cheese
  for (let i = 0; i < 12; i++) {
    const px = Math.round(42 + hash(i, 5) * 80);
    const py = Math.round(69 + hash(i, 17) * 28);
    if (mask[py * N + px] === 2) {
      base[py * N + px] = col("#376b22");
      if (i % 2 === 0 && mask[py * N + px + 1] === 2) base[py * N + px + 1] = col("#569635");
    }
  }

  // Selective colored outlines
  const outlinedBase = new Uint32Array(N * N);
  const outBread = col("#594230");
  const outCheese = col("#591f07");
  const outCheeseHi = col("#a85212");
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (mask[i]) { outlinedBase[i] = base[i]; continue; }
      const n = mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N];
      if (n) outlinedBase[i] = n === 2 ? (y < 76 ? outCheeseHi : outCheese) : outBread;
    }
  }
  for (let y = 116; y < N - 2; y++) {
    for (let x = 22; x < N - 22; x++) {
      const i = y * N + x;
      if (!outlinedBase[i] && mask[i - N] && !mask[i + N]) outlinedBase[i] = outBread;
    }
  }

  // Steam wisps
  const stBuf = new Uint8Array(N * N);
  const stBody = col("#fffdf7"), stShade = col("#ebdfd0"), stEdge = col("#9e8f7e");
  function stampPuff(cx0, cy0, rad) {
    const r2 = rad * rad;
    for (let y = Math.max(10, Math.floor(cy0 - rad)); y <= Math.min(N - 11, Math.ceil(cy0 + rad)); y++) {
      for (let x = Math.max(10, Math.floor(cx0 - rad)); x <= Math.min(N - 11, Math.ceil(cx0 + rad)); x++) {
        if ((x - cx0) * (x - cx0) + (y - cy0) * (y - cy0) <= r2) stBuf[y * N + x] = 1;
      }
    }
  }
  function drawSteam(bx, by, h, f, phase) {
    for (let k = 0; k <= h; k += 0.9) {
      const cyc = ((k * 0.72 - f * 0.75 + phase * 11) % 36 + 36) % 36;
      if (cyc > 26) continue;
      const sx = bx + Math.sin(k * 0.22 - f * Math.PI / 24 + phase) * 3.8;
      const r = (1.1 + 1.9 * Math.sin(clamp(cyc / 26, 0, 1) * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      stampPuff(sx, by - k, r);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(outlinedBase);

    // Shimmering sheen rolling softly over melted cheese bubbles
    const sweep = 36 + ((f * 2.1) % 96);
    for (let i = 0; i < sheenPts.length; i++) {
      const [sx, sy] = sheenPts[i];
      if (Math.abs(sx - sweep) < 11) out[sy * N + sx] = col("#ffffff");
    }

    stBuf.fill(0);
    drawSteam(56, 62, 42, f, 0.4);
    drawSteam(82, 57, 42, f, 2.0);
    drawSteam(108, 62, 41, f, 3.6);
    for (let y = 10; y < 70; y++) {
      for (let x = 34; x < 130; x++) {
        const i = y * N + x;
        if (stBuf[i]) out[i] = (stBuf[i + 1] && stBuf[i + N]) ? stBody : stShade;
        else if (!out[i] && (stBuf[i - 1] || stBuf[i + 1] || stBuf[i - N] || stBuf[i + N])) out[i] = stEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_cheese_bread_hi;
},
function(){
const food_choco_chip_cookie_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, t, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * (amt || 0.32);
    return r[clamp(Math.floor(t * (r.length - 1) + d), 0, r.length - 1)];
  }
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    buf[y * N + x] = c;
  }

  const doughR = ["#59260a", "#853d12", "#b05c1c", "#d6822d", "#edaa4c", "#fad078", "#ffe7ab", "#fff4d6"].map(col);
  const chipR = ["#1a0d0a", "#2e1610", "#4a2419", "#6b3826", "#91533a", "#c48466", "#f0ccb8"].map(col);

  const cx = 82, cy = 80;
  const rx = 56, ry = 50;

  // Lower thick crunchy biscuit side wall (3/4 perspective bevel)
  for (let y = 30; y <= 142; y++) {
    for (let x = 20; x <= 144; x++) {
      const ang = Math.atan2((y - (cy + 9)) / ry, (x - cx) / rx);
      const crag = 1 + 0.055 * Math.sin(ang * 7 + 0.8) + 0.045 * (noise(x * 0.25, y * 0.25) - 0.5) + 0.025 * (noise(x * 0.8, y * 0.8) - 0.5);
      const d = Math.hypot((x - cx) / (rx * crag), (y - (cy + 9)) / (ry * crag));
      if (d <= 1.0 && y > cy) {
        const edge = noise(x * 0.55, y * 0.55);
        let t = 0.26 - (x - cx) * 0.004 - (y - (cy + 9)) * 0.006 + (edge - 0.5) * 0.24;
        if (edge < 0.25) t -= 0.14;
        base[y * N + x] = rampPick(doughR, clamp(t, 0, 1), x, y, 0.26);
        mask[y * N + x] = 1;
      }
    }
  }

  // Top crumbly golden-brown cookie face with cracks & crispy rim
  for (let y = 24; y <= 136; y++) {
    for (let x = 20; x <= 144; x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const ang = Math.atan2(v, u);
      const crag = 1 + 0.055 * Math.sin(ang * 7 + 0.8) + 0.048 * (noise(x * 0.26, y * 0.26) - 0.5) + 0.025 * (noise(x * 0.82, y * 0.82) - 0.5);
      const d = Math.hypot(u, v) / crag;
      if (d <= 1.0) {
        const z = Math.sqrt(Math.max(0, 1 - d * d * 0.82));
        const n1 = noise(x * 0.24, y * 0.24);
        const n2 = noise(x * 0.65, y * 0.65);
        let t = 0.44 + 0.40 * clamp(-0.42 * u - 0.52 * v + 0.64 * z, 0, 1);
        // Toasted crisp cinnamon rim edge
        if (d > 0.78) t -= 0.28 * ((d - 0.78) / 0.22);
        // Crumbly dough pores & baked fissures
        t += (n1 - 0.5) * 0.18 + (n2 - 0.5) * 0.16;
        const crack = Math.abs(Math.sin((u * 5.2 + v * 3.8) + n1 * 4.2));
        if (crack > 0.96 && d > 0.25 && d < 0.88) t -= 0.28;
        // Occasional sugar crystal sparkle
        if (hash(x * 5, y * 7) > 0.965 && t > 0.5) t += 0.22;
        base[y * N + x] = rampPick(doughR, clamp(t, 0, 1), x, y, 0.26);
        mask[y * N + x] = 2;
      }
    }
  }

  // Chunky irregular domed dark chocolate chips nestled in dough craters
  const chips = [
    [60, 56, 8.8, 7.6, -0.3], [96, 52, 8.0, 6.8, 0.4], [116, 72, 7.4, 6.5, -0.2],
    [45, 78, 7.6, 6.4, 0.2], [80, 74, 9.6, 8.4, 0.15], [99, 92, 8.6, 7.2, -0.35],
    [62, 98, 7.8, 6.8, 0.25], [120, 96, 6.8, 5.8, -0.15], [82, 113, 8.0, 6.6, 0.1],
    [44, 102, 5.6, 4.8, 0.5]
  ];
  const chGlints = [];
  for (const [chx, chy, cw, ch, rot] of chips) {
    // Soft baked dough edge shadow around irregular chocolate chunk
    for (let y = Math.floor(chy - ch - 2); y <= Math.ceil(chy + ch + 2); y++) {
      for (let x = Math.floor(chx - cw - 2); x <= Math.ceil(chx + cw + 2); x++) {
        const d = Math.hypot((x - chx) / (cw + 1.4), (y - chy - 0.6) / (ch + 1.3));
        if (d > 0.90 && d <= 1.15 && mask[y * N + x] === 2) base[y * N + x] = doughR[1];
      }
    }
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let y = Math.floor(chy - ch - 2); y <= Math.ceil(chy + ch + 2); y++) {
      for (let x = Math.floor(chx - cw - 2); x <= Math.ceil(chx + cw + 2); x++) {
        const u = ((x - chx) * ca + (y - chy) * sa) / cw;
        const v = ((y - chy) * ca - (x - chx) * sa) / ch;
        const facet = 1 + 0.16 * Math.sin(Math.atan2(v, u) * 3 + rot * 5) + 0.08 * Math.cos(Math.atan2(v, u) * 5);
        const d2 = (u * u + v * v) / (facet * facet);
        if (d2 <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - d2));
          let t = 0.16 + 0.72 * clamp(-0.44 * u - 0.58 * v + 0.68 * z, 0, 1);
          base[y * N + x] = rampPick(chipR, clamp(t, 0, 1), x, y, 0.22);
          mask[y * N + x] = 3;
        }
      }
    }
    const hx = Math.round(chx - cw * 0.28), hy = Math.round(chy - ch * 0.30);
    put(base, hx, hy, chipR[6]);
    put(base, hx + 1, hy, chipR[5]);
    put(base, hx, hy + 1, chipR[5]);
    chGlints.push([hx, hy]);
  }

  // Selective warm espresso-brown outlines
  const outlinedBase = new Uint32Array(N * N);
  const outCook = col("#381506");
  const outCookHi = col("#7a3a14");
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (mask[i]) { outlinedBase[i] = base[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        outlinedBase[i] = y < 68 ? outCookHi : outCook;
      }
    }
  }
  for (let y = 100; y < N - 2; y++) {
    for (let x = 22; x < N - 22; x++) {
      const i = y * N + x;
      if (!outlinedBase[i] && mask[i - N] && !mask[i + N]) outlinedBase[i] = outCook;
    }
  }

  // Scattered toasted cookie crumbs around lower edge
  const crumbs = [[42, 138], [52, 143], [67, 146], [111, 144], [123, 139], [100, 147]];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.fill(0);

    // Subtle playful cookie bob / tilt
    const rock = Math.sin(f * Math.PI / 24);
    const dy = Math.round(rock * 1.8);
    const dx = Math.round(Math.sin(f * Math.PI / 24 + 1.2) * 1.0);
    for (let y = 18; y < 146; y++) {
      const sy = y + dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 16; x < 148; x++) {
        const sx = x + dx;
        if (sx < 0 || sx >= N) continue;
        const c = outlinedBase[sy * N + sx];
        if (c) out[y * N + x] = c;
      }
    }

    // Scattered crumbs resting steadily below
    for (let i = 0; i < crumbs.length; i++) {
      const [kx, ky] = crumbs[i];
      put(out, kx, ky, doughR[i % 2 ? 4 : 3]);
      put(out, kx + 1, ky, doughR[2]);
      put(out, kx, ky + 1, outCook);
    }

    // Traveling warm golden specular sweep over chocolate chunks
    const sweep = 32 + ((f * 2.2) % 106);
    for (let i = 0; i < chGlints.length; i++) {
      const [gx, gy] = chGlints[i];
      const dist = Math.abs(gx - sweep);
      if (dist < 14) {
        put(out, gx - dx, gy - dy, dist < 7 ? col("#ffffff") : chipR[6]);
        if (dist < 6) {
          put(out, gx - dx - 1, gy - dy, chipR[6]); put(out, gx - dx + 1, gy - dy, chipR[6]);
          put(out, gx - dx, gy - dy - 1, chipR[6]); put(out, gx - dx, gy - dy + 1, chipR[6]);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_choco_chip_cookie_hi;
}
]);
