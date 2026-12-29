window.pixelBatch("7321-16bit",[
function(){
const volcanic_hot_spring_mist_16bit = (() => {
  // 赤い紅葉と青い湯けむり地獄谷　12fps・48コマ
  const N = 68;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const out = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const K = c32("#251728");
  const W = c32("#ffffff");
  const SKY = [c32("#354078"), c32("#4d62a3"), c32("#7892c9"), c32("#adc4e0"), c32("#e6cfa8"), c32("#f7dfb7")];
  const FAR = [c32("#3a223b"), c32("#5b2f45"), c32("#803f46"), c32("#ab584a")];
  const ROCK = [c32("#3b1a26"), c32("#6b2829"), c32("#9f3d28"), c32("#cf642d"), c32("#ed933e"), c32("#f7c268")];
  const ROCK_R = [c32("#301522"), c32("#572025"), c32("#873324"), c32("#b55029"), c32("#d97834")];
  const LEAF = [c32("#4d081c"), c32("#800f29"), c32("#b8182e"), c32("#e02b3c"), c32("#ff574f"), c32("#ff9966")];
  const POOL = [c32("#0c3c63"), c32("#12608f"), c32("#1a8cb5"), c32("#2eb8cf"), c32("#70e1e8"), c32("#c2f7f5")];
  const MIST = [c32("#8da1c4"), c32("#bccce3"), c32("#e3ecfa"), c32("#ffffff")];
  const SHORE = c32("#24425c");

  // Rounded vignette clip bounds: x 6..61, y 7..60 (56x54 -> 82.4%)
  const VX0 = 6, VY0 = 7, VX1 = 61, VY1 = 60, VR = 8;
  for (let y = VY0; y <= VY1; y++) {
    for (let x = VX0; x <= VX1; x++) {
      let dx = 0, dy = 0;
      if (x < VX0 + VR) dx = VX0 + VR - x;
      else if (x > VX1 - VR) dx = x - (VX1 - VR);
      if (y < VY0 + VR) dy = VY0 + VR - y;
      else if (y > VY1 - VR) dy = y - (VY1 - VR);
      if (dx * dx + dy * dy <= VR * VR + 2) mask[y * N + x] = 1;
    }
  }

  let cur = layer;
  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < VX0 || x > VX1 || y < VY0 || y > VY1) return;
    if (!mask[y * N + x]) return;
    cur[y * N + x] = col;
  }
  function pxFree(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || x > N - 4 || y < 3 || y > N - 4) return;
    cur[y * N + x] = col;
  }
  function oval(cx, cy, rx, ry, col) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, col);
      }
    }
  }
  function ovalFree(cx, cy, rx, ry, col) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) pxFree(x, y, col);
      }
    }
  }
  function poly(pts, fn) {
    let minY = 999, maxY = -999;
    for (const q of pts) { if (q[1] < minY) minY = q[1]; if (q[1] > maxY) maxY = q[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const col = typeof fn === "function" ? fn(x, y) : fn;
          if (col) px(x, y, col);
        }
      }
    }
  }
  function bayer(x, y) {
    const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return B[(y & 3) * 4 + (x & 3)] / 16;
  }
  function drawCloudPart(drawFn, outlineCol) {
    temp.fill(0);
    cur = temp;
    drawFn();
    cur = layer;
    for (let y = VY0; y <= VY1; y++) {
      for (let x = VX0; x <= VX1; x++) {
        const i = y * N + x;
        if (!temp[i] && mask[i]) {
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
            layer[i] = outlineCol;
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) layer[i] = temp[i];
  }
  function drawLeafCluster(cx, cy, r, sway, seed) {
    drawCloudPart(() => {
      const blobs = [
        [0, 0, r * 0.9, r * 0.72],
        [-r * 0.65, r * 0.15, r * 0.68, r * 0.56],
        [r * 0.62, r * 0.18, r * 0.65, r * 0.55],
        [-r * 0.25, -r * 0.45, r * 0.6, r * 0.52],
        [r * 0.35, -r * 0.35, r * 0.55, r * 0.46]
      ];
      for (const b of blobs) oval(cx + sway + b[0], cy + b[1], b[2], b[3], LEAF[2]);
      for (let y = Math.floor(cy - r - 2); y <= Math.ceil(cy + r + 2); y++) {
        for (let x = Math.floor(cx + sway - r - 3); x <= Math.ceil(cx + sway + r + 3); x++) {
          if (x < VX0 || x > VX1 || y < VY0 || y > VY1) continue;
          const i = y * N + x;
          if (!temp[i]) continue;
          const nx = (x - (cx + sway)) / (r * 1.1);
          const ny = (y - cy) / (r * 0.95);
          const h = ((x * 13 + y * 29 + seed * 7) & 15) / 16;
          let lv = Math.floor((-nx * 0.35 - ny * 0.68 + 0.52 + (h - 0.5) * 0.38) * LEAF.length);
          if (lv < 0) lv = 0; if (lv >= LEAF.length) lv = LEAF.length - 1;
          temp[i] = LEAF[lv];
        }
      }
      // Crisp bright leaf flecks
      px(cx + sway - 2, cy - 2, LEAF[5]);
      px(cx + sway + 1, cy - 1, LEAF[4]);
      px(cx + sway - 4, cy + 1, LEAF[3]);
    }, K);
  }

  function renderSteam(t) {
    // 3 billowing plumes rising seamlessly into sky
    const plumes = [
      { bx: 19, by: 42, drift: 4, w: 4.5, spd: 1, ph: 0 },
      { bx: 35, by: 45, drift: 3, w: 5.5, spd: 1, ph: 16 },
      { bx: 48, by: 40, drift: -2, w: 4.2, spd: 1, ph: 32 }
    ];
    temp.fill(0);
    cur = temp;
    for (const p of plumes) {
      for (let k = 0; k < 5; k++) {
        const u = ((t / F + k / 5 + p.ph / F) % 1);
        const y = p.by - u * 35;
        const x = p.bx + Math.sin(u * Math.PI * 2 + p.ph * 0.2) * 3.2 + u * p.drift;
        const rad = p.w * (0.48 + 0.72 * Math.sin(Math.min(1, u * 1.15) * Math.PI));
        if (rad < 1.2) continue;
        // Bottom cool shade, top bright white
        oval(x, y, rad, rad * 0.82, u > 0.78 ? MIST[2] : MIST[1]);
        oval(x - rad * 0.2, y - rad * 0.22, rad * 0.72, rad * 0.58, MIST[2]);
        oval(x - rad * 0.3, y - rad * 0.34, rad * 0.45, rad * 0.35, MIST[3]);
        if (k % 2 === 0 && u < 0.72) {
          oval(x + rad * 0.35, y + rad * 0.22, rad * 0.4, rad * 0.3, MIST[1]);
        }
      }
    }
    // Crisp gentle steam rim inside vignette
    cur = layer;
    for (let y = VY0; y <= VY1; y++) {
      for (let x = VX0; x <= VX1; x++) {
        const i = y * N + x;
        if (!temp[i] && mask[i]) {
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
            layer[i] = y < 22 ? MIST[0] : c32("#4d5d80");
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) layer[i] = temp[i];
  }

  function scene(f) {
    layer.fill(0);
    const phase = (f / F) * Math.PI * 2;
    const sway = Math.sin(phase) * 0.9;

    // 1. Sky gradient with gentle dither
    for (let y = VY0; y <= 38; y++) {
      const t = (y - VY0) / 31;
      for (let x = VX0; x <= VX1; x++) {
        if (!mask[y * N + x]) continue;
        const lv = Math.max(0, Math.min(SKY.length - 1, Math.floor(t * SKY.length + (bayer(x, y) - 0.5) * 0.55)));
        layer[y * N + x] = SKY[lv];
      }
    }
    // Soft sun glow behind steam ridge
    oval(34, 21, 9, 6, c32("#ffedd0"));
    oval(34, 21, 5, 4, W);

    // 2. Distant volcanic mountain ridge
    poly([[5, 39], [14, 24], [24, 29], [33, 21], [42, 27], [51, 22], [62, 34], [62, 42], [5, 42]], (x, y) => {
      const band = Math.floor(((y - 21) * 0.22 + (x > 33 && y < 30 ? 0.2 : 0) + bayer(x, y) * 0.35));
      return FAR[Math.max(0, Math.min(FAR.length - 1, band))];
    });
    // Subtle dark ridge rim line
    for (let x = VX0; x <= VX1; x++) {
      for (let y = 20; y < 36; y++) {
        if (layer[y * N + x] !== layer[(y - 1) * N + x] && (layer[y * N + x] === FAR[0] || layer[y * N + x] === FAR[1])) {
          if (y > VY0) layer[y * N + x] = c32("#2c182c");
          break;
        }
      }
    }

    // 3. Vivid turquoise hot spring pool (base fill)
    for (let y = 39; y <= VY1; y++) {
      const v = (y - 39) / 21;
      for (let x = VX0; x <= VX1; x++) {
        if (!mask[y * N + x]) continue;
        const distC = Math.abs(x - 34) / 28;
        const shade = 0.72 - v * 0.55 - distC * 0.25 + Math.sin(x * 0.35 + y * 0.7 + phase) * 0.08;
        const idx = Math.max(0, Math.min(POOL.length - 1, Math.floor((1 - Math.max(0, Math.min(1, shade))) * 0 + shade * POOL.length + (bayer(x, y) - 0.5) * 0.35)));
        layer[y * N + x] = POOL[idx];
      }
    }

    // Pool shimmer ripples
    for (let r = 0; r < 6; r++) {
      const ry = 42 + r * 3;
      const rx = 20 + ((r * 13 + Math.round(Math.sin(phase + r * 1.1) * 4)) % 22);
      const rw = 5 + (r % 3) * 3;
      for (let dx = 0; dx < rw; dx++) {
        px(rx + dx, ry, dx === 1 || dx === 2 ? POOL[5] : POOL[4]);
      }
    }
    // Lower foreground aqua glint wave
    const gshift = Math.round(Math.sin(phase * 2) * 3);
    for (let dx = 0; dx < 8; dx++) px(28 + gshift + dx, 55, dx > 1 && dx < 6 ? W : POOL[5]);
    for (let dx = 0; dx < 5; dx++) px(39 - gshift + dx, 50, POOL[5]);

    // 4. Left volcanic crimson-ochre cliff
    poly([[5, 19], [16, 22], [22, 29], [27, 36], [28, 43], [19, 47], [13, 52], [5, 52]], (x, y) => {
      const strata = Math.sin(y * 0.55 + x * 0.12) * 0.45;
      const lit = (x > 16 ? 0.25 : 0) + (46 - y) / 30 * 0.45 + strata * 0.28 + (bayer(x, y) - 0.5) * 0.28;
      return ROCK[Math.max(0, Math.min(ROCK.length - 1, Math.floor(lit * ROCK.length)))];
    });
    // Left cliff crevice lines
    for (let i = 0; i < 6; i++) px(10 + i, 29 + (i >> 1), K);
    for (let i = 0; i < 7; i++) px(13 + i, 36 + (i >> 1), ROCK[0]);
    for (let i = 0; i < 6; i++) px(17 + i, 42, ROCK[0]);

    // 5. Right volcanic rock cliff
    poly([[62, 18], [52, 21], [47, 27], [43, 34], [40, 41], [48, 45], [56, 51], [62, 51]], (x, y) => {
      const strata = Math.sin(y * 0.5 - x * 0.14) * 0.42;
      const lit = (x < 50 ? 0.22 : 0.05) + (46 - y) / 30 * 0.48 + strata * 0.26 + (bayer(x, y) - 0.5) * 0.25;
      return ROCK_R[Math.max(0, Math.min(ROCK_R.length - 1, Math.floor(lit * ROCK_R.length)))];
    });
    for (let i = 0; i < 6; i++) px(49 + i, 30 - (i >> 1), K);
    for (let i = 0; i < 6; i++) px(45 + i, 37, ROCK_R[0]);

    // Wet shore boulders inside pool foreground
    drawCloudPart(() => {
      oval(13, 53, 8, 5, ROCK[2]);
      oval(12, 51, 6, 3.2, ROCK[4]);
      oval(11, 50, 3, 1.5, ROCK[5]);
      oval(54, 54, 8, 5, ROCK_R[2]);
      oval(53, 52, 6, 3, ROCK[3]);
      oval(52, 51, 3, 1.5, ROCK[5]);
      oval(21, 56, 5, 3, ROCK[1]);
      oval(20, 55, 3.2, 1.5, ROCK[3]);
    }, K);
    // Shoreline aqua foam around rocks
    for (let x = 8; x <= 26; x++) if (layer[55 * N + x] === POOL[0] || layer[55 * N + x] === POOL[1] || layer[55 * N + x] === POOL[2]) px(x, 55, POOL[4]);
    for (let x = 44; x <= 58; x++) if (layer[56 * N + x] === POOL[0] || layer[56 * N + x] === POOL[1]) px(x, 56, POOL[4]);
    // Dark reflection edge below rocky banks
    for (let x = 18; x <= 27; x++) px(x, 43 + ((x >> 2) & 1), SHORE);
    for (let x = 40; x <= 50; x++) px(x, 42 + ((x >> 2) & 1), SHORE);

    // 6. Rising steam plumes behind foreground maple leaves
    renderSteam(f);

    // 7. Vivid crimson/scarlet maple foliage clusters clearly contrasting orange rock
    drawLeafCluster(12, 17, 7.2, sway * 0.5, 1);
    drawLeafCluster(21, 22, 5.6, sway * 0.65, 2);
    drawLeafCluster(55, 16, 7.4, -sway * 0.45, 3);
    drawLeafCluster(47, 22, 5.4, -sway * 0.6, 4);
    // Tiny gnarled trunk accents peeking beneath leaves
    px(11, 24, K); px(12, 24, ROCK[1]); px(13, 25, K);
    px(54, 23, K); px(55, 23, ROCK_R[1]);

    // 8. One tiny floating maple leaf drifting gently in the valley air
    const lu = (f / F);
    const lx = 26 + lu * 20 + Math.sin(phase * 2) * 2.5;
    const ly = 26 + Math.sin(lu * Math.PI * 2) * 3 + lu * 10;
    if (ly < 46) {
      px(lx, ly, LEAF[4]);
      px(lx + 1, ly, LEAF[3]);
      px(lx, ly + 1, LEAF[5]);
      px(lx - 1, ly + 1, LEAF[1]);
    }

    // 9. Crisp dark vignette frame + subtle inner warm-gold corner highlight
    out.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (mask[i]) {
          out[i] = layer[i];
          // Inner top highlight edge
          if (!mask[(y - 1) * N + x] && y < 20) out[i] = c32("#8098c9");
        }
      }
    }
    // 2px rounded crisp dark outline around the whole vignette
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        let hit = false;
        for (let dy = -2; dy <= 2 && !hit; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 4 && mask[(y + dy) * N + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) out[i] = K;
      }
    }
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % F) + F) % F);
    screen.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return volcanic_hot_spring_mist_16bit;
},
function(){
const brass_towel_ring_holder_16bit = (() => {
  // 壁掛けの丸い真鍮タオルリング　12fps・48コマ
  const N = 68;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const out = new Uint32Array(N * N);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const K = c32("#251728");
  const KB = c32("#2f1810");
  const BRASS = [c32("#4d250d"), c32("#874814"), c32("#bf7b1d"), c32("#e8b038"), c32("#ffd966"), c32("#fff4b3")];
  const TOWEL = [c32("#8ea1be"), c32("#b8c8de"), c32("#dce6f2"), c32("#f2f6fc"), c32("#ffffff")];
  const STRIPE = [c32("#47628a"), c32("#6f91ba"), c32("#a8c4e0")];

  let cur = main;
  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    cur[y * N + x] = col;
  }
  function part(fn, edge = K) {
    temp.fill(0);
    cur = temp;
    fn();
    cur = main;
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (!temp[i] && edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function disc(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d2) : fn);
      }
    }
  }
  function drawTowelBack(sway, fold) {
    // Slightly narrower rear fold peeking from left & right edges behind the front flap
    part(() => {
      for (let y = 32; y <= 57; y++) {
        const u = (y - 32) / 25;
        const cx = 34 + sway * (u * u * 1.1) + fold * 0.2;
        const hw = 10.5 + u * 5.2;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const edge = Math.abs(x - cx) / hw;
          let col = TOWEL[edge > 0.72 ? 0 : 1];
          if ((x + y) % 3 === 0) col = TOWEL[0];
          if (y >= 51 && y <= 53) col = STRIPE[0];
          px(x, y, col);
        }
      }
    }, K);
  }
  function drawTowelFront(sway, puff) {
    part(() => {
      for (let y = 30; y <= 60; y++) {
        const v = (y - 30) / 30;
        // Bottom hem gently curves downward in the middle + ripples in the breeze
        const bottomCurve = Math.sin(v * Math.PI);
        const cx = 34 + sway * (v * v * 1.35);
        // Pinched softly at top ring fold, fanning smoothly down
        const hw = 8.4 + Math.pow(v, 0.75) * 6.8 + puff * v * 0.4;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw; // -1..1
          const hemLimit = 59.5 - Math.abs(u) * 1.4 + Math.sin(u * 3.14 + sway * 0.7) * 0.8;
          if (y > hemLimit) continue;
          // 3 gentle draped cloth pleats
          const pleat = Math.cos(u * Math.PI * 2.5 - sway * 0.25) * 0.26 * (0.35 + v * 0.65);
          // Overall top-left illumination + dark fold directly under the ring
          const ringShadow = v < 0.19 ? (0.19 - v) * 2.3 : 0;
          const lit = 0.66 - u * 0.22 - v * 0.08 + pleat - ringShadow + bottomCurve * 0.05;
          // Waffle weave tactile grid texture
          const wx = Math.round(x - sway * v * 0.8);
          const wy = y;
          const isGroove = ((wx & 1) === 0 && (wy & 1) === 0);
          const isHighlightCell = ((wx & 1) === 1 && (wy & 1) === 1);
          const cellBias = isGroove ? -0.25 : isHighlightCell ? 0.14 : 0;

          let col;
          if (y >= 52 && y <= 55) {
            const si = Math.max(0, Math.min(2, Math.floor((lit + (y === 53 ? 0.12 : 0)) * 3)));
            col = STRIPE[si];
            if (y === 52 || y === 55) col = (wx & 1) ? BRASS[3] : STRIPE[0];
          } else {
            const idx = Math.max(0, Math.min(TOWEL.length - 1, Math.floor((lit + cellBias) * TOWEL.length)));
            col = TOWEL[idx];
          }
          // Soft bottom hem stitch fold line
          if (y >= hemLimit - 1.2 && y <= hemLimit && (wx & 1) === 0) col = TOWEL[1];
          px(x, y, col);
        }
      }
      // Top folded wrap over the brass bar (gives plush thickness)
      for (let y = 26; y <= 31; y++) {
        const v = (y - 26) / 5;
        const hw = 7.8 + Math.sin(v * Math.PI) * 1.1;
        for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
          const u = (x - 34) / hw;
          const lit = 0.72 - u * 0.2 - Math.abs(v - 0.35) * 0.35;
          const idx = Math.max(1, Math.min(TOWEL.length - 1, Math.floor(lit * TOWEL.length)));
          px(x, y, ((x & 1) === 0 && (y & 1) === 0) ? TOWEL[Math.max(1, idx - 1)] : TOWEL[idx]);
        }
      }
    }, K);
  }

  function scene(f) {
    main.fill(0);
    const phase = (f / F) * Math.PI * 2;
    const sway = Math.sin(phase) * 3.1;
    const puff = Math.sin(phase * 2) * 0.6;
    const ringSwing = sway * 0.18;

    // 1. Back brass ring (full heavy circle behind towel wrap)
    part(() => {
      const cx = 34 + ringSwing, cy = 28.5, rOut = 17.5, rIn = 12.6;
      for (let y = Math.floor(cy - rOut - 1); y <= Math.ceil(cy + rOut + 1); y++) {
        for (let x = Math.floor(cx - rOut - 1); x <= Math.ceil(cx + rOut + 1); x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d <= rOut && d >= rIn) {
            // Tube cross-section normal + upper-left light
            const mid = (rOut + rIn) * 0.5;
            const tr = (d - mid) / ((rOut - rIn) * 0.5); // -1..1 radial
            const ang = Math.atan2(dy, dx);
            const lx = -0.55, ly = -0.7;
            const rimLight = Math.cos(ang - Math.atan2(ly, lx)) * 0.35;
            const tubeLit = Math.sqrt(Math.max(0, 1 - tr * tr * 0.85)) * 0.72 + rimLight + (tr < -0.25 ? 0.14 : -0.08 * tr);
            const idx = Math.max(0, Math.min(BRASS.length - 1, Math.floor(tubeLit * BRASS.length)));
            px(x, y, BRASS[idx]);
          }
        }
      }
      // Subtle gleam moving slightly along upper-left rim
      const gAng = -2.25 + Math.sin(phase) * 0.22;
      for (let s = -2; s <= 2; s++) {
        const a = gAng + s * 0.08;
        px(cx + Math.cos(a) * 15, cy + Math.sin(a) * 15, Math.abs(s) <= 1 ? BRASS[5] : BRASS[4]);
      }
      // Warm lower-right bounce sheen
      for (let s = -1; s <= 1; s++) {
        const a = 0.75 + s * 0.1;
        px(cx + Math.cos(a) * 14.5, cy + Math.sin(a) * 14.5, BRASS[4]);
      }
    }, KB);

    // 2. Wall-mount circular brass rosette & collar hinge at top
    part(() => {
      // Drop stem neck linking rosette to top of ring
      for (let y = 10; y <= 15; y++) {
        for (let x = 31; x <= 37; x++) {
          const u = (x - 34) / 3.2;
          const idx = Math.max(0, Math.min(BRASS.length - 1, Math.floor((0.68 - u * 0.35) * BRASS.length)));
          px(x, y, BRASS[idx]);
        }
      }
      // Stepped rosette medallion plate
      disc(34, 11.5, 6.8, 5.2, (x, y, u, v, d2) => {
        const z = Math.sqrt(1 - d2);
        const l = -0.45 * u - 0.55 * v + 0.65 * z;
        return BRASS[Math.max(0, Math.min(BRASS.length - 1, Math.floor(l * BRASS.length)))];
      });
      // Center boss knob
      disc(34, 11, 3.2, 2.5, (x, y, u, v, d2) => {
        const l = -0.5 * u - 0.6 * v + 0.7 * Math.sqrt(1 - d2);
        return BRASS[Math.max(1, Math.min(BRASS.length - 1, Math.floor(l * BRASS.length)))];
      });
      px(33, 10, BRASS[5]);
      // Tiny rivet screws left/right
      px(29, 11.5, KB); px(39, 11.5, KB);
    }, KB);

    // 3. Soft white waffle-weave towel hanging down from bottom of ring
    drawTowelBack(sway, puff);
    // Subtle dark shadow bar right where the ring crosses into the rear towel
    drawTowelFront(sway, puff);

    // 4. Tiny golden glint star drifting on brass upper-left edge
    const pulse = (f % 24);
    if (pulse >= 3 && pulse <= 11) {
      const r = pulse < 7 ? pulse - 3 : 11 - pulse;
      const sx = 21, sy = 19;
      px(sx, sy, BRASS[5]);
      for (let k = 1; k <= Math.min(2, r); k++) {
        const col = k === 2 ? BRASS[4] : BRASS[5];
        px(sx - k, sy, col); px(sx + k, sy, col); px(sx, sy - k, col); px(sx, sy + k, col);
      }
    }

    // Crisp outer silhouette reinforcement
    out.set(main);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (main[i] && !(main[i - 1] && main[i + 1] && main[i - N] && main[i + N])) {
          // Leave inner KB/K outlines intact
        }
      }
    }
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % F) + F) % F);
    screen.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_towel_ring_holder_16bit;
},
function(){
const painted_wooden_birdhouse_16bit = (() => {
  // 花模様の小さな壁掛け巣箱飾り　12fps・48コマ
  const N = 68;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const K = c32("#251728");
  const W = c32("#ffffff");
  const ROOF = [c32("#661326"), c32("#991f31"), c32("#c93038"), c32("#eb5448"), c32("#ff8970")];
  const SKY = [c32("#3b739c"), c32("#5ca0c9"), c32("#87c8eb"), c32("#bce6fa"), c32("#e6f7ff")];
  const SIDE = [c32("#2e597c"), c32("#497ea6"), c32("#6ca6cc")];
  const WOOD = [c32("#59331b"), c32("#8c552b"), c32("#bf7d43"), c32("#e3ab6b"), c32("#f7d59e")];
  const LEAF = [c32("#1e5e3e"), c32("#348f55"), c32("#63c46c")];
  const PINK = c32("#ff8cb0"), ROSE = c32("#e34d7c"), YEL = c32("#ffe054");
  const GOLD = c32("#ffd447"), BRASS_D = c32("#8a5414");
  const HOLE_IN = c32("#1e1121"), HOLE_MID = c32("#361f38");

  let cur = main;
  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    cur[y * N + x] = col;
  }
  function poly(pts, fn) {
    let minY = 999, maxY = -999;
    for (const q of pts) { if (q[1] < minY) minY = q[1]; if (q[1] > maxY) maxY = q[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
      px(x, y, col);
      if (w >= 2) { px(x + 1, y, col); px(x, y + 1, col); }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    temp.fill(0);
    cur = temp;
    fn();
    cur = main;
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (!temp[i] && edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function flower(x, y, col, center) {
    px(x - 1, y, col); px(x + 1, y, col); px(x, y - 1, col); px(x, y + 1, col);
    px(x, y, center);
  }
  function star(x, y, r, col) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : W;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function scene(f) {
    main.fill(0);
    const phase = (f / F) * Math.PI * 2;
    const perchBob = Math.sin(phase * 2) * 1.1;

    // 1. Hanging braided cord loop & brass eyelet ring visible cleanly above peak
    part(() => {
      seg(29, 7, 25, 13, WOOD[1]);
      seg(29, 7, 33, 13, WOOD[2]);
      oval(29, 7.2, 2.4, 1.9, (x, y, u, v) => v < 0 ? GOLD : BRASS_D);
      px(29, 7, W);
    }, K);

    // 2. Right angled wooden side wall (3/4 depth)
    part(() => {
      poly([[42, 26], [53, 25], [53, 52], [42, 54]], (x, y) => {
        const plank = ((x - 42) % 4 === 0) ? 0 : 1;
        const shade = y < 32 ? 0 : plank + (x < 48 ? 1 : 0);
        return SIDE[Math.min(SIDE.length - 1, shade)];
      });
      // Painted tiny side leaf accent
      px(47, 45, LEAF[0]); px(48, 44, LEAF[1]); px(49, 45, LEAF[0]);
      flower(48, 42, PINK, YEL);
    }, K);

    // 3. Front sky-blue wooden wall (pentagonal house face)
    part(() => {
      poly([[16, 28], [29, 17], [42, 27], [42, 54], [16, 54]], (x, y) => {
        // Vertical tongue-and-groove plank lines
        if ((x === 22 || x === 29 || x === 36) && y > 26 && y < 53) return SKY[1];
        const topSh = y < 29 ? -0.22 : 0;
        const lit = 0.68 - (x - 16) / 36 * 0.25 + (30 - Math.abs(y - 36)) / 80 + topSh;
        return SKY[Math.max(0, Math.min(SKY.length - 1, Math.floor(lit * SKY.length)))];
      });
      // Crisp soft cream corner trim strips
      for (let y = 29; y <= 53; y++) { px(16, y, SKY[4]); px(41, y, SKY[2]); }
      // Cute hand-painted green leafy vine across bottom front
      for (let x = 18; x <= 39; x++) {
        const vy = 49 + Math.round(Math.sin((x - 18) * 0.45) * 1.3);
        px(x, vy, LEAF[1]);
        if (x % 5 === 1) { px(x, vy - 1, LEAF[2]); px(x - 1, vy - 1, LEAF[0]); }
        if (x % 5 === 3) px(x, vy + 1, LEAF[0]);
      }
      // Small decorative painted flowers around front face (crisp & bright)
      flower(20, 37, PINK, YEL);
      flower(38, 37, W, YEL);
      flower(22, 46, W, ROSE);
      flower(36, 46, PINK, YEL);
      px(20, 39, LEAF[2]); px(38, 39, LEAF[2]);
      // Tiny petal buds
      px(25, 48, ROSE); px(33, 48, YEL); px(29, 50, PINK);
      // Tiny painted heart/leaf right under peak
      px(28, 22, ROSE); px(30, 22, ROSE); px(29, 23, ROSE);
    }, K);

    // 4. Scalloped wooden base plinth shelf
    part(() => {
      poly([[13, 53], [44, 53], [55, 51], [55, 55], [44, 57], [13, 57]], (x, y) => {
        if (y === 53 || y === 54 && x < 44) return WOOD[4];
        if (x > 44) return WOOD[1];
        return WOOD[y < 56 ? 2 : 0];
      });
      // Cute scalloped bumps underneath front edge
      for (let x = 16; x <= 41; x += 6) oval(x, 57.5, 2.2, 1.5, WOOD[1]);
    }, K);

    // 5. Entrance circular hole with wooden bezel ring
    part(() => {
      oval(29, 34, 6.2, 6.4, (x, y, u, v) => {
        const l = -0.45 * u - 0.5 * v + 0.55;
        return WOOD[Math.max(0, Math.min(WOOD.length - 1, Math.floor(l * WOOD.length)))];
      });
      oval(29, 34, 4.4, 4.6, (x, y, u, v) => (v > 0.3 ? HOLE_MID : HOLE_IN));
      // Subtle rim light inside bottom lip of hole
      px(28, 38, WOOD[3]); px(29, 38, WOOD[4]); px(30, 38, WOOD[3]);
    }, K);

    // 6. Red shingled gable roof (overhanging front & right side)
    part(() => {
      // Right sloped roof plane
      poly([[29, 12], [44, 11], [58, 24], [46, 28]], (x, y) => {
        const row = Math.floor((y - 12) / 4);
        const col = Math.floor((x - row * 1.5) / 4);
        const scallop = ((y - 12) % 4 === 3) ? 0 : (((col & 1) ? 1 : 0));
        return ROOF[Math.max(0, Math.min(ROOF.length - 1, 1 + scallop + (y < 18 ? 1 : 0)))];
      });
      // Front red fascia/overhang trim molding
      poly([[11, 28], [29, 12], [47, 27], [45, 30], [29, 16], [13, 30]], (x, y) => {
        if (y < 19) return ROOF[4];
        return x < 29 ? ROOF[3] : ROOF[1];
      });
      // Bright crest ridge cap along top peak
      seg(29, 12, 43, 11, ROOF[4], 2);
      // Warm cream tiny highlight line along left gable trim
      seg(12, 28, 28, 13, c32("#ffd0c4"));
    }, K);

    // 7. Clean cylindrical wooden perch peg projecting neatly beneath entrance (bobs softly)
    const py = 43 + perchBob;
    part(() => {
      seg(29, py, 29, py + 4.2, WOOD[2], 2);
      px(28, py + 1, WOOD[4]);
      px(28, py + 2, WOOD[3]);
      oval(29.5, py + 4.8, 2.1, 1.6, (x, y, u, v) => v < 0 ? WOOD[4] : WOOD[1]);
      px(29, py + 4, W);
    }, K);

    // 8. Small golden star sparkles orbiting gently around the round entrance hole
    for (let s = 0; s < 3; s++) {
      const a = phase + s * ((Math.PI * 2) / 3);
      const sx = 29 + Math.cos(a) * 11.2;
      const sy = 33.5 + Math.sin(a) * 9.5;
      const tw = (Math.sin(phase * 3 + s * 2.1) + 1) * 0.5;
      if (tw > 0.25) {
        star(sx, sy, tw > 0.72 ? 2 : 1, s === 0 ? GOLD : c32("#fff299"));
      }
    }
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % F) + F) % F);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return painted_wooden_birdhouse_16bit;
},
function(){
const desert_solar_glider_16bit = (() => {
  // 青い太陽翼が広がる無人滑空機　12fps・48コマ
  const N = 68;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const K = c32("#1c2038");
  const W = c32("#ffffff");
  const BODY = [c32("#7d92b3"), c32("#aec2db"), c32("#dce6f2"), c32("#f2f7fc"), W];
  const SOLAR = [c32("#0f2459"), c32("#173a82"), c32("#2156b0"), c32("#357ad6"), c32("#66b0f5")];
  const GRID = c32("#6daee8");
  const SHEEN = c32("#e8fbff");
  const GLOW = c32("#ffe885");
  const WIND = c32("#cde6f7");
  const DOME = [c32("#172440"), c32("#336299"), c32("#96defa")];

  let cur = main;
  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    cur[y * N + x] = col;
  }
  function poly(pts, fn) {
    let minY = 999, maxY = -999;
    for (const q of pts) { if (q[1] < minY) minY = q[1]; if (q[1] > maxY) maxY = q[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) {
          px(x, y, typeof fn === "function" ? fn(x, y, t, ex, ey, w) : fn);
        }
      }
    }
  }
  function part(fn, edge = K) {
    temp.fill(0);
    cur = temp;
    fn();
    cur = main;
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (!temp[i] && edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function drawSmoothWing(ax0, ay0, ax1, ay1, halfChord0, halfChord1, flex, sweepX, isFront) {
    const len = Math.max(24, Math.ceil(Math.hypot(ax1 - ax0, ay1 - ay0)));
    const nx = -(ay1 - ay0) / Math.hypot(ax1 - ax0, ay1 - ay0);
    const ny = (ax1 - ax0) / Math.hypot(ax1 - ax0, ay1 - ay0);
    // Ensure wing normal points downward along screen Y for consistent leading/trailing edges
    const sx = ny < 0 ? -nx : nx;
    const sy = ny < 0 ? -ny : ny;

    for (let i = 0; i <= len; i++) {
      const u = i / len;
      const fx = ax0 + (ax1 - ax0) * u;
      const fy = ay0 + (ay1 - ay0) * u + flex * (u * u);
      const hc = halfChord0 + (halfChord1 - halfChord0) * u;
      // Clean solid photovoltaic cell divisions (every 5 px along span)
      const isRib = (i > 2 && i < len - 1 && (i % 6 === 0));
      for (let c = -Math.ceil(hc * 1.4); c <= Math.ceil(hc * 1.4); c++) {
        const v = c / hc; // -1 leading edge .. +1 trailing edge
        if (Math.abs(v) > 1.0) continue;
        const wx = fx + sx * c;
        const wy = fy + sy * c;
        let col;
        if (v < -0.64) col = W; // Crisp bright white leading edge spar
        else if (v > 0.72) col = BODY[1]; // Clean cool shaded trailing edge
        else {
          const sh = Math.abs(wx + wy * 0.4 - sweepX);
          if (sh < 1.8) col = SHEEN;
          else if (sh < 3.6) col = SOLAR[4];
          else if (isRib) col = GRID;
          else if (Math.abs(v) < 0.08) col = SOLAR[0]; // Crisp longitudinal cell split
          else col = SOLAR[isFront ? (v < 0 ? 2 : 1) : (v < 0 ? 2 : 1)];
        }
        px(wx, wy, col);
      }
    }
    return [ax1, ay1 + flex];
  }
  function star(x, y, r, col) {
    if (r < 1) return;
    px(x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : W;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function scene(f) {
    main.fill(0);
    const phase = (f / F) * Math.PI * 2;
    const bob = Math.sin(phase) * 1.4;
    const tipFlex = Math.sin(phase - 0.35) * 2.8;
    const sweepX = ((f / F) * 92) - 12;

    // 1. Subtle crisp desert glide stream trails off wingtips
    const tw = (f % 24) / 24;
    for (let k = 0; k < 4; k++) {
      px(10 - k - tw * 1.6, 46 + bob + tipFlex + (k >> 1), k < 1 ? W : WIND);
      px(57 + k + tw * 1.6, 17 + bob + tipFlex * 0.9 - (k >> 1), WIND);
    }

    // 2. Far rear solar wing (extending upper-right cleanly)
    part(() => {
      const tip = drawSmoothWing(35, 31 + bob, 57, 19 + bob, 4.3, 2.7, tipFlex * 0.9, sweepX, false);
      // Graceful upturned winglet
      poly([[tip[0] - 1, tip[1] - 2], [tip[0] + 2, tip[1] - 6], [tip[0] + 3, tip[1] + 1], [tip[0] + 1, tip[1] + 3]], (x, y) => y < tip[1] - 2 ? W : BODY[2]);
    }, K);

    // 3. Sleek T-tail fin & horizontal solar stabilizer
    part(() => {
      poly([[48, 37 + bob], [55, 33 + bob], [58, 43 + bob], [50, 44 + bob]], (x, y) => x < 53 ? BODY[4] : BODY[2]);
      drawSmoothWing(51, 33 + bob, 60, 29 + bob, 2.1, 1.5, 0, sweepX, false);
    }, K);

    // 4. Sleek tapered white composite fuselage boom
    part(() => {
      // Smooth aerodynamic nosecone curving forward-left
      cap(12, 29 + bob, 22, 32 + bob, 1.0, 3.6, (x, y, t, ex, ey, w) => {
        const l = -ey / (w || 1) * 0.7 + 0.55;
        return BODY[Math.max(0, Math.min(4, Math.floor(l * 5)))];
      });
      // Mid cabin pod
      cap(22, 32 + bob, 34, 35.5 + bob, 3.6, 3.2, (x, y, t, ex, ey, w) => {
        const l = -ey / (w || 1) * 0.72 + 0.56;
        return BODY[Math.max(0, Math.min(4, Math.floor(l * 5)))];
      });
      // Slender tapered tail boom
      cap(34, 35.5 + bob, 54, 42 + bob, 3.1, 1.4, (x, y, t, ex, ey, w) => {
        const l = -ey / (w || 1) * 0.72 + 0.56;
        return BODY[Math.max(0, Math.min(4, Math.floor(l * 5)))];
      });
      // Dark glossy nose camera sensor lens
      px(13, 30 + bob, DOME[0]); px(14, 30 + bob, DOME[1]); px(13, 29 + bob, DOME[2]);
      // Sleek canopy stripe accent
      px(20, 30 + bob, DOME[1]); px(21, 30 + bob, DOME[2]); px(22, 31 + bob, DOME[1]);
    }, K);

    // 5. Long sweeping foreground left solar wing
    part(() => {
      const tip = drawSmoothWing(34, 35.5 + bob, 10, 46 + bob, 4.6, 2.9, tipFlex, sweepX, true);
      // Sleek upturned foreground winglet
      poly([[tip[0], tip[1] - 2], [tip[0] - 2, tip[1] - 7], [tip[0] + 2, tip[1] - 3], [tip[0] + 2, tip[1] + 2]], (x, y) => x < tip[0] + 1 ? W : BODY[2]);
      // Smooth aerodynamic wing-root fairing blend
      cap(31, 34.5 + bob, 37, 36 + bob, 2.5, 2.2, (x, y, t, ex, ey) => ey < 0 ? W : BODY[3]);
    }, K);

    // 6. Sun reflection glints twinkling cleanly off blue solar wing cells
    const s1 = Math.sin(phase * 2);
    if (s1 > 0.35) star(22, 41 + bob + tipFlex * 0.3, s1 > 0.75 ? 2 : 1, GLOW);
    const s2 = Math.sin(phase * 2 + 2.4);
    if (s2 > 0.35) star(46, 25 + bob + tipFlex * 0.4, s2 > 0.75 ? 2 : 1, SHEEN);
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % F) + F) % F);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_solar_glider_16bit;
},
function(){
const banded_collar_linen_16bit = (() => {
  // 立ち襟の生成りリネンシャツ　12fps・48コマ
  const N = 68;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const K = c32("#362620");
  const W = c32("#ffffff");
  const LIN = [c32("#8a7460"), c32("#b09b84"), c32("#cfc0aa"), c32("#e8dcc7"), c32("#f7efe0"), c32("#fffaf0")];
  const IN = [c32("#6b5949"), c32("#8a7562"), c32("#ad9984")];
  const STITCH = c32("#a8947d");
  const PEARL = [c32("#b0c4d4"), c32("#e8eff5"), W, c32("#ffdce8")];
  const TAG = c32("#667a8a");

  let cur = main;
  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    cur[y * N + x] = col;
  }
  function poly(pts, fn) {
    let minY = 999, maxY = -999;
    for (const q of pts) { if (q[1] < minY) minY = q[1]; if (q[1] > maxY) maxY = q[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edge = K) {
    temp.fill(0);
    cur = temp;
    fn();
    cur = main;
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (!temp[i] && edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function slub(x, y) {
    // Organic breathable linen weave micro-texture
    const h = ((x * 37 + y * 13) ^ (x * 7)) & 31;
    if (h === 0) return -0.16;
    if (h === 5) return 0.12;
    return 0;
  }

  function scene(f) {
    main.fill(0);
    const phase = (f / F) * Math.PI * 2;
    const breezeL = Math.sin(phase) * 1.4;
    const breezeR = Math.sin(phase - 0.5) * 1.5;
    const hemSway = Math.sin(phase - 0.25) * 1.6;

    // 1. Inside back neck collar cavity (gives crisp tailored depth)
    part(() => {
      poly([[26, 10], [42, 10], [40, 19], [28, 19]], (x, y) => {
        if (y >= 13 && y <= 15 && x >= 32 && x <= 36) return TAG;
        return IN[Math.max(0, Math.min(2, Math.floor((y - 9) / 4)))];
      });
    }, K);

    // 2. Left & right relaxed half-rolled sleeves (trimmed nicely to ~80% occ)
    part(() => {
      poly([
        [20, 16], [23, 31], [17 + breezeL, 38], [11 + breezeL * 1.1, 34], [14, 22]
      ], (x, y) => {
        const fold = Math.sin((y - x * 0.4) * 0.65 + phase) * 0.18;
        const lit = 0.72 + fold - (y - 17) / 36 + slub(x, y);
        return LIN[Math.max(0, Math.min(5, Math.floor(lit * 6)))];
      });
      poly([
        [11 + breezeL * 1.1, 34], [17 + breezeL, 38], [15 + breezeL, 41], [9 + breezeL * 1.1, 37]
      ], (x, y) => y < 37 ? LIN[5] : LIN[2]);
    }, K);

    part(() => {
      poly([
        [48, 16], [45, 31], [51 + breezeR, 38], [57 + breezeR * 1.1, 34], [54, 22]
      ], (x, y) => {
        const fold = Math.sin((y + x * 0.4) * 0.65 + phase) * 0.18;
        const lit = 0.56 + fold - (y - 17) / 36 + slub(x, y);
        return LIN[Math.max(0, Math.min(5, Math.floor(lit * 6)))];
      });
      poly([
        [57 + breezeR * 1.1, 34], [51 + breezeR, 38], [53 + breezeR, 41], [59 + breezeR * 1.1, 37]
      ], (x, y) => y < 37 ? LIN[4] : LIN[1]);
    }, K);

    // 3. Main torso linen shirt with gentle curved shirttail hem & breeze ripple
    part(() => {
      for (let y = 15; y <= 59; y++) {
        const v = (y - 15) / 44;
        const halfW = 13.5 + Math.pow(v, 1.3) * 3.2 + (y < 23 ? (y - 15) * 0.25 : 0);
        const cx = 34 + hemSway * Math.pow(v, 1.8);
        for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x++) {
          const u = (x - cx) / halfW;
          const maxY = 58.5 - u * u * 4.8 + Math.sin(u * 4 + phase) * 0.6;
          if (y > maxY) continue;
          if (y < 15 + Math.abs(u) * 2.5) continue;
          // Gentle vertical linen drapery folds
          const drape = Math.sin(u * Math.PI * 2.8 - phase * 0.6) * 0.22 * v;
          const lit = 0.66 - u * 0.18 - v * 0.08 + drape + slub(x, y);
          let col = LIN[Math.max(0, Math.min(5, Math.floor(lit * 6)))];
          // Side hem curved stitch border
          if (y > maxY - 1.5 && (x & 1) === 0) col = STITCH;
          // Shoulder yoke horizontal seam
          if (y === 20 && Math.abs(u) > 0.22) col = STITCH;
          px(x, y, col);
        }
      }

      // Left chest patch pocket (right side visually)
      const pkx = 39 + Math.round(hemSway * 0.18);
      for (let y = 26; y <= 35; y++) {
        for (let x = pkx; x <= pkx + 8; x++) {
          const edge = (x === pkx || x === pkx + 8 || y === 35);
          if (edge) px(x, y, STITCH);
          else if (y === 26 || y === 27) px(x, y, y === 26 ? LIN[5] : STITCH);
          else px(x, y, LIN[Math.max(2, Math.min(4, 3 + (x < pkx + 4 ? 1 : 0)))]);
        }
      }
      // Subtle angled bottom corners of pocket
      px(pkx, 35, LIN[2]); px(pkx + 8, 35, LIN[2]);

      // Vertical center placket band + crisp stitch edges
      for (let y = 17; y <= 58; y++) {
        const v = (y - 14) / 46;
        const pcx = 34 + hemSway * Math.pow(v, 1.8);
        px(pcx - 2, y, STITCH);
        px(pcx - 1, y, LIN[4]);
        px(pcx, y, LIN[5]);
        px(pcx + 1, y, LIN[3]);
        px(pcx + 2, y, STITCH);
      }

      // 5 pearlescent shell buttons neatly aligned down the placket
      const sheenIdx = Math.floor((f / F) * 7);
      for (let b = 0; b < 5; b++) {
        const by = 22 + b * 8;
        const v = (by - 14) / 46;
        const bx = Math.round(34 + hemSway * Math.pow(v, 1.8));
        px(bx - 1, by, PEARL[0]);
        px(bx, by, b === sheenIdx ? W : PEARL[1]);
        px(bx, by - 1, PEARL[2]);
        px(bx + 1, by, b === sheenIdx ? PEARL[3] : PEARL[0]);
        px(bx, by + 1, LIN[0]);
      }
    }, K);

    // 4. Signature crisp standing band collar (立ち襟) wrapping cleanly around front neck
    part(() => {
      // Left band collar wing
      poly([[25, 10], [32, 16], [32, 20], [24, 15]], (x, y) => y < 13 ? LIN[5] : y > 17 ? LIN[2] : LIN[4]);
      // Right band collar wing
      poly([[43, 10], [36, 16], [36, 20], [44, 15]], (x, y) => y < 13 ? LIN[4] : y > 17 ? LIN[1] : LIN[3]);
      // Crisp small collar stitch line
      px(26, 12, STITCH); px(29, 14, STITCH); px(42, 12, STITCH); px(39, 14, STITCH);
      // Top collar button
      px(33, 17, PEARL[2]); px(33, 18, PEARL[0]);
    }, K);

    // Subtle crisp summer air breeze wisps slipping off right hem
    const bw = (f % 24) / 24;
    if (bw < 0.7) {
      const wx = 53 + bw * 6;
      const wy = 49 - Math.sin(bw * 3.14) * 2;
      px(wx, wy, W); px(wx + 1, wy, LIN[5]); px(wx + 2, wy, W);
    }
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % F) + F) % F);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return banded_collar_linen_16bit;
},
function(){
const ear_thermometer_cover_16bit = (() => {
  // 体温計の保護カバー小箱　12fps・48コマ
  const N = 68;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const K = c32("#202840");
  const W = c32("#ffffff");
  const BOXW = [c32("#9ab0cc"), c32("#c8d7eb"), c32("#e8f0fa"), W];
  const BOXB = [c32("#1f598c"), c32("#2e7db8"), c32("#52a8e0"), c32("#8ed0f7")];
  const BOXR = [c32("#6b85a8"), c32("#8ca8cc"), c32("#b0c7e3")];
  const IN = c32("#192842");
  const TIP = [c32("#5c98bd"), c32("#8ecae6"), c32("#c8eeff"), c32("#ebfbff"), W];
  const GLINT = c32("#d6fbff");

  let cur = main;
  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    cur[y * N + x] = col;
  }
  function poly(pts, fn) {
    let minY = 999, maxY = -999;
    for (const q of pts) { if (q[1] < minY) minY = q[1]; if (q[1] > maxY) maxY = q[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    temp.fill(0);
    cur = temp;
    fn();
    cur = main;
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (!temp[i] && edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function drawConeCover(cx, baseY, h, wBot, wTop, glintPos) {
    part(() => {
      // Base translucent flared rim collar
      oval(cx, baseY, wBot + 1.2, 2.2, (x, y, u, v) => v < 0 ? TIP[3] : TIP[0]);
      // Conical clear plastic sheath body
      for (let y = Math.round(baseY - h); y <= Math.round(baseY); y++) {
        const t = (baseY - y) / h; // 0 bottom .. 1 tip
        const hw = wBot + (wTop - wBot) * t;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / Math.max(0.5, hw);
          let col;
          if (Math.abs(glintPos - t) < 0.14 && u > -0.65 && u < 0.2) col = W;
          else if (u < -0.35) col = TIP[4];
          else if (u < 0.15) col = TIP[2];
          else if (u < 0.55) col = TIP[1];
          else col = TIP[0];
          px(x, y, col);
        }
      }
      // Crisp translucent tip lens highlight
      oval(cx, baseY - h, wTop + 0.5, 1.2, (x, y, u, v) => v < 0 ? W : TIP[3]);
      // Crisp bright specular streak tapering cleanly up left cone slope
      for (let i = 2; i < h - 1; i++) {
        const t = i / h;
        const hw = wBot + (wTop - wBot) * t;
        px(cx - hw * 0.5, baseY - i, W);
        if (i % 3 === 0) px(cx + hw * 0.3, baseY - i, TIP[3]);
      }
    }, K);
  }
  function star(x, y, r) {
    if (r < 1) return;
    px(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? GLINT : W;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }

  function scene(f) {
    main.fill(0);
    // Smooth pop-up bounce animation for the hero center probe cover!
    let lift = 0, glintPos = -1;
    if (f >= 6 && f <= 20) {
      const u = (f - 6) / 14;
      lift = Math.sin(u * Math.PI) * 9.5;
      if (u > 0.25 && u < 0.75) lift = Math.max(lift, 7.8 + Math.sin((u - 0.25) * 6.28) * 1.1);
      glintPos = (u * 1.6) - 0.2;
    } else if (f > 20 && f < 26) {
      const u = (f - 20) / 6;
      lift = Math.sin(u * Math.PI) * 1.2;
    }

    // 1. Open perforated back flap standing behind box opening
    part(() => {
      poly([[15, 22], [43, 22], [49, 13], [22, 13]], (x, y) => {
        if (y < 16) return BOXB[2];
        return BOXW[3];
      });
    }, K);

    // 2. Back interior cavity behind box rim
    part(() => {
      poly([[15, 22], [43, 22], [53, 18], [26, 18]], IN);
    }, K);

    // 3. Row of crisp tapered translucent conical probe covers tucked inside dispenser!
    drawConeCover(22.5, 25, 13, 3.6, 0.9, -1);
    drawConeCover(38.5, 25, 13, 3.6, 0.9, -1);
    drawConeCover(30.5, 25.5 - lift, 15.5, 4.1, 1.0, glintPos);

    // 4. Clean clinical white & sky-blue dispenser box front + right 3D side
    part(() => {
      // Right 3/4 side wall
      poly([[43, 25], [55, 21], [55, 53], [43, 58]], (x, y) => {
        if (y > 46) return BOXB[0];
        if (y === 46 || y === 45) return BOXB[2];
        return BOXR[x < 49 ? 2 : 1];
      });
      // Top bevel right lip edge
      poly([[43, 25], [55, 21], [53, 19], [42, 23]], BOXW[2]);

      // Front clean white/sky-blue box face
      poly([[13, 25], [43, 25], [43, 58], [13, 58]], (x, y) => {
        // Bottom crisp sky-blue stripe band
        if (y >= 49) return x < 30 ? BOXB[2] : BOXB[1];
        if (y >= 46) return BOXB[3];
        // Upper header accent bar
        if (y >= 26 && y <= 29) return x < 28 ? BOXB[2] : BOXB[1];
        // Crisp white body shading slightly cool-blue toward right edge
        return x > 38 ? BOXW[1] : x > 31 ? BOXW[2] : BOXW[3];
      });

      // Clean medical cross emblem icon inside sky-blue badge on front panel
      oval(23, 38, 5.2, 5.2, BOXW[2]);
      oval(23, 38, 4.3, 4.3, BOXB[2]);
      for (let d = -2; d <= 2; d++) { px(23 + d, 38, W); px(23, 38 + d, W); }
      px(22, 37, W); px(24, 37, W);

      // Minimal graphic lines (label text feel) next to emblem
      for (let x = 31; x <= 39; x++) { px(x, 35, BOXB[1]); if (x < 37) px(x, 38, BOXW[0]); px(x, 41, BOXW[1]); }
      // Tiny clean ear-thermometer icon badge on bottom blue band
      for (let x = 18; x <= 25; x++) px(x, 53, BOXB[3]);
      px(28, 53, W); px(29, 53, W); px(30, 53, W);
      px(36, 53, W); px(38, 53, W); px(39, 53, W);
      // Curved thumb-notch cutout along top front lip
      oval(28, 25, 6.2, 2.2, IN);
      // Crisp specular highlight corner edge
      for (let y = 26; y <= 57; y++) px(13, y, W);
    }, K);

    // 5. Tiny crisp sparkle glints when hero probe cover pops up!
    if (f >= 10 && f <= 20) {
      const r = f < 15 ? Math.min(2, f - 10) : Math.min(2, 20 - f);
      star(37, 8 + Math.round(9 - lift), r);
    }
    if (f >= 28 && f <= 36) {
      const r = f < 32 ? Math.min(1, f - 28) : 0;
      if (r > 0) star(22, 13, 1);
    }
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % F) + F) % F);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ear_thermometer_cover_16bit;
},
function(){
const kids_house_frame_bed_16bit = (() => {
  // 屋根枠が可愛い家型子どもベッド　12fps・48コマ
  const N = 68;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const K = c32("#2c1e1a");
  const W = c32("#ffffff");
  const BIRCH = [c32("#7a5a42"), c32("#a88463"), c32("#cfad87"), c32("#ebd1ae"), c32("#f9ecd4")];
  const QUILT = [c32("#2e5785"), c32("#4d85bf"), c32("#7cb8e8"), c32("#b0dcf7"), c32("#e1f4ff")];
  const SHEET = [c32("#a6b8cf"), c32("#d7e3f2"), W];
  const PILL = [c32("#b5c2d4"), c32("#e6edf7"), W];
  const PINK = c32("#f7a3bc"), ROSE = c32("#cc6283");
  const STAR = [c32("#ffd447"), c32("#fff39e"), c32("#99d6ff"), c32("#ffacc5")];
  const CORD = c32("#543d32");

  let cur = main;
  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    cur[y * N + x] = col;
  }
  function poly(pts, fn) {
    let minY = 999, maxY = -999;
    for (const q of pts) { if (q[1] < minY) minY = q[1]; if (q[1] > maxY) maxY = q[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 2) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
      px(x, y, col);
      if (w >= 2) { px(x + 1, y, col); px(x, y + 1, col); }
      if (w >= 3) { px(x + 1, y + 1, col); px(x - 1, y, col); }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    temp.fill(0);
    cur = temp;
    fn();
    cur = main;
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (!temp[i] && edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function miniStar(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    px(x, y, W);
    px(x - 1, y, col); px(x + 1, y, col); px(x, y - 1, col); px(x, y + 1, col);
    px(x - 2, y, col); px(x + 2, y, col); px(x, y + 2, col);
  }

  function scene(f) {
    main.fill(0);
    const phase = (f / F) * Math.PI * 2;
    const puff = Math.sin(phase) * 0.65;
    const sway = Math.sin(phase) * 1.4;

    // 1. Rear pale birch house frame posts + back gable + ridge beam
    part(() => {
      // Back posts
      poly([[19, 25], [22, 25], [22, 46], [19, 46]], BIRCH[1]);
      poly([[53, 25], [56, 25], [56, 46], [53, 46]], BIRCH[0]);
      // Back safety slats
      poly([[21, 36], [54, 36], [54, 39], [21, 39]], BIRCH[1]);
      // Back roof slope triangle
      seg(19, 26, 37, 9, BIRCH[2], 2);
      seg(55, 26, 37, 9, BIRCH[1], 2);
      // Top ridge connecting beam from front peak (29, 10) to back peak (39, 9)?
      // Actually let's use clean front-facing house roof frame angled gently:
      // Left post front x=11, right post front x=48 -> back right x=58, back left x=20
      // Ridge runs front-to-back? Or classic sideways house bed (ridge running left->right!):
      // Left A-frame gable (14,32)-(21,11)-(28,32), right A-frame gable (46,32)-(53,11)-(60,32), ridge (21,11)-(53,11)!
      // Oh!! Classic Montessori side-view house bed looks SO iconic and recognizable!
    }, K);

    // Clear and draw clean classic sideways house bed properly:
    main.fill(0);

    // 1. Back roof rafters + back rail behind mattress
    part(() => {
      // Back vertical corner posts
      poly([[21, 29], [24, 29], [24, 53], [21, 53]], BIRCH[1]);
      poly([[55, 29], [58, 29], [58, 53], [55, 53]], BIRCH[0]);
      // Rear horizontal headboard/back safety bar
      poly([[23, 39], [56, 39], [56, 42], [23, 42]], (x, y) => y === 39 ? BIRCH[3] : BIRCH[1]);
      // Rear slanted rafters meeting ridge ends
      seg(22, 29, 18, 12, BIRCH[1], 2);
      seg(56, 29, 50, 12, BIRCH[0], 2);
      // Top wooden ridge beam running cleanly left-to-right!
      poly([[16, 9], [52, 9], [52, 13], [16, 13]], (x, y) => y === 9 || y === 10 ? BIRCH[4] : y === 11 ? BIRCH[2] : BIRCH[0]);
      // Back right lower slat rail
      poly([[48, 35], [57, 29], [57, 32], [48, 38]], BIRCH[1]);
    }, K);

    // 2. Plump fluffy mattress, pillow & sky-blue quilted duvet!
    part(() => {
      // White fitted mattress base
      poly([[11, 46], [49, 46], [56, 41], [20, 41]], (x, y) => y > 45 ? SHEET[0] : SHEET[2]);
      poly([[11, 46], [49, 46], [49, 52], [11, 52]], (x, y) => y < 48 ? SHEET[2] : SHEET[1]);

      // Plump cream-white pillow at head (left)
      oval(21, 41 - puff * 0.3, 6.8, 3.6, (x, y, u, v) => PILL[v < -0.2 ? 2 : v < 0.45 ? 1 : 0]);
      // Cute tiny pastel pink heart/star accent cushion tucked in front of pillow
      oval(25, 42, 3.2, 2.5, (x, y, u, v) => v < 0 ? PINK : ROSE);

      // Turned-down white sheet cuff
      poly([[25, 40], [32, 39], [36, 46], [28, 46]], (x, y) => y < 42 ? W : SHEET[1]);

      // Puffy sky-blue quilted duvet draped thickly over right 2/3 of bed
      poly([
        [29, 39 - puff * 0.5], [47, 38 - puff * 0.4], [55, 41 - puff * 0.2],
        [54, 49], [48, 53], [27, 53], [26, 46]
      ], (x, y) => {
        // Quilted pocket wave lines
        const qx = Math.sin((x - 27) * 0.72);
        const qy = Math.sin((y - 38) * 0.85);
        const quiltBump = (qx * qy) * 0.14;
        const lit = 0.72 - (y - 38) / 22 + quiltBump + (x < 40 ? 0.1 : -0.08);
        return QUILT[Math.max(0, Math.min(4, Math.floor(lit * 5)))];
      });
      // Soft bright blanket top sheen highlight
      seg(32, 40 - puff * 0.5, 46, 39 - puff * 0.4, QUILT[4], 1);
      // Subtle stitched quilt dimples
      px(36, 43, QUILT[1]); px(43, 43, QUILT[1]); px(40, 48, QUILT[1]); px(47, 48, QUILT[0]);
    }, K);

    // 3. Cute star garland hanging beneath the ridge beam! (gently sways)
    const stars = [
      { x: 22, y: 19, c: STAR[0] },
      { x: 28, y: 22, c: STAR[2] },
      { x: 34, y: 23, c: STAR[3] },
      { x: 40, y: 22, c: STAR[0] },
      { x: 46, y: 19, c: STAR[2] }
    ];
    // Twine string curving between gable peaks
    for (let x = 18; x <= 50; x++) {
      const u = (x - 34) / 16;
      const sy = 19.5 - u * u * 7.2 + Math.sin(phase) * (1 - u * u) * 1.4;
      px(x, sy, CORD);
    }
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const u = (s.x - 34) / 16;
      const bob = Math.sin(phase * 2 + i * 0.9) * 0.8 + sway * (1 - u * u) * 0.6;
      part(() => miniStar(s.x, s.y + bob, s.c), K);
    }

    // 4. Foreground birch wood bed base rail, cute chunky legs & front A-frame gable rafters!
    part(() => {
      // Front wooden bed base rail
      poly([[9, 51], [49, 51], [49, 55], [9, 55]], (x, y) => y === 51 ? BIRCH[4] : y < 54 ? BIRCH[2] : BIRCH[0]);
      // Side wooden base rail receding back-right
      poly([[49, 51], [59, 44], [59, 48], [49, 55]], BIRCH[1]);
      // Front left & right vertical house corner posts
      poly([[9, 29], [13, 29], [13, 59], [9, 59]], (x, y) => x === 9 || x === 10 ? BIRCH[4] : BIRCH[2]);
      poly([[47, 29], [51, 29], [51, 59], [47, 59]], (x, y) => x === 47 || x === 48 ? BIRCH[3] : BIRCH[1]);
      // Cute short rear right leg foot
      poly([[56, 47], [59, 47], [59, 54], [56, 54]], BIRCH[0]);
      // Cute front horizontal safety side bar rail on left edge
      poly([[11, 35], [22, 30], [22, 33], [11, 38]], BIRCH[3]);
      // Front slanted gable roof rafters framing front opening
      seg(10, 30, 17, 11, BIRCH[3], 3);
      seg(49, 30, 51, 11, BIRCH[2], 3);
      // Warm birch highlight strokes along top edges
      seg(11, 29, 17, 11, BIRCH[4], 1);
      seg(16, 9, 51, 9, BIRCH[4], 1);
      // Corner screw dowels
      px(11, 53, BIRCH[0]); px(49, 53, BIRCH[0]); px(11, 32, BIRCH[0]); px(49, 32, BIRCH[0]);
    }, K);

    // 5. Tiny cozy twinkle beside a garland star
    const tw = f % 24;
    if (tw >= 4 && tw <= 10) {
      px(34, 15, W);
      if (tw >= 6 && tw <= 8) { px(33, 15, STAR[1]); px(35, 15, STAR[1]); px(34, 14, STAR[1]); px(34, 16, STAR[1]); }
    }
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % F) + F) % F);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kids_house_frame_bed_16bit;
},
function(){
const brass_baritone_horn_16bit = (() => {
  // 豊かな丸音の小型バリトンホルン　12fps・48コマ
  const N = 68;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const K = c32("#2b150e");
  const W = c32("#fffce0");
  const BRASS = [c32("#54250b"), c32("#8f4710"), c32("#c77818"), c32("#ebb02f"), c32("#ffda63"), c32("#fff5b8")];
  const BELL_IN = [c32("#36150a"), c32("#5e240e"), c32("#8c3c14"), c32("#ba641c")];
  const SLV = [c32("#596070"), c32("#9ba3b5"), c32("#dde3f0"), W];
  const WAVE = [c32("#d98b18"), c32("#ffc83b"), c32("#fff094")];

  let cur = main;
  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    cur[y * N + x] = col;
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp = BRASS) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) {
          const lit = (-0.5 * ex - 0.65 * ey) / (w || 1) * 0.55 + 0.55;
          px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(lit * ramp.length)))]);
        }
      }
    }
  }
  function tubeArc(cx, cy, rx, ry, a0, a1, rStart, rEnd) {
    const n = 22;
    let prev = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const a = a0 + (a1 - a0) * t;
      const curP = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      cap(prev[0], prev[1], curP[0], curP[1], rStart + (rEnd - rStart) * ((i - 1) / n), rStart + (rEnd - rStart) * t);
      prev = curP;
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    temp.fill(0);
    cur = temp;
    fn();
    cur = main;
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (!temp[i] && edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function drawWaveArc(cx, cy, r, a0, a1, col) {
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * (i / steps);
      px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, col);
      px(cx + Math.cos(a) * (r + 0.6), cy + Math.sin(a) * (r + 0.6), col);
    }
  }

  function scene(f) {
    main.fill(0);
    const phase = (f / F) * Math.PI * 2;
    const p1 = Math.max(0, Math.sin(phase * 2)) * 2.5;
    const p2 = Math.max(0, Math.sin(phase * 2 - 2.1)) * 2.5;
    const p3 = Math.max(0, Math.sin(phase * 2 - 4.2)) * 2.5;
    const presses = [p1, p2, p3];

    // 1. Rear inner tuning slide loops (gives rich authentic multi-coil brass baritone depth!)
    part(() => {
      // Inner rear oval loop sweeping behind valves
      tubeArc(37, 36, 10, 12, Math.PI * 0.2, Math.PI * 1.15, 2.2, 2.2);
      // Horizontal brace struts
      cap(27, 46, 40, 46, 1.3, 1.3);
    }, K);

    // 2. Large iconic outer vertical oval body coil & bottom bow!
    part(() => {
      // Lower wide rounded U-bow at bottom (y=46..58)
      tubeArc(32, 47, 13.5, 10.5, 0, Math.PI, 4.3, 4.6);
      // Right vertical thick brass tubing climbing up to upper curve
      cap(45.5, 47, 45.5, 31, 4.0, 3.6);
      // Upper right shoulder bow turning inward
      tubeArc(37, 31, 8.5, 6.2, -Math.PI * 0.9, 0, 3.4, 3.2);
      // Left ascending conical bell stack tapering smoothly upward into flared bell!
      cap(18.5, 47, 20.5, 25, 4.4, 5.2);
    }, K);

    // 3. Flared upward-facing large golden bell!
    part(() => {
      // Smooth wide bell flare cone
      cap(20.5, 29, 21, 18.5, 5.2, 10.2);
      // Luminous rounded outer brass rim ellipse
      oval(21, 18.2, 11.2, 4.2, (x, y, u, v) => {
        const l = -0.4 * u - 0.55 * v + 0.6;
        return BRASS[Math.max(1, Math.min(5, Math.floor(l * 6)))];
      });
      // Concave warm bronze/mahogany bell interior throat
      oval(21, 18.4, 9.2, 2.9, (x, y, u, v) => {
        const d = Math.hypot(u * 0.9, v);
        return BELL_IN[Math.max(0, Math.min(3, Math.floor((1 - d) * 4) + (v > 0 ? 1 : 0)))];
      });
      // Crisp bright gold highlight along front lower rolled lip of bell
      for (let x = 14; x <= 28; x++) {
        const u = (x - 21) / 11;
        px(x, 21.8 - u * u * 1.6, x < 24 ? BRASS[5] : BRASS[4]);
      }
    }, K);

    // 4. Curved brass mouthpiece leadpipe sweeping smoothly off to the right!
    part(() => {
      tubeArc(47, 36, 6.5, 5.5, Math.PI * 0.45, Math.PI * 1.5, 1.5, 1.4);
      cap(47, 30.5, 54.5, 28, 1.4, 1.5);
      // Gleaming silver conical mouthpiece cup
      cap(53.5, 28.4, 56.5, 27.2, 1.7, 2.6, SLV);
      px(56.5, 26.8, W);
    }, K);

    // 5. Three crisp vertical piston valve casings with animated pearl finger buttons!
    for (let v = 0; v < 3; v++) {
      const vx = 31 + v * 5.2;
      const press = presses[v];
      part(() => {
        // Valve cylinder casing
        cap(vx, 34.5, vx, 46.5, 2.1, 2.1);
        // Bottom cap button
        oval(vx, 47.2, 2.2, 1.1, BRASS[1]);
        // Top threaded silver ring collar
        oval(vx, 33.8, 2.3, 1.2, SLV[2]);
        // Slender stem descending with press!
        cap(vx, 29.8 + press, vx, 33.5, 0.9, 0.9, SLV);
        // Pearl-white oval finger button
        oval(vx, 29.2 + press, 2.1, 1.3, (x, y, u, v2) => v2 < 0 ? W : SLV[1]);
      }, K);
      // Bright crisp shine mark along casing left edge
      px(vx - 1, 37, BRASS[5]); px(vx - 1, 40, BRASS[4]);
    }

    // 6. Warm golden sound waves radiating clearly ABOVE the flared bell with airy gap!
    for (let k = 0; k < 2; k++) {
      const u = ((f / F + k * 0.5) % 1);
      const r = 5.5 + u * 8.5;
      const wy = 13.5 - u * 6.5;
      if (wy < 4.5) continue;
      const col = u < 0.35 ? WAVE[2] : u < 0.7 ? WAVE[1] : WAVE[0];
      drawWaveArc(21, wy + r * 0.45, r, Math.PI * 1.25, Math.PI * 1.75, col);
    }
    // Crisp tiny golden sparkle glint riding above bell
    const su = (f % 24) / 24;
    const spx = 13 + (f % 48 >= 24 ? 16 : 0);
    if (su > 0.15 && su < 0.65) {
      px(spx, 11, W); px(spx - 1, 11, WAVE[1]); px(spx + 1, 11, WAVE[1]); px(spx, 10, WAVE[1]); px(spx, 12, WAVE[1]);
    }
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % F) + F) % F);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_baritone_horn_16bit;
},
function(){
const sun_bear_crescent_16bit = (() => {
  // 胸に太陽模様のマレーグマ　12fps・48コマ
  const N = 68;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const K = c32("#0c0b14");
  const W = c32("#ffffff");
  const FUR = [c32("#181726"), c32("#25263b"), c32("#363b57"), c32("#4d567a"), c32("#707da6")];
  const MUZ = [c32("#8a5836"), c32("#bd8252"), c32("#e3b37d"), c32("#fae0b4")];
  const SUN = [c32("#a8500c"), c32("#e08b14"), c32("#ffc62b"), c32("#ffeb78")];
  const TNG = [c32("#a3264b"), c32("#de4b70"), c32("#ff8aa3"), c32("#ffc4d2")];
  const PAD = c32("#b58970");
  const CLAW = c32("#e6d8be");
  const EYE = c32("#1a0f12");
  const CHEEK = c32("#c46a72");
  const SPARK = c32("#ffe366");

  let cur = main;
  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    cur[y * N + x] = col;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d2) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) {
          px(x, y, typeof fn === "function" ? fn(x, y, t, ex, ey, w) : fn);
        }
      }
    }
  }
  function part(fn, edge = K) {
    temp.fill(0);
    cur = temp;
    fn();
    cur = main;
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (!temp[i] && edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function furShade(u, v, d2) {
    const z = Math.sqrt(Math.max(0, 1 - d2));
    const l = -0.45 * u - 0.58 * v + 0.65 * z;
    return FUR[Math.max(0, Math.min(4, Math.floor((l * 0.85 + 0.25) * 5)))];
  }

  function scene(f) {
    main.fill(0);
    const phase = (f / F) * Math.PI * 2;
    const sway = Math.sin(phase) * 2.2;
    const bob = Math.abs(Math.sin(phase)) * -1.4;
    const tongueWag = Math.sin(phase * 2) * 1.6;
    const tongueLen = 0.8 + Math.sin(phase * 2 + 0.6) * 0.22;
    const blink = (f >= 21 && f <= 23);

    // 1. Planted chunky hind feet with cute tan paw pads & tiny ivory claws
    part(() => {
      oval(21, 55, 6.2, 4.4, (x, y, u, v, d2) => furShade(u, v, d2));
      oval(21, 55.5, 3.6, 2.5, PAD);
      px(18, 52.5, CLAW); px(21, 52, CLAW); px(24, 52.5, CLAW);
    }, K);
    part(() => {
      oval(47, 55, 6.2, 4.4, (x, y, u, v, d2) => furShade(u, v, d2));
      oval(47, 55.5, 3.6, 2.5, PAD);
      px(44, 52.5, CLAW); px(47, 52, CLAW); px(50, 52.5, CLAW);
    }, K);

    // 2. Plump glossy seated bear torso swaying cheerfully left-right!
    const bx = 34 + sway * 0.65, by = 44 + bob * 0.6;
    part(() => {
      oval(bx, by, 14.2, 13.5, (x, y, u, v, d2) => furShade(u, v, d2));
      // Glossy short-fur highlight streaks along upper left shoulder
      px(bx - 9, by - 6, FUR[4]); px(bx - 10, by - 5, FUR[3]); px(bx - 8, by - 7, FUR[4]);
      px(bx - 10, by - 3, FUR[3]);

      // Iconic large bright golden-amber crescent sun chest patch below chin!
      for (let y = Math.floor(by - 10); y <= Math.ceil(by + 7); y++) {
        for (let x = Math.floor(bx - 12); x <= Math.ceil(bx + 12); x++) {
          const u = (x - bx) / 9.2;
          const v = (y - (by - 2.2)) / 6.8;
          const outer = u * u + v * v;
          const iv = (y - (by - 5.2)) / 4.8;
          const inner = (u * 1.12) * (u * 1.12) + iv * iv;
          if (outer <= 1.0 && inner >= 0.78 && y >= by - 8.2) {
            const lit = 0.8 - v * 0.28 - Math.abs(u) * 0.22;
            px(x, y, SUN[Math.max(0, Math.min(3, Math.floor(lit * 4)))]);
          }
        }
      }
      // Subtle warm glow highlight along the golden U-crescent!
      px(bx - 3, by + 2, SUN[3]); px(bx - 2, by + 3, SUN[3]); px(bx - 1, by + 3, SUN[3]);
      px(bx, by + 3, SUN[3]); px(bx + 1, by + 3, SUN[2]); px(bx + 2, by + 2, SUN[2]);
      px(bx - 6, by - 1, SUN[3]); px(bx + 6, by - 1, SUN[2]);
    }, K);

    // 3. Cute chubby front arms resting happily across lower tummy
    part(() => {
      cap(bx - 12, by - 3, bx - 7, by + 5.5, 4.2, 3.8, (x, y, t, ex, ey, w) => {
        const l = (-ex * 0.4 - ey * 0.55) / (w || 1) + 0.65;
        return FUR[Math.max(1, Math.min(4, Math.floor(l * 4.6)))];
      });
      px(bx - 11, by - 2, FUR[4]); px(bx - 10, by, FUR[4]);
      px(bx - 9, by + 8, CLAW); px(bx - 7, by + 8.5, CLAW); px(bx - 5, by + 8, CLAW);
    }, K);
    part(() => {
      cap(bx + 12, by - 3, bx + 7, by + 5.5, 4.2, 3.8, (x, y, t, ex, ey, w) => {
        const l = (-ex * 0.4 - ey * 0.55) / (w || 1) + 0.52;
        return FUR[Math.max(1, Math.min(4, Math.floor(l * 4.6)))];
      });
      px(bx + 10, by - 2, FUR[3]);
      px(bx + 5, by + 8, CLAW); px(bx + 7, by + 8.5, CLAW); px(bx + 9, by + 8, CLAW);
    }, K);

    // 4. Rounded glossy sun bear head & characteristic tiny wide-set ears!
    const hx = 34 + sway, hy = 25 + bob;
    const earWig = Math.sin(phase * 2) * 0.7;
    part(() => {
      oval(hx - 12.5, hy - 8.5 + earWig, 4.2, 3.8, (x, y, u, v, d2) => furShade(u, v, d2));
      oval(hx - 12.3, hy - 8.2 + earWig, 2.1, 1.8, MUZ[0]);
    }, K);
    part(() => {
      oval(hx + 12.5, hy - 8.5 - earWig, 4.2, 3.8, (x, y, u, v, d2) => furShade(u, v, d2));
      oval(hx + 12.3, hy - 8.2 - earWig, 2.1, 1.8, MUZ[0]);
    }, K);

    part(() => {
      oval(hx, hy, 14.5, 11.8, (x, y, u, v, d2) => furShade(u, v, d2));
      // Glossy forehead fur sheen crescent
      px(hx - 7, hy - 8, FUR[4]); px(hx - 6, hy - 8, FUR[4]); px(hx - 5, hy - 8, FUR[3]);
      px(hx - 8, hy - 7, FUR[3]); px(hx - 4, hy - 7, FUR[3]);

      // Cute tiny warm-tan sun bear eyebrow dots
      px(hx - 6, hy - 5, MUZ[2]); px(hx - 5, hy - 5, MUZ[1]);
      px(hx + 5, hy - 5, MUZ[1]); px(hx + 6, hy - 5, MUZ[2]);

      // Signature wide short pale honey-tan muzzle snout!
      oval(hx, hy + 4.2, 7.6, 5.4, (x, y, u, v, d2) => {
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const l = -0.35 * u - 0.55 * v + 0.65 * z;
        return MUZ[Math.max(0, Math.min(3, Math.floor(l * 4)))];
      });
      // Soft shy cheek blush ovals
      px(hx - 9, hy + 2.5, CHEEK); px(hx - 8, hy + 2.5, CHEEK);
      px(hx + 8, hy + 2.5, CHEEK); px(hx + 9, hy + 2.5, CHEEK);

      // Cute glossy dark eyes (blink happily on frames 21-23!)
      if (blink) {
        px(hx - 7, hy - 1, EYE); px(hx - 6, hy - 2, EYE); px(hx - 5, hy - 1, EYE);
        px(hx + 5, hy - 1, EYE); px(hx + 6, hy - 2, EYE); px(hx + 7, hy - 1, EYE);
      } else {
        oval(hx - 6.2, hy - 1, 2.2, 2.4, EYE);
        px(hx - 7, hy - 2, W); px(hx - 5, hy, MUZ[1]);
        oval(hx + 6.2, hy - 1, 2.2, 2.4, EYE);
        px(hx + 5.5, hy - 2, W); px(hx + 7, hy, MUZ[1]);
      }

      // Adorable dark rounded nose + happy smile curve
      oval(hx, hy + 2.2, 2.6, 1.8, (x, y, u, v) => v < -0.2 && u < 0.1 ? FUR[4] : EYE);
      px(hx - 1, hy + 1.5, W);
      px(hx, hy + 4, EYE); px(hx - 1, hy + 5, EYE); px(hx - 2, hy + 5, EYE);
      px(hx + 1, hy + 5, EYE); px(hx + 2, hy + 5, EYE);
    }, K);

    // 5. Long playful coral-pink tongue curving playfully off to the RIGHT cheek!
    part(() => {
      const tx0 = hx + 2.8, ty0 = hy + 5.0;
      const tx1 = hx + 6.2 + tongueWag * 0.9, ty1 = hy + 9.2 * tongueLen + 1.5;
      cap(tx0, ty0, tx1, ty1, 1.9, 2.2, (x, y, t, ex, ey, w) => {
        const l = (-ex * 0.4 - ey * 0.35) / (w || 1) + 0.58;
        return TNG[Math.max(0, Math.min(3, Math.floor(l * 4)))];
      });
      px(tx0 + (tx1 - tx0) * 0.45, ty0 + (ty1 - ty0) * 0.45, TNG[0]);
      px(tx0 + (tx1 - tx0) * 0.72 - 1, ty0 + (ty1 - ty0) * 0.72, TNG[3]);
    }, K);

    // 6. Cute golden joy sparkle twinkling beside head
    const sp = (f % 24);
    if (sp >= 4 && sp <= 12) {
      const sx = hx + 16, sy = hy - 11;
      const r = sp < 8 ? Math.min(2, sp - 4) : Math.min(2, 12 - sp);
      if (r >= 1) {
        px(sx, sy, W);
        for (let k = 1; k <= r; k++) {
          px(sx - k, sy, SPARK); px(sx + k, sy, SPARK); px(sx, sy - k, SPARK); px(sx, sy + k, SPARK);
        }
      }
    }
    const sp2 = (f + 12) % 24;
    if (sp2 >= 4 && sp2 <= 10) {
      const sx = hx - 16, sy = hy - 3;
      px(sx, sy, W); px(sx - 1, sy, SPARK); px(sx + 1, sy, SPARK); px(sx, sy - 1, SPARK); px(sx, sy + 1, SPARK);
    }
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % F) + F) % F);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sun_bear_crescent_16bit;
},
function(){
const wind_carved_hoodoo_spire_16bit = (() => {
  // 赤い帽子岩の細長い尖塔地形　12fps・48コマ
  const N = 68;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const K = c32("#2b1218");
  const RED = [c32("#4a1b24"), c32("#7a2a26"), c32("#b0422b"), c32("#d96a36"), c32("#f09b54"), c32("#f7ca86")];
  const CAP = [c32("#3d1721"), c32("#6b2626"), c32("#993929"), c32("#c45831"), c32("#e38344"), c32("#f2b672")];
  const DUST = [c32("#c45b3b"), c32("#e38754"), c32("#f7be83"), c32("#ffe4ba")];
  const SAGE = [c32("#2f4a2e"), c32("#4e7540"), c32("#7ba35d")];

  let cur = main;
  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    cur[y * N + x] = col;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let minY = 999, maxY = -999;
    for (const q of pts) { if (q[1] < minY) minY = q[1]; if (q[1] > maxY) maxY = q[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edge = K) {
    temp.fill(0);
    cur = temp;
    fn();
    cur = main;
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (!temp[i] && edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function drawDustRibbon(f, frontOnly) {
    // 3D helix swirling smoothly around the narrow sandstone spire!
    const strands = 3;
    for (let s = 0; s < strands; s++) {
      const baseT = f / F + s / strands;
      for (let k = 0; k < 14; k++) {
        const u = ((baseT + k * 0.015) % 1);
        const ang = u * Math.PI * 2 * 2 + s * 2.09;
        const z = Math.sin(ang); // >0 front, <0 back
        if ((z > 0) !== frontOnly) continue;
        const y = 49 - u * 27;
        const rx = 14 - Math.sin(u * Math.PI) * 3.5;
        const x = 34 + Math.cos(ang) * rx;
        const col = k > 10 ? DUST[3] : k > 5 ? DUST[2] : DUST[1];
        px(x, y, col);
        if (k % 3 === 1 && z > -0.2) px(x + 1, y, DUST[3]);
      }
    }
    // Floating dry red dust puff specks
    for (let p = 0; p < 4; p++) {
      const a = (f / F) * Math.PI * 2 + p * 1.57;
      const z = Math.sin(a);
      if ((z > 0) !== frontOnly) continue;
      const px0 = 34 + Math.cos(a) * (15 + (p & 1) * 3);
      const py0 = 32 + Math.sin(a * 0.5) * 6 + p * 4;
      px(px0, py0, DUST[2]);
      if (p % 2 === 0) px(px0 + 1, py0 - 1, DUST[3]);
    }
  }

  function scene(f) {
    main.fill(0);

    // 1. Rear swirling desert dust ribbons passing behind the rock column
    drawDustRibbon(f, false);

    // 2. Stepped desert sandstone base mound + tiny sagebrush tuft + pebbles
    part(() => {
      poly([
        [10, 56], [16, 51], [23, 47], [45, 47], [52, 52], [58, 56], [54, 60], [14, 60]
      ], (x, y) => {
        const strata = Math.sin(y * 0.9) * 0.28;
        const lit = 0.65 - (y - 47) / 16 + (34 - x) / 60 + strata;
        return RED[Math.max(0, Math.min(5, Math.floor(lit * 6)))];
      });
      // Top sunlit flat plateau rim
      for (let x = 22; x <= 46; x++) px(x, 47, x < 36 ? RED[5] : RED[3]);
      // Little rock crack fissures
      px(18, 55, K); px(19, 56, K); px(44, 54, RED[0]); px(45, 55, K);
    }, K);

    // 3. Tall slender wind-eroded pedestal pillar (dramatically pinched waist near neck!)
    part(() => {
      // Custom organic horizontal-profile scan from y=21 (neck) to y=50 (base)
      for (let y = 21; y <= 50; y++) {
        const t = (y - 21) / 29; // 0 top neck -> 1 wide base
        // Dramatic wind-carved profile: narrow pinched neck (t=0.08), subtle bulge mid (t=0.45), flare base
        const bulge = Math.sin(t * Math.PI * 1.4) * 3.1;
        const pinch = t < 0.25 ? -2.2 * Math.sin((t / 0.25) * Math.PI) : 0;
        const flare = Math.pow(t, 2.2) * 8.2;
        const hw = Math.max(4.4, 6.2 + bulge + pinch + flare);
        const cx = 34 + Math.sin(t * Math.PI * 2.1) * 1.1;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          // Distinct sedimentary sandstone strata rings
          const band = Math.floor(y / 3.2) % 3;
          const bandShift = band === 0 ? 0.14 : band === 1 ? -0.05 : -0.14;
          // Deep shadow right under the overhanging capstone!
          const underCap = t < 0.18 ? -(0.18 - t) * 2.6 : 0;
          const lit = 0.62 - u * 0.36 + bandShift + underCap;
          // Subtle speckled sandstone texture
          const tex = (((x * 19 + y * 37) & 15) === 0) ? -0.12 : 0;
          let col = RED[Math.max(0, Math.min(5, Math.floor((lit + tex) * 6)))];
          if (y === 28 && u > -0.4 && u < 0.6) col = RED[0];
          if (y === 38 && u > -0.2 && u < 0.8) col = RED[0];
          px(x, y, col);
        }
      }
    }, K);

    // 4. Craggy layered hard sandstone capstone ("帽子岩") perched cleanly on pinched neck!
    part(() => {
      // Sculpted angular flat-topped boulder cap
      poly([
        [20, 17], [22, 11], [29, 9], [40, 9], [46, 12], [48, 17],
        [45, 22], [38, 23], [29, 23], [23, 21]
      ], (x, y) => {
        const u = (x - 34) / 14;
        const v = (y - 16) / 7;
        const strata = Math.sin(y * 0.85 + x * 0.14) * 0.18;
        const lit = 0.64 - u * 0.34 - v * 0.45 + strata;
        if (Math.abs(u - 0.18) < 0.06 && v > -0.1 && v < 0.8) return CAP[0];
        if (Math.abs(u + 0.42) < 0.06 && v > 0.05 && v < 0.72) return CAP[1];
        if (y >= 21) return CAP[0];
        return CAP[Math.max(0, Math.min(5, Math.floor(lit * 6)))];
      });
      // Sunlit flat plateau rim across top crown
      for (let x = 23; x <= 40; x++) {
        px(x, 10, x < 34 ? CAP[5] : CAP[4]);
      }
      // Subtle stepped left/right boulder facets
      oval(23, 17, 2.5, 2.4, CAP[2]);
      oval(45, 16, 2.6, 2.5, CAP[1]);
    }, K);

    // 5. Tiny desert sagebrush tuft + scattered pebbles at base for scale!
    part(() => {
      px(17, 52, SAGE[0]); px(18, 51, SAGE[1]); px(19, 50, SAGE[2]);
      px(19, 52, SAGE[0]); px(20, 51, SAGE[1]); px(16, 51, SAGE[1]);
      px(48, 54, RED[1]); px(49, 54, RED[3]);
      px(13, 57, RED[2]); px(14, 57, RED[4]);
    }, K);

    // 6. Foreground swirling red desert dust ribbon sweeping in front of spire
    drawDustRibbon(f, true);
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % F) + F) % F);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wind_carved_hoodoo_spire_16bit;
}
]);
