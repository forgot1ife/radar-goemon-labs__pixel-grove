window.pixelBatch("9081-mono",[
function(){
const play_dartboard_mono = (() => {
  // ダーツの的 1bit 12fps 48コマ
  const N = 156;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const buf = new Uint8Array(N * N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Board geometry: slightly tilted oval facing lower-left/front
  const CX = 65, CY = 81;
  const RX = 48, RY = 57;
  const TILT = -0.14;
  const CT = Math.cos(TILT), ST = Math.sin(TILT);
  const DEPTH_X = 11, DEPTH_Y = 3;

  function toBoard(x, y, ox, oy) {
    const dx = x - (CX + ox), dy = y - (CY + oy);
    const lx = (dx * CT + dy * ST) / RX;
    const ly = (-dx * ST + dy * CT) / RY;
    return [lx, ly, Math.hypot(lx, ly)];
  }

  // Bake static dartboard + wood frame
  const tmp = new Uint8Array(N * N);
  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const [, , rb] = toBoard(x, y, DEPTH_X, DEPTH_Y);
      const [fx, fy, rf] = toBoard(x, y, 0, 0);
      const idx = y * N + x;

      if (rf <= 1.0) {
        tmp[idx] = 2;
        if (rf > 0.945) {
          base[idx] = 1; // thick front rim outline
          continue;
        }
        // Subtle bristle grain
        const gr = hash2(x, y);
        const grainBias = (gr - 0.5) * 0.08;
        const ang = Math.atan2(fy, fx) + Math.PI;
        const secF = (ang / (Math.PI * 2)) * 20;
        const sec = Math.floor(secF) % 20;
        const secEdge = Math.min(secF - Math.floor(secF), Math.ceil(secF) - secF);
        const even = (sec & 1) === 0;

        // Wire lines separating sectors & rings
        const wireSec = rf > 0.145 && rf < 0.805 && secEdge < (rf < 0.35 ? 0.055 : 0.032);
        const wireRing =
          Math.abs(rf - 0.80) < 0.018 ||
          Math.abs(rf - 0.72) < 0.016 ||
          Math.abs(rf - 0.49) < 0.016 ||
          Math.abs(rf - 0.42) < 0.016 ||
          Math.abs(rf - 0.15) < 0.018 ||
          Math.abs(rf - 0.075) < 0.018;

        if (wireSec || wireRing) {
          base[idx] = 2;
          continue;
        }
        // Thin dark shadow edge next to ring wires
        if (
          (rf > 0.80 && rf < 0.822) ||
          (rf > 0.72 && rf < 0.738) ||
          (rf > 0.49 && rf < 0.508) ||
          (rf > 0.42 && rf < 0.438)
        ) {
          base[idx] = 1;
          continue;
        }

        const light = clamp(0.68 - fx * 0.24 - fy * 0.26, 0.2, 1.0);
        if (rf > 0.80) {
          // Outer surround catch ring: dark engraved ink with subtle number ticks
          const tickAng = Math.abs(secF - Math.floor(secF) - 0.5);
          if (rf > 0.845 && rf < 0.905 && tickAng < 0.13) {
            // Crisp abstract pip markers where numbers sit
            base[idx] = ((x + y) & 1) === 0 || (rf > 0.86 && rf < 0.89 && tickAng < 0.07) ? 2 : 1;
          } else {
            const d = 0.82 - (light - 0.5) * 0.15 + grainBias;
            base[idx] = ((((x + y) % 5) === 0 && bayer(x, y) > 0.55) || bayer(x, y) >= d) ? 2 : 1;
          }
        } else if (rf <= 0.075) {
          // Inner bullseye: solid dark with bright upper-left pip
          base[idx] = (fx < -0.01 && fy < -0.01 && rf < 0.04) ? 2 : 1;
        } else if (rf <= 0.15) {
          // Outer bull ring: tight hatched mid-tone
          const h = ((x - y) & 3) === 0;
          base[idx] = (h || bayer(x, y) > 0.62) ? 2 : 1;
        } else if ((rf >= 0.72 && rf <= 0.80) || (rf >= 0.42 && rf <= 0.49)) {
          // Double & treble rings
          if (even) {
            // Red-feeling segment: crisp 45-deg halftone lines
            const stripe = ((x + y) % 3) === 0;
            base[idx] = stripe && bayer(x, y) < 0.75 ? 2 : 1;
          } else {
            // Green-feeling segment: mid stipple + cross tick
            base[idx] = bayer(x, y) < clamp(0.46 + (light - 0.5) * 0.18 + grainBias, 0.25, 0.7) ? 2 : 1;
          }
        } else {
          // Single scoring fields
          if (even) {
            // Deep charcoal-black field with subtle woodcut speckle
            const d = 0.16 + (light - 0.4) * 0.14 + grainBias;
            base[idx] = bayer(x, y) < d ? 2 : 1;
          } else {
            // Clean paper-white bristle field with delicate shading near lower-right
            const shade = clamp(0.08 + (1 - light) * 0.28 + grainBias, 0, 0.42);
            base[idx] = bayer(x, y) < shade ? 1 : 2;
          }
        }
      } else if (rb <= 1.0) {
        // Side extruded cylindrical rim of the dartboard
        tmp[idx] = 2;
        if (rb > 0.94) {
          base[idx] = 1;
          continue;
        }
        // Wood-grain shading bands along rim curvature
        const sideLight = clamp(0.55 - (y - CY) / RY * 0.45, 0.08, 0.92);
        const ridge = Math.abs((x - CX) * 0.35 + (y - CY) * 0.85) % 9 < 1.5;
        const hatch = ((x - y) % 4) === 0;
        if (ridge) {
          base[idx] = 1;
        } else if (sideLight > 0.68) {
          base[idx] = bayer(x, y) < 0.22 ? 1 : 2;
        } else if (sideLight > 0.35) {
          base[idx] = hatch || bayer(x, y) < 0.52 ? 1 : 2;
        } else {
          base[idx] = bayer(x, y) < 0.24 ? 2 : 1;
        }
      }
    }
  }

  // Metal mounting bracket clasp on lower-right rim side
  for (let y = CY - 8; y <= CY + 8; y++) {
    for (let x = CX + 49; x <= CX + 61; x++) {
      const [, , rb] = toBoard(x, y, DEPTH_X, DEPTH_Y);
      if (rb <= 0.97 && rb >= 0.82) {
        if (Math.abs(y - CY) === 6 || Math.abs(y - CY) === 5) base[y * N + x] = 1;
        else if (Math.abs(y - CY) < 5) base[y * N + x] = (Math.abs(y - CY) <= 1 && Math.abs(x - (CX + 56)) <= 1) ? 1 : 2;
      }
    }
  }

  // Crisp subtle 1px outer drop-bevel along front rim where it meets side wall
  for (let y = 12; y < N - 12; y++) {
    for (let x = 12; x < N - 12; x++) {
      const [, , rf] = toBoard(x, y, 0, 0);
      if (rf > 1.0 && rf < 1.045 && x > CX + 8) {
        base[y * N + x] = 1;
      }
    }
  }

  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  function drawLineWithBorder(x0, y0, x1, y1, r, fillFn) {
    const xa = Math.max(4, Math.floor(Math.min(x0, x1) - r - 2));
    const xb = Math.min(N - 5, Math.ceil(Math.max(x0, x1) + r + 2));
    const ya = Math.max(4, Math.floor(Math.min(y0, y1) - r - 2));
    const yb = Math.min(N - 5, Math.ceil(Math.max(y0, y1) + r + 2));
    const ax = x1 - x0, ay = y1 - y0;
    const L = ax * ax + ay * ay || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - (x0 + t * ax), ey = y - (y0 + t * ay);
        const d = Math.hypot(ex, ey);
        if (d <= r + 1.45) {
          if (d <= r) dot(x, y, fillFn(x, y, t, ex, ey));
          else dot(x, y, 1);
        }
      }
    }
  }

  function drawPolyOutlined(pts, fillFn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0];
      if (p[1] > y1) y1 = p[1];
    }
    const xa = Math.max(5, Math.floor(x0) - 2);
    const xb = Math.min(N - 6, Math.ceil(x1) + 2);
    const ya = Math.max(5, Math.floor(y0) - 2);
    const yb = Math.min(N - 6, Math.ceil(y1) + 2);
    const mask = new Uint8Array((xb - xa + 3) * (yb - ya + 3));
    const w = xb - xa + 3;

    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) mask[(y - ya + 1) * w + (x - xa + 1)] = 1;
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const mi = (y - ya + 1) * w + (x - xa + 1);
        if (mask[mi]) {
          buf[y * N + x] = fillFn(x, y);
        } else if (
          mask[mi - 1] || mask[mi + 1] || mask[mi - w] || mask[mi + w] ||
          mask[mi - w - 1] || mask[mi - w + 1] || mask[mi + w - 1] || mask[mi + w + 1]
        ) {
          buf[y * N + x] = 1;
        }
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    dot(cx - r - 2, cy, 1); dot(cx + r + 2, cy, 1);
    dot(cx, cy - r - 2, 1); dot(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 2); dot(cx, cy + i, 2);
    }
    if (r >= 4) {
      dot(cx - 1, cy - 1, 2); dot(cx + 1, cy - 1, 2);
      dot(cx - 1, cy + 1, 2); dot(cx + 1, cy + 1, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  function drawDart(wobble) {
    // Embedded right in the bullseye center (65, 81)
    const tipX = CX, tipY = CY;
    const baseAng = -0.64 + wobble; // pointing up-right
    const ux = Math.cos(baseAng), uy = Math.sin(baseAng);
    const nx = -uy, ny = ux;

    const pt = (s, o) => [tipX + ux * s + nx * o, tipY + uy * s + ny * o];

    // Tiny impact shadow tick on bullseye around needle entry
    for (let i = -3; i <= 3; i++) {
      dot(tipX + i, tipY + 1, 1);
      dot(tipX + i, tipY + 2, 1);
    }

    // Steel needle point (0 -> 18)
    const n1 = pt(18, 0);
    drawLineWithBorder(tipX, tipY, n1[0], n1[1], 1.1, (x, y, t, ex, ey) => (ex * nx + ey * ny < -0.15 ? 2 : 1));

    // Machined brass/metal barrel (18 -> 45)
    const b0 = pt(18, 0), b1 = pt(45, 0);
    drawLineWithBorder(b0[0], b0[1], b1[0], b1[1], 4.2, (x, y, t, ex, ey) => {
      const side = ex * nx + ey * ny;
      const ring = Math.sin(t * 26) > 0.72;
      if (ring && side > -1.8) return 1;
      if (side < -1.1) return 2;
      if (side < 1.2) return bayer(x, y) < 0.35 ? 1 : 2;
      return bayer(x, y) < 0.25 ? 2 : 1;
    });

    // Slim dark shaft (45 -> 63)
    const s0 = pt(45, 0), s1 = pt(63, 0);
    drawLineWithBorder(s0[0], s0[1], s1[0], s1[1], 1.8, (x, y, t, ex, ey) => (ex * nx + ey * ny < -0.6 ? 2 : 1));

    // Rear dart flights (two big angled vanes + narrow side keel)
    const flutter = wobble * 2.2;
    const upperFlight = [
      pt(56, -2),
      pt(69, -15 + flutter),
      pt(88, -14 + flutter),
      pt(80, -3 + flutter * 0.4),
      pt(58, -1)
    ];
    const lowerFlight = [
      pt(56, 2),
      pt(69, 15 + flutter),
      pt(88, 14 + flutter),
      pt(80, 3 + flutter * 0.4),
      pt(58, 1)
    ];
    const centerTail = [
      pt(60, -1),
      pt(86, -2 + flutter * 0.5),
      pt(92, 0 + flutter * 0.5),
      pt(86, 2 + flutter * 0.5),
      pt(60, 1)
    ];

    // Draw lower flight first (shaded darker with diagonal hatch)
    drawPolyOutlined(lowerFlight, (x, y) => {
      const distEdge = Math.abs((x - s0[0]) * nx + (y - s0[1]) * ny);
      if (distEdge > 11) return 2;
      return (((x + y) % 3) === 0 || bayer(x, y) > 0.72) ? 2 : 1;
    });

    // Upper flight (bright glossy highlight along top edge, crisp hatch lower)
    drawPolyOutlined(upperFlight, (x, y) => {
      const off = (x - s0[0]) * nx + (y - s0[1]) * ny;
      if (off < -8.5) return 2;
      if (off < -5.2) return bayer(x, y) < 0.3 ? 1 : 2;
      return (((x - y) % 3) === 0 && bayer(x, y) < 0.75) ? 2 : 1;
    });

    // Center vane spine ridge
    drawPolyOutlined(centerTail, (x, y) => {
      const off = (x - s0[0]) * nx + (y - s0[1]) * ny;
      return off < 0.2 ? 2 : 1;
    });

    // Tiny quiver speed lines near tail when fluttering rapidly
    if (Math.abs(wobble) > 0.032) {
      const sign = wobble > 0 ? -1 : 1;
      for (let i = 0; i < 3; i++) {
        const p = pt(72 + i * 7, sign * (18.5 + (i & 1) * 1.5));
        dot(p[0], p[1], 1);
        dot(p[0] + ux, p[1] + uy, 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(base);

    // Damped spring vibration loop (quivers lively then settles cleanly)
    let wobble = 0;
    if (f < 28) {
      const env = Math.pow(1 - f / 28, 1.85);
      wobble = Math.sin(f * 1.38) * 0.088 * env;
    } else {
      wobble = Math.sin((f - 28) / 20 * Math.PI * 2) * 0.014;
    }

    drawDart(wobble);

    // Crisp glints on barrel & bullseye
    const r1 = Math.round(5.2 * pulse(f, 2, 7, 10, 16));
    if (r1 >= 2) sparkle(90, 62, r1);
    const r2 = Math.round(4.6 * pulse(f, 22, 27, 30, 36));
    if (r2 >= 2) sparkle(126, 36, r2);
    const r3 = Math.round(4.2 * pulse(f, 34, 38, 41, 46));
    if (r3 >= 2) sparkle(50, 56, r3);

    for (let i = 0; i < N * N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_dartboard_mono;
},
function(){
const play_jigsaw_puzzle_mono = (() => {
  // ジグソーパズル 1bit 12fps 48コマ
  const N = 156;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function rbox(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5 - r, hh = (y1 - y0) * 0.5 - r;
    const dx = Math.abs(x - cx) - hw, dy = Math.abs(y - cy) - hh;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  function tabShape(x, y, cx, cy, nx, ny, R, neckW) {
    const lx = x - cx, ly = y - cy;
    const u = lx * nx + ly * ny;
    const v = -lx * ny + ly * nx;
    const head = Math.hypot(u - R * 1.12, v) - R;
    const neck = Math.max(Math.abs(v) - neckW, Math.max(-u - 3, u - R * 1.0));
    return Math.min(head, neck);
  }

  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  function smax(a, b, k) {
    return -smin(-a, -b, k);
  }

  const S = 44;
  const OX = 28, OY = 40;
  const TAB_R = 8.0, NECK_W = 4.5;

  function sdfTL(x, y) {
    let d = rbox(x, y, OX, OY, OX + S, OY + S, 5);
    d = smin(d, tabShape(x, y, OX + S, OY + S * 0.5, 1, 0, TAB_R, NECK_W), 2.0);
    d = smin(d, tabShape(x, y, OX + S * 0.5, OY + S, 0, 1, TAB_R, NECK_W), 2.0);
    return d;
  }
  function sdfBL(x, y) {
    let d = rbox(x, y, OX, OY + S, OX + S, OY + S * 2, 5);
    d = smax(d, -tabShape(x, y, OX + S * 0.5, OY + S, 0, 1, TAB_R + 0.8, NECK_W + 0.7), 2.0);
    d = smin(d, tabShape(x, y, OX + S, OY + S * 1.5, 1, 0, TAB_R, NECK_W), 2.0);
    return d;
  }
  function sdfBR(x, y) {
    let d = rbox(x, y, OX + S, OY + S, OX + S * 2, OY + S * 2, 5);
    d = smax(d, -tabShape(x, y, OX + S, OY + S * 1.5, 1, 0, TAB_R + 0.8, NECK_W + 0.7), 2.0);
    d = smin(d, tabShape(x, y, OX + S * 1.5, OY + S, 0, -1, TAB_R, NECK_W), 2.0);
    return d;
  }
  function sdfTR(x, y) {
    let d = rbox(x, y, OX + S, OY, OX + S * 2, OY + S, 5);
    d = smax(d, -tabShape(x, y, OX + S, OY + S * 0.5, 1, 0, TAB_R + 0.8, NECK_W + 0.7), 2.0);
    d = smax(d, -tabShape(x, y, OX + S * 1.5, OY + S, 0, -1, TAB_R + 0.8, NECK_W + 0.7), 2.0);
    return d;
  }

  // Balanced, crisp 4-tone 1-bit patterns (red / green / yellow / blue feel without black blobs!)
  function shadeTL(x, y) {
    // Red piece: clean 45-deg light woodcut hatch (~42% ink)
    const u = ((x - OX) + (y - OY)) / (S * 2);
    if (u < 0.25) return bayer(x, y) < 0.16 ? 1 : 2;
    return (((x + y) % 3 === 0) && bayer(x, y) < 0.82) ? 1 : (bayer(x, y) < 0.16 + u * 0.18 ? 1 : 2);
  }
  function shadeBL(x, y) {
    // Green piece: crisp open woven cross-grid (~36% ink)
    const u = ((x - OX) + (y - (OY + S))) / (S * 2);
    const grid = ((x + y) % 4 === 0) || ((x - y + 400) % 4 === 0);
    return (grid && u > 0.15) ? 1 : (bayer(x, y) < (0.08 + u * 0.2) ? 1 : 2);
  }
  function shadeBR(x, y) {
    // Yellow piece: bright clean paper white with delicate corner stipple (~12% ink)
    const u = ((x - (OX + S)) + (y - (OY + S))) / (S * 2);
    return bayer(x, y) < clamp(u * 0.28 - 0.04, 0.0, 0.24) ? 1 : 2;
  }
  function shadeTR(x, y) {
    // Blue piece: crisp horizontal woodcut engraving lines (~54% ink)
    const v = clamp((y - OY) / S, 0, 1);
    const hLine = (y % 3) === 0;
    return hLine ? (bayer(x, y) < 0.82 ? 1 : 2) : (bayer(x, y) < 0.24 + v * 0.34 ? 1 : 2);
  }

  // Subtle clean 3D bevel edge thickness (never overlaps neighboring pieces harshly!)
  const THX = 4, THY = 5;

  function renderPiece(target, sdf, shadeFn, ox, oy) {
    const xa = Math.max(4, Math.floor(OX + ox - 14));
    const xb = Math.min(N - 5, Math.ceil(OX + S * 2 + ox + 16));
    const ya = Math.max(4, Math.floor(OY + oy - 14));
    const yb = Math.min(N - 5, Math.ceil(OY + S * 2 + oy + 16));

    // Extruded bottom-right cardboard side wall
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dBack = sdf(x - ox - THX, y - oy - THY);
        if (dBack <= 0 && sdf(x - ox, y - oy) > 0) {
          if (dBack > -2.0) target[y * N + x] = 1;
          else target[y * N + x] = ((x + y) % 3 === 0) ? 2 : 1;
        }
      }
    }
    // Crisp top face with bright highlight rim & bold ink border
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = sdf(x - ox, y - oy);
        if (d <= 0) {
          if (d > -2.2) target[y * N + x] = 1;
          else if (d > -4.2 && sdf(x - ox - 1.6, y - oy - 1.6) > -2.1) target[y * N + x] = 2;
          else target[y * N + x] = shadeFn(x - ox, y - oy);
        }
      }
    }
  }

  // Pre-bake static 3-piece cluster (BL, BR, TL)
  // Order: render side walls of all 3 first, THEN front faces of all 3 so no side wall smashes a neighbor!
  const staticLayer = new Uint8Array(N * N);
  const pieces = [
    [sdfBR, shadeBR],
    [sdfBL, shadeBL],
    [sdfTL, shadeTL]
  ];
  for (const [sdf] of pieces) {
    for (let y = OY - 10; y <= OY + S * 2 + 16; y++) {
      for (let x = OX - 10; x <= OX + S * 2 + 16; x++) {
        const dBack = sdf(x - THX, y - THY);
        if (dBack <= 0) {
          if (dBack > -2.0) staticLayer[y * N + x] = 1;
          else staticLayer[y * N + x] = ((x + y) % 3 === 0) ? 2 : 1;
        }
      }
    }
  }
  for (const [sdf, shadeFn] of pieces) {
    for (let y = OY - 10; y <= OY + S * 2 + 12; y++) {
      for (let x = OX - 10; x <= OX + S * 2 + 12; x++) {
        const d = sdf(x, y);
        if (d <= 0) {
          if (d > -2.2) staticLayer[y * N + x] = 1;
          else if (d > -4.2 && sdf(x - 1.6, y - 1.6) > -2.1) staticLayer[y * N + x] = 2;
          else staticLayer[y * N + x] = shadeFn(x, y);
        }
      }
    }
  }

  // Pre-bake TR piece mask for fast per-frame blit!
  const trW = S + 24, trH = S + 24;
  const trX0 = OX + S - 10, trY0 = OY - 10;
  const trBuf = new Uint8Array(trW * trH);
  for (let j = 0; j < trH; j++) {
    const y = trY0 + j;
    for (let i = 0; i < trW; i++) {
      const x = trX0 + i;
      const d = sdfTR(x, y);
      if (d <= 0) {
        if (d > -2.2) trBuf[j * trW + i] = 1;
        else if (d > -4.2 && sdfTR(x - 1.6, y - 1.6) > -2.1) trBuf[j * trW + i] = 2;
        else trBuf[j * trW + i] = shadeTR(x, y);
      } else {
        const dBack = sdfTR(x - THX, y - THY);
        if (dBack <= 0) {
          trBuf[j * trW + i] = (dBack > -2.0) ? 1 : (((x + y) % 3 === 0) ? 2 : 1);
        }
      }
    }
  }

  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    dot(cx - r - 2, cy, 1); dot(cx + r + 2, cy, 1);
    dot(cx, cy - r - 2, 1); dot(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 2); dot(cx, cy + i, 2);
    }
    if (r >= 4) {
      dot(cx - 1, cy - 1, 2); dot(cx + 1, cy - 1, 2);
      dot(cx - 1, cy + 1, 2); dot(cx + 1, cy + 1, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  function easeOutBack(t) {
    const s = 1.65;
    return 1 + (t - 1) * (t - 1) * ((s + 1) * (t - 1) + s);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(staticLayer);

    let p = 0;
    if (f < 14) p = easeOutBack(f / 14);
    else if (f < 32) p = 1.0;
    else p = 0.5 + 0.5 * Math.cos((f - 32) / 16 * Math.PI);

    const ox = Math.round((1 - p) * 14);
    const oy = Math.round((1 - p) * -15);

    // Blit pre-baked TR piece cleanly
    for (let j = 0; j < trH; j++) {
      const ty = trY0 + j + oy;
      if (ty < 4 || ty >= N - 4) continue;
      for (let i = 0; i < trW; i++) {
        const v = trBuf[j * trW + i];
        if (!v) continue;
        const tx = trX0 + i + ox;
        if (tx >= 4 && tx < N - 4) buf[ty * N + tx] = v;
      }
    }

    // Crisp click sparkles when TR snaps tightly into the puzzle!
    if (f >= 13 && f <= 26) {
      const sp = pulse(f, 13, 17, 20, 26);
      sparkle(OX + S, OY + S, Math.round(7.2 * sp));
      sparkle(OX + S + 18, OY + 14, Math.round(4.6 * sp));
      sparkle(OX + S * 2 + 4, OY + 22, Math.round(4.8 * sp));
    }

    for (let i = 0; i < N * N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_jigsaw_puzzle_mono;
},
function(){
const play_pinwheel_rainbow_mono = (() => {
  // 七色の風車 1bit 12fps 36コマ
  const N = 156;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stickLayer = new Uint8Array(N * N);
  const buf = new Uint8Array(N * N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const CX = 78, CY = 62;

  // Bake wooden handle dowel stick
  for (let y = CY + 6; y <= 141; y++) {
    const cap = y > 136 ? Math.sqrt(Math.max(0, 1 - Math.pow((y - 136) / 5.2, 2))) : 1;
    const halfW = 5.4 * cap;
    for (let x = Math.floor(CX - halfW - 2); x <= Math.ceil(CX + halfW + 2); x++) {
      const dx = x - CX;
      if (Math.abs(dx) <= halfW) {
        if (Math.abs(dx) > halfW - 2.0 || y > 139.2) {
          stickLayer[y * N + x] = 1;
        } else {
          // Rounded wood grain cylinder
          const u = dx / 5.4;
          if (u < -0.25) stickLayer[y * N + x] = 2;
          else if (u < 0.25) stickLayer[y * N + x] = ((y % 7 === 0 && x === CX) || bayer(x, y) < 0.25) ? 1 : 2;
          else stickLayer[y * N + x] = bayer(x, y) < 0.65 ? 1 : 2;
        }
      }
    }
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function drawPolyOutlined(pts, fillFn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0];
      if (p[1] > y1) y1 = p[1];
    }
    const xa = Math.max(4, Math.floor(x0) - 2);
    const xb = Math.min(N - 5, Math.ceil(x1) + 2);
    const ya = Math.max(4, Math.floor(y0) - 2);
    const yb = Math.min(N - 5, Math.ceil(y1) + 2);
    const w = xb - xa + 3;
    const mask = new Uint8Array(w * (yb - ya + 3));

    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (pointInPoly(x, y, pts)) mask[(y - ya + 1) * w + (x - xa + 1)] = 1;
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const mi = (y - ya + 1) * w + (x - xa + 1);
        if (mask[mi]) {
          buf[y * N + x] = fillFn(x, y);
        } else if (mask[mi - 1] || mask[mi + 1] || mask[mi - w] || mask[mi + w]) {
          buf[y * N + x] = 1;
        }
      }
    }
  }

  // Six distinct 1-bit tonal patterns representing the 6 rainbow blades
  function bladeTone(idx, x, y, rNorm, isFold) {
    if (isFold) {
      // Shaded inner curled flap
      return idx % 2 === 0
        ? (bayer(x, y) < 0.72 ? 1 : 2)
        : ((((x + y) % 3) === 0) ? 2 : 1);
    }
    switch (idx) {
      case 0: // Red: crisp diagonal engraved hatch
        return ((x + y) % 3 === 0 || (rNorm < 0.3 && bayer(x, y) > 0.35)) ? 2 : 1;
      case 1: // Orange: airy bright stippled light
        return bayer(x, y) < (0.15 + rNorm * 0.14) ? 1 : 2;
      case 2: // Yellow: crisp paper white with delicate edge speckle
        return bayer(x, y) < (0.04 + rNorm * 0.08) ? 1 : 2;
      case 3: // Green: woven mid-tone cross-hatch
        return ((x + y) % 4 === 0 || (x - y + 400) % 4 === 0) ? 1 : 2;
      case 4: // Blue: horizontal engraved tone bands
        return (y % 3 === 0 && bayer(x, y) < 0.78) ? 1 : (bayer(x, y) < 0.34 ? 1 : 2);
      default: // Purple: deep rich stippled dark tone
        return bayer(x, y) < (0.64 + rNorm * 0.14) ? 1 : 2;
    }
  }

  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  function rot(ang, r, off) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return [CX + c * r - s * off, CY + s * r + c * off];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const baseAng = f * Math.PI * 2 / 36;
    buf.set(stickLayer);

    // Subtle curved wind swoosh arcs around rim
    for (let k = 0; k < 2; k++) {
      const a0 = baseAng * 0.5 + k * Math.PI + 0.35;
      const rad = 55 + (k ? 1 : 0);
      for (let i = 0; i <= 14; i++) {
        const a = a0 + i * 0.055;
        dot(CX + Math.cos(a) * rad, CY + Math.sin(a) * rad, 1);
      }
      if (f % 18 < 9) {
        const a = a0 - 0.15;
        dot(CX + Math.cos(a) * (rad + 2), CY + Math.sin(a) * (rad + 2), 1);
      }
    }

    // Back-layer flat triangles for all 6 blades first (gives authentic folded origami depth)
    for (let i = 0; i < 6; i++) {
      const a = baseAng + i * Math.PI / 3;
      const backTri = [
        rot(a, 5, -2),
        rot(a + 0.02, 46, -12),
        rot(a + 0.62, 48, 0),
        rot(a + 0.90, 26, 4)
      ];
      drawPolyOutlined(backTri, (x, y) => {
        const rn = clamp(Math.hypot(x - CX, y - CY) / 48, 0, 1);
        return bladeTone(i, x, y, rn, true);
      });
    }

    // Front curled glossy petals on top
    for (let i = 0; i < 6; i++) {
      const a = baseAng + i * Math.PI / 3;
      const frontPetal = [
        rot(a, 4, 0),
        rot(a + 0.05, 29, -15),
        rot(a + 0.25, 48, -11),
        rot(a + 0.44, 49, 2),
        rot(a + 0.55, 29, 10),
        rot(a + 0.52, 8, 5)
      ];
      drawPolyOutlined(frontPetal, (x, y) => {
        const rn = clamp(Math.hypot(x - CX, y - CY) / 48, 0, 1);
        // Crisp bright white folded highlight crease along leading edge
        const lx = x - CX, ly = y - CY;
        const edge = -lx * Math.sin(a) + ly * Math.cos(a);
        if (edge < -11.5 && rn < 0.85) return 2;
        return bladeTone(i, x, y, rn, false);
      });
    }

    // Center brass pin / hub cap
    for (let y = CY - 12; y <= CY + 12; y++) {
      for (let x = CX - 12; x <= CX + 12; x++) {
        const d = Math.hypot(x - CX, y - CY);
        if (d <= 9.6) {
          if (d > 7.4) buf[y * N + x] = 1;
          else if (d > 5.4) buf[y * N + x] = (x < CX + 2 && y < CY + 2) ? 2 : 1;
          else {
            const hl = Math.hypot(x - (CX - 2.3), y - (CY - 2.3)) < 2.2;
            const sh = (x - CX) * 0.6 + (y - CY) * 0.7 > 2.2;
            buf[y * N + x] = hl ? 2 : sh ? 1 : (bayer(x, y) < 0.35 ? 1 : 2);
          }
        }
      }
    }

    for (let i = 0; i < N * N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_pinwheel_rainbow_mono;
},
function(){
const med_penlight_doc_mono = (() => {
  // 診察ペンライト 1bit 12fps 48コマ
  const N = 156;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bodyLayer = new Uint8Array(N * N);
  const buf = new Uint8Array(N * N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  // Diagonal axis pointing from bottom-left tail to upper-right head
  const OX = 21, OY = 132;
  const ANG = -0.82; // ~-47 deg
  const UX = Math.cos(ANG), UY = Math.sin(ANG);
  const NX = -UY, NY = UX; // perpendicular pointing up-left (negative = sunlit top-left!)

  function toLocal(x, y) {
    const dx = x - OX, dy = y - OY;
    return [dx * UX + dy * UY, dx * NX + dy * NY]; // [u along barrel, v perpendicular]
  }

  // Bake static slim silver medical penlight barrel + pocket clip + lens bezel
  for (let y = 12; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const [u, v] = toLocal(x, y);
      const idx = y * N + x;

      // Tail push button (u: -3..4)
      if (u >= -3.5 && u <= 4.5 && Math.abs(v) <= 5.4) {
        if (Math.abs(v) > 3.6 || u < -1.8) bodyLayer[idx] = 1;
        else bodyLayer[idx] = v < -0.5 ? 2 : (bayer(x, y) < 0.45 ? 1 : 2);
        continue;
      }

      // Main barrel (u: 4..68) + slight collar flare head (u: 64..74)
      if (u >= 4 && u <= 73) {
        const hw = u < 10 ? 7.8 : u < 62 ? 8.2 : u < 67 ? 9.8 : 10.6;
        const distRim = hw - Math.abs(v);
        if (distRim >= 0) {
          if (distRim < 2.0 || Math.abs(u - 10) < 1.1 || Math.abs(u - 62) < 1.1 || u > 71.1) {
            bodyLayer[idx] = 1; // bold ink contour & seam rings
          } else if (u < 10) {
            // Knurled tail cap grip
            bodyLayer[idx] = ((Math.round(u) + Math.round(v)) % 3 === 0) ? 1 : (v < 0 ? 2 : (bayer(x, y) < 0.5 ? 1 : 2));
          } else if (u >= 62) {
            // Polished collar bezel head
            const vn = v / hw;
            if (vn < -0.25 && vn > -0.68) bodyLayer[idx] = 2;
            else if (vn < 0.25) bodyLayer[idx] = bayer(x, y) < 0.2 ? 1 : 2;
            else bodyLayer[idx] = bayer(x, y) < 0.65 ? 1 : 2;
          } else {
            // Brushed metallic barrel cylinder shading
            const vn = v / hw; // -1 sunlit top-left, +1 shadow bottom-right
            if (vn < -0.35 && vn > -0.72) {
              bodyLayer[idx] = 2; // razor-sharp metallic specular streak
            } else if (vn < -0.1) {
              bodyLayer[idx] = bayer(x, y) < 0.16 ? 1 : 2;
            } else if (vn < 0.35) {
              // Subtle diagonal metal sheen banding
              const sheen = ((x - y) % 9) === 0;
              bodyLayer[idx] = (sheen || bayer(x, y) < 0.42) ? 1 : 2;
            } else {
              bodyLayer[idx] = bayer(x, y) < 0.78 ? 1 : 2;
            }
          }
          continue;
        }
      }

      // Pocket clip running along upper-left side (u: 14..51, v: -13.5..-8.2)
      if (u >= 13 && u <= 51 && v >= -13.6 && v <= -8.0) {
        const isHook = u <= 19;
        const barTop = isHook ? -13.4 : -13.0;
        const barBot = isHook ? -8.2 : -9.8;
        if (v >= barTop && v <= barBot) {
          if (v < barTop + 1.5 || v > barBot - 1.5 || u < 14.8 || u > 49.5) {
            bodyLayer[idx] = 1;
          } else {
            bodyLayer[idx] = v < -11.3 ? 2 : (bayer(x, y) < 0.45 ? 1 : 2);
          }
        }
      }
      // Small bridge attaching clip at rear
      if (u >= 44 && u <= 50 && v >= -11 && v <= -7.8) {
        bodyLayer[idx] = (u < 45.5 || u > 48.5) ? 1 : 2;
      }

      // Glowing bulb dome tip right at u=73..76
      const dBulb = Math.hypot((u - 72.5) / 4.2, v / 7.5);
      if (dBulb <= 1.0 && u >= 72) {
        bodyLayer[idx] = dBulb > 0.76 ? 1 : 2;
      }
    }
  }

  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 2); dot(cx, cy + i, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const wave = 0.5 + 0.5 * Math.sin(f * Math.PI * 2 / 48 - 0.8);
    const beamLen = 58 + 20 * wave; // gently breathing soft light beam
    const spread = 0.44 + 0.08 * wave;

    buf.set(bodyLayer);

    // Draw luminous 1-bit light beam cone extending up-right from lens tip
    for (let y = 10; y < 110; y++) {
      for (let x = 58; x < N - 10; x++) {
        const [u, v] = toLocal(x, y);
        const du = u - 74;
        if (du <= 0 || du > beamLen) continue;
        const maxV = 8.2 + du * spread;
        const vn = Math.abs(v) / maxV;
        const un = du / beamLen;
        if (vn > 1.0) continue;

        // Taper softly in rounded fan arc at far end
        const rEnd = Math.hypot(un, vn * 0.82);
        if (rEnd > 1.06) continue;

        const idx = y * N + x;
        if (bodyLayer[idx]) continue;

        // Crisp subtle ink outline edges near sides so white beam pops cleanly on light UI
        const edgeBand = vn > 0.88 && vn <= 0.99 && un < 0.93;
        if (edgeBand) {
          if (bayer(x, y) < (0.9 - un * 0.35)) buf[idx] = 1;
          continue;
        }

        // Core brightness: solid glowing paper-white near lens, airy shimmer stipple further out
        const rayWave = 0.08 * Math.sin(un * 14 - f * Math.PI * 2 / 12);
        const bright = clamp(1.12 - un * 0.62 - vn * vn * 0.42 + rayWave, 0, 1);

        if (bright > 0.60) {
          buf[idx] = 2; // luminous crisp white beam core
        } else if (bright > 0.20) {
          // Alternating delicate radial ink rays & white mist stipple
          const ray = Math.abs((v / (maxV + 1)) * 7) % 1 < 0.16;
          if (ray && un > 0.18 && bayer(x, y) < 0.56) buf[idx] = 1;
          else if (bayer(x, y) < bright * 1.15) buf[idx] = 2;
        } else if (rEnd < 1.0 && bayer(x, y) < 0.28) {
          // Sparse distant ink sparkle dots outlining feathered end
          buf[idx] = 1;
        }
      }
    }

    // Floating twinkling motes inside the luminous beam
    const motes = [
      [104, 52, 4],
      [120, 34, 16],
      [114, 62, 28],
      [96, 40, 38]
    ];
    for (const [mx, my, lag] of motes) {
      const r = Math.round(4.4 * pulse((f - lag + 48) % 48, 0, 4, 7, 13));
      if (r >= 2) sparkle(mx, my, r);
    }

    for (let i = 0; i < N * N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_penlight_doc_mono;
},
function(){
const med_medicine_bag_mono = (() => {
  // お薬袋 1bit 12fps 48コマ
  const N = 156;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    dot(cx - r - 2, cy, 1); dot(cx + r + 2, cy, 1);
    dot(cx, cy - r - 2, 1); dot(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 2); dot(cx, cy + i, 2);
    }
    if (r >= 4) {
      dot(cx - 1, cy - 1, 2); dot(cx + 1, cy - 1, 2);
      dot(cx - 1, cy + 1, 2); dot(cx + 1, cy + 1, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  // Render entire medicine bag in crisp rotated local frame around bottom center (78, 128)
  function drawScene(ang, gleamX) {
    const px = 78, py = 128;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    for (let y = 10; y < N - 8; y++) {
      for (let x = 16; x < N - 16; x++) {
        // Transform pixel back into upright local space around (78, 78)
        const dx = x - px, dy = y - py;
        const lx = dx * ca + dy * sa + 78;
        const ly = -dx * sa + dy * ca + 128;

        const idx = y * N + x;

        // 1) Front paper bag face (x: 34..108, y: 50..136)
        const inFront = lx >= 34 && lx <= 108 && ly >= 50 && ly <= 136;
        // 2) Right folded gusset side panel (x: 108..122, tapering slightly)
        const gusTop = 44 + (lx - 108) * 0.4;
        const gusBot = 136 - (lx - 108) * 0.52;
        const inSide = lx > 108 && lx <= 122 && ly >= gusTop && ly <= gusBot;
        // 3) Back inside lip flap visible behind opening (x: 38..112, y: 40..50)
        const inBackRim = lx >= 38 && lx <= 112 && ly >= 40 && ly < 50;

        // 4) Blister pack peeking out from top-left opening (tilted slightly left!)
        const bx = (lx - 66) * Math.cos(0.18) - (ly - 38) * Math.sin(0.18);
        const by = (lx - 66) * Math.sin(0.18) + (ly - 38) * Math.cos(0.18);
        const inBlister = Math.abs(bx) <= 21 && by >= -21 && by <= 22;

        if (inFront) {
          // Crisp outer ink outline
          if (lx < 36.8 || lx > 105.4 || ly < 52.6 || ly > 133.4) {
            buf[idx] = 1;
            continue;
          }
          // Upper inner fold crease shadow band
          if (ly >= 56 && ly <= 57.6 && lx > 40 && lx < 102) {
            buf[idx] = 1;
            continue;
          }

          // Medical cross emblem (centered at 71, 88) — rich green-feeling stipple/hatch!
          const cx = lx - 71, cy = ly - 88;
          const inCrossBar = (Math.abs(cx) <= 17 && Math.abs(cy) <= 6.2) || (Math.abs(cx) <= 6.2 && Math.abs(cy) <= 17);
          const inCrossOut = (Math.abs(cx) <= 19.3 && Math.abs(cy) <= 8.5) || (Math.abs(cx) <= 8.5 && Math.abs(cy) <= 19.3);

          if (inCrossOut) {
            if (!inCrossBar) {
              buf[idx] = 1; // bold cross outline
            } else {
              // Animated diagonal glossy gleam ribbon sweeping across the cross
              const sweepDist = Math.abs((cx + cy * 0.5) - gleamX);
              if (sweepDist < 4.0) {
                buf[idx] = 2;
              } else {
                // Engraved cross hatching + soft bevel highlight
                const topLeftRim = (cy < -14.8 && Math.abs(cx) < 5) || (cx < -14.8 && Math.abs(cy) < 5);
                if (topLeftRim) buf[idx] = 2;
                else buf[idx] = ((Math.round(lx) + Math.round(ly)) % 3 === 0 || bayer(x, y) < 0.24) ? 2 : 1;
              }
            }
            continue;
          }

          // Clean decorative horizontal rules below cross (no text!)
          if (
            (ly >= 115 && ly <= 116.8 && lx >= 48 && lx <= 94) ||
            (ly >= 122 && ly <= 123.5 && lx >= 54 && lx <= 88)
          ) {
            buf[idx] = 1;
            continue;
          }

          // Crisp clean white pharmacy paper with subtle bottom & right-edge stipple shade
          const shadeR = clamp((lx - 90) / 18, 0, 1) * 0.22;
          const shadeB = clamp((ly - 118) / 18, 0, 1) * 0.24;
          const topLipShadow = ly < 60 ? 0.14 : 0;
          const d = shadeR + shadeB + topLipShadow;
          buf[idx] = bayer(x, y) < d ? 1 : 2;
        } else if (inSide) {
          // Right side gusset panel with folded crease line & diagonal woodcut shade
          if (lx > 119.3 || ly < gusTop + 2.4 || ly > gusBot - 2.4) {
            buf[idx] = 1;
          } else if (Math.abs(lx - 115) < 1.0 && ly > gusTop + 4 && ly < gusBot - 4) {
            buf[idx] = 1; // vertical gusset crease line!
          } else {
            const v = (ly - gusTop) / (gusBot - gusTop);
            const hatch = ((Math.round(lx) - Math.round(ly)) % 3 === 0);
            buf[idx] = (hatch && v < 0.85) || bayer(x, y) < (0.68 - v * 0.35) ? 2 : 1;
          }
        } else if (inBlister) {
          // Metallic foil pill blister sheet peeking from top
          if (Math.abs(bx) > 18.6 || by < -18.6) {
            buf[idx] = 1;
          } else {
            // 2 columns x 2 visible rows of glossy round tablet blisters
            let hitPill = false;
            for (const pcx of [-9.2, 9.2]) {
              for (const pcy of [-9.5, 4.5]) {
                const pd = Math.hypot(bx - pcx, by - pcy);
                if (pd <= 6.4) {
                  hitPill = true;
                  if (pd > 4.6) {
                    buf[idx] = 1; // crisp blister pocket ring
                  } else {
                    const hl = Math.hypot(bx - (pcx - 1.8), by - (pcy - 1.8)) < 2.2;
                    const sh = (bx - pcx) * 0.65 + (by - pcy) * 0.65 > 1.8;
                    buf[idx] = hl ? 2 : sh ? 1 : (bayer(x, y) < 0.25 ? 1 : 2);
                  }
                  break;
                }
              }
              if (hitPill) break;
            }
            if (!hitPill) {
              // Engraved foil cross-hatch backing
              const foil = (Math.round(bx) + Math.round(by)) % 3 === 0;
              buf[idx] = foil || bayer(x, y) < 0.35 ? 1 : 2;
            }
          }
        } else if (inBackRim) {
          // Inside opening dark shadow trough behind blister
          if (ly < 42.4 || lx < 40.4 || lx > 109.6) buf[idx] = 1;
          else buf[idx] = bayer(x, y) < 0.72 ? 1 : 2;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Gentle lively tilt/sway
    const ang = Math.sin(f * Math.PI * 2 / 48) * 0.055;
    const gleamX = -30 + ((f + 8) % 48) * 1.9;

    drawScene(ang, gleamX);

    // Crisp twinkling sparkles around the cross and peeking tablets
    const r1 = Math.round(6.5 * pulse(f, 10, 15, 19, 25));
    if (r1 >= 2) sparkle(90, 74, r1);
    const r2 = Math.round(5.0 * pulse(f, 26, 31, 35, 41));
    if (r2 >= 2) sparkle(50, 34, r2);
    const r3 = Math.round(4.0 * pulse(f, 0, 4, 7, 11));
    if (r3 >= 2) sparkle(52, 99, r3);

    for (let i = 0; i < N * N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_medicine_bag_mono;
},
function(){
const med_pill_organizer_mono = (() => {
  // 曜日ピルケース 1bit 12fps 48コマ
  const N = 156;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function drawPolyOutlined(pts, fillFn, border = 1) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0];
      if (p[1] > y1) y1 = p[1];
    }
    const xa = Math.max(4, Math.floor(x0) - 3);
    const xb = Math.min(N - 5, Math.ceil(x1) + 3);
    const ya = Math.max(4, Math.floor(y0) - 3);
    const yb = Math.min(N - 5, Math.ceil(y1) + 3);
    const w = xb - xa + 5;
    const mask = new Uint8Array(w * (yb - ya + 5));

    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (pointInPoly(x, y, pts)) mask[(y - ya + 2) * w + (x - xa + 2)] = 1;
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const mi = (y - ya + 2) * w + (x - xa + 2);
        if (mask[mi]) {
          buf[y * N + x] = fillFn(x, y);
        } else if (border > 0) {
          let hit = false;
          for (let dy = -border; dy <= border && !hit; dy++) {
            for (let dx = -border; dx <= border; dx++) {
              if (Math.abs(dx) + Math.abs(dy) <= border + 1 && mask[mi + dy * w + dx]) {
                hit = true;
                break;
              }
            }
          }
          if (hit) buf[y * N + x] = 1;
        }
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    dot(cx - r - 2, cy, 1); dot(cx + r + 2, cy, 1);
    dot(cx, cy - r - 2, 1); dot(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 2); dot(cx, cy + i, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  // Draw a capsule rotated slightly
  function drawCapsule(cx, cy, len, rad, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = len * 0.5 + rad + 3;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        const cu = clamp(u, -len * 0.5, len * 0.5);
        const d = Math.hypot(u - cu, v);
        if (d <= rad + 1.8) {
          if (d > rad || Math.abs(u) < 0.9) {
            dot(x, y, 1);
          } else if (u < 0) {
            // Shaded dark-hatched left half (red-tone capsule half!)
            const hl = v < -rad * 0.35 && v > -rad * 0.72 && u > -len * 0.45;
            if (hl) dot(x, y, 2);
            else dot(x, y, ((x + y) % 3 === 0 || bayer(x, y) < 0.22) ? 2 : 1);
          } else {
            // Bright glossy white right half
            const sh = v > rad * 0.38;
            dot(x, y, sh ? (bayer(x, y) < 0.45 ? 1 : 2) : 2);
          }
        }
      }
    }
  }

  function drawRoundPill(cx, cy, r) {
    for (let y = Math.floor(cy - r - 2); y <= Math.ceil(cy + r + 2); y++) {
      for (let x = Math.floor(cx - r - 2); x <= Math.ceil(cx + r + 2); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d <= r + 1.7) {
          if (d > r) dot(x, y, 1);
          else if (Math.abs(dx + dy * 0.45) < 0.7 && d < r - 1.5) dot(x, y, 1); // score line!
          else {
            const hl = Math.hypot(dx + r * 0.32, dy + r * 0.32) < r * 0.35;
            const sh = dx * 0.5 + dy * 0.7 > r * 0.32;
            dot(x, y, hl ? 2 : sh ? (bayer(x, y) < 0.52 ? 1 : 2) : 2);
          }
        }
      }
    }
  }

  // Organizer box geometry (4 compartments x=18..138, 3/4 view)
  const X0 = 18, X1 = 134;
  const W = (X1 - X0) / 4; // 29px each
  const FRONT_TOP = 82, FRONT_BOT = 122;
  const BACK_TOP = 59;
  const DX = 7; // subtle 3/4 depth slant right

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const sway = Math.sin(f * Math.PI * 2 / 48);
    const lidTilt = Math.round(sway * 3.5);
    const gleam = -20 + (f * 3.6);
    buf.fill(0);

    // 1) Open hinged lid behind compartment #1 (second from left: index 1)
    const lx0 = X0 + W + DX, lx1 = X0 + W * 2 + DX;
    const lidTopY = 26 + lidTilt;
    const lidTopXShift = 4 + Math.round(sway * 1.5);
    const openLid = [
      [lx0 + lidTopXShift, lidTopY],
      [lx1 + lidTopXShift, lidTopY],
      [lx1 - 1, BACK_TOP + 2],
      [lx0 + 1, BACK_TOP + 2]
    ];
    drawPolyOutlined(openLid, (x, y) => {
      // Translucent clear plastic lid with diagonal highlight streak
      const relX = x - lx0, relY = y - lidTopY;
      if (relY < 4) return 2;
      if (Math.abs((relX + relY * 0.7) - 18) < 4.2) return 2;
      if (Math.abs((relX + relY * 0.7) - 26) < 2.2) return 2;
      // Inner lip frame rim
      if (relX < 3 || relX > W - 4 || relY > 28) return bayer(x, y) < 0.65 ? 1 : 2;
      return bayer(x, y) < 0.24 ? 1 : 2;
    }, 2);
    // Cute tiny snap tab sticking up from open lid top edge
    const tabPoly = [
      [lx0 + W * 0.5 - 6 + lidTopXShift, lidTopY - 4],
      [lx0 + W * 0.5 + 6 + lidTopXShift, lidTopY - 4],
      [lx0 + W * 0.5 + 6 + lidTopXShift, lidTopY + 1],
      [lx0 + W * 0.5 - 6 + lidTopXShift, lidTopY + 1]
    ];
    drawPolyOutlined(tabPoly, () => 2, 1);

    // 2) Right side 3D wall of the organizer
    const rightWall = [
      [X1, FRONT_TOP],
      [X1 + DX, BACK_TOP],
      [X1 + DX, BACK_TOP + 39],
      [X1, FRONT_BOT]
    ];
    drawPolyOutlined(rightWall, (x, y) => {
      const hatch = ((x + y) % 3) === 0;
      return (hatch && bayer(x, y) < 0.65) ? 2 : 1;
    }, 2);

    // 3) Top deck surface (all 4 compartments)
    const topDeck = [
      [X0 + DX, BACK_TOP],
      [X1 + DX, BACK_TOP],
      [X1, FRONT_TOP],
      [X0, FRONT_TOP]
    ];
    drawPolyOutlined(topDeck, (x, y) => {
      const u = (y - BACK_TOP) / (FRONT_TOP - BACK_TOP);
      const tx = x - (X0 + (1 - u) * DX);
      const col = Math.floor(tx / W);
      const localX = tx - col * W;

      // Divider walls between compartments
      if (col >= 0 && col < 4 && (localX < 2.1 || localX > W - 2.1)) return 1;

      // Compartment 1 is OPEN -> dark hollow interior recess!
      if (col === 1) {
        return bayer(x, y) < 0.78 ? 1 : 2;
      }

      // Closed translucent lids: faint pill silhouettes peeking through!
      const px = localX - W * 0.5, py = u - 0.52;
      let ghostPill = false;
      if (col === 0 && Math.hypot(px + 2, py * 18) < 6.5) ghostPill = true;
      if (col === 2 && Math.hypot(px - 2, py * 18) < 6.0) ghostPill = true;
      if (col === 3 && Math.hypot(px, py * 18 - 1) < 5.5) ghostPill = true;

      // Specular gleam ribbon
      const hl = Math.abs((tx + u * 24) - gleam) < 5.5 || (u < 0.22 && localX > 4 && localX < W - 4);
      if (hl) return 2;
      if (ghostPill) return bayer(x, y) < 0.18 ? 1 : 2;
      return bayer(x, y) < (0.28 + u * 0.16) ? 1 : 2;
    }, 2);

    // 4) Vivid pills popping out of the open compartment #1!
    const ocx = X0 + W * 1.5 + 3;
    drawRoundPill(ocx - 7, BACK_TOP + 12, 7.2);
    drawRoundPill(ocx + 9, BACK_TOP + 11, 6.2);
    drawCapsule(ocx + 1, BACK_TOP + 4, 10, 5.2, -0.42);

    // 5) Front vertical translucent wall of the organizer
    const frontWall = [
      [X0, FRONT_TOP],
      [X1, FRONT_TOP],
      [X1, FRONT_BOT],
      [X0, FRONT_BOT]
    ];
    drawPolyOutlined(frontWall, (x, y) => {
      const tx = x - X0;
      const col = clamp(Math.floor(tx / W), 0, 3);
      const localX = tx - col * W;
      const v = (y - FRONT_TOP) / (FRONT_BOT - FRONT_TOP);

      // Thick outer rim & divider seams
      if (v < 0.08) return 2; // crisp top bevel rim highlight
      if (v > 0.88) return 1; // sturdy bottom edge
      if (col > 0 && localX < 1.8) return 1;
      if (col < 3 && localX > W - 1.8) return 1;

      // Decorative front round latch / blank dot (no letters!)
      const dDot = Math.hypot(localX - W * 0.5, y - (FRONT_TOP + 19));
      if (dDot <= 5.2) {
        if (dDot > 3.6) return 1;
        return col === 1 ? 1 : (bayer(x, y) < 0.2 ? 1 : 2);
      }

      // Faint colored-tone bottom shadow band representing stored pills visible through plastic
      const pillShadow = v > 0.62 && localX > 5 && localX < W - 5;
      if (pillShadow) {
        const dens = col === 0 ? 0.62 : col === 1 ? 0.72 : col === 2 ? 0.50 : 0.66;
        return bayer(x, y) < dens ? 1 : 2;
      }

      // Diagonal gleaming plastic highlight across front panel
      const gDist = Math.abs((tx + (y - FRONT_TOP) * 0.9) - gleam);
      if (gDist < 6.0) return 2;

      return bayer(x, y) < (0.38 + v * 0.28) ? 1 : 2;
    }, 2);

    // Sparkles glinting on the exposed pills & lid!
    const r1 = Math.round(6.0 * pulse(f, 4, 9, 13, 19));
    if (r1 >= 2) sparkle(ocx - 10, BACK_TOP + 2, r1);
    const r2 = Math.round(4.8 * pulse(f, 22, 27, 30, 36));
    if (r2 >= 2) sparkle(ocx + 12, BACK_TOP + 2, r2);
    const r3 = Math.round(4.5 * pulse(f, 34, 38, 41, 46));
    if (r3 >= 2) sparkle(lx1 + 2, lidTopY + 8, r3);

    for (let i = 0; i < N * N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_pill_organizer_mono;
},
function(){
const med_cooling_patch_mono = (() => {
  // 冷えピタシート 1bit 12fps 48コマ
  const N = 156;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function rbox(x, y, hw, hh, r) {
    const dx = Math.abs(x) - (hw - r), dy = Math.abs(y) - (hh - r);
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  // Crisp 6-pointed snowflake with thin dark halo so it shines vividly over gel tone
  function snowflake(cx, cy, r, rot) {
    for (let pass = 0; pass < 2; pass++) {
      const col = pass === 0 ? 1 : 2;
      const thick = pass === 0 ? 1.7 : 0.7;
      for (let i = 0; i < 6; i++) {
        const a = rot + i * Math.PI / 3;
        const ux = Math.cos(a), uy = Math.sin(a);
        for (let s = 0; s <= r; s += 0.5) {
          const px = cx + ux * s, py = cy + uy * s;
          for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              if (dx * dx + dy * dy <= thick * thick) dot(px + dx, py + dy, col);
            }
          }
        }
        // Small side barb ticks at 62% radius
        if (r >= 6) {
          const bx = cx + ux * r * 0.62, by = cy + uy * r * 0.62;
          for (const side of [-0.65, 0.65]) {
            const ba = a + side;
            const bvx = Math.cos(ba), bvy = Math.sin(ba);
            for (let s = 0; s <= r * 0.34; s += 0.5) {
              const px = bx + bvx * s, py = by + bvy * s;
              if (pass === 0) {
                dot(px - 1, py, 1); dot(px + 1, py, 1); dot(px, py - 1, 1); dot(px, py + 1, 1);
              }
              dot(px, py, col);
            }
          }
        }
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 2); dot(cx, cy + i, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const CX = 76, CY = 80;
  const ANG = -0.32; // gentle cool diagonal tilt
  const CA = Math.cos(ANG), SA = Math.sin(ANG);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    buf.fill(0);

    // 1) Gel pad + thick squishy bevel edge
    for (let y = 16; y < N - 16; y++) {
      for (let x = 14; x < N - 14; x++) {
        const dx = x - CX, dy = y - CY;
        const u = dx * CA + dy * SA;
        const v0 = -dx * SA + dy * CA;
        // Gentle cool rippling wave across the flexible gel sheet!
        const ripple = Math.sin(u * 0.085 - ph) * 2.8;
        const v = v0 - ripple;

        const dBase = rbox(u, v - 7.0, 56, 33, 14);
        const dTop = rbox(u, v, 56, 33, 14);

        const peelLift = Math.sin(ph) * 2.2;
        const peelCurve = 14 + (v + 28) * 0.14 - peelLift * 0.4;
        const inLiner = u >= peelCurve && u <= 57 + peelLift * 0.5 && Math.abs(v) <= 34.5;

        const idx = y * N + x;

        if (dBase <= 0 && dTop > 0) {
          // Squishy bottom gel edge showing thickness!
          if (dBase > -2.3) buf[idx] = 1;
          else buf[idx] = ((x + y) % 3 === 0) ? 2 : 1;
          continue;
        }

        if (dTop <= 0) {
          if (dTop > -2.4) {
            buf[idx] = 1;
            continue;
          }
          // Soft shadow right under the peeling film crease!
          if (u > peelCurve - 8 && u < peelCurve && !inLiner) {
            buf[idx] = bayer(x, y) < 0.72 ? 1 : 2;
            continue;
          }

          if (inLiner) {
            // Crisp curved paper-white protective backing liner
            const rimL = u < peelCurve + 2.2;
            const rimO = dTop > -2.6 || Math.abs(u - (57 + peelLift * 0.5)) < 2.2;
            if (rimL || rimO) {
              buf[idx] = 1;
            } else {
              // Subtle curved roll shading along peeled fold
              const fu = clamp((u - peelCurve) / 38, 0, 1);
              const rollSh = fu < 0.22 ? 0.34 - fu : fu > 0.78 ? (fu - 0.78) * 0.65 : 0.04;
              buf[idx] = bayer(x, y) < rollSh ? 1 : 2;
            }
          } else {
            // Cool icy blue-feeling gel sheet surface (smooth Bayer gradation + glossy sheen!)
            const vn = clamp((v + 31) / 62, 0, 1);
            const un = clamp((u + 52) / 68, 0, 1);
            // Diagonal glossy streak across upper-left gel corner
            const gloss = (v < -13 && v > -25 && u > -40 && u < 4) || (Math.abs((u + v * 1.1) + 28) < 4.5 && v < 8);
            if (gloss) {
              buf[idx] = 2;
            } else if (dTop > -4.5 && v < 0) {
              buf[idx] = 2;
            } else {
              const dens = 0.16 + vn * 0.34 + un * 0.14;
              buf[idx] = bayer(x, y) < dens ? 1 : 2;
            }
          }
        }
      }
    }

    // Crisp outer fold curl tab along the right peeling edge!
    const curlLift = Math.sin(ph) * 2.2;
    const tx = CX + 34 * CA - (-20) * SA;
    const ty = CY + 34 * SA + (-20) * CA;
    void tx; void ty; void curlLift;

    // 2) Crisp 6-pointed ice crystal snowflakes across the gel face
    const rMain = Math.sin(ph * 0.5) * 0.18;
    const wShift = Math.sin(-22 * 0.085 - ph) * 2.8;
    const sf1x = CX + (-26) * CA - (-6 + wShift) * SA;
    const sf1y = CY + (-26) * SA + (-6 + wShift) * CA;
    snowflake(sf1x, sf1y, 10.5, ph * 0.25);

    const wShift2 = Math.sin(-2 * 0.085 - ph) * 2.8;
    const sf2x = CX + (-4) * CA - (9 + wShift2) * SA;
    const sf2y = CY + (-4) * SA + (9 + wShift2) * CA;
    snowflake(sf2x, sf2y, 7.2, -ph * 0.25 + 0.3);
    void rMain;

    // 3) Floating chilly sparkles rising gently off the cool patch
    const floatY = -Math.round((f % 24) * 0.45);
    const r1 = Math.round(5.4 * pulse(f, 2, 7, 11, 17));
    if (r1 >= 2) sparkle(34, 42 + floatY, r1);
    const r2 = Math.round(4.6 * pulse(f, 18, 23, 27, 33));
    if (r2 >= 2) sparkle(82, 28 + Math.round(Math.sin(ph) * 3), r2);
    const r3 = Math.round(4.2 * pulse(f, 32, 36, 40, 46));
    if (r3 >= 2) sparkle(120, 108 - Math.round(Math.sin(ph) * 2), r3);

    for (let i = 0; i < N * N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_cooling_patch_mono;
},
function(){
const med_medical_mask_mono = (() => {
  // 白いマスク 1bit 12fps 48コマ
  const N = 156;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  // Smooth thick ear loop elastic strap (white core + crisp black rim)
  function drawLoop(side, puff) {
    const pts = [];
    const steps = 36;
    const xAnchor = 78 + side * (36 + puff * 1.1);
    const xOuter = 78 + side * (53 + puff * 0.9);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = -Math.PI * 0.48 + t * Math.PI * 0.96;
      const x = xAnchor + Math.cos(a) * (xOuter - xAnchor) + side * Math.sin(t * Math.PI) * 2.2;
      const y = 78 + Math.sin(a) * (24 + puff * 0.7);
      pts.push([x, y]);
    }
    // Outer ink pass
    for (const [px, py] of pts) {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx + dy * dy <= 16) dot(px + dx, py + dy, 1);
        }
      }
    }
    // Inner paper white core pass
    for (const [px, py] of pts) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.5) dot(px + dx, py + dy, 2);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const breath = 0.5 + 0.5 * Math.sin(ph); // 0=relaxed, 1=inhaled puff
    const puff = breath * 3.8;
    buf.fill(0);

    // 1) Draw soft curved ear loops behind mask anchors
    drawLoop(-1, puff);
    drawLoop(1, puff);

    // 2) Draw pleated surgical mask body with breathing curvature
    const hw = 40 + puff * 0.75;
    const hh = 34 + puff * 0.8;

    for (let y = 30; y <= 126; y++) {
      for (let x = 22; x <= 134; x++) {
        const dx = x - 78;
        const dy = y - 78;
        // Soft curved horizontal contour: bows gently upward/downward as mask puffs
        const xn = dx / hw;
        if (Math.abs(xn) > 1.03) continue;

        const arch = (1 - xn * xn) * (4.5 + puff * 0.75);
        const topY = -hh - arch * 0.65;
        const botY = hh + arch * 0.95;
        // Gently pinch inward near lower jaw sides
        const pinch = Math.max(0, (dy / hh) - 0.1) * 5.0;
        const effHW = hw - pinch;
        if (Math.abs(dx) > effHW) continue;
        if (dy < topY || dy > botY) continue;

        const distL = effHW - Math.abs(dx);
        const distT = dy - topY;
        const distB = botY - dy;
        const dMin = Math.min(distL, distT, distB);

        const idx = y * N + x;

        // Corner rounding
        if (distL < 8 && (distT < 8 || distB < 8)) {
          const cd = Math.hypot(8 - distL, 8 - Math.min(distT, distB));
          if (cd > 8.2) continue;
          if (cd > 5.7) { buf[idx] = 1; continue; }
        }

        // Bold crisp outer ink silhouette
        if (dMin < 2.6) {
          buf[idx] = 1;
          continue;
        }

        // Crimped vertical border weld seams on left & right sides
        if (distL < 8.5) {
          const crimp = ((Math.round(dy) % 5) === 0);
          const seamLine = Math.abs(distL - 8.0) < 0.85;
          buf[idx] = (seamLine || (crimp && bayer(x, y) < 0.65)) ? 1 : (bayer(x, y) < 0.18 ? 1 : 2);
          continue;
        }

        // Subtle embossed nose bridge wire channel along top edge
        if (distT > 4.5 && distT < 8.5 && Math.abs(dx) < 20) {
          const dashed = (Math.floor(dx + 40) % 5) < 3;
          if (Math.abs(distT - 4.8) < 0.8 && dashed) { buf[idx] = 1; continue; }
          if (Math.abs(distT - 8.2) < 0.8) { buf[idx] = 1; continue; }
        }

        // Three lush sculpted horizontal pleats!
        const yn = (dy - topY) / (botY - topY); // 0..1 across height
        // Pleat crease lines sit at 0.30, 0.56, 0.80 curving slightly down in center
        const pCurve = (1 - xn * xn) * (2.5 + puff * 0.45);
        const pleatPos = [0.29, 0.54, 0.78];
        let isInkCrease = false;
        let pleatShade = 0;

        for (const p of pleatPos) {
          const py = topY + p * (botY - topY) + pCurve - 1.5;
          const dist = dy - py;
          if (Math.abs(dist) < 1.15) {
            isInkCrease = true;
            break;
          }
          // Soft tucked Bayer shadow *just above* each pleat fold, bright ridge below!
          if (dist < 0 && dist > -9.5 - breath * 2.5) {
            const k = 1 - Math.abs(dist) / (9.5 + breath * 2.5);
            pleatShade = Math.max(pleatShade, k * (0.42 + breath * 0.14));
          }
        }

        if (isInkCrease) {
          buf[idx] = 1;
          continue;
        }

        // Soft global curvature shading (round 3D puff on cheeks & chin)
        const cheekShade = Math.abs(xn) * Math.abs(xn) * 0.24 + clamp((yn - 0.75) / 0.25, 0, 1) * 0.26;
        // Delicate non-woven fabric micro-dot texture along lower/side zones
        const micro = (((x & 3) === 1 && (y & 3) === 1) && (Math.abs(xn) > 0.55 || yn > 0.72)) ? 0.12 : 0;
        const dens = clamp(pleatShade + cheekShade * 0.7 + micro, 0, 0.65);

        buf[idx] = bayer(x, y) < dens ? 1 : 2;
      }
    }

    // Subtle crisp breath breeze indicator puffs floating gently near upper sides on inhale peak
    if (breath > 0.65) {
      const len = Math.round((breath - 0.65) * 14);
      for (const side of [-1, 1]) {
        for (let k = 0; k < len; k++) {
          dot(78 + side * (22 + k * 0.8), 32 - k * 0.9, 1);
        }
      }
    }

    for (let i = 0; i < N * N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_medical_mask_mono;
},
function(){
const body_smiling_eye_mono = (() => {
  // 微笑む瞳 1bit 12fps 48コマ
  const N = 156;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  function thickLine(x0, y0, x1, y1, r0, r1, c = 1) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t;
      const r = r0 + (r1 - r0) * t;
      const n = Math.ceil(r + 0.5);
      for (let dy = -n; dy <= n; dy++) {
        for (let dx = -n; dx <= n; dx++) {
          if (dx * dx + dy * dy <= r * r) dot(px + dx, py + dy, c);
        }
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 2); dot(cx, cy + i, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const CX = 76, CY = 82;
  const HW = 52; // almond width half-span

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    // Blink profile: open wide, graceful quick close around f=20..26, reopen & smile!
    let open = 1.0;
    if (f >= 18 && f <= 28) {
      const u = (f - 18) / 10;
      open = Math.abs(Math.cos(u * Math.PI));
      open = clamp(open * 1.15 - 0.15, 0.0, 1.0);
    }
    const irisShiftY = Math.round(Math.sin(f * Math.PI * 2 / 48) * 1.2);
    buf.fill(0);

    // Subtle arched friendly eyebrow above the eye
    for (let i = -40; i <= 42; i++) {
      const u = i / 42;
      const by = CY - 46 + u * u * 16 - u * 4 - (1 - open) * 2.5;
      const r = (1 - Math.abs(u) * 0.72) * 3.1;
      thickLine(CX + i, by, CX + i + 0.5, by, r, r, 1);
    }

    // Crisp inner shadow crease above upper lid
    for (let i = -38; i <= 40; i++) {
      const u = i / 44;
      const cy = CY - 29 * open - 7 * (1 - open) + u * u * 22 + (u * u * u) * 3;
      if (Math.abs(u) < 0.88 && open > 0.25) {
        dot(CX + i, cy - 5, 1);
        if (Math.abs(u) < 0.55) dot(CX + i, cy - 4.2, 1);
      }
    }

    // Eye opening interior (sclera + iris + pupil + specular catchlights)
    for (let y = 38; y < 126; y++) {
      for (let x = 18; x < 138; x++) {
        const dx = x - CX;
        if (Math.abs(dx) > HW) continue;
        const u = dx / HW; // -1..1
        // Friendly gently upturned smiling almond eye shape
        const topEdge = CY - (1 - u * u) * (35 * open - 3 * (1 - open)) + (1 - u * u) * 4;
        const botEdge = CY + (1 - u * u) * (24 * open + 5 * (1 - open)) - u * u * 2;
        if (botEdge <= topEdge + 1) continue;

        if (y >= topEdge && y <= botEdge) {
          const idx = y * N + x;
          // 1) Inner tear duct corner on left (delicate stipple!)
          if (dx < -HW + 12) {
            const corner = (dx + HW) / 12;
            buf[idx] = corner < 0.25 ? 1 : (bayer(x, y) < 0.42 ? 1 : 2);
            continue;
          }

          // 2) Detailed engraved iris & pupil centered at (CX+1, CY+1+irisShiftY)
          const ix = x - (CX + 1);
          const iy = y - (CY + 1 + irisShiftY);
          const ir = Math.hypot(ix, iy);
          const IRIS_R = 23.5;

          if (ir <= IRIS_R) {
            // Two bright pure-white specular catchlights!
            const hl1 = Math.hypot((ix + 8.5) / 6.8, (iy + 8.0) / 7.8) < 1.0;
            const hl2 = Math.hypot(ix - 9.5, iy - 7.5) < 3.4;
            if (hl1 || hl2) {
              buf[idx] = 2;
              continue;
            }
            // Limbal dark outer iris ring
            if (ir > IRIS_R - 3.2) {
              buf[idx] = 1;
              continue;
            }
            // Deep glossy central pupil
            if (ir <= 9.8) {
              buf[idx] = 1;
              continue;
            }
            // Upper lid shadow casting across top of iris
            const ang = Math.atan2(iy, ix);
            const radialSpoke = Math.abs(Math.sin(ang * 14)) > 0.72;
            const upperLidShadow = iy < -6;
            const lowerGlow = iy > 6 && ir < IRIS_R - 3.8;

            if (upperLidShadow) {
              buf[idx] = (radialSpoke && bayer(x, y) > 0.45) ? 2 : 1;
            } else if (lowerGlow) {
              // Sparkling bright crescent reflection inside lower iris!
              const glow = clamp((iy - 5) / 15, 0, 1);
              buf[idx] = (!radialSpoke && bayer(x, y) < 0.3 + glow * 0.55) ? 2 : (bayer(x, y) < glow * 0.75 ? 2 : 1);
            } else {
              // Mid-iris radial starburst engraving
              buf[idx] = (radialSpoke || bayer(x, y) < 0.42) ? 1 : 2;
            }
            continue;
          }

          // 3) Clean sclera (white of eye) with delicate curved upper lid shadow band
          const dFromTop = y - topEdge;
          if (dFromTop < 5.5) {
            const dens = 0.55 * (1 - dFromTop / 5.5);
            buf[idx] = bayer(x, y) < dens ? 1 : 2;
          } else if (Math.abs(u) > 0.72 && dFromTop < 12) {
            buf[idx] = bayer(x, y) < 0.16 ? 1 : 2;
          } else {
            buf[idx] = 2;
          }
        }
      }
    }

    // Thick expressive upper eyelid ink contour
    for (let i = -HW - 1; i <= HW + 1; i++) {
      const u = clamp(i / HW, -1, 1);
      const topY = CY - (1 - u * u) * (35 * open - 3 * (1 - open)) + (1 - u * u) * 4;
      const w = open > 0.2 ? (3.2 + (1 - Math.abs(u)) * 1.4) : 3.6;
      thickLine(CX + i, topY - 1, CX + i + 0.6, topY - 1, w, w, 1);
    }

    // Crisp lower eyelid curve
    for (let i = -HW; i <= HW; i++) {
      const u = clamp(i / HW, -1, 1);
      const botY = CY + (1 - u * u) * (24 * open + 5 * (1 - open)) - u * u * 2;
      const w = 1.6 + (1 - Math.abs(u)) * 0.8;
      thickLine(CX + i, botY + 0.5, CX + i + 0.6, botY + 0.5, w, w, 1);
    }

    // Dramatic sweeping eyelashes flaring cleanly off the upper-right lid!
    const lashBaseY = (u) => CY - (1 - u * u) * (35 * open - 3 * (1 - open)) + (1 - u * u) * 4;
    const lashes = [
      [0.62, 13, -0.82],
      [0.80, 18, -0.58],
      [0.95, 16, -0.28]
    ];
    for (const [u, len, ang] of lashes) {
      const bx = CX + u * HW;
      const by = lashBaseY(u) - 1;
      const a = open < 0.25 ? ang + 0.55 : ang;
      thickLine(bx, by, bx + Math.cos(a) * len, by + Math.sin(a) * len, 2.8, 0.7, 1);
    }

    // Sparkle glint popping over catchlight after the blink!
    const sp1 = Math.round(6.2 * pulse(f, 30, 35, 39, 45));
    if (sp1 >= 2) sparkle(CX - 8, CY - 8, sp1);
    const sp2 = Math.round(4.4 * pulse(f, 4, 8, 11, 16));
    if (sp2 >= 2) sparkle(CX + 38, CY - 26, sp2);

    for (let i = 0; i < N * N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_smiling_eye_mono;
},
function(){
const body_red_heart_organ_mono = (() => {
  // 鼓動するハート 1bit 12fps 48コマ
  const N = 156;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function heartField(x, y, scale) {
    const px = (x - 78) / (50 * scale);
    const py = -(y - 74) / (50 * scale) + 0.08;
    const ax = Math.abs(px);
    return ax * ax + (py - Math.pow(ax, 0.72) * 0.68) * (py - Math.pow(ax, 0.72) * 0.68) - 0.66;
  }

  // Pre-bake base heart distance & normalized coords once for blazing speed!
  const dMap = new Float32Array(N * N);
  const uMap = new Float32Array(N * N);
  const vMap = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const i = y * N + x;
      const d = heartField(x, y, 1.0);
      if (d <= 0.1) {
        const gx = (heartField(x + 1, y, 1.0) - heartField(x - 1, y, 1.0)) * 0.5;
        const gy = (heartField(x, y + 1, 1.0) - heartField(x, y - 1, 1.0)) * 0.5;
        dMap[i] = -d / (Math.hypot(gx, gy) || 0.001);
        uMap[i] = (x - 78) / 50;
        vMap[i] = (y - 74) / 50;
      } else {
        dMap[i] = -99;
      }
    }
  }

  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  function pulseBeat(t, center, width) {
    const d = Math.abs(t - center);
    if (d >= width) return 0;
    const u = 1 - d / width;
    return u * u * (3 - 2 * u);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const beat1 = pulseBeat(f, 8, 6.5);
    const beat2 = pulseBeat(f, 20, 5.5) * 0.62;
    const beat = Math.max(beat1, beat2);
    const scale = 0.94 + beat * 0.095;
    const invS = 1 / scale;
    buf.fill(0);

    for (let y = 12; y < N - 12; y++) {
      const sy = Math.round(74 + (y - 74) * invS);
      if (sy < 2 || sy >= N - 2) continue;
      for (let x = 12; x < N - 12; x++) {
        const sx = Math.round(78 + (x - 78) * invS);
        if (sx < 2 || sx >= N - 2) continue;
        const si = sy * N + sx;
        const pxDist = dMap[si] * scale;
        if (pxDist < 0) continue;

        const idx = y * N + x;
        const rimW = (x > 78 && y > 74) ? 3.4 : 2.9;
        if (pxDist < rimW) {
          buf[idx] = 1;
          continue;
        }
        // Subtle reflected bright rim inside bottom-right ink contour
        if (pxDist < rimW + 2.3 && x > 82 && y > 88) {
          buf[idx] = bayer(x, y) < 0.72 ? 2 : 1;
          continue;
        }

        const u = uMap[si], v = vMap[si];

        // Crisp glossy highlight pills on plump upper-left & upper-right lobes
        const hlBig = Math.hypot((u + 0.42) * 0.92 + (v + 0.34) * 0.65, (v + 0.34) * 1.15 - (u + 0.42) * 0.52) < 0.21;
        const hlDot = Math.hypot(u + 0.19, v + 0.45) < 0.08;
        const hlRight = Math.hypot((u - 0.34) * 1.2 + (v + 0.38) * 0.6, (v + 0.38) * 1.4 - (u - 0.34) * 0.4) < 0.11;
        if (hlBig || hlDot || hlRight) {
          buf[idx] = 2;
          continue;
        }

        // Rich ruby-red-feeling 1-bit spherical engraving (strong tonal body!)
        const light = clamp(0.58 - u * 0.48 - v * 0.50 + (1 - Math.hypot(u + 0.18, v + 0.2)) * 0.22, 0, 1);

        if (light > 0.72) {
          buf[idx] = bayer(x, y) < 0.22 ? 1 : 2;
        } else if (light > 0.44) {
          // Balanced stipple mid-tone across main heart lobes
          const dens = 0.34 + (0.72 - light) * 1.18;
          buf[idx] = bayer(x, y) < dens ? 1 : 2;
        } else if (light > 0.22) {
          // Diagonal woodcut engraving lines sweeping across the curved heart contour
          const hatch = ((x + y) % 3) === 0;
          buf[idx] = (hatch && bayer(x, y) < 0.85) ? 2 : (bayer(x, y) < 0.24 ? 2 : 1);
        } else {
          // Deep cross-hatch shadow sweeping along bottom-right
          const cross = ((x + y) % 4 === 0) && ((x - y + 400) % 4 === 0);
          buf[idx] = cross || bayer(x, y) < 0.14 ? 2 : 1;
        }
      }
    }

    // Crisp heartbeat pulse arcs flanking the heart on beat peaks!
    if (beat > 0.35) {
      const gap = Math.round(6 + beat * 5);
      for (const side of [-1, 1]) {
        for (let k = -9; k <= 9; k++) {
          const a = k * 0.055;
          const rx = 78 + side * (50 * scale + gap + Math.cos(a) * 3);
          const ry = 56 + Math.sin(a) * 16;
          dot(rx, ry, 1);
          if (beat > 0.68 && Math.abs(k) < 6) dot(rx + side * 4, ry - 1, 1);
        }
      }
    }

    for (let i = 0; i < N * N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_red_heart_organ_mono;
}
]);
