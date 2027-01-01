window.pixelBatch("8941-hi",[
function(){
const veh_commuter_train_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(ab + (((b >> 16) & 255) - ab) * t) << 16) |
      (Math.round(ag + (((b >> 8) & 255) - ag) * t) << 8) |
      Math.round(ar + ((b & 255) - ar) * t)) >>> 0;
  };
  const ramp = (...cs) => cs.map(hex);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, d = 0.35) => {
    const i = Math.floor(clamp(v, 0, 0.999) * r.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d);
    return r[clamp(i, 0, r.length - 1)];
  };

  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) buf[y * N + x] = c;
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function fillPoly(buf, p, fn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const [x, y] of p) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    for (let y = Math.max(3, Math.floor(y0)); y <= Math.min(N - 4, Math.ceil(y1)); y++) {
      for (let x = Math.max(3, Math.floor(x0)); x <= Math.min(N - 4, Math.ceil(x1)); x++) {
        if (inPoly(p, x + 0.5, y + 0.5)) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) buf[y * N + x] = c;
        }
      }
    }
  }
  function line(buf, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n);
      const y = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) {
        put(buf, x + dx - h, y + dy - h, typeof c === "function" ? c(x + dx, y + dy) : c);
      }
    }
  }
  function disc(buf, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) put(buf, x, y, c);
        }
      }
    }
  }

  const steelTop = ramp("#8b99b0", "#a6b4c9", "#c2cee0", "#dce6f2", "#f2f7fd");
  const steelSide = ramp("#515c74", "#6b7891", "#8896af", "#a7b4cb", "#c8d4e6");
  const steelFront = ramp("#66738c", "#8190aa", "#9eabbf", "#bcc9dc", "#dde7f5");
  const greenR = ramp("#16593a", "#1f854d", "#34ad5c", "#58cf70", "#8de88c");
  const glassR = ramp("#172038", "#233659", "#375680", "#5d87b0", "#9cc5e3");
  const roofR = ramp("#4b5369", "#636d85", "#818ca4", "#a3aec4");
  const darkMetal = ramp("#1f1e2e", "#323146", "#4b4b63", "#6b6e87");
  const gravelR = ramp("#493e42", "#625357", "#7d6d70", "#9c8b8d");
  const tieR = ramp("#3a2826", "#543a33", "#6e4e43");
  const railR = ramp("#4e586b", "#7f8da3", "#b8c7dc", "#e8f1fa");
  const ledAmber = hex("#ffc247");
  const ledBright = hex("#fff1a6");
  const tailRed = hex("#e63946");
  const tailDark = hex("#7a1b2b");
  const inkD = hex("#1e1a2c");
  const inkM = hex("#36374e");
  const inkL = hex("#58637d");

  // Ballast track bed (angled isometric)
  const bedTop = [[16, 128], [108, 86], [148, 102], [58, 145]];
  const bedSide = [[16, 128], [58, 145], [58, 150], [16, 134]];
  const bedRight = [[58, 145], [148, 102], [148, 108], [58, 150]];
  fillPoly(tmp, bedTop, (x, y) => {
    const n = hash(x, y) * 0.7 + hash(x >> 1, y >> 1) * 0.3;
    const shade = 0.25 + (148 - y) * 0.008;
    return pick(gravelR, n * 0.6 + shade * 0.4, x, y, 0.2);
  });
  fillPoly(tmp, bedSide, (x, y) => pick(gravelR, 0.15 + hash(x, y) * 0.25, x, y));
  fillPoly(tmp, bedRight, (x, y) => pick(gravelR, 0.28 + hash(x, y) * 0.3, x, y));

  // Wooden sleepers
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const bx = 24 + t * 92;
    const by = 128 - t * 40;
    const sleeper = [[bx, by], [bx + 26, by + 11], [bx + 21, by + 14], [bx - 5, by + 3]];
    fillPoly(tmp, sleeper, (x, y) => {
      const grain = hash(x, y) * 0.25 + ((y & 1) ? 0.1 : -0.05);
      return pick(tieR, 0.45 + grain, x, y);
    });
  }
  // Steel rails
  for (const [ox, oy] of [[31, 132], [47, 139]]) {
    line(tmp, ox - 7, oy + 3, ox + 96, oy - 44, railR[0], 3);
    line(tmp, ox - 7, oy + 2, ox + 96, oy - 45, railR[1], 2);
    line(tmp, ox - 7, oy + 1, ox + 96, oy - 46, railR[3], 1);
  }
  // Cast shadow on track under train
  const shadowPoly = [[26, 124], [116, 86], [139, 98], [52, 139]];
  fillPoly(tmp, shadowPoly, (x, y) => {
    const c = tmp[y * N + x];
    return c ? mix(c, inkD, 0.58) : 0;
  });

  // Underframe & bogies
  const skirtPoly = [[29, 108], [67, 125], [138, 93], [138, 86], [67, 118], [29, 101]];
  fillPoly(tmp, skirtPoly, (x, y) => {
    const dx = x - 67;
    const face = dx < 0 ? 0.18 : 0.34;
    const rib = ((x + y) % 5 === 0) ? -0.1 : 0;
    return pick(darkMetal, face + rib + hash(x, y) * 0.1, x, y);
  });
  // Wheels on right side
  for (const [wx, wy] of [[81, 116], [96, 109], [118, 99], [130, 93]]) {
    disc(tmp, wx, wy, 5.5, 6.2, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      if (d > 0.78) return darkMetal[0];
      if (d > 0.45) return steelSide[2];
      return darkMetal[2];
    });
    disc(tmp, wx - 1, wy - 1, 2.5, 2.8, steelSide[4]);
  }
  // Front bogie edge & coupler
  fillPoly(tmp, [[38, 114], [52, 120], [52, 126], [38, 120]], (x, y) => pick(darkMetal, 0.25 + (y < 118 ? 0.2 : 0), x, y));
  fillPoly(tmp, [[42, 119], [48, 122], [47, 126], [41, 123]], steelSide[1]);

  // Main car roof
  const roofPoly = [[31, 56], [100, 29], [135, 42], [68, 69]];
  fillPoly(tmp, roofPoly, (x, y) => {
    const t = clamp((69 - y) / 40, 0, 1);
    const panel = (((x + y * 2) % 14) === 0) ? -0.12 : 0;
    return pick(roofR, 0.38 + t * 0.46 + panel, x, y, 0.3);
  });
  // Rounded roof bevel on front-right edge
  line(tmp, 68, 69, 135, 42, steelTop[3], 2);
  line(tmp, 31, 56, 68, 69, steelTop[4], 2);

  // Rooftop AC units (two crisp beveled boxes)
  for (const [ax, ay, aw, ah] of [[78, 43, 22, 9], [104, 34, 18, 8]]) {
    const acTop = [[ax, ay], [ax + aw, ay - aw * 0.4], [ax + aw + 11, ay - aw * 0.4 + 4], [ax + 11, ay + 4]];
    const acSide = [[ax + 11, ay + 4], [ax + aw + 11, ay - aw * 0.4 + 4], [ax + aw + 11, ay - aw * 0.4 + ah], [ax + 11, ay + ah]];
    const acFront = [[ax, ay], [ax + 11, ay + 4], [ax + 11, ay + ah], [ax, ay + ah - 4]];
    fillPoly(tmp, acTop, (x, y) => pick(steelTop, 0.72 + ((x + y) % 4 === 0 ? -0.12 : 0.04), x, y));
    fillPoly(tmp, acFront, (x, y) => pick(steelFront, 0.55 - (y - ay) * 0.03, x, y));
    fillPoly(tmp, acSide, (x, y) => {
      const vent = ((x - ax) % 4 === 1 && y > ay - 1) ? -0.25 : 0;
      return pick(steelSide, 0.46 + vent, x, y);
    });
    // Dark fan grille on top
    fillPoly(tmp, [[ax + 5, ay - 0.5], [ax + aw - 3, ay - aw * 0.4 + 3], [ax + aw + 3, ay - aw * 0.4 + 5.5], [ax + 11, ay + 2]], (x, y) => ((x + y) & 1) ? darkMetal[1] : darkMetal[0]);
  }

  // Right side body (stainless steel corrugated)
  const sidePoly = [[68, 69], [137, 41], [138, 86], [67, 118]];
  fillPoly(tmp, sidePoly, (x, y) => {
    const u = (x - 68) / 70;
    const topY = 69 - u * 28;
    const botY = 118 - u * 32;
    const v = (y - topY) / (botY - topY);
    const corr = (Math.floor(v * 20) % 2 === 0 && v > 0.56) ? -0.06 : 0;
    let light = 0.62 - v * 0.34 + Math.sin(u * Math.PI) * 0.08 + corr;
    if (v < 0.08) light += 0.25;
    if (v > 0.61 && v < 0.72) return pick(greenR, 0.65 - (v - 0.61) * 3.5 + corr, x, y, 0.25);
    if (v > 0.72 && v < 0.75) return pick(greenR, 0.85, x, y, 0.1);
    if (v > 0.14 && v < 0.20) return pick(greenR, 0.70 - u * 0.12, x, y, 0.2);
    return pick(steelSide, light, x, y, 0.32);
  });
  // Side doors (2 pairs) & glazed bays
  const sideFeatures = [
    { u0: 0.06, u1: 0.22, door: true },
    { u0: 0.27, u1: 0.45, door: false },
    { u0: 0.50, u1: 0.66, door: true },
    { u0: 0.71, u1: 0.90, door: false },
    { u0: 0.93, u1: 0.98, door: true }
  ];
  for (const ft of sideFeatures) {
    const xL = 68 + ft.u0 * 69, xR = 68 + ft.u1 * 69;
    const tL = 69 - ft.u0 * 28, tR = 69 - ft.u1 * 28;
    const bL = 118 - ft.u0 * 32, bR = 118 - ft.u1 * 32;
    if (ft.door) {
      const xm = (xL + xR) * 0.5, tm = (tL + tR) * 0.5, bm = (bL + bR) * 0.5;
      line(tmp, xL, tL + 5, xL, bL - 2, steelSide[0], 1);
      line(tmp, xR, tR + 5, xR, bR - 2, steelSide[0], 1);
      line(tmp, xm, tm + 5, xm, bm - 2, darkMetal[0], 1);
      // Narrow door glazing
      for (const [xa, xb, ta, tb, ba, bb] of [
        [xL + 2, xm - 1, tL, tm, bL, bm],
        [xm + 1, xR - 2, tm, tR, bm, bR]
      ]) {
        const wPoly = [[xa, ta + (ba - ta) * 0.24], [xb, tb + (bb - tb) * 0.24], [xb, tb + (bb - tb) * 0.56], [xa, ta + (ba - ta) * 0.56]];
        fillPoly(tmp, wPoly, (x, y) => {
          const refl = ((x * 0.8 + y) % 13) < 3 ? 0.35 : 0;
          return pick(glassR, 0.35 + refl, x, y, 0.2);
        });
      }
    } else {
      const wPoly = [[xL, tL + (bL - tL) * 0.24], [xR, tR + (bR - tR) * 0.24], [xR, tR + (bR - tR) * 0.56], [xL, tL + (bL - tL) * 0.56]];
      fillPoly(tmp, wPoly, (x, y) => {
        const u = (x - xL) / (xR - xL);
        const top = tL + (tR - tL) * u + (bL - tL) * 0.24;
        const v = (y - top) / 14;
        const glint = Math.abs(u * 1.4 + v - 0.85) < 0.16 ? 0.42 : 0;
        if (v < 0.15 || v > 0.88) return darkMetal[0];
        return pick(glassR, 0.28 + (1 - v) * 0.25 + glint, x, y, 0.22);
      });
      // Center mullion
      const xm = (xL + xR) * 0.5, tm = (tL + tR) * 0.5, bm = (bL + bR) * 0.5;
      line(tmp, xm, tm + (bm - tm) * 0.25, xm, tm + (bm - tm) * 0.55, darkMetal[1], 1);
      // Green accent stripe above glazed bay
      const sg = [[xL, tL + (bL - tL) * 0.16], [xR, tR + (bR - tR) * 0.16], [xR, tR + (bR - tR) * 0.21], [xL, tL + (bL - tL) * 0.21]];
      fillPoly(tmp, sg, greenR[3]);
    }
  }

  // Front cab face (iconic commuter train mask)
  const frontPoly = [[29, 58], [68, 69], [67, 118], [29, 101]];
  fillPoly(tmp, frontPoly, (x, y) => {
    const u = (x - 29) / 39;
    const topY = 58 + u * 11;
    const botY = 101 + u * 17;
    const v = (y - topY) / (botY - topY);
    if (v > 0.63 && v < 0.77) return pick(greenR, 0.72 - Math.abs(u - 0.35) * 0.45 - (v - 0.63) * 1.8, x, y, 0.25);
    if (v > 0.77 && v < 0.81) return pick(greenR, 0.86, x, y, 0.1);
    const val = 0.86 - v * 0.32 - Math.abs(u - 0.28) * 0.2;
    return pick(steelFront, val, x, y, 0.28);
  });

  // Dark recessed cab windshield mask
  const maskPoly = [[31, 63], [65, 73], [65, 93], [31, 83]];
  fillPoly(tmp, maskPoly, (x, y) => {
    const u = (x - 31) / 34;
    const topY = 63 + u * 10;
    const v = (y - topY) / 20;
    if (v < 0.08 || v > 0.92 || u < 0.05 || u > 0.95) return darkMetal[0];
    return darkMetal[1];
  });
  // Left & right sloped glass cab panes
  for (const [u0, u1] of [[0.09, 0.49], [0.54, 0.91]]) {
    const xL = 31 + u0 * 34, xR = 31 + u1 * 34;
    const tL = 63 + u0 * 10, tR = 63 + u1 * 10;
    const wp = [[xL, tL + 5], [xR, tR + 5], [xR, tR + 17], [xL, tL + 17]];
    fillPoly(tmp, wp, (x, y) => {
      const uu = (x - xL) / (xR - xL);
      const vv = (y - (tL + (tR - tL) * uu + 5)) / 12;
      const glare = Math.abs(uu * 1.1 + vv - 0.7) < 0.14 ? 0.55 : Math.abs(uu * 1.1 + vv - 1.05) < 0.07 ? 0.3 : 0;
      return pick(glassR, 0.22 + (1 - vv) * 0.32 + glare, x, y, 0.22);
    });
  }
  // Wipers
  line(tmp, 37, 83, 43, 74, inkD, 1);
  line(tmp, 53, 88, 59, 79, inkD, 1);
  // LED destination sign
  fillPoly(tmp, [[35, 65], [53, 70], [53, 73], [35, 68]], darkMetal[0]);
  line(tmp, 37, 67, 45, 69, ledAmber, 1);
  line(tmp, 47, 70, 51, 71, ledBright, 1);
  // Headlights & red taillights bezels
  for (const [hx, hy, c] of [[36, 89, ledBright], [58, 95, ledBright]]) {
    disc(tmp, hx, hy, 2.7, 2.4, darkMetal[0]);
    disc(tmp, hx, hy, 1.8, 1.6, c);
  }
  for (const [tx, ty] of [[34, 96], [60, 104]]) {
    disc(tmp, tx, ty, 2.1, 1.8, tailDark);
    disc(tmp, tx, ty, 1.2, 1.0, tailRed);
  }
  // Center front seam & grab handles
  line(tmp, 67.5, 69, 67, 118, steelSide[4], 1);
  line(tmp, 68.5, 69, 68, 118, inkM, 1);
  // Subtle green front badge
  fillPoly(tmp, [[45, 92], [51, 94], [51, 97], [45, 95]], greenR[2]);
  put(tmp, 48, 94, hex("#e8f8ed"));

  // Build static selective outline into base
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (tmp[i]) { base[i] = tmp[i]; continue; }
      const nL = tmp[i - 1], nR = tmp[i + 1], nU = tmp[i - N], nD = tmp[i + N];
      if (nL || nR || nU || nD) {
        base[i] = (y > 112 || (nU && !nD)) ? inkD : (nD && !nU && y < 65) ? inkL : inkM;
      }
    }
  }

  // Animated pantograph diamond helper
  function drawPanto(buf, lift, spark) {
    const px = 98, py = 35;
    const baseL = [px - 6, py + 3], baseR = [px + 6, py - 2];
    const kneeL = [px - 16, py - 11 - lift], kneeR = [px + 13, py - 14 - lift];
    const topL = [px - 12, py - 23 - lift * 1.4], topR = [px + 12, py - 27 - lift * 1.4];
    const panBarL = [px - 22, py - 21 - lift * 1.4], panBarR = [px + 20, py - 29 - lift * 1.4];
    // Outlined dark struts
    const drawStrut = (a, b) => {
      line(buf, a[0], a[1], b[0], b[1], inkD, 4);
      line(buf, a[0], a[1], b[0], b[1], steelSide[3], 2);
      line(buf, a[0], a[1] - 1, b[0], b[1] - 1, steelTop[4], 1);
    };
    drawStrut(baseL, [px - 1, py + 1]);
    drawStrut(baseR, [px + 1, py - 1]);
    drawStrut([px - 4, py + 1], kneeL);
    drawStrut([px + 2, py - 1], kneeR);
    drawStrut(kneeL, topL);
    drawStrut(kneeR, topR);
    drawStrut(topL, topR);
    drawStrut(panBarL, panBarR);
    // Collector shoe highlight
    line(buf, panBarL[0], panBarL[1] - 1, panBarR[0], panBarR[1] - 1, hex("#d9a959"), 1);
    // Mounting insulators
    disc(buf, baseL[0], baseL[1] + 2, 2.2, 2, hex("#c24b3a"));
    disc(buf, baseR[0], baseR[1] + 2, 2.2, 2, hex("#c24b3a"));
    if (spark > 0) {
      const sx = px, sy = py - 25 - Math.round(lift * 1.4);
      const r = Math.round(2 + spark * 5);
      for (let d = -r; d <= r; d++) {
        put(buf, sx + d, sy, Math.abs(d) < 2 ? hex("#ffffff") : hex("#ffe36e"));
        put(buf, sx, sy + d, Math.abs(d) < 2 ? hex("#ffffff") : hex("#7fd8ff"));
      }
      if (spark > 0.5) {
        put(buf, sx - 2, sy - 2, hex("#ffffff"));
        put(buf, sx + 2, sy + 2, hex("#ffe36e"));
        put(buf, sx + 2, sy - 2, hex("#7fd8ff"));
        put(buf, sx - 2, sy + 2, hex("#ffffff"));
      }
    }
  }

  function drawStar(buf, cx, cy, r, core, edge) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.max(1, Math.floor(r * 0.45)) ? core : edge;
      put(buf, cx + k, cy, c);
      put(buf, cx, cy + k, c);
    }
    if (r >= 4) {
      const d = Math.floor(r * 0.45);
      for (let k = -d; k <= d; k++) {
        put(buf, cx + k, cy + k, edge);
        put(buf, cx + k, cy - k, edge);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    out.set(base);
    const phase = (f / PERIOD) * Math.PI * 2;
    const pantoLift = Math.sin(phase) * 2.1 + Math.sin(phase * 2) * 0.6;
    const spark = f >= 14 && f <= 18 ? 1 - Math.abs(f - 16) / 3 : 0;
    drawPanto(out, pantoLift, spark);

    // Subtle gleaming headlight sweep & star glints
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    const glintR = f >= 4 && f <= 11 ? Math.round(Math.sin((f - 4) / 7 * Math.PI) * 7) : 0;
    const glintR2 = f >= 22 && f <= 29 ? Math.round(Math.sin((f - 22) / 7 * Math.PI) * 6) : 0;
    if (pulse > 0.4) {
      const glow = mix(ledAmber, hex("#ffffff"), pulse * 0.65);
      disc(out, 36, 89, 2.2, 2.0, glow);
      disc(out, 58, 95, 2.2, 2.0, glow);
    }
    if (glintR > 0) {
      drawStar(out, 36, 89, glintR, hex("#ffffff"), hex("#ffe675"));
      drawStar(out, 58, 95, Math.max(0, glintR - 2), hex("#ffffff"), hex("#ffe675"));
    }
    if (glintR2 > 0) {
      drawStar(out, 58, 95, glintR2, hex("#ffffff"), hex("#ffe675"));
    }
    // Gentle side body sheen glint moving along the car
    const shU = (f / PERIOD);
    if (shU > 0.1 && shU < 0.85) {
      const sx = Math.round(70 + shU * 62);
      const sy = Math.round(78 - shU * 24);
      line(out, sx, sy, sx - 6, sy + 16, mix(steelSide[4], hex("#ffffff"), 0.75), 1);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_commuter_train_hi;
},
function(){
const veh_mountain_bike_hi = (() => {
  const N = 164;
  const PERIOD = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const wheelBuf = new Uint32Array(N * N);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const ramp = (...cs) => cs.map(hex);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, d = 0.3) => {
    const i = Math.floor(clamp(v, 0, 0.999) * r.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d);
    return r[clamp(i, 0, r.length - 1)];
  };

  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) buf[y * N + x] = c;
  }
  function tube(buf, x0, y0, x1, y1, r, pal, d = 0.28) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const pad = Math.ceil(r + 2);
    const minX = Math.max(3, Math.floor(Math.min(x0, x1) - pad));
    const maxX = Math.min(N - 4, Math.ceil(Math.max(x0, x1) + pad));
    const minY = Math.max(3, Math.floor(Math.min(y0, y1) - pad));
    const maxY = Math.min(N - 4, Math.ceil(Math.max(y0, y1) + pad));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / (len * len), 0, 1);
        const px = x0 + dx * s, py = y0 + dy * s;
        const dist = Math.hypot(x - px, y - py);
        if (dist <= r) {
          const across = ((x - px) * nx + (y - py) * ny) / (r || 1);
          const z = Math.sqrt(Math.max(0, 1 - (dist / r) ** 2));
          const sx = across * nx, sy = across * ny;
          const lit = clamp(0.32 + z * 0.44 - sx * 0.35 - sy * 0.42, 0, 1);
          buf[y * N + x] = pick(pal, lit, x, y, d);
        }
      }
    }
  }
  function line(buf, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n);
      const y = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) put(buf, x + dx - h, y + dy - h, c);
    }
  }
  function disc(buf, cx, cy, rx, ry, fn) {
    for (let y = Math.max(3, Math.floor(cy - ry - 1)); y <= Math.min(N - 4, Math.ceil(cy + ry + 1)); y++) {
      for (let x = Math.max(3, Math.floor(cx - rx - 1)); x <= Math.min(N - 4, Math.ceil(cx + rx + 1)); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) buf[y * N + x] = c;
        }
      }
    }
  }

  const redR = ramp("#5c0f1e", "#8f1927", "#c4292e", "#e84a3d", "#ff7a5e", "#ffb899");
  const tireR = ramp("#181724", "#282838", "#3d3f52", "#585b70");
  const rimR = ramp("#2e3247", "#535b75", "#8691ad", "#c2cee3");
  const chromeR = ramp("#4a536b", "#7a86a1", "#b0bdd4", "#e3ecf7", "#ffffff");
  const goldR = ramp("#6b4616", "#a87022", "#d9a23b", "#f7d472");
  const saddleR = ramp("#1f1724", "#352836", "#544150", "#7a6170");
  const inkR = hex("#301320");
  const inkD = hex("#181421");
  const inkL = hex("#593a47");

  const rWX = 41, rWY = 104;
  const fWX = 123, fWY = 104;
  const bbX = 72, bbY = 103;
  const seatTopX = 59, seatTopY = 58;
  const headTopX = 107, headTopY = 53;
  const headBotX = 111, headBotY = 67;

  // Frame layer (drawn static once, composited over rear wheel spokes, under foreground details)
  const frameRaw = new Uint32Array(N * N);
  // Subtle seat post & suspension stanchions
  tube(frameRaw, seatTopX, seatTopY, 55, 45, 2.3, chromeR);
  // Handlebar stem & bars
  tube(frameRaw, headTopX, headTopY, 105, 44, 2.8, tireR);
  tube(frameRaw, 105, 44, 114, 41, 2.6, tireR);
  tube(frameRaw, 96, 40, 105, 44, 2.2, chromeR);
  tube(frameRaw, 91, 38, 99, 41, 3.0, redR); // rubber grip accent
  tube(frameRaw, 111, 41, 119, 39, 3.0, tireR); // front grip
  line(frameRaw, 114, 43, 121, 49, chromeR[2], 2); // brake lever

  // Suspension fork (gold stanchion + red lowers)
  tube(frameRaw, headBotX, headBotY, 116, 82, 2.4, goldR);
  tube(frameRaw, 116, 81, fWX, fWY, 3.3, redR);

  // Rear triangle stays
  tube(frameRaw, rWX, rWY, bbX, bbY, 2.5, redR);
  tube(frameRaw, rWX, rWY, seatTopX + 2, seatTopY + 5, 2.2, redR);

  // Main diamond hydroformed red tubes
  tube(frameRaw, bbX, bbY, seatTopX, seatTopY, 3.6, redR);
  tube(frameRaw, bbX, bbY, headBotX, headBotY - 2, 4.1, redR);
  tube(frameRaw, seatTopX + 1, seatTopY + 4, headTopX, headTopY + 2, 3.5, redR);
  // Head tube
  tube(frameRaw, headTopX, headTopY - 2, headBotX, headBotY + 1, 4.4, redR);
  // Crisp white sporty decal stripe along downtube
  line(frameRaw, 79, 96, 104, 71, hex("#fff5ea"), 2);
  line(frameRaw, 80, 97, 105, 72, redR[4], 1);
  // Frame weld collars & head badge
  disc(frameRaw, headTopX + 1, headTopY + 2, 3, 2, chromeR[3]);
  disc(frameRaw, headBotX, headBotY - 1, 3, 2, chromeR[2]);
  line(frameRaw, headTopX + 4, headTopY + 4, headBotX + 3, headBotY - 2, hex("#ffd666"), 1);

  // Sporty sculpted saddle
  disc(frameRaw, 54, 44, 13, 4.2, (x, y, u, v) => {
    const lit = clamp(0.65 - v * 0.6 - u * 0.25, 0, 1);
    return pick(saddleR, lit, x, y, 0.25);
  });
  disc(frameRaw, 45, 42, 6, 3.5, (x, y, u, v) => pick(saddleR, 0.6 - v * 0.5, x, y, 0.2));
  line(frameRaw, 46, 40, 62, 42, saddleR[3], 1);

  // Brake cables curving cleanly
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const cx = 115 + Math.sin(t * Math.PI) * 7 - t * 6;
    const cy = 44 + t * 26;
    put(frameRaw, cx, cy, tireR[1]);
  }
  // Bottle cage & tiny red/white bidon
  tube(frameRaw, 86, 80, 93, 73, 4.2, ramp("#6b748c", "#a3b0c9", "#dde5f2", "#ffffff"));
  tube(frameRaw, 93, 73, 95, 70, 2.2, redR);

  // Rear derailleur & upper/lower drive chain
  line(frameRaw, rWX, rWY - 3, bbX, bbY - 6, chromeR[1], 1);
  line(frameRaw, rWX, rWY + 4, bbX, bbY + 7, chromeR[0], 1);
  disc(frameRaw, rWX - 1, rWY + 9, 2.5, 2.5, chromeR[2]);

  // Subtle selective outline around static frame layer
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (frameRaw[i]) { base[i] = frameRaw[i]; continue; }
      if (frameRaw[i - 1] || frameRaw[i + 1] || frameRaw[i - N] || frameRaw[i + N]) {
        base[i] = y > 90 ? inkR : y < 50 ? inkL : inkD;
      }
    }
  }

  function drawWheel(buf, cx, cy, angle) {
    const R_OUT = 27.5, R_TIRE = 22.8, R_RIM = 20.0;
    // Ground contact shadow ellipse just underneath wheel
    for (let sx = -18; sx <= 18; sx++) {
      const alpha = 1 - Math.abs(sx) / 18;
      if (alpha > 0.25) put(buf, cx + sx, cy + 30, alpha > 0.65 ? hex("#3d445c") : hex("#5e6782"));
    }
    // 14 crisp spinning metallic spokes
    for (let k = 0; k < 14; k++) {
      const a = angle + (k * Math.PI * 2) / 14;
      const x1 = cx + Math.cos(a) * (R_RIM - 0.5);
      const y1 = cy + Math.sin(a) * (R_RIM - 0.5);
      line(buf, cx, cy, x1, y1, k % 2 ? chromeR[2] : chromeR[3], 1);
    }
    // Brake rotor disc inside hub
    disc(buf, cx, cy, 8.2, 8.2, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      if (d < 0.56) return 0;
      const hole = Math.sin(Math.atan2(v, u) * 8 - angle * 8) > 0.65 && d > 0.66 && d < 0.88;
      if (hole) return 0;
      return pick(chromeR, 0.55 - v * 0.2, x, y, 0.15);
    });
    // Tire + knobs + alloy rim + red rim tape accent
    for (let y = Math.floor(cy - 31); y <= Math.ceil(cy + 31); y++) {
      for (let x = Math.floor(cx - 31); x <= Math.ceil(cx + 31); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R_OUT + 2.8 || d < R_RIM - 1.5) continue;
        const ang = Math.atan2(dy, dx);
        const tread = Math.cos((ang - angle) * 20) > 0.35 ? 1.8 : 0;
        const outer = R_OUT + tread;
        if (d > outer) continue;
        if (d >= outer - 1.05 || (d < R_RIM - 0.2 && d >= R_RIM - 1.1)) {
          buf[y * N + x] = inkD;
        } else if (d > R_TIRE) {
          const band = (d - R_TIRE) / (R_OUT - R_TIRE);
          const lit = clamp(0.32 - (dy / outer) * 0.4 + Math.sin(band * Math.PI) * 0.25 - (dx / outer) * 0.1, 0, 1);
          buf[y * N + x] = pick(tireR, lit, x, y, 0.22);
        } else if (d > R_RIM) {
          const accent = Math.abs(d - (R_TIRE - 0.9)) < 0.65 && Math.cos((ang - angle) * 2) > 0.72;
          buf[y * N + x] = accent ? redR[4] : pick(rimR, 0.5 - (dy / R_TIRE) * 0.38, x, y, 0.25);
        }
      }
    }
    // Hub
    disc(buf, cx, cy, 4.2, 4.2, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      if (d > 0.85) return inkD;
      return pick(chromeR, 0.65 - v * 0.4 - u * 0.2, x, y, 0.1);
    });
    put(buf, cx - 1, cy - 1, hex("#ffffff"));
  }

  function drawCrankAndPedals(buf, angle) {
    // Chainring gear teeth
    for (let y = bbY - 12; y <= bbY + 12; y++) {
      for (let x = bbX - 12; x <= bbX + 12; x++) {
        const dx = x - bbX, dy = y - bbY;
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        const teeth = Math.cos((a - angle) * 14) > 0.2 ? 1.3 : 0;
        if (d <= 9.6 + teeth && d >= 3.2) {
          const cut = Math.sin((a - angle) * 5) > 0.35 && d > 4.6 && d < 7.6;
          if (!cut) buf[y * N + x] = d > 9.0 + teeth ? inkD : pick(chromeR, 0.45 - (dy / 10) * 0.35, x, y, 0.2);
        }
      }
    }
    // Far pedal arm
    const p2x = bbX + Math.cos(angle + Math.PI) * 15;
    const p2y = bbY + Math.sin(angle + Math.PI) * 15;
    tube(buf, bbX, bbY, p2x, p2y, 1.9, chromeR);
    disc(buf, p2x, p2y, 4.6, 2.0, tireR[1]);
    // Near pedal arm
    const p1x = bbX + Math.cos(angle) * 15;
    const p1y = bbY + Math.sin(angle) * 15;
    tube(buf, bbX, bbY, p1x, p1y, 2.1, chromeR);
    disc(buf, p1x, p1y, 5.2, 2.2, (x, y, u, v) => v < 0 ? tireR[3] : tireR[0]);
    put(buf, p1x, p1y, goldR[3]); // amber reflector dot
    disc(buf, bbX, bbY, 3.3, 3.3, inkD);
    disc(buf, bbX, bbY, 2.0, 2.0, chromeR[3]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const angle = (f / PERIOD) * Math.PI * 2;
    const bounce = Math.round(Math.sin(angle * 2) * 1.1);
    wheelBuf.fill(0);
    drawWheel(wheelBuf, rWX, rWY, angle);
    drawWheel(wheelBuf, fWX, fWY, angle);
    // Composite bike frame over wheels with subtle lively vertical suspension bounce
    for (let y = 0; y < N; y++) {
      const sy = y - bounce;
      if (sy < 0 || sy >= N) continue;
      const sr = sy * N, dr = y * N;
      for (let x = 0; x < N; x++) {
        const c = base[sr + x];
        if (c) wheelBuf[dr + x] = c;
      }
    }
    // Draw spinning crankset & pedals over frame
    drawCrankAndPedals(wheelBuf, angle);
    out.set(wheelBuf);

    // Subtle crisp speed breeze streaks behind rear wheel (staying inside safe margins)
    const s1 = (f * 2) % 10;
    const s2 = ((f * 2) + 5) % 10;
    if (s1 < 7) line(out, 21 - s1, 78, 16 - s1, 78, hex("#b6cce3"), 1);
    if (s2 < 7) line(out, 20 - s2, 92, 15 - s2, 92, hex("#d6e4f2"), 1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_mountain_bike_hi;
},
function(){
const veh_fishing_boat_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const boat = new Uint32Array(N * N);
  const raw = new Uint32Array(N * N);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const ramp = (...cs) => cs.map(hex);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, d = 0.3) => {
    const i = Math.floor(clamp(v, 0, 0.999) * r.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d);
    return r[clamp(i, 0, r.length - 1)];
  };

  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) buf[y * N + x] = c;
  }
  function inPoly(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function fillPoly(buf, p, fn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const [x, y] of p) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    for (let y = Math.max(3, Math.floor(y0)); y <= Math.min(N - 4, Math.ceil(y1)); y++) {
      for (let x = Math.max(3, Math.floor(x0)); x <= Math.min(N - 4, Math.ceil(x1)); x++) {
        if (inPoly(p, x + 0.5, y + 0.5)) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) buf[y * N + x] = c;
        }
      }
    }
  }
  function line(buf, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n);
      const y = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) put(buf, x + dx - h, y + dy - h, c);
    }
  }
  function disc(buf, cx, cy, rx, ry, fn) {
    for (let y = Math.max(3, Math.floor(cy - ry - 1)); y <= Math.min(N - 4, Math.ceil(cy + ry + 1)); y++) {
      for (let x = Math.max(3, Math.floor(cx - rx - 1)); x <= Math.min(N - 4, Math.ceil(cx + rx + 1)); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) buf[y * N + x] = c;
        }
      }
    }
  }

  const hullWhite = ramp("#7f92b3", "#a9bdd9", "#d4e2f2", "#eef5fc", "#ffffff");
  const hullBlue = ramp("#16396b", "#205499", "#2f75c4", "#549be0");
  const keelRed = ramp("#6e1a27", "#9e2531", "#cc3b3b", "#f06254");
  const woodR = ramp("#4a291a", "#6e3f26", "#995c36", "#c4804c", "#e0a56d");
  const glassR = ramp("#182842", "#29466e", "#4473a3", "#7cb2d9", "#c8ebff");
  const flagR = ramp("#8f1e19", "#c9381f", "#f06424", "#ff9e3d");
  const tireR = ramp("#1d1c29", "#343447", "#505269");
  const waterR = ramp("#0f3366", "#18508f", "#2472b8", "#3e9be0", "#73c5f5", "#baeaff", "#f2fcff");
  const inkD = hex("#192138");
  const inkM = hex("#314266");
  const inkL = hex("#53698f");

  // Mast, yardarm & rigging cables
  line(raw, 76, 82, 76, 28, woodR[0], 5);
  line(raw, 76, 82, 76, 28, woodR[2], 3);
  line(raw, 75, 82, 75, 29, woodR[4], 1);
  // Crossbeam & pulley
  line(raw, 61, 43, 94, 43, woodR[0], 4);
  line(raw, 61, 43, 94, 43, woodR[3], 2);
  // Masthead lantern
  disc(raw, 76, 26, 3.2, 3.5, hex("#d99a32"));
  disc(raw, 76, 26, 2.0, 2.2, hex("#fff0a6"));
  // Stays
  line(raw, 76, 33, 132, 79, inkM, 1);
  line(raw, 76, 33, 35, 82, inkM, 1);
  // Exhaust smokestack
  fillPoly(raw, [[60, 52], [68, 52], [68, 69], [60, 69]], (x, y) => pick(keelRed, 0.25 + (68 - x) * 0.08, x, y));
  fillPoly(raw, [[59, 51], [69, 51], [69, 54], [59, 54]], hullWhite[0]);
  line(raw, 60, 58, 68, 58, hullWhite[3], 1);

  // Wheelhouse cabin
  fillPoly(raw, [[52, 65], [96, 65], [100, 95], [50, 95]], (x, y) => {
    const shade = 0.72 - (y - 65) * 0.008 - (x > 84 ? 0.16 : 0);
    const seam = (x === 70) ? -0.18 : 0;
    return pick(hullWhite, shade + seam, x, y, 0.25);
  });
  // Blue stripe around cabin
  fillPoly(raw, [[51, 86], [99, 86], [100, 91], [50, 91]], (x, y) => pick(hullBlue, 0.65 - (y - 86) * 0.06, x, y));
  // Wooden cabin roof eaves
  fillPoly(raw, [[48, 61], [99, 61], [102, 66], [47, 66]], (x, y) => pick(hullBlue, y < 63 ? 0.8 : 0.45, x, y));
  line(raw, 49, 62, 98, 62, hullBlue[3], 1);
  // Cabin windows (front angled & side)
  fillPoly(raw, [[76, 70], [93, 70], [95, 81], [76, 81]], (x, y) => {
    const glare = Math.abs((x - 76) + (y - 70) - 9) < 3 ? 0.4 : 0;
    return pick(glassR, 0.32 + (81 - y) * 0.03 + glare, x, y, 0.2);
  });
  fillPoly(raw, [[56, 70], [69, 70], [69, 81], [56, 81]], (x, y) => {
    const glare = Math.abs((x - 56) + (y - 70) - 6) < 2.2 ? 0.38 : 0;
    return pick(glassR, 0.28 + (81 - y) * 0.03 + glare, x, y, 0.2);
  });
  line(raw, 76, 70, 93, 70, inkD, 1);
  line(raw, 56, 70, 69, 70, inkD, 1);
  line(raw, 84, 70, 84, 81, inkD, 1);
  // Wooden cabin door
  fillPoly(raw, [[70, 72], [75, 72], [75, 92], [70, 92]], woodR[2]);
  put(raw, 74, 82, hex("#ffd66b"));
  // Life preserver ring on side of cabin
  disc(raw, 59, 89, 5.2, 5.2, (x, y, u, v) => {
    const d = Math.hypot(u, v);
    if (d < 0.42 || d > 1) return 0;
    const stripe = Math.abs(u) < 0.22 || Math.abs(v) < 0.22;
    return stripe ? keelRed[2] : hullWhite[4];
  });

  // Main planked boat hull (white upper, blue band, red lower waterline)
  const hullPoly = [[26, 84], [52, 92], [112, 91], [140, 78], [131, 114], [108, 121], [44, 121], [31, 112]];
  fillPoly(raw, hullPoly, (x, y) => {
    const u = (x - 26) / 114;
    const sheer = 84 + Math.sin(u * Math.PI) * 9 - u * 6;
    const v = (y - sheer) / (121 - sheer);
    const plank = (Math.floor((y - sheer) / 4.5) % 2 === 0 && Math.abs((y - sheer) % 4.5) < 0.65) ? -0.14 : 0;
    const wood = (hash(x >> 2, y) - 0.5) * 0.1;
    const curveLit = 0.72 - v * 0.34 + (u < 0.25 ? -0.12 : 0);
    if (v < 0.10) return pick(woodR, 0.7 - u * 0.15, x, y, 0.2); // teak gunwale rail
    if (v < 0.46) return pick(hullWhite, curveLit + plank + wood, x, y, 0.28);
    if (v < 0.60) return pick(hullBlue, 0.72 - (v - 0.46) * 2.2 + plank, x, y, 0.22);
    if (v < 0.76) return pick(hullWhite, 0.56 + plank, x, y, 0.2);
    return pick(keelRed, 0.65 - (v - 0.76) * 1.4 + plank, x, y, 0.25);
  });
  // Bow anchor hawsehole & brass portholes
  disc(raw, 123, 94, 2.8, 2.6, inkD);
  disc(raw, 123, 94, 1.4, 1.3, woodR[3]);
  for (const px of [44, 62]) {
    disc(raw, px, 100, 3.2, 3.2, hex("#c48e32"));
    disc(raw, px, 100, 2.0, 2.0, glassR[2]);
    put(raw, px - 1, 99, glassR[4]);
  }
  // Rubber tire fenders hanging off side
  for (const fx of [78, 94, 109]) {
    disc(raw, fx, 105, 3.5, 4.4, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      if (d < 0.36) return hullBlue[1];
      return pick(tireR, 0.45 - v * 0.35 - u * 0.2, x, y, 0.15);
    });
  }
  // Wooden coiled fishing rope on bow deck
  for (let i = 0; i < 4; i++) line(raw, 108, 88 - i, 122, 85 - i, i % 2 ? woodR[3] : woodR[4], 1);

  // Boat selective outline
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (raw[i]) { boat[i] = raw[i]; continue; }
      if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
        boat[i] = y > 105 ? inkD : y < 58 ? inkL : inkM;
      }
    }
  }

  function drawWaveBand(buf, f, baseY, amp, freq, phaseOff, front) {
    const phase = (f / PERIOD) * Math.PI * 2 + phaseOff;
    for (let x = 18; x <= 146; x++) {
      const edgeFade = Math.pow(Math.sin(((x - 18) / 128) * Math.PI), 0.35);
      const crest = Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 1.9 - phase * 1.3) * (amp * 0.35);
      const topY = Math.round(baseY + crest);
      const botY = Math.round(134 + edgeFade * (front ? 12 : 4));
      for (let y = topY; y <= botY; y++) {
        if (y < 4 || y >= N - 4) continue;
        // Rounded left/right pill boundary matching vignette wave dish
        const u = (x - 82) / 64;
        const maxBot = 132 + Math.sqrt(Math.max(0, 1 - u * u)) * 13;
        if (y > maxBot) continue;
        const dy = y - topY;
        let c;
        if (dy === 0) c = inkM;
        else if (dy <= 2 + (crest < -1.5 ? 2 : 0)) c = dy === 1 ? waterR[6] : waterR[5];
        else if (dy <= 5 && ((x + f) % 5 < 3)) c = waterR[4];
        else {
          const depth = clamp(dy / 26, 0, 1);
          const ripple = Math.sin(x * 0.22 + y * 0.55 + phase) * 0.08;
          c = pick(waterR, (front ? 0.52 : 0.36) - depth * 0.36 + ripple, x, y, 0.28);
        }
        if (y >= maxBot - 1.2) c = inkD;
        buf[y * N + x] = c;
      }
      // Crisp floating foam droplet near crest peaks
      if (front && crest < -amp * 0.7 && ((x + f) % 7 === 0)) {
        put(buf, x, topY - 2, waterR[6]);
      }
    }
  }

  function drawFlag(buf, fx, fy, f) {
    const phase = (f / PERIOD) * Math.PI * 2;
    const len = 27;
    for (let dx = 0; dx < len; dx++) {
      const t = dx / len;
      const sway = Math.sin(t * 4.8 - phase * 2) * (1.2 + t * 4.2);
      const halfH = Math.max(1, (1 - t * 0.62) * 6.5);
      const cy = fy + sway;
      for (let y = Math.floor(cy - halfH - 1); y <= Math.ceil(cy + halfH + 1); y++) {
        const d = Math.abs(y - cy);
        if (d > halfH + 1) continue;
        if (d > halfH) { put(buf, fx + dx, y, inkD); continue; }
        const fold = Math.cos(t * 4.8 - phase * 2) * 0.24;
        const stripe = d < 1.2 ? 0.16 : 0;
        put(buf, fx + dx, y, pick(flagR, 0.62 - (y - cy) / 14 + fold + stripe, fx + dx, y, 0.22));
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const phase = (f / PERIOD) * Math.PI * 2;
    out.fill(0);

    // Back ocean waves
    drawWaveBand(out, f, 111, 3.8, 0.13, 0, false);

    // Gently bobbing & slightly pitching boat
    const bobY = Math.round(Math.sin(phase) * 3.2);
    const tilt = Math.sin(phase - 0.7) * 0.048;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const pivX = 82, pivY = 98;
    for (let y = 12; y < N - 12; y++) {
      for (let x = 14; x < N - 14; x++) {
        const dx = x - pivX, dy = y - (pivY + bobY);
        const sx = Math.round(pivX + dx * ct + dy * st);
        const sy = Math.round(pivY - dx * st + dy * ct);
        if (sx >= 0 && sx < N && sy >= 0 && sy < N) {
          const c = boat[sy * N + sx];
          if (c) out[y * N + x] = c;
        }
      }
    }

    // Animated flapping orange pennant attached to bobbing mast top
    const mastTopX = 76 + Math.round(-60 * st);
    const mastTopY = 34 + bobY;
    drawFlag(out, mastTopX - 2, mastTopY, f);

    // Subtle lantern blink
    const glow = 0.5 + 0.5 * Math.sin(phase * 2);
    if (glow > 0.6) {
      const lx = 76 + Math.round(-70 * st), ly = 26 + bobY;
      put(out, lx, ly - 3, hex("#fff5b8"));
      put(out, lx - 3, ly, hex("#fff5b8"));
      put(out, lx + 3, ly, hex("#fff5b8"));
    }

    // Foreground churning wave crest & splash sparkles
    drawWaveBand(out, f, 119, 4.5, 0.11, 1.9, true);
    for (let i = 0; i < 4; i++) {
      const sp = (f + i * 12) % PERIOD;
      if (sp < 12) {
        const t = sp / 12;
        const sx = Math.round(130 - i * 24 + t * 8);
        const sy = Math.round(115 - Math.sin(t * Math.PI) * 9);
        put(out, sx, sy, waterR[6]);
        if (t < 0.7) put(out, sx + 1, sy, waterR[5]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_fishing_boat_hi;
},
function(){
const veh_sail_yacht_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hullCache = new Uint32Array(N * N);
  const hullRaw = new Uint32Array(N * N);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const ramp = (...cs) => cs.map(hex);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, d = 0.28) => {
    const i = Math.floor(clamp(v, 0, 0.999) * r.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d);
    return r[clamp(i, 0, r.length - 1)];
  };
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) buf[y * N + x] = c;
  }
  function inPoly(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function fillPoly(buf, p, fn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const [x, y] of p) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    for (let y = Math.max(3, Math.floor(y0)); y <= Math.min(N - 4, Math.ceil(y1)); y++) {
      for (let x = Math.max(3, Math.floor(x0)); x <= Math.min(N - 4, Math.ceil(x1)); x++) {
        if (inPoly(p, x + 0.5, y + 0.5)) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) buf[y * N + x] = c;
        }
      }
    }
  }
  function line(buf, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n);
      const y = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) put(buf, x + dx - h, y + dy - h, c);
    }
  }

  const sailWhite = ramp("#9db2d1", "#c5d6eb", "#e3eef9", "#f5faff", "#ffffff");
  const hullBlue = ramp("#113469", "#1d529e", "#2d76cc", "#57a3eb");
  const goldR = ramp("#8f5d1a", "#c9922c", "#f0c854", "#fff0a6");
  const teakR = ramp("#663c20", "#8c5630", "#b87644", "#d99d66");
  const stripeRed = ramp("#8c1e2e", "#cf363c", "#f26152");
  const mastR = ramp("#3b4459", "#6a7894", "#a3b4cc", "#e3edf7");
  const waterR = ramp("#103e73", "#1b61a6", "#2a8cd1", "#54b4ed", "#8fd7fc", "#cbf0ff", "#ffffff");
  const inkD = hex("#182542");
  const inkM = hex("#324b78");
  const inkL = hex("#617ea8");

  // Hull + cabin coachroof pre-render
  fillPoly(hullRaw, [[56, 100], [108, 100], [116, 109], [48, 109]], (x, y) => pick(sailWhite, 0.72 - (y - 100) * 0.04, x, y));
  fillPoly(hullRaw, [[64, 102], [90, 102], [93, 106], [64, 106]], hex("#244c7a"));
  line(hullRaw, 65, 103, 89, 103, hex("#8fd0f5"), 1);

  const hullPoly = [[26, 108], [62, 109], [118, 108], [142, 102], [134, 118], [116, 125], [40, 125], [29, 118]];
  fillPoly(hullRaw, hullPoly, (x, y) => {
    const u = (x - 26) / 116;
    const topY = 108 - Math.max(0, u - 0.78) * 28;
    const v = (y - topY) / (125 - topY);
    if (v < 0.14) return pick(teakR, 0.65 - u * 0.15, x, y, 0.2); // teak deck rim
    if (v < 0.26) return pick(goldR, 0.75 - (v - 0.14) * 2, x, y, 0.15); // crisp sheerline
    if (v < 0.66) return pick(sailWhite, 0.85 - (v - 0.26) * 0.55 - (u < 0.22 ? 0.15 : 0), x, y, 0.2);
    if (v < 0.76) return pick(stripeRed, 0.75, x, y, 0.15);
    return pick(hullBlue, 0.75 - (v - 0.76) * 1.4, x, y, 0.22);
  });
  // Aluminum mast & boom
  line(hullRaw, 84, 108, 84, 24, mastR[0], 4);
  line(hullRaw, 84, 108, 84, 24, mastR[2], 2);
  line(hullRaw, 83, 107, 83, 25, mastR[3], 1);
  line(hullRaw, 84, 96, 129, 95, mastR[0], 3);
  line(hullRaw, 84, 95, 129, 94, mastR[3], 1);
  // Stays
  line(hullRaw, 84, 26, 138, 102, inkL, 1);
  line(hullRaw, 84, 26, 30, 107, inkL, 1);

  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (hullRaw[i]) { hullCache[i] = hullRaw[i]; continue; }
      if (hullRaw[i - 1] || hullRaw[i + 1] || hullRaw[i - N] || hullRaw[i + N]) {
        hullCache[i] = y > 114 ? inkD : y < 50 ? inkL : inkM;
      }
    }
  }

  function drawSail(buf, x0, y0, x1, y1, x2, y2, puff, stripe, isMain) {
    // Draw curved billowing canvas sail between (x0,y0) peak, (x1,y1) foot inner, (x2,y2) foot outer
    const minY = Math.max(4, Math.floor(Math.min(y0, y1, y2) - 4));
    const maxY = Math.min(N - 5, Math.ceil(Math.max(y0, y1, y2) + 4));
    for (let y = minY; y <= maxY; y++) {
      const t = clamp((y - y0) / (y1 - y0 || 1), 0, 1);
      const curve = Math.sin(t * Math.PI) * puff;
      const lx = x0 + (x1 - x0) * t + (isMain ? 0 : -curve * 0.85);
      const rx = x0 + (x2 - x0) * t + (isMain ? curve : curve * 0.25);
      const xa = Math.floor(Math.min(lx, rx));
      const xb = Math.ceil(Math.max(lx, rx));
      for (let x = xa; x <= xb; x++) {
        if (x < 4 || x >= N - 4) continue;
        if (x === xa || x === xb || y === maxY) { buf[y * N + x] = inkM; continue; }
        const u = (x - xa) / (xb - xa || 1);
        const belly = Math.sin(u * Math.PI) * Math.sin(t * Math.PI);
        const seam = (Math.floor(t * 6) !== Math.floor((t - 0.018) * 6)) ? -0.14 : 0;
        const lit = clamp(0.45 + belly * 0.42 + (isMain ? u * 0.22 : (1 - u) * 0.25) - t * 0.16 + seam, 0, 1);
        if (stripe && t > 0.56 && t < 0.64) {
          buf[y * N + x] = pick(isMain ? hullBlue : stripeRed, 0.52 + belly * 0.35 + seam, x, y, 0.2);
        } else {
          buf[y * N + x] = pick(sailWhite, lit, x, y, 0.28);
        }
      }
    }
  }

  function drawPennant(buf, x0, y0, f) {
    const phase = (f / PERIOD) * Math.PI * 2;
    for (let dx = 0; dx < 20; dx++) {
      const t = dx / 20;
      const cx = x0 - dx;
      const cy = y0 + Math.sin(t * 5 - phase * 2) * (1 + t * 3.5);
      const h = Math.max(0.8, (1 - t * 0.72) * 3.2);
      for (let y = Math.floor(cy - h); y <= Math.ceil(cy + h); y++) {
        put(buf, cx, y, y < cy ? hullBlue[3] : hullBlue[1]);
      }
    }
  }

  function drawWater(buf, f, baseY, amp, freq, phaseOff, front) {
    const phase = (f / PERIOD) * Math.PI * 2 + phaseOff;
    for (let x = 18; x <= 146; x++) {
      const u = (x - 82) / 64;
      const crest = Math.sin(x * freq - phase) * amp + Math.sin(x * freq * 2.1 + phase) * amp * 0.3;
      const topY = Math.round(baseY + crest);
      const botY = Math.round(129 + Math.sqrt(Math.max(0, 1 - u * u)) * 13);
      for (let y = topY; y <= botY; y++) {
        if (y < 4 || y >= N - 4) continue;
        const dy = y - topY;
        if (dy === 0) { buf[y * N + x] = inkM; continue; }
        if (dy <= 2 + (front && crest < -1 ? 1 : 0)) { buf[y * N + x] = dy === 1 ? waterR[6] : waterR[5]; continue; }
        if (y >= botY - 1) { buf[y * N + x] = inkD; continue; }
        const depth = clamp(dy / 22, 0, 1);
        const ripple = Math.cos(x * 0.18 + y * 0.5 - phase * 1.5) * 0.08;
        buf[y * N + x] = pick(waterR, (front ? 0.56 : 0.40) - depth * 0.35 + ripple, x, y, 0.28);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const phase = (f / PERIOD) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 2.8);
    const puff = 8 + Math.sin(phase * 2) * 3.2;
    out.fill(0);

    // Back shimmering wave ridge
    drawWater(out, f, 114, 3.2, 0.12, 0, false);

    // Composite yacht hull & mast with subtle rock
    const rock = Math.sin(phase - 0.6) * 0.032;
    const cr = Math.cos(rock), sr = Math.sin(rock);
    const px = 84, py = 104;
    for (let y = 16; y < N - 16; y++) {
      for (let x = 16; x < N - 16; x++) {
        const dx = x - px, dy = y - (py + bob);
        const sx = Math.round(px + dx * cr + dy * sr);
        const sy = Math.round(py - dx * sr + dy * cr);
        if (sx >= 0 && sx < N && sy >= 0 && sy < N && hullCache[sy * N + sx]) {
          out[y * N + x] = hullCache[sy * N + sx];
        }
      }
    }

    // Dynamic billowing jib (front-left) and mainsail (right)
    drawSail(out, 83, 28 + bob, 34, 102 + bob, 80, 99 + bob, puff * 0.85, true, false);
    drawSail(out, 85, 25 + bob, 85, 95 + bob, 128, 94 + bob, puff, true, true);
    // Keep crisp mast stripe visible between sails
    line(out, 84, 24 + bob, 84, 103 + bob, mastR[0], 3);
    line(out, 83, 25 + bob, 83, 102 + bob, mastR[3], 1);
    drawPennant(out, 82, 24 + bob, f);

    // Front wave layer & bow spray sparkles
    drawWater(out, f, 121, 3.6, 0.11, 2.2, true);
    for (let i = 0; i < 6; i++) {
      const sp = (f + i * 8) % PERIOD;
      if (sp < 10) {
        const t = sp / 10;
        const sx = Math.round(32 + i * 16 + t * 5);
        const sy = Math.round(118 - Math.sin(t * Math.PI) * 10);
        put(out, sx, sy, waterR[6]);
        if (t < 0.65) { put(out, sx - 1, sy, waterR[5]); put(out, sx, sy - 1, waterR[6]); }
      }
    }
    // Twinkling sun glint on water
    const gx = Math.round(108 + Math.sin(phase) * 8), gy = 131;
    const gr = f % 12 < 6 ? 3 : 1;
    for (let k = -gr; k <= gr; k++) { put(out, gx + k, gy, waterR[6]); put(out, gx, gy + Math.floor(k / 2), waterR[6]); }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_sail_yacht_hi;
},
function(){
const veh_hot_air_balloon_star_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const body = new Uint32Array(N * N);
  const raw = new Uint32Array(N * N);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const ramp = (...cs) => cs.map(hex);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, d = 0.28) => {
    const i = Math.floor(clamp(v, 0, 0.999) * r.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d);
    return r[clamp(i, 0, r.length - 1)];
  };
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) buf[y * N + x] = c;
  }
  function line(buf, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n);
      const y = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) put(buf, x + dx - h, y + dy - h, c);
    }
  }
  function drawFiveStar(buf, cx, cy, rOuter, pal) {
    const rInner = rOuter * 0.44;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = (i % 2 === 0) ? rOuter : rInner;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    for (let y = Math.floor(cy - rOuter - 1); y <= Math.ceil(cy + rOuter + 1); y++) {
      for (let x = Math.floor(cx - rOuter - 1); x <= Math.ceil(cx + rOuter + 1); x++) {
        let ins = false;
        for (let i = 0, j = 9; i < 10; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
        }
        if (ins) {
          const lit = clamp(0.68 - (y - cy) / (rOuter * 2.2) - (x - cx) / (rOuter * 3.2), 0, 1);
          put(buf, x, y, pick(pal, lit, x, y, 0.2));
        }
      }
    }
  }

  const skyBlue = ramp("#162c61", "#20448c", "#2d64b8", "#488ce0", "#76baf5", "#b2e2ff");
  const deepBlue = ramp("#122452", "#1b3773", "#27519c", "#3b74c7", "#61a0e6");
  const goldR = ramp("#7a4612", "#b5741a", "#e8a82e", "#ffd452", "#fff2a6");
  const wickerR = ramp("#3b2114", "#5c3520", "#824e2d", "#aa6d3f", "#cf915d");
  const ropeR = ramp("#4a3324", "#7d5b42", "#b58e69");
  const flameR = ramp("#c93818", "#f06a1d", "#ffae2b", "#ffe366", "#fffbe0");
  const inkD = hex("#1b1f38");
  const inkM = hex("#2e3a63");
  const inkL = hex("#5873a3");

  const cx = 82;
  // Teardrop envelope y from 18 to 105
  function halfWidth(y) {
    const t = clamp((y - 18) / 87, 0, 1);
    if (t < 0.56) {
      const s = (t - 0.36) / 0.36;
      return Math.sqrt(Math.max(0, 1 - s * s * (t < 0.36 ? 0.99 : 0.72))) * 43;
    }
    const u = (t - 0.56) / 0.44;
    return 41.2 * (1 - u * 0.68) * (1 - 0.14 * u * u) + Math.sin(u * Math.PI) * 2.5;
  }

  for (let y = 18; y <= 105; y++) {
    const hw = halfWidth(y);
    const t = (y - 18) / 87;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / (hw || 1); // -1..1
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      // 6 vertical quilted gore panels
      const ang = Math.asin(clamp(u, -1, 1));
      const gorePos = (ang / (Math.PI / 2)) * 2.85 + 3.0;
      const goreIdx = Math.floor(gorePos);
      const goreFrac = gorePos - goreIdx;
      const puff = Math.sin(goreFrac * Math.PI);
      const seam = (goreFrac < 0.06 || goreFrac > 0.94) ? -0.18 : 0;
      const stitch = (y % 4 === 0 && (goreFrac < 0.09 || goreFrac > 0.91)) ? -0.08 : 0;
      // Top-left key light + warm bottom bounce from burner
      const key = -u * 0.45 + (0.45 - t) * 0.48 + z * 0.52;
      const warmGlow = t > 0.78 ? (t - 0.78) * 1.4 * z : 0;
      const lit = clamp(0.28 + key * 0.54 + puff * 0.16 + seam + stitch + warmGlow * 0.25, 0, 1);

      // Decorative golden scalloped skirt & equator band
      if (t > 0.88 && t < 0.96) {
        raw[y * N + x] = pick(goldR, 0.35 + z * 0.55 - u * 0.2, x, y, 0.22);
      } else if (t > 0.50 && t < 0.545) {
        raw[y * N + x] = pick(goldR, 0.4 + z * 0.5 - u * 0.25, x, y, 0.22);
      } else if (t > 0.96) {
        raw[y * N + x] = pick(deepBlue, 0.2 + warmGlow * 0.5, x, y);
      } else {
        const pal = (goreIdx % 2 === 0) ? skyBlue : deepBlue;
        raw[y * N + x] = pick(pal, lit, x, y, 0.26);
      }
    }
  }
  // Golden decorative star pattern across envelope
  const stars = [
    [60, 40, 6.2], [84, 34, 7.2], [105, 44, 5.8],
    [52, 62, 5.5], [75, 58, 8.2], [102, 65, 6.4],
    [63, 81, 5.6], [89, 82, 6.0], [111, 79, 4.4]
  ];
  for (const [sx, sy, sr] of stars) drawFiveStar(raw, sx, sy, sr, goldR);

  // Subtle brass top crown cap
  for (let x = cx - 8; x <= cx + 8; x++) {
    put(raw, x, 17, goldR[2]);
    put(raw, x, 18, goldR[3]);
  }
  // Dark burner throat lip
  for (let x = cx - 10; x <= cx + 10; x++) {
    put(raw, x, 105, inkD);
    put(raw, x, 106, wickerR[1]);
  }

  // Four rigging ropes down to basket
  const ropePairs = [[73, 105, 68, 121], [79, 106, 75, 121], [85, 106, 89, 121], [91, 105, 96, 121]];
  for (const [x0, y0, x1, y1] of ropePairs) {
    line(raw, x0, y0, x1, y1, ropeR[0], 2);
    line(raw, x0, y0, x1, y1, ropeR[2], 1);
  }
  // Woven wicker basket (x: 66..98, y: 120..141)
  for (let y = 120; y <= 141; y++) {
    const v = (y - 120) / 21;
    const hw = Math.round(16 - v * 2.5);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const u = (x - cx) / hw;
      if (v < 0.14) {
        raw[y * N + x] = pick(wickerR, 0.72 - Math.abs(u) * 0.35 - v * 1.4, x, y, 0.18);
      } else {
        const weave = ((Math.floor((x - cx) / 3) + Math.floor(y / 3)) & 1) ? 0.14 : -0.14;
        const gap = ((x - cx) % 3 === 0 || y % 3 === 0) ? -0.18 : 0;
        const lit = clamp(0.56 - u * 0.25 - v * 0.22 + weave + gap, 0, 1);
        raw[y * N + x] = pick(wickerR, lit, x, y, 0.22);
      }
    }
  }
  // Small leather strap & sandbags
  for (const sx of [68, 96]) {
    for (let dy = 0; dy < 5; dy++) for (let dx = -2; dx <= 2; dx++) {
      put(raw, sx + dx, 125 + dy, dy < 2 ? ropeR[2] : ropeR[1]);
    }
  }

  // Selective outline
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (raw[i]) { body[i] = raw[i]; continue; }
      if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
        body[i] = y > 110 ? inkD : y < 48 ? inkL : inkM;
      }
    }
  }

  function drawFlame(buf, fx, fy, f) {
    const ph = (f / PERIOD) * Math.PI * 2;
    const h = 11 + Math.sin(ph * 4) * 3.5 + Math.cos(ph * 7) * 1.5;
    const lean = Math.sin(ph * 3) * 1.6;
    for (let dy = 0; dy <= Math.ceil(h); dy++) {
      const t = dy / h; // 0 bottom, 1 tip
      const w = Math.sin(Math.pow(t, 0.6) * Math.PI) * 5.2;
      const ccx = fx + lean * t * t;
      const cy = fy - dy;
      for (let x = Math.floor(ccx - w); x <= Math.ceil(ccx + w); x++) {
        const d = Math.abs(x - ccx) / (w || 1);
        const temp = clamp(1 - d * 0.72 - t * 0.58, 0, 1);
        put(buf, x, cy, pick(flameR, temp, x, cy, 0.15));
      }
    }
  }

  function twinkle(buf, sx, sy, r) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      put(buf, sx + k, sy, Math.abs(k) < 2 ? hex("#ffffff") : hex("#fff0a6"));
      put(buf, sx, sy + k, Math.abs(k) < 2 ? hex("#ffffff") : hex("#fff0a6"));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const bobY = Math.round(Math.sin(ph) * 6.5);
    out.fill(0);

    for (let y = 8; y < N - 8; y++) {
      const sy = y - bobY;
      if (sy < 0 || sy >= N) continue;
      const sr = sy * N, dr = y * N;
      for (let x = 0; x < N; x++) {
        const c = body[sr + x];
        if (c) out[dr + x] = c;
      }
    }

    // Flickering warm burner flame between throat & basket
    drawFlame(out, cx, 118 + bobY, f);
    // Warm glow speckles along lower envelope inner rim during flare
    const flare = 0.5 + 0.5 * Math.sin(ph * 4);
    if (flare > 0.55) {
      for (let dx = -8; dx <= 8; dx += 2) {
        put(out, cx + dx, 102 + bobY, flare > 0.8 ? hex("#ffe885") : hex("#f5b841"));
      }
    }

    // Gentle star sparkles on envelope
    const tw1 = f >= 4 && f <= 12 ? Math.round(Math.sin((f - 4) / 8 * Math.PI) * 5) : 0;
    const tw2 = f >= 20 && f <= 28 ? Math.round(Math.sin((f - 20) / 8 * Math.PI) * 4) : 0;
    const tw3 = f >= 34 && f <= 42 ? Math.round(Math.sin((f - 34) / 8 * Math.PI) * 5) : 0;
    twinkle(out, 75, 58 + bobY, tw1);
    twinkle(out, 105, 44 + bobY, tw2);
    twinkle(out, 63, 81 + bobY, tw3);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_hot_air_balloon_star_hi;
},
function(){
const veh_retro_rocket_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const rocket = new Uint32Array(N * N);
  const raw = new Uint32Array(N * N);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const ramp = (...cs) => cs.map(hex);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, d = 0.28) => {
    const i = Math.floor(clamp(v, 0, 0.999) * r.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d);
    return r[clamp(i, 0, r.length - 1)];
  };
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) buf[y * N + x] = c;
  }
  function inPoly(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function fillPoly(buf, p, fn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const [x, y] of p) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    for (let y = Math.max(3, Math.floor(y0)); y <= Math.min(N - 4, Math.ceil(y1)); y++) {
      for (let x = Math.max(3, Math.floor(x0)); x <= Math.min(N - 4, Math.ceil(x1)); x++) {
        if (inPoly(p, x + 0.5, y + 0.5)) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) buf[y * N + x] = c;
        }
      }
    }
  }
  function disc(buf, cx, cy, rx, ry, fn) {
    for (let y = Math.max(3, Math.floor(cy - ry - 1)); y <= Math.min(N - 4, Math.ceil(cy + ry + 1)); y++) {
      for (let x = Math.max(3, Math.floor(cx - rx - 1)); x <= Math.min(N - 4, Math.ceil(cx + rx + 1)); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) buf[y * N + x] = c;
        }
      }
    }
  }

  const silverR = ramp("#3b445e", "#5f6c87", "#8897b3", "#b8c7de", "#e1ebf7", "#ffffff");
  const redR = ramp("#591021", "#8c1b29", "#c42b2d", "#e84e3f", "#ff8066", "#ffc2ab");
  const brassR = ramp("#5c3a14", "#996520", "#d49a35", "#f7d46c", "#fff3b8");
  const glassR = ramp("#111730", "#1e2e5c", "#2d5394", "#5ea4de", "#b8e6ff", "#ffffff");
  const nozzleR = ramp("#1d1c2b", "#38354d", "#5b5873", "#8c89a6");
  const flameR = ramp("#a61e22", "#e34a1e", "#fa8820", "#ffc938", "#fff099", "#ffffff");
  const smokeR = ramp("#9da5bd", "#c6cddf", "#e8edf7", "#ffffff");
  const inkD = hex("#1d1729");
  const inkM = hex("#382b47");
  const inkL = hex("#615070");

  const cx = 82;

  // Swept left & right retro tail fins behind body
  const leftFin = [[64, 77], [46, 98], [43, 121], [57, 113], [67, 108]];
  const rightFin = [[100, 77], [118, 98], [121, 121], [107, 113], [97, 108]];
  fillPoly(raw, leftFin, (x, y) => {
    const t = clamp((y - 77) / 44, 0, 1);
    const bevel = x < 48 ? 0.25 : 0;
    return pick(redR, 0.72 - t * 0.34 + bevel, x, y, 0.24);
  });
  fillPoly(raw, rightFin, (x, y) => {
    const t = clamp((y - 77) / 44, 0, 1);
    const shade = x > 113 ? -0.18 : 0.08;
    return pick(redR, 0.45 - t * 0.28 + shade, x, y, 0.24);
  });

  // Exhaust nozzle bell
  fillPoly(raw, [[70, 112], [94, 112], [98, 122], [66, 122]], (x, y) => {
    const u = (x - cx) / 16;
    const z = Math.sqrt(Math.max(0, 1 - u * u));
    return pick(nozzleR, 0.28 + z * 0.56 - u * 0.15, x, y, 0.2);
  });
  for (let x = 68; x <= 96; x++) put(raw, x, 122, hex("#e3641e"));

  // Top needle antenna
  for (let y = 14; y <= 25; y++) {
    put(raw, cx, y, silverR[2]);
    put(raw, cx - 1, y, silverR[4]);
  }
  disc(raw, cx, 14, 2.2, 2.2, redR[4]);

  // Classic bullet-shaped fuselage (y: 23..113)
  function bodyHalfWidth(y) {
    const t = clamp((y - 23) / 90, 0, 1);
    if (t < 0.30) return Math.pow(t / 0.30, 0.66) * 21.5;
    if (t < 0.78) return 21.5 + Math.sin(((t - 0.30) / 0.48) * Math.PI) * 1.8;
    const u = (t - 0.78) / 0.22;
    return 21.5 - u * 7.8;
  }

  for (let y = 23; y <= 113; y++) {
    const hw = bodyHalfWidth(y);
    const t = (y - 23) / 90;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / (hw || 1);
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      // Strong brushed cylindrical specular stripe slightly left of center
      const spec = Math.exp(-Math.pow((u + 0.34) / 0.24, 2)) * 0.42;
      const bounce = u > 0.62 ? (u - 0.62) * 0.45 : 0;
      const panel = (y === 52 || y === 89 || y === 104) ? -0.18 : (y === 53 || y === 90) ? 0.14 : 0;
      const rivet = ((y === 50 || y === 55 || y === 87 || y === 92) && ((x - cx) % 6 === 0)) ? -0.22 : 0;
      const val = clamp(0.24 + z * 0.48 + spec + bounce - u * 0.22 + panel + rivet, 0, 1);

      if (t < 0.32 || (t > 0.89 && t < 0.96)) {
        raw[y * N + x] = pick(redR, val, x, y, 0.26);
      } else {
        raw[y * N + x] = pick(silverR, val, x, y, 0.26);
      }
    }
  }
  // Vertical panel seam & tiny rivets
  for (let y = 53; y <= 104; y++) {
    put(raw, cx + 10, y, silverR[1]);
    if (y % 8 === 0) put(raw, cx + 8, y, silverR[0]);
  }
  // Central front rudder fin (gives classic 3-fin depth!)
  fillPoly(raw, [[79, 86], [85, 86], [86, 121], [78, 121]], (x, y) => {
    const edge = x === 79 || x === 80;
    return pick(redR, edge ? 0.78 : (x < 83 ? 0.56 : 0.32), x, y, 0.18);
  });

  // Bolted brass/steel round porthole bezel
  disc(raw, cx, 67, 13.5, 13.5, (x, y, u, v) => {
    const d = Math.hypot(u, v);
    if (d > 0.96) return inkD;
    const rivet = Math.cos(Math.atan2(v, u) * 8) > 0.9 && Math.abs(d - 0.80) < 0.11;
    if (rivet) return inkD;
    return pick(brassR, 0.52 - u * 0.28 - v * 0.35, x, y, 0.2);
  });
  disc(raw, cx, 67, 8.8, 8.8, (x, y, u, v) => {
    const d = Math.hypot(u, v);
    const glare = Math.hypot(u + 0.35, v + 0.38) < 0.32 ? 0.65 : (u + v > -0.75 && u + v < -0.45 ? 0.38 : 0);
    if (d > 0.88) return glassR[0];
    return pick(glassR, 0.25 + (1 - d) * 0.3 + glare, x, y, 0.2);
  });
  put(raw, cx - 3, 63, hex("#ffffff"));
  put(raw, cx - 2, 63, hex("#ffffff"));
  put(raw, cx - 3, 64, hex("#ffffff"));

  // Selective outline around rocket
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (raw[i]) { rocket[i] = raw[i]; continue; }
      if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
        rocket[i] = y > 96 ? inkD : y < 40 ? inkL : inkM;
      }
    }
  }

  function drawPlume(buf, cxp, topY, f) {
    const ph = (f / PERIOD) * Math.PI * 2;
    const len = 24 + Math.sin(ph * 4) * 5.5 + Math.cos(ph * 6) * 2.5;
    for (let dy = 0; dy <= Math.ceil(len); dy++) {
      const t = dy / len;
      const w = Math.sin(Math.pow(t, 0.45) * Math.PI) * 11.5 * (1 - t * 0.35) + Math.sin(t * 9 - ph * 4) * 1.4;
      const sway = Math.sin(t * 5 - ph * 3) * 2.0 * t;
      const y = topY + dy;
      if (y >= N - 5) continue;
      for (let x = Math.floor(cxp + sway - w - 1); x <= Math.ceil(cxp + sway + w + 1); x++) {
        const d = Math.abs(x - (cxp + sway)) / (w || 1);
        if (d > 1.15) continue;
        if (d > 1.0) { put(buf, x, y, inkD); continue; }
        const heat = clamp(1.05 - d * 0.72 - t * 0.65, 0, 1);
        put(buf, x, y, pick(flameR, heat, x, y, 0.2));
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.5);
    const vibX = Math.round(Math.sin(ph * 6) * 0.7);
    out.fill(0);

    // Exhaust smoke puffs drifting beneath flame
    for (let i = 0; i < 4; i++) {
      const p = ((f + i * 9) % PERIOD) / PERIOD;
      const sy = Math.round(134 + p * 16);
      const sx = Math.round(cx + (i % 2 === 0 ? -1 : 1) * (5 + p * 13));
      const r = Math.max(2, Math.round(Math.sin(p * Math.PI) * 8.5));
      disc(out, sx, sy, r, r * 0.85, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.88) return inkM;
        return pick(smokeR, 0.72 - v * 0.35 - u * 0.15, x, y, 0.25);
      });
    }

    // Roaring fiery rocket jet plume
    drawPlume(out, cx + vibX, 120 + bob, f);

    // Composite rocket body
    for (let y = 6; y < N - 6; y++) {
      const sy = y - bob;
      if (sy < 0 || sy >= N) continue;
      for (let x = 6; x < N - 6; x++) {
        const sx = x - vibX;
        if (sx < 0 || sx >= N) continue;
        const c = rocket[sy * N + sx];
        if (c) out[y * N + x] = c;
      }
    }

    // Small crisp metallic highlight glint on nose cone
    if (f % 18 < 7) {
      const gy = 38 + bob + (f % 18) * 3;
      put(out, cx - 7 + vibX, gy, hex("#ffffff"));
      put(out, cx - 6 + vibX, gy, hex("#fff2eb"));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_retro_rocket_hi;
},
function(){
const nat_oak_tree_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const trunkBuf = new Uint32Array(N * N);
  const crownBuf = new Uint32Array(N * N);
  const trunkRaw = new Uint32Array(N * N);
  const crownRaw = new Uint32Array(N * N);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const ramp = (...cs) => cs.map(hex);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const snoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, d = 0.28) => {
    const i = Math.floor(clamp(v, 0, 0.999) * r.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d);
    return r[clamp(i, 0, r.length - 1)];
  };

  const barkR = ramp("#2b1919", "#472920", "#693e29", "#8d5836", "#b3774a", "#cf9966");
  const leafR = ramp("#163830", "#1e5739", "#2c7a42", "#449e47", "#69bf4b", "#99d959", "#ccf080");
  const grassR = ramp("#1e4736", "#2f7041", "#4b9e4b", "#77c759");
  const inkB = hex("#241418");
  const inkG = hex("#183029");
  const inkL = hex("#38613c");

  // Ground grassy mound & contact shadow
  for (let y = 128; y <= 146; y++) {
    for (let x = 42; x <= 122; x++) {
      const u = (x - 82) / 38, v = (y - 137) / 8.5;
      const d = u * u + v * v;
      if (d <= 1) {
        const edge = Math.sqrt(d);
        const tuft = snoise(x * 0.35, y * 0.5) * 0.22;
        const underTree = (Math.abs(u) < 0.72 && v < 0.35) ? -0.28 : 0;
        trunkRaw[y * N + x] = pick(grassR, 0.62 - edge * 0.32 + tuft + underTree - v * 0.2, x, y, 0.24);
      }
    }
  }

  // Sturdy fissured trunk with flaring buttress roots & upper limb forks
  for (let y = 78; y <= 139; y++) {
    const t = (y - 78) / 61;
    const flare = t > 0.68 ? Math.pow((t - 0.68) / 0.32, 1.8) * 18 : 0;
    const topFlare = t < 0.2 ? Math.pow((0.2 - t) / 0.2, 1.5) * 10 : 0;
    const hw = 10.5 + flare + topFlare + Math.sin(y * 0.14) * 1.1;
    const cx = 82 + Math.sin(y * 0.06) * 1.2;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      // Split center notch between main front roots near ground
      if (t > 0.90 && Math.abs(u) < (t - 0.90) * 2.5) continue;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const fissure = Math.sin(u * 13 + snoise(x * 0.2, y * 0.08) * 4.5);
      const ridge = fissure < -0.55 ? -0.22 : fissure > 0.55 ? 0.12 : 0;
      const cast = t < 0.35 ? -0.34 * (1 - t / 0.35) : 0;
      const moss = (u < -0.35 && t > 0.65 && snoise(x * 0.25, y * 0.25) > 0.58);
      if (moss) {
        trunkRaw[y * N + x] = pick(grassR, 0.45 + z * 0.3, x, y, 0.2);
      } else {
        const lit = clamp(0.32 + z * 0.42 - u * 0.28 + ridge + cast, 0, 1);
        trunkRaw[y * N + x] = pick(barkR, lit, x, y, 0.26);
      }
    }
  }
  // Tiny dark tree knot hollow
  for (let y = 104; y <= 113; y++) {
    for (let x = 77; x <= 84; x++) {
      const d = Math.hypot((x - 80.5) / 3.5, (y - 108.5) / 4.5);
      if (d <= 1) trunkRaw[y * N + x] = d < 0.55 ? barkR[0] : barkR[1];
    }
  }

  // Multi-tiered sculpted foliage clusters with leafy scalloped edges
  const clusters = [
    // Back / deep shadow lower puffs
    { x: 54, y: 79, rx: 24, ry: 17, bias: -0.28 },
    { x: 109, y: 78, rx: 26, ry: 18, bias: -0.32 },
    { x: 82, y: 82, rx: 28, ry: 16, bias: -0.26 },
    // Mid canopy puffs
    { x: 43, y: 65, rx: 22, ry: 17, bias: 0.08 },
    { x: 120, y: 64, rx: 23, ry: 17, bias: -0.18 },
    { x: 64, y: 62, rx: 27, ry: 20, bias: 0.14 },
    { x: 99, y: 61, rx: 27, ry: 20, bias: -0.06 },
    { x: 82, y: 58, rx: 26, ry: 19, bias: 0.08 },
    // Sunlit upper crown puffs
    { x: 60, y: 45, rx: 23, ry: 17, bias: 0.28 },
    { x: 101, y: 44, rx: 22, ry: 16, bias: 0.10 },
    { x: 80, y: 37, rx: 25, ry: 18, bias: 0.36 }
  ];

  // Paint back-to-front with bumpy individual leaf-tuft silhouettes & directional lighting
  for (const cl of clusters) {
    for (let y = Math.floor(cl.y - cl.ry - 5); y <= Math.ceil(cl.y + cl.ry + 5); y++) {
      for (let x = Math.floor(cl.x - cl.rx - 5); x <= Math.ceil(cl.x + cl.rx + 5); x++) {
        if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) continue;
        const u = (x - cl.x) / cl.rx;
        const v = (y - cl.y) / cl.ry;
        const ang = Math.atan2(v, u);
        const leafBump = 0.09 * Math.sin(ang * 9 + cl.x * 0.3) + 0.07 * snoise(x * 0.32, y * 0.32);
        const d = Math.hypot(u, v) + leafBump;
        if (d > 1.0) continue;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(1, d * d)));
        const nLeaf = snoise(x * 0.45 + cl.y * 0.1, y * 0.45 - cl.x * 0.1);
        const micro = hash(x, y);
        let lit = 0.44 + z * 0.30 - u * 0.22 - v * 0.26 + cl.bias + (nLeaf - 0.5) * 0.42;
        // Occasional crisp leaf highlights & shadow crevices
        if (nLeaf > 0.72 && lit > 0.45) lit += 0.14;
        if (nLeaf < 0.28 && micro > 0.3) lit -= 0.18;
        if (d > 0.88 && v > 0.15) lit -= 0.22;
        crownRaw[y * N + x] = pick(leafR, lit, x, y, 0.26);
      }
    }
  }
  // Tiny peeking twig forks beneath canopy
  for (let i = 0; i < 6; i++) {
    trunkRaw[(85 + i) * N + (72 - Math.floor(i * 0.5))] = barkR[1];
    trunkRaw[(85 + i) * N + (93 + Math.floor(i * 0.5))] = barkR[0];
  }

  // Selective outlines for trunk and crown separately (allows crown to sway cleanly over trunk!)
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (trunkRaw[i]) trunkBuf[i] = trunkRaw[i];
      else if (trunkRaw[i - 1] || trunkRaw[i + 1] || trunkRaw[i - N] || trunkRaw[i + N]) trunkBuf[i] = inkB;

      if (crownRaw[i]) crownBuf[i] = crownRaw[i];
      else if (crownRaw[i - 1] || crownRaw[i + 1] || crownRaw[i - N] || crownRaw[i + N]) {
        crownBuf[i] = (crownRaw[i - N] && !crownRaw[i + N]) ? inkG : y < 48 ? inkL : inkG;
      }
    }
  }

  const motes = [
    [54, 52, 0], [88, 34, 10], [108, 56, 20], [68, 70, 32], [116, 74, 40]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    out.set(trunkBuf);

    // Gentle wind shear wave across canopy rows
    for (let y = 8; y <= 106; y++) {
      const flex = clamp((104 - y) / 86, 0, 1);
      const dx = Math.round(Math.sin(ph + y * 0.03) * 2.6 * flex * flex + Math.sin(ph * 2) * 0.6 * flex);
      const dy = Math.round(Math.cos(ph + y * 0.02) * 0.8 * flex);
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 6; x < N - 6; x++) {
        const sx = x - dx;
        if (sx < 0 || sx >= N) continue;
        const c = crownBuf[sy * N + sx];
        if (c) out[y * N + x] = c;
      }
    }

    // Dappled sun motes twinkling softly across leaves
    for (const [mx, my, off] of motes) {
      const t = (f + off) % PERIOD;
      if (t < 10) {
        const r = t < 5 ? Math.ceil(t * 0.5) : Math.ceil((10 - t) * 0.5);
        if (r > 0) {
          out[my * N + mx] = hex("#f7ffc2");
          if (r >= 2) {
            out[my * N + mx - 1] = leafR[6];
            out[my * N + mx + 1] = leafR[6];
            out[(my - 1) * N + mx] = leafR[6];
            out[(my + 1) * N + mx] = leafR[6];
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_oak_tree_hi;
},
function(){
const nat_pine_tree_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const trunkBuf = new Uint32Array(N * N);
  const crownBuf = new Uint32Array(N * N);
  const trunkRaw = new Uint32Array(N * N);
  const crownRaw = new Uint32Array(N * N);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const ramp = (...cs) => cs.map(hex);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const snoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, d = 0.28) => {
    const i = Math.floor(clamp(v, 0, 0.999) * r.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d);
    return r[clamp(i, 0, r.length - 1)];
  };

  const barkR = ramp("#291718", "#472920", "#693e29", "#8d5836", "#b5784c");
  const pineR = ramp("#0f2c33", "#16453f", "#1e6347", "#2d8550", "#45a858", "#6ec769", "#a3e089");
  const coneR = ramp("#301815", "#572d1c", "#824727", "#b06835", "#d98f4a");
  const groundR = ramp("#1b3f36", "#296342", "#3f8c4f", "#64b35f");
  const inkD = hex("#132629");
  const inkB = hex("#261519");
  const inkL = hex("#2f594b");

  // Ground moss mound
  for (let y = 131; y <= 146; y++) {
    for (let x = 49; x <= 115; x++) {
      const u = (x - 82) / 32, v = (y - 138) / 7;
      const d = u * u + v * v;
      if (d <= 1) {
        const cast = (Math.abs(u) < 0.72 && v < 0.35) ? -0.25 : 0;
        trunkRaw[y * N + x] = pick(groundR, 0.56 - d * 0.28 + cast + snoise(x * 0.4, y * 0.4) * 0.16, x, y, 0.22);
      }
    }
  }
  // Sturdy evergreen trunk
  for (let y = 104; y <= 140; y++) {
    const t = (y - 104) / 36;
    const hw = 8 + Math.pow(t, 2.2) * 8;
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const grain = Math.sin(u * 10 + snoise(x * 0.2, y * 0.12) * 3) * 0.14;
      const cast = t < 0.4 ? -0.35 * (1 - t / 0.4) : 0;
      trunkRaw[y * N + x] = pick(barkR, 0.32 + z * 0.44 - u * 0.26 + grain + cast, x, y, 0.24);
    }
  }

  // Four lush overlapping needle-scalloped evergreen bough tiers (bottom to top)
  const tiers = [
    { top: 72, bot: 122, wTop: 18, wBot: 52, lobes: 7 },
    { top: 52, bot: 96, wTop: 13, wBot: 43, lobes: 6 },
    { top: 34, bot: 72, wTop: 8, wBot: 33, lobes: 5 },
    { top: 18, bot: 51, wTop: 1, wBot: 24, lobes: 4 }
  ];

  for (let ti = 0; ti < tiers.length; ti++) {
    const tr = tiers[ti];
    for (let y = tr.top; y <= tr.bot + 7; y++) {
      const rawT = (y - tr.top) / (tr.bot - tr.top);
      const t = clamp(rawT, 0, 1);
      const hw = tr.wTop + Math.pow(t, 0.88) * (tr.wBot - tr.wTop);
      for (let x = Math.floor(82 - hw - 3); x <= Math.ceil(82 + hw + 3); x++) {
        const u = (x - 82) / (hw || 1);
        if (Math.abs(u) > 1.05) continue;
        // Scalloped drooping bough fringe at bottom edge
        const scallop = Math.cos(u * tr.lobes * Math.PI * 0.5) * 4.2 + (Math.sin(u * 23 + ti) * 1.4);
        const dropEdge = tr.bot + (1 - Math.abs(u) * 0.35) * 2.5 + scallop;
        if (y > dropEdge) continue;
        // Individual spiky pine needle texture along sides
        const sideSpike = Math.sin(y * 0.95 + Math.sign(u) * 0.5) * 0.08;
        if (Math.abs(u) > 0.96 + sideSpike) continue;

        const z = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u)));
        const sprig = Math.sin(u * tr.lobes * 2.8 + t * 4.5 + snoise(x * 0.25, y * 0.25) * 2.5);
        const boughRidge = sprig > 0.3 ? 0.16 : sprig < -0.45 ? -0.18 : 0;
        const underShadow = y > dropEdge - 5 ? -0.22 : 0;
        const needle = (hash(x, y) - 0.5) * 0.16 + (snoise(x * 0.5, y * 0.38) - 0.5) * 0.24;
        const lit = clamp(0.40 + z * 0.26 - u * 0.28 + (1 - t) * 0.18 + ti * 0.05 + boughRidge + underShadow + needle, 0, 1);
        crownRaw[y * N + x] = pick(pineR, lit, x, y, 0.24);
      }
    }
  }

  // Hanging textured pinecones tucked under boughs
  const cones = [[60, 108], [103, 111], [67, 81], [96, 86], [76, 61]];
  for (const [cx, cy] of cones) {
    for (let y = cy - 6; y <= cy + 6; y++) {
      for (let x = cx - 4; x <= cx + 4; x++) {
        const u = (x - cx) / 3.8, v = (y - cy) / 5.4;
        if (u * u + v * v <= 1) {
          const scale = ((Math.floor((x - cx) / 2) + Math.floor((y - cy) / 2)) & 1) ? 0.15 : -0.18;
          crownRaw[y * N + x] = pick(coneR, 0.48 - u * 0.28 - v * 0.2 + scale, x, y, 0.2);
        }
      }
    }
  }

  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (trunkRaw[i]) trunkBuf[i] = trunkRaw[i];
      else if (trunkRaw[i - 1] || trunkRaw[i + 1] || trunkRaw[i - N] || trunkRaw[i + N]) trunkBuf[i] = inkB;

      if (crownRaw[i]) crownBuf[i] = crownRaw[i];
      else if (crownRaw[i - 1] || crownRaw[i + 1] || crownRaw[i - N] || crownRaw[i + N]) {
        crownBuf[i] = y < 48 ? inkL : inkD;
      }
    }
  }

  const sparkles = [[74, 32, 0], [60, 62, 12], [90, 54, 24], [52, 92, 34], [96, 102, 42]];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    out.set(trunkBuf);

    // Subtle flexible sway strongest toward the pine tip
    for (let y = 12; y <= 132; y++) {
      const hNorm = clamp((124 - y) / 106, 0, 1);
      const dx = Math.round(Math.sin(ph + y * 0.025) * 3.0 * hNorm * hNorm);
      if (dx === 0 && y < 12) continue;
      for (let x = 12; x < N - 12; x++) {
        const sx = x - dx;
        if (sx >= 0 && sx < N) {
          const c = crownBuf[y * N + sx];
          if (c) out[y * N + x] = c;
        }
      }
    }

    // Cool pale light twinkles on sunlit needle tips
    for (const [sx, sy, off] of sparkles) {
      const t = (f + off) % PERIOD;
      if (t < 10) {
        const r = t < 5 ? Math.ceil(t * 0.6) : Math.ceil((10 - t) * 0.6);
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) < 1 ? hex("#ffffff") : hex("#d4ffde");
          out[sy * N + (sx + k)] = c;
          out[(sy + k) * N + sx] = c;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_pine_tree_hi;
},
function(){
const nat_cherry_blossom_tree_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const trunkBuf = new Uint32Array(N * N);
  const crownBuf = new Uint32Array(N * N);
  const trunkRaw = new Uint32Array(N * N);
  const crownRaw = new Uint32Array(N * N);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const ramp = (...cs) => cs.map(hex);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const snoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, d = 0.26) => {
    const i = Math.floor(clamp(v, 0, 0.999) * r.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d);
    return r[clamp(i, 0, r.length - 1)];
  };

  const barkR = ramp("#2b1621", "#47222c", "#66323a", "#87474d", "#a86266");
  const pinkR = ramp("#8f3961", "#bd5782", "#e07ca1", "#f5a4be", "#ffc7d8", "#ffe6ed", "#fff7fa");
  const grassR = ramp("#1e4533", "#2e6b40", "#4b944e", "#76bd64");
  const inkB = hex("#26121b");
  const inkP = hex("#612642");
  const inkPL = hex("#994b6e");

  // Ground moss mound with scattered fallen petals
  for (let y = 128; y <= 145; y++) {
    for (let x = 42; x <= 122; x++) {
      const u = (x - 82) / 38, v = (y - 137) / 8;
      const d = u * u + v * v;
      if (d <= 1) {
        const fallen = hash(x, y) > 0.945 && d < 0.85;
        trunkRaw[y * N + x] = fallen ? pinkR[4] : pick(grassR, 0.58 - d * 0.28 + snoise(x * 0.4, y * 0.4) * 0.14 - (Math.abs(u) < 0.65 && v < 0.3 ? 0.22 : 0), x, y, 0.22);
      }
    }
  }

  // Smooth reddish-brown sakura trunk with signature horizontal lenticel lines
  for (let y = 78; y <= 139; y++) {
    const t = (y - 78) / 61;
    const flare = t > 0.68 ? Math.pow((t - 0.68) / 0.32, 1.8) * 16 : 0;
    const topFlare = t < 0.24 ? Math.pow((0.24 - t) / 0.24, 1.5) * 14 : 0;
    const hw = 9.2 + flare + topFlare + Math.sin(y * 0.12) * 1.0;
    const cx = 82 - Math.sin(y * 0.05) * 1.5;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (t > 0.91 && Math.abs(u) < (t - 0.91) * 2.4) continue;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const lenticel = (y % 5 === 0 && hash(Math.floor(x / 5), y) > 0.55) ? -0.22 : 0;
      const cast = t < 0.35 ? -0.30 * (1 - t / 0.35) : 0;
      trunkRaw[y * N + x] = pick(barkR, 0.34 + z * 0.42 - u * 0.28 + lenticel + cast, x, y, 0.24);
    }
  }
  // Peeking forked upper branches
  for (let i = 0; i < 16; i++) {
    const lx = Math.round(74 - i * 1.15), ly = Math.round(88 - i * 0.65);
    const rx = Math.round(90 + i * 1.2), ry = Math.round(88 - i * 0.6);
    for (let d = -2; d <= 1; d++) {
      trunkRaw[(ly + d) * N + lx] = d < 0 ? barkR[3] : barkR[1];
      trunkRaw[(ry + d) * N + rx] = d < 0 ? barkR[2] : barkR[0];
    }
  }

  // Billowing full-bloom sakura blossom canopy
  const clusters = [
    { x: 52, y: 78, rx: 24, ry: 17, bias: -0.26 },
    { x: 112, y: 77, rx: 25, ry: 18, bias: -0.30 },
    { x: 82, y: 80, rx: 29, ry: 16, bias: -0.25 },
    { x: 40, y: 63, rx: 22, ry: 17, bias: 0.08 },
    { x: 122, y: 62, rx: 23, ry: 17, bias: -0.16 },
    { x: 64, y: 60, rx: 27, ry: 20, bias: 0.14 },
    { x: 100, y: 59, rx: 27, ry: 20, bias: -0.06 },
    { x: 82, y: 56, rx: 27, ry: 19, bias: 0.10 },
    { x: 59, y: 43, rx: 23, ry: 16, bias: 0.28 },
    { x: 103, y: 43, rx: 22, ry: 16, bias: 0.10 },
    { x: 81, y: 36, rx: 26, ry: 18, bias: 0.36 }
  ];

  for (const cl of clusters) {
    for (let y = Math.floor(cl.y - cl.ry - 5); y <= Math.ceil(cl.y + cl.ry + 5); y++) {
      for (let x = Math.floor(cl.x - cl.rx - 5); x <= Math.ceil(cl.x + cl.rx + 5); x++) {
        if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) continue;
        const u = (x - cl.x) / cl.rx;
        const v = (y - cl.y) / cl.ry;
        const ang = Math.atan2(v, u);
        const fluff = 0.09 * Math.sin(ang * 10 + cl.x * 0.25) + 0.07 * snoise(x * 0.35, y * 0.35);
        const d = Math.hypot(u, v) + fluff;
        if (d > 1.0) continue;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(1, d * d)));
        const nP = snoise(x * 0.5 + cl.x * 0.1, y * 0.5 + cl.y * 0.1);
        let lit = 0.45 + z * 0.30 - u * 0.22 - v * 0.26 + cl.bias + (nP - 0.5) * 0.40;
        if (nP > 0.74 && lit > 0.45) lit += 0.16;
        if (nP < 0.26) lit -= 0.16;
        if (d > 0.88 && v > 0.15) lit -= 0.20;
        crownRaw[y * N + x] = pick(pinkR, lit, x, y, 0.26);
      }
    }
  }
  // Tiny detailed 5-dot blossom highlights across sunlit areas
  const blooms = [[66, 36], [85, 30], [50, 56], [76, 48], [98, 42], [60, 68], [92, 62], [112, 54]];
  for (const [bx, by] of blooms) {
    crownRaw[by * N + bx] = hex("#d94c79");
    crownRaw[(by - 1) * N + bx] = pinkR[6];
    crownRaw[(by + 1) * N + bx] = pinkR[5];
    crownRaw[by * N + bx - 1] = pinkR[6];
    crownRaw[by * N + bx + 1] = pinkR[5];
  }

  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (trunkRaw[i]) trunkBuf[i] = trunkRaw[i];
      else if (trunkRaw[i - 1] || trunkRaw[i + 1] || trunkRaw[i - N] || trunkRaw[i + N]) trunkBuf[i] = inkB;

      if (crownRaw[i]) crownBuf[i] = crownRaw[i];
      else if (crownRaw[i - 1] || crownRaw[i + 1] || crownRaw[i - N] || crownRaw[i + N]) {
        crownBuf[i] = y < 52 ? inkPL : inkP;
      }
    }
  }

  const petals = [
    { x0: 44, y0: 84, dx: 22, dy: 52, off: 0, sp: 1 },
    { x0: 66, y0: 82, dx: 18, dy: 54, off: 8, sp: -1 },
    { x0: 108, y0: 80, dx: 22, dy: 56, off: 16, sp: 1 },
    { x0: 54, y0: 76, dx: -16, dy: 58, off: 24, sp: 1 },
    { x0: 96, y0: 86, dx: 26, dy: 49, off: 32, sp: -1 },
    { x0: 118, y0: 74, dx: 18, dy: 62, off: 40, sp: 1 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    out.set(trunkBuf);

    // Gentle breeze sway on blossom canopy
    for (let y = 8; y <= 104; y++) {
      const flex = clamp((102 - y) / 84, 0, 1);
      const dx = Math.round(Math.sin(ph + y * 0.03) * 2.5 * flex * flex);
      const dy = Math.round(Math.cos(ph) * 0.7 * flex);
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 6; x < N - 6; x++) {
        const sx = x - dx;
        if (sx < 0 || sx >= N) continue;
        const c = crownBuf[sy * N + sx];
        if (c) out[y * N + x] = c;
      }
    }

    // Fluttering sakura petals drifting downward smoothly
    for (const p of petals) {
      const t = ((f + p.off) % PERIOD) / PERIOD;
      const px = Math.round(p.x0 + p.dx * t + Math.sin(t * Math.PI * 4 * p.sp) * 5.5);
      const py = Math.round(p.y0 + p.dy * t);
      if (px > 4 && py > 4 && px < N - 5 && py < N - 5) {
        const flat = Math.sin(t * Math.PI * 6) > 0;
        out[py * N + px] = pinkR[6];
        out[py * N + px + 1] = pinkR[4];
        if (flat) out[(py + 1) * N + px] = pinkR[3];
        else out[(py + 1) * N + px + 1] = pinkR[4];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_cherry_blossom_tree_hi;
},
function(){
const nat_autumn_maple_tree_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const trunkBuf = new Uint32Array(N * N);
  const crownBuf = new Uint32Array(N * N);
  const trunkRaw = new Uint32Array(N * N);
  const crownRaw = new Uint32Array(N * N);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const ramp = (...cs) => cs.map(hex);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const snoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, d = 0.26) => {
    const i = Math.floor(clamp(v, 0, 0.999) * r.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d);
    return r[clamp(i, 0, r.length - 1)];
  };

  const barkR = ramp("#261518", "#42231e", "#633625", "#874d31", "#ad6b42");
  const mapleR = ramp("#571422", "#871c22", "#bd321e", "#e0581d", "#f58822", "#ffba38", "#ffe470");
  const groundR = ramp("#4a2d1b", "#754a22", "#a87028", "#d69c38");
  const inkB = hex("#261318");
  const inkM = hex("#4d171f");
  const inkL = hex("#8a351e");

  // Warm fallen-leaf mound base
  for (let y = 128; y <= 145; y++) {
    for (let x = 42; x <= 122; x++) {
      const u = (x - 82) / 38, v = (y - 137) / 8;
      const d = u * u + v * v;
      if (d <= 1) {
        const sp = hash(x, y) > 0.91 ? mapleR[3] : hash(x, y) < 0.08 ? mapleR[5] : 0;
        const cast = (Math.abs(u) < 0.65 && v < 0.35) ? -0.26 : 0;
        trunkRaw[y * N + x] = sp || pick(groundR, 0.55 - d * 0.26 + cast + snoise(x * 0.4, y * 0.4) * 0.16, x, y, 0.22);
      }
    }
  }

  // Gnarled dark autumn trunk
  for (let y = 78; y <= 139; y++) {
    const t = (y - 78) / 61;
    const flare = t > 0.68 ? Math.pow((t - 0.68) / 0.32, 1.8) * 16 : 0;
    const topFlare = t < 0.22 ? Math.pow((0.22 - t) / 0.22, 1.5) * 12 : 0;
    const hw = 9.8 + flare + topFlare + Math.sin(y * 0.13) * 1.1;
    const cx = 82 + Math.sin(y * 0.05) * 1.3;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (t > 0.91 && Math.abs(u) < (t - 0.91) * 2.4) continue;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const fissure = Math.sin(u * 12 + snoise(x * 0.22, y * 0.1) * 4) * 0.14;
      const cast = t < 0.35 ? -0.34 * (1 - t / 0.35) : 0;
      trunkRaw[y * N + x] = pick(barkR, 0.32 + z * 0.44 - u * 0.28 + fissure + cast, x, y, 0.24);
    }
  }

  // Blazing crimson-vermilion-gold layered maple canopy
  const clusters = [
    { x: 52, y: 78, rx: 24, ry: 17, bias: -0.28 },
    { x: 112, y: 77, rx: 25, ry: 18, bias: -0.34 },
    { x: 82, y: 80, rx: 28, ry: 16, bias: -0.26 },
    { x: 42, y: 63, rx: 22, ry: 17, bias: 0.04 },
    { x: 121, y: 63, rx: 23, ry: 17, bias: -0.18 },
    { x: 64, y: 60, rx: 27, ry: 20, bias: 0.14 },
    { x: 100, y: 59, rx: 27, ry: 20, bias: -0.05 },
    { x: 82, y: 56, rx: 26, ry: 19, bias: 0.12 },
    { x: 59, y: 43, rx: 23, ry: 16, bias: 0.30 },
    { x: 102, y: 43, rx: 22, ry: 16, bias: 0.14 },
    { x: 80, y: 36, rx: 25, ry: 18, bias: 0.40 }
  ];

  for (const cl of clusters) {
    for (let y = Math.floor(cl.y - cl.ry - 5); y <= Math.ceil(cl.y + cl.ry + 5); y++) {
      for (let x = Math.floor(cl.x - cl.rx - 5); x <= Math.ceil(cl.x + cl.rx + 5); x++) {
        if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) continue;
        const u = (x - cl.x) / cl.rx;
        const v = (y - cl.y) / cl.ry;
        const ang = Math.atan2(v, u);
        // Slightly sharper jagged palmate leaf clusters than oak
        const jagged = 0.11 * Math.sin(ang * 12 + cl.x * 0.2) + 0.07 * snoise(x * 0.38, y * 0.38);
        const d = Math.hypot(u, v) + jagged;
        if (d > 1.0) continue;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(1, d * d)));
        const nL = snoise(x * 0.48 - cl.y * 0.1, y * 0.48 + cl.x * 0.1);
        let lit = 0.44 + z * 0.28 - u * 0.22 - v * 0.28 + cl.bias + (nL - 0.5) * 0.44;
        if (nL > 0.72 && lit > 0.4) lit += 0.16;
        if (nL < 0.28) lit -= 0.18;
        if (d > 0.88 && v > 0.15) lit -= 0.20;
        crownRaw[y * N + x] = pick(mapleR, lit, x, y, 0.25);
      }
    }
  }

  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (trunkRaw[i]) trunkBuf[i] = trunkRaw[i];
      else if (trunkRaw[i - 1] || trunkRaw[i + 1] || trunkRaw[i - N] || trunkRaw[i + N]) trunkBuf[i] = inkB;

      if (crownRaw[i]) crownBuf[i] = crownRaw[i];
      else if (crownRaw[i - 1] || crownRaw[i + 1] || crownRaw[i - N] || crownRaw[i + N]) {
        crownBuf[i] = y < 50 ? inkL : inkM;
      }
    }
  }

  const falling = [
    { x0: 46, y0: 84, dx: 22, dy: 52, off: 0, col: mapleR[4], sp: 1 },
    { x0: 112, y0: 82, dx: 18, dy: 55, off: 8, col: mapleR[2], sp: -1 },
    { x0: 68, y0: 85, dx: 14, dy: 50, off: 16, col: mapleR[5], sp: 1 },
    { x0: 98, y0: 78, dx: -18, dy: 58, off: 24, col: mapleR[3], sp: -1 },
    { x0: 54, y0: 78, dx: -14, dy: 56, off: 32, col: mapleR[4], sp: 1 },
    { x0: 120, y0: 74, dx: 15, dy: 62, off: 40, col: mapleR[5], sp: -1 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    out.set(trunkBuf);

    // Gentle wind sway across autumn canopy
    for (let y = 8; y <= 105; y++) {
      const flex = clamp((103 - y) / 84, 0, 1);
      const dx = Math.round(Math.sin(ph + y * 0.032) * 2.8 * flex * flex);
      const dy = Math.round(Math.cos(ph) * 0.7 * flex);
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 6; x < N - 6; x++) {
        const sx = x - dx;
        if (sx < 0 || sx >= N) continue;
        const c = crownBuf[sy * N + sx];
        if (c) out[y * N + x] = c;
      }
    }

    // Drifting crimson & gold maple leaves
    for (const lf of falling) {
      const t = ((f + lf.off) % PERIOD) / PERIOD;
      const lx = Math.round(lf.x0 + lf.dx * t + Math.sin(t * Math.PI * 4 * lf.sp) * 6.0);
      const ly = Math.round(lf.y0 + lf.dy * t);
      if (lx > 4 && ly > 4 && lx < N - 5 && ly < N - 5) {
        out[ly * N + lx] = lf.col;
        out[ly * N + lx + 1] = mapleR[6];
        out[(ly + 1) * N + lx] = mapleR[1];
        out[(ly + 1) * N + lx - 1] = lf.col;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_autumn_maple_tree_hi;
}
]);
