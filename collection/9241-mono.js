window.pixelBatch("9241-mono",[
function(){
const veh_propeller_biplane_mono = (() => {
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const layer = new Uint8Array(TOTAL);
  const saved = new Uint8Array(TOTAL);
  const mark = new Uint8Array(TOTAL);

  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function hashPt(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function setPx(target, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) target[yi * N + xi] = v;
  }
  function shade(val, x, y) {
    if (val === 1 || val === 2) return val;
    return val > bayerVal(x, y) ? 2 : 1;
  }
  function commitLayer(target, thick) {
    if (thick > 0) {
      const r2 = thick * thick + 0.25;
      const ri = Math.ceil(thick);
      for (let y = 4; y < N - 4; y++) {
        const row = y * N;
        for (let x = 4; x < N - 4; x++) {
          const i = row + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - N] && layer[i + N]) continue;
          for (let dy = -ri; dy <= ri; dy++) {
            const yy = y + dy;
            if (yy < 4 || yy >= N - 4) continue;
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const xx = x + dx;
              if (xx < 4 || xx >= N - 4) continue;
              const j = yy * N + xx;
              if (!layer[j]) mark[j] = 1;
            }
          }
        }
      }
      for (let i = 0; i < TOTAL; i++) {
        if (mark[i]) {
          target[i] = 1;
          mark[i] = 0;
        }
      }
    }
    for (let i = 0; i < TOTAL; i++) {
      if (layer[i]) {
        target[i] = layer[i];
        layer[i] = 0;
      }
    }
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1] - 0.01;
      const xj = pts[j][0], yj = pts[j][1] - 0.01;
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function fillPoly(target, pts, fn, thick = 2.2) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0) - 1);
    y0 = Math.max(4, Math.floor(y0) - 1);
    x1 = Math.min(N - 5, Math.ceil(x1) + 1);
    y1 = Math.min(N - 5, Math.ceil(y1) + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(x, y, pts)) continue;
        const v = fn(x, y);
        if (v) layer[y * N + x] = v;
      }
    }
    commitLayer(target, thick);
  }
  function fillEllipse(target, cx, cy, rx, ry, fn, thick = 2.2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rr = Math.ceil(Math.max(rx, ry)) + 2;
    const x0 = Math.max(4, Math.floor(cx - rr));
    const y0 = Math.max(4, Math.floor(cy - rr));
    const x1 = Math.min(N - 5, Math.ceil(cx + rr));
    const y1 = Math.min(N - 5, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v > 1) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) layer[y * N + x] = c;
      }
    }
    commitLayer(target, thick);
  }
  function drawSeg(target, x0, y0, x1, y1, r, val, outline = 0) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist * 1.4));
    const rr = r * r + 0.25;
    const ri = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        const yy = Math.round(cy + dy);
        if (yy < 4 || yy >= N - 4) continue;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rr) continue;
          const xx = Math.round(cx + dx);
          if (xx < 4 || xx >= N - 4) continue;
          const c = typeof val === "function" ? val(xx, yy) : val;
          if (outline > 0) layer[yy * N + xx] = c;
          else target[yy * N + xx] = c;
        }
      }
    }
    if (outline > 0) commitLayer(target, outline);
  }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  function bakePlane() {
    saved.fill(0);

    // Rear horizontal stabilizer (left side)
    fillPoly(saved, [[14, 70], [42, 62], [50, 70], [22, 80]], (x, y) => {
      const u = (y - 62) / 18;
      if (u > 0.72) return 1;
      return hatch(x, y, 5, 1, -1, 1) ? 1 : shade(0.75 - u * 0.25, x, y);
    }, 2.3);
    drawSeg(saved, 18, 72, 46, 65, 1.0, 2);

    // Rear vertical tail fin with racing stripes
    fillPoly(saved, [[18, 41], [36, 36], [46, 64], [24, 73], [16, 56]], (x, y) => {
      const band = (x - y * 0.35 + 40) % 14;
      if (band < 5) return 2;
      if (x < 22) return 2;
      return hatch(x, y, 4, 1, 1, 1) ? 1 : shade(0.55, x, y);
    }, 2.6);
    drawSeg(saved, 22, 43, 33, 66, 0.9, 1);

    // Far landing gear strut & wheel
    drawSeg(saved, 94, 96, 108, 121, 2.2, 1, 1.2);
    fillEllipse(saved, 111, 122, 10, 11, (x, y, u, v) => {
      const r2 = u * u + v * v;
      if (r2 < 0.24) return shade(0.95 - (u + v) * 0.2, x, y);
      if (r2 < 0.36) return 1;
      return (u + v > 0.25) ? 1 : shade(0.28, x, y);
    }, 2.2, 0.15);

    // Far wing tip hint (upper far side)
    fillPoly(saved, [[62, 30], [116, 22], [122, 34], [68, 43]], (x, y) => {
      if (y < 29) return 2;
      return shade(0.32, x, y);
    }, 2.2);

    // Lower wing (far-to-near swept right)
    fillPoly(saved, [[50, 92], [122, 74], [136, 86], [122, 95], [58, 108], [46, 101]], (x, y) => {
      const top = (y - 74) / 34;
      if (y < 86 + (122 - x) * 0.2 && !hatch(x, y, 10, 1, 1, 1)) return 2;
      if (top > 0.65) return shade(0.18, x, y);
      const stripe = (x + y * 0.4) % 22;
      if (stripe > 14 && top < 0.55) return 2;
      return hatch(x, y, 5, 1, -2, 1) ? 1 : shade(0.55 - top * 0.35, x, y);
    }, 2.5);
    // Wing rib lines
    for (let i = 0; i < 4; i++) {
      const sx = 66 + i * 16;
      const sy = 90 - i * 4;
      drawSeg(saved, sx, sy, sx + 10, sy + 12, 0.7, 1);
    }

    // Fuselage body
    fillPoly(saved, [
      [28, 70], [44, 62], [62, 59], [86, 56], [108, 60],
      [123, 68], [126, 82], [118, 92], [96, 97], [62, 95],
      [34, 86], [24, 79]
    ], (x, y) => {
      const fy = (y - 56) / 41;
      // Top white sunlit band
      if (fy < 0.24) return 2;
      // Side white racing stripe with bold ink trim
      const stripeY = 74 + (x - 40) * 0.08;
      if (Math.abs(y - stripeY) < 4.5) return 2;
      if (Math.abs(y - stripeY) < 6.0) return 1;
      // Mid body tone (classic woodcut blue-body shading)
      if (fy < 0.66) {
        if (x > 98 && y > 62) {
          // Cowling panels
          return hatch(x, y, 4, 1, 0, 1) ? shade(0.28, x, y) : shade(0.65, x, y);
        }
        return hatch(x, y, 5, 1, 1, 1) ? 1 : shade(0.68 - fy * 0.32, x, y);
      }
      // Deep belly shadow
      return shade(0.18 + (hashPt(x, y) > 0.7 ? 0.14 : 0), x, y);
    }, 2.7);

    // Engine nose cowling plate & exhaust studs
    fillEllipse(saved, 118, 77, 10, 14, (x, y, u, v) => {
      if (u < -0.35 && v < -0.1) return 2;
      if (Math.abs(u * u + v * v - 0.72) < 0.1) return 1;
      return hatch(x, y, 4, 0, 1, 1) ? 1 : shade(0.55 - v * 0.3, x, y);
    }, 2.2, 0.12);
    for (let i = 0; i < 3; i++) {
      fillEllipse(saved, 94 + i * 6, 80 + i * 1, 2.2, 1.5, 1, 0.8);
    }

    // Open cockpit rim, windscreen & pilot bust
    fillEllipse(saved, 65, 62, 11, 7, (x, y, u, v) => {
      return v < 0 ? 1 : shade(0.25, x, y);
    }, 2.2, -0.05);
    // Pilot head & aviator goggles
    fillEllipse(saved, 65, 55, 6.2, 6.6, (x, y, u, v) => {
      if (v > -0.15 && v < 0.3 && u > 0.0) return 2; // face highlight
      if (v < -0.1 && u < 0.5) return shade(0.25, x, y); // leather helmet
      return shade(0.75, x, y);
    }, 2.0);
    // Goggles glint
    fillEllipse(saved, 68, 53, 2.8, 2.2, (x, y, u) => u > 0 ? 2 : 1, 1.0);
    // Windscreen glass
    fillPoly(saved, [[74, 58], [79, 49], [85, 51], [80, 61]], (x, y) => {
      return (x + y) % 4 < 2 ? 2 : 1;
    }, 1.8);

    // Interplane struts & rigging wires between lower and upper wing
    drawSeg(saved, 58, 92, 54, 48, 1.6, 2, 1.2);
    drawSeg(saved, 98, 84, 92, 38, 1.8, 2, 1.3);
    drawSeg(saved, 74, 92, 71, 46, 1.1, 1);
    drawSeg(saved, 57, 86, 92, 42, 0.6, 1);
    drawSeg(saved, 55, 52, 95, 80, 0.6, 1);

    // Upper main wing (bold bright top face with crisp shadow underside)
    fillPoly(saved, [
      [34, 42], [68, 30], [116, 23], [128, 30],
      [126, 39], [82, 48], [38, 55], [29, 49]
    ], (x, y) => {
      const topLine = 42 - (x - 34) * 0.21;
      const dTop = y - topLine;
      if (dTop < 6.5) return 2; // sunlit bright edge
      if (dTop < 11.5) {
        const band = ((x - 30) + dTop * 0.4) % 24;
        if (band < 8) return 2;
        return hatch(x, y, 5, 1, -1, 1) ? 1 : shade(0.75, x, y);
      }
      // Curved under-camber shadow
      return shade(0.24, x, y);
    }, 2.7);
    // Upper wing subtle rib marks & roundel emblem
    for (let i = 0; i < 6; i++) {
      const rx = 44 + i * 13;
      const ry = 41 - i * 2.4;
      drawSeg(saved, rx, ry, rx + 5, ry + 8, 0.7, 1);
    }
    fillEllipse(saved, 95, 34, 7.5, 4.0, (x, y, u, v) => {
      const r = Math.hypot(u, v);
      if (r < 0.42) return 2;
      if (r < 0.72) return 1;
      return 2;
    }, 1.3, -0.18);

    // Near landing gear struts & fat rubber wheel with hubcap
    drawSeg(saved, 66, 94, 76, 126, 2.2, 2, 1.5);
    drawSeg(saved, 92, 95, 79, 126, 2.1, 2, 1.5);
    fillEllipse(saved, 78, 127, 12.5, 13.5, (x, y, u, v) => {
      const r = Math.hypot(u, v);
      if (r < 0.28) return 2;
      if (r < 0.44) return 1;
      if (r < 0.56) return (Math.abs(u) < 0.25 || Math.abs(v) < 0.25) ? 1 : 2;
      if (v < -0.35 && u < 0.35 && r < 0.85) return shade(0.42, x, y);
      if (r > 0.76 && (u + v > 0.2)) return 1;
      return hatch(x, y, 4, 1, 1, 1) ? 1 : shade(0.24, x, y);
    }, 2.6, 0.12);
    // Tail wheel
    drawSeg(saved, 28, 84, 24, 96, 1.4, 1, 0.8);
    fillEllipse(saved, 23, 97, 4.6, 4.8, (x, y, u, v) => (u * u + v * v < 0.2) ? 2 : 1, 1.4);

    // Nose spinner cone
    fillEllipse(saved, 129, 77, 7.5, 8.2, (x, y, u, v) => {
      if (u < 0.3 && v < -0.22) return 2;
      if (v > 0.35) return 1;
      return shade(0.55 - v * 0.45 - u * 0.25, x, y);
    }, 2.4);
  }

  bakePlane();

  function blitShifted(dx, dy) {
    buf.fill(0);
    for (let y = 4; y < N - 4; y++) {
      const ty = y + dy;
      if (ty < 4 || ty >= N - 4) continue;
      const srow = y * N;
      const trow = ty * N;
      for (let x = 4; x < N - 4; x++) {
        const v = saved[srow + x];
        if (!v) continue;
        const tx = x + dx;
        if (tx >= 4 && tx < N - 4) buf[trow + tx] = v;
      }
    }
  }

  function drawScarf(dx, dy, f) {
    // Animated flowing pilot scarf trailing backward
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const sx = 60 + dx - t * 23;
      const sy = 58 + dy + Math.sin(f * Math.PI / 6 - t * 4.2) * (1.5 + t * 3.8) + t * 2.2;
      pts.push([sx, sy]);
    }
    for (let i = 1; i < pts.length; i++) {
      drawSeg(buf, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 2.2 - i * 0.08, 2, 1.5);
    }
    for (let i = 1; i < pts.length - 1; i += 3) {
      setPx(buf, pts[i][0], pts[i][1], 1);
    }
  }

  function drawPropeller(dx, dy, f) {
    const cx = 132 + dx;
    const cy = 77 + dy;
    const ph = (f % 6) / 6;
    // Translucent 1-bit spin blur ring
    for (let y = -34; y <= 34; y++) {
      for (let x = -11; x <= 11; x++) {
        const u = x / 9.5;
        const v = y / 31.5;
        const r2 = u * u + v * v;
        if (r2 > 1.0 || r2 < 0.08) continue;
        const ang = Math.atan2(v, u);
        const spoke = Math.abs(Math.sin(ang * 2 + ph * Math.PI * 2));
        const px = Math.round(cx + x);
        const py = Math.round(cy + y);
        if (px < 4 || py < 4 || px >= N - 4 || py >= N - 4) continue;
        if (r2 > 0.88 && ((px + py + f) & 1) === 0) {
          buf[py * N + px] = 1;
        } else if (spoke > 0.72) {
          buf[py * N + px] = ((px + py) & 1) ? 2 : 1;
        }
      }
    }
    // Crisp rotating twin propeller blades
    const ang = ph * Math.PI;
    for (let b = 0; b < 2; b++) {
      const a = ang + b * Math.PI;
      const tipX = cx + Math.sin(a) * 8.5;
      const tipY = cy + Math.cos(a) * 30.5;
      drawSeg(buf, cx, cy, tipX, tipY, 2.4, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 24) return 2;
        return ((x + y) & 1) ? 1 : 2;
      }, 1.4);
    }
    // Central hub cap on top
    fillEllipse(buf, cx, cy, 4.4, 5.2, (x, y, u, v) => {
      return (u < 0.1 && v < -0.1) ? 2 : 1;
    }, 1.5);
  }

  function drawSpeedLines(dx, dy, f) {
    const lines = [
      [26, 48, 0, 11],
      [22, 92, 16, 13],
      [28, 114, 30, 12]
    ];
    for (const [bx, by, lag, len] of lines) {
      const t = (f + lag) % 24;
      if (t >= 11) continue;
      const sx = bx - t * 0.45 + dx;
      const sy = by + dy;
      const curLen = Math.round(len * (1 - t / 12));
      if (curLen < 3) continue;
      for (let i = 0; i < curLen; i++) {
        setPx(buf, sx + i, sy, 1);
        if (i > 2 && i < curLen - 2 && curLen > 6) setPx(buf, sx + i, sy - 1, 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const dy = Math.round(Math.sin(f * Math.PI / 24) * 3.5);
    const dx = Math.round(Math.cos(f * Math.PI / 24) * 1.2);

    blitShifted(dx, dy);
    drawScarf(dx, dy, f);
    drawPropeller(dx, dy, f);
    drawSpeedLines(dx, dy, f);

    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_propeller_biplane_mono;
},
function(){
const veh_rescue_helicopter_mono = (() => {
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const layer = new Uint8Array(TOTAL);
  const saved = new Uint8Array(TOTAL);
  const mark = new Uint8Array(TOTAL);

  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function shade(val, x, y) {
    if (val === 1 || val === 2) return val;
    return val > bayerVal(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function setPx(target, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) target[yi * N + xi] = v;
  }
  function commitLayer(target, thick) {
    if (thick > 0) {
      const r2 = thick * thick + 0.25;
      const ri = Math.ceil(thick);
      for (let y = 4; y < N - 4; y++) {
        const row = y * N;
        for (let x = 4; x < N - 4; x++) {
          const i = row + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - N] && layer[i + N]) continue;
          for (let dy = -ri; dy <= ri; dy++) {
            const yy = y + dy;
            if (yy < 4 || yy >= N - 4) continue;
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const xx = x + dx;
              if (xx < 4 || xx >= N - 4) continue;
              const j = yy * N + xx;
              if (!layer[j]) mark[j] = 1;
            }
          }
        }
      }
      for (let i = 0; i < TOTAL; i++) {
        if (mark[i]) {
          target[i] = 1;
          mark[i] = 0;
        }
      }
    }
    for (let i = 0; i < TOTAL; i++) {
      if (layer[i]) {
        target[i] = layer[i];
        layer[i] = 0;
      }
    }
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1] - 0.01;
      const xj = pts[j][0], yj = pts[j][1] - 0.01;
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function fillPoly(target, pts, fn, thick = 2.4) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0) - 1);
    y0 = Math.max(4, Math.floor(y0) - 1);
    x1 = Math.min(N - 5, Math.ceil(x1) + 1);
    y1 = Math.min(N - 5, Math.ceil(y1) + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(x, y, pts)) continue;
        const v = typeof fn === "function" ? fn(x, y) : fn;
        if (v) layer[y * N + x] = v;
      }
    }
    commitLayer(target, thick);
  }
  function fillEllipse(target, cx, cy, rx, ry, fn, thick = 2.4, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rr = Math.ceil(Math.max(rx, ry)) + 2;
    const x0 = Math.max(4, Math.floor(cx - rr));
    const y0 = Math.max(4, Math.floor(cy - rr));
    const x1 = Math.min(N - 5, Math.ceil(cx + rr));
    const y1 = Math.min(N - 5, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v > 1) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) layer[y * N + x] = c;
      }
    }
    commitLayer(target, thick);
  }
  function drawSeg(target, x0, y0, x1, y1, r, val, outline = 0) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist * 1.4));
    const rr = r * r + 0.25;
    const ri = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        const yy = Math.round(cy + dy);
        if (yy < 4 || yy >= N - 4) continue;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rr) continue;
          const xx = Math.round(cx + dx);
          if (xx < 4 || xx >= N - 4) continue;
          const c = typeof val === "function" ? val(xx, yy) : val;
          if (outline > 0) layer[yy * N + xx] = c;
          else target[yy * N + xx] = c;
        }
      }
    }
    if (outline > 0) commitLayer(target, outline);
  }

  function bakeHeli() {
    saved.fill(0);

    // Far landing skid (tucked behind slightly)
    drawSeg(saved, 66, 118, 128, 118, 2.5, 1);
    drawSeg(saved, 128, 118, 134, 112, 2.2, 1);

    // Tail boom & angled vertical tail fin
    fillPoly(saved, [[16, 42], [30, 42], [38, 69], [66, 70], [66, 86], [28, 86], [19, 68]], (x, y) => {
      // Crisp white rescue stripe along tail boom
      if (Math.abs(y - 77) < 3.4 && x > 28) return 2;
      if (Math.abs(y - 77) < 4.5 && x > 28) return 1;
      if (x < 24 && y < 65) return 2;
      if (y > 82) return shade(0.18, x, y);
      return hatch(x, y, 5, 1, -1, 1) ? 1 : shade(0.46, x, y);
    }, 2.6);

    // Horizontal stabilizer winglet on tail boom
    fillPoly(saved, [[30, 74], [48, 72], [50, 79], [32, 81]], (x, y) => y < 76 ? 2 : 1, 1.8);

    // Tail rotor guard ring
    fillEllipse(saved, 23, 62, 11, 11, (x, y, u, v) => {
      const r2 = u * u + v * v;
      if (r2 < 0.62) return 0;
      return v < 0 ? 2 : 1;
    }, 2.0);

    // Main rotor mast shaft & engine cowling hump
    fillPoly(saved, [[62, 50], [72, 41], [96, 41], [108, 52], [60, 56]], (x, y) => {
      if (y < 46) return 2;
      return hatch(x, y, 4, 1, 0, 1) ? 1 : shade(0.55, x, y);
    }, 2.5);
    drawSeg(saved, 84, 24, 84, 44, 3.2, (x) => x < 84 ? 2 : 1, 1.8);
    // Intake exhaust vent detail
    fillEllipse(saved, 69, 49, 4.2, 3.2, 1, 0.8);

    // Near landing gear struts
    drawSeg(saved, 69, 102, 65, 126, 2.4, 2, 1.5);
    drawSeg(saved, 108, 102, 112, 126, 2.4, 2, 1.5);
    // Near main skid curved up at front tip
    drawSeg(saved, 52, 126, 124, 126, 3.1, (x, y) => y < 126 ? 2 : 1, 1.7);
    drawSeg(saved, 124, 126, 134, 117, 2.6, 2, 1.6);

    // Rounded rescue cabin fuselage
    fillPoly(saved, [
      [54, 62], [66, 51], [98, 50], [120, 59],
      [133, 74], [137, 88], [131, 100], [112, 108],
      [74, 108], [55, 98], [50, 81]
    ], (x, y) => {
      const fy = (y - 50) / 58;
      // Bright curved sunlit crown
      if (fy < 0.14) return 2;
      // Crisp white rescue livery belt stripe
      if (y >= 88 && y <= 96 && x < 130) return 2;
      if (y === 87 || y === 97) return 1;
      // Deep shaded lower belly
      if (fy > 0.84) return shade(0.16, x, y);
      // Rich red-body 1-bit tone via clean cross/diagonal hatch + Bayer
      if (hatch(x, y, 5, 1, 1, 1)) return 1;
      if (fy > 0.56 && hatch(x, y, 7, 1, -1, 1)) return 1;
      return shade(0.62 - fy * 0.28, x, y);
    }, 2.9);

    // Curved front cockpit glass bubble
    fillPoly(saved, [
      [100, 54], [119, 61], [131, 75], [133, 86],
      [112, 87], [100, 84], [99, 68]
    ], (x, y) => {
      // Diagonal sparkling glass sheen ribbons
      const d = (x - 102) + (y - 58) * 1.1;
      if ((d > 10 && d < 18) || (d > 24 && d < 28)) return 2;
      if (y > 80) return shade(0.18, x, y);
      return shade(0.32 + (x - 100) * 0.004, x, y);
    }, 2.3);
    // Cockpit frame mullion
    drawSeg(saved, 114, 58, 116, 86, 1.3, 1);

    // Cabin side rescue emblem panel (crisp white plate + bold rescue cross)
    fillPoly(saved, [[69, 67], [93, 67], [93, 85], [69, 85]], (x, y) => {
      const dx = Math.abs(x - 81);
      const dy = Math.abs(y - 76);
      if ((dx <= 2.6 && dy <= 6.2) || (dy <= 2.6 && dx <= 6.2)) return 1;
      return 2;
    }, 2.1);

    // Small rear side door handle & pane crease
    drawSeg(saved, 66, 62, 66, 98, 0.9, 1);
    drawSeg(saved, 95, 62, 95, 98, 0.9, 1);
    drawSeg(saved, 71, 91, 76, 91, 1.0, 1);

    // Rivet line accents near top ridge
    for (let x = 68; x <= 96; x += 7) setPx(saved, x, 54, 1);

    // Red/bright top nose searchlight rim
    fillEllipse(saved, 130, 96, 4.5, 3.8, (x, y, u) => u > 0 ? 2 : 1, 1.4);

    // Main rotor central hub dome
    fillEllipse(saved, 84, 24, 9.5, 4.8, (x, y, u, v) => (v < 0 && u < 0.4) ? 2 : 1, 2.0);
  }

  bakeHeli();

  function blitShifted(dx, dy) {
    buf.fill(0);
    for (let y = 4; y < N - 4; y++) {
      const ty = y + dy;
      if (ty < 4 || ty >= N - 4) continue;
      const srow = y * N;
      const trow = ty * N;
      for (let x = 4; x < N - 4; x++) {
        const v = saved[srow + x];
        if (!v) continue;
        const tx = x + dx;
        if (tx >= 4 && tx < N - 4) buf[trow + tx] = v;
      }
    }
  }

  function drawMainRotor(dx, dy, f) {
    const cx = 84 + dx;
    const cy = 22 + dy;
    const ph = (f % 8) / 8;
    // Crisp high-speed spin disc arcs
    for (let x = -54; x <= 54; x++) {
      for (let y = -5; y <= 5; y++) {
        const u = x / 54;
        const v = y / 5.2;
        if (u * u + v * v > 1.0) continue;
        const px = Math.round(cx + x);
        const py = Math.round(cy + y);
        if (px < 4 || py < 4 || px >= N - 4 || py >= N - 4) continue;
        if (u * u + v * v > 0.72 && ((Math.abs(x) + f * 3) % 9 < 5)) {
          buf[py * N + px] = 1;
        } else if (((px + py * 2 + f) & 3) === 0 && Math.abs(x) > 10) {
          buf[py * N + px] = 2;
        }
      }
    }
    // Sweeping front/back blade pair
    const c = Math.cos(ph * Math.PI * 2);
    const s = Math.sin(ph * Math.PI * 2);
    const len = 18 + Math.abs(c) * 38;
    drawSeg(buf, cx - c * len, cy - s * 3.8, cx + c * len, cy + s * 3.8, 2.2, (x, y) => {
      return y <= cy ? 2 : 1;
    }, 1.5);
    // Secondary faint cross-blade
    const c2 = -s, s2 = c;
    const len2 = 16 + Math.abs(c2) * 32;
    drawSeg(buf, cx - c2 * len2, cy - s2 * 3.2, cx + c2 * len2, cy + s2 * 3.2, 1.4, 1);

    // Rotor cap
    fillEllipse(buf, cx, cy, 5.2, 3.6, (x, y, u, v) => (v < 0 && u < 0.3) ? 2 : 1, 1.4);
  }

  function drawTailRotor(dx, dy, f) {
    const cx = 23 + dx;
    const cy = 62 + dy;
    const ang = (f % 6) * Math.PI / 3;
    for (let i = 0; i < 2; i++) {
      const a = ang + i * Math.PI / 2;
      const vx = Math.cos(a) * 9.5;
      const vy = Math.sin(a) * 9.5;
      drawSeg(buf, cx - vx, cy - vy, cx + vx, cy + vy, 1.6, 2, 1.1);
    }
    fillEllipse(buf, cx, cy, 2.6, 2.6, 1, 0.8);
  }

  function drawBeaconAndHover(dx, dy, f) {
    // Rotating rescue beacon flash on tail tip
    const bx = 22 + dx;
    const by = 41 + dy;
    const p = (f % 24);
    if (p < 7) {
      const r = [2, 4, 6, 7, 5, 3, 2][p];
      for (let i = -r; i <= r; i++) {
        setPx(buf, bx + i, by, 1);
        setPx(buf, bx, by + i, 1);
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        setPx(buf, bx + i, by, 2);
        setPx(buf, bx, by + i, 2);
      }
      setPx(buf, bx, by, 2);
    }
    // Gentle hover wind arcs beneath landing skid
    const sy = 136 + dy;
    const w = 14 + (f % 12);
    for (let i = -w; i <= w; i++) {
      if ((Math.abs(i) + f) % 7 < 4 && Math.abs(i) > 6) {
        setPx(buf, 88 + dx + i, sy, 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const dy = Math.round(Math.sin(f * Math.PI / 24) * 3.8);
    const dx = Math.round(Math.sin(f * Math.PI / 12) * 0.8);

    blitShifted(dx, dy);
    drawTailRotor(dx, dy, f);
    drawMainRotor(dx, dy, f);
    drawBeaconAndHover(dx, dy, f);

    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_rescue_helicopter_mono;
},
function(){
const veh_steam_train_red_mono = (() => {
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const layer = new Uint8Array(TOTAL);
  const saved = new Uint8Array(TOTAL);
  const mark = new Uint8Array(TOTAL);

  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function shade(val, x, y) {
    if (val === 1 || val === 2) return val;
    return val > bayerVal(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function commitLayer(target, thick) {
    if (thick > 0) {
      const r2 = thick * thick + 0.25;
      const ri = Math.ceil(thick);
      for (let y = 4; y < N - 4; y++) {
        const row = y * N;
        for (let x = 4; x < N - 4; x++) {
          const i = row + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - N] && layer[i + N]) continue;
          for (let dy = -ri; dy <= ri; dy++) {
            const yy = y + dy;
            if (yy < 4 || yy >= N - 4) continue;
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const xx = x + dx;
              if (xx < 4 || xx >= N - 4) continue;
              const j = yy * N + xx;
              if (!layer[j]) mark[j] = 1;
            }
          }
        }
      }
      for (let i = 0; i < TOTAL; i++) {
        if (mark[i]) {
          target[i] = 1;
          mark[i] = 0;
        }
      }
    }
    for (let i = 0; i < TOTAL; i++) {
      if (layer[i]) {
        target[i] = layer[i];
        layer[i] = 0;
      }
    }
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1] - 0.01;
      const xj = pts[j][0], yj = pts[j][1] - 0.01;
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function fillPoly(target, pts, fn, thick = 2.4) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0) - 1);
    y0 = Math.max(4, Math.floor(y0) - 1);
    x1 = Math.min(N - 5, Math.ceil(x1) + 1);
    y1 = Math.min(N - 5, Math.ceil(y1) + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(x, y, pts)) continue;
        const v = typeof fn === "function" ? fn(x, y) : fn;
        if (v) layer[y * N + x] = v;
      }
    }
    commitLayer(target, thick);
  }
  function fillEllipse(target, cx, cy, rx, ry, fn, thick = 2.3) {
    const rr = Math.ceil(Math.max(rx, ry)) + 2;
    const x0 = Math.max(4, Math.floor(cx - rr));
    const y0 = Math.max(4, Math.floor(cy - rr));
    const x1 = Math.min(N - 5, Math.ceil(cx + rr));
    const y1 = Math.min(N - 5, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) layer[y * N + x] = c;
      }
    }
    commitLayer(target, thick);
  }
  function drawSeg(target, x0, y0, x1, y1, r, val, outline = 0) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist * 1.4));
    const rr = r * r + 0.25;
    const ri = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        const yy = Math.round(cy + dy);
        if (yy < 4 || yy >= N - 4) continue;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rr) continue;
          const xx = Math.round(cx + dx);
          if (xx < 4 || xx >= N - 4) continue;
          const c = typeof val === "function" ? val(xx, yy) : val;
          if (outline > 0) layer[yy * N + xx] = c;
          else target[yy * N + xx] = c;
        }
      }
    }
    if (outline > 0) commitLayer(target, outline);
  }

  function bakeTrain() {
    saved.fill(0);

    // Tall flared smokestack (brass rim & dark soot barrel)
    fillPoly(saved, [[99, 51], [116, 51], [113, 76], [102, 76]], (x, y) => {
      const u = (x - 107.5) / 8;
      if (u < -0.3) return 2;
      if (u < 0.25) return shade(0.32, x, y);
      return 1;
    }, 2.4);
    fillPoly(saved, [[95, 42], [120, 42], [116, 52], [99, 52]], (x, y) => {
      if (y < 46 && x < 114) return 2;
      return hatch(x, y, 4, 1, 0, 1) ? 1 : 2;
    }, 2.4);

    // Steam dome & bell
    fillEllipse(saved, 82, 68, 9, 9, (x, y, u, v) => {
      if (u < 0.1 && v < 0.05) return 2;
      return shade(0.35 - v * 0.3, x, y);
    }, 2.3);

    // Main horizontal boiler barrel (rich black cast iron with cylindrical sheen)
    fillPoly(saved, [[64, 71], [124, 71], [128, 76], [128, 102], [124, 106], [64, 106]], (x, y) => {
      const fy = (y - 71) / 35;
      // Brass boiler bands
      if (Math.abs(x - 77) <= 1.2 || Math.abs(x - 95) <= 1.2 || Math.abs(x - 113) <= 1.2) {
        return fy < 0.5 ? 2 : shade(0.45, x, y);
      }
      // Mirror crisp cylindrical specular band
      if (fy > 0.14 && fy < 0.28) return 2;
      if (fy < 0.14) return shade(0.45, x, y);
      if (fy > 0.72) return 1;
      return hatch(x, y, 5, 0, 1, 1) ? 1 : shade(0.26, x, y);
    }, 2.7);
    // Boiler front smokebox door & headlamp
    fillEllipse(saved, 125, 88, 6, 15, (x, y, u, v) => {
      if (u < 0 && v < -0.25) return 2;
      return shade(0.22, x, y);
    }, 2.2);
    // Front glowing headlamp
    fillPoly(saved, [[122, 68], [131, 68], [131, 79], [122, 79]], (x, y) => {
      return x > 125 ? 2 : 1;
    }, 2.1);

    // Red-painted Engineer Cab (left side)
    fillPoly(saved, [[22, 54], [67, 54], [67, 108], [22, 108]], (x, y) => {
      // Gold horizontal trim stripe
      if (y >= 94 && y <= 98) return 2;
      if (y === 93 || y === 99) return 1;
      if (x < 28) return 2;
      if (hatch(x, y, 5, 1, 1, 1)) return 1;
      return shade(0.58 - (y - 54) * 0.004, x, y);
    }, 2.7);
    // Cab overhanging scalloped roof
    fillPoly(saved, [[16, 48], [72, 48], [72, 56], [16, 56]], (x, y) => {
      return y < 52 ? 2 : 1;
    }, 2.4);
    // Warm lit cab glass with cross mullions
    fillPoly(saved, [[30, 62], [58, 62], [58, 86], [30, 86]], (x, y) => {
      if (Math.abs(x - 44) <= 1.2 || Math.abs(y - 74) <= 1.2) return 1;
      const diag = (x - 30) + (y - 62);
      if (diag > 12 && diag < 22) return 2;
      return shade(0.76, x, y);
    }, 2.2);

    // Heavy red/dark undercarriage frame beam
    fillPoly(saved, [[17, 106], [130, 106], [130, 117], [17, 117]], (x, y) => {
      if (y < 110) return 2;
      if (y > 113) return 1;
      return hatch(x, y, 4, 1, 0, 1) ? 1 : shade(0.55, x, y);
    }, 2.5);

    // Front cowcatcher striped grille
    fillPoly(saved, [[124, 108], [142, 130], [122, 130]], (x, y) => {
      const stripe = (x - y * 0.8 + 80) % 7;
      return stripe < 3 ? 2 : 1;
    }, 2.4);

    // Subtle track base line beneath wheels
    drawSeg(saved, 14, 136, 143, 136, 1.4, 1);
  }

  bakeTrain();

  function drawWheel(cx, cy, r, ang) {
    fillEllipse(buf, cx, cy, r, r, (x, y, u, v) => {
      const d2 = u * u + v * v;
      if (d2 > 0.72) {
        // Outer iron tire rim with bright highlight top-left
        return (v < -0.2 && u < 0.3) ? 2 : 1;
      }
      if (d2 < 0.16) return 2; // hub cap
      const a = Math.atan2(v, u) - ang;
      const spoke = Math.abs(Math.sin(a * 3));
      if (spoke < 0.24) return 2;
      return hatch(x, y, 4, 1, 1, 1) ? 1 : shade(0.28, x, y);
    }, 2.2);
  }

  function drawSteamPuff(cx, cy, r, dark) {
    if (r < 2) return;
    fillEllipse(buf, cx, cy, r, r * 0.9, (x, y, u, v) => {
      if (v > 0.32 || u > 0.42) return shade(dark - 0.12, x, y);
      return shade(0.95 - (u + v) * 0.15, x, y);
    }, 2.0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const chug = (f % 12 < 2) ? -1 : 0;
    const ang = (f / 24) * Math.PI * 2;

    buf.fill(0);
    // Rising smoke puffs behind/above chimney
    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 12) % 48) / 48;
      const sx = 107 - p * 44 + Math.sin(p * 7) * 3;
      const sy = 38 - p * 23;
      const sr = (p < 0.75) ? (5.5 + p * 11) : (13.75 - (p - 0.75) * 32);
      if (sy - sr > 5 && sr >= 2.2) {
        drawSteamPuff(sx, sy, sr, 0.9 - p * 0.35);
      }
    }

    // Copy static locomotive body with tiny chug bounce
    for (let y = 4; y < N - 4; y++) {
      const ty = y + (y < 120 ? chug : 0);
      if (ty < 4 || ty >= N - 4) continue;
      for (let x = 4; x < N - 4; x++) {
        const v = saved[y * N + x];
        if (v) buf[ty * N + x] = v;
      }
    }

    // Animated rotating driving wheels + small front pilot wheel
    const wx = [37, 67, 94];
    for (let i = 0; i < 3; i++) drawWheel(wx[i], 122, 12.5, ang);
    drawWheel(117, 126, 8.5, ang * 1.4);

    // Connecting rod orbiting cleanly across the 3 main wheels
    const rx = Math.cos(ang) * 5.2;
    const ry = Math.sin(ang) * 5.2;
    drawSeg(buf, wx[0] + rx, 122 + ry, wx[2] + rx, 122 + ry, 2.3, 2, 1.5);
    for (let i = 0; i < 3; i++) {
      fillEllipse(buf, wx[i] + rx, 122 + ry, 2.8, 2.8, 1, 0.7);
    }

    // Crisp headlight twinkle
    const hl = f % 16;
    if (hl < 6) {
      const len = [3, 6, 8, 6, 4, 2][hl];
      drawSeg(buf, 134, 73, 134 + len, 73, 1.0, 2, 0.8);
      drawSeg(buf, 134, 73, 134 + len * 0.8, 73 - len * 0.6, 0.9, 2, 0.7);
      drawSeg(buf, 134, 73, 134 + len * 0.8, 73 + len * 0.6, 0.9, 2, 0.7);
    }

    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_steam_train_red_mono;
},
function(){
const veh_rubber_raft_mono = (() => {
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const layer = new Uint8Array(TOTAL);
  const mark = new Uint8Array(TOTAL);

  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function shade(val, x, y) {
    if (val === 1 || val === 2) return val;
    return val > bayerVal(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function setPx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = v;
  }
  function commitLayer(thick) {
    if (thick > 0) {
      const r2 = thick * thick + 0.25;
      const ri = Math.ceil(thick);
      for (let y = 4; y < N - 4; y++) {
        const row = y * N;
        for (let x = 4; x < N - 4; x++) {
          const i = row + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - N] && layer[i + N]) continue;
          for (let dy = -ri; dy <= ri; dy++) {
            const yy = y + dy;
            if (yy < 4 || yy >= N - 4) continue;
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const xx = x + dx;
              if (xx < 4 || xx >= N - 4) continue;
              const j = yy * N + xx;
              if (!layer[j]) mark[j] = 1;
            }
          }
        }
      }
      for (let i = 0; i < TOTAL; i++) {
        if (mark[i]) {
          buf[i] = 1;
          mark[i] = 0;
        }
      }
    }
    for (let i = 0; i < TOTAL; i++) {
      if (layer[i]) {
        buf[i] = layer[i];
        layer[i] = 0;
      }
    }
  }
  function fillEllipse(cx, cy, rx, ry, fn, thick = 2.4, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rr = Math.ceil(Math.max(rx, ry)) + 2;
    const x0 = Math.max(4, Math.floor(cx - rr));
    const y0 = Math.max(4, Math.floor(cy - rr));
    const x1 = Math.min(N - 5, Math.ceil(cx + rr));
    const y1 = Math.min(N - 5, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v > 1) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) layer[y * N + x] = c;
      }
    }
    commitLayer(thick);
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1] - 0.01;
      const xj = pts[j][0], yj = pts[j][1] - 0.01;
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function fillPoly(pts, fn, thick = 2.0) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0) - 1);
    y0 = Math.max(4, Math.floor(y0) - 1);
    x1 = Math.min(N - 5, Math.ceil(x1) + 1);
    y1 = Math.min(N - 5, Math.ceil(y1) + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(x, y, pts)) continue;
        const v = typeof fn === "function" ? fn(x, y) : fn;
        if (v) layer[y * N + x] = v;
      }
    }
    commitLayer(thick);
  }
  function drawSeg(x0, y0, x1, y1, r, val, outline = 0) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist * 1.4));
    const rr = r * r + 0.25;
    const ri = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        const yy = Math.round(cy + dy);
        if (yy < 4 || yy >= N - 4) continue;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rr) continue;
          const xx = Math.round(cx + dx);
          if (xx < 4 || xx >= N - 4) continue;
          const c = typeof val === "function" ? val(xx, yy) : val;
          if (outline > 0) layer[yy * N + xx] = c;
          else buf[yy * N + xx] = c;
        }
      }
    }
    if (outline > 0) commitLayer(outline);
  }

  function drawPaddle(hx, hy, bx, by, ang) {
    // Shaft
    drawSeg(hx, hy, bx, by, 2.3, (x, y) => y < hy + 2 ? 2 : 1, 1.5);
    // Cupped oar blade (bold dark-hatched blue style with bright rim)
    fillEllipse(bx, by, 16, 8.2, (x, y, u, v) => {
      if (v < -0.52) return 2;
      if (Math.abs(v) < 0.14 && u > -0.7 && u < 0.7) return 1;
      return hatch(x, y, 4, 1, 1, 1) ? 1 : shade(0.52 - v * 0.28, x, y);
    }, 2.2, ang);
  }

  function drawWaveBand(cyBase, phase, minX, maxX, thickH) {
    for (let x = minX; x <= maxX; x++) {
      const t = (x - minX) / (maxX - minX);
      const env = Math.sin(t * Math.PI);
      const topY = cyBase + Math.sin(x * 0.11 + phase) * 5.2 - Math.cos(x * 0.055 - phase) * 2.5;
      const botY = topY + thickH * (0.45 + 0.65 * env);
      const y0 = Math.max(4, Math.floor(topY));
      const y1 = Math.min(N - 5, Math.ceil(botY));
      for (let y = y0; y <= y1; y++) {
        const dTop = y - topY;
        const dBot = botY - y;
        if (dTop < 2.2 || dBot < 2.2) buf[y * N + x] = 1;
        else if (dTop < 6.4) buf[y * N + x] = 2;
        else if (dTop < 11.5) buf[y * N + x] = hatch(x, y, 4, 0, 1, 1) ? 1 : shade(0.62, x, y);
        else buf[y * N + x] = shade(0.28 - (dTop - 11.5) * 0.015, x, y);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.sin(ph) * 3.5;
    const tilt = Math.sin(ph + 0.6) * 0.055;
    const cx = 78;
    const cy = 79 + bob;

    buf.fill(0);

    // Back left paddle angled up-left
    const oarA = Math.sin(ph) * 0.25;
    drawPaddle(cx - 28, cy - 10, cx - 49 + oarA * 18, cy - 38 - Math.abs(oarA) * 8, 0.85 + oarA);

    // Back splash wave crest behind boat
    drawWaveBand(104, ph, 16, 140, 18);

    // Lower hull belly rim of inflated rubber pontoon
    fillEllipse(cx, cy + 12, 54, 29, (x, y, u, v) => {
      if (v > 0.48) return shade(0.16, x, y);
      return hatch(x, y, 5, 1, 0, 1) ? 1 : shade(0.45 - v * 0.35, x, y);
    }, 2.8, tilt);

    // Main bright inflated pontoon ring (classic bright yellow 1-bit treatment)
    fillEllipse(cx, cy - 2, 55, 31, (x, y, u, v) => {
      const r2 = u * u + v * v;
      // Subtle radial chamber seam lines
      const ang = Math.atan2(v, u);
      const seam = Math.abs(Math.sin(ang * 3));
      if (seam < 0.075 && r2 > 0.28) return 1;
      // Crisp sunlit highlight ribbon on top-left curve
      if (v < -0.35 && u < 0.55) return 2;
      if (v > 0.45) return shade(0.62, x, y);
      return shade(0.88 - v * 0.22 - Math.abs(u) * 0.08, x, y);
    }, 2.8, tilt);

    // Recessed inner cockpit cavity (deep hatched shadow)
    fillEllipse(cx, cy - 1, 35, 17, (x, y, u, v) => {
      // Two bright wooden/inflated thwart benches spanning across
      if ((u > -0.45 && u < -0.18) || (u > 0.20 && u < 0.47)) {
        return v < 0.25 ? 2 : shade(0.65, x, y);
      }
      if (v < -0.3) return 1;
      return hatch(x, y, 5, 1, 0, 1) ? 1 : shade(0.48, x, y);
    }, 2.4, tilt);

    // Side grab-rope grommets & draped loops along front hull
    const loopPts = [
      [cx - 38, cy + 16], [cx - 18, cy + 25], [cx + 4, cy + 27],
      [cx + 26, cy + 24], [cx + 43, cy + 14]
    ];
    for (let i = 0; i < loopPts.length; i++) {
      const [px, py] = loopPts[i];
      if (i > 0) {
        const [lx, ly] = loopPts[i - 1];
        const mx = (lx + px) / 2;
        const my = (ly + py) / 2 + 5;
        drawSeg(lx, ly, mx, my, 1.2, 1);
        drawSeg(mx, my, px, py, 1.2, 1);
      }
      fillEllipse(px, py, 3.2, 2.4, (x, y, u, v) => (v < 0 ? 2 : 1), 1.0);
    }

    // Foreground curling wave crest hugging bottom edge
    drawWaveBand(112, ph + 1.9, 14, 142, 22);

    // Front right paddle dipping forward in front of wave crest
    const oarB = Math.sin(ph + 1.2) * 0.32;
    drawPaddle(cx + 12, cy + 14, cx + 44 + oarB * 14, cy + 34 - oarB * 6, 0.72 - oarB * 0.4);

    // Crisp ink-haloed splash droplets on alternating frames
    const sp = f % 16;
    if (sp < 10) {
      const d = sp * 1.1;
      const drops = [
        [24 - d * 0.5, 108 - Math.sin(sp * 0.35) * 11, 2.6],
        [124 + d * 0.7, 112 - Math.sin(sp * 0.35) * 9, 2.4]
      ];
      for (const [dx, dy, dr] of drops) {
        fillEllipse(dx, dy, dr, dr, 2, 1.3);
      }
    }
    // Delicate wave sparkles
    const sk = (f % 24);
    if (sk < 7) {
      const r = [1, 3, 5, 6, 4, 2, 1][sk];
      for (let i = -r; i <= r; i++) {
        setPx(48 + i, 114, 1);
        setPx(48, 114 + i, 1);
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        setPx(48 + i, 114, 2);
        setPx(48, 114 + i, 2);
      }
    }

    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_rubber_raft_mono;
},
function(){
const veh_wooden_rowboat_mono = (() => {
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const layer = new Uint8Array(TOTAL);
  const mark = new Uint8Array(TOTAL);

  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function shade(val, x, y) {
    if (val === 1 || val === 2) return val;
    return val > bayerVal(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function setPx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = v;
  }
  function commitLayer(thick) {
    if (thick > 0) {
      const r2 = thick * thick + 0.25;
      const ri = Math.ceil(thick);
      for (let y = 4; y < N - 4; y++) {
        const row = y * N;
        for (let x = 4; x < N - 4; x++) {
          const i = row + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - N] && layer[i + N]) continue;
          for (let dy = -ri; dy <= ri; dy++) {
            const yy = y + dy;
            if (yy < 4 || yy >= N - 4) continue;
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const xx = x + dx;
              if (xx < 4 || xx >= N - 4) continue;
              const j = yy * N + xx;
              if (!layer[j]) mark[j] = 1;
            }
          }
        }
      }
      for (let i = 0; i < TOTAL; i++) {
        if (mark[i]) {
          buf[i] = 1;
          mark[i] = 0;
        }
      }
    }
    for (let i = 0; i < TOTAL; i++) {
      if (layer[i]) {
        buf[i] = layer[i];
        layer[i] = 0;
      }
    }
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1] - 0.01;
      const xj = pts[j][0], yj = pts[j][1] - 0.01;
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function fillPoly(pts, fn, thick = 2.4) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0) - 1);
    y0 = Math.max(4, Math.floor(y0) - 1);
    x1 = Math.min(N - 5, Math.ceil(x1) + 1);
    y1 = Math.min(N - 5, Math.ceil(y1) + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(x, y, pts)) continue;
        const v = typeof fn === "function" ? fn(x, y) : fn;
        if (v) layer[y * N + x] = v;
      }
    }
    commitLayer(thick);
  }
  function fillEllipse(cx, cy, rx, ry, fn, thick = 2.0, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rr = Math.ceil(Math.max(rx, ry)) + 2;
    const x0 = Math.max(4, Math.floor(cx - rr));
    const y0 = Math.max(4, Math.floor(cy - rr));
    const x1 = Math.min(N - 5, Math.ceil(cx + rr));
    const y1 = Math.min(N - 5, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v > 1) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) layer[y * N + x] = c;
      }
    }
    commitLayer(thick);
  }
  function drawSeg(x0, y0, x1, y1, r, val, outline = 0) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist * 1.4));
    const rr = r * r + 0.25;
    const ri = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        const yy = Math.round(cy + dy);
        if (yy < 4 || yy >= N - 4) continue;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rr) continue;
          const xx = Math.round(cx + dx);
          if (xx < 4 || xx >= N - 4) continue;
          const c = typeof val === "function" ? val(xx, yy) : val;
          if (outline > 0) layer[yy * N + xx] = c;
          else buf[yy * N + xx] = c;
        }
      }
    }
    if (outline > 0) commitLayer(outline);
  }

  function drawWoodOar(hx, hy, bx, by, ang) {
    drawSeg(hx, hy, bx, by, 2.2, (x, y) => y < hy + 1 ? 2 : 1, 1.4);
    fillEllipse(bx, by, 16, 6.2, (x, y, u, v) => {
      if (v < -0.5) return 2;
      if (Math.abs(v) < 0.12) return 1;
      return hatch(x, y, 4, 1, 0, 1) ? 1 : shade(0.68 - v * 0.25, x, y);
    }, 2.1, ang);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 3.5);
    const cy = 80 + bob;

    buf.fill(0);

    // Subtle back ripple ring
    for (let x = 22; x <= 134; x++) {
      const y = Math.round(108 + Math.sin(x * 0.09 + ph) * 3.5);
      if ((x + f) % 8 < 5) setPx(x, y, 1);
    }

    // Far left wooden oar raised slightly
    const oarShift = Math.sin(ph) * 7;
    drawWoodOar(60, cy - 12, 34 + oarShift * 0.5, cy - 36 - oarShift * 0.5, 0.85);

    // Boat interior back wall + slatted seat benches
    fillPoly([
      [21, cy - 16], [52, cy - 26], [108, cy - 25], [134, cy - 12],
      [118, cy + 4], [44, cy + 4]
    ], (x, y) => {
      // Ribbed inner hull shadows
      if ((x % 14) < 2) return 1;
      if (y < cy - 14) return shade(0.32, x, y);
      return shade(0.55 - (y - (cy - 20)) * 0.015, x, y);
    }, 2.6);

    // Wooden thwart benches inside boat
    fillPoly([[45, cy - 18], [58, cy - 18], [56, cy - 2], [43, cy - 2]], (x, y) => y < cy - 14 ? 2 : shade(0.75, x, y), 1.8);
    fillPoly([[86, cy - 18], [101, cy - 18], [103, cy - 2], [88, cy - 2]], (x, y) => y < cy - 14 ? 2 : shade(0.75, x, y), 1.8);

    // Outer curved clinker wooden hull
    fillPoly([
      [19, cy - 16], [42, cy - 2], [79, cy + 4], [116, cy],
      [136, cy - 12], [126, cy + 20], [106, cy + 32], [72, cy + 35],
      [42, cy + 30], [28, cy + 16]
    ], (x, y) => {
      const topCurve = cy + 2 - ((x - 78) / 58) * ((x - 78) / 58) * 16;
      const d = y - topCurve;
      // Clinker lapstrake plank seams curving along hull
      const plankBand = d % 8.5;
      if (plankBand >= 0 && plankBand < 1.5 && d > 3) return 1;
      if (plankBand >= 1.5 && plankBand < 3.0 && d > 3) return 2;
      // Heavy underside reflection/shadow
      if (d > 24) return shade(0.22, x, y);
      if (d < 4) return 2;
      // Crisp engraved woodgrain strokes
      if (hatch(x, y, 6, 1, 3, 1) && d > 10) return 1;
      return shade(0.68 - d * 0.016, x, y);
    }, 2.9);

    // Gunwale thick rounded timber lip
    drawSeg(20, cy - 16, 46, cy - 2, 2.8, 2, 1.5);
    drawSeg(46, cy - 2, 108, cy + 1, 2.8, 2, 1.5);
    drawSeg(108, cy + 1, 135, cy - 12, 2.8, 2, 1.5);
    // Brass oarlock pin on near gunwale
    fillEllipse(78, cy + 2, 3.6, 3.2, (x, y, u, v) => (v < 0 ? 2 : 1), 1.3);

    // Front wooden oar dipping into lake surface
    drawWoodOar(78, cy + 2, 114 - oarShift * 0.6, cy + 36 + oarShift * 0.3, 0.72 + Math.sin(ph) * 0.14);

    // Gentle lapping water base under boat hull
    for (let x = 22; x <= 134; x++) {
      const t = (x - 22) / 112;
      const env = Math.sin(t * Math.PI);
      const topY = 113 + Math.sin(x * 0.13 - ph) * 3.8;
      const botY = topY + 12 + env * 7;
      for (let y = Math.round(topY); y <= Math.round(botY); y++) {
        if (y < 4 || y >= N - 4) continue;
        const d = y - topY;
        if (d < 1.8 || botY - y < 1.8) buf[y * N + x] = 1;
        else if (d < 5.0) buf[y * N + x] = 2;
        else buf[y * N + x] = hatch(x, y, 4, 0, 1, 1) ? 1 : shade(0.45, x, y);
      }
    }

    // Crisp splash sparkle ring near right oar entry
    const sp = f % 18;
    if (sp < 8) {
      const r = 4 + sp * 1.4;
      for (let a = 0; a < 10; a++) {
        const theta = (a / 10) * Math.PI * 2;
        setPx(116 + Math.cos(theta) * r, 118 + Math.sin(theta) * r * 0.38, (a & 1) ? 2 : 1);
      }
    }

    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_wooden_rowboat_mono;
},
function(){
const veh_ufo_saucer_mono = (() => {
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const layer = new Uint8Array(TOTAL);
  const saved = new Uint8Array(TOTAL);
  const mark = new Uint8Array(TOTAL);

  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function shade(val, x, y) {
    if (val === 1 || val === 2) return val;
    return val > bayerVal(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function setPx(target, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) target[yi * N + xi] = v;
  }
  function commitLayer(target, thick) {
    if (thick > 0) {
      const r2 = thick * thick + 0.25;
      const ri = Math.ceil(thick);
      for (let y = 4; y < N - 4; y++) {
        const row = y * N;
        for (let x = 4; x < N - 4; x++) {
          const i = row + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - N] && layer[i + N]) continue;
          for (let dy = -ri; dy <= ri; dy++) {
            const yy = y + dy;
            if (yy < 4 || yy >= N - 4) continue;
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const xx = x + dx;
              if (xx < 4 || xx >= N - 4) continue;
              const j = yy * N + xx;
              if (!layer[j]) mark[j] = 1;
            }
          }
        }
      }
      for (let i = 0; i < TOTAL; i++) {
        if (mark[i]) {
          target[i] = 1;
          mark[i] = 0;
        }
      }
    }
    for (let i = 0; i < TOTAL; i++) {
      if (layer[i]) {
        target[i] = layer[i];
        layer[i] = 0;
      }
    }
  }
  function fillEllipse(target, cx, cy, rx, ry, fn, thick = 2.4) {
    const rr = Math.ceil(Math.max(rx, ry)) + 2;
    const x0 = Math.max(4, Math.floor(cx - rr));
    const y0 = Math.max(4, Math.floor(cy - rr));
    const x1 = Math.min(N - 5, Math.ceil(cx + rr));
    const y1 = Math.min(N - 5, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) layer[y * N + x] = c;
      }
    }
    commitLayer(target, thick);
  }
  function drawSeg(target, x0, y0, x1, y1, r, val, outline = 0) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist * 1.4));
    const rr = r * r + 0.25;
    const ri = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        const yy = Math.round(cy + dy);
        if (yy < 4 || yy >= N - 4) continue;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rr) continue;
          const xx = Math.round(cx + dx);
          if (xx < 4 || xx >= N - 4) continue;
          const c = typeof val === "function" ? val(xx, yy) : val;
          if (outline > 0) layer[yy * N + xx] = c;
          else target[yy * N + xx] = c;
        }
      }
    }
    if (outline > 0) commitLayer(target, outline);
  }

  function bakeUfo() {
    saved.fill(0);

    // Lower saucer belly dish (deep metallic shadow with radial seam lines)
    fillEllipse(saved, 78, 92, 57, 23, (x, y, u, v) => {
      const ang = Math.atan2(v, u);
      if (v > 0.35 && Math.abs(Math.sin(ang * 5)) < 0.08) return 1;
      if (v > 0.55) return shade(0.14, x, y);
      if (u < -0.25 && v < 0.2) return 2;
      return hatch(x, y, 4, 0, 1, 1) ? 1 : shade(0.45 - v * 0.35, x, y);
    }, 2.9);

    // Central emitter thruster ring on underside
    fillEllipse(saved, 78, 107, 19, 6.2, (x, y, u, v) => {
      if (Math.hypot(u, v) < 0.52) return 2;
      return 1;
    }, 1.8);

    // Main gleaming chrome saucer body upper rim
    fillEllipse(saved, 78, 83, 60, 21, (x, y, u, v) => {
      const r = Math.hypot(u, v);
      // Mirror-sharp chrome horizontal reflection bands
      if (v < -0.58) return 2;
      if (v < -0.25) return (u < 0.25) ? 2 : shade(0.65, x, y);
      if (v < 0.05) return shade(0.30, x, y);
      if (v < 0.38) return (Math.abs(u + 0.15) < 0.45) ? 2 : shade(0.75, x, y);
      if (r > 0.88) return 1;
      return hatch(x, y, 4, 1, 1, 1) ? 1 : shade(0.38, x, y);
    }, 2.9);

    // Recessed rim track ring where colored lamps sit
    fillEllipse(saved, 78, 82, 49, 13.5, (x, y, u, v) => {
      if (v < -0.3) return 2;
      return shade(0.28, x, y);
    }, 1.6);

    // Tall metallic antenna spire above glass dome
    drawSeg(saved, 78, 26, 78, 36, 1.5, 1);

    // Transparent glass dome bubble (crisp curved white glints + cute alien silhouette)
    fillEllipse(saved, 78, 63, 30, 30, (x, y, u, v) => {
      if (v > 0.48) return 0; // clip neatly behind rim
      const r2 = u * u + v * v;
      // Glass dome rim shadow
      if (r2 > 0.84) return shade(0.38, x, y);
      // Cute tiny alien head & shoulders inside glass (clear silhouette with white rim)
      const au = u / 0.25;
      const av = (v + 0.04) / 0.30;
      const bu = u / 0.29;
      const bv = (v - 0.36) / 0.22;
      const headD = au * au + av * av;
      if (headD < 1.0) {
        if (headD > 0.78) return 1;
        // Big almond eyes with tiny bright glint
        const el = Math.hypot((u + 0.09) / 0.075, (v + 0.02) / 0.105);
        const er = Math.hypot((u - 0.09) / 0.075, (v + 0.02) / 0.105);
        if (el < 1) return Math.hypot(u + 0.11, v + 0.06) < 0.028 ? 2 : 1;
        if (er < 1) return Math.hypot(u - 0.07, v + 0.06) < 0.028 ? 2 : 1;
        return shade(0.76, x, y);
      }
      if (bu * bu + bv * bv < 1.0 && v > 0.14) return shade(0.42, x, y);
      // Sweeping glossy glass reflection arcs
      const g1 = Math.hypot(u + 0.36, v + 0.36);
      if (g1 < 0.25 && r2 < 0.72) return 2;
      if (u < -0.45 && v > -0.22 && v < 0.26 && r2 < 0.74 && r2 > 0.34) return 2;
      // Clear bright sky-tinted dome stipple
      return shade(0.86 - r2 * 0.28, x, y);
    }, 2.7);
  }

  bakeUfo();

  // 7 equator jewel lamps wrapping front rim
  const lamps = [
    [32, 84], [46, 91], [62, 95], [78, 96], [94, 95], [110, 91], [124, 84]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const dy = Math.round(Math.sin(ph) * 4.5);

    buf.fill(0);

    // Subtle floating hover rings pulsing under UFO
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48;
      const ry = 121 + t * 14;
      const rx = 20 + t * 24;
      if (ry > 140) continue;
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        if ((i + f) % 3 === 0) continue;
        setPx(buf, 78 + Math.cos(a) * rx, ry + Math.sin(a) * 4.2, (t < 0.55) ? 1 : 2);
        if (t < 0.55) setPx(buf, 78 + Math.cos(a) * rx, ry + Math.sin(a) * 4.2 - 1, 2);
      }
    }

    // Blit saucer shifted vertically
    for (let y = 4; y < N - 4; y++) {
      const ty = y + dy;
      if (ty < 4 || ty >= N - 4) continue;
      for (let x = 4; x < N - 4; x++) {
        const v = saved[y * N + x];
        if (v) buf[ty * N + x] = v;
      }
    }

    // Animated top antenna beacon orb
    const pulse = (f % 16) < 8;
    fillEllipse(buf, 78, 24 + dy, 4.5, 4.5, pulse ? 2 : 1, 1.8);
    if (pulse) {
      for (let i = -8; i <= 8; i++) {
        if (Math.abs(i) > 5) {
          setPx(buf, 78 + i, 24 + dy, 1);
          setPx(buf, 78, 24 + dy + i, 1);
        }
      }
    }

    // Chasing diamond/circle lamps around rim
    const litIdx = Math.floor(f / 3) % lamps.length;
    for (let i = 0; i < lamps.length; i++) {
      const [lx, ly] = lamps[i];
      const on = (i === litIdx) || ((i + 3) % lamps.length === litIdx);
      fillEllipse(buf, lx, ly + dy, on ? 5.6 : 4.4, on ? 4.3 : 3.4, on ? 2 : (x, y, u, v) => (v < -0.15 && Math.abs(u) < 0.55) ? 2 : shade(0.35, x, y), 1.7);
      if (on) {
        setPx(buf, lx, ly + dy - 6, 2);
        setPx(buf, lx, ly + dy + 6, 2);
      }
    }

    // Crisp side saucer shimmer sparkles
    const sk = f % 24;
    if (sk < 6) {
      const r = [2, 4, 6, 5, 3, 1][sk];
      const sx = 28, sy = 56 + dy;
      for (let i = -r; i <= r; i++) {
        setPx(buf, sx + i, sy, 1);
        setPx(buf, sx, sy + i, 1);
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        setPx(buf, sx + i, sy, 2);
        setPx(buf, sx, sy + i, 2);
      }
    }

    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_ufo_saucer_mono;
},
function(){
const nat_palm_tree_mono = (() => {
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const layer = new Uint8Array(TOTAL);
  const saved = new Uint8Array(TOTAL);
  const mark = new Uint8Array(TOTAL);

  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function shade(val, x, y) {
    if (val === 1 || val === 2) return val;
    return val > bayerVal(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function commitLayer(target, thick, bx0 = 4, by0 = 4, bx1 = N - 5, by1 = N - 5) {
    const x0 = Math.max(4, Math.floor(bx0));
    const y0 = Math.max(4, Math.floor(by0));
    const x1 = Math.min(N - 5, Math.ceil(bx1));
    const y1 = Math.min(N - 5, Math.ceil(by1));
    const ri = Math.ceil(thick);
    if (thick > 0) {
      const r2 = thick * thick + 0.25;
      for (let y = y0; y <= y1; y++) {
        const row = y * N;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - N] && layer[i + N]) continue;
          for (let dy = -ri; dy <= ri; dy++) {
            const yy = y + dy;
            if (yy < 4 || yy >= N - 4) continue;
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const xx = x + dx;
              if (xx < 4 || xx >= N - 4) continue;
              const j = yy * N + xx;
              if (!layer[j]) mark[j] = 1;
            }
          }
        }
      }
      const ox0 = Math.max(4, x0 - ri);
      const oy0 = Math.max(4, y0 - ri);
      const ox1 = Math.min(N - 5, x1 + ri);
      const oy1 = Math.min(N - 5, y1 + ri);
      for (let y = oy0; y <= oy1; y++) {
        const row = y * N;
        for (let x = ox0; x <= ox1; x++) {
          const j = row + x;
          if (mark[j]) {
            target[j] = 1;
            mark[j] = 0;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const j = row + x;
        if (layer[j]) {
          target[j] = layer[j];
          layer[j] = 0;
        }
      }
    }
  }
  function fillEllipse(target, cx, cy, rx, ry, fn, thick = 2.2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rr = Math.ceil(Math.max(rx, ry)) + 2;
    const x0 = Math.max(4, Math.floor(cx - rr));
    const y0 = Math.max(4, Math.floor(cy - rr));
    const x1 = Math.min(N - 5, Math.ceil(cx + rr));
    const y1 = Math.min(N - 5, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v > 1) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) layer[y * N + x] = c;
      }
    }
    commitLayer(target, thick, x0, y0, x1, y1);
  }
  function drawSeg(target, x0, y0, x1, y1, r, val, outline = 0) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist * 1.4));
    const rr = r * r + 0.25;
    const ri = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        const yy = Math.round(cy + dy);
        if (yy < 4 || yy >= N - 4) continue;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rr) continue;
          const xx = Math.round(cx + dx);
          if (xx < 4 || xx >= N - 4) continue;
          const c = typeof val === "function" ? val(xx, yy) : val;
          if (outline > 0) layer[yy * N + xx] = c;
          else target[yy * N + xx] = c;
        }
      }
    }
    if (outline > 0) {
      commitLayer(target, outline, Math.min(x0, x1) - ri - 1, Math.min(y0, y1) - ri - 1, Math.max(x0, x1) + ri + 1, Math.max(y0, y1) + ri + 1);
    }
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1] - 0.01;
      const xj = pts[j][0], yj = pts[j][1] - 0.01;
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function fillPoly(target, pts, fn, thick = 1.8) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0) - 1);
    y0 = Math.max(4, Math.floor(y0) - 1);
    x1 = Math.min(N - 5, Math.ceil(x1) + 1);
    y1 = Math.min(N - 5, Math.ceil(y1) + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(x, y, pts)) continue;
        const v = typeof fn === "function" ? fn(x, y) : fn;
        if (v) layer[y * N + x] = v;
      }
    }
    commitLayer(target, thick, x0, y0, x1, y1);
  }

  function bakeBase() {
    saved.fill(0);

    // Small sandy islet mound at base
    fillEllipse(saved, 76, 128, 36, 10.5, (x, y, u, v) => {
      if (v > 0.35) return shade(0.32, x, y);
      if (Math.hypot(u - 0.1, v + 0.15) < 0.42) return shade(0.24, x, y); // tree cast shadow
      if (v < -0.3) return 2;
      return hatch(x, y, 6, 1, 0, 1) ? shade(0.65, x, y) : shade(0.92, x, y);
    }, 2.4);

    // Curved segmented palm trunk with stacked bark rings
    const segs = 13;
    for (let i = 0; i < segs; i++) {
      const t = i / (segs - 1);
      const cx = 86 - Math.sin(t * Math.PI * 0.68) * 14 + t * 2;
      const cy = 126 - t * 66;
      const rx = 12.5 - t * 4.2;
      const ry = 5.4 - t * 0.8;
      fillEllipse(saved, cx, cy, rx, ry, (x, y, u, v) => {
        if (v > 0.48) return 1; // crisp dark underside crease between bark rings
        if (u < -0.25 && v < 0.1) return 2;
        if (u > 0.35) return shade(0.22, x, y);
        return hatch(x, y, 4, 1, 2, 1) ? 1 : shade(0.68 - u * 0.25, x, y);
      }, 2.1, -0.15 + t * 0.18);
    }

    // Crisp slender beach grass blades anchored near base
    const grass = [
      [53, 125, 45, 114], [55, 126, 51, 111], [57, 125, 62, 115],
      [94, 125, 99, 114], [96, 126, 105, 117]
    ];
    for (const [x0, y0, x1, y1] of grass) {
      drawSeg(saved, x0, y0, x1, y1, 0.9, 1);
    }
  }

  bakeBase();

  function drawFrond(dir, baseAngle, len, arch, sway, darkBack) {
    const ox = 74;
    const oy = 54;
    const steps = 18;
    const ptsTop = [];
    const ptsBot = [];
    const mid = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const ang = baseAngle + sway * t * t;
      const mx = ox + Math.cos(ang) * (len * t) * dir;
      const my = oy + Math.sin(ang) * (len * t) + arch * t * t;
      mid.push([mx, my]);
      const env = Math.sin(Math.pow(t, 0.65) * Math.PI);
      const leaflet = (i % 2 === 1 && i > 1 && i < steps - 1) ? 7.0 : 0;
      const wUp = (4.2 + env * 5.8) * (1 - t * 0.28);
      const wDn = (5.2 + env * 13.5 - leaflet) * (1 - t * 0.16);
      ptsTop.push([mx - dir * Math.sin(ang) * 0.2, my - wUp]);
      ptsBot.push([mx + dir * 2.5, my + wDn]);
    }
    const poly = ptsTop.concat(ptsBot.reverse());
    fillPoly(buf, poly, (x, y) => {
      if (darkBack) {
        return hatch(x, y, 4, 1, dir, 1) ? 1 : shade(0.36, x, y);
      }
      const tApprox = Math.min(1, Math.hypot(x - ox, y - oy) / len);
      const midIdx = Math.min(steps, Math.round(tApprox * steps));
      const my = mid[midIdx][1];
      if (y < my - 1) return 2;
      if (Math.abs(y - my) < 1.3) return 1;
      return hatch(x, y, 5, 1, -dir, 1) ? 1 : shade(0.68 - (y - my) * 0.02, x, y);
    }, 2.0);
    for (let i = 1; i < mid.length - 1; i++) {
      drawSeg(buf, mid[i - 1][0], mid[i - 1][1], mid[i][0], mid[i][1], 0.9, darkBack ? 1 : 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.12;

    buf.set(saved);

    // Back fronds (dark halftone depth layer)
    drawFrond(-1, -1.02, 42, 10, sway * 0.9, true);
    drawFrond(1, -0.98, 44, 10, sway * 0.9, true);

    // Front lush arching palm fronds
    drawFrond(-1, -0.58, 56, 26, sway * 1.15, false);
    drawFrond(1, -0.52, 58, 27, sway * 1.05, false);
    drawFrond(-1, -0.02, 49, 28, sway * 1.35, false);
    drawFrond(1, 0.02, 50, 28, sway * 1.25, false);

    // Three clustered coconuts tucked snugly beneath crown
    const nuts = [[66, 62, 7.6], [82, 62, 7.8], [74, 67, 7.2]];
    for (const [nx, ny, nr] of nuts) {
      fillEllipse(buf, nx, ny, nr, nr, (x, y, u, v) => {
        if (u < -0.2 && v < -0.2) return 2;
        if (u * u + v * v > 0.65 && v > 0.2) return 1;
        return hatch(x, y, 4, 1, 1, 1) ? 1 : shade(0.45 - v * 0.3, x, y);
      }, 2.0);
    }

    // Subtle floating sea-breeze flick accents
    const wp = f % 24;
    if (wp < 10) {
      const lx = 112 + wp * 2.1;
      const ly = 36 + Math.sin(wp * 0.6) * 2;
      if (lx < 146) {
        for (let i = 0; i < 6; i++) {
          const x = Math.round(lx + i);
          const y = Math.round(ly);
          buf[y * N + x] = 1;
        }
      }
    }

    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_palm_tree_mono;
},
function(){
const nat_bamboo_stalks_mono = (() => {
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const layer = new Uint8Array(TOTAL);
  const saved = new Uint8Array(TOTAL);
  const mark = new Uint8Array(TOTAL);

  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function shade(val, x, y) {
    if (val === 1 || val === 2) return val;
    return val > bayerVal(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function commitLayer(target, thick) {
    if (thick > 0) {
      const r2 = thick * thick + 0.25;
      const ri = Math.ceil(thick);
      for (let y = 4; y < N - 4; y++) {
        const row = y * N;
        for (let x = 4; x < N - 4; x++) {
          const i = row + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - N] && layer[i + N]) continue;
          for (let dy = -ri; dy <= ri; dy++) {
            const yy = y + dy;
            if (yy < 4 || yy >= N - 4) continue;
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const xx = x + dx;
              if (xx < 4 || xx >= N - 4) continue;
              const j = yy * N + xx;
              if (!layer[j]) mark[j] = 1;
            }
          }
        }
      }
      for (let i = 0; i < TOTAL; i++) {
        if (mark[i]) {
          target[i] = 1;
          mark[i] = 0;
        }
      }
    }
    for (let i = 0; i < TOTAL; i++) {
      if (layer[i]) {
        target[i] = layer[i];
        layer[i] = 0;
      }
    }
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1] - 0.01;
      const xj = pts[j][0], yj = pts[j][1] - 0.01;
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function fillPoly(target, pts, fn, thick = 2.0) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0) - 1);
    y0 = Math.max(4, Math.floor(y0) - 1);
    x1 = Math.min(N - 5, Math.ceil(x1) + 1);
    y1 = Math.min(N - 5, Math.ceil(y1) + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(x, y, pts)) continue;
        const v = typeof fn === "function" ? fn(x, y) : fn;
        if (v) layer[y * N + x] = v;
      }
    }
    commitLayer(target, thick);
  }
  function fillEllipse(target, cx, cy, rx, ry, fn, thick = 2.0) {
    const rr = Math.ceil(Math.max(rx, ry)) + 2;
    const x0 = Math.max(4, Math.floor(cx - rr));
    const y0 = Math.max(4, Math.floor(cy - rr));
    const x1 = Math.min(N - 5, Math.ceil(cx + rr));
    const y1 = Math.min(N - 5, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) layer[y * N + x] = c;
      }
    }
    commitLayer(target, thick);
  }
  function drawSeg(target, x0, y0, x1, y1, r, val, outline = 0) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist * 1.4));
    const rr = r * r + 0.25;
    const ri = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        const yy = Math.round(cy + dy);
        if (yy < 4 || yy >= N - 4) continue;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rr) continue;
          const xx = Math.round(cx + dx);
          if (xx < 4 || xx >= N - 4) continue;
          const c = typeof val === "function" ? val(xx, yy) : val;
          if (outline > 0) layer[yy * N + xx] = c;
          else target[yy * N + xx] = c;
        }
      }
    }
    if (outline > 0) commitLayer(target, outline);
  }

  function drawStalk(cx, topY, botY, hw, nodeYs, cutTop) {
    // Cylindrical bamboo stalk with crisp left highlight & right vertical hatching
    fillPoly(saved, [[cx - hw, topY], [cx + hw, topY], [cx + hw, botY], [cx - hw, botY]], (x, y) => {
      const u = (x - cx) / hw;
      if (u < -0.26) return 2;
      if (u > 0.48) return shade(0.18, x, y);
      if (u > 0.12 && hatch(x, y, 4, 1, 0, 1)) return 1;
      return shade(0.84 - u * 0.45, x, y);
    }, 2.4);

    // Double-ring raised bamboo nodes
    for (const ny of nodeYs) {
      fillEllipse(saved, cx, ny, hw + 2.8, 3.0, (x, y, u, v) => {
        if (v > 0.28) return 1;
        if (u < -0.2) return 2;
        return shade(0.65, x, y);
      }, 1.7);
      drawSeg(saved, cx - hw - 1, ny + 3, cx + hw + 1, ny + 3, 0.8, 1);
    }

    // Hollow slanted rim at top of stalk
    if (cutTop) {
      fillEllipse(saved, cx, topY, hw, 3.4, (x, y, u, v) => {
        return Math.hypot(u, v) < 0.6 ? 1 : 2;
      }, 1.8);
    }
  }

  function bakeBase() {
    saved.fill(0);

    // Ground mossy soil patch anchored at bottom
    fillEllipse(saved, 78, 130, 44, 9.5, (x, y, u, v) => {
      if (v > 0.35) return 1;
      return hatch(x, y, 5, 1, 1, 1) ? 1 : shade(0.55 - v * 0.3, x, y);
    }, 2.3);

    // Three staggered upright bamboo culms
    drawStalk(50, 48, 129, 7.8, [68, 92, 113], true);
    drawStalk(104, 52, 129, 7.6, [74, 96, 115], true);
    drawStalk(77, 29, 131, 8.8, [52, 76, 99, 118], true);
  }

  bakeBase();

  function drawLeaf(ox, oy, ang, len, wid, dark) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const p0 = [ox, oy];
    const p1 = [ox + ca * len * 0.36 + nx * wid, oy + sa * len * 0.36 + ny * wid];
    const p2 = [ox + ca * len * 0.72 + nx * wid * 0.5, oy + sa * len * 0.72 + ny * wid * 0.5];
    const tip = [ox + ca * len, oy + sa * len];
    const p3 = [ox + ca * len * 0.72 - nx * wid * 0.5, oy + sa * len * 0.72 - ny * wid * 0.5];
    const p4 = [ox + ca * len * 0.36 - nx * wid, oy + sa * len * 0.36 - ny * wid];
    fillPoly(buf, [p0, p1, p2, tip, p3, p4], (x, y) => {
      if (dark) return hatch(x, y, 4, 1, -1, 1) ? 1 : shade(0.38, x, y);
      const dist = (x - ox) * nx + (y - oy) * ny;
      if (Math.abs(dist) < 0.75) return 1;
      return dist < 0 ? 2 : shade(0.68, x, y);
    }, 1.8);
  }

  const clusters = [
    // [x, y, baseAngle, len, wid, dark, phaseOffset]
    [47, 56, -2.55, 29, 5.2, true, 0.2],
    [45, 58, -2.95, 25, 4.8, false, 0.5],
    [44, 62, 2.75, 22, 4.4, false, 0.8],
    [54, 72, -0.55, 25, 4.6, true, 1.1],
    [44, 93, -2.75, 27, 4.8, false, 1.5],
    [45, 96, 2.65, 24, 4.4, true, 1.9],

    [74, 38, -2.42, 31, 5.5, false, 0.0],
    [82, 40, -0.62, 32, 5.6, false, 0.3],
    [84, 44, -0.18, 28, 4.9, true, 0.7],
    [71, 55, -2.85, 26, 4.8, true, 1.0],
    [85, 62, 0.22, 26, 4.7, false, 1.4],
    [70, 99, -2.92, 22, 4.2, false, 2.0],

    [101, 55, -2.48, 28, 5.0, true, 0.6],
    [109, 56, -0.68, 30, 5.4, false, 1.2],
    [110, 62, -0.15, 26, 4.8, false, 1.6],
    [109, 77, 0.28, 27, 4.8, true, 2.1],
    [110, 97, 0.12, 25, 4.6, false, 2.4]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;

    buf.set(saved);

    // Draw dark back leaves first
    for (const [cx, cy, ang, len, wid, dark, off] of clusters) {
      if (!dark) continue;
      drawLeaf(cx, cy, ang + Math.sin(ph + off) * 0.12, len, wid, true);
    }
    // Crisp bright foreground leaves
    for (const [cx, cy, ang, len, wid, dark, off] of clusters) {
      if (dark) continue;
      drawLeaf(cx, cy, ang + Math.sin(ph + off) * 0.13, len, wid, false);
    }

    // Small fluttering drifting bamboo leaf glint
    const t = f / 48;
    const fx = 122 - t * 40;
    const fy = 86 + Math.sin(ph * 2) * 5 + t * 28;
    if (fy < 126 && fx > 40) {
      drawLeaf(fx, fy, 0.5 + Math.sin(ph * 3) * 0.5, 9, 2.5, false);
    }

    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_bamboo_stalks_mono;
},
function(){
const nat_weeping_willow_mono = (() => {
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const layer = new Uint8Array(TOTAL);
  const saved = new Uint8Array(TOTAL);
  const mark = new Uint8Array(TOTAL);

  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function shade(val, x, y) {
    if (val === 1 || val === 2) return val;
    return val > bayerVal(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function commitLayer(target, thick, bx0 = 4, by0 = 4, bx1 = N - 5, by1 = N - 5) {
    const x0 = Math.max(4, Math.floor(bx0));
    const y0 = Math.max(4, Math.floor(by0));
    const x1 = Math.min(N - 5, Math.ceil(bx1));
    const y1 = Math.min(N - 5, Math.ceil(by1));
    const ri = Math.ceil(thick);
    if (thick > 0) {
      const r2 = thick * thick + 0.25;
      for (let y = y0; y <= y1; y++) {
        const row = y * N;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - N] && layer[i + N]) continue;
          for (let dy = -ri; dy <= ri; dy++) {
            const yy = y + dy;
            if (yy < 4 || yy >= N - 4) continue;
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const xx = x + dx;
              if (xx < 4 || xx >= N - 4) continue;
              const j = yy * N + xx;
              if (!layer[j]) mark[j] = 1;
            }
          }
        }
      }
      const ox0 = Math.max(4, x0 - ri);
      const oy0 = Math.max(4, y0 - ri);
      const ox1 = Math.min(N - 5, x1 + ri);
      const oy1 = Math.min(N - 5, y1 + ri);
      for (let y = oy0; y <= oy1; y++) {
        const row = y * N;
        for (let x = ox0; x <= ox1; x++) {
          const j = row + x;
          if (mark[j]) {
            target[j] = 1;
            mark[j] = 0;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const j = row + x;
        if (layer[j]) {
          target[j] = layer[j];
          layer[j] = 0;
        }
      }
    }
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1] - 0.01;
      const xj = pts[j][0], yj = pts[j][1] - 0.01;
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function fillPoly(target, pts, fn, thick = 2.4) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0) - 1);
    y0 = Math.max(4, Math.floor(y0) - 1);
    x1 = Math.min(N - 5, Math.ceil(x1) + 1);
    y1 = Math.min(N - 5, Math.ceil(y1) + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(x, y, pts)) continue;
        const v = typeof fn === "function" ? fn(x, y) : fn;
        if (v) layer[y * N + x] = v;
      }
    }
    commitLayer(target, thick, x0, y0, x1, y1);
  }
  function fillEllipse(target, cx, cy, rx, ry, fn, thick = 2.0) {
    const rr = Math.ceil(Math.max(rx, ry)) + 2;
    const x0 = Math.max(4, Math.floor(cx - rr));
    const y0 = Math.max(4, Math.floor(cy - rr));
    const x1 = Math.min(N - 5, Math.ceil(cx + rr));
    const y1 = Math.min(N - 5, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) layer[y * N + x] = c;
      }
    }
    commitLayer(target, thick, x0, y0, x1, y1);
  }
  function drawSeg(target, x0, y0, x1, y1, r, val, outline = 0) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist * 1.4));
    const rr = r * r + 0.25;
    const ri = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        const yy = Math.round(cy + dy);
        if (yy < 4 || yy >= N - 4) continue;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rr) continue;
          const xx = Math.round(cx + dx);
          if (xx < 4 || xx >= N - 4) continue;
          const c = typeof val === "function" ? val(xx, yy) : val;
          if (outline > 0) layer[yy * N + xx] = c;
          else target[yy * N + xx] = c;
        }
      }
    }
    if (outline > 0) commitLayer(target, outline);
  }

  function bakeBase() {
    saved.fill(0);

    // Grassy riverbank mound
    fillEllipse(saved, 78, 130, 46, 9.5, (x, y, u, v) => {
      if (v > 0.35) return 1;
      if (Math.abs(u) < 0.45 && v < 0.2) return shade(0.24, x, y); // deep canopy shadow
      return hatch(x, y, 5, 1, 1, 1) ? 1 : shade(0.68 - v * 0.25, x, y);
    }, 2.4);

    // Thick gnarled weeping willow trunk with flared roots
    fillPoly(saved, [
      [66, 56], [90, 56], [92, 92], [100, 118], [109, 130],
      [88, 131], [79, 121], [69, 131], [49, 130], [58, 116], [64, 90]
    ], (x, y) => {
      const u = (x - 78) / 18;
      if (u < -0.45) return shade(0.62, x, y);
      if (u > 0.32) return 1;
      return hatch(x, y, 4, 1, 0, 1) ? 1 : shade(0.45 - Math.abs(u) * 0.25, x, y);
    }, 2.6);

    // Billowing textured willow crown with layered leaf puffs
    const puffs = [
      [48, 53, 22, 16], [108, 53, 22, 16], [62, 39, 23, 17],
      [95, 39, 23, 17], [78, 33, 24, 17], [55, 47, 17, 12],
      [101, 47, 17, 12], [78, 45, 22, 13]
    ];
    for (const [cx, cy, rx, ry] of puffs) {
      fillEllipse(saved, cx, cy, rx, ry, (x, y, u, v) => {
        const lobe = Math.sin(x * 0.25 + y * 0.14);
        if (v > 0.42) return hatch(x, y, 4, 1, 0, 1) ? 1 : shade(0.30, x, y);
        if (v < -0.32 && lobe > -0.2) return 2;
        return hatch(x, y, 5, 1, -1, 1) ? 1 : shade(0.84 - v * 0.38, x, y);
      }, 2.2);
    }
  }

  bakeBase();

  // Cascading curtain strands [x, startY, endY, darkLayer, phase]
  const strands = [
    [32, 54, 108, true, 0.1], [37, 52, 118, false, 0.4], [43, 49, 122, true, 0.8],
    [49, 50, 116, false, 1.1], [55, 51, 104, true, 1.5], [61, 52, 114, false, 1.9],
    [68, 53, 98, true, 2.2], [75, 52, 86, false, 2.5], [82, 52, 88, true, 2.8],
    [89, 53, 102, false, 3.1], [95, 51, 118, true, 3.4], [102, 50, 122, false, 3.8],
    [108, 49, 116, true, 4.1], [114, 52, 119, false, 4.5], [120, 54, 109, true, 4.9],
    [125, 56, 101, false, 5.2]
  ];

  function drawCurtain(sx, y0, y1, dark, phase, ph) {
    const len = y1 - y0;
    const steps = Math.floor(len / 5.5);
    let lx = sx, ly = y0;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const dx = Math.sin(ph + phase - t * 2.2) * (t * t * 6.5);
      const nx = sx + dx;
      const ny = y0 + t * len;
      const w = dark ? (2.4 - t * 0.9) : (2.7 - t * 1.0);
      drawSeg(buf, lx, ly, nx, ny, 1.2, 1);
      // Overlapping slender willow leaf tuft ribbon
      fillEllipse(buf, nx + ((i & 1) ? -1.1 : 1.1), ny, w, 4.2, (x, y, u, v) => {
        if (dark) return hatch(x, y, 3, 1, 0, 1) ? 1 : shade(0.30, x, y);
        return (v < 0.05 && u < 0.25) ? 2 : shade(0.76 - v * 0.22, x, y);
      }, 1.0);
      lx = nx;
      ly = ny;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;

    buf.set(saved);

    // Draw dark shadowed inner strands behind bright outer strands
    for (const [sx, y0, y1, dark, phase] of strands) {
      if (dark) drawCurtain(sx, y0, y1, true, phase, ph);
    }
    for (const [sx, y0, y1, dark, phase] of strands) {
      if (!dark) drawCurtain(sx, y0, y1, false, phase, ph);
    }

    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_weeping_willow_mono;
},
function(){
const nat_pink_rose_mono = (() => {
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const layer = new Uint8Array(TOTAL);
  const mark = new Uint8Array(TOTAL);

  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function shade(val, x, y) {
    if (val === 1 || val === 2) return val;
    return val > bayerVal(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function setPx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = v;
  }
  function commitLayer(thick, bx0 = 4, by0 = 4, bx1 = N - 5, by1 = N - 5) {
    const x0 = Math.max(4, Math.floor(bx0));
    const y0 = Math.max(4, Math.floor(by0));
    const x1 = Math.min(N - 5, Math.ceil(bx1));
    const y1 = Math.min(N - 5, Math.ceil(by1));
    const ri = Math.ceil(thick);
    if (thick > 0) {
      const r2 = thick * thick + 0.25;
      for (let y = y0; y <= y1; y++) {
        const row = y * N;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (!layer[i]) continue;
          if (layer[i - 1] && layer[i + 1] && layer[i - N] && layer[i + N]) continue;
          for (let dy = -ri; dy <= ri; dy++) {
            const yy = y + dy;
            if (yy < 4 || yy >= N - 4) continue;
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const xx = x + dx;
              if (xx < 4 || xx >= N - 4) continue;
              const j = yy * N + xx;
              if (!layer[j]) mark[j] = 1;
            }
          }
        }
      }
      const ox0 = Math.max(4, x0 - ri);
      const oy0 = Math.max(4, y0 - ri);
      const ox1 = Math.min(N - 5, x1 + ri);
      const oy1 = Math.min(N - 5, y1 + ri);
      for (let y = oy0; y <= oy1; y++) {
        const row = y * N;
        for (let x = ox0; x <= ox1; x++) {
          const j = row + x;
          if (mark[j]) {
            buf[j] = 1;
            mark[j] = 0;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const j = row + x;
        if (layer[j]) {
          buf[j] = layer[j];
          layer[j] = 0;
        }
      }
    }
  }
  function fillEllipse(cx, cy, rx, ry, fn, thick = 2.0, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rr = Math.ceil(Math.max(rx, ry)) + 2;
    const x0 = Math.max(4, Math.floor(cx - rr));
    const y0 = Math.max(4, Math.floor(cy - rr));
    const x1 = Math.min(N - 5, Math.ceil(cx + rr));
    const y1 = Math.min(N - 5, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v > 1) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) layer[y * N + x] = c;
      }
    }
    commitLayer(thick, x0, y0, x1, y1);
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1] - 0.01;
      const xj = pts[j][0], yj = pts[j][1] - 0.01;
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function fillPoly(pts, fn, thick = 2.0) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0) - 1);
    y0 = Math.max(4, Math.floor(y0) - 1);
    x1 = Math.min(N - 5, Math.ceil(x1) + 1);
    y1 = Math.min(N - 5, Math.ceil(y1) + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(x, y, pts)) continue;
        const v = typeof fn === "function" ? fn(x, y) : fn;
        if (v) layer[y * N + x] = v;
      }
    }
    commitLayer(thick, x0, y0, x1, y1);
  }
  function drawSeg(x0, y0, x1, y1, r, val, outline = 0) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist * 1.4));
    const rr = r * r + 0.25;
    const ri = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        const yy = Math.round(cy + dy);
        if (yy < 4 || yy >= N - 4) continue;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rr) continue;
          const xx = Math.round(cx + dx);
          if (xx < 4 || xx >= N - 4) continue;
          const c = typeof val === "function" ? val(xx, yy) : val;
          if (outline > 0) layer[yy * N + xx] = c;
          else buf[yy * N + xx] = c;
        }
      }
    }
    if (outline > 0) {
      commitLayer(outline, Math.min(x0, x1) - ri - 1, Math.min(y0, y1) - ri - 1, Math.max(x0, x1) + ri + 1, Math.max(y0, y1) + ri + 1);
    }
  }

  function drawRoseLeaf(cx, cy, ang, rx, ry) {
    fillEllipse(cx, cy, rx, ry, (x, y, u, v) => {
      // Crisp feathered central vein and side veins
      if (Math.abs(v) < 0.08) return 1;
      if (v < -0.1 && Math.abs((u * 4 + v * 2) % 1.0) < 0.16) return 1;
      if (v > 0.22) return hatch(x, y, 4, 1, 1, 1) ? 1 : shade(0.32, x, y);
      return hatch(x, y, 6, 1, -1, 1) ? 1 : shade(0.68 - v * 0.3, x, y);
    }, 2.1, ang);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r; i <= r; i++) {
      setPx(cx + i, cy - 1, 1); setPx(cx + i, cy + 1, 1);
      setPx(cx - 1, cy + i, 1); setPx(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      setPx(cx + i, cy, 2); setPx(cx, cy + i, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sway = Math.sin(ph) * 4.0;
    const bx = 78 + sway;
    const by = 52 + Math.cos(ph) * 1.2;

    buf.fill(0);

    // Stem curving cleanly down to fixed anchor at bottom (78, 134)
    drawSeg(78, 134, 78 + sway * 0.35, 102, 3.0, (x) => x < 78 ? 2 : 1, 1.8);
    drawSeg(78 + sway * 0.35, 102, bx, by + 22, 2.8, (x) => x < bx ? 2 : 1, 1.8);
    // Sharp rose thorns
    fillPoly([[74 + sway * 0.25, 118], [67 + sway * 0.25, 114], [75 + sway * 0.25, 111]], 1, 1.1);
    fillPoly([[82 + sway * 0.45, 96], [89 + sway * 0.45, 92], [81 + sway * 0.45, 89]], 1, 1.1);

    // Flanking serrated botanical rose leaves
    drawRoseLeaf(57 + sway * 0.45, 96, -0.45 + Math.sin(ph) * 0.05, 18, 10.5);
    drawRoseLeaf(98 + sway * 0.55, 108, 0.38 - Math.sin(ph) * 0.05, 19, 11);

    // Green calyx sepal cup cradling rose head
    fillPoly([[bx - 16, by + 20], [bx, by + 31], [bx + 16, by + 20], [bx, by + 15]], (x, y) => {
      return hatch(x, y, 4, 1, 0, 1) ? 1 : shade(0.38, x, y);
    }, 1.9);

    // Layered botanical engraving rose bloom (outer to inner spiral)
    // Back outer petals
    const outer = [
      [bx - 21, by - 6, 17, 15, -0.5], [bx + 21, by - 6, 17, 15, 0.5],
      [bx, by - 14, 21, 15, 0], [bx - 24, by + 7, 17, 15, -0.9],
      [bx + 24, by + 7, 17, 15, 0.9]
    ];
    for (const [px, py, rx, ry, a] of outer) {
      fillEllipse(px, py, rx, ry, (x, y, u, v) => {
        if (v < -0.62) return 2;
        if (v > 0.18) return hatch(x, y, 4, 1, 1, 1) ? 1 : shade(0.42, x, y);
        if (v > -0.25 && hatch(x, y, 6, 1, -1, 1)) return 1;
        return shade(0.84 - Math.max(0, v + 0.3) * 0.52, x, y);
      }, 2.1, a);
    }

    // Lower cupped front petals
    const front = [
      [bx - 14, by + 14, 17, 13, 0.3], [bx + 14, by + 14, 17, 13, -0.3],
      [bx, by + 16, 19, 12, 0]
    ];
    for (const [px, py, rx, ry, a] of front) {
      fillEllipse(px, py, rx, ry, (x, y, u, v) => {
        if (v < -0.55) return 2;
        if (v > 0.25) return hatch(x, y, 4, 0, 1, 1) ? 1 : shade(0.24, x, y);
        if (v > -0.2 && hatch(x, y, 5, 1, 1, 1)) return 1;
        return shade(0.76 - (v + 0.4) * 0.45, x, y);
      }, 2.1, a);
    }

    // Inner mid-whorl petals
    fillEllipse(bx - 8, by - 1, 14, 13, (x, y, u, v) => v < -0.45 ? 2 : (hatch(x, y, 5, 1, 1, 1) && v > -0.1 ? 1 : shade(0.74 - v * 0.38, x, y)), 2.0, -0.3);
    fillEllipse(bx + 8, by - 1, 14, 13, (x, y, u, v) => v < -0.45 ? 2 : (hatch(x, y, 5, 1, -1, 1) && v > -0.1 ? 1 : shade(0.68 - v * 0.42, x, y)), 2.0, 0.3);
    fillEllipse(bx, by + 5, 13, 11, (x, y, u, v) => v < -0.4 ? 2 : (hatch(x, y, 4, 0, 1, 1) && v > 0 ? 1 : shade(0.62 - v * 0.45, x, y)), 1.9, 0);

    // Tight engraved spiral rose center
    fillEllipse(bx, by - 4, 10.5, 9.0, (x, y, u, v) => {
      const r = Math.hypot(u, v);
      const a = Math.atan2(v, u);
      const spiral = Math.sin(r * 13 + a * 1.1);
      if (r < 0.32) return 1;
      return spiral > 0.3 ? 2 : shade(0.32, x, y);
    }, 1.9);

    // Glistening morning dewdrop on right leaf + periodic sparkle
    const dx = 104 + sway * 0.55;
    const dy = 107;
    fillEllipse(dx, dy, 3.6, 4.0, (x, y, u, v) => (u < 0.1 && v < 0.1) ? 2 : 1, 1.4);
    const sp = f % 24;
    if (sp < 7) {
      drawSparkle(dx + 2, dy - 3, [2, 4, 6, 7, 5, 3, 2][sp]);
    }
    const sp2 = (f + 12) % 24;
    if (sp2 < 6) {
      drawSparkle(bx - 16, by - 12, [1, 3, 5, 6, 4, 2][sp2]);
    }

    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_pink_rose_mono;
}
]);
