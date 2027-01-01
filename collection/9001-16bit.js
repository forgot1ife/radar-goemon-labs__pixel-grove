window.pixelBatch("9001-16bit",[
function(){
const cloth_white_tshirt_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mark = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: rgb("#251728"),
    W0: rgb("#8998b5"),
    W1: rgb("#adb9cf"),
    W2: rgb("#cfd8e6"),
    W3: rgb("#e6ecf5"),
    W4: rgb("#f5f8fc"),
    W5: rgb("#fffefd"),
    IN0: rgb("#424d66"),
    IN1: rgb("#5c6b87"),
    IN2: rgb("#7c8ba8"),
    BL0: rgb("#1d3f85"),
    BL1: rgb("#2c62bd"),
    BL2: rgb("#5295ed"),
    BL3: rgb("#9bd0ff"),
    G0: rgb("#c2d4ea"),
    G1: rgb("#edf5ff"),
    S0: rgb("#7890b5"),
    S1: rgb("#b8cde6"),
  };

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  function polyFill(pts, fn) {
    let minY = N, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const y0 = Math.max(3, Math.floor(minY));
    const y1 = Math.min(N - 4, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.round(xs[i]));
        const xb = Math.min(N - 4, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) {
          const c = fn(x, y);
          if (c) buf[y * N + x] = c;
        }
      }
    }
  }

  function outlineAll(col) {
    mark.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) {
          mark[i] = 1;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (mark[i]) buf[i] = col;
    }
  }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) {
    return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  }
  const RAMP = [C.W0, C.W1, C.W2, C.W3, C.W4, C.W5];
  function pick(v, x, y) {
    const idx = Math.floor(v * RAMP.length + dither(x, y) * 0.45);
    return RAMP[Math.max(0, Math.min(RAMP.length - 1, idx))];
  }

  function drawBadge(bx, by) {
    const rows = [
      "..BB..",
      ".B32B.",
      "B3112B",
      "B2131B",
      ".B10B.",
      "..BB..",
    ];
    const map = { B: C.BL0, "0": C.BL0, "1": C.BL1, "2": C.BL2, "3": C.BL3 };
    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < rows[r].length; c++) {
        const ch = rows[r][c];
        if (ch !== ".") px(bx + c, by + r, map[ch]);
      }
    }
    px(bx + 2, by + 2, C.W5);
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    const sway = Math.sin(a);
    const sway2 = Math.sin(a - 0.9);
    const lift = Math.round(Math.sin(a * 2) * 0.6);

    const swayAt = (y) => {
      const t = Math.max(0, (y - 14) / 42);
      return t * t * (2.6 * sway + 0.9 * Math.sin(a * 2 + t * 2.2));
    };
    const hemY = (x) => {
      const u = (x - 34) / 16;
      return 55.5 + lift + 1.4 * (1 - u * u) + 1.4 * Math.sin(a + u * 2.1);
    };

    const leftPts = [
      [19, 13], [12, 20], [8 + Math.round(sway2 * 1.2), 28],
      [15 + Math.round(sway2 * 1.0), 34], [20 + swayAt(27), 27]
    ];
    const rightPts = [
      [49, 13], [56, 20], [59 + Math.round(sway * 1.2), 28],
      [52 + Math.round(sway * 1.0), 34], [48 + swayAt(27), 27]
    ];

    // Left sleeve
    polyFill(leftPts, (x, y) => {
      const dist = Math.hypot(x - 10, y - 31);
      const wave = 0.08 * Math.sin((x + y) * 0.45 + a);
      const shade = 0.72 - (y - 15) * 0.02 + (14 - x) * 0.015 + wave;
      if (dist < 4.5 && x < 14 && y > 28) return C.W1;
      return pick(shade, x, y);
    });
    // Right sleeve
    polyFill(rightPts, (x, y) => {
      const wave = 0.08 * Math.sin((x - y) * 0.4 + a);
      const shade = 0.56 - (y - 15) * 0.022 + (56 - x) * 0.01 + wave;
      return pick(shade, x, y);
    });

    // Dark inner sleeve cuffs
    for (let i = 0; i < 6; i++) {
      const lx = Math.round(9 + sway2 * 1.2 + i);
      const ly = Math.round(28 + i * 0.78);
      px(lx, ly, C.IN1);
      px(lx + 1, ly - 1, C.W0);
      px(lx + 2, ly - 2, C.W2);
      const rx = Math.round(57 + sway * 1.2 - i);
      const ry = Math.round(28 + i * 0.78);
      px(rx, ry, C.IN0);
      px(rx - 1, ry - 1, C.W0);
      px(rx - 2, ry - 2, C.W2);
    }

    // Main torso silhouette with gently rippling hem
    const torso = [
      [24, 10], [44, 10], [50, 14], [48 + swayAt(27), 27],
      [49 + swayAt(40), 40], [50 + swayAt(55), hemY(50)],
      [42 + swayAt(55), hemY(42)], [34 + swayAt(55), hemY(34)],
      [26 + swayAt(55), hemY(26)], [18 + swayAt(55), hemY(18)],
      [19 + swayAt(40), 40], [20 + swayAt(27), 27], [18, 14]
    ];

    polyFill(torso, (x, y) => {
      const sx = x - swayAt(y);
      const u = (sx - 34) / 16;
      const v = (y - 11) / 45;
      // Traveling cloth folds
      const fold1 = Math.sin((u * 4.2 + v * 1.4) + a) * 0.14 * Math.pow(v, 0.8);
      const fold2 = Math.cos((u * 2.4 - v * 2.8) - a * 0.8) * 0.09 * v;
      let lum = 0.78 - u * 0.22 - Math.abs(u) * u * 0.16 - v * 0.14 + fold1 + fold2;
      // Subtle armpit shadow creases
      if (y > 24 && y < 34) {
        if (sx < 23) lum -= (23 - sx) * 0.09 * (1 - Math.abs(y - 28) / 6);
        if (sx > 45) lum -= (sx - 45) * 0.11 * (1 - Math.abs(y - 28) / 6);
      }
      // Subtle upper chest bright ridge
      if (y >= 15 && y <= 26 && sx >= 22 && sx <= 37) lum += 0.12;
      // Bottom stitched hem band
      const hy = hemY(sx);
      if (y >= hy - 3) {
        lum -= (y - (hy - 3)) * 0.05;
        if (Math.abs(y - (hy - 2.6)) < 0.6 && ((x & 1) === 0)) return C.W1;
      }
      return pick(lum, x, y);
    });

    // Crisp shoulder seam stitches
    for (let i = 0; i < 6; i++) {
      px(20 + Math.round(i * 0.35), 14 + i * 2, C.W1);
      px(48 - Math.round(i * 0.35), 14 + i * 2, C.W0);
    }
    // Diagonal cloth crease highlights
    for (let y = 34; y < 53; y++) {
      const dx = swayAt(y);
      const cx1 = Math.round(25 + dx + Math.sin(a + y * 0.18) * 1.1);
      const cx2 = Math.round(41 + dx + Math.sin(a + y * 0.18 + 1.4) * 1.1);
      px(cx1, y, C.W5);
      px(cx1 + 1, y, C.W4);
      px(cx2, y, C.W0);
      if (y % 2 === 0) px(cx2 - 1, y, C.W1);
    }

    // Back inner collar cavity
    for (let y = 10; y <= 16; y++) {
      for (let x = 25; x <= 43; x++) {
        const u = (x - 34) / 8.8;
        const top = 10.2 + u * u * 1.5;
        const bot = 15.8 - u * u * 3.6;
        if (y >= top && y <= bot) {
          buf[y * N + x] = y < top + 2 ? C.IN0 : (y < top + 4 ? C.IN1 : C.IN2);
        }
      }
    }
    // Ribbed crew-neck front collar band
    for (let x = 23; x <= 45; x++) {
      const u = (x - 34) / 10.5;
      if (Math.abs(u) > 1) continue;
      const cy = 17.5 - u * u * 6.5;
      for (let d = 0; d < 3; d++) {
        const yy = Math.round(cy + d);
        if (d === 0) px(x, yy, u < 0.2 ? C.W5 : C.W3);
        else if (d === 1) px(x, yy, (x & 1) ? C.W4 : C.W2);
        else px(x, yy, C.W1);
      }
      // Subtle collar inner top edge
      px(x, Math.round(cy - 1), C.K);
    }
    // Shoulder seam ridge lines
    for (let i = 0; i < 6; i++) {
      px(19 + i, 13 - Math.floor(i * 0.5), C.W5);
      px(49 - i, 13 - Math.floor(i * 0.5), C.W3);
    }

    // Tiny blue chest badge patch
    const bx = Math.round(38 + swayAt(26));
    const by = 24 + lift;
    drawBadge(bx, by);

    // Subtle breeze motion wisp lines near hem (keeps icon fresh & lively)
    outlineAll(C.K);

    // Tiny breeze wisps (clean compact streaks safely inside margin)
    const p1 = ((f * 1.1) % 48) / 48;
    const wx = Math.round(51 + p1 * 6);
    if (wx >= 6 && wx <= 59 && f < 40) {
      const len = f < 10 || f > 30 ? 2 : 3;
      for (let i = 0; i < len; i++) {
        if (wx + i < 60 && !buf[45 * N + wx + i]) {
          buf[45 * N + wx + i] = i === 0 ? C.G1 : C.S1;
        }
      }
    }
    const p2 = (((f + 22) * 1.0) % 48) / 48;
    const wy = 39;
    const wx2 = Math.round(9 + p2 * 6);
    if (wx2 >= 8 && wx2 <= 16 && ((f + 22) % 48) < 28) {
      for (let i = 0; i < 3; i++) {
        if (!buf[wy * N + wx2 + i]) {
          buf[wy * N + wx2 + i] = i === 2 ? C.G1 : C.S0;
        }
      }
    }
    // Subtle corner highlight sparkle on shirt shoulder/badge
    const sp = (f % 48);
    if (sp >= 14 && sp < 22) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][sp - 14];
      const sx = bx + 2, sy = by + 1;
      buf[sy * N + sx] = C.W5;
      for (let k = 1; k <= r; k++) {
        if (sx - k >= 3) buf[sy * N + sx - k] = C.G0;
        if (sx + k < N - 3) buf[sy * N + sx + k] = C.G0;
        if (sy - k >= 3) buf[(sy - k) * N + sx] = C.G0;
        if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.G0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_white_tshirt_16bit;
},
function(){
const cloth_blue_jeans_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mark = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: rgb("#251728"),
    D0: rgb("#172340"),
    D1: rgb("#223863"),
    D2: rgb("#31528c"),
    D3: rgb("#4570b5"),
    D4: rgb("#6391d4"),
    D5: rgb("#89b4eb"),
    D6: rgb("#b8d5f7"),
    IN0: rgb("#141c33"),
    IN1: rgb("#1f2e52"),
    ST0: rgb("#b85d1a"),
    ST1: rgb("#e68a2e"),
    ST2: rgb("#ffb854"),
    BR0: rgb("#7d4d16"),
    BR1: rgb("#c48625"),
    BR2: rgb("#f5c647"),
    BR3: rgb("#fff4a8"),
    RV: rgb("#de7c3c"),
    W: rgb("#fffefd"),
  };

  const DENIM = [C.D0, C.D1, C.D2, C.D3, C.D4, C.D5];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  function polyFill(pts, fn) {
    let minY = N, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.max(3, Math.floor(minY)); y <= Math.min(N - 4, Math.ceil(maxY)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.round(xs[i]));
        const xb = Math.min(N - 4, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) {
          const c = fn(x, y);
          if (c) buf[y * N + x] = c;
        }
      }
    }
  }

  function outlineAll(col) {
    mark.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) mark[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (mark[i]) buf[i] = col;
  }

  function denimColor(v, x, y) {
    // Diagonal denim twill weave grain
    const twill = (((x + y) & 3) === 0 ? 0.07 : (((x + y) & 3) === 2 ? -0.05 : 0));
    const idx = Math.floor((v + twill) * DENIM.length);
    return DENIM[Math.max(0, Math.min(DENIM.length - 1, idx))];
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    const swayL = (y) => {
      const t = Math.max(0, (y - 22) / 38);
      return t * t * Math.sin(a) * 2.2;
    };
    const swayR = (y) => {
      const t = Math.max(0, (y - 22) / 38);
      return t * t * Math.sin(a - 0.5) * 2.2;
    };
    const sheenY = 12 + ((f * 1.45) % 68) - 10;

    // Back inner waistband oval
    for (let y = 7; y <= 12; y++) {
      for (let x = 20; x <= 48; x++) {
        const u = (x - 34) / 14;
        const top = 7.4 + u * u * 1.5;
        if (y >= top && y <= 12) {
          buf[y * N + x] = y < top + 2 ? C.IN0 : C.IN1;
        }
      }
    }

    // Left leg (viewer's left)
    const leftLeg = [
      [19, 10], [34, 10], [34, 27],
      [30 + swayL(40), 40], [28 + swayL(59), 59],
      [14 + swayL(59), 59], [15 + swayL(40), 40],
      [16, 24]
    ];
    // Right leg (viewer's right)
    const rightLeg = [
      [34, 10], [49, 10], [52, 24],
      [53 + swayR(40), 40], [54 + swayR(59), 59],
      [40 + swayR(59), 59], [38 + swayR(40), 40],
      [34, 27]
    ];

    function shadeLeg(x, y, side) {
      const sx = x - (side < 0 ? swayL(y) : swayR(y));
      const cx = side < 0 ? (y < 26 ? 25 : 22) : (y < 26 ? 43 : 46);
      const half = y < 26 ? 8.5 : 7.5;
      const u = (sx - cx) / half;
      // Cylindrical leg volume lit from upper-left
      let lum = 0.66 - u * u * 0.28 - (side < 0 ? u * 0.08 : u * 0.22);
      // Faded stonewash highlight across thigh/knee
      if (y >= 21 && y <= 47 && Math.abs(u + 0.12) < 0.58) {
        const th = Math.sin((y - 21) / 26 * Math.PI);
        lum += 0.24 * th * (1 - Math.abs(u + 0.12) / 0.58);
      }
      // Subtle knee whisker folds
      if (y >= 35 && y <= 42 && (y === 36 || y === 40) && Math.abs(u) < 0.65) lum -= 0.16;
      if (y >= 20 && y <= 24 && Math.abs(u) > 0.35 && ((y + Math.abs(x)) % 3 === 0)) lum -= 0.14;
      // Moving diagonal denim sheen
      const dSheen = Math.abs((y + (sx - 34) * 0.4) - sheenY);
      if (dSheen < 2.3 && lum > 0.35) lum += 0.22;
      // Dark cuff bottom hem fold
      if (y >= 55) {
        const cu = y - 55;
        if (cu === 0) return C.D0;
        if (cu === 1) return C.ST1;
        if (cu === 2) return side < 0 ? C.D3 : C.D2;
        return C.D1;
      }
      // Outseam and inseam edge shading + orange stitch hints
      if (side < 0 && sx <= 16.2 && y > 14 && y < 55) {
        if (y % 2 === 0 && sx <= 15.6) return C.ST0;
      }
      if (side > 0 && sx >= 51.8 && y > 14 && y < 55) {
        if (y % 2 === 0 && sx >= 52.4) return C.ST0;
      }
      return denimColor(lum, x, y);
    }

    polyFill(leftLeg, (x, y) => shadeLeg(x, y, -1));
    polyFill(rightLeg, (x, y) => shadeLeg(x, y, 1));

    // Inner leg shadow seam under crotch
    for (let y = 26; y <= 33; y++) {
      px(33, y, C.D0);
      px(34, y, C.D0);
    }
    for (let y = 27; y <= 55; y++) {
      const lx = Math.round(33 - (y - 27) * 0.14 + swayL(y));
      const rx = Math.round(35 + (y - 27) * 0.14 + swayR(y));
      if (y % 2 === 0) {
        px(lx - 1, y, C.ST0);
        px(rx + 1, y, C.ST0);
      }
    }

    // Center fly stitching & seam
    for (let y = 14; y <= 25; y++) {
      px(34, y, C.D0);
      if (y % 2 === 0) px(35, y, C.ST1);
    }
    px(36, 23, C.ST1);
    px(36, 21, C.ST1);
    px(36, 19, C.ST1);
    px(35, 25, C.ST2);
    px(33, 26, C.ST1);

    // Waistband top bar
    for (let y = 9; y <= 14; y++) {
      for (let x = 18; x <= 50; x++) {
        const u = (x - 34) / 16;
        if (Math.abs(u) > 0.96) continue;
        let c = y === 9 ? C.D4 : (y === 14 ? C.D0 : (y < 12 ? C.D3 : C.D2));
        if (x > 42 && y > 9) c = C.D1;
        if ((y === 10 || y === 13) && (x & 1) === 0 && Math.abs(x - 34) > 2) c = C.ST1;
        buf[y * N + x] = c;
      }
    }

    // Belt loops
    for (const bx of [21, 28, 40, 47]) {
      for (let y = 9; y <= 14; y++) {
        px(bx, y, C.D4);
        px(bx + 1, y, C.D1);
      }
      px(bx, 10, C.ST2);
      px(bx, 13, C.ST0);
    }

    // Front scoop pockets + orange double stitching + copper rivets
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const py = Math.round(14 + Math.sin(t * Math.PI * 0.5) * 8);
      const pxL = Math.round(25 - t * 8);
      const pxR = Math.round(43 + t * 8);
      px(pxL, py, C.D0);
      px(pxL, py + 1, i % 2 === 0 ? C.ST2 : C.ST1);
      px(pxL + 1, py - 1, C.D4);
      px(pxR, py, C.D0);
      px(pxR, py + 1, i % 2 === 0 ? C.ST1 : C.ST0);
      px(pxR - 1, py - 1, C.D3);
    }
    // Coin pocket on viewer's left hip
    for (let x = 19; x <= 23; x++) {
      px(x, 16, C.D0);
      if (x % 2 === 1) px(x, 17, C.ST2);
    }
    // Tiny copper rivets
    px(17, 21, C.RV);
    px(25, 15, C.RV);
    px(43, 15, C.RV);
    px(51, 21, C.RV);

    // Brass waistband button
    px(33, 11, C.BR1); px(34, 11, C.BR2); px(35, 11, C.BR0);
    px(33, 12, C.BR2); px(34, 12, C.BR1); px(35, 12, C.BR0);
    px(34, 11, C.BR3);

    // Highlighted cuff bottom rim
    for (let x = Math.round(14 + swayL(59)); x <= Math.round(28 + swayL(59)); x++) {
      if ((x & 1) === 0) px(x, 57, C.D4);
    }

    // Subtle crisp sparkle on brass button & thigh fade
    outlineAll(C.K);

    const sp = f % 48;
    if (sp >= 8 && sp < 16) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][sp - 8];
      const sx = 34, sy = 11;
      buf[sy * N + sx] = C.W;
      for (let k = 1; k <= r; k++) {
        if (sx - k >= 3) buf[sy * N + sx - k] = C.BR3;
        if (sx + k < N - 3) buf[sy * N + sx + k] = C.BR3;
        if (sy - k >= 3) buf[(sy - k) * N + sx] = C.BR3;
        if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.BR3;
      }
    }
    if (sp >= 28 && sp < 36) {
      const r = [0, 1, 2, 1, 1, 0, 0, 0][sp - 28];
      const sx = 22, sy = 34;
      buf[sy * N + sx] = C.W;
      for (let k = 1; k <= r; k++) {
        if (sx - k >= 3) buf[sy * N + sx - k] = C.D6;
        if (sx + k < N - 3) buf[sy * N + sx + k] = C.D6;
        if (sy - k >= 3) buf[(sy - k) * N + sx] = C.D6;
        if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.D6;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_blue_jeans_16bit;
},
function(){
const cloth_hoodie_gray_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mark = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: rgb("#251728"),
    H0: rgb("#444a5c"),
    H1: rgb("#5f677d"),
    H2: rgb("#7f889e"),
    H3: rgb("#a0a9bd"),
    H4: rgb("#c2cad9"),
    H5: rgb("#dfe4ee"),
    H6: rgb("#f3f6fa"),
    IN0: rgb("#242838"),
    IN1: rgb("#353b4f"),
    IN2: rgb("#495169"),
    ST0: rgb("#535a70"),
    ST1: rgb("#ced5e3"),
    CR0: rgb("#9aa3b8"),
    CR1: rgb("#d8dfec"),
    CR2: rgb("#fffefd"),
    MT0: rgb("#6c768f"),
    MT1: rgb("#c4cde0"),
    MT2: rgb("#ffffff"),
  };

  const GRAY = [C.H0, C.H1, C.H2, C.H3, C.H4, C.H5, C.H6];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  function polyFill(pts, fn) {
    let minY = N, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.max(3, Math.floor(minY)); y <= Math.min(N - 4, Math.ceil(maxY)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.round(xs[i]));
        const xb = Math.min(N - 4, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) {
          const c = fn(x, y);
          if (c) buf[y * N + x] = c;
        }
      }
    }
  }

  function ovalFill(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      if (y < 3 || y > N - 4) continue;
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        if (x < 3 || x > N - 4) continue;
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = fn(x, y, u, v);
          if (c) buf[y * N + x] = c;
        }
      }
    }
  }

  function outlineAll(col) {
    mark.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) mark[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (mark[i]) buf[i] = col;
  }

  function heather(lum, x, y) {
    // Classic heather sweatshirt cotton fleck texture
    const h = ((x * 37 + y * 17) ^ (x * 7)) & 7;
    const fleck = h === 0 ? 0.065 : (h === 4 ? -0.055 : 0);
    const idx = Math.floor((lum + fleck) * GRAY.length);
    return GRAY[Math.max(0, Math.min(GRAY.length - 1, idx))];
  }

  function drawString(ox, oy, swing, len, phase) {
    let prevX = ox;
    for (let j = 0; j < len; j++) {
      const t = j / (len - 1);
      const sx = ox + swing * t * t * 3.8 + Math.sin(phase + t * 2.2) * t * 0.9;
      const sy = oy + j;
      const ix = Math.round(sx);
      // Dark side border for crisp readable ivory cord
      px(ix - 1, sy, C.H0);
      px(ix, sy, C.CR2);
      px(ix + 1, sy, j % 3 === 0 ? C.CR0 : C.CR1);
      px(ix + 2, sy, C.H0);
      prevX = ix;
    }
    // Aglet metallic tip
    const ay = oy + len;
    px(prevX, ay, C.MT2);
    px(prevX + 1, ay, C.MT0);
    px(prevX, ay + 1, C.MT1);
    px(prevX + 1, ay + 1, C.H0);
    px(prevX, ay + 2, C.H0);
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    const breath = Math.sin(a) * 0.8;
    const swL = Math.sin(a);
    const swR = Math.sin(a + 0.85);
    const slSway = Math.sin(a - 0.5) * 1.1;

    // Sleeves (chunky cozy curved long sleeves)
    const leftSleeve = [
      [20, 20], [11, 25], [6 + slSway, 42], [7 + slSway, 53],
      [15 + slSway, 54], [17 + slSway, 45], [21, 31]
    ];
    const rightSleeve = [
      [48, 20], [57, 25], [61 + slSway, 42], [60 + slSway, 53],
      [52 + slSway, 54], [50 + slSway, 45], [47, 31]
    ];

    polyFill(leftSleeve, (x, y) => {
      const sx = x - slSway * ((y - 22) / 30);
      if (y >= 49) {
        const rib = ((x & 1) === 0) ? 0.14 : -0.14;
        return heather(0.58 + rib - (y - 49) * 0.04, x, y);
      }
      const u = (sx - 13) / 7;
      let lum = 0.78 - u * u * 0.25 - (y - 22) * 0.008;
      if (y > 38 && y < 44 && sx > 9 && sx < 16) lum += 0.08 * Math.sin(y * 0.9);
      return heather(lum, x, y);
    });

    polyFill(rightSleeve, (x, y) => {
      const sx = x - slSway * ((y - 22) / 30);
      if (y >= 49) {
        const rib = ((x & 1) === 0) ? 0.12 : -0.14;
        return heather(0.45 + rib - (y - 49) * 0.04, x, y);
      }
      const u = (sx - 55) / 7;
      let lum = 0.56 - u * u * 0.26 - (y - 22) * 0.009;
      if (y > 38 && y < 44 && sx > 51 && sx < 58) lum -= 0.06 * Math.sin(y * 0.9);
      return heather(lum, x, y);
    });

    // Main torso silhouette
    const torso = [
      [21, 18], [47, 18], [49, 25], [48 + breath * 0.4, 52],
      [47 + breath * 0.4, 59], [21 - breath * 0.4, 59],
      [20 - breath * 0.4, 52], [19, 25]
    ];

    polyFill(torso, (x, y) => {
      const u = (x - 34) / 14;
      const v = (y - 18) / 41;
      if (y >= 54) {
        // Ribbed waist hem band
        const rib = (x % 3 === 0) ? -0.16 : (x % 3 === 1 ? 0.1 : 0);
        return heather(0.56 - u * 0.18 + rib - (y - 54) * 0.04, x, y);
      }
      let lum = 0.72 - u * 0.2 - u * u * 0.16 - v * 0.1;
      // Armpit creases
      if (y > 26 && y < 35) {
        if (x < 24) lum -= (24 - x) * 0.07;
        if (x > 44) lum -= (x - 44) * 0.08;
      }
      // Subtle fold above waistband
      if (y === 53) lum -= 0.18;
      return heather(lum, x, y);
    });

    // Ribbed cuff top seam lines
    for (let x = Math.round(7 + slSway); x <= Math.round(15 + slSway); x++) px(x, 49, C.H0);
    for (let x = Math.round(52 + slSway); x <= Math.round(60 + slSway); x++) px(x, 49, C.H0);

    // Kangaroo front pocket
    const pocket = [
      [26, 38], [42, 38], [45, 44], [45, 51], [23, 51], [23, 44]
    ];
    polyFill(pocket, (x, y) => {
      const u = (x - 34) / 11;
      let lum = 0.7 - u * 0.16 - (y - 38) * 0.015;
      if (y === 38) return C.ST1;
      if (y === 51) return C.H0;
      return heather(lum, x, y);
    });
    // Dark angled hand openings on kangaroo pocket
    for (let i = 0; i <= 5; i++) {
      px(26 - Math.floor(i * 0.5), 39 + i, C.H0);
      px(25 - Math.floor(i * 0.5), 39 + i, C.IN1);
      px(42 + Math.floor(i * 0.5), 39 + i, C.H0);
      px(43 + Math.floor(i * 0.5), 39 + i, C.IN1);
    }
    // Pocket stitch top line
    for (let x = 27; x <= 41; x += 2) px(x, 39, C.ST0);

    // Armhole shoulder seams
    for (let y = 21; y <= 31; y++) {
      px(20, y, C.ST0);
      px(48, y, C.ST0);
    }

    // Cozy plump hood layered over shoulders
    ovalFill(34, 14.5, 13.5, 8.6, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      let lum = 0.84 - u * 0.24 - v * 0.2 - d * 0.14;
      if (v > 0.65) lum -= 0.18;
      return heather(lum, x, y);
    });
    // Dark cozy inner hood cavity
    ovalFill(34, 17, 7.6, 5.2, (x, y, u, v) => {
      if (y < 14) return C.IN0;
      return u * u + v * v < 0.45 ? C.IN2 : (u < 0 ? C.IN1 : C.IN0);
    });
    // Hood rim rolled forward seam + outer stitch
    for (let x = 25; x <= 43; x++) {
      const u = (x - 34) / 9;
      if (Math.abs(u) > 0.98) continue;
      const topY = Math.round(12.2 + u * u * 3.8);
      px(x, topY, C.H6);
      px(x, topY + 1, C.H4);
    }
    // Overlap V-collar at front of hood
    for (let i = 0; i <= 4; i++) {
      px(29 + i, 21 + Math.floor(i * 0.5), C.H5);
      px(39 - i, 21 + Math.floor(i * 0.5), C.H3);
    }
    px(34, 23, C.H0);

    // Metal drawstring eyelets
    px(29, 20, C.MT0); px(30, 20, C.MT2);
    px(38, 20, C.MT0); px(39, 20, C.MT1);

    // Swinging drawstrings (charming opposite pendulum sway!)
    drawString(29, 21, swL, 14, a);
    drawString(38, 21, swR, 16, a + 0.8);

    // Outer dark outline
    outlineAll(C.K);

    // Tiny subtle gleam twinkle near metal eyelet
    const sp = f % 48;
    if (sp >= 18 && sp < 26) {
      const r = [0, 1, 2, 1, 1, 0, 0, 0][sp - 18];
      const sx = 30, sy = 19;
      buf[sy * N + sx] = C.CR2;
      for (let k = 1; k <= r; k++) {
        if (sx - k >= 3) buf[sy * N + sx - k] = C.H6;
        if (sx + k < N - 3) buf[sy * N + sx + k] = C.H6;
        if (sy - k >= 3) buf[(sy - k) * N + sx] = C.H6;
        if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.H6;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_hoodie_gray_16bit;
},
function(){
const cloth_knit_beanie_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mark = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: rgb("#251728"),
    R0: rgb("#571122"),
    R1: rgb("#821a2e"),
    R2: rgb("#b82538"),
    R3: rgb("#de3f49"),
    R4: rgb("#f76865"),
    R5: rgb("#ff9c8f"),
    R6: rgb("#ffcfc4"),
    W0: rgb("#9ea9c2"),
    W1: rgb("#c4cee0"),
    W2: rgb("#e3e9f2"),
    W3: rgb("#f5f7fc"),
    W4: rgb("#fffefd"),
  };

  const RED = [C.R0, C.R1, C.R2, C.R3, C.R4, C.R5];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  function ovalFill(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      if (y < 3 || y > N - 4) continue;
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        if (x < 3 || x > N - 4) continue;
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = fn(x, y, u, v);
          if (c) buf[y * N + x] = c;
        }
      }
    }
  }

  function outlineAll(col) {
    mark.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) mark[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (mark[i]) buf[i] = col;
  }

  function pickRed(v) {
    return RED[Math.max(0, Math.min(RED.length - 1, Math.floor(v * RED.length)))];
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    const pomDx = Math.sin(a) * 2.6;
    const pomDy = Math.abs(Math.sin(a)) * -1.4 + Math.cos(a * 2) * 0.5;
    const tilt = Math.sin(a) * 0.9;

    // Main red knitted dome
    for (let y = 17; y <= 46; y++) {
      const t = (y - 17) / 29;
      const halfW = 20.5 * Math.pow(Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.5), 0.72);
      const shiftX = tilt * (1 - t) * 1.1;
      for (let x = Math.round(34 - halfW + shiftX); x <= Math.round(34 + halfW + shiftX); x++) {
        const u = (x - (34 + shiftX)) / (halfW || 1);
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        // Knit vertical ribs curving gracefully toward top crown
        const ribAngle = u * 16.5;
        const ribWave = Math.cos(ribAngle);
        const stitchV = (((y + Math.round(Math.abs(u * 2))) & 3) === 0 ? -0.07 : 0.04);
        let lum = 0.24 + 0.58 * Math.max(0, -0.45 * u - 0.45 * (t - 0.4) + 0.7 * z);
        lum += ribWave * 0.16 + stitchV;
        // Shadow right above folded cuff
        if (y >= 41) lum -= (y - 40) * 0.09;
        // Highlight ridge at upper-left
        if (u < -0.15 && u > -0.65 && t > 0.2 && t < 0.65 && ribWave > 0.65) lum += 0.16;
        px(x, y, pickRed(lum));
      }
    }

    // Knit crown gathering stitches
    for (let x = 29; x <= 39; x++) {
      px(x + Math.round(tilt), 18, C.R0);
      px(x + Math.round(tilt), 19, C.R2);
    }

    // Wide folded ribbed cuff curving in 3D around the front
    for (let x = 11; x <= 57; x++) {
      const u = (x - 34) / 23;
      if (Math.abs(u) > 1) continue;
      const arch = (1 - u * u) * 3.4;
      const yTop = Math.round(40.5 + arch);
      const yBot = Math.round(54.5 + arch);
      // Curved rib spacing (tighter near sides for authentic perspective)
      const ribPos = Math.asin(Math.max(-1, Math.min(1, u))) * 11.2;
      const rib = Math.cos(ribPos * 1.18);
      for (let y = yTop; y <= yBot; y++) {
        const v = (y - yTop) / (yBot - yTop);
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        let lum = 0.2 + 0.56 * (0.7 * z - 0.32 * u - 0.18 * v);
        lum += rib * 0.22;
        // Horizontal knit V-stitch tick texture along raised ribs
        if (rib > 0.35 && ((y & 1) === 0)) lum += 0.08;
        if (rib < -0.5) lum -= 0.12;
        // Top rim highlight and dark bottom edge
        if (y === yTop) lum += 0.22;
        if (y === yBot) lum -= 0.22;
        px(x, y, pickRed(lum));
      }
    }

    // Subtle crisp knit highlight dots on raised cuff ribs
    for (let x = 14; x <= 46; x++) {
      const u = (x - 34) / 23;
      const ribPos = Math.asin(Math.max(-1, Math.min(1, u))) * 11.2;
      if (Math.cos(ribPos * 1.18) > 0.85) {
        const yTop = Math.round(40.5 + (1 - u * u) * 3.4);
        px(x, yTop + 1, C.R6);
      }
    }

    // Cozy outline around cuff fold top separator
    for (let x = 12; x <= 56; x++) {
      const u = (x - 34) / 23;
      const yTop = Math.round(40.5 + (1 - u * u) * 3.4);
      px(x, yTop - 1, C.R0);
    }

    // Fluffy scalloped white pom-pom perched on top
    const pxC = 34 + pomDx;
    const pyC = 13.5 + pomDy;
    const tufts = [
      [0, 0, 6.2],
      [-5.2, -1.2, 3.6],
      [5.2, -1.0, 3.6],
      [-3.5, -4.6, 3.4],
      [3.5, -4.5, 3.5],
      [0, -5.8, 3.2],
      [-4.6, 3.2, 3.0],
      [4.6, 3.2, 3.0],
    ];
    for (const [dx, dy, r] of tufts) {
      ovalFill(pxC + dx, pyC + dy, r, r * 0.94, (x, y) => {
        const u = (x - pxC) / 7.5;
        const v = (y - pyC) / 7.5;
        const l = 0.68 - u * 0.36 - v * 0.42;
        if (l > 0.86) return C.W4;
        if (l > 0.62) return C.W3;
        if (l > 0.42) return C.W2;
        if (l > 0.25) return C.W1;
        return C.W0;
      });
    }
    // Crisp yarn dimples inside pom-pom
    px(pxC - 2, pyC + 1, C.W1);
    px(pxC + 2, pyC + 2, C.W0);
    px(pxC - 4, pyC - 1, C.W2);
    px(pxC + 3, pyC - 2, C.W1);

    outlineAll(C.K);

    // Cute soft dark groove separating pom-pom base from red crown
    for (let dx = -4; dx <= 4; dx++) {
      const ix = Math.round(pxC + dx);
      const iy = Math.round(pyC + 5.8 - Math.abs(dx) * 0.25);
      if (ix >= 3 && ix < N - 3 && iy >= 3 && iy < N - 3) {
        buf[iy * N + ix] = C.K;
      }
    }

    // Playful winter twinkle sparkling near pom-pom
    const sp = f % 48;
    if (sp >= 12 && sp < 20) {
      const r = [0, 1, 2, 3, 2, 1, 1, 0][sp - 12];
      const sx = Math.round(pxC + 9), sy = Math.round(pyC - 3);
      if (sx >= 5 && sx <= N - 6 && sy >= 5 && sy <= N - 6) {
        buf[sy * N + sx] = C.W4;
        for (let k = 1; k <= r; k++) {
          if (sx - k >= 3) buf[sy * N + sx - k] = C.W2;
          if (sx + k < N - 3) buf[sy * N + sx + k] = C.W2;
          if (sy - k >= 3) buf[(sy - k) * N + sx] = C.W2;
          if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.W2;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_knit_beanie_16bit;
},
function(){
const cloth_striped_scarf_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mark = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: rgb("#251728"),
    R0: rgb("#5e1322"),
    R1: rgb("#8f1e30"),
    R2: rgb("#c42d3b"),
    R3: rgb("#e6504e"),
    R4: rgb("#ff8578"),
    M0: rgb("#9c8369"),
    M1: rgb("#bfa586"),
    M2: rgb("#e0cba8"),
    M3: rgb("#f5e8ce"),
    M4: rgb("#fff9ea"),
    F0: rgb("#99a3ba"),
    F1: rgb("#cdd4e4"),
    F2: rgb("#eff2fa"),
    F3: rgb("#fffefd"),
    IN: rgb("#42101a"),
  };

  const RED = [C.R0, C.R1, C.R2, C.R3, C.R4];
  const CRM = [C.M0, C.M1, C.M2, C.M3, C.M4];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  function pick(ramp, v) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  }

  function outlineAll(col) {
    mark.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) mark[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (mark[i]) buf[i] = col;
  }

  function drawTail(xCenter, yStart, length, width, a, phaseOffset, fringeCount, isBack) {
    const shadeBias = isBack ? -0.14 : 0.04;
    let tipCenter = xCenter;
    let tipY = yStart + length;
    for (let j = 0; j < length; j++) {
      const t = j / length;
      const wave = t * t * (Math.sin(a - t * 2.1 + phaseOffset) * 3.6 + 1.0 * Math.sin(a * 2 + phaseOffset));
      const cx = xCenter + wave + t * (isBack ? -1.5 : 3.2);
      const y = yStart + j;
      tipCenter = cx;
      // Alternating bold red & cream stripes
      const stripe = Math.floor(j / 5) % 2;
      const ramp = stripe === 0 ? RED : CRM;
      const seam = (j % 5 === 0) ? -0.1 : 0;
      for (let dx = -Math.floor(width / 2); dx <= Math.floor(width / 2); dx++) {
        const u = dx / (width * 0.5);
        const knit = ((dx + j) & 1) === 0 ? 0.05 : -0.04;
        const ripple = Math.cos(a - t * 2.1 + phaseOffset) * 0.09 * u;
        let lum = 0.62 - u * 0.16 - u * u * 0.22 + knit + seam + ripple + shadeBias;
        if (j < 3) lum -= 0.18;
        px(cx + dx, y, pick(ramp, lum));
      }
      // Subtle stripe boundary dark line on outer edge
      if (j % 5 === 0 && j > 0) {
        px(cx - Math.floor(width / 2), y, stripe === 0 ? C.R0 : C.M0);
        px(cx + Math.floor(width / 2), y, stripe === 0 ? C.R0 : C.M0);
      }
    }
    // Fluffy white fringe tassels fluttering independently
    for (let k = 0; k < fringeCount; k++) {
      const frac = fringeCount === 1 ? 0 : k / (fringeCount - 1) - 0.5;
      const baseX = tipCenter + frac * (width - 1.5);
      const fLen = 6 + (k % 2);
      for (let j = 0; j < fLen; j++) {
        const ft = j / fLen;
        const flutter = ft * Math.sin(a * 2 - k * 0.9 + phaseOffset) * 1.6;
        const swayBase = Math.sin(a - 2.1 + phaseOffset) * 1.2 * ft;
        const fx = baseX + flutter + swayBase;
        const fy = tipY + j;
        const c = j < 2 ? C.F1 : (isBack ? C.F1 : (k < 2 ? C.F3 : C.F2));
        px(fx, fy, c);
        if (j < fLen - 1 && !isBack) px(fx + 1, fy, C.F0);
      }
    }
    // Separation dark border along top front overlap
    if (!isBack) {
      for (let dx = -Math.floor(width / 2); dx <= Math.floor(width / 2); dx++) {
        px(xCenter + dx, yStart - 1, C.K);
      }
    }
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;

    // Back inner opening collar behind neck ring
    for (let y = 7; y <= 17; y++) {
      for (let x = 18; x <= 48; x++) {
        const u = (x - 33) / 14;
        const v = (y - 12) / 5;
        if (u * u + v * v <= 1) {
          const isStripe = Math.floor((x + y * 0.5) / 6) % 2 === 0;
          buf[y * N + x] = v < 0 ? (isStripe ? C.R0 : C.M0) : C.IN;
        }
      }
    }

    // Back hanging tail (behind front tail)
    drawTail(25, 27, 25, 11, a, 0.9, 4, true);

    // Front hanging tail (longer, prominent)
    drawTail(38, 25, 29, 13, a, 0.0, 5, false);

    // Main cozy wrapped neck coil (thick plump horizontal ring)
    for (let y = 11; y <= 29; y++) {
      for (let x = 9; x <= 57; x++) {
        const u = (x - 33) / 23.5;
        const v = (y - 20) / 9;
        // Slightly kidney/donut shaped thick wrapped coil
        const outer = u * u + v * v;
        if (outer > 1) continue;
        // Hollow back neck dip at upper center
        const holeU = (x - 33) / 11;
        const holeV = (y - 13) / 3.8;
        if (holeU * holeU + holeV * holeV < 1) continue;
        // Bold curved diagonal stripes wrapping around the neck coil
        const bandCoord = (x - 10) * 0.72 + Math.sin(v * 2.2) * 3.0 + (y - 15) * 0.25;
        const stripe = Math.floor(bandCoord / 5.5) % 2;
        const ramp = stripe === 0 ? RED : CRM;
        const knit = ((x + y) & 1) === 0 ? 0.05 : -0.04;
        let lum = 0.74 - u * 0.14 - v * 0.34 - Math.pow(outer, 1.8) * 0.2 + knit;
        // Horizontal folded wrap ridge crease
        const creaseY = 19.5 + (1 - u * u) * 2.2;
        if (Math.abs(y - creaseY) < 1.0) lum -= 0.24;
        else if (y > creaseY && y < creaseY + 2.2) lum += 0.12;
        // Dark stripe edge stitch seam
        if (Math.abs((bandCoord % 5.5 + 5.5) % 5.5) < 0.7) lum -= 0.12;
        px(x, y, pick(ramp, lum));
      }
    }

    // Thick wrap overlap knot where front tail meets neck coil
    for (let y = 21; y <= 29; y++) {
      for (let x = 29; x <= 44; x++) {
        const u = (x - 36.5) / 7.5;
        const v = (y - 25) / 4.2;
        if (u * u + v * v > 1) continue;
        const stripe = Math.floor((x - 29) / 4.5) % 2;
        const ramp = stripe === 0 ? RED : CRM;
        let lum = 0.76 - u * 0.2 - v * 0.28 + (((x + y) & 1) ? 0.04 : -0.04);
        if (Math.hypot(u, v) > 0.86) lum -= 0.24;
        px(x, y, pick(ramp, lum));
      }
    }

    // Cozy outline around the entire scarf + tails + tassels
    outlineAll(C.K);

    // Subtle crisp dark contour separating wrapped knot front edge
    for (let x = 31; x <= 42; x++) {
      const u = (x - 36.5) / 6.5;
      const y = Math.round(29 - u * u * 1.4);
      if (y >= 3 && y < N - 3) buf[y * N + x] = C.K;
    }

    // Small crisp breeze curl indicator near fluttering tip
    const p = f % 48;
    if (p >= 6 && p < 30) {
      const wx = Math.round(50 + ((p - 6) / 24) * 9);
      const wy = 47;
      if (wx >= 4 && wx <= 60) {
        for (let k = 0; k < 3; k++) {
          if (!buf[wy * N + wx + k]) buf[wy * N + wx + k] = k === 1 ? C.F3 : C.F1;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_striped_scarf_16bit;
},
function(){
const cloth_sneakers_red_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mark = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: rgb("#251728"),
    R0: rgb("#571020"),
    R1: rgb("#85192e"),
    R2: rgb("#bd2636"),
    R3: rgb("#e34648"),
    R4: rgb("#ff7870"),
    R5: rgb("#ffb2a8"),
    W0: rgb("#8d99b3"),
    W1: rgb("#b8c4d9"),
    W2: rgb("#dce3ef"),
    W3: rgb("#f3f6fb"),
    W4: rgb("#fffefd"),
    IN0: rgb("#261f33"),
    IN1: rgb("#3e3452"),
    IN2: rgb("#584c70"),
    G0: rgb("#4f3830"),
    G1: rgb("#7a5543"),
    G2: rgb("#a87a5e"),
    S0: rgb("#202e4f"),
    MT: rgb("#d0d9ea"),
    Y: rgb("#fff2a8"),
  };

  const RED = [C.R0, C.R1, C.R2, C.R3, C.R4];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  function polyFill(pts, fn) {
    let minY = N, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.max(3, Math.floor(minY)); y <= Math.min(N - 4, Math.ceil(maxY)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.round(xs[i]));
        const xb = Math.min(N - 4, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) {
          const c = fn(x, y);
          if (c) buf[y * N + x] = c;
        }
      }
    }
  }

  function outlineAll(col) {
    mark.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) mark[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (mark[i]) buf[i] = col;
  }

  function pickRed(v) {
    return RED[Math.max(0, Math.min(RED.length - 1, Math.floor(v * RED.length)))];
  }

  function drawShoe(ox, oy, dimShift, isBack) {
    const tbuf = new Uint32Array(N * N);
    const prevBuf = buf.slice();
    buf.fill(0);

    const bBias = isBack ? -0.14 : 0.0;

    // Tongue peeking up above ankle
    const tongue = [
      [ox + 18, oy + 5], [ox + 22, oy + 2], [ox + 26, oy + 6], [ox + 23, oy + 12]
    ];
    polyFill(tongue, (x, y) => pickRed(0.66 + bBias - (y - oy) * 0.02));

    // Red canvas main upper silhouette
    const upper = [
      [ox + 3, oy + 20], [ox + 2, oy + 12], [ox + 5, oy + 5],
      [ox + 11, oy + 9], [ox + 18, oy + 8], [ox + 26, oy + 12],
      [ox + 34, oy + 15], [ox + 41, oy + 20], [ox + 39, oy + 23],
      [ox + 3, oy + 23]
    ];
    polyFill(upper, (x, y) => {
      const lx = x - ox, ly = y - oy;
      let lum = 0.72 + bBias - (ly - 8) * 0.02 - (lx > 25 ? (lx - 25) * 0.015 : 0);
      // Soft canvas weave texture
      if (((lx + ly) & 3) === 0) lum += 0.05;
      // Heel reinforcement patch curve
      if (lx < 11 && ly > 9) lum += (lx < 6 ? -0.16 : 0.06);
      // Collar inner dip highlight
      if (lx > 5 && lx < 16 && ly < 11) lum += 0.14;
      // Shadow right above midsole
      if (ly >= 20) lum -= 0.14;
      return pickRed(lum);
    });

    // Dark interior ankle opening cavity
    const collar = [
      [ox + 6, oy + 7], [ox + 11, oy + 10], [ox + 19, oy + 9],
      [ox + 17, oy + 13], [ox + 9, oy + 13]
    ];
    polyFill(collar, (x, y) => {
      const ly = y - oy;
      return ly < 10 ? C.IN0 : (ly < 12 ? C.IN1 : C.IN2);
    });

    // White collar piping rim & contrast canvas stitch arcs
    for (let i = 0; i <= 10; i++) {
      const sx = ox + 10 + i;
      const sy = oy + 13 + Math.round(Math.sin(i / 10 * Math.PI) * 5);
      if (i % 2 === 0) px(sx, sy, C.R5);
    }
    for (let i = 0; i < 6; i++) {
      px(ox + 7 + i * 0.6, oy + 14 + i, C.R5);
    }

    // Crisp white rubber toe cap (rounded glossy dome at front right)
    for (let y = oy + 15; y <= oy + 23; y++) {
      for (let x = ox + 29; x <= ox + 42; x++) {
        const u = (x - (ox + 33)) / 9.2;
        const v = (y - (oy + 22)) / 6.8;
        if (u * u + v * v <= 1 && u > -0.35 && y <= oy + 22) {
          let lum = 0.7 - u * 0.25 - v * 0.28 + bBias;
          if (u > -0.1 && u < 0.45 && v < -0.35) px(x, y, C.W4);
          else if (lum > 0.75) px(x, y, C.W3);
          else if (lum > 0.5) px(x, y, C.W2);
          else if (lum > 0.28) px(x, y, C.W1);
          else px(x, y, C.W0);
        }
      }
    }
    // Toe cap dark seam border
    for (let i = 0; i <= 7; i++) {
      const tx = ox + 30 + Math.round(i * 0.4);
      const ty = oy + 21 - i;
      if (ty >= oy + 16) px(tx - 1, ty, C.R0);
    }

    // Crisscross white shoelaces + silver eyelets along instep slope
    for (let i = 0; i < 4; i++) {
      const lx = ox + 19 + i * 3;
      const ly = oy + 9 + Math.round(i * 1.9);
      px(lx - 1, ly + 1, C.MT);
      px(lx, ly, C.W4);
      px(lx + 1, ly, C.W3);
      px(lx + 2, ly - 1, C.W4);
      px(lx + 1, ly + 1, C.W1);
    }
    // Cute tiny white lace bow loop sticking up at top
    px(ox + 19, oy + 7, C.W4); px(ox + 20, oy + 6, C.W4); px(ox + 21, oy + 7, C.W2);
    px(ox + 18, oy + 8, C.W1);

    // Classic thick white rubber foxing midsole + pinstripe
    for (let x = ox + 2; x <= ox + 42; x++) {
      const lx = x - ox;
      const toeLift = lx > 37 ? (lx - 37) * 0.35 : 0;
      const yTop = Math.round(oy + 22 - toeLift * 0.6);
      const yBot = Math.round(oy + 26 - toeLift);
      for (let y = yTop; y <= yBot; y++) {
        if (y === yTop) px(x, y, C.R0);
        else if (y === yTop + 1) px(x, y, lx < 30 ? (isBack ? C.W2 : C.W3) : C.W4);
        else if (y === yTop + 2) px(x, y, lx > 10 && lx < 36 ? C.R2 : C.W2);
        else if (y === yBot - 1) px(x, y, isBack ? C.W0 : C.W1);
        else px(x, y, C.G1);
      }
      // Textured rubber outsole tread underneath
      if (lx >= 3 && lx <= 40) {
        const treadY = yBot + 1;
        px(x, treadY, (lx % 3 === 0) ? C.G0 : C.G2);
      }
    }
    // Tiny heel license patch accent
    px(ox + 4, oy + 24, C.S0);
    px(ox + 5, oy + 24, C.S0);

    // Give each sneaker its own crisp dark outline!
    outlineAll(C.K);

    // Merge onto previous scene buffer
    tbuf.set(buf);
    buf.set(prevBuf);
    for (let i = 0; i < N * N; i++) {
      if (tbuf[i]) buf[i] = tbuf[i];
    }
    // Optional subtle vertical highlight glint on glossy toe
    if (!isBack && dimShift > 0) {
      px(ox + 36, oy + 17, C.W4);
      px(ox + 37, oy + 17, C.W4);
    }
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    // Cheerful alternating step bounce (two lively steps per loop)
    const stepA = Math.sin(a * 2);
    const frontDy = Math.round(Math.max(0, stepA) * -3 + Math.min(0, stepA) * 1.2);
    const backDy = Math.round(Math.max(0, -stepA) * -3 + Math.min(0, -stepA) * 1.2);
    const frontDx = Math.round(Math.cos(a * 2) * 1.0);
    const backDx = Math.round(-Math.cos(a * 2) * 1.0);

    // Back shoe (upper-right)
    drawShoe(18 + backDx, 12 + backDy, 0, true);
    // Front shoe (prominent lower-left)
    drawShoe(7 + frontDx, 27 + frontDy, 1, false);

    // Cute tiny crisp bounce sparkle ticks under lifting shoe!
    if (stepA > 0.65) {
      const sy = 56;
      px(18, sy, C.W3); px(20, sy + 1, C.W2); px(35, sy, C.W3);
    }
    if (-stepA > 0.65) {
      const sy = 42;
      px(50, sy, C.W2); px(52, sy + 1, C.W1);
    }
    // Tiny glossy twinkle on front shoe toe cap
    const sp = f % 24;
    if (sp >= 8 && sp < 14) {
      const r = [0, 1, 2, 1, 1, 0][sp - 8];
      const sx = 43 + frontDx, sy = 44 + frontDy;
      buf[sy * N + sx] = C.W4;
      for (let k = 1; k <= r; k++) {
        if (sx - k >= 3) buf[sy * N + sx - k] = C.Y;
        if (sx + k < N - 3) buf[sy * N + sx + k] = C.Y;
        if (sy - k >= 3) buf[(sy - k) * N + sx] = C.Y;
        if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.Y;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_sneakers_red_16bit;
},
function(){
const cloth_baseball_cap_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mark = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: rgb("#251728"),
    N0: rgb("#111a33"),
    N1: rgb("#1c2d54"),
    N2: rgb("#2b457d"),
    N3: rgb("#3e61a8"),
    N4: rgb("#5c83cc"),
    N5: rgb("#89ade8"),
    N6: rgb("#c2daf7"),
    UN0: rgb("#0d1324"),
    UN1: rgb("#172340"),
    ST: rgb("#4c6da8"),
    W0: rgb("#9fb0cc"),
    W1: rgb("#d1dbed"),
    W2: rgb("#eef3fa"),
    W3: rgb("#fffefd"),
    Y: rgb("#fff2a6"),
  };

  const NAVY = [C.N0, C.N1, C.N2, C.N3, C.N4, C.N5];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  function pickNavy(v) {
    return NAVY[Math.max(0, Math.min(NAVY.length - 1, Math.floor(v * NAVY.length)))];
  }

  function polyFill(pts, fn) {
    let minY = N, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.max(3, Math.floor(minY)); y <= Math.min(N - 4, Math.ceil(maxY)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.round(xs[i]));
        const xb = Math.min(N - 4, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) {
          const c = fn(x, y);
          if (c) buf[y * N + x] = c;
        }
      }
    }
  }

  function outlineAll(col) {
    mark.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) mark[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (mark[i]) buf[i] = col;
  }

  function pointInStar(px_, py_, cx, cy, R, r) {
    let inside = false;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 - 0.14 + i * Math.PI / 5;
      const rad = i % 2 === 0 ? R : r;
      pts.push([cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad]);
    }
    for (let i = 0, j = 9; i < 10; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py_) !== (yj > py_) && px_ < (xj - xi) * (py_ - yi) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    const tilt = Math.sin(a) * 0.055; // Gentle charming pitch rock
    const bob = Math.sin(a * 2) * 1.1;
    const sheenPos = ((f * 1.9) % 88) - 20;

    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const xf = (x, y) => [
      34 + (x - 34) * ct - (y - 34) * st,
      34 + bob + (x - 34) * st + (y - 34) * ct
    ];

    // Draw into local coordinates via inverse rotation so pixels stay super crisp!
    const tmp = new Uint32Array(N * N);
    const origBuf = buf.slice();
    buf.fill(0);

    // Underside shadow of visor bill
    const visorUnder = [
      [14, 37], [6, 43], [14, 49], [28, 49], [43, 41], [35, 36]
    ];
    polyFill(visorUnder, (x, y) => {
      const l = (x - 10) * 0.02 + (y - 40) * 0.02;
      return l > 0.45 ? C.UN1 : C.UN0;
    });

    // Main curved baseball crown (6-panel hemisphere)
    const cx = 37, cy = 35, rx = 22.5, ry = 20.5;
    for (let y = 13; y <= 44; y++) {
      for (let x = 14; x <= 60; x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const baseY = 39.5 - u * 4.5 + Math.sin(u * 1.8) * 1.5;
        if (y > baseY) continue;
        const d = u * u + v * v;
        if (d > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - d));
        let lum = 0.22 + 0.62 * Math.max(0, -0.5 * u - 0.55 * v + 0.66 * z);
        // Subtle 6-panel stitched seam grooves radiating from top button (38, 16)
        const dx = x - 38, dy = y - 16;
        const ang = Math.atan2(dy, dx);
        const panel1 = Math.abs(ang - 2.38);
        const panel2 = Math.abs(ang - 1.56);
        const panel3 = Math.abs(ang - 0.72);
        if (dy > 2 && (panel1 < 0.05 || panel2 < 0.05 || panel3 < 0.045)) {
          lum -= 0.2;
        }
        // Subtle fabric twill grain
        if (((x + y) & 3) === 0) lum += 0.045;
        // Traveling sheen across crown
        const sd = Math.abs((x + y * 0.65) - (sheenPos + 16));
        if (sd < 2.2) lum += 0.24;
        // Shadow right above visor attachment seam
        if (y > baseY - 2.2 && x < 43) lum -= 0.16;
        buf[y * N + x] = pickNavy(lum);
      }
    }

    // Highlighted stitching dots along crown panel seams
    for (let r = 4; r <= 20; r += 3) {
      for (const ang of [2.36, 1.56, 0.72]) {
        const sx = 38 + Math.cos(ang) * r;
        const sy = 16 + Math.sin(ang) * r;
        if (sy < 37) px(sx + 1, sy, C.ST);
      }
    }

    // Embroidered crown ventilation eyelets
    for (const [ex, ey] of [[31, 21], [41, 20], [50, 24]]) {
      px(ex, ey, C.N0);
      px(ex + 1, ey, C.N4);
      px(ex, ey + 1, C.N1);
    }

    // Top crown fabric button
    px(37, 13, C.N4); px(38, 13, C.N5); px(39, 13, C.N2);
    px(37, 14, C.N3); px(38, 14, C.N2); px(39, 14, C.N0);

    // Bold crisp white 5-point star emblem on front crown panel!
    const starX = 27.5, starY = 27.5;
    for (let y = 19; y <= 36; y++) {
      for (let x = 19; x <= 36; x++) {
        if (pointInStar(x, y, starX, starY, 7.6, 3.2)) {
          const l = (starX - x) * 0.04 + (starY - y) * 0.06;
          buf[y * N + x] = l > 0.25 ? C.W3 : (l > -0.1 ? C.W2 : C.W1);
        } else if (pointInStar(x - 0.8, y - 0.6, starX, starY, 8.2, 3.7)) {
          // Subtle navy edge contrast shadow around star
          if (buf[y * N + x]) buf[y * N + x] = C.N0;
        }
      }
    }
    px(26, 24, C.W3); px(27, 25, C.W3);

    // Sweeping glossy curved visor bill extending forward-left!
    const visorTop = [
      [15, 33], [6, 39], [6, 42], [14, 46], [28, 45], [40, 38], [33, 33]
    ];
    polyFill(visorTop, (x, y) => {
      const u = (x - 22) / 18;
      const v = (y - 39) / 7;
      let lum = 0.62 - u * 0.2 - v * 0.26;
      // Classic curved visor parallel stitched ribs
      const curve = Math.hypot((x - 27) * 0.65, y - 28);
      if (Math.abs((curve % 3.2) - 1.5) < 0.35) lum -= 0.14;
      // Traveling glossy diagonal sheen across curved bill
      const sd = Math.abs((x * 0.8 + y * 0.9) - (sheenPos + 14));
      if (sd < 2.4) lum += 0.36;
      if (y >= 44) return C.N5;
      if (lum > 0.92) return C.N6;
      return pickNavy(lum);
    });
    // Crisp dark lip contour under top bill edge
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      const bx = 6 + t * 34;
      const by = 42 + Math.sin(t * Math.PI) * 4.5 - t * 4;
      px(bx, by, C.N0);
      px(bx, by - 1, C.N4);
    }

    // Back band detail on lower right of crown
    for (let x = 44; x <= 57; x++) {
      const yy = Math.round(37 + (x - 44) * 0.15);
      px(x, yy, C.N1);
    }

    // Rotate cleanly around center via nearest-neighbor integer mapping
    tmp.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const dx = x - 34, dy = y - (34 + bob);
        const sx = Math.round(34 + dx * ct + dy * st);
        const sy = Math.round(34 - dx * st + dy * ct);
        if (sx >= 3 && sx < N - 3 && sy >= 3 && sy < N - 3 && buf[sy * N + sx]) {
          tmp[y * N + x] = buf[sy * N + sx];
        }
      }
    }
    buf.set(origBuf);
    for (let i = 0; i < N * N; i++) if (tmp[i]) buf[i] = tmp[i];

    outlineAll(C.K);

    // Sparkle glint on white star emblem
    const sp = f % 48;
    if (sp >= 14 && sp < 22) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][sp - 14];
      const [sx_, sy_] = xf(26, 24);
      const sx = Math.round(sx_), sy = Math.round(sy_);
      if (sx >= 5 && sx < N - 5 && sy >= 5 && sy < N - 5) {
        buf[sy * N + sx] = C.W3;
        for (let k = 1; k <= r; k++) {
          if (sx - k >= 3) buf[sy * N + sx - k] = C.Y;
          if (sx + k < N - 3) buf[sy * N + sx + k] = C.Y;
          if (sy - k >= 3) buf[(sy - k) * N + sx] = C.Y;
          if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.Y;
        }
      }
    }
    // Second small glint on curved visor lip
    if (sp >= 32 && sp < 39) {
      const r = [0, 1, 2, 1, 1, 0, 0][sp - 32];
      const [sx_, sy_] = xf(14, 42);
      const sx = Math.round(sx_), sy = Math.round(sy_);
      if (sx >= 5 && sx < N - 5 && sy >= 5 && sy < N - 5) {
        buf[sy * N + sx] = C.W3;
        for (let k = 1; k <= r; k++) {
          if (sx - k >= 3) buf[sy * N + sx - k] = C.N6;
          if (sx + k < N - 3) buf[sy * N + sx + k] = C.N6;
          if (sy - k >= 3) buf[(sy - k) * N + sx] = C.N6;
          if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.N6;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_baseball_cap_16bit;
},
function(){
const cloth_rain_boots_yellow_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mark = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: rgb("#251728"),
    Y0: rgb("#8a4e0c"),
    Y1: rgb("#bf7b13"),
    Y2: rgb("#e6a91c"),
    Y3: rgb("#ffd138"),
    Y4: rgb("#ffe86b"),
    Y5: rgb("#fff8c2"),
    Y6: rgb("#fffef2"),
    N0: rgb("#131c33"),
    N1: rgb("#213459"),
    N2: rgb("#345285"),
    N3: rgb("#557ab5"),
    IN0: rgb("#2b211c"),
    IN1: rgb("#47372e"),
    D0: rgb("#2e73cc"),
    D1: rgb("#63b8ff"),
    D2: rgb("#bfe8ff"),
    D3: rgb("#fffefd"),
  };

  const YEL = [C.Y0, C.Y1, C.Y2, C.Y3, C.Y4, C.Y5];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  function ovalFill(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      if (y < 3 || y > N - 4) continue;
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        if (x < 3 || x > N - 4) continue;
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = fn(x, y, u, v);
          if (c) buf[y * N + x] = c;
        }
      }
    }
  }

  function outlineAll(col) {
    mark.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) mark[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (mark[i]) buf[i] = col;
  }

  function pickY(v) {
    return YEL[Math.max(0, Math.min(YEL.length - 1, Math.floor(v * YEL.length)))];
  }

  function drawBoot(ox, oy, isBack, shimmer) {
    const prevBuf = buf.slice();
    const tbuf = new Uint32Array(N * N);
    buf.fill(0);
    const bBias = isBack ? -0.14 : 0.0;

    // Back collar pull loop tab
    px(ox + 2, oy + 0, C.N2); px(ox + 3, oy + 0, C.N1);
    px(ox + 1, oy + 1, C.N3); px(ox + 2, oy + 1, C.N0); px(ox + 3, oy + 1, C.N1);
    px(ox + 1, oy + 2, C.N2);

    // Boot yellow cylindrical shaft (subtle playful taper)
    for (let y = oy + 3; y <= oy + 32; y++) {
      const t = (y - (oy + 3)) / 29;
      const left = ox + 3 + t * 1.4;
      const right = ox + 21 - t * 1.8;
      const cx = (left + right) * 0.5;
      const hw = (right - left) * 0.5;
      for (let x = Math.floor(left); x <= Math.ceil(right); x++) {
        const u = (x - cx) / hw;
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        let lum = 0.28 + 0.56 * (0.68 * z - 0.36 * u) + bBias;
        // Wet glossy vertical highlight band on left-front shaft
        if (Math.abs(u + 0.42) < 0.16 && y > oy + 8 && y < oy + 29) {
          lum += 0.3 + shimmer * 0.1;
          px(x, y, isBack ? C.Y5 : C.Y6);
          continue;
        }
        // Subtle ankle bend crease line
        if (y === oy + 27 && u > -0.3) lum -= 0.18;
        px(x, y, pickY(lum));
      }
    }

    // Round bulbous rubber foot & toe dome
    ovalFill(ox + 21, oy + 31.5, 11.5, 6.8, (x, y, u, v) => {
      if (y > oy + 36) return 0;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let lum = 0.26 + 0.58 * (0.65 * z - 0.34 * u - 0.32 * v) + bBias;
      if (u > -0.1 && u < 0.6 && v < -0.25 && v > -0.75) {
        return isBack ? C.Y5 : C.Y6;
      }
      return pickY(lum);
    });
    // Heel fill linking shaft & foot smoothly
    for (let y = oy + 26; y <= oy + 35; y++) {
      for (let x = ox + 4; x <= ox + 17; x++) {
        const u = (x - (ox + 11)) / 8;
        let lum = 0.6 - u * 0.2 - (y - (oy + 26)) * 0.025 + bBias;
        if (!buf[y * N + x]) px(x, y, pickY(lum));
      }
    }

    // Glossy thick navy collar trim band at top!
    for (let y = oy + 2; y <= oy + 7; y++) {
      for (let x = ox + 2; x <= ox + 22; x++) {
        const u = (x - (ox + 12)) / 10;
        if (Math.abs(u) > 1) continue;
        const curve = Math.round((1 - u * u) * 1.4);
        const yy = y + curve;
        const shade = u < -0.25 ? C.N3 : (u < 0.4 ? C.N2 : (u < 0.78 ? C.N1 : C.N0));
        if (y === oy + 2) px(x, yy, u < 0 ? C.N3 : C.N2);
        else if (y === oy + 7) px(x, yy, C.Y0);
        else px(x, yy, shade);
      }
    }
    // Inner dark boot opening ellipse on top edge
    ovalFill(ox + 12, oy + 2.5, 8.2, 2.1, (x, y, u, v) => {
      return v < 0 ? C.IN0 : C.IN1;
    });

    // Chunky dark navy lugged rubber sole underneath
    for (let x = ox + 3; x <= ox + 32; x++) {
      const lx = x - ox;
      const toeCurve = lx > 29 ? (lx - 29) * 0.35 : 0;
      const heelNotch = lx >= 13 && lx <= 16 ? 1 : 0;
      const yTop = Math.round(oy + 35 - toeCurve * 0.4);
      const yBot = Math.round(oy + 39 - heelNotch - toeCurve);
      for (let y = yTop; y <= yBot; y++) {
        if (y === yTop) px(x, y, lx < 22 ? C.N3 : C.N2);
        else if (y < yBot) px(x, y, lx < 14 ? C.N2 : C.N1);
        else {
          // Lugged tread teeth along sole bottom
          const lug = (lx >= 4 && lx <= 30 && ((lx % 4) < 2));
          px(x, y, lug ? C.N0 : C.N1);
        }
      }
    }
    // Subtle decorative tiny heel brand rivet dot on navy collar
    px(ox + 19, oy + 5, C.Y3);

    outlineAll(C.K);

    tbuf.set(buf);
    buf.set(prevBuf);
    for (let i = 0; i < N * N; i++) if (tbuf[i]) buf[i] = tbuf[i];
  }

  function drawDrop(cx, cy, size) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    if (cx < 5 || cy < 5 || cx > N - 6 || cy > N - 6) return;
    if (size === 0) return;
    if (size === 1) {
      buf[(cy - 1) * N + cx] = C.D2;
      buf[cy * N + cx] = C.D1;
      buf[cy * N + cx + 1] = C.D0;
      buf[(cy + 1) * N + cx] = C.D0;
      return;
    }
    // Classic chunky pixel water droplet with crisp highlight & dark border
    const rows = [
      "..K..",
      ".K2K.",
      "K231K",
      "K110K",
      ".K0K.",
      "..K.."
    ];
    const map = { K: C.K, "0": C.D0, "1": C.D1, "2": C.D2, "3": C.D3 };
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch === ".") continue;
        const x = cx + i - 2, y = cy + j - 3;
        if (x >= 3 && x < N - 3 && y >= 3 && y < N - 3) buf[y * N + x] = map[ch];
      }
    }
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    const bounce = Math.round(Math.sin(a * 2) * 0.9);
    const shimmer = 0.5 + 0.5 * Math.sin(a * 2);

    // Back boot (slightly right-up)
    drawBoot(26, 9 + Math.round(Math.sin(a * 2 + 0.8) * 0.8), true, shimmer);
    // Front boot (prominent left-down)
    drawBoot(7, 17 + bounce, false, shimmer);

    // Cute aqua water droplets splashing around the boots in parabolic arcs!
    const drops = [
      { start: 0, sx: 42, sy: 54, vx: 11, vy: -14, dur: 22, big: true },
      { start: 16, sx: 11, sy: 24, vx: -6, vy: -11, dur: 20, big: false },
      { start: 26, sx: 50, sy: 48, vx: 7, vy: -16, dur: 22, big: true },
      { start: 34, sx: 36, sy: 22, vx: -4, vy: -12, dur: 18, big: false },
    ];
    for (const d of drops) {
      const t = ((f - d.start + 48) % 48) / d.dur;
      if (t >= 0 && t < 1) {
        const x = d.sx + d.vx * t;
        const y = d.sy + d.vy * t + 18 * t * t;
        const sz = (t < 0.1 || t > 0.85) ? 1 : (d.big ? 2 : 1);
        drawDrop(x, y, sz);
      }
    }

    // Subtle tiny puddle sparkle flicks
    const sp = f % 24;
    if (sp >= 4 && sp < 10) {
      const r = [0, 1, 2, 1, 0, 0][sp - 4];
      const sx = 32, sy = 44 + bounce;
      buf[sy * N + sx] = C.D3;
      for (let k = 1; k <= r; k++) {
        if (sx - k >= 3) buf[sy * N + sx - k] = C.Y6;
        if (sx + k < N - 3) buf[sy * N + sx + k] = C.Y6;
        if (sy - k >= 3) buf[(sy - k) * N + sx] = C.Y6;
        if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.Y6;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_rain_boots_yellow_16bit;
},
function(){
const cloth_mittens_winter_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mark = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: rgb("#251728"),
    R0: rgb("#591222"),
    R1: rgb("#8a1c30"),
    R2: rgb("#c2293a"),
    R3: rgb("#e64a4f"),
    R4: rgb("#ff7d75"),
    W0: rgb("#9ca6bd"),
    W1: rgb("#c7d0e0"),
    W2: rgb("#e6ebf5"),
    W3: rgb("#f5f7fc"),
    W4: rgb("#fffefd"),
    SN0: rgb("#ffd6d6"),
    SN1: rgb("#fffefd"),
    CD0: rgb("#8f7a68"),
    CD1: rgb("#cbb59d"),
    CD2: rgb("#f2e5d5"),
    Y: rgb("#fff3ad"),
  };

  const RED = [C.R0, C.R1, C.R2, C.R3, C.R4];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  function pickRed(v) {
    return RED[Math.max(0, Math.min(RED.length - 1, Math.floor(v * RED.length)))];
  }

  function outlineAll(col) {
    mark.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) mark[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (mark[i]) buf[i] = col;
  }

  function drawSnowflake(cx, cy) {
    const pat = [
      "...1...",
      ".0.1.0.",
      "..111..",
      "1111111",
      "..111..",
      ".0.1.0.",
      "...1...",
    ];
    for (let j = 0; j < pat.length; j++) {
      for (let i = 0; i < pat[j].length; i++) {
        const ch = pat[j][i];
        if (ch === "1") px(cx + i - 3, cy + j - 3, C.SN1);
        else if (ch === "0") px(cx + i - 3, cy + j - 3, C.SN0);
      }
    }
  }

  function drawMitten(pivotX, pivotY, angle, side) {
    // side = -1 for left mitten (thumb points right/inward), +1 for right mitten
    const prevBuf = buf.slice();
    const local = new Uint32Array(N * N);
    buf.fill(0);

    const cx = 34, cy = 36;
    // Fluffy ribbed cream cuff around wrist (top of hanging mitten)
    for (let y = 19; y <= 28; y++) {
      for (let x = 23; x <= 45; x++) {
        const u = (x - cx) / 11;
        const arch = (1 - u * u) * -1.4;
        const ry = y + arch;
        if (ry < 19 || ry > 27.5) continue;
        const rib = Math.cos(u * 11);
        let l = 0.65 - u * 0.16 - (ry - 19) * 0.04 + rib * 0.18;
        if (ry > 26.2) {
          buf[y * N + x] = C.R2;
          continue;
        }
        buf[y * N + x] = l > 0.72 ? C.W4 : (l > 0.52 ? C.W3 : (l > 0.34 ? C.W2 : (l > 0.18 ? C.W1 : C.W0)));
      }
    }

    // Main plump red knit palm body
    for (let y = 27; y <= 52; y++) {
      for (let x = 22; x <= 46; x++) {
        const u = (x - cx) / 11.2;
        const v = (y - 38.5) / 12.6;
        const dist = u * u + v * v;
        if (y < 36) {
          if (Math.abs(u) > 0.94 + (y - 27) * 0.008) continue;
        } else if (dist > 1) {
          continue;
        }
        const z = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + (y >= 36 ? v * v : 0))));
        const knit = ((x + y) & 1) === 0 ? 0.05 : -0.04;
        let lum = 0.24 + 0.58 * (0.68 * z - 0.34 * u - 0.22 * v) + knit;
        if (y < 30) lum -= 0.16;
        buf[y * N + x] = pickRed(lum);
      }
    }

    // Cute tucked thumb facing inward
    const tx = cx + side * (-11.5);
    const ty = 37;
    for (let dy = -6; dy <= 7; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const u = (dx + side * dy * -0.25) / 4.2;
        const v = dy / 6.2;
        if (u * u + v * v <= 1) {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          let lum = 0.28 + 0.54 * (0.65 * z - 0.3 * u - 0.3 * v);
          if (((dx + dy) & 1) === 0) lum += 0.04;
          px(tx + dx, ty + dy, pickRed(lum));
        }
      }
    }

    // Subtle dark crease separating thumb from palm
    for (let i = 0; i <= 5; i++) {
      px(cx + side * -8, 34 + i, C.R0);
    }

    // Knitted snowflake pattern right on the back of each palm!
    drawSnowflake(cx + side * 1, 39);

    // Subtle decorative white knit dots near cuff edge
    for (let x = 25; x <= 43; x += 4) {
      px(x, 30, C.SN0);
    }

    // Crisp red mitten outline
    outlineAll(C.K);

    // Rotate cleanly around wrist pivot (34, 21) -> destination (pivotX, pivotY)
    const ca = Math.cos(angle), sa = Math.sin(angle);
    local.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const dx = x - pivotX, dy = y - pivotY;
        const sx = Math.round(34 + dx * ca + dy * sa);
        const sy = Math.round(21 - dx * sa + dy * ca);
        if (sx >= 3 && sx < N - 3 && sy >= 3 && sy < N - 3 && buf[sy * N + sx]) {
          local[y * N + x] = buf[sy * N + sx];
        }
      }
    }
    buf.set(prevBuf);
    for (let i = 0; i < N * N; i++) if (local[i]) buf[i] = local[i];
  }

  function drawCord(p0x, p0y, p2x, p2y, midY) {
    const midX = (p0x + p2x) * 0.5;
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const it = 1 - t;
      const x = it * it * p0x + 2 * it * t * midX + t * t * p2x;
      const y = it * it * p0y + 2 * it * t * midY + t * t * p2y;
      // Braided cord with alternating cream/tan twist
      const twist = ((i >> 2) & 1);
      px(x, y - 1, twist ? C.CD2 : C.CD1);
      px(x, y, twist ? C.CD1 : C.CD2);
      px(x, y + 1, C.CD0);
    }
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    const swL = Math.sin(a) * 0.12 - 0.14;
    const swR = Math.sin(a + 0.7) * 0.12 + 0.14;
    const lPx = 19 + Math.sin(a) * 1.1;
    const lPy = 24 + Math.cos(a) * 0.5;
    const rPx = 49 + Math.sin(a + 0.7) * 1.1;
    const rPy = 24 + Math.cos(a + 0.7) * 0.5;
    const cordTopY = 6.5 + Math.sin(a * 2) * 1.2;

    // Draw braided connecting string arched cleanly across the top
    const cordBuf = new Uint32Array(N * N);
    drawCord(lPx + 2, lPy, rPx - 2, rPy, cordTopY);
    outlineAll(C.K);
    cordBuf.set(buf);
    buf.set(cordBuf);

    // Draw left and right mittens swinging like cozy pendulums
    drawMitten(lPx, lPy, swL, -1);
    drawMitten(rPx, rPy, swR, 1);

    // Tiny cozy sparkle dot near the top winter cord arch
    const sp = f % 48;
    if (sp >= 16 && sp < 24) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][sp - 16];
      const sx = 34, sy = 10;
      buf[sy * N + sx] = C.W4;
      for (let k = 1; k <= r; k++) {
        if (sx - k >= 3) buf[sy * N + sx - k] = C.Y;
        if (sx + k < N - 3) buf[sy * N + sx + k] = C.Y;
        if (sy - k >= 3) buf[(sy - k) * N + sx] = C.Y;
        if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.Y;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_mittens_winter_16bit;
},
function(){
const cloth_knit_cardigan_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mark = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: rgb("#251728"),
    B0: rgb("#63432b"),
    B1: rgb("#8a6140"),
    B2: rgb("#b58960"),
    B3: rgb("#d6b186"),
    B4: rgb("#edd0aa"),
    B5: rgb("#fae7c8"),
    IN0: rgb("#422c1d"),
    IN1: rgb("#5c3f2a"),
    BN0: rgb("#381e12"),
    BN1: rgb("#63361f"),
    BN2: rgb("#945430"),
    BN3: rgb("#cf8b55"),
    BN4: rgb("#ffcf99"),
  };

  const BEIGE = [C.B0, C.B1, C.B2, C.B3, C.B4, C.B5];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  function pick(v) {
    return BEIGE[Math.max(0, Math.min(BEIGE.length - 1, Math.floor(v * BEIGE.length)))];
  }

  function polyFill(pts, fn) {
    let minY = N, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.max(3, Math.floor(minY)); y <= Math.min(N - 4, Math.ceil(maxY)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.round(xs[i]));
        const xb = Math.min(N - 4, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) {
          const c = fn(x, y);
          if (c) buf[y * N + x] = c;
        }
      }
    }
  }

  function outlineAll(col) {
    mark.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) mark[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (mark[i]) buf[i] = col;
  }

  function cableBump(x, y) {
    // Authentic braided cable-knit twist modulation for front wool panels
    const phase = (y * 0.65) % (Math.PI * 2);
    const wave = Math.sin(phase);
    const dx = x + wave * 1.1;
    const strand = Math.sin(dx * 1.25 + y * 0.45);
    return strand * 0.14;
  }

  function drawButton(bx, by) {
    px(bx - 1, by - 1, C.BN2); px(bx, by - 1, C.BN3); px(bx + 1, by - 1, C.BN1);
    px(bx - 1, by, C.BN3);     px(bx, by, C.BN2);     px(bx + 1, by, C.BN0);
    px(bx - 1, by + 1, C.BN1); px(bx, by + 1, C.BN0); px(bx + 1, by + 1, C.BN0);
    px(bx - 1, by - 1, C.BN4);
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    const slSway = Math.sin(a) * 1.3;
    const hemSway = (y) => {
      const t = Math.max(0, (y - 34) / 24);
      return t * t * Math.sin(a - 0.3) * 1.8;
    };

    // Long warm sleeves curving softly downward
    const leftSleeve = [
      [19, 13], [11, 18], [6 + slSway, 37], [8 + slSway, 52],
      [16 + slSway, 52], [18 + slSway, 39], [21, 27]
    ];
    const rightSleeve = [
      [49, 13], [57, 18], [61 + slSway, 37], [59 + slSway, 52],
      [51 + slSway, 52], [49 + slSway, 39], [47, 27]
    ];

    polyFill(leftSleeve, (x, y) => {
      const sx = x - slSway * ((y - 16) / 36);
      if (y >= 47) {
        const rib = ((x & 1) === 0) ? 0.14 : -0.14;
        return pick(0.56 + rib - (y - 47) * 0.05);
      }
      const u = (sx - 13) / 7;
      let lum = 0.72 - u * u * 0.24 - (y - 14) * 0.008;
      if (Math.abs(u) < 0.45) lum += cableBump(sx, y) * 0.8;
      return pick(lum);
    });
    polyFill(rightSleeve, (x, y) => {
      const sx = x - slSway * ((y - 16) / 36);
      if (y >= 47) {
        const rib = ((x & 1) === 0) ? 0.12 : -0.14;
        return pick(0.42 + rib - (y - 47) * 0.05);
      }
      const u = (sx - 55) / 7;
      let lum = 0.54 - u * u * 0.25 - (y - 14) * 0.008;
      if (Math.abs(u) < 0.45) lum += cableBump(sx, y) * 0.8;
      return pick(lum);
    });

    // Main cardigan torso body
    const hemL = 56 + Math.round(Math.sin(a) * 1.1);
    const hemR = 56 + Math.round(Math.sin(a + 1.0) * 1.1);
    const torso = [
      [25, 10], [43, 10], [50, 14], [48, 28],
      [49 + hemSway(56), hemR], [35 + hemSway(56), 57],
      [33 + hemSway(56), 57], [19 + hemSway(56), hemL],
      [20, 28], [18, 14]
    ];

    polyFill(torso, (x, y) => {
      const sx = x - hemSway(y);
      const u = (sx - 34) / 15;
      const v = (y - 10) / 47;
      // Ribbed bottom hem
      if (y >= 52) {
        const rib = (x % 3 === 0) ? -0.16 : (x % 3 === 1 ? 0.12 : 0);
        return pick(0.54 - u * 0.16 + rib - (y - 52) * 0.04);
      }
      let lum = 0.68 - u * 0.18 - u * u * 0.16 - v * 0.08;
      // Prominent vertical cable-knit columns on both left and right panels!
      if ((sx >= 23 && sx <= 29) || (sx >= 39 && sx <= 45)) {
        lum += cableBump(sx, y) * 1.25;
      } else {
        // Vertical fine purl rib texture everywhere else
        if (((Math.round(sx) & 1) === 0)) lum -= 0.05;
      }
      // Subtle seam grooves flanking cable columns
      if (Math.round(sx) === 22 || Math.round(sx) === 30 || Math.round(sx) === 38 || Math.round(sx) === 46) {
        lum -= 0.14;
      }
      // Armpit fold shadows
      if (y > 22 && y < 32) {
        if (sx < 23) lum -= (23 - sx) * 0.06;
        if (sx > 45) lum -= (sx - 45) * 0.08;
      }
      return pick(lum);
    });

    // Ribbed cuff separator lines
    for (let x = Math.round(8 + slSway); x <= Math.round(16 + slSway); x++) px(x, 47, C.B0);
    for (let x = Math.round(51 + slSway); x <= Math.round(59 + slSway); x++) px(x, 47, C.B0);

    // Cute front patch pockets on both sides!
    for (const side of [-1, 1]) {
      const px0 = side < 0 ? 22 : 39;
      const dx = Math.round(hemSway(45));
      for (let y = 41; y <= 49; y++) {
        for (let x = px0; x <= px0 + 6; x++) {
          if (y === 41) px(x + dx, y, (x & 1) ? C.B5 : C.B3);
          else if (y === 42) px(x + dx, y, C.B1);
          else if (y === 49) px(x + dx, y, C.B0);
          else px(x + dx, y, pick((side < 0 ? 0.62 : 0.48) + ((x & 1) ? 0.05 : -0.05)));
        }
      }
      for (let y = 42; y <= 49; y++) {
        px(px0 - 1 + dx, y, C.B0);
        px(px0 + 7 + dx, y, C.B0);
      }
    }

    // Center V-neck opening dark back interior
    for (let y = 10; y <= 24; y++) {
      const t = (y - 10) / 14;
      const hw = 7.5 * (1 - t);
      for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
        buf[y * N + x] = y < 14 ? C.IN0 : C.IN1;
      }
    }

    // Chunky ribbed V-neck & center button placket
    for (let y = 10; y <= 25; y++) {
      const t = (y - 10) / 15;
      const lx = Math.round(25.5 + t * 7);
      const rx = Math.round(42.5 - t * 7);
      for (let w = 0; w < 3; w++) {
        px(lx - w, y, w === 1 ? C.B4 : (w === 0 ? C.B0 : C.B2));
        px(rx + w, y, w === 1 ? C.B3 : (w === 0 ? C.B0 : C.B1));
      }
    }
    for (let y = 24; y <= 56; y++) {
      const dx = hemSway(y);
      px(32 + dx, y, C.B0);
      px(33 + dx, y, C.B3);
      px(34 + dx, y, C.B4);
      px(35 + dx, y, C.B2);
      px(36 + dx, y, C.B0);
    }

    // Cute glossy round wooden brown buttons down front placket!
    for (const by of [28, 36, 44, 51]) {
      drawButton(Math.round(34 + hemSway(by)), by);
    }

    // Shoulder seams
    for (let y = 14; y <= 28; y++) {
      px(20, y, C.B1);
      px(48, y, C.B0);
    }

    // Back collar inner curve top
    for (let x = 27; x <= 41; x++) {
      const u = (x - 34) / 7;
      px(x, Math.round(11 + u * u * 1.4), C.B2);
    }

    outlineAll(C.K);

    // Subtle tiny glint on top wooden button
    const sp = f % 48;
    if (sp >= 14 && sp < 21) {
      const r = [0, 1, 2, 1, 1, 0, 0][sp - 14];
      const sx = Math.round(33 + hemSway(28)), sy = 27;
      buf[sy * N + sx] = C.B5;
      for (let k = 1; k <= r; k++) {
        if (sx - k >= 3) buf[sy * N + sx - k] = C.BN4;
        if (sx + k < N - 3) buf[sy * N + sx + k] = C.BN4;
        if (sy - k >= 3) buf[(sy - k) * N + sx] = C.BN4;
        if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.BN4;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_knit_cardigan_16bit;
}
]);
