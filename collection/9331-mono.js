window.pixelBatch("9331-mono",[
function(){
const street_drinking_fountain_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function setPx(arr, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) arr[yi * S + xi] = c;
  }

  function fillDisc(arr, cx, cy, r, fn) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= r * r + 0.25) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y, Math.sqrt(d2) / (r || 1), dx, dy) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillOval(arr, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillRoundRect(arr, x0, y0, w, h, r, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const cx = clamp(x, x0 + r, x1 - r);
        const cy = clamp(y, y0 + r, y1 - r);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function strokeLine(arr, x0, y0, x1, y1, c, r = 0.6) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      fillDisc(arr, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, c);
    }
  }

  function addOutline(arr, thickness = 2) {
    const tmp = new Uint8Array(arr);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (tmp[y * S + x]) continue;
        let hit = false;
        for (let dy = -thickness; dy <= thickness && !hit; dy++) {
          for (let dx = -thickness; dx <= thickness; dx++) {
            if (dx * dx + dy * dy <= thickness * thickness + 0.5 && tmp[(y + dy) * S + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) arr[y * S + x] = 1;
      }
    }
  }

  function drawGrassTuft(arr, bx, by, dir) {
    strokeLine(arr, bx, by, bx + dir * 7, by - 12, 1, 1.5);
    strokeLine(arr, bx + dir * 3, by, bx + dir * 11, by - 7, 1, 1.3);
    strokeLine(arr, bx - dir * 3, by, bx - dir * 6, by - 10, 1, 1.3);
    strokeLine(arr, bx, by, bx + dir * 6, by - 11, 2, 0.5);
  }

  function buildBase() {
    // Ground circular mound & grass blades framing pedestal foot
    fillOval(base, 78, 132, 46, 9, (x, y, u, v, d) => {
      if (d > 0.85) return 1;
      return bayer(x, y) < 0.34 + v * 0.25 ? 1 : 2;
    });

    // Flared ceramic pedestal base foot
    fillOval(base, 78, 126, 29, 10, (x, y, u, v, d) => {
      if (d > 0.86) return 1;
      if (v < -0.35 && u < 0.3) return 2;
      return bayer(x, y) < 0.14 + (u + 0.5) * 0.22 + v * 0.18 ? 1 : 2;
    });

    // Sculpted ceramic pedestal column
    for (let y = 78; y <= 126; y++) {
      const t = (y - 78) / 48;
      const halfW = 16 + t * 5 + Math.pow(t, 3) * 4;
      for (let x = Math.floor(78 - halfW); x <= Math.ceil(78 + halfW); x++) {
        const u = (x - 78) / halfW;
        if (Math.abs(u) > 0.91) {
          setPx(base, x, y, 1);
          continue;
        }
        // Subtle shadow directly beneath wide bowl belly
        let shade = 0.06 + (u > 0.1 ? u * 0.38 : 0);
        if (y < 90) shade += (90 - y) * 0.032;
        if (u > -0.62 && u < -0.2) shade = 0.0; // crisp sunlit white column ridge
        setPx(base, x, y, bayer(x, y) < clamp(shade, 0, 0.82) ? 1 : 2);
      }
    }

    // Recessed metal push-button faucet valve plate on column front
    fillRoundRect(base, 71, 96, 14, 15, 3, (x, y) => {
      if (x === 71 || x === 84 || y === 96 || y === 110) return 1;
      return bayer(x, y) < 0.32 ? 1 : 2;
    });
    fillDisc(base, 78, 103, 3.6, (x, y, rn, dx, dy) => (rn > 0.72 ? 1 : (dx < 0 && dy < 0) ? 2 : bayer(x, y) < 0.55 ? 1 : 2));

    // Rounded ceramic basin belly (deep sculpted bowl underneath rim)
    fillOval(base, 78, 70, 48, 22, (x, y, u, v, d) => {
      if (v < -0.2) return 0; // rim drawn on top
      if (d > 0.9) return 1;
      let shade = 0.08 + Math.max(0, v) * 0.42 + (u > 0 ? u * 0.25 : 0);
      if (u < -0.15 && v > 0.0 && v < 0.55) shade *= 0.25;
      if (v > 0.75) shade += 0.22;
      return bayer(x, y) < clamp(shade, 0, 0.9) ? 1 : 2;
    });

    // Wide oval upper porcelain basin rim
    fillOval(base, 78, 63, 49, 17, (x, y, u, v, d) => {
      if (d > 0.89) return 1;
      // Inner recessed pool dish
      if (d < 0.72) {
        // Subtle water pool halftone with oval shadow under spout
        return bayer(x, y) < 0.2 + (v < -0.1 ? 0.14 : 0) ? 1 : 2;
      }
      // Crisp white sunlit upper rim bevel
      return (v < 0.25 || u < 0.2) ? 2 : bayer(x, y) < 0.22 ? 1 : 2;
    });

    // Central dark drain hole inside bowl
    fillOval(base, 86, 65, 6.5, 2.8, (x, y) => (x % 3 === 0 ? 2 : 1));

    // Curved chrome faucet spout mounted on left rim
    fillOval(base, 43, 56, 7.5, 4.5, (x, y, u, v, d) => (d > 0.78 ? 1 : v < 0 ? 2 : bayer(x, y) < 0.55 ? 1 : 2));
    strokeLine(base, 43, 56, 43, 45, 1, 4.0);
    strokeLine(base, 42, 55, 42, 44, 2, 1.8);
    strokeLine(base, 43, 44, 52, 41, 1, 3.6);
    strokeLine(base, 43, 43, 51, 40, 2, 1.6);
    // Nozzle tip pointing up-right
    fillDisc(base, 53, 41, 3.2, 1);
    setPx(base, 53, 40, 2);

    // Park grass blade tufts around pedestal base
    drawGrassTuft(base, 39, 130, -1);
    drawGrassTuft(base, 117, 130, 1);
    drawGrassTuft(base, 54, 136, -1);
    drawGrassTuft(base, 102, 136, 1);

    addOutline(base, 2);
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const phase = (f / 36) * Math.PI * 2;
    buf.set(base);

    // Animated parabolic sparkling water stream arcing from nozzle (54,39) to basin pool (94,63)
    const numBeads = 22;
    // Outer ink edge pass for crystal-clear visibility against light or dark bg
    for (let i = 0; i <= numBeads; i++) {
      const t = i / numBeads;
      const wx = 54 + t * 40;
      const wy = 39 + t * 24 - Math.sin(t * Math.PI) * 26;
      const r = 3.2 + Math.sin(t * Math.PI) * 1.1;
      fillDisc(buf, wx, wy, r + 1.0, 1);
    }
    // Inner glistening water ribbon with smooth 36-frame rushing highlights
    for (let i = 0; i <= numBeads; i++) {
      const t = i / numBeads;
      const wx = 54 + t * 40;
      const wy = 39 + t * 24 - Math.sin(t * Math.PI) * 26;
      const r = 2.6 + Math.sin(t * Math.PI) * 0.85;
      const shimmer = Math.sin(t * 10 - phase);
      fillDisc(buf, wx, wy, r, (x, y) => {
        if (shimmer > 0.05) return 2;
        return bayer(x, y) < 0.18 ? 1 : 2;
      });
    }

    // Expanding concentric splash ripple rings inside basin water pool (94,63)
    for (let w = 0; w < 2; w++) {
      const p = ((f + w * 18) % 36) / 36;
      const rx = 4 + p * 16;
      const ry = 1.6 + p * 5.2;
      const steps = 26;
      for (let i = 0; i <= steps; i++) {
        const ang = (i / steps) * Math.PI * 2;
        const px = 94 + Math.cos(ang) * rx;
        const py = 63 + Math.sin(ang) * ry;
        if (i % 2 === 0 || p < 0.55) {
          setPx(buf, px, py, p < 0.65 ? 1 : 2);
          if (p < 0.45) setPx(buf, px, py - 1, 2);
        }
      }
    }

    // Bouncing crisp water splash droplets near impact point
    for (let d = 0; d < 4; d++) {
      const dp = ((f + d * 9) % 36) / 36;
      if (dp > 0.65) continue;
      const lt = dp / 0.65;
      const side = d % 2 === 0 ? -1 : 1;
      const dx = 94 + side * (4 + lt * 15);
      const dy = 61 - Math.sin(lt * Math.PI) * (11 + (d % 2) * 6);
      fillDisc(buf, dx, dy, lt < 0.6 ? 2.2 : 1.5, 1);
      setPx(buf, dx, dy, 2);
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_drinking_fountain_mono;
},
function(){
const street_bike_rack_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function setPx(arr, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) arr[yi * S + xi] = c;
  }

  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function fillPoly(arr, pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0]; if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (inPoly(x + 0.5, y + 0.5, pts)) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillDisc(arr, cx, cy, r, fn) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= r * r + 0.25) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y, Math.sqrt(d2) / (r || 1), dx, dy) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillOval(arr, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function sparkle(arr, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(arr, x + i, y - 1, 1);
      setPx(arr, x + i, y + 1, 1);
      setPx(arr, x - 1, y + i, 1);
      setPx(arr, x + 1, y + i, 1);
    }
    setPx(arr, x - r - 2, y, 1);
    setPx(arr, x + r + 2, y, 1);
    setPx(arr, x, y - r - 2, 1);
    setPx(arr, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      setPx(arr, x + i, y, 2);
      setPx(arr, x, y + i, 2);
    }
  }

  function addOutline(arr, thickness = 2) {
    const tmp = new Uint8Array(arr);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (tmp[y * S + x]) continue;
        let hit = false;
        for (let dy = -thickness; dy <= thickness && !hit; dy++) {
          for (let dx = -thickness; dx <= thickness; dx++) {
            if (dx * dx + dy * dy <= thickness * thickness + 0.5 && tmp[(y + dy) * S + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) arr[y * S + x] = 1;
      }
    }
  }

  // Draws a single 3D tubular metallic U-arch with chrome cylinder reflection
  function drawArch(arr, cx, baseY, halfW, topY, tubeR, sheenX) {
    const archCenterY = topY + halfW;
    const pts = [];
    // Left vertical leg bottom -> top
    for (let y = baseY; y >= archCenterY; y -= 1.5) pts.push([cx - halfW, y, -1, 0]);
    // Semicircular top crown
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const a = Math.PI + (i / steps) * Math.PI;
      pts.push([cx + Math.cos(a) * halfW, archCenterY + Math.sin(a) * halfW, Math.cos(a), Math.sin(a)]);
    }
    // Right vertical leg top -> bottom
    for (let y = archCenterY; y <= baseY; y += 1.5) pts.push([cx + halfW, y, 1, 0]);

    // Bold ink outer outline pass
    for (const [px, py] of pts) {
      fillDisc(arr, px, py, tubeR + 2.0, 1);
    }
    // Chrome tube shading pass
    for (const [px, py, nx, ny] of pts) {
      const sheenHit = sheenX >= 0 && Math.abs(px - sheenX) < 6.5;
      fillDisc(arr, px, py, tubeR, (x, y, rn, dx, dy) => {
        if (sheenHit) return 2;
        const proj = (dx * -0.55 + dy * -0.65) / (tubeR || 1);
        if (proj > 0.35) return 2; // bright sunlit steel spine
        if (proj > 0.0) return bayer(x, y) < 0.25 ? 1 : 2;
        if (proj < -0.52) return 1; // crisp dark underside shadow
        return bayer(x, y) < 0.62 - (nx + ny) * 0.05 ? 1 : 2;
      });
    }
    // Base flange collar plate
    fillOval(arr, cx - halfW, baseY, tubeR + 4, 3.2, (x, y, u, v, d) => (d > 0.72 ? 1 : 2));
    fillOval(arr, cx + halfW, baseY, tubeR + 4, 3.2, (x, y, u, v, d) => (d > 0.72 ? 1 : 2));
  }

  function drawReflector(arr, cx, cy, isLit) {
    fillDisc(arr, cx, cy, 8.2, 1);
    fillDisc(arr, cx, cy, 6.2, (x, y, rn, dx, dy) => {
      if (isLit) return 2;
      // Diamond-prism bicycle safety reflector crosshatch!
      const grid = ((dx + dy) % 3 === 0) || ((dx - dy) % 3 === 0);
      if (rn > 0.78) return 1;
      return grid ? 1 : 2;
    });
    if (!isLit) fillDisc(arr, cx - 2, cy - 2, 1.5, 2);
  }

  function buildBase() {
    // Ground perspective angled mounting rail bar
    const railTop = [[13, 120], [126, 94], [142, 102], [28, 130]];
    const railFront = [[28, 130], [142, 102], [142, 114], [28, 141]];
    const railLeft = [[13, 120], [28, 130], [28, 141], [13, 131]];

    fillPoly(base, railTop, (x, y) => bayer(x, y) < 0.42 ? 1 : 2);
    fillPoly(base, railFront, (x, y) => {
      if (y === 131 || y === 130) return 2;
      return bayer(x, y) < 0.8 ? 1 : 2;
    });
    fillPoly(base, railLeft, 1);

    // Subtle bolts along floor rail
    for (let i = 0; i < 4; i++) {
      const bx = 38 + i * 32;
      const by = 132 - i * 8;
      fillDisc(base, bx, by, 1.8, 2);
    }

    // Cast shadow strip under angled floor rail
    for (let x = 22; x <= 140; x++) {
      const sy = 141 - Math.round((x - 28) * 0.23);
      if (sy < S - 3 && bayer(x, sy) < 0.65) setPx(base, x, sy + 2, 1);
    }

    addOutline(base, 2);
  }

  const archSpecs = [
    { cx: 112, baseY: 108, halfW: 16, topY: 32, r: 5.2 },
    { cx: 78, baseY: 117, halfW: 17, topY: 39, r: 5.8 },
    { cx: 43, baseY: 126, halfW: 18, topY: 47, r: 6.4 }
  ];

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(base);

    const sheenX = 12 + (f / 48) * 145;

    // Paint arches back-to-front so perspective overlaps cleanly!
    for (const a of archSpecs) {
      drawArch(buf, a.cx, a.baseY, a.halfW, a.topY, a.r, sheenX);
    }

    // Safety reflectors mounted on left & right end arches
    const litL = Math.abs(25 - sheenX) < 12;
    const litR = Math.abs(128 - sheenX) < 12;
    drawReflector(buf, 25, 86, litL);
    drawReflector(buf, 128, 70, litR);

    // Crisp sparkle bursts when metallic sheen passes reflectors
    if (f >= 4 && f <= 16) {
      sparkle(buf, 25, 86, Math.round(Math.sin(((f - 4) / 12) * Math.PI) * 6.5));
    }
    if (f >= 30 && f <= 42) {
      sparkle(buf, 128, 70, Math.round(Math.sin(((f - 30) / 12) * Math.PI) * 6.5));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_bike_rack_mono;
},
function(){
const street_road_mirror_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function setPx(arr, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) arr[yi * S + xi] = c;
  }

  function fillDisc(arr, cx, cy, r, fn) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= r * r + 0.25) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y, Math.sqrt(d2) / (r || 1), dx, dy) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillOval(arr, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillRoundRect(arr, x0, y0, w, h, r, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const cx = clamp(x, x0 + r, x1 - r);
        const cy = clamp(y, y0 + r, y1 - r);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function sparkle(arr, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(arr, x + i, y - 1, 1);
      setPx(arr, x + i, y + 1, 1);
      setPx(arr, x - 1, y + i, 1);
      setPx(arr, x + 1, y + i, 1);
    }
    setPx(arr, x - r - 2, y, 1);
    setPx(arr, x + r + 2, y, 1);
    setPx(arr, x, y - r - 2, 1);
    setPx(arr, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      setPx(arr, x + i, y, 2);
      setPx(arr, x, y + i, 2);
    }
  }

  function addOutline(arr, thickness = 2) {
    const tmp = new Uint8Array(arr);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (tmp[y * S + x]) continue;
        let hit = false;
        for (let dy = -thickness; dy <= thickness && !hit; dy++) {
          for (let dx = -thickness; dx <= thickness; dx++) {
            if (dx * dx + dy * dy <= thickness * thickness + 0.5 && tmp[(y + dy) * S + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) arr[y * S + x] = 1;
      }
    }
  }

  const mcx = 78, mcy = 67;

  function buildBase() {
    // Support steel pole base & collar flange
    fillOval(base, 78, 134, 18, 7, (x, y, u, v, d) => (d > 0.78 ? 1 : v < -0.15 ? 2 : bayer(x, y) < 0.55 ? 1 : 2));
    for (let y = 104; y <= 134; y++) {
      for (let x = 70; x <= 86; x++) {
        if (x === 70 || x === 86) setPx(base, x, y, 1);
        else if (x <= 75) setPx(base, x, y, 2);
        else setPx(base, x, y, bayer(x, y) < (x - 74) * 0.08 ? 1 : 2);
      }
    }
    // Lower mounting bracket collar rings
    fillRoundRect(base, 66, 108, 24, 6, 2, (x, y) => (y === 109 ? 2 : bayer(x, y) < 0.68 ? 1 : 2));
    fillDisc(base, 70, 111, 1.3, 2);
    fillDisc(base, 86, 111, 1.3, 2);

    // Overhanging protective orange sun visor/hood crescent arcing across top
    fillOval(base, mcx, mcy - 8, 49, 43, (x, y, u, v, d) => {
      if (v > 0.35) return 0;
      if (d > 0.92) return 1;
      // Bright sunlit top crest
      if (v < -0.78 && u < 0.5) return 2;
      // Expressive radial hatching representing orange painted metal hood
      const ang = Math.atan2(v, u);
      const radial = Math.abs(Math.sin(ang * 14)) < 0.14;
      const shade = 0.42 + (u > 0.2 ? 0.2 : 0) + (radial ? 0.16 : 0);
      return bayer(x, y) < clamp(shade, 0.12, 0.85) ? 1 : 2;
    });

    // Round outer safety orange rim frame housing
    fillDisc(base, mcx, mcy, 44.5, (x, y, rn, dx, dy) => {
      if (rn > 0.93) return 1;
      // Crisp bevel ring highlight
      if (rn > 0.85) {
        if (dx < 8 && dy < 8) return 2;
        return bayer(x, y) < 0.48 ? 1 : 2;
      }
      // Deep inner cast shadow under hood brow
      if (rn > 0.78) {
        return dy < -10 ? 1 : bayer(x, y) < 0.65 ? 1 : 2;
      }
      return 1;
    });

    // Ground shadow ticks
    for (let x = 62; x <= 94; x++) {
      if (bayer(x, 142) < 0.65) setPx(base, x, 142, 1);
    }

    addOutline(base, 2);
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    buf.set(base);

    // Draw convex glass mirror scene clipped inside r = 34.5
    const cloudDrift = Math.sin(phase) * 5;
    const sheenPos = -56 + (f / 48) * 116;

    for (let dy = -34; dy <= 34; dy++) {
      for (let dx = -34; dx <= 34; dx++) {
        const r2 = dx * dx + dy * dy;
        if (r2 > 34 * 34) continue;
        const rn = Math.sqrt(r2) / 34;
        const x = mcx + dx, y = mcy + dy;

        // Convex horizon curves slightly downward near edges!
        const horizon = 7 + (dx * dx) * 0.004;
        let col = 2;

        if (dy < horizon) {
          // Reflected sky with delicate sparse horizontal hatching
          col = (dy % 5 === 0 && (dx & 1) === 0 && bayer(x, y) < 0.35) ? 1 : 2;
          // Fluffy drifting cloud silhouette in mirror sky
          const cx1 = -8 + cloudDrift, cy1 = -12;
          const dCloud1 = Math.hypot((dx - cx1) / 14, (dy - cy1) / 6.5);
          const dCloud2 = Math.hypot((dx - (cx1 + 8)) / 9, (dy - (cy1 + 2)) / 5);
          const dCloud3 = Math.hypot((dx - (cx1 - 7)) / 8, (dy - (cy1 + 2)) / 4.5);
          if (Math.min(dCloud1, dCloud2, dCloud3) <= 1.0) {
            col = Math.min(dCloud1, dCloud2, dCloud3) > 0.85 ? 1 : 2;
          }
          // Subtle visor shadow cast across top curved edge of glass
          if (dy < -24) col = bayer(x, y) < 0.6 ? 1 : 2;
        } else {
          // Perspective asphalt road converging toward horizon center
          const roadT = (dy - horizon) / (34 - horizon);
          const roadHalfW = 2.5 + roadT * 21;
          if (Math.abs(dx) <= roadHalfW) {
            // Dashed center white highway stripe
            if (Math.abs(dx) < 1.2 + roadT * 0.9 && ((Math.floor((dy - horizon) * 0.45)) & 1) === 0) {
              col = 2;
            } else {
              col = bayer(x, y) < 0.72 - roadT * 0.14 ? 1 : 2;
            }
          } else {
            // Grassy roadside hills with woodcut horizontal hatching
            const hillTone = 0.26 + (Math.abs(dx) / 34) * 0.22 + ((dy % 4 === 0) ? 0.14 : 0);
            col = bayer(x, y) < clamp(hillTone, 0.12, 0.72) ? 1 : 2;
          }
          if (Math.abs(dy - horizon) < 1.2) col = 1;
        }

        // Curved glass dome specular band sliding diagonally across mirror
        const bend = (rn * rn) * 6;
        const dSheen = Math.abs(dx * 0.75 + dy * 0.66 - bend - sheenPos);
        if (dSheen < 4.5) {
          col = 2;
        } else if (dSheen < 5.6 && (dx + dy) % 2 === 0 && dy > horizon) {
          col = 2;
        }

        setPx(buf, x, y, col);
      }
    }

    // Permanent tiny white highlight arc inside upper-left glass rim
    for (let a = -2.45; a <= -1.75; a += 0.08) {
      fillDisc(buf, mcx + Math.cos(a) * 27, mcy + Math.sin(a) * 27, 1.4, 2);
    }

    // Sparkle bursts on bezel corner
    const sp = f % 24;
    if (sp < 10) {
      sparkle(buf, 108, 36, Math.round(Math.sin((sp / 10) * Math.PI) * 6.5));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_road_mirror_mono;
},
function(){
const street_bollards_chain_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function setPx(arr, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) arr[yi * S + xi] = c;
  }

  function fillDisc(arr, cx, cy, r, fn) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= r * r + 0.25) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y, Math.sqrt(d2) / (r || 1), dx, dy) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillOval(arr, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillRotOvalRing(arr, cx, cy, rx, ry, ang, innerScale, fn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.ceil(Math.max(rx, ry)) + 3;
    // Bold black outer halo for chain link crispness
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const u = (dx * ca + dy * sa) / (rx + 1.5);
        const v = (-dx * sa + dy * ca) / (ry + 1.5);
        const d = u * u + v * v;
        const ui = (dx * ca + dy * sa) / (rx * innerScale);
        const vi = (-dx * sa + dy * ca) / (ry * innerScale);
        if (d <= 1.0 && ui * ui + vi * vi >= 0.72) setPx(arr, cx + dx, cy + dy, 1);
      }
    }
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        const ui = (dx * ca + dy * sa) / (rx * innerScale);
        const vi = (-dx * sa + dy * ca) / (ry * innerScale);
        if (d <= 1.0 && ui * ui + vi * vi >= 1.0) {
          const c = typeof fn === "function" ? fn(cx + dx, cy + dy, u, v) : fn;
          if (c) setPx(arr, cx + dx, cy + dy, c);
        }
      }
    }
  }

  function sparkle(arr, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(arr, x + i, y - 1, 1);
      setPx(arr, x + i, y + 1, 1);
      setPx(arr, x - 1, y + i, 1);
      setPx(arr, x + 1, y + i, 1);
    }
    setPx(arr, x - r - 2, y, 1);
    setPx(arr, x + r + 2, y, 1);
    setPx(arr, x, y - r - 2, 1);
    setPx(arr, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      setPx(arr, x + i, y, 2);
      setPx(arr, x, y + i, 2);
    }
  }

  function addOutline(arr, thickness = 2) {
    const tmp = new Uint8Array(arr);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (tmp[y * S + x]) continue;
        let hit = false;
        for (let dy = -thickness; dy <= thickness && !hit; dy++) {
          for (let dx = -thickness; dx <= thickness; dx++) {
            if (dx * dx + dy * dy <= thickness * thickness + 0.5 && tmp[(y + dy) * S + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) arr[y * S + x] = 1;
      }
    }
  }

  function drawBollard(arr, cx) {
    // Weighted circular cast base pedestal
    fillOval(arr, cx, 128, 19, 8.5, (x, y, u, v, d) => {
      if (d > 0.84) return 1;
      if (v < -0.3 && u < 0.35) return 2;
      return bayer(x, y) < 0.62 + v * 0.2 ? 1 : 2;
    });
    fillOval(arr, cx, 123, 14, 5.5, (x, y, u, v, d) => (d > 0.78 ? 1 : v < 0 ? 2 : bayer(x, y) < 0.45 ? 1 : 2));

    // Tapered cylindrical body with alternating white & red hatched warning stripes
    for (let y = 38; y <= 122; y++) {
      const t = (y - 38) / 84;
      const halfW = 10.5 + t * 3.2;
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
        const u = (x - cx) / halfW;
        // Curved stripe coordinate wraps around cylinder face!
        const curveY = y - Math.sqrt(Math.max(0, 1 - u * u)) * 3.5;
        const band = Math.floor((curveY - 34) / 14);
        const isRed = (band % 2 === 0);

        if (Math.abs(u) > 0.88) {
          setPx(arr, x, y, 1);
          continue;
        }
        if (isRed) {
          // Bold engraved red warning stripe
          if (u > -0.6 && u < -0.25) {
            setPx(arr, x, y, 2);
          } else {
            const diag = ((x + y) % 4 === 0);
            const tone = 0.56 + (u > 0.15 ? 0.22 : 0) + (diag ? 0.1 : 0);
            setPx(arr, x, y, bayer(x, y) < clamp(tone, 0.25, 0.92) ? 1 : 2);
          }
        } else {
          // Crisp luminous white reflective stripe
          const tone = u > 0.3 ? (u - 0.3) * 0.55 : 0.0;
          setPx(arr, x, y, bayer(x, y) < tone ? 1 : 2);
        }
      }
    }

    // Domed red top cap with specular oval highlight
    fillOval(arr, cx, 38, 10.8, 8.5, (x, y, u, v, d) => {
      if (v > 0.25) return 0;
      if (d > 0.86) return 1;
      if (u > -0.55 && u < -0.1 && v < -0.15) return 2;
      return bayer(x, y) < 0.58 + u * 0.2 ? 1 : 2;
    });

    // Ground contact shadow ticks under base
    for (let x = cx - 18; x <= cx + 18; x++) {
      if (bayer(x, 138) < 0.68) setPx(arr, x, 138, 1);
    }
  }

  function buildBase() {
    drawBollard(base, 31);
    drawBollard(base, 125);

    // Metal chain attachment collars/eyebolts on inward facing sides
    for (const [bx, dir] of [[42, 1], [114, -1]]) {
      fillDisc(base, bx + dir * 2, 56, 4.2, (x, y, rn, dx, dy) => (rn > 0.72 ? 1 : (dx < 0 && dy < 0) ? 2 : bayer(x, y) < 0.55 ? 1 : 2));
      fillDisc(base, bx + dir * 2, 56, 1.5, 1);
    }

    addOutline(base, 2);
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    buf.set(base);

    // Gentle pendulum sway on hanging metal chain!
    const swayY = Math.sin(phase) * 7.5;
    const swayX = Math.cos(phase) * 2.5;
    const numLinks = 13;
    const x0 = 44, y0 = 56;
    const x1 = 112, y1 = 56;
    const sag = 39 + swayY;
    const sheenIdx = (f / 48) * numLinks;

    for (let i = 0; i < numLinks; i++) {
      const t = i / (numLinks - 1);
      const lx = x0 + (x1 - x0) * t + Math.sin(t * Math.PI) * swayX;
      const ly = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag;
      // Tangent angle of catenary curve
      const dx = (x1 - x0) / (numLinks - 1) + Math.cos(t * Math.PI) * Math.PI * swayX / numLinks;
      const dy = Math.cos(t * Math.PI) * Math.PI * sag / numLinks;
      const ang = Math.atan2(dy, dx);
      const glint = Math.abs(i - sheenIdx) < 1.8;

      if (i % 2 === 0) {
        // Broad side-facing forged oval chain link
        fillRotOvalRing(buf, lx, ly, 6.2, 4.0, ang, 0.52, (x, y, u, v) => {
          if (glint) return 2;
          return v < -0.1 ? 2 : bayer(x, y) < 0.5 ? 1 : 2;
        });
      } else {
        // Edge-on interlocking connector bar link
        const ca = Math.cos(ang), sa = Math.sin(ang);
        for (let s = -4.5; s <= 4.5; s += 1.0) {
          fillDisc(buf, lx + ca * s, ly + sa * s, 2.5, 1);
        }
        for (let s = -3.8; s <= 3.8; s += 1.0) {
          fillDisc(buf, lx + ca * s, ly + sa * s - 0.6, glint ? 1.5 : 1.0, 2);
        }
      }
    }

    // Crisp sparkle popping off sagging center metal link
    const sp = f % 24;
    if (sp < 10) {
      sparkle(buf, 78 + Math.round(swayX), 56 + Math.round(sag) - 8, Math.round(Math.sin((sp / 10) * Math.PI) * 5.8));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_bollards_chain_mono;
},
function(){
const street_manhole_round_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N);
  const relief = new Uint8Array(N); // 1 where raised iron pattern lives
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function setPx(arr, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) arr[yi * S + xi] = c;
  }

  function addOutline(arr, thickness = 2) {
    const tmp = new Uint8Array(arr);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (tmp[y * S + x]) continue;
        let hit = false;
        for (let dy = -thickness; dy <= thickness && !hit; dy++) {
          for (let dx = -thickness; dx <= thickness; dx++) {
            if (dx * dx + dy * dy <= thickness * thickness + 0.5 && tmp[(y + dy) * S + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) arr[y * S + x] = 1;
      }
    }
  }

  function sparkle(arr, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(arr, x + i, y - 1, 1);
      setPx(arr, x + i, y + 1, 1);
      setPx(arr, x - 1, y + i, 1);
      setPx(arr, x + 1, y + i, 1);
    }
    setPx(arr, x - r - 2, y, 1);
    setPx(arr, x + r + 2, y, 1);
    setPx(arr, x, y - r - 2, 1);
    setPx(arr, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      setPx(arr, x + i, y, 2);
      setPx(arr, x, y + i, 2);
    }
  }

  const cx = 78, cy = 78;

  function buildBase() {
    for (let y = 14; y <= 142; y++) {
      for (let x = 14; x <= 142; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > 61.5) continue;
        const ang = Math.atan2(dy, dx);
        const lit = (-dx - dy) / 86; // top-left sunlight

        let c = 1;
        let isRaised = false;

        if (r > 56.5) {
          // Outer heavy cast-iron frame lip with radial grip notches
          isRaised = true;
          const notch = Math.abs(Math.sin(ang * 16)) < 0.16;
          if (notch) {
            c = 1; isRaised = false;
          } else {
            c = lit > -0.1 ? (bayer(x, y) < 0.42 ? 1 : 2) : bayer(x, y) < 0.72 ? 1 : 2;
          }
        } else if (r > 53.5) {
          // Recessed seam groove ring
          c = 1;
        } else if (r > 38.5) {
          // Ornate wave-scale (Seigaiha-inspired) concentric ring relief!
          const uWave = (r - 38.5) / 15.0;
          const sector = Math.sin(ang * 12 + (uWave > 0.5 ? Math.PI : 0));
          const waveCrest = Math.abs(((r - 38.5) + sector * 3.2) % 6.0 - 3.0);
          if (waveCrest < 1.15) {
            isRaised = true;
            c = bayer(x, y) < (lit > 0 ? 0.18 : 0.45) ? 1 : 2;
          } else if (waveCrest < 1.9) {
            c = 1;
          } else {
            c = bayer(x, y) < 0.68 - lit * 0.14 ? 1 : 2;
          }
        } else if (r > 35.5) {
          // Raised inner dividing bezel ring
          isRaised = true;
          c = lit > -0.2 ? 2 : bayer(x, y) < 0.48 ? 1 : 2;
        } else if (r > 23.5) {
          // Geometric radial anti-slip tread blocks ring
          const blockAng = ((ang + Math.PI) / (Math.PI * 2)) * 24;
          const inBlock = (blockAng - Math.floor(blockAng)) > 0.25 && (blockAng - Math.floor(blockAng)) < 0.78;
          const ringSplit = r > 29.0 && r < 30.8;
          if (inBlock && !ringSplit && r > 25.0 && r < 34.2) {
            isRaised = true;
            c = bayer(x, y) < (lit > 0 ? 0.16 : 0.42) ? 1 : 2;
          } else {
            c = bayer(x, y) < 0.78 ? 1 : 2;
          }
        } else if (r > 21.0) {
          // Inner frame ring surrounding flower medallion
          isRaised = true;
          c = lit > -0.15 ? 2 : bayer(x, y) < 0.42 ? 1 : 2;
        } else if (r > 5.8) {
          // Sculpted 6-petal central flower emblem!
          const petal = Math.abs(Math.cos(ang * 3));
          const petalEdge = 9.0 + petal * 11.2;
          if (r < petalEdge && petal > 0.22) {
            isRaised = true;
            // Inner petal spine groove + bright upper bevel
            const spine = Math.abs(Math.sin(ang * 3)) < 0.1;
            if (spine && r < 16) c = 1;
            else if (r > petalEdge - 1.8) c = lit > -0.1 ? 2 : 1;
            else c = bayer(x, y) < (lit > 0 ? 0.18 : 0.46) ? 1 : 2;
          } else {
            // Deep recessed dark medallion pockets
            c = bayer(x, y) < 0.85 ? 1 : 2;
          }
        } else {
          // Center round forged rivet boss
          isRaised = true;
          if (r > 4.6) c = 1;
          else if (r < 2.2) c = (dx < 1 && dy < 1) ? 2 : 1;
          else c = lit > 0 ? 2 : bayer(x, y) < 0.4 ? 1 : 2;
        }

        // Recessed dual rectangular keyway pry holes near bottom & top rims
        if (Math.abs(dx) < 5 && Math.abs(dy - 50) < 2.2) { c = 1; isRaised = false; }
        if (Math.abs(dx) < 5 && Math.abs(dy + 50) < 2.2) { c = 1; isRaised = false; }

        setPx(base, x, y, c);
        if (isRaised) relief[y * S + x] = 1;
      }
    }

    addOutline(base, 2);
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(base);

    // Metallic diagonal sheen gliding smoothly across raised cast-iron relief!
    const sPos = -92 + (f / 48) * 184;
    for (let y = 18; y <= 138; y++) {
      for (let x = 18; x <= 138; x++) {
        const idx = y * S + x;
        if (!relief[idx]) continue;
        const d = Math.abs((x - cx) * 0.72 + (y - cy) * 0.69 - sPos);
        if (d < 8.0) {
          setPx(buf, x, y, 2);
        } else if (d < 13.0 && bayer(x, y) < 0.55) {
          setPx(buf, x, y, 2);
        }
      }
    }

    // Crisp sparkle glints over central flower hub and outer rim
    const sp1 = f % 24;
    if (sp1 < 10) {
      sparkle(buf, 78, 78, Math.round(Math.sin((sp1 / 10) * Math.PI) * 6.5));
    }
    const sp2 = (f + 12) % 48;
    if (sp2 < 10) {
      sparkle(buf, 48, 39, Math.round(Math.sin((sp2 / 10) * Math.PI) * 5.2));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_manhole_round_mono;
},
function(){
const street_public_clock_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function setPx(arr, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) arr[yi * S + xi] = c;
  }

  function fillDisc(arr, cx, cy, r, fn) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= r * r + 0.25) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y, Math.sqrt(d2) / (r || 1), dx, dy) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillOval(arr, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillRoundRect(arr, x0, y0, w, h, r, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const cx = clamp(x, x0 + r, x1 - r);
        const cy = clamp(y, y0 + r, y1 - r);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function addOutline(arr, thickness = 2) {
    const tmp = new Uint8Array(arr);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (tmp[y * S + x]) continue;
        let hit = false;
        for (let dy = -thickness; dy <= thickness && !hit; dy++) {
          for (let dx = -thickness; dx <= thickness; dx++) {
            if (dx * dx + dy * dy <= thickness * thickness + 0.5 && tmp[(y + dy) * S + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) arr[y * S + x] = 1;
      }
    }
  }

  function buildBase() {
    // Heavy flared silver pedestal foot base
    fillRoundRect(base, 50, 127, 56, 11, 4, (x, y) => {
      if (y === 128 && x > 54 && x < 102) return 2;
      if (y >= 135) return 1;
      return bayer(x, y) < 0.36 + (x > 80 ? 0.24 : 0) ? 1 : 2;
    });
    fillDisc(base, 56, 132, 1.4, 1);
    fillDisc(base, 100, 132, 1.4, 1);

    // Tapered cylindrical silver mounting column
    for (let y = 89; y <= 128; y++) {
      const t = (y - 89) / 39;
      const halfW = 10 + t * 4;
      for (let x = Math.floor(78 - halfW); x <= Math.ceil(78 + halfW); x++) {
        const u = (x - 78) / halfW;
        if (Math.abs(u) > 0.88) {
          setPx(base, x, y, 1);
          continue;
        }
        if (u > -0.62 && u < -0.18) setPx(base, x, y, 2);
        else setPx(base, x, y, bayer(x, y) < (u > 0 ? 0.52 + u * 0.2 : 0.22) ? 1 : 2);
      }
    }
    // Upper collar mounting neck under display box
    fillRoundRect(base, 61, 86, 34, 8, 2, (x, y) => (y === 87 ? 2 : bayer(x, y) < 0.65 ? 1 : 2));

    // Wide horizontal dark navy beveled display housing
    fillRoundRect(base, 14, 30, 128, 60, 9, (x, y) => {
      if (y <= 32 && x > 22 && x < 132) return 2;
      if (x <= 16 && y > 38 && y < 82) return 2;
      if (y >= 86) return 1;
      return bayer(x, y) < 0.72 + (x > 110 ? 0.14 : 0) ? 1 : 2;
    });

    // Subtle recessed outer inner bezel ridge
    fillRoundRect(base, 19, 35, 118, 50, 6, 1);

    // Deep pitch-black LED screen background with faint unlit dot matrix texture
    fillRoundRect(base, 23, 39, 110, 42, 4, (x, y) => {
      if ((x - 23) % 6 === 0 && (y - 39) % 6 === 0 && bayer(x, y) < 0.25) return 2;
      return 1;
    });

    // Top tiny decorative corner brackets framing display
    for (const [bx, by] of [[24, 40], [132, 40], [24, 80], [132, 80]]) {
      setPx(base, bx, by, 2);
    }

    // Small status roof cap sensor dome centered on top of cabinet
    fillOval(base, 78, 28, 12, 4, (x, y, u, v, d) => (d > 0.8 ? 1 : v < 0 ? 2 : bayer(x, y) < 0.55 ? 1 : 2));

    // Ground shadow ticks under pedestal
    for (let x = 52; x <= 104; x++) {
      if (bayer(x, 140) < 0.65) setPx(base, x, 140, 1);
    }

    addOutline(base, 2);
  }

  // Two symmetrical abstract 3x5 LED graphic blocks (zero text or numerals!)
  const gridCols = [
    [1, 1, 1, 1, 1],
    [1, 0, 1, 0, 1],
    [1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0],
    [1, 1, 0, 1, 1],
    [1, 0, 1, 0, 1],
    [1, 1, 1, 1, 1]
  ];

  function drawLedDot(arr, cx, cy, lit, big) {
    if (lit) {
      fillDisc(arr, cx, cy, big ? 2.2 : 1.8, 2);
    } else {
      setPx(arr, cx, cy, 1);
      if (((Math.round(cx) + Math.round(cy)) & 1) === 0) setPx(arr, cx, cy, 2);
    }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    buf.set(base);

    // Left circular analog-style LED dot ring (12 dot markers + sweeping hand dot!)
    const rcx = 47, rcy = 60, ringR = 14.5;
    const chaseIdx = Math.floor((f / 48) * 12) % 12;
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + (i / 12) * Math.PI * 2;
      const dist = Math.min((i - chaseIdx + 12) % 12, (chaseIdx - i + 12) % 12);
      const lit = (dist <= 1) || (i % 3 === 0);
      drawLedDot(buf, rcx + Math.cos(a) * ringR, rcy + Math.sin(a) * ringR, lit, dist === 0);
    }
    // Center ticking dot & tiny radial spoke
    const handAng = -Math.PI / 2 + (Math.floor(f / 4) / 12) * Math.PI * 2;
    for (let s = 3; s <= 9; s += 3) {
      drawLedDot(buf, rcx + Math.cos(handAng) * s, rcy + Math.sin(handAng) * s, true, false);
    }
    fillDisc(buf, rcx, rcy, 2.2, 2);

    // Pulsing vertical divider colon dots
    const blinkOn = Math.sin(phase * 4) > -0.15;
    drawLedDot(buf, 71, 53, blinkOn, true);
    drawLedDot(buf, 71, 67, blinkOn, true);

    // Right side shimmering rhythmic LED square-dot matrix
    const waveCol = (f / 48) * 9;
    for (let c = 0; c < gridCols.length; c++) {
      const colData = gridCols[c];
      const waveDist = Math.abs(c - (waveCol % 7));
      const boost = waveDist < 1.3;
      for (let r = 0; r < 5; r++) {
        const dx = 82 + c * 7.2;
        const dy = 47 + r * 6.5;
        const active = colData[r] === 1 && ((f + c * 3 + r) % 24 < 18 || boost);
        if (active) {
          fillRoundRect(buf, Math.round(dx) - 2, Math.round(dy) - 2, boost ? 5 : 4, boost ? 5 : 4, 1, 2);
        } else {
          setPx(buf, dx, dy, ((r + c) & 1) === 0 ? 2 : 1);
        }
      }
    }

    // Subtle glass glare sweeping across top bezel edge
    const gx = 18 + (f / 48) * 124;
    for (let x = Math.round(gx) - 10; x <= Math.round(gx) + 10; x++) {
      if (x > 24 && x < 130) {
        if (bayer(x, 32) < 0.8) setPx(buf, x, 32, 2);
      }
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_public_clock_mono;
},
function(){
const deco_wind_chime_glass_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function setPx(arr, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) arr[yi * S + xi] = c;
  }

  function fillDisc(arr, cx, cy, r, fn) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= r * r + 0.25) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y, Math.sqrt(d2) / (r || 1), dx, dy) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillOval(arr, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function strokeLine(arr, x0, y0, x1, y1, c, r = 0.6) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      fillDisc(arr, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, c);
    }
  }

  function sparkle(arr, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(arr, x + i, y - 1, 1);
      setPx(arr, x + i, y + 1, 1);
      setPx(arr, x - 1, y + i, 1);
      setPx(arr, x + 1, y + i, 1);
    }
    setPx(arr, x - r - 2, y, 1);
    setPx(arr, x + r + 2, y, 1);
    setPx(arr, x, y - r - 2, 1);
    setPx(arr, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      setPx(arr, x + i, y, 2);
      setPx(arr, x, y + i, 2);
    }
  }

  function addOutline(arr, thickness = 2) {
    const tmp = new Uint8Array(arr);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (tmp[y * S + x]) continue;
        let hit = false;
        for (let dy = -thickness; dy <= thickness && !hit; dy++) {
          for (let dx = -thickness; dx <= thickness; dx++) {
            if (dx * dx + dy * dy <= thickness * thickness + 0.5 && tmp[(y + dy) * S + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) arr[y * S + x] = 1;
      }
    }
  }

  const bcx = 78, bcy = 56, br = 29;

  function buildBase() {
    // Top looped hanging red silk cord
    for (let a = 0; a < 36; a++) {
      const ang = (a / 36) * Math.PI * 2;
      fillDisc(base, bcx + Math.cos(ang) * 4.5, 20 + Math.sin(ang) * 7.5, 1.3, 1);
    }
    // Knot bead right above glass hole
    fillOval(base, bcx, 28, 4.5, 2.5, (x, y, u, v, d) => (d > 0.7 ? 1 : 2));

    // Translucent blown-glass wind chime bowl (flat scalloped bottom opening!)
    for (let y = bcy - br; y <= bcy + 19; y++) {
      for (let x = bcx - br; x <= bcx + br; x++) {
        const dx = x - bcx, dy = y - bcy;
        const r = Math.hypot(dx, dy);
        if (r > br) continue;
        const u = dx / br, v = dy / br;

        // Mouth edge curve at bottom rim
        const rimCut = 18.2 - Math.abs(Math.sin(u * Math.PI * 2.5)) * 1.1;
        if (dy > rimCut) continue;

        let c = 2;
        if (r > br - 2.3 || dy > rimCut - 2.0) {
          c = 1;
        } else {
          // Subtle glass rim thickness tint curving around sides
          const edgeTint = Math.pow(r / br, 3) * 0.42;
          // Crisp light blue airy water ripple wave near bottom
          const waveY = 8 + Math.sin(dx * 0.28) * 1.8;
          if (dy > waveY - 1.2 && dy < waveY + 0.8 && Math.abs(dx) < 21) {
            c = bayer(x, y) < 0.65 ? 1 : 2;
          } else {
            c = bayer(x, y) < edgeTint ? 1 : 2;
          }
          // Thick crisp glossy curved glass reflection ribbon on upper-left glass!
          if (u > -0.78 && u < -0.34 && v > -0.72 && v < 0.25 && r > 14 && r < 24) {
            c = 2;
          }
        }
        setPx(base, x, y, c);
      }
    }

    // Hollow dark mouth rim ellipse at bottom underside
    fillOval(base, bcx, bcy + 18, 22, 4.5, (x, y, u, v, d) => {
      if (d > 0.78) return 1;
      return bayer(x, y) < 0.72 ? 1 : 2;
    });

    // Painted summer goldfish swimming across glass face!
    fillOval(base, bcx + 3, bcy - 1, 9.5, 5.2, (x, y, u, v, d) => {
      if (d > 0.78) return 1;
      // Bright dorsal stripe highlight on dark fish silhouette
      if (v < -0.25 && u > -0.4 && u < 0.5) return 2;
      return bayer(x, y) < 0.78 ? 1 : 2;
    });
    // Fanned forked tail fin pointing left
    strokeLine(base, bcx - 5, bcy - 1, bcx - 13, bcy - 6, 1, 2.0);
    strokeLine(base, bcx - 5, bcy - 1, bcx - 13, bcy + 5, 1, 2.0);
    strokeLine(base, bcx - 6, bcy - 1, bcx - 11, bcy - 4, 2, 0.7);
    strokeLine(base, bcx - 6, bcy - 1, bcx - 11, bcy + 3, 2, 0.7);
    // Tiny cute fish eye
    fillDisc(base, bcx + 8.5, bcy - 2, 1.3, 2);
    setPx(base, bcx + 9, bcy - 2, 1);

    // Small crisp outline glass shine mark on right side too
    strokeLine(base, bcx + 17, bcy - 17, bcx + 21, bcy - 11, 1, 1.1);
    strokeLine(base, bcx + 17, bcy - 17, bcx + 21, bcy - 11, 2, 0.55);

    addOutline(base, 2);
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    buf.set(base);

    // Sway angle & curved trailing breeze bend for clapper and tanzaku strip!
    const swing = Math.sin(phase) * 0.48;
    const swingLag = Math.sin(phase - 0.55) * 0.58;

    // Tiny glass bead clapper hanging just under mouth opening
    const clapX = bcx + Math.sin(swing * 0.8) * 6.5;
    const clapY = bcy + 18 + Math.cos(swing * 0.8) * 4.5;
    strokeLine(buf, bcx, bcy + 17, clapX, clapY, 1, 0.75);
    fillDisc(buf, clapX, clapY, 3.2, 1);
    fillDisc(buf, clapX - 0.8, clapY - 0.8, 1.3, 2);

    // Hanging thread connecting clapper down to fluttering tanzaku paper card
    const cardTopX = bcx + Math.sin(swing) * 10;
    const cardTopY = bcy + 31;
    strokeLine(buf, clapX, clapY + 2, cardTopX, cardTopY, 1, 0.8);

    // Flowing curved tanzaku paper strip (zero text — hatched crimson motif + wavy stripe border!)
    const stripLen = 54;
    const halfW = 9.5;
    // Pass 1: bold outer ink border
    for (let s = 0; s <= stripLen; s += 0.9) {
      const t = s / stripLen;
      const cx = cardTopX + Math.sin(swing) * (s * 0.55) + Math.sin(swingLag) * (t * t * 18);
      const cy = cardTopY + s * (0.94 - Math.abs(swing) * 0.12);
      const tx = Math.sin(swing) * 0.55 + Math.sin(swingLag) * (t * 0.65);
      const nx = 1 / Math.hypot(1, tx);
      const ny = -tx * nx;
      for (let w = -halfW - 1.8; w <= halfW + 1.8; w += 0.9) {
        setPx(buf, cx + nx * w, cy + ny * w, 1);
      }
    }
    // Pass 2: inner decorated paper fill
    for (let s = 2; s <= stripLen - 2; s += 0.85) {
      const t = s / stripLen;
      const cx = cardTopX + Math.sin(swing) * (s * 0.55) + Math.sin(swingLag) * (t * t * 18);
      const cy = cardTopY + s * (0.94 - Math.abs(swing) * 0.12);
      const tx = Math.sin(swing) * 0.55 + Math.sin(swingLag) * (t * 0.65);
      const nx = 1 / Math.hypot(1, tx);
      const ny = -tx * nx;
      for (let w = -halfW + 0.5; w <= halfW - 0.5; w += 0.85) {
        const px = cx + nx * w, py = cy + ny * w;
        // White clean border band framing hatched crimson-tone inner strip
        if (Math.abs(w) > halfW - 2.3 || s < 4.5 || s > stripLen - 4.5) {
          setPx(buf, px, py, 2);
        } else if (Math.abs(s - 18) < 2.2 || Math.abs(s - 38) < 2.2) {
          // Crisp decorative white wave divider bands (no text!)
          setPx(buf, px, py, 2);
        } else {
          // Diagonal woodcut hatching representing bright red tanzaku strip
          const diag = (Math.floor(s + w) % 3 === 0);
          setPx(buf, px, py, diag ? 2 : bayer(px, py) < 0.72 ? 1 : 2);
        }
      }
    }

    // Gentle summer chime ripple arcs pulsing beside glass bell
    for (const side of [-1, 1]) {
      const rPhase = ((f + (side === 1 ? 0 : 24)) % 24) / 24;
      if (rPhase < 0.85) {
        const rad = 33 + rPhase * 13;
        for (let a = -0.35; a <= 0.35; a += 0.08) {
          const ang = side === 1 ? a : Math.PI - a;
          setPx(buf, bcx + Math.cos(ang) * rad, bcy + 6 + Math.sin(ang) * rad, 1);
        }
      }
    }

    // Crisp sparkle star glinting on upper-left glass curve
    const sp = f % 24;
    if (sp < 10) {
      sparkle(buf, 58, 41, Math.round(Math.sin((sp / 10) * Math.PI) * 5.8));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_wind_chime_glass_mono;
},
function(){
const deco_table_plant_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const potLayer = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function setPx(arr, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) arr[yi * S + xi] = c;
  }

  function fillDisc(arr, cx, cy, r, fn) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillOval(arr, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function strokeLine(arr, x0, y0, x1, y1, c, r = 0.6) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      fillDisc(arr, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, c);
    }
  }

  function sparkle(arr, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(arr, x + i, y - 1, 1);
      setPx(arr, x + i, y + 1, 1);
      setPx(arr, x - 1, y + i, 1);
      setPx(arr, x + 1, y + i, 1);
    }
    setPx(arr, x - r - 2, y, 1);
    setPx(arr, x + r + 2, y, 1);
    setPx(arr, x, y - r - 2, 1);
    setPx(arr, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      setPx(arr, x + i, y, 2);
      setPx(arr, x, y + i, 2);
    }
  }

  function addOutline(arr, thickness = 2) {
    const tmp = new Uint8Array(arr);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (tmp[y * S + x]) continue;
        let hit = false;
        for (let dy = -thickness; dy <= thickness && !hit; dy++) {
          for (let dx = -thickness; dx <= thickness; dx++) {
            if (dx * dx + dy * dy <= thickness * thickness + 0.5 && tmp[(y + dy) * S + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) arr[y * S + x] = 1;
      }
    }
  }

  // Draws an engraved heart-shaped botanical leaf pointing along angle `ang` (single tight pass for fast frame rate)
  function drawHeartLeaf(arr, bx, by, len, wid, ang, darkBias) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const invLen = 1 / len, invWid = 1 / wid;
    const pad = 2;
    // Tight axis-aligned bounding box around rotated heart leaf
    const cx = bx + ca * (len * 0.42);
    const cy = by + sa * (len * 0.42);
    const halfX = Math.ceil(Math.abs(ca) * (len * 0.65) + Math.abs(sa) * wid) + pad;
    const halfY = Math.ceil(Math.abs(sa) * (len * 0.65) + Math.abs(ca) * wid) + pad;
    const x0 = Math.max(3, Math.floor(cx - halfX)), x1 = Math.min(S - 4, Math.ceil(cx + halfX));
    const y0 = Math.max(3, Math.floor(cy - halfY)), y1 = Math.min(S - 4, Math.ceil(cy + halfY));

    for (let y = y0; y <= y1; y++) {
      const dy = y - by;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - bx;
        const u = (dx * ca + dy * sa) * invLen;
        if (u < -0.22 || u > 1.0) continue;
        const v = (-dx * sa + dy * ca) * invWid;
        const av = v < 0 ? -v : v;
        const notch = u < 0.08 ? av * 0.45 : 0;
        const t = clamp((u + 0.16) / 1.16, 0, 1);
        const env = Math.sin(Math.sqrt(t) * Math.PI) * (0.98 + notch);
        if (av > env) continue;

        // Crisp 2px outer ink border
        if (av > env - 0.14 || u < -0.14 || u > 0.92) {
          arr[rowOff + x] = 1;
          continue;
        }
        // Crisp inner center midrib vein in bright white!
        if (av < 0.075 && u > 0.02 && u < 0.88) {
          arr[rowOff + x] = 2;
          continue;
        }
        // Subtle lateral veins angling gracefully forward from midrib
        const vc = (u - av * 0.45) * 6.5;
        const diff = vc - Math.round(vc);
        const isVein = (diff < 0 ? -diff : diff) < 0.11 && av < 0.72;
        const shade = 0.44 + darkBias + (v < 0 ? -0.14 : 0.18) + (isVein ? -0.22 : 0);
        arr[rowOff + x] = ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16) < clamp(shade, 0.1, 0.88) ? 1 : 2;
      }
    }
  }

  function buildPot() {
    // Rounded white bulbous ceramic desk pot
    fillOval(potLayer, 78, 108, 37, 29, (x, y, u, v, d) => {
      if (v < -0.68 || y > 134) return 0;
      if (d > 0.9) return 1;
      // Luminous sunlit ceramic face curving into soft crescent Bayer shadow!
      let shade = 0.04;
      if (u > 0.05) shade += u * 0.34;
      if (v > 0.25) shade += (v - 0.25) * 0.48;
      if (v > 0.72) shade += 0.24;
      // Crisp specular pill highlight on upper-left curve
      if (u > -0.68 && u < -0.35 && v > -0.45 && v < 0.1) return 2;
      // Horizontal woodcut shadow accent ticks under rim lip
      if (y < 93 && bayer(x, y) < 0.55) return 1;
      return bayer(x, y) < clamp(shade, 0, 0.86) ? 1 : 2;
    });

    // Flared thick ceramic rim collar
    fillOval(potLayer, 78, 86, 35, 10, (x, y, u, v, d) => {
      if (d > 0.89) return 1;
      // Dark rich potting soil visible inside rim opening
      if (v < -0.15 && d < 0.72) {
        return bayer(x, y) < 0.88 ? 1 : 2;
      }
      // Sunlit white upper rim bevel
      if (v > 0.45) return bayer(x, y) < 0.22 ? 1 : 2;
      return 2;
    });

    // Ground flat foot ring & subtle cast shadow ticks
    fillOval(potLayer, 78, 134, 21, 4.5, (x, y, u, v, d) => (d > 0.75 ? 1 : bayer(x, y) < 0.45 ? 1 : 2));
    for (let x = 52; x <= 106; x++) {
      if (bayer(x, 140) < 0.68) setPx(potLayer, x, 140, 1);
    }

    addOutline(potLayer, 2);
  }

  // Leaf layout: [stemX, stemY, len, wid, baseAngle, darkBias, phaseOffset]
  const leavesBack = [
    [76, 82, 39, 20, -1.62, 0.18, 0.0],
    [66, 82, 36, 19, -2.35, 0.22, 1.1],
    [90, 82, 36, 19, -0.82, 0.24, 2.2]
  ];
  const leavesFront = [
    [60, 84, 34, 18, -2.85, 0.04, 0.6],
    [96, 84, 34, 18, -0.32, 0.08, 1.8],
    [72, 84, 31, 17, -1.95, -0.06, 2.8],
    [85, 84, 32, 18, -1.18, -0.04, 3.6],
    [78, 86, 25, 14, -2.5, -0.1, 4.2]
  ];

  buildPot();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    buf.fill(0);

    // Draw back leaves swaying behind pot lip
    for (const [sx, sy, len, wid, ang, bias, off] of leavesBack) {
      const sway = Math.sin(phase + off) * 0.09;
      strokeLine(buf, sx, sy + 2, sx + Math.cos(ang + sway) * 20, sy + Math.sin(ang + sway) * 20, 1, 2.1);
      drawHeartLeaf(buf, sx + Math.cos(ang + sway) * 14, sy + Math.sin(ang + sway) * 14, len, wid, ang + sway, bias);
    }

    // Composite ceramic pot on top of back leaf stems
    for (let i = 0; i < N; i++) {
      if (potLayer[i]) buf[i] = potLayer[i];
    }

    // Draw lush front hero leaves overlapping pot lip dynamically
    for (const [sx, sy, len, wid, ang, bias, off] of leavesFront) {
      const sway = Math.sin(phase + off) * 0.08;
      strokeLine(buf, sx, sy, sx + Math.cos(ang + sway) * 15, sy + Math.sin(ang + sway) * 15, 1, 2.0);
      drawHeartLeaf(buf, sx + Math.cos(ang + sway) * 10, sy + Math.sin(ang + sway) * 10, len, wid, ang + sway, bias);
    }

    // Tiny gentle sunlight dew sparkles on leaves & pot rim
    const sp1 = f % 24;
    if (sp1 < 10) {
      sparkle(buf, 54, 42, Math.round(Math.sin((sp1 / 10) * Math.PI) * 5.5));
    }
    const sp2 = (f + 12) % 48;
    if (sp2 < 10) {
      sparkle(buf, 114, 52, Math.round(Math.sin((sp2 / 10) * Math.PI) * 4.8));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_table_plant_mono;
},
function(){
const deco_star_garland_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function setPx(arr, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) arr[yi * S + xi] = c;
  }

  function fillDisc(arr, cx, cy, r, fn) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= r * r + 0.25) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y, Math.sqrt(d2) / (r || 1), dx, dy) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function strokeLine(arr, x0, y0, x1, y1, c, r = 0.6) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      fillDisc(arr, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, c);
    }
  }

  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function sparkle(arr, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(arr, x + i, y - 1, 1);
      setPx(arr, x + i, y + 1, 1);
      setPx(arr, x - 1, y + i, 1);
      setPx(arr, x + 1, y + i, 1);
    }
    setPx(arr, x - r - 2, y, 1);
    setPx(arr, x + r + 2, y, 1);
    setPx(arr, x, y - r - 2, 1);
    setPx(arr, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      setPx(arr, x + i, y, 2);
      setPx(arr, x, y + i, 2);
    }
  }

  function drawStar(arr, cx, cy, outerR, rot, styleIdx) {
    const innerR = outerR * 0.48;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = (i % 2 === 0) ? outerR : innerR;
      const a = rot - Math.PI / 2 + (i / 10) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    const outlinePts = [];
    for (let i = 0; i < 10; i++) {
      const r = ((i % 2 === 0) ? outerR : innerR) + 2.3;
      const a = rot - Math.PI / 2 + (i / 10) * Math.PI * 2;
      outlinePts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }

    const R = Math.ceil(outerR) + 4;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        if (inPoly(x + 0.5, y + 0.5, outlinePts)) {
          setPx(arr, x, y, 1);
        }
      }
    }
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        if (!inPoly(x + 0.5, y + 0.5, pts)) continue;
        const dx = x - cx, dy = y - cy;
        // Faceted 3D origami ridge shading per star vertex!
        const ang = Math.atan2(dy, dx) - rot + Math.PI / 2;
        const facet = ((Math.floor((ang + Math.PI * 2) / (Math.PI / 5))) % 2 === 0);
        let c = 2;
        if (styleIdx === 0) {
          // Bright luminous star (yellow-like)
          c = facet ? 2 : (bayer(x, y) < 0.2 ? 1 : 2);
        } else if (styleIdx === 1) {
          // Airy diagonal hatched star (sky-blue-like)
          c = facet ? (bayer(x, y) < 0.16 ? 1 : 2) : (((x + y) % 3 === 0) ? 1 : 2);
        } else {
          // Rich stippled/midtone star (pink-like)
          c = facet ? (bayer(x, y) < 0.28 ? 1 : 2) : (bayer(x, y) < 0.58 ? 1 : 2);
        }
        setPx(arr, x, y, c);
      }
    }
    // Crisp specular center highlight dot
    fillDisc(arr, cx - 2, cy - 2, 1.5, 2);
  }

  function buildBase() {
    // Wall pin end-knobs left & right
    for (const [px, py] of [[18, 34], [138, 34]]) {
      fillDisc(base, px, py, 6.2, 1);
      fillDisc(base, px, py, 4.4, (x, y, rn, dx, dy) => {
        if (dx < 0 && dy < 0) return 2;
        return bayer(x, y) < 0.55 ? 1 : 2;
      });
    }

    // Braided catenary hanging cord between knobs
    const steps = 68;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = 18 + t * 120;
      const y = 34 + Math.sin(t * Math.PI) * 32;
      fillDisc(base, x, y, 2.3, 1);
      if (i % 3 !== 0) setPx(base, x, y - 0.5, 2);
    }
  }

  // 5 hanging stars anchored along the catenary cord!
  const stars = [
    { t: 0.13, len: 32, r: 14.0, style: 0, phaseOff: 0.0 },
    { t: 0.31, len: 50, r: 15.0, style: 1, phaseOff: 1.2 },
    { t: 0.50, len: 58, r: 16.0, style: 2, phaseOff: 2.4 },
    { t: 0.69, len: 46, r: 14.5, style: 0, phaseOff: 3.6 },
    { t: 0.87, len: 31, r: 14.0, style: 1, phaseOff: 4.8 }
  ];

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    buf.set(base);

    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      const ax = 18 + st.t * 120;
      const ay = 34 + Math.sin(st.t * Math.PI) * 32;
      const swing = Math.sin(phase + st.phaseOff) * 0.22;
      const sx = ax + Math.sin(swing) * st.len;
      const sy = ay + Math.cos(swing) * st.len;

      // Knot wrap on main cord + thin swinging drop string
      fillDisc(buf, ax, ay, 2.7, 1);
      setPx(buf, ax, ay, 2);
      strokeLine(buf, ax, ay + 2, sx, sy, 1, 0.9);

      // Puffed 3D 5-point star swinging from string tip
      drawStar(buf, sx, sy, st.r, swing * 1.15, st.style);

      // Alternating crisp sparkle pops next to active stars
      const sp = (f + i * 9) % 48;
      if (sp < 10) {
        sparkle(buf, sx + (i % 2 === 0 ? 11 : -11), sy - 11, Math.round(Math.sin((sp / 10) * Math.PI) * 5.2));
      }
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_star_garland_mono;
},
function(){
const deco_snow_globe_tree_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function setPx(arr, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) arr[yi * S + xi] = c;
  }

  function fillDisc(arr, cx, cy, r, fn) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= r * r + 0.25) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y, Math.sqrt(d2) / (r || 1), dx, dy) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillOval(arr, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillRoundRect(arr, x0, y0, w, h, r, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const cx = clamp(x, x0 + r, x1 - r);
        const cy = clamp(y, y0 + r, y1 - r);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function addOutline(arr, thickness = 2) {
    const tmp = new Uint8Array(arr);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (tmp[y * S + x]) continue;
        let hit = false;
        for (let dy = -thickness; dy <= thickness && !hit; dy++) {
          for (let dx = -thickness; dx <= thickness; dx++) {
            if (dx * dx + dy * dy <= thickness * thickness + 0.5 && tmp[(y + dy) * S + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) arr[y * S + x] = 1;
      }
    }
  }

  const gcx = 78, gcy = 60, gr = 44;

  function buildBase() {
    // Round glass dome interior scene (sky + distant snowy hills + layered fir tree!)
    for (let y = gcy - gr; y <= gcy + gr; y++) {
      for (let x = gcx - gr; x <= gcx + gr; x++) {
        const dx = x - gcx, dy = y - gcy;
        const r = Math.hypot(dx, dy);
        if (r > gr) continue;
        const rn = r / gr;

        let c = 2;
        if (r > gr - 2.6) {
          c = 1;
        } else {
          // Crisp night-winter glass sky gradient (rich dark halftone so white snow pops!)
          const snowTop = 21 - Math.cos(dx * 0.065) * 4.5;
          if (dy < snowTop) {
            const skyTone = 0.72 + (dy < -18 ? 0.14 : -0.1) + rn * 0.12;
            c = bayer(x, y) < clamp(skyTone, 0.35, 0.94) ? 1 : 2;
          } else {
            // Fluffy bright white curved snowbank base inside globe
            const shade = dy > snowTop + 9 ? 0.24 : 0.04;
            c = bayer(x, y) < shade ? 1 : 2;
          }
        }
        setPx(base, x, y, c);
      }
    }

    // Small distant pine tree silhouettes on left & right snow hills
    for (const [tx, ty, tw, th] of [[52, 78, 8, 14], [105, 76, 9, 16]]) {
      const tri = [[tx, ty - th], [tx + tw, ty], [tx - tw, ty]];
      for (let y = ty - th; y <= ty; y++) {
        for (let x = tx - tw; x <= tx + tw; x++) {
          if (inPoly(x + 0.5, y + 0.5, tri)) {
            setPx(base, x, y, y < ty - th + 5 ? 2 : bayer(x, y) < 0.72 ? 1 : 2);
          }
        }
      }
    }

    // Tree trunk anchored in snowbank
    fillRoundRect(base, 73, 74, 10, 11, 1, 1);

    // Tiered lush evergreen fir tree (4 overlapping scalloped tiers with snowy white branch icing!)
    const tiers = [
      { yTop: 60, yBot: 79, wTop: 10, wBot: 26 },
      { yTop: 48, yBot: 68, wTop: 8, wBot: 22 },
      { yTop: 37, yBot: 57, wTop: 6, wBot: 17 },
      { yTop: 28, yBot: 45, wTop: 1, wBot: 12 }
    ];
    for (const tr of tiers) {
      for (let y = tr.yTop; y <= tr.yBot; y++) {
        const t = (y - tr.yTop) / (tr.yBot - tr.yTop);
        const hw = tr.wTop + (tr.wBot - tr.wTop) * t;
        for (let x = Math.floor(gcx - hw); x <= Math.ceil(gcx + hw); x++) {
          const u = (x - gcx) / (hw || 1);
          // Dark evergreen scalloped texture + subtle woodcut white pine needles
          if (y >= tr.yBot - 3) {
            // Fluffy white snow-draped icing tips along bottom edge of each tier!
            const scallop = Math.sin(u * Math.PI * 3.5);
            setPx(base, x, y, scallop > -0.25 ? 2 : 1);
          } else if (u < -0.5 && t > 0.2 && t < 0.65) {
            setPx(base, x, y, bayer(x, y) < 0.25 ? 1 : 2);
          } else {
            const needle = ((x + y * 2) % 5 === 0) && bayer(x, y) < 0.4;
            setPx(base, x, y, needle ? 2 : 1);
          }
        }
      }
    }

    // Little round tree ornament baubles glinting on boughs
    for (const [ox, oy] of [[73, 47], [83, 54], [69, 64], [86, 67], [78, 60], [65, 73], [90, 73]]) {
      fillDisc(base, ox, oy, 2.2, 2);
      setPx(base, ox + 1, oy + 1, 1);
    }

    // Curved permanent glass reflection ribbon on upper-left of dome
    for (let a = -2.55; a <= -1.78; a += 0.06) {
      fillDisc(base, gcx + Math.cos(a) * 35.5, gcy + Math.sin(a) * 35.5, 2.6, 2);
    }
    fillDisc(base, gcx + 28, gcy - 22, 2.1, 2);

    // Sculpted flared red pedestal base hugging lower edge of globe
    fillRoundRect(base, 44, 96, 68, 9, 3, (x, y) => (y === 97 ? 2 : bayer(x, y) < 0.68 ? 1 : 2));
    for (let y = 104; y <= 130; y++) {
      const t = (y - 104) / 26;
      const hw = 34 + t * 9;
      for (let x = Math.floor(gcx - hw); x <= Math.ceil(gcx + hw); x++) {
        const u = (x - gcx) / hw;
        if (Math.abs(u) > 0.92) {
          setPx(base, x, y, 1);
          continue;
        }
        // Glossy vertical white specular bar down left flank of red wood/lacquer base
        if (u > -0.68 && u < -0.44) {
          setPx(base, x, y, 2);
          continue;
        }
        const hBand = (y % 5 === 0) ? 0.14 : 0;
        const shade = 0.56 + (u > 0.1 ? u * 0.24 : 0) + hBand;
        setPx(base, x, y, bayer(x, y) < clamp(shade, 0.22, 0.92) ? 1 : 2);
      }
    }
    // Lower pedestal stepped lip ring
    fillOval(base, gcx, 132, 44, 9, (x, y, u, v, d) => {
      if (d > 0.85) return 1;
      if (v < -0.35 && u < 0.4) return 2;
      return bayer(x, y) < 0.62 + v * 0.2 ? 1 : 2;
    });
    // Ornamental miniature oval gold-style blank plaque centered on front belly (zero text!)
    fillOval(base, gcx, 117, 13, 6.5, (x, y, u, v, d) => (d > 0.72 ? 1 : 2));
    fillOval(base, gcx, 117, 9, 3.8, (x, y) => bayer(x, y) < 0.24 ? 1 : 2);

    // Subtle ground contact shadow ticks under base
    for (let x = 38; x <= 118; x++) {
      if (bayer(x, 143) < 0.68) setPx(base, x, 143, 1);
    }

    addOutline(base, 2);
  }

  // 28 seeded snowflakes drifting smoothly inside circular dome clip
  const flakes = [];
  for (let i = 0; i < 28; i++) {
    flakes.push({
      x0: -34 + ((i * 29) % 68),
      y0: (i * 19) % 72,
      speed: (i % 3 === 0) ? 2 : 1,
      swayAmp: 2 + (i % 4),
      big: (i % 5 === 0)
    });
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    buf.set(base);

    // Drifting white snowflakes clipped strictly inside glass dome (r < 40)
    for (let i = 0; i < flakes.length; i++) {
      const fl = flakes[i];
      const fy = -38 + ((fl.y0 + f * 1.5 * fl.speed) % 66);
      const fx = fl.x0 + Math.sin(phase + i * 0.8) * fl.swayAmp;
      if (fx * fx + fy * fy < 39.5 * 39.5) {
        const px = gcx + fx, py = gcy + fy;
        if (fl.big) {
          fillDisc(buf, px, py, 2.0, 1);
          fillDisc(buf, px, py, 1.1, 2);
        } else {
          setPx(buf, px, py, 2);
          if (py > 48 && py < 82 && Math.abs(fx) < 20) {
            // Extra crispness against light snowbank edge
            setPx(buf, px + 1, py, 2);
          }
        }
      }
    }

    // Glowing twinkling star topper at peak of fir tree
    const starBig = Math.sin(phase * 4) > 0;
    const sx = gcx, sy = 25;
    fillDisc(buf, sx, sy, starBig ? 4.8 : 3.8, 1);
    for (let i = -3; i <= 3; i++) {
      setPx(buf, sx + i, sy, 2);
      setPx(buf, sx, sy + i, 2);
    }
    if (starBig) {
      setPx(buf, sx - 1, sy - 1, 2);
      setPx(buf, sx + 1, sy - 1, 2);
      setPx(buf, sx - 1, sy + 1, 2);
      setPx(buf, sx + 1, sy + 1, 2);
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_snow_globe_tree_mono;
}
]);
