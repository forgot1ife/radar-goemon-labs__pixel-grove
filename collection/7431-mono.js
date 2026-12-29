window.pixelBatch("7431-mono",[
function(){
const enamel_badge_compass_rose_mono = (() => {
  // 八芒星が輝く七宝羅針盤バッジ 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi > N - 5 || yi > N - 5 || !c) return;
    cur[yi * N + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), y0 = Math.max(3, by0 - thick);
    const x1 = Math.min(N - 4, bx1 + thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * N + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
          continue;
        }
        let hit = false;
        for (let r = 1; r <= thick && !hit; r++) {
          if (temp[idx - r] || temp[idx + r] || temp[idx - r * N] || temp[idx + r * N]) hit = true;
        }
        if (hit) main[idx] = K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const CX = 78, CY = 75.5;
  const R_OUT = 59.5;
  const DIAL_R = 42.5;

  // Pre-bake outer knurled bezel, 3D rim thickness, and enamel degree ring
  const bezelBuf = new Uint32Array(N * N);
  main.fill(0);
  part(() => {
    // 3D bottom rim thickness
    for (let y = 16; y <= 142; y++) {
      for (let x = 16; x <= 142; x++) {
        const d = Math.hypot(x - CX, y - (CY + 5.2));
        if (d <= R_OUT - 0.3 && d >= 44) {
          const ang = Math.atan2(y - CY, x - CX);
          const lum = 0.25 + 0.38 * Math.cos(ang - 2.3);
          px(x, y, bayer(x, y) < (1 - lum) ? K : W);
        }
      }
    }
    // Outer knurled brass bezel + ivory degree ring
    for (let y = 14; y <= 138; y++) {
      for (let x = 14; x <= 138; x++) {
        const dx = x - CX, dy = y - CY;
        const d = Math.hypot(dx, dy);
        if (d > R_OUT) continue;
        const ang = Math.atan2(dy, dx);
        const light = 0.52 - 0.36 * (dx / R_OUT) - 0.36 * (dy / R_OUT);
        if (d > 52.0) {
          // Knurled metal bezel ring with radial engraving ticks
          const flute = Math.sin(ang * 28) > 0.22 ? 0.2 : -0.18;
          const rimSh = d > R_OUT - 2.2 ? -0.35 : 0;
          const lum = clamp(light + flute + rimSh, 0.08, 0.96);
          if (Math.abs(d - 52.8) < 0.7) px(x, y, K);
          else px(x, y, bayer(x, y) < (1 - lum) ? K : W);
        } else if (d > 49.4) {
          px(x, y, K);
        } else if (d > 44.2) {
          // Crisp ivory enamel tick ring (32 fine divisions)
          const major = Math.abs(Math.sin(ang * 8)) < 0.08;
          const minor = Math.abs(Math.sin(ang * 16)) < 0.06 && d > 46.8;
          const card = Math.abs(Math.sin(ang * 2)) < 0.06;
          if (card || major || minor) px(x, y, K);
          else px(x, y, light > 0.42 ? W : (bayer(x, y) < 0.14 ? K : W));
        } else if (d > DIAL_R) {
          px(x, y, K);
        } else {
          px(x, y, K);
        }
      }
    }
    // Bright top-left engraved bezel specular arc
    for (let i = 0; i < 42; i++) {
      const a = Math.PI * 1.04 + i * 0.032;
      px(CX + Math.cos(a) * 55.2, CY + Math.sin(a) * 55.2, W);
      px(CX + Math.cos(a) * 56.2, CY + Math.sin(a) * 56.2, W);
    }
    // North marker triangular enamel emblem at top rim
    poly([[CX, CY - 51.6], [CX - 6.8, CY - 44.8], [CX + 6.8, CY - 44.8]], K);
    poly([[CX, CY - 49.4], [CX - 4.0, CY - 45.6], [CX + 4.0, CY - 45.6]], W);
    // Cardinal decorative beads (E, S, W)
    const beads = [[CX + 46.8, CY], [CX, CY + 46.8], [CX - 46.8, CY]];
    for (let i = 0; i < beads.length; i++) {
      const bx = beads[i][0], by = beads[i][1];
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) <= 2.2) px(bx + dx, by + dy, dx + dy < 0.5 ? W : K);
        }
      }
    }
  }, 3);
  bezelBuf.set(main);

  function sparkle(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const c = Math.max(1, Math.floor(r * 0.25));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) px(cx + dx, cy + dy, W);
    }, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sweep = -65 + (f / 48) * 205;
    main.set(bezelBuf);

    // Dark enameled cloisonné dial with sweeping glossy diagonal sheen
    cur = main;
    for (let dy = -43; dy <= 43; dy++) {
      for (let dx = -43; dx <= 43; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > DIAL_R) continue;
        const x = Math.round(CX + dx), y = Math.round(CY + dy);
        const radLight = (1 - d / DIAL_R) * 0.34;
        const diag = dx * 0.78 + dy * 0.62;
        const gloss = Math.exp(-Math.pow((diag - sweep + 40) / 10.5, 2)) * 0.6;
        let lum = 0.16 + radLight + gloss;
        if (Math.abs(d - 32.5) < 0.85 || Math.abs(d - 22.0) < 0.65) {
          main[y * N + x] = W;
        } else {
          main[y * N + x] = bayer(x, y) < (1 - clamp(lum, 0.08, 0.94)) ? K : W;
        }
      }
    }

    // 4 intercardinal minor star rays (NE, SE, SW, NW)
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + i * Math.PI / 2;
      const tx = CX + Math.cos(a) * 33.5, ty = CY + Math.sin(a) * 33.5;
      const s1x = CX + Math.cos(a - Math.PI / 4) * 8.6, s1y = CY + Math.sin(a - Math.PI / 4) * 8.6;
      const s2x = CX + Math.cos(a + Math.PI / 4) * 8.6, s2y = CY + Math.sin(a + Math.PI / 4) * 8.6;
      poly([[CX, CY], [tx, ty], [s1x, s1y]], (x, y) => (bayer(x, y) < 0.22 ? K : W));
      poly([[CX, CY], [tx, ty], [s2x, s2y]], (x, y) => (bayer(x, y) < 0.72 ? K : W));
      line(CX, CY, tx, ty, K);
      line(s1x, s1y, tx, ty, K);
      line(s2x, s2y, tx, ty, K);
    }

    // 4 dramatic cardinal star points (N, E, S, W) faceted in bold woodcut contrast
    for (let i = 0; i < 4; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 2;
      const tx = CX + Math.cos(a) * 42.0, ty = CY + Math.sin(a) * 42.0;
      const s1x = CX + Math.cos(a - Math.PI / 4) * 11.4, s1y = CY + Math.sin(a - Math.PI / 4) * 11.4;
      const s2x = CX + Math.cos(a + Math.PI / 4) * 11.4, s2y = CY + Math.sin(a + Math.PI / 4) * 11.4;
      poly([[CX, CY], [tx, ty], [s1x, s1y]], W);
      poly([[CX, CY], [tx, ty], [s2x, s2y]], (x, y) => (((x + y) & 3) === 0 ? W : K));
      line(CX, CY, tx, ty, K);
      line(s1x, s1y, tx, ty, K);
      line(s2x, s2y, tx, ty, K);
    }

    // Gently oscillating central compass needle with crisp ink halo
    const na = -Math.PI / 2 + Math.sin(ph) * 0.24 + Math.sin(ph * 3) * 0.05;
    const nx = Math.cos(na), ny = Math.sin(na);
    const pxv = -ny, pyv = nx;
    part(() => {
      // North half blade (bright sunlit + dark engraved facet)
      poly([
        [CX + nx * 36.5, CY + ny * 36.5],
        [CX + pxv * 6.8, CY + pyv * 6.8],
        [CX, CY]
      ], (x, y) => (bayer(x, y) < 0.35 ? K : W));
      poly([
        [CX + nx * 36.5, CY + ny * 36.5],
        [CX - pxv * 6.8, CY - pyv * 6.8],
        [CX, CY]
      ], W);
      // South half blade
      poly([
        [CX - nx * 32.0, CY - ny * 32.0],
        [CX + pxv * 6.2, CY + pyv * 6.2],
        [CX, CY]
      ], (x, y) => (bayer(x, y) < 0.78 ? K : W));
      poly([
        [CX - nx * 32.0, CY - ny * 32.0],
        [CX - pxv * 6.2, CY - pyv * 6.2],
        [CX, CY]
      ], (x, y) => (bayer(x, y) < 0.25 ? K : W));
      line(CX - nx * 32.0, CY - ny * 32.0, CX + nx * 36.5, CY + ny * 36.5, K);
      // Central domed brass pivot pin
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 7.0) {
            let c;
            if (d > 5.8) c = K;
            else if (d < 2.6 || dx + dy < -1.8) c = W;
            else c = bayer(CX + dx, CY + dy) < (0.35 + (dx + dy) * 0.06) ? K : W;
            px(CX + dx, CY + dy, c);
          }
        }
      }
    }, 2);

    // Sequential glints circling the 8 star points
    const active = Math.floor(f / 6) % 8;
    const sub = f % 6;
    const rads = [0, 4, 7, 6, 3, 0][sub];
    if (rads >= 2) {
      const a = -Math.PI / 2 + active * Math.PI / 4;
      const len = (active & 1) === 0 ? 42.0 : 33.5;
      sparkle(CX + Math.cos(a) * len, CY + Math.sin(a) * len, rads);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return enamel_badge_compass_rose_mono;
},
function(){
const harbor_net_mending_loft_mono = (() => {
  // 漁網が干された港の赤い網小屋 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi > N - 5 || yi > N - 5 || !c) return;
    cur[yi * N + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const xx = x + i, yy = y + j;
        px(xx, yy, typeof fn === "function" ? fn(xx, yy, i, j) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(fn, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), y0 = Math.max(3, by0 - thick);
    const x1 = Math.min(N - 4, bx1 + thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * N + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
          continue;
        }
        let hit = false;
        for (let r = 1; r <= thick && !hit; r++) {
          if (temp[idx - r] || temp[idx + r] || temp[idx - r * N] || temp[idx + r * N]) hit = true;
        }
        if (hit) main[idx] = K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Pre-bake static wooden loft, wharf pilings, roof shingles, and net rack
  const staticBuf = new Uint32Array(N * N);
  main.fill(0);

  // Wharf deck and support pilings
  part(() => {
    rect(14, 122, 126, 7, (x, y) => {
      if (y === 122) return W;
      if (y === 128) return K;
      if ((x % 14) === 0) return K;
      return bayer(x, y) < 0.34 ? K : W;
    });
    const piles = [22, 50, 78, 106, 129];
    for (let i = 0; i < piles.length; i++) {
      const px0 = piles[i];
      rect(px0, 129, 7, 10, (x, y) => {
        if (x === px0) return W;
        if (x >= px0 + 5) return K;
        return bayer(x, y) < 0.56 ? K : W;
      });
    }
  }, 3);

  // Main two-story vertical clapboard harbor building
  part(() => {
    // Gable front wall
    poly([[23, 55], [57, 23], [90, 55], [90, 122], [23, 122]], (x, y) => {
      const seam = (x % 7) === 0;
      if (seam) return K;
      const lit = x > 74 ? 0.52 : y < 48 ? 0.24 : x < 42 ? 0.28 : 0.38;
      return bayer(x, y) < lit ? K : W;
    });
    // Crisp white corner vertical trim boards
    rect(23, 55, 5, 67, (x) => (x === 27 ? K : W));
    rect(85, 55, 5, 67, (x, y) => (x === 85 ? K : (bayer(x, y) < 0.14 ? K : W)));
    // Middle story horizontal trim band
    rect(23, 85, 67, 5, (x, y) => (y === 85 ? W : y === 89 ? K : (bayer(x, y) < 0.16 ? K : W)));

    // Overlapping slate gable roof
    poly([[14, 58], [57, 19], [99, 58], [92, 61], [57, 28], [21, 61]], (x, y) => {
      const row = y % 6;
      const dx = x - 57;
      if (row === 0) return K;
      const shingle = (x + (Math.floor(y / 6) & 1) * 5) % 9 === 0;
      if (shingle) return K;
      return dx < 0 ? (row === 1 ? W : (bayer(x, y) < 0.42 ? K : W)) : (bayer(x, y) < 0.68 ? K : W);
    });
    // Crisp white bargeboard fascia edges
    line(21, 58, 57, 25, W, 2);
    line(92, 58, 57, 25, W, 2);
    // Pulley beam housing under peak
    rect(55, 34, 5, 7, K);

    // Upper loft loading shutter & bright glass panes
    rect(46, 51, 22, 27, W);
    rect(48, 53, 18, 23, K);
    rect(50, 55, 14, 19, (x, y) => {
      if (x === 56 || x === 57 || y === 64) return K;
      if (x < 56 && y < 64) return W;
      return bayer(x, y) < 0.16 ? K : W;
    });
    line(46, 51, 68, 51, K);
    line(46, 78, 68, 78, K);

    // First-floor plank door (left)
    rect(32, 95, 20, 27, W);
    rect(34, 97, 16, 25, (x, y) => {
      if (x === 41 || y === 97) return K;
      if ((x % 4) === 0) return K;
      return bayer(x, y) < 0.44 ? K : W;
    });
    rect(45, 110, 3, 3, W);

    // First-floor bright four-pane glass frame (right)
    rect(59, 97, 19, 16, W);
    rect(61, 99, 15, 12, (x, y) => {
      if (x === 68 || y === 104 || y === 105) return K;
      return x < 68 && y < 104 ? W : (bayer(x, y) < 0.18 ? K : W);
    });
    rect(59, 113, 19, 2, K);

    // Coiled mooring rope beside left doorway
    rect(16, 113, 9, 9, (x, y) => ((y & 1) === 0 ? W : (bayer(x, y) < 0.48 ? K : W)));
  }, 3);

  // Side timber drying frame for fishing net
  part(() => {
    rect(90, 60, 44, 5, (x, y) => (y === 60 ? W : y === 64 ? K : (bayer(x, y) < 0.36 ? K : W)));
    rect(129, 60, 5, 62, (x, y) => (x === 129 ? W : x === 133 ? K : (bayer(x, y) < 0.48 ? K : W)));
    line(90, 76, 105, 61, K, 2);
    line(90, 77, 105, 62, W, 1);
  }, 2);

  staticBuf.set(main);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    main.set(staticBuf);

    // Swinging pulley rope hanging from loft gable
    const rsw = Math.sin(ph) * 2.5;
    part(() => {
      line(57, 41, 57 + rsw, 49, K, 1);
      px(57 + rsw, 48, W);
      px(57 + rsw, 49, W);
    }, 1);

    // Billowing airy fishing net swaying in the sea breeze (drawn directly so holes stay clean & transparent!)
    cur = main;
    const topY = 65;
    const netH = 48;
    for (let row = 0; row <= netH; row++) {
      const t = row / netH;
      const sway = Math.sin(ph - t * 2.2) * (2.6 + t * 11.5) + t * 4.5;
      const leftX = 91 + sway * 0.65;
      const rightX = 129 + sway * 0.92 - t * 2.8;
      const y = topY + row;
      const shiftX = Math.round(sway * 0.85);
      for (let x = Math.round(leftX); x <= Math.round(rightX); x++) {
        const d1 = (((x - shiftX) + row) % 10 + 10) % 10;
        const d2 = (((x - shiftX) - row) % 10 + 10) % 10;
        const border = row === 0 || row === 1 || row === netH || row === netH - 1 || x <= leftX + 1.4 || x >= rightX - 1.4;
        const thread = d1 === 0 || d2 === 0;
        const highlight = d1 === 1 || d2 === 1;
        const knot = d1 <= 1 && d2 <= 1;
        if (border) {
          px(x, y, row === 0 ? W : K);
        } else if (knot) {
          px(x, y, d1 === 0 && d2 === 0 ? W : K);
        } else if (thread) {
          px(x, y, K);
        } else if (highlight && t < 0.85 && Math.sin(((x - leftX) / Math.max(8, rightX - leftX)) * Math.PI * 2 + ph) > -0.2) {
          px(x, y, W);
        }
      }
    }
    // Four round black-outlined white cork floats along top crossbar rope
    const floats = [97, 107, 117, 127];
    for (let i = 0; i < floats.length; i++) {
      const fx = Math.round(floats[i]);
      const fy = Math.round(64 + Math.sin(ph + fx * 0.14) * 1.0);
      part(() => {
        rect(fx - 2, fy - 2, 5, 4, (x, y) => (y <= fy ? W : K));
      }, 1);
    }

    // Small roof mast & fluttering harbor pennant flag
    part(() => {
      rect(78, 22, 2, 16, K);
      const fl = Math.sin(ph * 2) * 3.0;
      poly([
        [80, 22],
        [93, 24 + fl * 0.7],
        [80, 28 + fl * 0.2]
      ], (x, y) => ((x + y) & 2) === 0 ? W : K);
    }, 1);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return harbor_net_mending_loft_mono;
},
function(){
const domino_bridge_cascade_mono = (() => {
  // アーチ橋を渡る虹色ドミノ 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi > N - 5 || yi > N - 5 || !c) return;
    cur[yi * N + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const xx = x + i, yy = y + j;
        px(xx, yy, typeof fn === "function" ? fn(xx, yy) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), y0 = Math.max(3, by0 - thick);
    const x1 = Math.min(N - 4, bx1 + thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * N + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
          continue;
        }
        let hit = false;
        for (let r = 1; r <= thick && !hit; r++) {
          if (temp[idx - r] || temp[idx + r] || temp[idx - r * N] || temp[idx + r * N]) hit = true;
        }
        if (hit) main[idx] = K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function bridgeY(x) {
    const u = (x - 78) / 52;
    return 76 + u * u * 24.5;
  }
  function bridgeSlope(x) {
    return (2 * (x - 78) / (52 * 52)) * 24.5;
  }
  function easeOutCubic(t) {
    const u = 1 - Math.max(0, Math.min(1, t));
    return 1 - u * u * u;
  }

  // Distinct woodcut pattern for each of the 7 rainbow domino tiles
  function dominoFace(idx, x, y) {
    switch (idx) {
      case 0: return W;
      case 1: return (y & 3) === 0 ? K : W;
      case 2: return bayer(x, y) < 0.25 ? K : W;
      case 3: return ((x + y) % 4) === 0 ? K : W;
      case 4: return bayer(x, y) < 0.48 ? K : W;
      case 5: return ((x + y) % 4 === 0 || (x - y + 200) % 5 === 0) ? K : W;
      default: return bayer(x, y) < 0.78 ? K : W;
    }
  }

  // Pre-bake static wooden arch bridge and masonry stone abutments
  const bridgeBuf = new Uint32Array(N * N);
  main.fill(0);
  part(() => {
    // Left & right masonry stone block abutments
    for (const side of [0, 1]) {
      const x0 = side === 0 ? 22 : 118;
      rect(x0, 98, 16, 28, (x, y) => {
        const row = Math.floor((y - 98) / 7);
        if ((y - 98) % 7 === 0) return K;
        if ((x - x0 + (row & 1) * 4) % 8 === 0) return K;
        return bayer(x, y) < (side === 0 ? 0.34 : 0.56) ? K : W;
      });
      rect(x0, 98, 16, 4, W);
    }
    // Curved wooden arch deck & side fascia
    for (let x = 24; x <= 131; x++) {
      const topY = bridgeY(x);
      const u = (x - 78) / 52;
      const archBot = 93 + u * u * 34;
      const thick = x < 34 || x > 121 ? 109 : archBot;
      for (let y = Math.round(topY); y <= Math.min(125, Math.round(thick)); y++) {
        const dy = y - topY;
        if (dy < 3.4) px(x, y, W);
        else if (dy < 5.0) px(x, y, K);
        else if (y > thick - 3.6) px(x, y, K);
        else if (x % 11 === 0) px(x, y, K);
        else px(x, y, bayer(x, y) < (dy < 12 ? 0.34 : 0.56) ? K : W);
      }
    }
    // Vertical timber latticework posts underneath deck
    for (let x = 39; x <= 117; x += 13) {
      const ty = bridgeY(x) + 6;
      const u = (x - 78) / 52;
      const by = 93 + u * u * 34;
      for (let y = Math.round(ty); y <= Math.round(by); y++) {
        px(x, y, K);
        px(x + 1, y, W);
        px(x + 2, y, W);
        px(x + 3, y, K);
      }
    }
    // Finial handrail posts at left & right bridge ends
    const endXs = [26, 129];
    for (let i = 0; i < endXs.length; i++) {
      const px0 = endXs[i];
      const py0 = Math.round(bridgeY(px0));
      rect(px0 - 3, py0 - 12, 7, 13, (x) => (x < px0 + 1 ? W : K));
      rect(px0 - 2, py0 - 15, 5, 3, W);
    }
  }, 3);
  bridgeBuf.set(main);

  function sparkle(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const c = Math.max(1, Math.floor(r * 0.25));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) px(cx + dx, cy + dy, W);
    }, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);

    // 7 patterned domino tiles cascading left-to-right across the arch
    for (let i = 0; i < 7; i++) {
      const dx = 35 + i * 14.3;
      const by = bridgeY(dx);
      const slopeAng = Math.atan(bridgeSlope(dx));

      const fallStart = i * 3.1;
      const riseStart = 30 + i * 1.9;
      let tilt = 0;
      let glow = 0;
      if (f >= fallStart && f < riseStart) {
        const k = (f - fallStart) / 6.0;
        tilt = easeOutCubic(k) * 0.94;
        if (k < 1.2) glow = 1 - Math.abs(k - 0.5) / 0.7;
      } else if (f >= riseStart) {
        const k = (f - riseStart) / 5.0;
        tilt = (1 - easeOutCubic(k)) * 0.94;
      }
      if (i === 6 && tilt > 0.85) tilt = 1.0;

      const ang = slopeAng * 0.36 + tilt;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const rot = (u, v) => [dx + u * ca - v * sa, by - 2 + u * sa + v * ca];

      part(() => {
        const h = 34, w = 9.0;
        // 3D shaded left thickness edge
        poly([rot(-w * 0.5 - 2.8, 0), rot(-w * 0.5, 0), rot(-w * 0.5, -h), rot(-w * 0.5 - 2.8, -h)], K);
        // Main patterned front tile face
        poly([rot(-w * 0.5, 0), rot(w * 0.5, 0), rot(w * 0.5, -h), rot(-w * 0.5, -h)], (x, y) => dominoFace(i, x, y));
        // Sunlit top bevel flash
        poly([rot(-w * 0.5, -h), rot(w * 0.5, -h), rot(w * 0.5, -h + 5.0), rot(-w * 0.5, -h + 5.0)], glow > 0.3 ? W : (i >= 4 ? W : dominoFace(i, Math.round(dx), Math.round(by - h))));
        // Crisp contrasting pips (black on light tiles, ink-rimmed white on dark tiles)
        const darkTile = i >= 4;
        const pipSpots = [rot(0, -h * 0.74), rot(0, -h * 0.5), rot(0, -h * 0.24)];
        for (let p = 0; p < pipSpots.length; p++) {
          const pp = pipSpots[p];
          if (darkTile) {
            rect(Math.round(pp[0]) - 2, Math.round(pp[1]) - 2, 5, 5, K);
            rect(Math.round(pp[0]) - 1, Math.round(pp[1]) - 1, 3, 3, W);
          } else {
            rect(Math.round(pp[0]) - 1, Math.round(pp[1]) - 1, 3, 3, K);
          }
        }
      }, 1);

      // Ink-outlined burst star flying off each toppling domino
      if (glow > 0.22) {
        const sp = rot(0, -hTopOffset(glow));
        sparkle(sp[0], sp[1], 3 + Math.round(glow * 5));
      }
    }

    // Composite baked wooden arch bridge over tile feet for crisp grounding
    for (let i = 0; i < bridgeBuf.length; i++) {
      if (bridgeBuf[i]) main[i] = bridgeBuf[i];
    }

    // Traveling cascade wave spark arcing above the bridge
    if (f < 32) {
      const waveX = 33 + (f / 32) * 89;
      const wy = bridgeY(waveX) - 43;
      sparkle(waveX, wy, 5);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  function hTopOffset(glow) {
    return 39 + glow * 6.5;
  }
})();
return domino_bridge_cascade_mono;
},
function(){
const optical_fiber_bend_lab_mono = (() => {
  // 曲がった管を光が進む全反射実験 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi > N - 5 || yi > N - 5 || !c) return;
    cur[yi * N + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const xx = x + i, yy = y + j;
        px(xx, yy, typeof fn === "function" ? fn(xx, yy) : fn);
      }
    }
  }
  function line(x0, y0, x1, y1, c, r = 0) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (r <= 0) px(x, y, c);
      else {
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= r * r + 0.5) px(x + dx, y + dy, c);
          }
        }
      }
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), y0 = Math.max(3, by0 - thick);
    const x1 = Math.min(N - 4, bx1 + thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * N + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
          continue;
        }
        let hit = false;
        for (let r = 1; r <= thick && !hit; r++) {
          if (temp[idx - r] || temp[idx + r] || temp[idx - r * N] || temp[idx + r * N]) hit = true;
        }
        if (hit) main[idx] = K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Semicircular clear bent acrylic tube (outer span 124px + clamps/base 130px!)
  const CX = 78, CY = 104, RIN = 35, ROUT = 61;
  const bouncePts = [
    [30.5, 104],
    [22.5, 79.5],
    [50.0, 81.2],
    [53.8, 49.0],
    [78.0, 69.0],
    [102.2, 49.0],
    [106.0, 81.2],
    [133.5, 79.5],
    [125.5, 104]
  ];
  const segLens = [];
  let totalLen = 0;
  for (let i = 0; i < bouncePts.length - 1; i++) {
    const L = Math.hypot(bouncePts[i + 1][0] - bouncePts[i][0], bouncePts[i + 1][1] - bouncePts[i][1]);
    segLens.push(L);
    totalLen += L;
  }
  function samplePath(s) {
    let rem = s;
    for (let i = 0; i < segLens.length; i++) {
      if (rem <= segLens[i] || i === segLens.length - 1) {
        const t = Math.max(0, Math.min(1, rem / segLens[i]));
        return [
          bouncePts[i][0] + (bouncePts[i + 1][0] - bouncePts[i][0]) * t,
          bouncePts[i][1] + (bouncePts[i + 1][1] - bouncePts[i][1]) * t
        ];
      }
      rem -= segLens[i];
    }
    return bouncePts[0];
  }

  // Pre-bake baseplate, laser box, receiver box, glass acrylic arch & support rings
  const staticBuf = new Uint32Array(N * N);
  main.fill(0);
  part(() => {
    // Optical bench metal baseplate
    rect(14, 122, 128, 10, (x, y) => {
      if (y <= 123) return W;
      if (y >= 130) return K;
      return bayer(x, y) < 0.62 ? K : W;
    });
    // Left laser emitter chassis
    rect(16, 102, 32, 20, (x, y) => {
      if (y <= 103) return W;
      if (y >= 120) return K;
      return bayer(x, y) < 0.5 ? K : W;
    });
    // Emitter vent lines & power lamp housing
    rect(23, 109, 7, 7, K);
    rect(24, 110, 5, 5, W);
    rect(25, 111, 2, 2, K);
    rect(34, 109, 10, 2, K);
    rect(34, 114, 10, 2, K);

    // Right photodetector housing
    rect(108, 102, 32, 20, (x, y) => {
      if (y <= 103) return W;
      if (y >= 120) return K;
      return bayer(x, y) < 0.5 ? K : W;
    });
    rect(114, 109, 20, 7, K);
  }, 3);

  part(() => {
    // Clear curved acrylic tube with glassy woodcut bevels
    for (let y = 40; y <= 104; y++) {
      for (let x = 14; x <= 142; x++) {
        const d = Math.hypot(x - CX, y - CY);
        if (d < RIN || d > ROUT) continue;
        const u = (d - RIN) / (ROUT - RIN);
        let col;
        if (u < 0.1 || u > 0.9) col = W;
        else if (u > 0.7 && u < 0.8) col = W;
        else if (u < 0.24) col = bayer(x, y) < 0.16 ? K : W;
        else if (u > 0.42 && u < 0.56) col = bayer(x, y) < 0.46 ? K : W;
        else col = bayer(x, y) < 0.28 ? K : W;
        px(x, y, col);
      }
    }
    // Engraved inner glass rim lines
    for (let a = 180; a <= 360; a += 0.6) {
      const r = a * Math.PI / 180;
      px(CX + Math.cos(r) * (RIN + 1), CY + Math.sin(r) * (RIN + 1), K);
      px(CX + Math.cos(r) * (ROUT - 1), CY + Math.sin(r) * (ROUT - 1), K);
    }
    // Twin metallic support clamp collars
    const clampAngles = [Math.PI * 1.17, Math.PI * 1.83];
    for (let c = 0; c < clampAngles.length; c++) {
      const ca = Math.cos(clampAngles[c]), sa = Math.sin(clampAngles[c]);
      const nx = -sa, ny = ca;
      for (let r = RIN - 2; r <= ROUT + 2; r += 0.7) {
        for (let w = -3; w <= 3; w++) {
          px(CX + ca * r + nx * w, CY + sa * r + ny * w, Math.abs(w) === 3 ? K : (w < 0 ? W : (bayer(Math.round(r), w + 3) < 0.5 ? K : W)));
        }
      }
    }
    // Subtle constant zigzag internal-reflection beam guide lines
    for (let i = 0; i < bouncePts.length - 1; i++) {
      line(bouncePts[i][0], bouncePts[i][1], bouncePts[i + 1][0], bouncePts[i + 1][1], K, 2);
      line(bouncePts[i][0], bouncePts[i][1], bouncePts[i + 1][0], bouncePts[i + 1][1], W, 0);
    }
  }, 3);
  staticBuf.set(main);

  function sparkle(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const c = Math.max(1, Math.floor(r * 0.25));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) px(cx + dx, cy + dy, W);
    }, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const prog = (f / 48) * (totalLen + 52);
    main.set(staticBuf);

    // Photodetector port indicator lights up brightly when beam arrives
    const detectorHit = prog > totalLen - 12 && prog < totalLen + 26;
    cur = main;
    rect(116, 111, 16, 3, detectorHit ? W : ((x, y) => (bayer(x, y) < 0.65 ? K : W)));

    // Racing total-internal-reflection light comet with crisp dark rim & blazing white core
    part(() => {
      for (let k = 0; k < 44; k++) {
        const sp = prog - k * 2.1;
        if (sp < 0 || sp > totalLen) continue;
        const pt = samplePath(sp);
        if (k < 6) {
          line(pt[0], pt[1], pt[0], pt[1], W, 3);
        } else if (k < 18) {
          line(pt[0], pt[1], pt[0], pt[1], W, 2);
        } else if (k < 30) {
          line(pt[0], pt[1], pt[0], pt[1], W, 1);
        } else if ((k & 1) === 0) {
          px(pt[0], pt[1], W);
        }
      }
    }, 1);

    // Crisp wall-bounce flash stars at each reflection point
    let acc = 0;
    for (let i = 1; i < bouncePts.length - 1; i++) {
      acc += segLens[i - 1];
      const dist = Math.abs(prog - acc);
      if (dist < 18) {
        const bp = bouncePts[i];
        const r = Math.round(7 * (1 - dist / 18) + 2);
        sparkle(bp[0], bp[1], r);
      }
    }

    // Exit burst flash at right detector port
    if (prog > totalLen - 10 && prog < totalLen + 32) {
      const r = prog < totalLen + 8 ? 8 : 5;
      sparkle(125, 102, r);
    }

    // Gentle top glint on outer glass arch
    const sTop = (f + 12) % 48;
    if (sTop < 10) {
      const r = [0, 3, 5, 6, 5, 4, 2, 1, 0, 0][sTop];
      if (r >= 2) sparkle(78, 36, r);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return optical_fiber_bend_lab_mono;
},
function(){
const lighthouse_lens_polisher_mono = (() => {
  // 水晶レンズを磨く白服の灯台技師 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi > N - 5 || yi > N - 5 || !c) return;
    cur[yi * N + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const xx = x + i, yy = y + j;
        px(xx, yy, typeof fn === "function" ? fn(xx, yy) : fn);
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), y0 = Math.max(3, by0 - thick);
    const x1 = Math.min(N - 4, bx1 + thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * N + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
          continue;
        }
        let hit = false;
        for (let r = 1; r <= thick && !hit; r++) {
          if (temp[idx - r] || temp[idx + r] || temp[idx - r * N] || temp[idx + r * N]) hit = true;
        }
        if (hit) main[idx] = K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const c = Math.max(1, Math.floor(r * 0.25));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) px(cx + dx, cy + dy, W);
    }, 1);
  }

  // Pre-bake brass pedestal base & crown of the Fresnel crystal lens
  const lensFrameBuf = new Uint32Array(N * N);
  main.fill(0);
  part(() => {
    rect(85, 113, 47, 11, (x, y) => {
      if (y <= 114) return W;
      if (y >= 122) return K;
      return bayer(x, y) < (x < 105 ? 0.36 : 0.62) ? K : W;
    });
    rect(80, 124, 57, 11, (x, y) => {
      if (y <= 125) return W;
      if (y >= 133) return K;
      return bayer(x, y) < (x < 102 ? 0.42 : 0.72) ? K : W;
    });
    rect(84, 125, 16, 4, W);
    oval(108.5, 25, 16, 5.8, (x, y, u, v) => (v < 0 ? W : bayer(x, y) < 0.56 ? K : W));
    rect(106, 16, 5, 7, (x) => (x < 108 ? W : K));
  }, 3);
  lensFrameBuf.set(main);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const rub = Math.sin(ph * 2);
    const clothY = 69 + rub * 15.0;
    const clothX = 82 + Math.cos(ph * 2) * 3.0;
    const lean = Math.round(rub * 1.8);
    const blink = f >= 40 && f <= 42;
    main.set(lensFrameBuf);

    // Grand stepped Fresnel crystal lens drum with dynamic rubbing gleam
    part(() => {
      for (let y = 27; y <= 113; y++) {
        const t = (y - 27) / 86;
        const bulge = Math.sin(t * Math.PI) * 12.2;
        const hw = 17.0 + bulge;
        const nearCloth = Math.exp(-Math.pow((y - clothY) / 10.5, 2));
        const ring = (y - 27) % 11;
        for (let x = Math.round(108.5 - hw); x <= Math.round(108.5 + hw); x++) {
          const u = (x - 108.5) / hw;
          const isStrut = Math.abs(u) < 0.08 || Math.abs(Math.abs(u) - 0.62) < 0.055;
          if (isStrut && y > 30 && y < 110) {
            px(x, y, u < 0 ? W : K);
            continue;
          }
          const bull = Math.hypot((x - 108.5) * 0.9, y - 70);
          let col;
          if (bull < 9.5) {
            col = nearCloth > 0.3 ? W : (bayer(x, y) < 0.12 ? K : W);
          } else if (bull < 15.5 && Math.abs(bull - 12.6) < 1.5) {
            col = K;
          } else if (nearCloth > 0.5 && u < 0.45) {
            col = W;
          } else if (ring === 0 || ring === 1) {
            col = W;
          } else if (ring >= 9) {
            col = K;
          } else {
            const dark = 0.18 + Math.max(0, u) * 0.34 + (ring / 11) * 0.18;
            col = bayer(x, y) < dark ? K : W;
          }
          px(x, y, col);
        }
      }
      // Crisp bright left vertical prism highlight ribbon
      for (let y = 34; y <= 106; y++) {
        const t = (y - 27) / 86;
        const hw = 17.0 + Math.sin(t * Math.PI) * 12.2;
        if ((y - 27) % 11 < 8) {
          px(108.5 - hw + 4.5, y, W);
          px(108.5 - hw + 5.5, y, W);
        }
      }
    }, 3);

    // Friendly white-uniformed lighthouse keeper
    part(() => {
      // Dark trousers & shoes
      rect(32, 110, 12, 18, (x, y) => (bayer(x, y) < (x < 36 ? 0.68 : 0.88) ? K : W));
      rect(48, 110, 12, 18, (x, y) => (bayer(x, y) < 0.86 ? K : W));
      rect(30, 128, 16, 7, K);
      rect(33, 129, 8, 2, W);
      rect(48, 128, 16, 7, K);
      rect(51, 129, 6, 2, W);

      // Crisp snowy white uniform jacket
      oval(46 + lean * 0.5, 90, 18.8, 22.8, (x, y, u, v) => {
        if (u > 0.52) return bayer(x, y) < 0.36 ? K : W;
        if (v > 0.55) return bayer(x, y) < 0.22 ? K : W;
        return W;
      });
      rect(32 + lean * 0.5, 104, 30, 8, (x, y) => (y === 111 ? K : (bayer(x, y) < 0.14 ? K : W)));
      // Navy shoulder epaulettes & collar trim
      rect(30 + lean * 0.5, 72, 9, 5, K);
      rect(32 + lean * 0.5, 73, 3, 2, W);
      rect(49 + lean * 0.5, 72, 9, 5, K);
      // Uniform front buttons
      const bYs = [81, 90, 99];
      for (let i = 0; i < bYs.length; i++) {
        rect(Math.round(48 + lean * 0.5), bYs[i], 3, 3, K);
        px(48 + lean * 0.5, bYs[i], W);
      }

      // Friendly side-profile face
      oval(48 + lean, 56, 14.2, 13.2, (x, y, u, v) => {
        if (v > 0.65 || u < -0.58) return bayer(x, y) < 0.26 ? K : W;
        return W;
      });
      // Neat dark hair sideburn
      rect(34 + lean, 48, 8, 12, (x, y) => (bayer(x, y) < 0.84 ? K : W));
      // Eye / blink, cheek stipple, smile
      if (blink) {
        rect(Math.round(53 + lean), 56, 6, 2, K);
      } else {
        rect(Math.round(55 + lean), 51, 4, 6, K);
        px(55 + lean, 51, W);
        px(56 + lean, 51, W);
      }
      px(50 + lean, 60, K); px(52 + lean, 60, K);
      px(54 + lean, 63, K); px(56 + lean, 62, K); px(57 + lean, 62, K);

      // Peaked white officer cap with emblem band & dark visor
      oval(47 + lean, 38, 17.5, 8.8, (x, y, u, v) => {
        if (v > 0.45 && u > 0.2) return bayer(x, y) < 0.22 ? K : W;
        return W;
      });
      rect(32 + lean, 43, 30, 5, K);
      rect(42 + lean, 44, 8, 3, W);
      rect(48 + lean, 47, 19, 4, K);
      rect(51 + lean, 48, 13, 1, W);
    }, 3);

    // Reaching white arm & soft folded polishing cloth
    part(() => {
      for (let t = 0; t <= 16; t++) {
        const ax = 55 + (clothX - 59) * (t / 16);
        const ay = 78 + (clothY - 78) * (t / 16);
        oval(ax, ay, 6.2, 5.4, (x, y, u, v) => (v > 0.45 ? (bayer(x, y) < 0.28 ? K : W) : W));
      }
      oval(clothX - 3, clothY, 5.0, 4.6, W);
      // Soft crumpled polishing cloth
      oval(clothX + 4, clothY, 8.8, 7.2, (x, y, u, v) => {
        if (v < -0.25 && u < 0.2) return W;
        if (Math.abs(u * 1.4 - v) < 0.25) return K;
        return bayer(x, y) < (0.28 + v * 0.22) ? K : W;
      });
    }, 2);

    // Dazzling sparkles popping off the polished crystal prism rings
    const s1 = (f + 4) % 24;
    if (s1 < 10) {
      const r = [0, 3, 6, 9, 8, 6, 4, 2, 1, 0][s1];
      if (r >= 2) sparkle(108, Math.round(clothY - 6), r);
    }
    const s2 = (f + 16) % 24;
    if (s2 < 9) {
      const r = [0, 2, 4, 7, 5, 3, 2, 1, 0][s2];
      if (r >= 2) sparkle(124, 52 + (f < 24 ? 0 : 28), r);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lighthouse_lens_polisher_mono;
},
function(){
const sailor_peacoat_double_mono = (() => {
  // 金ボタン二列の紺色ピーコート 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi > N - 5 || yi > N - 5 || !c) return;
    cur[yi * N + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), y0 = Math.max(3, by0 - thick);
    const x1 = Math.min(N - 4, bx1 + thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * N + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
          continue;
        }
        let hit = false;
        for (let r = 1; r <= thick && !hit; r++) {
          if (temp[idx - r] || temp[idx + r] || temp[idx - r * N] || temp[idx + r * N]) hit = true;
        }
        if (hit) main[idx] = K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Heavy wool twill texture (keeps dark coat rich & legible, never solid black slab!)
  function wool(x, y, darkAmt) {
    const twill = ((x + y) % 4 === 0) ? 0.14 : ((x - y + 200) % 7 === 0 ? -0.06 : 0);
    const d = clamp(darkAmt + twill, 0.24, 0.86);
    return bayer(x, y) < d ? K : W;
  }

  function anchorButton(cx, cy, lit) {
    cx = Math.round(cx); cy = Math.round(cy);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.3) continue;
        if (d > 4.2) {
          px(cx + dx, cy + dy, K);
        } else if (lit > 0.62) {
          px(cx + dx, cy + dy, W);
        } else {
          px(cx + dx, cy + dy, (dx + dy > 2.2) ? (bayer(cx + dx, cy + dy) < 0.45 ? K : W) : W);
        }
      }
    }
    // Engraved mini anchor icon inside each brass button
    if (lit <= 0.72) {
      px(cx, cy - 2, K);
      px(cx - 1, cy - 1, K); px(cx, cy - 1, K); px(cx + 1, cy - 1, K);
      px(cx, cy, K);
      px(cx, cy + 1, K);
      px(cx - 2, cy + 1, K); px(cx + 2, cy + 1, K);
      px(cx - 1, cy + 2, K); px(cx, cy + 2, K); px(cx + 1, cy + 2, K);
    }
  }

  function sparkle(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const c = Math.max(1, Math.floor(r * 0.25));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) px(cx + dx, cy + dy, W);
    }, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.6;
    const sheenX = 28 + (f / 48) * 118;
    main.fill(0);

    // Left & right thick wool sleeves
    part(() => {
      poly([[44, 34], [30, 48], [17, 103], [35, 108], [49, 62]], (x, y) => {
        const s = (x - 20) / 28;
        const sh = Math.exp(-Math.pow((x - sheenX) / 14, 2)) * -0.22;
        return wool(x, y, 0.54 + s * 0.14 + (y > 92 ? 0.08 : 0) + sh);
      });
      // Left cuff band & brass buttons
      poly([[19, 97], [37, 102], [35, 108], [17, 103]], (x, y) => (y < 101 ? W : K));
      line(19, 97, 37, 102, K);
      rectDot(25, 102); rectDot(31, 104);

      poly([[112, 34], [126, 48], [139, 103], [121, 108], [107, 62]], (x, y) => {
        const s = (138 - x) / 28;
        return wool(x, y, 0.66 + (1 - s) * 0.12 + (y > 92 ? 0.06 : 0));
      });
      // Right cuff band & brass buttons
      poly([[119, 102], [137, 97], [139, 103], [121, 108]], (x, y) => (y < 101 ? W : K));
      line(119, 102, 137, 97, K);
      rectDot(125, 104); rectDot(131, 102);
    }, 3);

    // Main double-breasted coat body
    part(() => {
      // Back collar lining & bright white crisp shirt stand collar
      poly([[58, 20], [98, 20], [96, 38], [60, 38]], K);
      poly([[66, 30], [90, 30], [78, 53]], (x, y) => (x < 78 ? W : (bayer(x, y) < 0.16 ? K : W)));
      line(78, 30, 78, 53, K);

      // Tailored coat torso
      poly([
        [44, 32], [112, 32],
        [107, 64], [110 + sway * 0.5, 96], [116 + sway, 131],
        [78 + sway * 0.4, 135],
        [40 + sway, 131], [46 + sway * 0.5, 96], [49, 64]
      ], (x, y) => {
        const foldL = Math.exp(-Math.pow((x - 56) / 7.5, 2)) * -0.14;
        const foldR = Math.exp(-Math.pow((x - 101) / 7.5, 2)) * 0.14;
        const edgeSh = x < 48 || x > 108 || y > 125 ? 0.16 : 0;
        const sh = Math.exp(-Math.pow((x - sheenX) / 13.0, 2)) * -0.22;
        const dark = 0.56 + (x - 45) * 0.0028 + (y - 36) * 0.001 + foldL + foldR + edgeSh + sh;
        return wool(x, y, dark);
      });

      // Center overlap front placket stitch line
      for (let y = 60; y <= 133; y++) {
        const cx = 78 + sway * ((y - 60) / 73) * 0.4;
        px(cx, y, K);
        if ((y & 3) < 2) px(cx - 2, y, W);
      }

      // Twin slanted vertical muff handwarmer pockets
      for (const side of [-1, 1]) {
        const px0 = 78 + side * 24;
        for (let i = 0; i < 19; i++) {
          const x = px0 + side * i * 0.35;
          const y = 85 + i;
          px(x, y, K);
          px(x + side, y, K);
          px(x - side, y, W);
        }
      }

      // Standing curved rear collar
      poly([[57, 19], [99, 19], [104, 30], [52, 30]], (x, y) => (y < 23 ? W : wool(x, y, 0.5)));
      line(57, 19, 99, 19, K);

      // Bold sharp peaked lapels
      poly([[57, 21], [37, 39], [48, 48], [44, 58], [76, 66], [71, 44]], (x, y) => {
        if (x <= 41 || y >= 55) return wool(x, y, 0.34);
        return wool(x, y, 0.46);
      });
      poly([[99, 21], [119, 39], [108, 48], [112, 58], [80, 66], [85, 44]], (x, y) => {
        if (x >= 115 || y >= 55) return wool(x, y, 0.42);
        return wool(x, y, 0.58);
      });
      // Crisp topstitching white accents outlining lapels
      line(44, 58, 76, 66, K);
      line(44, 56, 75, 64, W);
      line(112, 58, 80, 66, K);
      line(112, 56, 81, 64, W);
      line(57, 21, 37, 39, K);
      line(99, 21, 119, 39, K);

      // Double column of 8 gleaming anchor buttons (wave sparkles sequentially!)
      const waveIdx = (f / 48) * 10;
      const btnRows = [71, 87, 103, 119];
      for (let r = 0; r < btnRows.length; r++) {
        const by = btnRows[r];
        const lIdx = r * 2, rIdx = r * 2 + 1;
        const litL = Math.max(0, 1 - Math.abs(((waveIdx - lIdx + 10) % 10) - 0.5) * 1.1);
        const litR = Math.max(0, 1 - Math.abs(((waveIdx - rIdx + 10) % 10) - 0.5) * 1.1);
        const ox = sway * ((by - 60) / 73) * 0.4;
        anchorButton(66 + ox, by, litL);
        anchorButton(90 + ox, by, litR);
      }
    }, 3);

    // Sequential sparkle popping beside the currently gleaming button
    const activeBtn = Math.floor((f / 48) * 8) % 8;
    const sub = f % 6;
    const sr = [0, 4, 7, 6, 3, 0][sub];
    if (sr >= 2) {
      const rr = Math.floor(activeBtn / 2);
      const isR = (activeBtn & 1) === 1;
      const by = [71, 87, 103, 119][rr];
      const bx = (isR ? 90 : 66) + sway * ((by - 60) / 73) * 0.4;
      sparkle(bx + (isR ? 5 : -5), by - 5, sr);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };

  function rectDot(cx, cy) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        px(cx + dx, cy + dy, dx === 0 && dy === 0 ? W : K);
      }
    }
  }
})();
return sailor_peacoat_double_mono;
},
function(){
const spanish_bandurria_lute_mono = (() => {
  // 十二弦の洋梨型バンドゥリア 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi > N - 5 || yi > N - 5 || !c) return;
    cur[yi * N + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), y0 = Math.max(3, by0 - thick);
    const x1 = Math.min(N - 4, bx1 + thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * N + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
          continue;
        }
        let hit = false;
        for (let r = 1; r <= thick && !hit; r++) {
          if (temp[idx - r] || temp[idx + r] || temp[idx - r * N] || temp[idx + r * N]) hit = true;
        }
        if (hit) main[idx] = K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const OX = 61, OY = 95;
  const ang = -Math.PI * 0.25;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  function toWorld(u, v) {
    return [OX + u * ca - v * sa, OY + u * sa + v * ca];
  }

  // Pre-bake static wooden lute body, rosette, bridge, ebony neck, headstock & 12 pegs
  const staticBuf = new Uint32Array(N * N);
  main.fill(0);
  part(() => {
    // 1) Pear/teardrop wooden body with 3D deep side rim
    for (let pass = 0; pass < 2; pass++) {
      const shX = pass === 0 ? 6.2 : 0;
      const shY = pass === 0 ? 6.2 : 0;
      for (let u = -43; u <= 27; u += 0.72) {
        const k = (u + 43) / 70;
        let hw;
        if (k < 0.36) {
          hw = 38.8 * Math.sqrt(Math.max(0, 1 - Math.pow((0.36 - k) / 0.36, 2)));
        } else {
          hw = 38.8 * Math.pow(1 - (k - 0.36) / 0.64, 0.74) + 5.8 * (1 - k);
        }
        for (let v = -hw; v <= hw; v += 0.72) {
          const wp = toWorld(u, v);
          const wx = Math.round(wp[0] + shX), wy = Math.round(wp[1] + shY);
          if (pass === 0) {
            px(wx, wy, v > 0 ? K : (bayer(wx, wy) < 0.78 ? K : W));
          } else {
            if (Math.abs(v) > hw - 3.0 || u < -40.2) {
              px(wx, wy, Math.abs(v) > hw - 1.5 ? K : W);
            } else {
              // Engraved spruce soundboard grain lines
              const grain = Math.sin(v * 0.65) > 0.78;
              const dark = 0.08 + Math.max(0, v / (hw * 1.4)) * 0.34 + (u < -18 ? 0.1 : 0);
              if (grain && bayer(wx, wy) < 0.65) px(wx, wy, K);
              else px(wx, wy, bayer(wx, wy) < dark ? K : W);
            }
          }
        }
      }
    }

    // 2) Geometric mosaic rosette ring & deep dark sound hole
    for (let du = -16.5; du <= 16.5; du += 0.65) {
      for (let dv = -16.5; dv <= 16.5; dv += 0.65) {
        const d = Math.hypot(du, dv);
        if (d > 15.8) continue;
        const wp = toWorld(du - 1.0, dv);
        if (d <= 9.6) {
          px(wp[0], wp[1], K);
        } else if (d <= 11.4) {
          px(wp[0], wp[1], W);
        } else if (d <= 14.5) {
          const a = Math.atan2(dv, du);
          const seg = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 16);
          if ((seg & 1) === 0) px(wp[0], wp[1], K);
          else px(wp[0], wp[1], bayer(Math.round(wp[0]), Math.round(wp[1])) < 0.3 ? K : W);
        } else {
          px(wp[0], wp[1], K);
        }
      }
    }

    // 3) Decorative bridge & bone saddle strip
    for (let v = -16.5; v <= 16.5; v += 0.8) {
      for (let u = -30.5; u <= -25.0; u += 0.8) {
        const wp = toWorld(u, v);
        px(wp[0], wp[1], u > -27.2 ? W : K);
      }
    }

    // 4) Sleek short ebony fingerboard neck with bright metal frets
    for (let u = 18; u <= 55; u += 0.72) {
      const hw = 8.4 - ((u - 18) / 37) * 1.1;
      for (let v = -hw; v <= hw; v += 0.72) {
        const wp = toWorld(u, v);
        px(wp[0], wp[1], v < -hw + 2.0 ? W : (bayer(Math.round(wp[0]), Math.round(wp[1])) < 0.85 ? K : W));
      }
    }
    for (let fu = 22; fu <= 52; fu += 6) {
      const hw = 8.4 - ((fu - 18) / 37) * 1.1;
      const p0 = toWorld(fu, -hw + 0.6);
      const p1 = toWorld(fu, hw - 0.6);
      line(p0[0], p0[1], p1[0], p1[1], W);
    }

    // 5) Broad headstock & 12 brass tuning pegs (6 on each side)
    for (let u = 55; u <= 81; u += 0.72) {
      const t = (u - 55) / 26;
      const hw = 8.6 + t * 4.2 - (t > 0.85 ? (t - 0.85) * 15 : 0);
      for (let v = -hw; v <= hw; v += 0.72) {
        const wp = toWorld(u, v);
        if (Math.abs(v) > hw - 1.8 || u > 79.0) px(wp[0], wp[1], W);
        else px(wp[0], wp[1], v < 0 ? (bayer(Math.round(wp[0]), Math.round(wp[1])) < 0.42 ? K : W) : K);
      }
    }
    for (let i = 0; i < 6; i++) {
      const pu = 58.5 + i * 3.6;
      for (const side of [-1, 1]) {
        const b = toWorld(pu, side * 12.8);
        const h = toWorld(pu, side * 17.5);
        line(b[0], b[1], h[0], h[1], K);
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            px(h[0] + dx, h[1] + dy, dx === 0 && dy === 0 ? W : K);
          }
        }
      }
    }

    // Subtle sunlit shoulder wood glint
    for (let t = -20; t <= 12; t += 2) {
      const hp = toWorld(t, -26.5 + Math.abs(t) * 0.25);
      px(hp[0], hp[1], W);
      px(hp[0], hp[1] + 1, W);
    }
  }, 3);
  staticBuf.set(main);

  function sparkle(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const c = Math.max(1, Math.floor(r * 0.25));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) px(cx + dx, cy + dy, W);
    }, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const vib = Math.sin(ph * 6);
    main.set(staticBuf);

    // 6 paired courses (= 12 fine strings!) shimmering in unison across the soundhole
    cur = main;
    for (let c = 0; c < 6; c++) {
      const v0 = -7.2 + c * 2.88;
      const v1 = -5.0 + c * 2.0;
      const dv = Math.sin(ph * 6 + c * 0.85) * 1.9;
      const p0 = toWorld(-27, v0);
      const pm = toWorld(-1.0, (v0 + v1) * 0.5 + dv);
      const p1 = toWorld(56, v1);
      // Dark shadow hairline under gleaming string for crisp contrast on bright spruce
      line(p0[0], p0[1] + 1, pm[0], pm[1] + 1, K);
      line(pm[0], pm[1] + 1, p1[0], p1[1] + 1, K);
      line(p0[0], p0[1], pm[0], pm[1], W);
      line(pm[0], pm[1], p1[0], p1[1], W);
    }

    // Crisp musical sparkles near soundhole rim and headstock
    const s1 = (f + 4) % 24;
    if (s1 < 9) {
      const r = [0, 3, 5, 7, 6, 4, 2, 1, 0][s1];
      if (r >= 2) sparkle(38, 82, r);
    }
    const s2 = (f + 16) % 24;
    if (s2 < 8) {
      const r = [0, 2, 4, 6, 4, 2, 1, 0][s2];
      if (r >= 2) sparkle(108, 43, r);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spanish_bandurria_lute_mono;
},
function(){
const patagonian_mara_rest_mono = (() => {
  // 長い耳と脚の草原のマーラ 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi > N - 5 || yi > N - 5 || !c) return;
    cur[yi * N + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), y0 = Math.max(3, by0 - thick);
    const x1 = Math.min(N - 4, bx1 + thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * N + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
          continue;
        }
        let hit = false;
        for (let r = 1; r <= thick && !hit; r++) {
          if (temp[idx - r] || temp[idx + r] || temp[idx - r * N] || temp[idx + r * N]) hit = true;
        }
        if (hit) main[idx] = K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function furShade(x, y, dark) {
    const stroke = ((x * 2 + y) % 9 === 0) ? 0.14 : 0;
    return bayer(x, y) < (dark + stroke) ? K : W;
  }

  function drawEar(baseX, baseY, ang, len, inner) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (u, v) => [baseX + u * ca - v * sa, baseY + u * sa + v * ca];
    part(() => {
      for (let t = 0; t <= len; t += 0.72) {
        const k = t / len;
        const hw = Math.sin(Math.pow(k, 0.72) * Math.PI) * 8.6 + (k < 0.2 ? 4.8 : 0.9);
        for (let w = -hw; w <= hw; w += 0.72) {
          const wp = rot(w, -t);
          if (inner && Math.abs(w) < hw * 0.54 && k > 0.16 && k < 0.85) {
            px(wp[0], wp[1], w < 0 ? W : (bayer(Math.round(wp[0]), Math.round(wp[1])) < 0.34 ? K : W));
          } else {
            px(wp[0], wp[1], furShade(Math.round(wp[0]), Math.round(wp[1]), w < -hw * 0.25 ? 0.28 : w > hw * 0.4 ? 0.72 : 0.48));
          }
        }
      }
    }, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const breath = Math.sin(ph) * 1.5;
    const earL = -0.32 + Math.pow(Math.max(0, Math.sin(ph)), 2) * 0.36;
    const earR = 0.08 + Math.pow(Math.max(0, Math.sin(ph + Math.PI)), 2) * 0.34;
    const blink = f >= 34 && f <= 36;
    const noseTwitch = f >= 18 && f <= 21 ? -1.4 : 0;
    main.fill(0);

    // Back slender front leg
    part(() => {
      poly([[92, 92], [104, 92], [109, 130], [99, 132]], (x, y) => furShade(x, y, x < 100 ? 0.58 : 0.76));
      oval(107, 132, 7.2, 4.2, K);
    }, 2);

    // Far tall ear
    drawEar(101, 48, earR, 34, false);

    // Seamless sculpted torso, chest, fluffy white rump & deer-rabbit head
    part(() => {
      // Main rounded torso with signature dark saddle band & snowy belly
      oval(63, 89 + breath * 0.4, 38.5, 26.2, (x, y, u, v) => {
        if (u < -0.22 && v > -0.2 && v < 0.74) {
          if (u + v * 0.25 < -0.3 && v > 0.2) return W;
          if (v < 0.2) return bayer(x, y) < 0.76 ? K : W;
        }
        if (v > 0.36 + u * 0.14) return bayer(x, y) < (v > 0.72 ? 0.16 : 0.04) ? K : W;
        const dark = 0.28 + v * 0.44 - u * 0.1;
        return furShade(x, y, Math.max(0.14, Math.min(0.72, dark)));
      });
      // Cute white bob tail
      oval(25, 95 + breath * 0.4, 5.2, 4.4, W);

      // Graceful rising neck & bright chest
      oval(89, 77 + breath * 0.3, 19.2, 22.5, (x, y, u, v) => {
        if (u > 0.14 && v > 0.08) return W;
        return furShade(x, y, 0.32 + v * 0.28 - u * 0.14);
      });

      // Head profile & snout
      oval(105, 60 + breath * 0.3, 19.5, 14.4, (x, y, u, v) => {
        if (v > 0.46) return W;
        return furShade(x, y, v < -0.35 ? 0.16 : u > 0.35 ? 0.42 : 0.3);
      });
      oval(122.5, 66 + breath * 0.3 + noseTwitch, 12.2, 8.6, (x, y, u, v) => {
        if (v > 0.34) return W;
        return furShade(x, y, v < -0.2 ? 0.26 : 0.38);
      });
      // Bright snowy cheek & chin
      oval(112, 72 + breath * 0.3, 11.0, 5.4, W);

      // Cute nose & mouth
      oval(131.5, 63.5 + breath * 0.3 + noseTwitch, 3.2, 2.5, K);
      line(126, 70 + breath * 0.3, 130, 68 + breath * 0.3, K, 1.5);

      // Expressive blinking dark eye with crisp glint
      if (blink) {
        line(106, 59 + breath * 0.3, 112, 59 + breath * 0.3, K, 2.2);
      } else {
        oval(109.5, 58 + breath * 0.3, 3.6, 4.0, K);
        px(108.5, 56.5 + breath * 0.3, W);
        px(109.5, 56.5 + breath * 0.3, W);
        px(108.5, 57.5 + breath * 0.3, W);
      }
    }, 3);

    // Folded long muscular hind leg resting forward
    part(() => {
      oval(53, 104, 20.5, 13.5, (x, y, u, v) => {
        if (v > 0.4) return furShade(x, y, 0.72);
        return furShade(x, y, u < -0.15 ? 0.32 : 0.42);
      });
      // Bright snowy rump puff overlapping thigh
      oval(35, 105, 7.2, 9.2, (x, y, u, v) => (v > 0.35 ? (bayer(x, y) < 0.16 ? K : W) : W));
      poly([[38, 122], [83, 122], [85, 132], [36, 132]], (x, y) => furShade(x, y, y < 126 ? 0.38 : 0.72));
      oval(38, 126, 5.2, 5.8, (x, y, u, v) => (v > 0.35 ? furShade(x, y, 0.72) : furShade(x, y, 0.4)));
      oval(82, 128, 7.6, 4.8, (x, y, u, v) => (v < 0 ? furShade(x, y, 0.44) : K));
    }, 3);

    // Foreground slender front leg & dainty paw
    part(() => {
      poly([[83, 89], [95, 89], [99, 130], [89, 132]], (x, y) => furShade(x, y, x < 90 ? 0.28 : 0.56));
      oval(97, 132, 8.2, 4.8, (x, y, u, v) => (v < 0 ? furShade(x, y, 0.36) : K));
      oval(91, 88 + breath * 0.4, 9.0, 9.8, W);
    }, 2);

    // Near tall upright ear with delicate pale inner cavity
    drawEar(91, 49 + breath * 0.3, earL, 35.5, true);

    // Small steppe grass blades swaying gently around paws
    const gsw = Math.sin(ph) * 1.8;
    part(() => {
      line(22, 131, 17 + gsw, 118, K, 2);
      line(27, 131, 30 + gsw, 121, K, 2);
      line(120, 132, 126 + gsw, 119, K, 2);
      px(17 + gsw, 118, W);
      px(126 + gsw, 119, W);
    }, 1);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return patagonian_mara_rest_mono;
},
function(){
const wax_crayons_melting_tin_mono = (() => {
  // 再生クレヨンの星型シリコン型 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi > N - 5 || yi > N - 5 || !c) return;
    cur[yi * N + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), y0 = Math.max(3, by0 - thick);
    const x1 = Math.min(N - 4, bx1 + thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * N + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
          continue;
        }
        let hit = false;
        for (let r = 1; r <= thick && !hit; r++) {
          if (temp[idx - r] || temp[idx + r] || temp[idx - r * N] || temp[idx + r * N]) hit = true;
        }
        if (hit) main[idx] = K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function starPts(cx, cy, rOut, rIn, sx, sy, rot) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = rot + i * Math.PI / 5 - Math.PI / 2;
      const r = (i & 1) === 0 ? rOut : rIn;
      pts.push([cx + Math.cos(a) * r * sx, cy + Math.sin(a) * r * sy]);
    }
    return pts;
  }

  // Distinct swirling wax marble band tones representing 6 rainbow crayon bands
  function swirlTone(bandIdx, x, y, hi) {
    const m = ((bandIdx % 6) + 6) % 6;
    if (hi) {
      if (m === 0 || m === 2) return W;
      if (m === 1) return bayer(x, y) < 0.14 ? K : W;
      if (m === 3) return ((x + y) & 3) === 0 ? K : W;
      if (m === 4) return bayer(x, y) < 0.36 ? K : W;
      return bayer(x, y) < 0.62 ? K : W;
    }
    switch (m) {
      case 0: return bayer(x, y) < 0.25 ? K : W;
      case 1: return W;
      case 2: return ((x + y) % 4) === 0 ? K : W;
      case 3: return bayer(x, y) < 0.56 ? K : W;
      case 4: return ((x - y + 200) % 4) === 0 ? K : W;
      default: return bayer(x, y) < 0.8 ? K : W;
    }
  }

  function drawMarbleStar(cx, cy, rOut, rIn, sx, sy, seed, lifted, flashBand) {
    const rot = lifted ? Math.sin(seed * 0.4) * 0.08 : 0;
    const thick = lifted ? 9.6 : 5.0;
    const botPts = starPts(cx, cy + thick, rOut, rIn, sx, sy, rot);
    const topPts = starPts(cx, cy, rOut, rIn, sx, sy, rot);
    const drawFn = () => {
      // 3D bottom extruded side skirt
      poly(botPts, (x, y) => {
        const b = Math.floor(((x - cx) * 0.12 + (y - cy) * 0.08 + seed * 1.4 + 24) / 3.8);
        return bayer(x, y) < (((b & 1) === 0) ? 0.8 : 0.48) ? K : W;
      });
      // Marbled top wax face
      poly(topPts, (x, y) => {
        const swirl = (x - cx) * 0.11 + (y - cy) * 0.16 + Math.sin((x - cx) * 0.1 + seed) * 1.05;
        const idx = ((Math.floor((swirl + 20) / 2.2) + seed) % 6 + 6) % 6;
        if (lifted && flashBand === idx) return W;
        const isHi = (y - cy) < -rOut * sy * 0.22 || (x - cx) < -rOut * sx * 0.22;
        return swirlTone(idx, x, y, isHi);
      });
      // Crisp engraved star edge lines
      for (let i = 0; i < 10; i++) {
        const a = topPts[i], b = topPts[(i + 1) % 10];
        line(a[0], a[1], b[0], b[1], K);
      }
      // Glossy wax center glint
      px(cx - 2, cy - 2, W); px(cx - 1, cy - 2, W);
      px(cx - 2, cy - 1, W); px(cx - 1, cy - 1, W);
    };
    if (lifted) part(drawFn, 3);
    else drawFn();
  }

  // Pre-bake grey silicone mold tray + 3 seated marble star crayons + empty front recess
  const trayBuf = new Uint32Array(N * N);
  main.fill(0);
  part(() => {
    // Outer front thickness walls
    poly([[14, 83], [78, 124], [142, 83], [142, 99], [78, 138], [14, 99]], (x, y) => {
      if (x < 78) return bayer(x, y) < (y < 102 ? 0.52 : 0.66) ? K : W;
      return bayer(x, y) < (y < 102 ? 0.68 : 0.84) ? K : W;
    });
    // Top flat silicone diamond plate
    poly([[14, 83], [78, 42], [142, 83], [78, 124]], (x, y) => {
      if (((x + y) % 16) === 0 && bayer(x, y) < 0.35) return K;
      return bayer(x, y) < 0.26 ? K : W;
    });
    // Crisp bright upper-rim bevels
    line(14, 83, 78, 42, W);
    line(14, 84, 78, 43, W);
    line(78, 42, 142, 83, W);
    line(78, 43, 142, 84, W);
    line(14, 83, 78, 124, K);
    line(78, 124, 142, 83, K);

    // 4 star-shaped recessed cavities (3 filled, front-center empty for lifted star!)
    const slots = [
      [78, 63, 0],
      [46, 83, 2],
      [110, 83, 4],
      [78, 102, 1]
    ];
    for (let i = 0; i < slots.length; i++) {
      const sx = slots[i][0], sy = slots[i][1], seed = slots[i][2];
      poly(starPts(sx, sy, 20.5, 10.2, 1.08, 0.72, 0), (x, y) => (y < sy ? K : (bayer(x, y) < 0.76 ? K : W)));
      if (i < 3) {
        drawMarbleStar(sx, sy - 2, 17.6, 8.8, 1.06, 0.7, seed, false, -1);
      } else {
        poly(starPts(sx, sy + 1, 16.4, 8.2, 1.04, 0.66, 0), K);
      }
    }
  }, 3);
  trayBuf.set(main);

  function sparkle(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const c = Math.max(1, Math.floor(r * 0.25));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) px(cx + dx, cy + dy, W);
    }, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const liftT = 0.34 + 0.66 * (0.5 + 0.5 * Math.sin(ph - 0.8));
    const lift = liftT * 30.0;
    const flashBand = Math.floor(f / 4) % 6;
    main.set(trayBuf);

    // Floating hero marbled star crayon popping up & shimmering
    const bobX = Math.sin(ph * 2) * 1.4;
    drawMarbleStar(78 + bobX, 90 - lift, 20.5, 10.4, 1.08, 0.82, 3, true, lift > 7 ? flashBand : -1);

    // Crisp floating sparkles framing the rising crayon star
    if (lift > 6) {
      const s1 = f % 12;
      const r1 = [0, 3, 5, 7, 5, 3, 0, 2, 4, 2, 0, 0][s1];
      if (r1 >= 2) sparkle(50, 60 - lift * 0.4, r1);
      const s2 = (f + 6) % 12;
      const r2 = [0, 3, 5, 7, 5, 3, 0, 2, 4, 2, 0, 0][s2];
      if (r2 >= 2) sparkle(106, 64 - lift * 0.4, r2);
    }
    const sTop = (f + 3) % 24;
    if (sTop < 9) {
      const rt = [0, 2, 4, 6, 5, 3, 2, 1, 0][sTop];
      if (rt >= 2) sparkle(78, 32 + (lift > 12 ? 0 : 8), rt);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wax_crayons_melting_tin_mono;
},
function(){
const geothermal_sulfur_vent_mono = (() => {
  // 黄色い硫黄が結晶する噴気岩 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi > N - 5 || yi > N - 5 || !c) return;
    cur[yi * N + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), y0 = Math.max(3, by0 - thick);
    const x1 = Math.min(N - 4, bx1 + thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * N + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
          continue;
        }
        let hit = false;
        for (let r = 1; r <= thick && !hit; r++) {
          if (temp[idx - r] || temp[idx + r] || temp[idx - r * N] || temp[idx + r * N]) hit = true;
        }
        if (hit) main[idx] = K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function crystal(bx, by, tx, ty, w) {
    const dx = tx - bx, dy = ty - by;
    const L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L * w, ny = dx / L * w;
    // Crisp white sunlit facet paired against hatched dark crystal facet
    poly([[bx, by], [bx + nx, by + ny], [tx, ty]], W);
    poly([[bx, by], [bx - nx, by - ny], [tx, ty]], (x, y) => (bayer(x, y) < 0.35 ? K : W));
    line(bx, by, tx, ty, K);
    line(bx + nx, by + ny, tx, ty, K);
    line(bx - nx, by - ny, tx, ty, K);
    line(bx - nx, by - ny, bx + nx, by + ny, K);
    px(tx, ty, W);
  }

  // Pre-bake craggy dark volcanic rock mound & sharp sulfur crystal clusters
  const rockBuf = new Uint32Array(N * N);
  main.fill(0);
  part(() => {
    poly([
      [16, 128], [23, 101], [39, 83], [60, 76], [78, 78],
      [99, 73], [119, 87], [135, 106], [140, 128], [122, 136], [37, 136]
    ], (x, y) => {
      if (y > 125) return bayer(x, y) < 0.88 ? K : W;
      const dx = x - 78;
      if (dx < -18) return bayer(x, y) < (y < 101 ? 0.36 : 0.52) ? K : W;
      if (dx > 22) return bayer(x, y) < (y > 110 ? 0.88 : 0.72) ? K : W;
      const crack = ((x * 2 + y * 3) % 13 === 0);
      return crack ? K : (bayer(x, y) < 0.64 ? K : W);
    });
    // Left sunlit rock facet plane
    poly([[23, 103], [42, 85], [57, 78], [55, 110], [30, 122]], (x, y) => {
      const hatch = ((x - y + 200) % 6 === 0);
      return hatch ? K : (bayer(x, y) < (y < 94 ? 0.24 : 0.38) ? K : W);
    });
    // Right heavy cross-hatched shadow rock face
    poly([[96, 76], [117, 89], [133, 108], [129, 128], [99, 126]], (x, y) => {
      return ((x + y) % 4 === 0 || (x - y + 200) % 5 === 0) ? K : (bayer(x, y) < 0.68 ? K : W);
    });

    // Deep angular volcanic crevices
    const fissures = [
      [[48, 90], [57, 106], [51, 126]],
      [[105, 90], [96, 106], [103, 126]],
      [[78, 87], [75, 112], [80, 131]]
    ];
    for (let i = 0; i < fissures.length; i++) {
      const fpts = fissures[i];
      line(fpts[0][0], fpts[0][1], fpts[1][0], fpts[1][1], K, 3);
      line(fpts[1][0], fpts[1][1], fpts[2][0], fpts[2][1], K, 3);
    }

    // Fumarole rim crust & vent opening
    oval(78, 78, 15, 6.5, K);
    // Scattered lemon sulfur crust beads lining the crater lip
    for (let x = 51; x <= 105; x += 3) {
      const y = 78 + Math.round(Math.sin(x * 0.32) * 3.2);
      oval(x, y, 2.8, 2.4, (xx, yy, u, v) => (v > 0.35 ? K : W));
    }

    // Bold faceted clusters of lemon-yellow sulfur crystals popping sharply off dark rock
    crystal(50, 108, 34, 87, 6.5);
    crystal(57, 112, 48, 80, 6.0);
    crystal(44, 121, 28, 105, 5.4);
    crystal(64, 85, 55, 62, 5.8);
    crystal(92, 85, 101, 64, 5.5);
    crystal(103, 108, 122, 87, 6.8);
    crystal(96, 112, 106, 82, 5.6);
    crystal(110, 121, 127, 105, 5.4);
    crystal(76, 122, 69, 96, 5.5);
    crystal(83, 124, 92, 101, 5.0);
  }, 3);
  rockBuf.set(main);

  function sparkle(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const c = Math.max(1, Math.floor(r * 0.25));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) px(cx + dx, cy + dy, W);
    }, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const heat = 0.5 + 0.5 * Math.sin(ph * 2);
    main.fill(0);

    // Billowing pure white steam puffs rising continuously with crisp ink halos
    part(() => {
      for (let i = 0; i < 8; i++) {
        const life = ((f / 48) + i / 8) % 1;
        const py = 78 - life * 54.0;
        const drift = Math.sin(life * 4.2 - ph) * (3.5 + life * 7.2) + life * 7.5;
        const px0 = 78 + drift;
        const rad = life < 0.72 ? (8.8 + life * 16.0) : (21.0 * (1 - (life - 0.72) * 2.6));
        if (rad < 2.6) continue;
        oval(px0, py, rad * 1.15, rad * 0.88, (x, y, u, v) => {
          if (v > 0.52) return bayer(x, y) < 0.22 ? K : W;
          if (v > 0.2 && u > 0.4) return bayer(x, y) < 0.14 ? K : W;
          return W;
        });
      }
      // Gentle twin side puffs curling outward
      const l2 = ((f / 48) + 0.35) % 1;
      if (l2 > 0.08 && l2 < 0.92) {
        oval(64 - l2 * 10 + Math.sin(ph) * 2.8, 72 - l2 * 43, 8.2 + l2 * 4.5, 6.8 + l2 * 3.0, (x, y, u, v) => (v > 0.45 ? (bayer(x, y) < 0.2 ? K : W) : W));
      }
      const r2 = ((f / 48) + 0.68) % 1;
      if (r2 > 0.12 && r2 < 0.88) {
        oval(92 + r2 * 9 - Math.cos(ph) * 2.4, 70 - r2 * 40, 7.0 + r2 * 4.0, 5.8 + r2 * 2.8, (x, y, u, v) => (v > 0.42 ? (bayer(x, y) < 0.22 ? K : W) : W));
      }
    }, 2);

    // Composite pre-baked craggy volcanic rock & sharp sulfur crystals over lower steam root
    for (let i = 0; i < rockBuf.length; i++) {
      if (rockBuf[i]) main[i] = rockBuf[i];
    }

    // Pulsing vent heat glow rim inside fumarole mouth
    cur = main;
    if (heat > 0.38) {
      oval(78, 79, 8.5, 3.0, (x, y, u, v) => (bayer(x, y) < (heat > 0.72 ? 0.15 : 0.45) ? K : W));
    }

    // Subtle glints popping on sulfur crystal peaks
    const gl = f % 24;
    if (gl < 10) {
      const r = [0, 2, 4, 6, 5, 4, 2, 1, 0, 0][gl];
      if (r >= 2) {
        if (f < 24) sparkle(55, 62, r);
        else sparkle(122, 87, r);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return geothermal_sulfur_vent_mono;
}
]);
