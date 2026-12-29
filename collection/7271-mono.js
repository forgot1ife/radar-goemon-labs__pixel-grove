window.pixelBatch("7271-mono",[
function(){
const hippo_wide_jaw_mono = (() => {
  // 大きな臼歯が並ぶカバの顎　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  const DISCS = {};
  function getDisc(r) {
    if (DISCS[r]) return DISCS[r];
    const list = [];
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if ((dx || dy) && dx * dx + dy * dy <= r * r + 0.6) list.push([dx, dy]);
      }
    }
    return (DISCS[r] = list);
  }
  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    if (edge) {
      const disc = getDisc(t);
      for (let y = by0; y <= by1; y++) {
        const row = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!temp[i]) continue;
          if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
          for (let k = 0; k < disc.length; k++) {
            const nx = x + disc[k][0], ny = y + disc[k][1];
            if (nx >= 6 && ny >= 6 && nx <= N - 7 && ny <= N - 7) {
              const j = ny * N + nx;
              if (!temp[j]) main[j] = edge;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  function drawTooth(x, y, w, h, topShade) {
    part(() => {
      rect(x, y, w, h, W);
      // Engraved shadow bevel on right side & root edge
      rect(x + w - 2, y, 2, h, (pxx, pyy) => bayer(pxx, pyy) < 0.45 ? K : W);
      rect(x, y + (topShade ? 0 : h - 2), w, 2, (pxx, pyy) => bayer(pxx, pyy) < 0.35 ? K : W);
      // Clean gleaming white tooth highlight
      px(x + 1, y + (topShade ? 2 : 1), W);
    }, K, 2);
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const raw = (1 + Math.cos(ph)) * 0.5;
    const open = Math.pow(raw, 0.85);
    const upperY = Math.round(64 - open * 16);
    const lowerY = Math.round(83 + open * 26);
    const midY = Math.round((upperY + lowerY) * 0.5);
    const mouthH = Math.max(5, lowerY - upperY);

    // Big rounded cavernous inner mouth throat (dramatic engraved chasm!)
    part(() => {
      ell(78, midY, 47, Math.max(12, mouthH * 0.56 + 11), (x, y, u, v) => {
        const d = u * u + v * v;
        if (d < 0.34) return K;
        if (d < 0.62) return (((x + y) % 4 === 0) || bayer(x, y) < 0.78) ? K : W;
        return bayer(x, y) < (v < 0 ? 0.56 : 0.36) ? K : W;
      });
      // Ribbed upper palate arches curving cleanly across roof of mouth
      if (open > 0.25) {
        for (let r = 0; r < 3; r++) {
          const ry = upperY + 10 + r * 7;
          seg(58 + r * 5, ry, 98 - r * 5, ry, W, 2);
        }
      }
      // Cute plump bobbing tongue resting at bottom of wide mouth!
      const tWiggle = Math.round(Math.sin(ph * 2) * 1.6);
      ell(78, lowerY - 7 - Math.round(open * 3) + tWiggle, 27, 11.5, (x, y, u, v) => {
        if (v < -0.35 && Math.abs(u) < 0.55) return W;
        if (Math.abs(u) < 0.08 && v < 0.3) return K;
        if (v > 0.45) return bayer(x, y) < 0.62 ? K : W;
        return bayer(x, y) < 0.26 ? K : W;
      });
    }, K, 3);

    // Chunky upper lip arch & plump rounded hippo snout dome!
    part(() => {
      ell(78, upperY - 9, 51, 23, (x, y, u, v) => {
        const l = -0.35 * u - 0.6 * v;
        if (v > 0.66) return bayer(x, y) < 0.16 ? K : W; // bright rounded upper lip rim
        if (l > 0.38) return W;
        if (l > 0.02) return bayer(x, y) < 0.18 ? K : W;
        if (l > -0.35) return bayer(x, y) < 0.42 ? K : W;
        return bayer(x, y) < 0.64 ? K : W;
      });
      // Two plump teardrop hippo nostrils (angled clearly as nostrils, not eyes!)
      for (const nx of [56, 100]) {
        const dir = nx < 78 ? -1 : 1;
        ell(nx, upperY - 15, 11.2, 8.6, (x, y, u, v) => {
          if (v < -0.22) return W;
          if (v > 0.55) return bayer(x, y) < 0.48 ? K : W;
          return bayer(x, y) < 0.16 ? K : W;
        });
        ell(nx + dir * 0.8, upperY - 14.5, 4.2, 2.7, K);
        ell(nx - dir * 2.2, upperY - 15.8, 2.4, 2.0, K);
        ell(nx - dir * 3.8, upperY - 20.5, 2.2, 1.4, W);
      }
      // Whisker pore dimples flanking snout
      for (const [wx, wy] of [[36, -6], [42, -2], [114, -2], [120, -6]]) {
        ell(wx, upperY + wy, 1.6, 1.6, K);
      }
    }, K, 3);

    // Upper row of chunky square ivory molars
    if (open > 0.08) {
      const th = Math.min(12, Math.round(5 + open * 7));
      for (const tx of [48, 63, 83, 98]) {
        drawTooth(tx, upperY + 3, 10, th, true);
      }
      drawTooth(73, upperY + 3, 10, Math.max(4, th - 2), true);
    }

    // Thick rounded lower jaw base wrapping beneath wide yawn
    part(() => {
      ell(78, lowerY + 5, 49, 21, (x, y, u, v) => {
        const l = -0.35 * u - 0.55 * v;
        if (v < -0.58) return bayer(x, y) < 0.14 ? K : W; // crisp bright lower gum cushion
        if (l > 0.35) return bayer(x, y) < 0.22 ? K : W;
        if (l > -0.15) return bayer(x, y) < 0.44 ? K : W;
        return bayer(x, y) < 0.7 ? K : W;
      });
      // Chin crease engraving
      seg(61, lowerY + 14, 95, lowerY + 14, K, 2);
      seg(67, lowerY + 18, 89, lowerY + 18, K, 1);
      // Plump side cheek hinges tying upper & lower jaw cleanly
      ell(33, midY, 9.2, Math.max(11, mouthH * 0.44), (x, y, u, v) => u < -0.1 ? W : (bayer(x, y) < 0.42 ? K : W));
      ell(123, midY, 9.2, Math.max(11, mouthH * 0.44), (x, y, u, v) => bayer(x, y) < (u > 0.15 ? 0.65 : 0.42) ? K : W);
    }, K, 3);

    // Iconic big chunky square lower white molars + blunt hippo tusks!
    const lth = Math.min(15, Math.round(7 + open * 7.5));
    drawTooth(63, lowerY - lth + 2, 12, lth, false);
    drawTooth(81, lowerY - lth + 2, 12, lth, false);
    const tuskExtra = open > 0.3 ? 5 : 0;
    drawTooth(41, lowerY - lth - tuskExtra + 2, 12, lth + tuskExtra, false);
    drawTooth(103, lowerY - lth - tuskExtra + 2, 12, lth + tuskExtra, false);

    // Tiny lazy comic exhale puff near max open yawn
    if (f >= 20 && f <= 30) {
      const t = f - 20;
      const py = Math.round(64 - t * 1.5);
      const pxPos = Math.round(132 + t * 1.1);
      part(() => ell(pxPos, py, t >= 2 && t <= 7 ? 3.5 : 2.0, t >= 2 && t <= 7 ? 2.8 : 1.8, W), K, 1);
    }

    // Crisp tooth twinkle near closing smirk
    if (f >= 41 && f <= 45) {
      const r = [0, 3, 6, 3, 0][f - 41];
      if (r >= 2) {
        part(() => {
          const sx = 41, sy = lowerY - lth + 2;
          for (let i = -r; i <= r; i++) { px(sx + i, sy, W); px(sx, sy + i, W); }
          rect(sx - 1, sy - 1, 3, 3, W);
        }, K, 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hippo_wide_jaw_mono;
},
function(){
const japanese_kane_hand_gong_mono = (() => {
  // 撞木で打つ小さな祭りの摺り鉦　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), x1 = Math.min(N - 7, bx1 + t);
    const y0 = Math.max(6, by0 - t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < N && ny >= 0 && ny < N && temp[ny * N + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.35));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 2);
  }

  function render(f) {
    const local = f % 24;
    let swing = 0;
    if (local < 5) swing = 1 - local / 4;
    else if (local === 5) swing = -0.15;
    else if (local < 12) swing = ((local - 5) / 7) * 0.8;
    else swing = 0.8 + Math.sin(((local - 12) / 12) * Math.PI) * 0.2;

    const hit = local >= 5 && local <= 6;
    const vib = hit ? (local === 5 ? -2 : 2) : 0;
    const gx = 66 + vib;
    const gy = 89;

    // Hanging twisted vermilion festival cord loop
    part(() => {
      for (let a = Math.PI * 0.9; a <= Math.PI * 2.1; a += 0.08) {
        const cx = gx - 2 + Math.cos(a) * 10.5;
        const cy = 35 + Math.sin(a) * 10.5;
        ell(cx, cy, 3.0, 3.0, (x, y) => ((x + y) % 5 < 2) ? W : K);
      }
      seg(gx - 9, 41, gx - 5, gy - 33, (x, y) => ((x + y) % 6 < 2) ? W : K, 4.2);
      seg(gx + 7, 41, gx + 7, gy - 33, (x, y) => ((x - y) % 6 < 2) ? W : K, 4.2);
      // Decorative knot bead
      ell(gx, 41, 6.8, 4.8, (x, y, u, v) => v < -0.2 ? W : (bayer(x, y) < 0.7 ? K : W));
      // Tie threads leading into top flange cord holes
      seg(gx - 11, gy - 33, gx - 5, gy - 41, (x, y) => ((x + y) % 4 < 2) ? W : K, 3.2);
      seg(gx + 9, gy - 33, gx + 5, gy - 41, (x, y) => ((x - y) % 4 < 2) ? W : K, 3.2);
    }, K, 2);

    // Shallow circular spun-brass hand gong (surigane)
    part(() => {
      // Heavy raised outer cylindrical skirt rim
      ell(gx, gy + 9, 49, 40, (x, y, u, v) => {
        if (u < -0.45) return bayer(x, y) < 0.3 ? K : W;
        if (u > 0.32 || v > 0.55) return bayer(x, y) < 0.85 ? K : W;
        return bayer(x, y) < 0.6 ? K : W;
      });
      // Wide gleaming lathe-turned brass bowl face & flat lip rim
      ell(gx, gy, 49, 39, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d > 0.78) {
          const l = -0.45 * u - 0.55 * v;
          if (l > 0.22) return W;
          if (l < -0.25) return bayer(x, y) < 0.68 ? K : W;
          return bayer(x, y) < 0.26 ? K : W;
        }
        // Dark crisp inner shadow wall beneath upper lip flange!
        if (d > 0.62 && v < 0) return bayer(x, y) < 0.84 ? K : W;
        // Bright sunlit inner bottom bowl wall
        if (d > 0.62 && v > 0) return bayer(x, y) < 0.14 ? K : W;
        // Concentric spun-lathe brushed engraving rings!
        const lathe = Math.sin(Math.sqrt(d) * 26) * 0.22;
        const lum = -0.35 * u - 0.45 * v + lathe;
        if (lum > 0.4) return W;
        if (lum > 0.12) return bayer(x, y) < 0.2 ? K : W;
        if (lum > -0.18) return bayer(x, y) < 0.45 ? K : W;
        return bayer(x, y) < 0.72 ? K : W;
      });
      // Crisp engraved flange inner edge ring
      for (let a = 0; a < Math.PI * 2; a += 0.03) {
        px(gx + Math.cos(a) * 43.2, gy + Math.sin(a) * 34.4, K);
      }
      // Two dark cord holes drilled into top flange
      ell(gx - 9, gy - 32, 3.0, 2.2, K);
      ell(gx + 9, gy - 32, 3.0, 2.2, K);
      // Warm bottom-front rim specular gleam
      for (let a = 0.55; a <= 1.65; a += 0.04) {
        const hx = gx + Math.cos(a) * 45.2;
        const hy = gy + Math.sin(a) * 36.2;
        ell(hx, hy, 1.5, 1.5, W);
      }
    }, K, 3);

    // Expanding crisp double sound-wave ripple rings from strike point!
    if (local >= 5 && local <= 22) {
      const rt = (local - 5) / 17;
      const rx = 7 + rt * 45;
      const ry = 5.5 + rt * 35;
      const steps = Math.max(36, Math.round(rx * 6.0));
      for (let i = 0; i < steps; i++) {
        if (rt > 0.72 && i % 3 === 0) continue;
        const a = (i / steps) * Math.PI * 2;
        const pxr = Math.round(gx + 21 + Math.cos(a) * rx);
        const pyr = Math.round(gy + 11 + Math.sin(a) * ry);
        if (pxr >= 8 && pxr <= N - 9 && pyr >= 8 && pyr <= N - 9) {
          main[pyr * N + pxr] = W;
          main[(pyr + 1) * N + pxr] = K;
        }
      }
      if (rt > 0.24) {
        const rt2 = (rt - 0.24) / 0.76;
        const rx2 = 5 + rt2 * 30;
        const ry2 = 4 + rt2 * 23;
        const st2 = Math.max(24, Math.round(rx2 * 5.2));
        for (let i = 0; i < st2; i++) {
          if (rt2 > 0.7 && i % 2 === 0) continue;
          const a = (i / st2) * Math.PI * 2;
          const pxr = Math.round(gx + 21 + Math.cos(a) * rx2);
          const pyr = Math.round(gy + 11 + Math.sin(a) * ry2);
          if (pxr >= 8 && pxr <= N - 9 && pyr >= 8 && pyr <= N - 9) {
            main[pyr * N + pxr] = W;
          }
        }
      }
    }

    // Slender dark-wood festival mallet (shumoku) with bright white deer-antler T-head!
    const pivotX = 128, pivotY = 47;
    const headBaseX = gx + 21 + swing * 20;
    const headBaseY = gy + 11 - swing * 27;
    part(() => {
      // Tapered wooden handle rod with highlight ridge & grain shadow
      seg(pivotX + 4, pivotY - 4, headBaseX, headBaseY, (x, y) => bayer(x, y) < 0.72 ? K : W, 5.2);
      seg(pivotX + 4, pivotY - 6, headBaseX, headBaseY - 2, W, 1.5);
      // Rounded wooden grip butt-cap at top-right
      ell(pivotX + 5, pivotY - 4, 5.4, 5.4, (x, y, u, v) => v < -0.15 ? W : (bayer(x, y) < 0.78 ? K : W));
      // Perpendicular crisp pure-white deer-antler striker T-head!
      const tx = headBaseX - 9;
      const ty = headBaseY + 4.0;
      const bx = headBaseX + 8;
      const by = headBaseY - 5.0;
      seg(tx, ty, bx, by, W, 8.2);
      seg(tx, ty + 2, bx, by + 2, (x, y) => bayer(x, y) < 0.35 ? K : W, 2.0);
    }, K, 3);

    // Bright impact starburst flash when antler taps brass inner rim
    if (hit) {
      star(gx + 19, gy + 9, local === 5 ? 9 : 5);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_kane_hand_gong_mono;
},
function(){
const oystercatcher_bird_mono = (() => {
  // 橙のくちばしのミヤコドリ　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, c);
      }
    }
  }
  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), x1 = Math.min(N - 7, bx1 + t);
    const y0 = Math.max(6, by0 - t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < N && ny >= 0 && ny < N && temp[ny * N + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    let peck = 0;
    let pebble = -1;
    if (f >= 14 && f < 22) {
      const t = (f - 14) / 7;
      peck = Math.sin(t * Math.PI);
      if (f >= 17 && f <= 20) pebble = f - 17;
    } else if (f >= 23 && f < 31) {
      const t = (f - 23) / 7;
      peck = Math.sin(t * Math.PI) * 1.05;
      if (f >= 26 && f <= 29) pebble = f - 26;
    }
    const breathe = Math.round(Math.sin((f / 48) * Math.PI * 2 * 2) * 1.2);
    const blink = f === 6 || f === 7;

    // Subtle hatched ground shadow under wading feet
    for (let y = 127; y <= 133; y++) {
      for (let x = 42; x <= 104; x++) {
        const u = (x - 73) / 31, v = (y - 130) / 3.4;
        if (u * u + v * v <= 1 && bayer(x, y) < 0.6 - u * u * 0.35) main[y * N + x] = K;
      }
    }

    // Back wading leg
    part(() => {
      seg(67, 99, 62, 125, (x, y) => bayer(x, y) < 0.28 ? K : W, 4.2);
      seg(62, 125, 76, 125, (x, y) => bayer(x, y) < 0.32 ? K : W, 3.2);
      seg(62, 125, 55, 125, K, 3.0);
    }, K, 2);

    // Front wading leg (crisp white front highlight & dark underside)
    part(() => {
      seg(78, 96, 78, 127, W, 4.6);
      seg(80, 96, 80, 127, (x, y) => bayer(x, y) < 0.45 ? K : W, 1.8);
      // Knobby shorebird ankle joint
      ell(78, 111, 3.2, 2.5, W);
      seg(78, 127, 92, 127, W, 3.6);
      seg(78, 127, 71, 127, (x, y) => bayer(x, y) < 0.25 ? K : W, 3.2);
    }, K, 2);

    const bodyDip = Math.round(peck * 8.0);
    const tailLift = Math.round(peck * 7.0);

    // Glossy black tail feathers tilting upward during peck
    part(() => {
      poly([
        [41, 83 - tailLift + breathe],
        [18, 74 - tailLift + breathe],
        [20, 83 - tailLift + breathe],
        [44, 94 + breathe]
      ], (x, y) => {
        if (y < 80 - tailLift && (x + y) % 5 === 0) return W;
        return K;
      });
      // Crisp white rump wedge beneath wing base
      poly([
        [44, 81 - tailLift + breathe],
        [32, 78 - tailLift + breathe],
        [39, 88 + breathe]
      ], W);
    }, K, 2);

    // Plump pied shorebird torso (snow-white belly + glossy black back!)
    part(() => {
      ell(69, 88 + bodyDip * 0.4 + breathe, 31, 21, (x, y, u, v) => {
        if (v < -0.25 && u > -0.6) return bayer(x, y) < 0.85 ? K : W;
        if (v < 0.05 && u > -0.2) return K;
        // Bright snow-white breast & belly with gentle bottom stipple!
        if (v > 0.65) return bayer(x, y) < 0.34 ? K : W;
        if (v > 0.36) return bayer(x, y) < 0.12 ? K : W;
        return W;
      });
      // Folded glossy black wing sweeping cleanly toward tail
      poly([
        [30, 81 - tailLift * 0.5 + breathe],
        [78, 67 + bodyDip * 0.7 + breathe],
        [90, 78 + bodyDip * 0.7 + breathe],
        [67, 90 + breathe],
        [37, 88 + breathe]
      ], (x, y) => {
        const l = 74 - y;
        // Feather sheen lines along glossy black wing shoulder
        if (l > 4 && (y % 5 === 0) && x > 48 && x < 79) return bayer(x, y) < 0.65 ? K : W;
        if (l > 11 && x > 56) return bayer(x, y) < 0.72 ? K : W;
        return K;
      });
      // Signature crisp white oystercatcher wingbar stripe!
      seg(39, 83 + breathe, 67, 76 + bodyDip * 0.4 + breathe, W, 4.0);
      seg(43, 86 + breathe, 62, 81 + bodyDip * 0.4 + breathe, (x, y) => bayer(x, y) < 0.25 ? K : W, 1.5);
    }, K, 3);

    // Glossy black head & smoothly curved neck dipping swiftly downward
    const hx = Math.round(92 + peck * 13);
    const hy = Math.round(53 + peck * 41 + breathe);
    part(() => {
      seg(83, 71 + bodyDip + breathe, hx - 4, hy + 5, K, 19);
      seg(80, 71 + bodyDip + breathe, hx - 7, hy + 3, (x, y) => ((x + y) % 4 === 0) ? W : K, 6);
      ell(hx, hy, 16.5, 14.8, (x, y, u, v) => {
        const l = -0.35 * u - 0.6 * v;
        if (l > 0.55) return ((x - y) % 4 === 0) ? W : K;
        return K;
      });
      // Glossy crown feather sheen arc
      seg(hx - 8, hy - 10, hx + 1, hy - 10, W, 2);
      px(hx - 10, hy - 8, W);
    }, K, 2);

    // Iconic long straight tangerine-orange blade bill (distinct crisp stippled tone!)
    const billAngle = -0.06 + peck * 0.85;
    const bx0 = hx + 12.5;
    const by0 = hy + 1.2;
    const billLen = 35.5;
    const bx1 = bx0 + Math.cos(billAngle) * billLen;
    const by1 = by0 + Math.sin(billAngle) * billLen;
    part(() => {
      for (let i = 0; i <= 36; i++) {
        const t = i / 36;
        const cx = bx0 + (bx1 - bx0) * t;
        const cy = by0 + (by1 - by0) * t;
        const r = 6.0 * (1 - t * 0.72);
        ell(cx, cy, r, r, (x, y, u, v) => {
          if (v < -0.25) return W;
          if (v > 0.48) return bayer(x, y) < 0.65 ? K : W;
          return bayer(x, y) < 0.28 ? K : W;
        });
      }
      // Crisp dark dividing seam down middle of bill
      seg(bx0 + 2, by0 + 1, bx1 - 3, by1 + 0.5, K, 1.5);
    }, K, 2);

    // Bright eye ring framing sharp dark pupil & gleaming glint
    if (blink) {
      seg(hx + 2, hy - 2, hx + 9, hy - 2, W, 2.5);
    } else {
      ell(hx + 5.5, hy - 3.5, 4.8, 4.8, W);
      ell(hx + 6.0, hy - 3.5, 2.6, 2.6, K);
      px(hx + 5, hy - 5, W);
    }

    // Crisp bouncing sand pebbles kicked up where bill taps ground!
    if (pebble >= 0) {
      const ix = 124, iy = 125;
      part(() => {
        rect(ix - pebble * 3, iy - Math.round(Math.sin(pebble * 0.8) * 7), 3, 3, W);
        rect(ix + 2 + pebble * 3, iy - 2 - Math.round(Math.sin(pebble * 0.9) * 5), 3, 3, W);
      }, K, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oystercatcher_bird_mono;
},
function(){
const glowing_calcite_basin_mono = (() => {
  // 青い水が満ちる鍾乳石の段皿　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), x1 = Math.min(N - 7, bx1 + t);
    const y0 = Math.max(6, by0 - t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < N && ny >= 0 && ny < N && temp[ny * N + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawPool(cx, cy, rx, ry, skirtH, f, seed) {
    part(() => {
      // Scalloped fluted calcite mineral curtain drapery beneath curved rim!
      for (let dx = -rx; dx <= rx; dx++) {
        const u = dx / rx;
        if (Math.abs(u) > 1) continue;
        const rimY = cy + Math.sqrt(1 - u * u) * ry;
        const rib = Math.sin(dx * 0.28 + seed) * 4.8;
        const drop = skirtH * (0.62 + 0.38 * Math.sqrt(1 - u * u)) + Math.round(rib);
        for (let y = Math.floor(rimY); y <= Math.floor(rimY + drop); y++) {
          const depth = (y - rimY) / (drop || 1);
          const ridge = Math.sin(dx * 0.28 + seed);
          let dens;
          if (depth < 0.16) dens = 0.0; // crisp snowy travertine lip edge
          else if (depth > 0.74) dens = 0.88; // dark fluted stalactite underside!
          else if (ridge > 0.35) dens = 0.08 + depth * 0.25;
          else if (ridge < -0.35) dens = 0.56 + depth * 0.25;
          else dens = 0.28 + depth * 0.28;
          if (u > 0.52) dens += 0.2;
          px(cx + dx, y, bayer(cx + dx, y) < dens ? K : W);
        }
      }

      // Wavy creamy-white calcite lip wall framing luminous rippled pool!
      ell(cx, cy, rx, ry, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d > 0.76) {
          if (v < -0.15 || u < -0.25) return W;
          return bayer(x, y) < 0.22 ? K : W;
        }
        // Crisp dark inner basin shadow lip beneath top rim
        if (d > 0.62 && v < 0) return bayer(x, y) < 0.78 ? K : W;
        // Glowing rippled mineral water alternating bright caustic center & wave lines
        const wave = Math.sin(u * 4.2 + f * 0.25 + seed) * 0.16;
        const rippleLine = (y % 4 === 0) && Math.sin(x * 0.16 + f * 0.22 + seed) > 0.25;
        if (d < 0.24 + wave * 0.5 || rippleLine) return W;
        if (d < 0.54 + wave * 0.6) return bayer(x, y) < 0.28 ? K : W;
        return bayer(x, y) < (v > 0.2 ? 0.38 : 0.56) ? K : W;
      });

      // Crisp inner rim engraved contour arc
      for (let a = 0; a < Math.PI * 2; a += 0.03) {
        const rxIn = cx + Math.cos(a) * rx * 0.87;
        const ryIn = cy + Math.sin(a) * ry * 0.87;
        px(rxIn, ryIn, K);
      }

      // Sparkling mineral water star glint
      const gp = (f + seed * 11) % 16;
      if (gp < 5) {
        const gx = cx + ((seed * 17) % 17) - 8;
        const gy = cy - 2 + (seed % 5);
        rect(gx - 1, gy - 1, 3, 3, W);
        if (gp === 2) {
          rect(gx - 4, gy, 9, 1, W);
          rect(gx, gy - 4, 1, 9, W);
        }
      }
    }, K, 2);
  }

  function drawStream(x0, y0, y1, w, f, seed) {
    part(() => {
      for (let y = y0; y <= y1; y++) {
        const sway = Math.round(Math.sin(y * 0.16 - f * 0.45 + seed) * 1.0);
        for (let dx = 0; dx < w; dx++) {
          const streak = (((y - Math.floor(f * 1.6) + dx * 4 + seed * 7) % 12) + 12) % 12;
          const x = x0 + dx + sway;
          if (streak < 7) px(x, y, W);
          else if (dx === w - 1 || streak === 9) px(x, y, K);
          else px(x, y, W);
        }
      }
      // Expanding frothy splash ring where water ribbon lands
      const sp = (f + seed * 9) % 12;
      const rr = 4.2 + sp * 0.82;
      for (let a = 0; a < Math.PI * 2; a += 0.45) {
        if (sp > 8 && Math.round(a * 3) % 2 === 0) continue;
        const sx = Math.round(x0 + w * 0.5 + Math.cos(a) * rr);
        const sy = Math.round(y1 + Math.sin(a) * rr * 0.5);
        rect(sx, sy, 2, 1, W);
      }
    }, K, 1);
  }

  function render(f) {
    // Background stalagmite/travertine dark mineral plinth anchor
    part(() => {
      ell(78, 114, 53, 23, (x, y, u, v) => {
        if (v > 0.35) return bayer(x, y) < 0.86 ? K : W;
        return (((x + y) % 5 === 0) || bayer(x, y) < (u > 0.25 ? 0.68 : 0.45)) ? K : W;
      });
    }, K, 3);

    // Three cascading terraced calcite pools (lower -> mid -> upper crown!)
    drawPool(78, 101, 55, 21.5, 21, f, 3);
    drawPool(96, 69, 39, 16.5, 19.5, f, 2);
    drawPool(55, 39, 34, 15.2, 19.5, f, 1);

    // Silky cascading water ribbons linking upper -> middle -> lower basins
    drawStream(68, 50, 69, 5, f, 1);
    drawStream(52, 53, 94, 7, f, 2);
    drawStream(92, 83, 101, 7, f, 3);
    drawStream(110, 81, 97, 5, f, 4);

    // Delicate falling rim drip droplets sparkling in front
    const dy1 = 123 + (f % 8) * 2.2;
    if (dy1 <= 140 && f % 8 < 6) {
      part(() => rect(60, Math.round(dy1), 2, 4, W), K, 1);
    }
    const dy2 = 121 + ((f + 4) % 9) * 2.0;
    if (dy2 <= 140 && (f + 4) % 9 < 6) {
      part(() => rect(101, Math.round(dy2), 2, 4, W), K, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glowing_calcite_basin_mono;
},
function(){
const wooden_quilt_ladder_rack_mono = (() => {
  // 布を掛けるはしご型キルト掛け　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bg = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - w * 0.5), Math.round(y - w * 0.5), Math.ceil(w), Math.ceil(w), c);
    }
  }
  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), x1 = Math.min(N - 7, bx1 + t);
    const y0 = Math.max(6, by0 - t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < N && ny >= 0 && ny < N && temp[ny * N + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function buildLadder() {
    main.fill(0);

    // Subtle engraved contact foot shadows under leaning ladder rails
    for (let y = 132; y <= 137; y++) {
      for (let x = 25; x <= 46; x++) if (bayer(x, y) < 0.62) main[y * N + x] = K;
      for (let x = 110; x <= 131; x++) if (bayer(x, y) < 0.62) main[y * N + x] = K;
    }

    // Pale-wood leaning A-perspective side rails with woodgrain engraving!
    part(() => {
      seg(34, 134, 50, 18, (x, y) => {
        const grain = (x % 4 === 0) && Math.sin(y * 0.25) > 0.1;
        return (grain || bayer(x, y) < 0.16) ? K : W;
      }, 9.5);
      seg(32, 134, 48, 18, W, 3.0);
      seg(39, 134, 55, 18, (x, y) => bayer(x, y) < 0.62 ? K : W, 2.5);

      seg(122, 134, 106, 18, (x, y) => {
        const grain = (x % 4 === 0) && Math.sin(y * 0.22 + 1) > 0.1;
        return (grain || bayer(x, y) < 0.18) ? K : W;
      }, 9.5);
      seg(120, 134, 104, 18, W, 3.0);
      seg(127, 134, 111, 18, (x, y) => bayer(x, y) < 0.62 ? K : W, 2.5);
    }, K, 2);

    // 4 horizontal pale-wood rungs with crisp dowel ends
    const rungs = [
      { y: 39, x0: 48, x1: 108 },
      { y: 67, x0: 44, x1: 112 },
      { y: 94, x0: 40, x1: 116 },
      { y: 119, x0: 37, x1: 119 }
    ];
    for (const r of rungs) {
      part(() => {
        rect(r.x0, r.y, r.x1 - r.x0 + 1, 7, (x, y) => {
          if (y <= r.y + 1) return W;
          if (y >= r.y + 5) return bayer(x, y) < 0.65 ? K : W;
          return ((x % 7 === 0 && y === r.y + 3) || bayer(x, y) < 0.18) ? K : W;
        });
        // Small wooden peg end dowels visible on outer rail faces
        rect(r.x0 - 3, r.y + 2, 2, 3, K);
        rect(r.x1 + 2, r.y + 2, 2, 3, K);
      }, K, 2);
    }

    bg.set(main);
  }

  function drawQuilt(x0, y0, w, h, darkMode, sway, backDrop) {
    // Cozy back drape peeking behind rung when swaying
    part(() => {
      for (let dy = 0; dy < backDrop; dy++) {
        const u = dy / Math.max(1, backDrop);
        const shift = Math.round(Math.sin(u * 1.8) * sway * 1.6);
        for (let dx = 2; dx < w - 4; dx++) {
          const x = x0 + dx + shift, y = y0 + dy + 2;
          px(x, y, bayer(x, y) < 0.85 ? K : W);
        }
      }
    }, K, 2);

    // Front draped calico patchwork quilt fluttering softly in breeze!
    part(() => {
      for (let dy = 0; dy <= h; dy++) {
        const u = dy / h;
        const shift = Math.sin(u * 1.9) * sway * 5.2 + u * u * sway * 2.8;
        const fold = Math.round(Math.sin(u * Math.PI) * 2.4);
        for (let dx = 0; dx < w; dx++) {
          if (dy === h && (dx <= 1 || dx >= w - 2)) continue;
          const sx = Math.round(x0 + dx + shift + fold);
          const sy = Math.round(y0 + dy);
          const pxIdx = Math.floor(dx / 11);
          const pyIdx = Math.floor((dy + 2) / 11);
          const isCream = (pxIdx + pyIdx) % 2 === 1;
          let c;
          if (dy <= 2) {
            c = W; // bright sunlit crest over wooden rung!
          } else if (isCream) {
            // Calico cream square with tiny central floral motif dot
            const mx = dx % 11, my = (dy + 2) % 11;
            const dot = (mx >= 4 && mx <= 6 && my >= 4 && my <= 6);
            c = dot ? (darkMode ? K : (bayer(sx, sy) < 0.45 ? K : W)) : (bayer(sx, sy) < (u > 0.72 ? 0.16 : 0.05) ? K : W);
          } else if (darkMode === 1) {
            // "Red" quilt: rich diagonal engraved dark fabric squares!
            const hatch = ((sx + sy) % 4 + 4) % 4 === 0;
            const dens = dx > w - 8 || u > 0.8 ? 0.78 : (dx < 10 && u < 0.55 ? 0.48 : 0.62);
            c = (hatch || bayer(sx, sy) < dens) ? K : W;
          } else {
            // "Blue" quilt: balanced Bayer checkered mid-tone fabric squares!
            const dens = dx > w - 8 || u > 0.8 ? 0.66 : (dx < 10 && u < 0.55 ? 0.34 : 0.46);
            c = bayer(sx, sy) < dens ? K : W;
          }
          // Crisp dashed hand-quilting stitch lines along patch borders
          if ((dx % 11 === 0 && dy % 4 < 2) || ((dy + 2) % 11 === 0 && dx % 4 < 2)) {
            c = isCream ? K : W;
          }
          // Contrasting bottom fabric hem border seam
          if (dy >= h - 4) c = bayer(sx, sy) < 0.72 ? K : W;
          px(sx, sy, c);
        }
      }
      // Crisp top sunlit fold edge along wooden rung
      seg(x0 + 2, y0, x0 + w - 4, y0, W, 2);
    }, K, 2);
  }

  buildLadder();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const swayR = Math.sin(ph);
    const swayB = Math.sin(ph - 1.1);

    main.set(bg);

    // Upper-left "Red" dark-hatched calico patchwork quilt over rung 1
    drawQuilt(48, 37, 39, 46, 1, swayR, 32);

    // Lower-right "Blue" mid-Bayer checkered patchwork quilt over rung 2
    drawQuilt(71, 64, 41, 50, 2, swayB, 34);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_quilt_ladder_rack_mono;
},
function(){
const squeaky_rubber_octopus_mono = (() => {
  // ぴゅっと鳴る桃色のお風呂タコ　12fps・48コマ
  const S = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) {
    return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function put(target, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    target[yi * S + xi] = v;
  }
  function clearTmp(x0, y0, x1, y1) {
    const a = Math.max(0, y0), b = Math.min(S - 1, y1);
    const l = Math.max(0, x0), r = Math.min(S - 1, x1);
    for (let y = a; y <= b; y++) tmp.fill(0, y * S + l, y * S + r + 1);
  }
  const OFFS = [null, [], [], []];
  for (let w = 1; w <= 3; w++) {
    const r2 = w * w + 0.6;
    for (let dy = -w; dy <= w; dy++) {
      for (let dx = -w; dx <= w; dx++) {
        if ((dx || dy) && dx * dx + dy * dy <= r2) OFFS[w].push(dy * S + dx);
      }
    }
  }
  function stampPart(draw, edgeW = 3, rim = true) {
    const box = { x0: S, y0: S, x1: -1, y1: -1 };
    const pset = (x, y, v) => {
      const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
      if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5 || !v) return;
      tmp[yi * S + xi] = v;
      if (xi < box.x0) box.x0 = xi;
      if (xi > box.x1) box.x1 = xi;
      if (yi < box.y0) box.y0 = yi;
      if (yi > box.y1) box.y1 = yi;
    };
    draw(pset);
    if (box.x1 < box.x0) return;
    const x0 = box.x0 < 3 ? 3 : box.x0;
    const y0 = box.y0 < 3 ? 3 : box.y0;
    const x1 = box.x1 > S - 4 ? S - 4 : box.x1;
    const y1 = box.y1 > S - 4 ? S - 4 : box.y1;
    const offsets = OFFS[edgeW] || OFFS[3];
    const oLen = offsets.length;
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const v = tmp[idx];
        if (!v) continue;
        if (!tmp[idx - 1] || !tmp[idx + 1] || !tmp[idx - S] || !tmp[idx + S]) {
          for (let k = 0; k < oLen; k++) {
            const ni = idx + offsets[k];
            if (!tmp[ni]) buf[ni] = 2;
          }
          buf[idx] = (rim && y < y1 - 2) ? 1 : v;
        } else {
          buf[idx] = v;
        }
      }
    }
    clearTmp(x0 - 1, y0 - 1, x1 + 1, y1 + 1);
  }

  function drawLeg(x0, y0, x1, y1, r0, r1, foldBias, rimFlag, edgeW) {
    stampPart((pset) => {
      const pad = Math.ceil(Math.max(r0, r1)) + 2;
      const minX = Math.floor(Math.min(x0, x1) - pad);
      const maxX = Math.ceil(Math.max(x0, x1) + pad);
      const minY = Math.floor(Math.min(y0, y1) - pad);
      const maxY = Math.ceil(Math.max(y0, y1) + pad);
      const vx = x1 - x0, vy = y1 - y0;
      const len2 = vx * vx + vy * vy || 1;
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const t = clamp(((x - x0) * vx + (y - y0) * vy) / len2, 0, 1);
          const cx = x0 + vx * t, cy = y0 + vy * t;
          const r = r0 + (r1 - r0) * t;
          const dx = x - cx, dy = y - cy;
          const d2 = dx * dx + dy * dy;
          if (d2 <= r * r) {
            const ir = 1 / (r > 0.1 ? r : 0.1);
            const d = Math.sqrt(d2) * ir;
            const nx = dx * ir, ny = dy * ir;
            const light = clamp(0.68 - 0.34 * nx - 0.42 * ny - 0.14 * t, 0, 1);
            let v;
            if (ny > 0.36 && d > 0.55) v = 2;
            else if (light > 0.72 && t < 0.78) v = 1;
            else if (t > 0.65 && ny > 0.08 && Math.abs(Math.sin(t * 16 + foldBias)) < 0.28 && d < 0.72) v = bayer(x, y) < 0.28 ? 2 : 1;
            else {
              let dens = (1 - light) * 0.78;
              if (ny > 0.22 && ((x + y * 2) & 3) === 0) dens += 0.28;
              if (d > 0.84 && ny > 0) dens += 0.25;
              v = bayer(x, y) < dens ? 2 : 1;
            }
            pset(x, y, v);
          }
        }
      }
      // Rounded glossy toe highlight dot
      const hx = x1 + (x0 - x1) * 0.28 - 1.5;
      const hy = y1 + (y0 - y1) * 0.28 - 2.2;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 3.2) pset(hx + dx, hy + dy, 1);
        }
      }
    }, edgeW, rimFlag);
  }

  function drawDrop(cx, cy, r) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    const rr = Math.max(1.8, r);
    const box = Math.ceil(rr) + 2;
    for (let dy = -box; dy <= box; dy++) {
      for (let dx = -box; dx <= box; dx++) {
        const stretch = dy < 0 ? 1.25 : 0.95;
        const dist = Math.hypot(dx, dy / stretch);
        if (dist <= rr) {
          const isShade = dy > rr * 0.28 && dx > 0 && bayer(cx + dx, cy + dy) < 0.5;
          put(buf, cx + dx, cy + dy, isShade ? 2 : 1);
        } else if (dist <= rr + 1.5) {
          put(buf, cx + dx, cy + dy, 2);
        }
      }
    }
    put(buf, cx - 1, cy - 1, 1);
  }

  function drawSparkle(cx, cy, r) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 2);
      put(buf, cx + i, cy + 1, 2);
      put(buf, cx - 1, cy + i, 2);
      put(buf, cx + 1, cy + i, 2);
    }
    put(buf, cx - r - 1, cy, 2);
    put(buf, cx + r + 1, cy, 2);
    put(buf, cx, cy - r - 1, 2);
    put(buf, cx, cy + r + 1, 2);
    for (let i = -r; i <= r; i++) {
      put(buf, cx + i, cy, 1);
      put(buf, cx, cy + i, 1);
    }
    put(buf, cx, cy, 1);
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  function drawFrame(t) {
    buf.fill(0);
    // Smooth rubber squish cycle: dent in, spring up slightly above rest, settle
    const sq1 = pulse(t, 5, 11, 14, 21);
    const sq2 = pulse(t, 28, 33, 36, 42) * 0.45;
    const bounce = Math.sin((t / 48) * Math.PI * 2) * 1.4;
    const squish = sq1 + sq2; // 0..1
    const stretch = -Math.sin(clamp((t - 18) / 8, 0, 1) * Math.PI) * 0.35;
    const s = squish + stretch; // positive = pressed flat, negative = tall rebound
    const dent = Math.max(0, squish) * 10.5;
    const bulgeX = s * 5.8;
    const headCy = 60 + s * 6.5 - bounce;
    const headRx = 40 + bulgeX;
    const headRy = 38 - s * 6.2;

    // 1. Soft woodcut ground contact ellipse (subtle stipple shadow pad under tentacles)
    for (let y = 124; y <= 137; y++) {
      for (let x = 22; x <= 134; x++) {
        const u = (x - 78) / 53, v = (y - 130) / 6;
        const r2 = u * u + v * v;
        if (r2 < 1 && bayer(x, y) < (1 - r2) * 0.34) put(buf, x, y, 2);
      }
    }

    // 2. Back outer legs (far left & far right)
    const wiggle = Math.sin((t / 48) * Math.PI * 2) * 2.2;
    drawLeg(54, 92 + s * 2, 24 - s * 3, 102 + wiggle * 0.6, 11, 7.5, 0.3, true, 3);
    drawLeg(102, 92 + s * 2, 132 + s * 3, 102 - wiggle * 0.6, 11, 7.5, 1.4, true, 3);

    // 3. Mid-side stubby legs
    drawLeg(58, 96 + s * 2, 31 - s * 2.5, 118 - wiggle * 0.5, 11.5, 8.2, 2.2, true, 3);
    drawLeg(98, 96 + s * 2, 125 + s * 2.5, 118 + wiggle * 0.5, 11.5, 8.2, 3.1, true, 3);

    // 4. Head dome with elastic crown dimple!
    stampPart((pset) => {
      const minX = Math.floor(78 - headRx - 3);
      const maxX = Math.ceil(78 + headRx + 3);
      const minY = Math.floor(headCy - headRy - 3);
      const maxY = Math.ceil(headCy + headRy + 3);
      for (let y = minY; y <= maxY; y++) {
        const baseNy = (y - headCy) / headRy;
        const topFlag = baseNy < 0;
        for (let x = minX; x <= maxX; x++) {
          const nx = (x - 78) / headRx;
          const crownFactor = topFlag ? Math.exp(-(nx * nx) * 4.1667) : 0;
          const ny = (y + crownFactor * dent - headCy) / headRy;
          const widen = ny > 0 ? 1 + 0.08 * ny : 1 + 0.04 * ny;
          const u = nx / widen;
          const dist2 = u * u + ny * ny;
          if (dist2 <= 1) {
            const z = Math.sqrt(1 - dist2);
            let lum = clamp(0.14 + 0.88 * Math.max(0, -0.46 * u - 0.56 * ny + 0.68 * z), 0, 1);
            const su = u + 0.38, sv = ny + 0.44;
            if (su * su + sv * sv < 0.0484 && crownFactor < 0.4) {
              pset(x, y, 1);
              continue;
            }
            const s2u = u + 0.62, s2v = ny + 0.16;
            if (s2u * s2u + s2v * s2v < 0.0121) {
              pset(x, y, 1);
              continue;
            }
            const dimpleShade = crownFactor * squish * 0.62 * Math.max(0, 1 - Math.abs(nx) * 1.4);
            lum = clamp(lum - dimpleShade, 0, 1);
            const invL = 1 - lum;
            let dens = invL * Math.sqrt(invL) * 0.86;
            if (lum < 0.38 && (((x * 0.7 + y) | 0) % 5 === 0)) dens += 0.22;
            if (lum > 0.35 && lum < 0.78 && grain(x >> 1, y >> 1) > 0.88) dens += 0.08;
            const clu = (u + 0.58) / 0.22, clv = (ny - 0.34) / 0.15;
            const cru = (u - 0.58) / 0.22;
            if (clu * clu + clv * clv < 1 || cru * cru + clv * clv < 1) {
              dens = ((x + y) & 1) === 0 && ((x - y) & 3) === 0 ? 0.95 : Math.max(dens, 0.28);
            }
            pset(x, y, bayer(x, y) < dens ? 2 : 1);
          }
        }
      }
      // Subtle engraved crease line inside dimple when squished deep
      if (dent > 2.2) {
        const cyCrease = Math.round(headCy - headRy + dent + 5);
        for (let dx = -15; dx <= 15; dx++) {
          const off = Math.round(Math.cos(dx / 15 * Math.PI * 0.5) * 2.5);
          pset(78 + dx, cyCrease + off, 2);
          if (Math.abs(dx) < 10) pset(78 + dx, cyCrease + off + 1, 2);
        }
      }
    }, 3, false);

    // Subtle engraved inner white top-left highlight arc for rubber sheen
    for (let i = -18; i <= 4; i++) {
      const a = -2.55 + (i + 18) * 0.045;
      const hx = 78 + Math.cos(a) * (headRx - 4);
      const hy = headCy + Math.sin(a) * (headRy - 4) + (dent * 0.35);
      put(buf, hx, hy, 1);
    }

    // 5. Front angled legs
    drawLeg(64, 96 + s * 2, 48 - s, 123 - wiggle * 0.25, 11.5, 8.8, 0.9, true, 3);
    drawLeg(92, 96 + s * 2, 108 + s, 123 + wiggle * 0.25, 11.5, 8.8, 1.8, true, 3);

    // 6. Front center twin stubby legs pointing toward viewer
    drawLeg(72, 98 + s * 2, 65, 127 + s * 1.2, 10.5, 8.6, 2.7, true, 3);
    drawLeg(84, 98 + s * 2, 91, 127 + s * 1.2, 10.5, 8.6, 4.0, true, 3);

    // 7. Big adorable round glossy eyes with crisp white halo separation
    const eyeY = headCy + 10 + s * 2;
    const eyeSquish = 1 - squish * 0.16;
    for (const side of [-1, 1]) {
      const ex = 78 + side * 16;
      const rx = 9.2;
      const ry = 10.8 * eyeSquish;
      // Thin white collar to frame eyes brightly over halftone
      for (let dy = -13; dy <= 13; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          const d = Math.hypot(dx / (rx + 1.8), dy / (ry + 1.8));
          if (d <= 1) put(buf, ex + dx, eyeY + dy, 1);
        }
      }
      for (let dy = -12; dy <= 12; dy++) {
        for (let dx = -11; dx <= 11; dx++) {
          const d = Math.hypot(dx / rx, dy / ry);
          if (d <= 1) {
            put(buf, ex + dx, eyeY + dy, 2);
          }
        }
      }
      // Large upper-left glossy catchlight
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 7.5) put(buf, ex - 2.6 + dx, eyeY - 3.2 * eyeSquish + dy, 1);
        }
      }
      // Tiny lower-right sparkle dot
      put(buf, ex + 3, eyeY + 3.2 * eyeSquish, 1);
      put(buf, ex + 4, eyeY + 3.2 * eyeSquish, 1);
      put(buf, ex + 3, eyeY + 4.2 * eyeSquish, 1);
    }

    // 8. Cute squeaking pout "o" mouth
    const mouthY = eyeY + 11.5;
    const mrX = 3.2 + squish * 2.2;
    const mrY = 2.6 + squish * 2.8;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx / mrX, dy / mrY);
        if (d <= 1) {
          put(buf, 78 + dx, mouthY + dy, d < 0.62 && squish > 0.25 ? 1 : 2);
        }
      }
    }
    if (squish > 0.25) {
      // Cute dark mouth rim with crisp inner lip highlight
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx / mrX, dy / mrY);
          if (d <= 1 && d > 0.56) put(buf, 78 + dx, mouthY + dy, 2);
        }
      }
    }

    // 9. Popping bath water beads & squeak sparkle lines
    const drops = [
      { lag: 9, x0: 45, y0: 32, vx: -1.6, vy: -3.1, r: 3.4 },
      { lag: 11, x0: 78, y0: 22, vx: 0.2, vy: -3.6, r: 4.1 },
      { lag: 13, x0: 113, y0: 32, vx: 1.5, vy: -2.9, r: 3.2 },
      { lag: 31, x0: 55, y0: 28, vx: -1.1, vy: -2.3, r: 2.6 },
      { lag: 34, x0: 108, y0: 28, vx: 1.4, vy: -2.2, r: 2.5 }
    ];
    for (const d of drops) {
      const h = (t - d.lag + 48) % 48;
      if (h < 15) {
        const px = d.x0 + d.vx * h;
        const py = d.y0 + d.vy * h + 0.24 * h * h;
        const rad = d.r * (1 - h / 22);
        if (py > 10 && py < 120 && px > 10 && px < 146) drawDrop(px, py, rad);
      }
    }

    // Squeak motion ticks popping alongside head when rebounding
    if (sq1 > 0.35) {
      const ox = Math.round(12 + sq1 * 6);
      for (const side of [-1, 1]) {
        const bx = 78 + side * (headRx + ox);
        put(buf, bx, headCy - 18, 2);
        put(buf, bx + side * 2, headCy - 20, 2);
        put(buf, bx + side * 3, headCy - 21, 2);
        put(buf, bx + side, headCy - 11, 2);
        put(buf, bx + side * 4, headCy - 11, 2);
        put(buf, bx, headCy - 4, 2);
        put(buf, bx + side * 2, headCy - 2, 2);
      }
    }

    // Tiny joyful water twinkle star
    const sp1 = pulse(t, 16, 20, 23, 28);
    if (sp1 > 0.1) drawSparkle(122, 29, 7 * sp1);
    const sp2 = pulse(t, 36, 40, 42, 47);
    if (sp2 > 0.1) drawSparkle(32, 33, 6 * sp2);

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    drawFrame(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return squeaky_rubber_octopus_mono;
},
function(){
const stone_ice_cellar_mound_mono = (() => {
  // 草屋根の半地下石造り氷貯蔵庫　12fps・48コマ
  const S = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) {
    return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function put(target, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    target[yi * S + xi] = v;
  }
  function fillRect(target, x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const px = x + i, py = y + j;
        put(target, px, py, fn(px, py, i, j));
      }
    }
  }

  // Bake static cellar mound, chimney, stone arch, wooden door & threshold
  function bakeBase() {
    base.fill(0);

    // 1. Stone vent chimney on upper-right (y: 23..63, x: 100..124)
    for (let y = 24; y <= 68; y++) {
      const cap = y <= 31;
      const x0 = cap ? 98 : 103;
      const x1 = cap ? 126 : 121;
      for (let x = x0; x <= x1; x++) {
        const edge = x <= x0 + 2 || x >= x1 - 2 || y <= 26 || (cap && y >= 29);
        if (edge) {
          put(base, x, y, 2);
        } else if (cap) {
          // Bright top bevel rim on stone cap
          put(base, x, y, y === 27 ? 1 : (bayer(x, y) < 0.25 ? 2 : 1));
        } else {
          // Dark vent slot under cap + coursed stone block masonry
          if (y >= 32 && y <= 34) {
            put(base, x, y, 2);
          } else {
            const row = Math.floor((y - 35) / 8);
            const seamY = (y - 35) % 8 === 0;
            const seamX = (x + (row & 1) * 6) % 10 === 0;
            const shade = 0.22 + ((x - x0) / (x1 - x0)) * 0.42;
            const v = (seamY || seamX) ? 2 : (bayer(x, y) < shade ? 2 : 1);
            put(base, x, y, v);
          }
        }
      }
    }
    // Dark recessed chimney vent mouth shadow
    for (let y = 26; y <= 28; y++) {
      for (let x = 104; x <= 120; x++) {
        put(base, x, y, y === 26 ? 2 : (bayer(x, y) < 0.55 ? 2 : 1));
      }
    }

    // 2. Rounded grassy earth mound (cx=76, baseY=128, rx=61, ry=79)
    const mcx = 76, mcy = 126, mrx = 62, mry = 77;
    for (let y = 43; y <= 132; y++) {
      for (let x = 12; x <= 144; x++) {
        // Gentle grass tuft scallops along outer silhouette
        const ang = Math.atan2((y - mcy) / mry, (x - mcx) / mrx);
        const tuft = y < 120 ? Math.max(0, Math.sin(ang * 19 + 0.4)) * 2.8 + Math.sin(ang * 7) * 1.6 : 0;
        const dx = (x - mcx) / (mrx + (y < 120 ? tuft : 0));
        const dy = (y - mcy) / (mry + (y < 120 ? tuft : 0));
        const d = Math.hypot(dx, dy);
        if (y > 128 && Math.abs(x - mcx) <= mrx - 2) {
          // Ground stone curb apron
          put(base, x, y, y >= 130 ? 2 : (bayer(x, y) < 0.62 ? 2 : 1));
          continue;
        }
        if (y <= 128 && d <= 1) {
          if (d > 0.945 || y === 128) {
            put(base, x, y, 2);
          } else {
            // Turf shading: airy sunlit upper-left, denser woodcut blade hatching on lower-right
            const light = clamp(0.18 + 0.85 * (-0.42 * dx - 0.55 * dy + 0.48 * (1 - d)), 0, 1);
            let dens = (1 - light) * 0.78;
            // Curved directional grass blades following mound slope
            const blade = Math.sin((x - mcx) * 0.48 + (y - 60) * 0.14 + Math.sin(y * 0.25) * 1.2);
            const dash = grain(Math.floor(x / 3), Math.floor(y / 5));
            if (blade > 0.68 && dash > 0.32 && d < 0.91) {
              dens += 0.46;
            }
            if (blade < -0.78 && dy < -0.3 && light > 0.42) {
              dens -= 0.3;
            }
            // Shadow tuck directly around outer stone arch
            const ad = Math.hypot(x - 75, Math.min(y, 102) - 102);
            if (ad > 39 && ad < 45 && y < 124) dens += 0.28;
            // Tiny wild daisy specks along grass rim
            if ((Math.hypot(x - 31, y - 92) < 1.8) || (Math.hypot(x - 118, y - 96) < 1.8) || (Math.hypot(x - 45, y - 68) < 1.5)) {
              put(base, x, y, 1);
            } else {
              put(base, x, y, bayer(x, y) < dens ? 2 : 1);
            }
          }
        }
      }
    }

    // 3. Stone retaining arch & lower corner blocks (center x=75, spring line y=102)
    const acx = 75, acy = 102;
    const outerR = 39, innerR = 26;
    for (let y = 58; y <= 126; y++) {
      for (let x = 32; x <= 118; x++) {
        const dx = x - acx;
        const dy = y - acy;
        const inUpper = y <= acy;
        const dist = inUpper ? Math.hypot(dx, dy) : Math.abs(dx);
        const insideOuter = inUpper ? dist <= outerR : (dist <= outerR && y <= 126);
        const outsideInner = inUpper ? dist >= innerR : dist >= innerR;
        if (insideOuter && outsideInner) {
          // Outer and inner crisp 3px stone ring ink border
          const edge = (inUpper ? (dist > outerR - 2.6 || dist < innerR + 2.4) : (dist > outerR - 2.6 || dist < innerR + 2.4)) || y >= 124;
          if (edge) {
            put(base, x, y, 2);
            continue;
          }
          // Individual radial voussoir stones (top arch) & ashlar pier courses (sides)
          let mortar = false;
          let stoneTone = 0.22;
          let bevelWhite = false;
          if (inUpper) {
            const ang = Math.atan2(dy, dx); // -pi..0
            const step = Math.PI / 9;
            const local = ((ang + Math.PI) % step + step) % step;
            const idxStone = Math.floor((ang + Math.PI) / step);
            mortar = local < 0.085 || local > step - 0.045;
            bevelWhite = local > 0.09 && local < 0.2 && dist > innerR + 3 && dist < outerR - 3;
            stoneTone = 0.14 + (idxStone / 9) * 0.34 + grain(idxStone, 3) * 0.14;
            if (dist < innerR + 4) stoneTone += 0.24;
          } else {
            const row = Math.floor((y - acy) / 8);
            const ly = (y - acy) % 8;
            mortar = ly === 0 || ly === 1;
            bevelWhite = ly === 2;
            stoneTone = 0.25 + (dx > 0 ? 0.26 : 0.04) + grain(row, dx > 0 ? 7 : 2) * 0.16;
          }
          if (mortar) {
            put(base, x, y, 2);
          } else if (bevelWhite) {
            put(base, x, y, 1);
          } else {
            const speckles = grain(x, y) > 0.94 ? 0.28 : 0;
            put(base, x, y, bayer(x, y) < stoneTone + speckles ? 2 : 1);
          }
        }
      }
    }

    // 4. Sturdy plank wooden door recessed inside arch (innerR = 24)
    for (let y = 78; y <= 125; y++) {
      for (let x = acx - 24; x <= acx + 24; x++) {
        const dx = x - acx;
        const dy = y - acy;
        const inDoor = y <= acy ? Math.hypot(dx, dy) <= innerR - 2 : Math.abs(dx) <= innerR - 2;
        if (!inDoor) continue;
        // Deep top soffit shadow tucked under stone arch
        const soffitDist = y <= acy ? (innerR - 2) - Math.hypot(dx, dy) : 99;
        if (soffitDist < 3.2) {
          put(base, x, y, 2);
          continue;
        }
        // Vertical planks (5 planks across)
        const plankW = 9.5;
        const pPos = ((dx + 24) % plankW + plankW) % plankW;
        const plankIdx = Math.floor((dx + 24) / plankW);
        const seam = pPos < 1.2;
        const grainWave = Math.sin(y * 0.35 + plankIdx * 2.1 + Math.sin(x * 0.7) * 0.8);
        let dens = 0.44 + (dx / 48) * 0.22 + (y - 78) / 140;
        if (soffitDist < 7.5) dens += 0.28;
        if (grainWave > 0.62) dens += 0.22;
        if (pPos > 1.3 && pPos < 2.5) dens -= 0.22; // crisp sunlit plank bevel edge
        // Heavy bottom dark crack seam for escaping cold mist
        if (y >= 122) {
          put(base, x, y, 2);
          continue;
        }
        put(base, x, y, seam ? 2 : (bayer(x, y) < dens ? 2 : 1));
      }
    }

    // 5. Forged iron strap hinges (left side) & round ring handle (right side)
    for (const hy of [96, 113]) {
      fillRect(base, 53, hy - 2, 22, 5, (px, py, i, j) => {
        if (j === 0 || j === 4 || i === 0 || i === 21) return 2;
        if (j === 1 && i < 19) return 1;
        // Bright rivet studs
        if ((i === 5 || i === 15) && j === 2) return 1;
        return 2;
      });
    }
    // Round ring pull handle
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.4 && d >= 1.8) put(base, 91 + dx, 108 + dy, 2);
        else if (d < 1.8) put(base, 91 + dx, 108 + dy, 1);
      }
    }
    put(base, 90, 105, 1);
    put(base, 91, 105, 1);

    // 6. Chiseled front stone threshold steps
    for (let y = 123; y <= 133; y++) {
      const half = y <= 128 ? 31 : 37;
      for (let x = acx - half; x <= acx + half; x++) {
        const isEdge = y === 123 || y === 128 || y === 133 || Math.abs(x - acx) >= half - 1;
        if (isEdge) {
          put(base, x, y, 2);
        } else if (y === 124 || y === 129) {
          put(base, x, y, 1);
        } else {
          const joint = ((x - acx) % 18 === 0) && y > 128;
          const dens = y <= 128 ? 0.14 : 0.34;
          put(base, x, y, joint ? 2 : (bayer(x, y) < dens ? 2 : 1));
        }
      }
    }

    // 7. Flank boulder stones tucked beside mound feet
    const boulders = [
      { cx: 28, cy: 125, rx: 10, ry: 7 },
      { cx: 125, cy: 124, rx: 11, ry: 8 },
      { cx: 134, cy: 127, rx: 7, ry: 5 }
    ];
    for (const b of boulders) {
      for (let dy = -b.ry - 2; dy <= b.ry + 2; dy++) {
        for (let dx = -b.rx - 2; dx <= b.rx + 2; dx++) {
          const d = Math.hypot(dx / b.rx, dy / b.ry);
          if (d <= 1) {
            if (d > 0.8) put(base, b.cx + dx, b.cy + dy, 2);
            else if (dx < -2 && dy < -1) put(base, b.cx + dx, b.cy + dy, 1);
            else put(base, b.cx + dx, b.cy + dy, bayer(b.cx + dx, b.cy + dy) < 0.25 + (dy / b.ry) * 0.45 ? 2 : 1);
          }
        }
      }
    }

    // 8. Small curved woodcut grass tuft sprigs outside bottom corners
    for (const sx of [16, 20, 136, 140]) {
      for (let k = 0; k < 6; k++) {
        put(base, sx + (sx < 78 ? -k * 0.4 : k * 0.4), 129 - k, 2);
      }
    }
  }

  bakeBase();

  // Outlined frosty mist puff bead (crisp ink ring + clean paper interior + light stipple base)
  function drawPuff(cx, cy, r) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    const rr = Math.max(1.5, r);
    const lim = Math.ceil(rr) + 2;
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dx = -lim; dx <= lim; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= rr) {
          const shad = dy > rr * 0.35 && dx > -rr * 0.2 && bayer(cx + dx, cy + dy) < 0.32;
          put(buf, cx + dx, cy + dy, shad ? 2 : 1);
        } else if (d <= rr + 1.45) {
          put(buf, cx + dx, cy + dy, 2);
        }
      }
    }
  }

  function drawStar(cx, cy, r) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 2);
      put(buf, cx + i, cy + 1, 2);
      put(buf, cx - 1, cy + i, 2);
      put(buf, cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      put(buf, cx + i, cy, 1);
      put(buf, cx, cy + i, 1);
    }
    put(buf, cx, cy, 1);
  }

  // Persistent billowing cold air puffs at doorway base and rising from chimney
  const doorPuffs = [
    { off: 0, x0: 66, y0: 121, vx: -0.55, vy: -0.25, r: 6.2 },
    { off: 12, x0: 78, y0: 122, vx: 0.72, vy: -0.18, r: 7.4 },
    { off: 24, x0: 88, y0: 121, vx: 0.9, vy: -0.32, r: 6.6 },
    { off: 36, x0: 70, y0: 123, vx: -0.78, vy: -0.22, r: 6.8 }
  ];
  const ventPuffs = [
    { off: 0, x0: 112, y0: 22, vx: 0.32, vy: -0.52, r: 4.5 },
    { off: 16, x0: 113, y0: 21, vx: -0.18, vy: -0.55, r: 4.0 },
    { off: 32, x0: 111, y0: 22, vx: 0.25, vy: -0.48, r: 4.2 }
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    buf.set(base);

    // Cold vapor billowing from wooden door gap
    for (const p of doorPuffs) {
      const h = (t + p.off) % 48;
      const u = h / 48;
      const rad = p.r * (0.45 + Math.sin(u * Math.PI) * 0.75);
      if (rad >= 2.0) {
        const px = p.x0 + p.vx * h * 0.65;
        const py = p.y0 + p.vy * h * 0.45 - Math.sin(u * Math.PI) * 3.5;
        drawPuff(px, py, rad);
      }
    }
    // Gentle resting frost bank right along lower doorway seam so frame 0 reads icy immediately
    drawPuff(79, 121, 5.8 + Math.sin(t / 48 * Math.PI * 2) * 0.9);
    drawPuff(89, 122, 6.5 - Math.sin(t / 48 * Math.PI * 2) * 0.8);
    drawPuff(69, 123, 4.4 + Math.cos(t / 48 * Math.PI * 2) * 0.8);

    // Rising cold air mist curls from stone chimney vent
    for (const p of ventPuffs) {
      const h = (t + p.off) % 48;
      const u = h / 48;
      const rad = p.r * (0.4 + Math.sin(u * Math.PI) * 0.85);
      const px = p.x0 + Math.sin(u * Math.PI * 2) * 3.2 + p.vx * h * 0.35;
      const py = p.y0 - h * 0.34;
      if (rad >= 1.8 && py >= 6) drawPuff(px, py, rad);
    }

    // Subtle crisp frost glint stars near doorway
    const st1 = Math.sin(clamp((t - 8) / 10, 0, 1) * Math.PI);
    if (st1 > 0.2) drawStar(98, 108, 5.5 * st1);
    const st2 = Math.sin(clamp((t - 29) / 10, 0, 1) * Math.PI);
    if (st2 > 0.2) drawStar(59, 114, 4.8 * st2);

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_ice_cellar_mound_mono;
},
function(){
const ski_wax_iron_brush_mono = (() => {
  // 滑走面を整えるスキーワックス具　12fps・45コマ
  const S = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) {
    return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(target, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    target[yi * S + xi] = v;
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function polyEdgeDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return d;
  }

  function stampLayer(target, x0, y0, x1, y1, draw, edgeW = 3) {
    tmp.fill(0);
    const lx0 = Math.max(4, x0), ly0 = Math.max(4, y0);
    const lx1 = Math.min(S - 5, x1), ly1 = Math.min(S - 5, y1);
    draw((x, y, v) => put(tmp, x, y, v));
    const r2 = edgeW * edgeW + 0.5;
    const offs = [];
    for (let dy = -edgeW; dy <= edgeW; dy++) {
      for (let dx = -edgeW; dx <= edgeW; dx++) {
        if ((dx || dy) && dx * dx + dy * dy <= r2) offs.push(dy * S + dx);
      }
    }
    for (let y = ly0; y <= ly1; y++) {
      const row = y * S;
      for (let x = lx0; x <= lx1; x++) {
        const idx = row + x;
        if (!tmp[idx]) continue;
        if (!tmp[idx - 1] || !tmp[idx + 1] || !tmp[idx - S] || !tmp[idx + S]) {
          for (let k = 0; k < offs.length; k++) {
            const ni = idx + offs[k];
            if (!tmp[ni]) target[ni] = 2;
          }
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) {
      const row = y * S;
      for (let x = lx0; x <= lx1; x++) {
        const idx = row + x;
        if (tmp[idx]) target[idx] = tmp[idx];
      }
    }
  }

  function bakeStaticTools() {
    base.fill(0);

    // 1. Subtle ground contact stipple beneath brush & wax block
    for (let y = 122; y <= 137; y++) {
      for (let x = 16; x <= 140; x++) {
        const u1 = (x - 50) / 36, v1 = (y - 129) / 6;
        const u2 = (x - 114) / 28, v2 = (y - 128) / 5;
        const r = Math.min(u1 * u1 + v1 * v1, u2 * u2 + v2 * v2);
        if (r < 1 && bayer(x, y) < (1 - r) * 0.28) put(base, x, y, 2);
      }
    }

    // 2. Wooden horsehair brush (lower-left: x 14..86, y 76..134)
    const bTop = [[22, 82], [68, 76], [82, 89], [36, 97]];
    const bFront = [[22, 82], [36, 97], [36, 108], [22, 93]];
    const bSide = [[36, 97], [82, 89], [82, 101], [36, 108]];
    // Dense horsehair bristles hanging downward below wood block
    for (let x = 22; x <= 82; x++) {
      const topY = x < 36 ? 93 + (x - 22) * (15 / 14) : 108 - (x - 36) * (7 / 46);
      const botY = x < 36 ? 115 + (x - 22) * (17 / 14) : 132 - (x - 36) * (8 / 46);
      for (let y = Math.floor(topY); y <= Math.ceil(botY); y++) {
        const u = (y - topY) / Math.max(1, botY - topY);
        const edge = x <= 23 || x >= 81 || y >= botY - 1.8 || y <= topY + 1;
        if (edge) {
          put(base, x, y, 2);
        } else {
          // Alternating crisp ink bristle strands with sunlit highlight tips
          const strand = ((x * 2 + (u > 0.6 ? 1 : 0)) % 3) === 0;
          const underShadow = u < 0.2;
          const dens = underShadow ? 0.8 : strand ? 0.78 : (0.14 + u * 0.22);
          put(base, x, y, bayer(x, y) < dens ? 2 : 1);
        }
      }
    }
    // Wood block planes (beveled sunlit top, medium front, engraved right side)
    stampLayer(base, 18, 72, 86, 112, (pset) => {
      for (let y = 74; y <= 110; y++) {
        for (let x = 20; x <= 84; x++) {
          if (inPoly(x, y, bTop)) {
            const dE = polyEdgeDist(x, y, bTop);
            const grainLine = Math.sin((y - 76) * 0.68 + (x - 22) * 0.14 + Math.sin(x * 0.18) * 1.1);
            if (dE < 1.3) pset(x, y, 1); // crisp highlight edge
            else {
              const dens = 0.08 + (grainLine > 0.58 ? 0.55 : 0) + (x > 64 ? 0.12 : 0);
              pset(x, y, bayer(x, y) < dens ? 2 : 1);
            }
          } else if (inPoly(x, y, bFront)) {
            const dE = polyEdgeDist(x, y, bFront);
            const groove = y > 88 && y < 98 && x > 24 && x < 34;
            if (dE < 1.1) pset(x, y, 2);
            else pset(x, y, bayer(x, y) < (groove ? 0.68 : 0.34) ? 2 : 1);
          } else if (inPoly(x, y, bSide)) {
            const dE = polyEdgeDist(x, y, bSide);
            const mid = Math.abs(y - (102 - (x - 36) * 0.15)) < 1.5;
            if (dE < 1.1) pset(x, y, 2);
            else {
              const dens = mid ? 0.78 : (0.48 + ((x + y * 2) % 4 === 0 ? 0.22 : 0));
              pset(x, y, bayer(x, y) < dens ? 2 : 1);
            }
          }
        }
      }
    }, 3);

    // 3. Solid white faceted ski wax block (lower-right: x 90..141, y 88..132)
    const wTop = [[104, 88], [139, 94], [123, 108], [91, 101]];
    const wLeft = [[91, 101], [123, 108], [123, 129], [91, 122]];
    const wRight = [[123, 108], [139, 94], [139, 117], [123, 129]];
    stampLayer(base, 88, 86, 142, 132, (pset) => {
      for (let y = 86; y <= 131; y++) {
        for (let x = 89; x <= 141; x++) {
          if (inPoly(x, y, wTop)) {
            const dE = polyEdgeDist(x, y, wTop);
            // Crisp clean white glossy wax top face
            const speck = dE > 4 && bayer(x, y) < 0.06 && x > 118;
            pset(x, y, speck ? 2 : 1);
          } else if (inPoly(x, y, wLeft)) {
            const dE = polyEdgeDist(x, y, wLeft);
            const isCorner = distSeg(x, y, 123, 108, 123, 129) < 2.2;
            const dens = isCorner ? 0.0 : (0.14 + (y - 101) / 90);
            pset(x, y, dE < 1.1 ? 2 : (bayer(x, y) < dens ? 2 : 1));
          } else if (inPoly(x, y, wRight)) {
            const dE = polyEdgeDist(x, y, wRight);
            const isCorner = distSeg(x, y, 123, 108, 123, 129) < 2.0;
            const dens = isCorner ? 0.05 : 0.42 + (y - 98) / 85;
            pset(x, y, dE < 1.1 ? 2 : (bayer(x, y) < dens ? 2 : 1));
          }
        }
      }
    }, 3);
    // Tiny inner diagonal bevel highlights on wax block edges
    for (let i = 0; i < 28; i++) {
      put(base, 93 + i * 1.05, 100 + i * 0.24, 1);
      put(base, 123, 109 + i * 0.62, 1);
    }
    // Small wax shaving flakes curled beside block
    for (const [fx, fy] of [[87, 126], [103, 132], [131, 127]]) {
      put(base, fx - 1, fy, 2);
      put(base, fx + 1, fy, 2);
      put(base, fx, fy - 1, 2);
      put(base, fx, fy + 1, 2);
      put(base, fx, fy, 1);
    }
  }

  bakeStaticTools();

  // Dynamic compact ski waxing iron gliding cleanly above brush & wax block
  function drawIron(ox, oy) {
    stampLayer(buf, Math.floor(38 + ox), Math.floor(14 + oy), Math.ceil(128 + ox), Math.ceil(78 + oy), (pset) => {
      // Curved handle arch cutout: filled first so hole punches clean transparency
      const bodyPts = [
        [46 + ox, 57 + oy],
        [114 + ox, 57 + oy],
        [114 + ox, 32 + oy],
        [102 + ox, 20 + oy],
        [67 + ox, 20 + oy],
        [52 + ox, 40 + oy]
      ];
      const solePts = [
        [43 + ox, 57 + oy],
        [117 + ox, 57 + oy],
        [118 + ox, 63 + oy],
        [41 + ox, 63 + oy]
      ];
      const holePts = [
        [68 + ox, 38 + oy],
        [102 + ox, 38 + oy],
        [99 + ox, 25 + oy],
        [72 + ox, 25 + oy]
      ];
      // Red-equivalent rich dark iron body with crisp specular ridge
      for (let y = Math.floor(18 + oy); y <= Math.ceil(66 + oy); y++) {
        for (let x = Math.floor(39 + ox); x <= Math.ceil(121 + ox); x++) {
          if (inPoly(x, y, holePts)) continue;
          if (inPoly(x, y, bodyPts)) {
            const dE = polyEdgeDist(x, y, bodyPts);
            const isTop = y < 27 + oy;
            const isFrontSlope = x < 68 + ox && y > 35 + oy;
            const nx = (x - (78 + ox)) / 36;
            const ny = (y - (40 + oy)) / 22;
            let dens = 0.56 + nx * 0.24 + ny * 0.16;
            // Bright glossy highlight strip on nose & handle top
            if (isTop && y < 24 + oy) dens = 0.08;
            if (isFrontSlope && distSeg(x, y, 52 + ox, 43 + oy, 68 + ox, 39 + oy) < 3.4) dens = 0.06;
            // Cross-hatched shading on lower-rear casing
            if (x > 94 + ox && y > 40 + oy && ((x + y) & 3) === 0) dens += 0.34;
            if (dE < 1.2) pset(x, y, 2);
            else pset(x, y, bayer(x, y) < clamp(dens, 0, 0.92) ? 2 : 1);
          }
          if (inPoly(x, y, solePts)) {
            // Mirror-bright beveled metallic heating soleplate
            const relY = y - (57 + oy);
            if (relY < 1.2 || relY > 4.8) pset(x, y, 2);
            else if (relY < 3.0) pset(x, y, 1);
            else pset(x, y, bayer(x, y) < 0.32 ? 2 : 1);
          }
        }
      }
      // Circular white temperature dial on front body
      const dcx = 79 + ox, dcy = 48 + oy;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 4.8 && d >= 3.2) pset(dcx + dx, dcy + dy, 2);
          else if (d < 3.2) pset(dcx + dx, dcy + dy, 1);
        }
      }
      pset(dcx + 1, dcy - 1, 2);
      // Small bright indicator dot beside dial
      pset(94 + ox, 48 + oy, 1);
      pset(95 + ox, 48 + oy, 1);
      // Inner rim highlight line separating handle hole edge
      for (let x = Math.round(70 + ox); x <= Math.round(99 + ox); x++) {
        pset(x, Math.round(40 + oy), 1);
      }
    }, 3);

    // Stubby curved rear power cord tail exiting upper-right
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const cx = 115 + ox + u * 11;
      const cy = 28 + oy + Math.sin(u * Math.PI) * 5 - u * 6;
      put(buf, cx, cy, 2);
      put(buf, cx, cy + 1, 2);
      put(buf, cx + 1, cy + 1, 2);
    }
  }

  function drawStar(cx, cy, r) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 2);
      put(buf, cx + i, cy + 1, 2);
      put(buf, cx - 1, cy + i, 2);
      put(buf, cx + 1, cy + i, 2);
    }
    put(buf, cx - r - 1, cy, 2);
    put(buf, cx + r + 1, cy, 2);
    put(buf, cx, cy - r - 1, 2);
    put(buf, cx, cy + r + 1, 2);
    for (let i = -r; i <= r; i++) {
      put(buf, cx + i, cy, 1);
      put(buf, cx, cy + i, 1);
    }
    // Delicate diagonal rays for snowflake sparkle charm
    if (r >= 4) {
      const d = Math.floor(r * 0.55);
      for (let k = -d; k <= d; k++) {
        put(buf, cx + k, cy + k, 1);
        put(buf, cx + k, cy - k, 1);
      }
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 45) + 45) % 45;
    buf.set(base);

    // Smooth gliding iron stroke motion
    const phase = (t / 45) * Math.PI * 2;
    const ox = Math.sin(phase) * 7.5;
    const oy = Math.sin(phase * 2) * 1.6;
    drawIron(ox, oy);

    // Subtle crisp glide trail lines behind iron nose
    const speed = Math.cos(phase);
    if (Math.abs(speed) > 0.35) {
      const side = speed > 0 ? -1 : 1;
      const sx = side < 0 ? 35 + ox : 124 + ox;
      for (let k = 0; k < 2; k++) {
        const y = 55 + oy + k * 5;
        for (let i = 0; i < 6 - k * 2; i++) put(buf, sx + side * i, y, 2);
      }
    }

    // Crisp twinkling snowflake-stars floating around tools
    const s1 = pulse(t, 2, 7, 11, 18);
    if (s1 > 0.1) drawStar(127, 68, 8 * s1);
    const s2 = pulse(t, 16, 21, 25, 32);
    if (s2 > 0.1) drawStar(26, 62, 7 * s2);
    const s3 = pulse(t, 30, 34, 38, 44);
    if (s3 > 0.1) drawStar(92, 76, 6 * s3);

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ski_wax_iron_brush_mono;
},
function(){
const amoeboid_pseudopod_mono = (() => {
  // 形を変えて進むアメーバ細胞　12fps・48コマ
  const S = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) {
    return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    buf[yi * S + xi] = v;
  }

  // Organic pseudopod radius modulated smoothly over a seamless 48-frame cycle
  function cellRadius(ang, ph) {
    return (
      42
      + Math.sin(ang * 2 + 0.4 + Math.sin(ph) * 0.45) * 8.2
      + Math.sin(ang * 3 - 1.1 + ph) * 7.2
      + Math.cos(ang * 5 + 0.7 - ph) * 4.2
      + Math.sin(ang * 4 + 2.2 + ph * 2) * 2.1
    );
  }

  function drawVacuole(cx, cy, r) {
    const box = Math.ceil(r) + 2;
    for (let dy = -box; dy <= box; dy++) {
      for (let dx = -box; dx <= box; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          if (d >= r - 1.25) put(cx + dx, cy + dy, 2);
          else put(cx + dx, cy + dy, (dx > 1 && dy > 1 && bayer(Math.round(cx + dx), Math.round(cy + dy)) < 0.25) ? 2 : 1);
        }
      }
    }
    put(cx - Math.round(r * 0.35), cy - Math.round(r * 0.35), 1);
  }

  function drawSparkle(cx, cy, r) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(cx + i, cy - 1, 2);
      put(cx + i, cy + 1, 2);
      put(cx - 1, cy + i, 2);
      put(cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      put(cx + i, cy, 1);
      put(cx, cy + i, 1);
    }
    put(cx, cy, 1);
  }

  const granules = [
    [0.32, 0.2, 1.3], [-0.45, -0.35, 1.1], [0.55, -0.25, 1.2],
    [-0.25, 0.42, 1.3], [0.15, -0.52, 1.0], [-0.58, 0.14, 1.2],
    [0.62, 0.32, 1.1], [-0.1, -0.22, 1.0], [0.42, 0.56, 1.2],
    [-0.38, 0.58, 1.1], [0.22, 0.68, 1.0], [-0.66, -0.18, 1.0]
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.fill(0);

    const cx = 78 + Math.sin(ph) * 3.8;
    const cy = 78 + Math.cos(ph * 2) * 1.6;

    // 1. Precompute radial profile table (256 angles) for blazing fast rendering
    const rads = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const a = (i / 256) * Math.PI * 2;
      rads[i] = cellRadius(a, ph);
    }

    // 2. Render amoeba outer outline, crisp luminous inner ectoplasm rim & translucent stippled body
    const x0 = Math.max(4, Math.floor(cx - 62));
    const x1 = Math.min(S - 5, Math.ceil(cx + 62));
    const y0 = Math.max(4, Math.floor(cy - 60));
    const y1 = Math.min(S - 5, Math.ceil(cy + 60));
    const kAng = 256 / (Math.PI * 2);

    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) * 1.08; // gently wider horizontal silhouette
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) * 0.94;
        const d2 = dx * dx + dy * dy;
        if (d2 > 4096) continue;
        const d = Math.sqrt(d2);
        let ang = Math.atan2(dy, dx);
        if (ang < 0) ang += Math.PI * 2;
        const r = rads[((ang * kAng) | 0) & 255];
        if (d <= r) {
          const depth = r - d;
          if (depth < 3.0) {
            // Crisp varying-weight dark ink cell membrane
            buf[row + x] = 2;
          } else if (depth < 7.2) {
            // Luminous pure-white inner ectoplasm rim highlight
            const shadeEdge = dy > 14 && dx > 10 && depth > 5.5 && bayer(x, y) < 0.16;
            buf[row + x] = shadeEdge ? 2 : 1;
          } else {
            // Translucent pale-to-mid woodcut endoplasm with soft Bayer halftone gradient
            const light = clamp(0.62 - 0.26 * (dx / r) - 0.30 * (dy / r), 0.14, 0.9);
            let dens = (1 - light) * 0.50;
            if (depth > 8 && depth < 13 && dy > 10) dens += 0.14;
            buf[row + x] = bayer(x, y) < dens ? 2 : 1;
          }
        }
      }
    }

    // 3. Soft internal organelles: vacuoles (crisp outlined bubbles)
    const vacuoles = [
      { x: -21, y: -13, r: 5.2, p: 0.4 },
      { x: 22, y: 11, r: 5.8, p: 1.7 },
      { x: -14, y: 20, r: 4.1, p: 3.1 },
      { x: 18, y: -19, r: 3.8, p: 4.5 },
      { x: 4, y: 27, r: 3.2, p: 2.3 }
    ];
    for (const v of vacuoles) {
      const vx = cx + v.x + Math.sin(ph + v.p) * 2.2;
      const vy = cy + v.y + Math.cos(ph + v.p) * 1.6;
      drawVacuole(vx, vy, v.r);
    }

    // 4. Tiny suspended endoplasm micro-granules drifting subtly
    for (let i = 0; i < granules.length; i++) {
      const [gx, gy, gr] = granules[i];
      const px = cx + gx * 42 + Math.sin(ph + i) * 2;
      const py = cy + gy * 36 + Math.cos(ph + i * 1.3) * 1.6;
      put(px, py, 2);
      if (gr > 1.15) put(px + 1, py, 2);
    }

    // 5. Prominent dark glossy nucleus with bright white protective halo ring
    const nx = cx - 4 + Math.sin(ph - 0.55) * 3.8;
    const ny = cy - 1 + Math.cos(ph - 0.4) * 2.4;
    const nr = 13.5;
    for (let dy = -18; dy <= 18; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= nr + 3.2 && d > nr + 0.8) {
          // Bright crisp white outer collar separating nucleus cleanly from halftone
          put(nx + dx, ny + dy, 1);
        } else if (d <= nr + 0.8) {
          if (d >= nr - 1.6) {
            put(nx + dx, ny + dy, 2);
          } else {
            const u = dx / nr, v = dy / nr;
            const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
            const lum = clamp(0.08 + 0.88 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), 0, 1);
            // Rich dark engraved nucleus orb
            const dens = 0.25 + (1 - lum) * 0.72;
            put(nx + dx, ny + dy, bayer(Math.round(nx + dx), Math.round(ny + dy)) < dens ? 2 : 1);
          }
        }
      }
    }
    // Glossy specular catchlight crescent on nucleus upper-left
    for (let dy = -6; dy <= 0; dy++) {
      for (let dx = -6; dx <= 0; dx++) {
        if (Math.hypot(dx + 3.5, dy + 3.5) < 3.0) put(nx + dx, ny + dy, 1);
      }
    }
    put(nx + 4, ny + 4, 1);

    // 6. Floating tiny micro-bubbles & twinkle sparkles around cell
    const bx1 = cx + 44 + Math.sin(ph) * 2, by1 = cy - 26 - Math.cos(ph) * 3;
    drawVacuole(bx1, by1, 3.2);
    const bx2 = cx - 44 - Math.cos(ph) * 2, by2 = cy + 28 + Math.sin(ph) * 2;
    drawVacuole(bx2, by2, 2.7);

    const sp1 = Math.sin(clamp((t - 6) / 10, 0, 1) * Math.PI);
    if (sp1 > 0.15) drawSparkle(120, 42, 6 * sp1);
    const sp2 = Math.sin(clamp((t - 28) / 10, 0, 1) * Math.PI);
    if (sp2 > 0.15) drawSparkle(32, 46, 5.5 * sp2);

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amoeboid_pseudopod_mono;
},
function(){
const violin_luthier_craft_mono = (() => {
  // バイオリンの板を削る弦楽器職人　12fps・48コマ
  const S = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) {
    return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(target, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    target[yi * S + xi] = v;
  }
  function oval(pset, cx, cy, rx, ry, shade) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) pset(x, y, shade(x, y, u, v));
      }
    }
  }
  function capsule(pset, x0, y0, x1, y1, r, shade) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const vx = x1 - x0, vy = y1 - y0, len2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = clamp(((x - x0) * vx + (y - y0) * vy) / len2, 0, 1);
        const cx = x0 + vx * t, cy = y0 + vy * t;
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) pset(x, y, shade(x, y, t, d / r));
      }
    }
  }

  function stampPart(target, draw, edgeW = 3, innerWhiteRim = false) {
    const box = { x0: S, y0: S, x1: -1, y1: -1 };
    const pset = (x, y, v) => {
      const xi = Math.round(x), yi = Math.round(y);
      if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5 || !v) return;
      tmp[yi * S + xi] = v;
      if (xi < box.x0) box.x0 = xi;
      if (xi > box.x1) box.x1 = xi;
      if (yi < box.y0) box.y0 = yi;
      if (yi > box.y1) box.y1 = yi;
    };
    draw(pset);
    if (box.x1 < box.x0) return;
    const x0 = Math.max(3, box.x0 - edgeW);
    const y0 = Math.max(3, box.y0 - edgeW);
    const x1 = Math.min(S - 4, box.x1 + edgeW);
    const y1 = Math.min(S - 4, box.y1 + edgeW);
    const r2 = edgeW * edgeW + 0.5;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) {
          if (innerWhiteRim && (!tmp[idx - 1] || !tmp[idx + 1] || !tmp[idx - S] || !tmp[idx + S])) {
            target[idx] = 1;
          } else {
            target[idx] = tmp[idx];
          }
        } else {
          let hit = false;
          for (let dy = -edgeW; dy <= edgeW && !hit; dy++) {
            for (let dx = -edgeW; dx <= edgeW; dx++) {
              if (dx * dx + dy * dy <= r2 && tmp[(y + dy) * S + (x + dx)]) {
                hit = true;
                break;
              }
            }
          }
          if (hit) target[idx] = 2;
        }
      }
    }
    for (let y = box.y0; y <= box.y1; y++) tmp.fill(0, y * S + box.x0, y * S + box.x1 + 1);
  }

  function bakeArtisan() {
    base.fill(0);

    // 1. Subtle ground contact ellipse under boots
    for (let y = 132; y <= 141; y++) {
      for (let x = 36; x <= 98; x++) {
        const r = Math.pow((x - 67) / 29, 2) + Math.pow((y - 136) / 4.5, 2);
        if (r < 1 && bayer(x, y) < (1 - r) * 0.34) put(base, x, y, 2);
      }
    }

    // 2. Boots & trousers bottom (dark rich cross-hatched leather)
    stampPart(base, (pset) => {
      oval(pset, 54, 130, 10, 7, (x, y, u, v) => (v < -0.2 && u < 0 ? 1 : (bayer(x, y) < 0.85 ? 2 : 1)));
      oval(pset, 78, 130, 10, 7, (x, y, u, v) => (v < -0.2 && u < 0 ? 1 : (bayer(x, y) < 0.85 ? 2 : 1)));
    }, 3, false);

    // 3. Long artisan torso & white shirt sleeves
    stampPart(base, (pset) => {
      // Crisp bright white rolled sleeves left & right
      capsule(pset, 42, 74, 38, 96, 10, (x, y, t, d) => {
        const shade = d > 0.72 || t > 0.75 ? 0.16 : 0.0;
        return bayer(x, y) < shade ? 2 : 1;
      });
      capsule(pset, 88, 74, 94, 94, 9.5, (x, y, t, d) => {
        const shade = d > 0.65 || t > 0.6 ? 0.22 : 0.03;
        return bayer(x, y) < shade ? 2 : 1;
      });
      // Shirt collar & shoulders
      oval(pset, 65, 74, 24, 13, (x, y, u, v) => (v > 0.35 ? (bayer(x, y) < 0.14 ? 2 : 1) : 1));
    }, 3, false);

    // 4. Long brown leather apron over torso (woodcut vertical hatching + Bayer shade)
    stampPart(base, (pset) => {
      for (let y = 70; y <= 126; y++) {
        const half = y < 96 ? 19 + (y - 70) * 0.12 : 22 + (y - 96) * 0.14;
        for (let x = Math.round(65 - half); x <= Math.round(65 + half); x++) {
          const u = (x - 65) / half;
          let dens = 0.44 + u * 0.18 + (y - 70) / 240;
          // Crisp vertical woodcut fabric crease lines
          if ((Math.abs(x - 55) === 0 || Math.abs(x - 75) === 0) && y > 96) dens += 0.32;
          // Waist seam band
          if (y >= 90 && y <= 93) dens = 0.85;
          // Front pocket outline
          if (y >= 103 && y <= 116 && Math.abs(x - 55) <= 7) {
            if (y === 103 || y === 116 || Math.abs(x - 55) === 7) dens = 0.95;
            else dens = 0.56;
          }
          // Bright crisp shoulder strap rims
          if (y < 76 && (Math.abs(x - 52) < 2 || Math.abs(x - 78) < 2)) dens = 0.92;
          pset(x, y, bayer(x, y) < dens ? 2 : 1);
        }
      }
      // Subtle neck shirt triangle
      for (let y = 69; y <= 77; y++) {
        const w = 77 - y;
        for (let x = 65 - w; x <= 65 + w; x++) pset(x, y, 1);
      }
    }, 3, true);

    // 5. Friendly head, rosy cheeks, smiling eyes & tousled woodcut hair
    stampPart(base, (pset) => {
      // Back hair halo
      oval(pset, 65, 42, 26, 25, (x, y, u, v) => {
        const lock = Math.sin((x - 65) * 0.42 + y * 0.16);
        return bayer(x, y) < (lock > 0.35 ? 0.88 : 0.62) ? 2 : 1;
      });
      // Soft rounded face
      oval(pset, 66, 47, 21, 18.5, (x, y, u, v) => {
        // Gentle cheek blush halftone pads
        const cl = Math.hypot((x - 51) / 4.5, (y - 52) / 3.2);
        const cr = Math.hypot((x - 81) / 4.5, (y - 52) / 3.2);
        if (cl < 1 || cr < 1) return ((x + y) & 1) === 0 && ((x - y) & 3) === 0 ? 2 : 1;
        return v > 0.62 && bayer(x, y) < 0.2 ? 2 : 1;
      });
      // Ears
      oval(pset, 44, 49, 4.2, 5.5, () => 1);
      oval(pset, 88, 49, 4.2, 5.5, () => 1);
      // Warm sculpted bangs & crown hair locks with bright curved sheen highlights
      for (let y = 17; y <= 46; y++) {
        for (let x = 40; x <= 90; x++) {
          const u = (x - 65) / 25, v = (y - 34) / 18;
          const d = u * u + v * v;
          if (d > 1.02) continue;
          const fringe = 37 + Math.abs(Math.sin((x - 42) * 0.18)) * 7.5 + (x > 63 && x < 70 ? 2 : 0);
          if (y < fringe || Math.abs(x - 65) > 20) {
            const arcY = 25 + Math.pow((x - 62) / 20, 2) * 4.5;
            const sheen = Math.abs(y - arcY) < 2.2 && x > 47 && x < 77 && ((x - 47) % 7 !== 0);
            const strand = ((x - 40) + Math.floor(y * 0.3)) % 4 === 0;
            pset(x, y, sheen ? 1 : (strand || bayer(x, y) < 0.7 ? 2 : 1));
          }
        }
      }
      // Small arched smiling eyes + happy curved smile
      for (const ex of [57, 75]) {
        for (let dx = -3; dx <= 3; dx++) {
          const ey = 47 + Math.round(dx * dx * 0.22);
          pset(ex + dx, ey, 2);
          pset(ex + dx, ey + 1, 2);
        }
      }
      for (let dx = -4; dx <= 4; dx++) {
        pset(66 + dx, 57 - Math.round(dx * dx * 0.16), 2);
      }
    }, 3, false);

    // 6. Violin body held diagonally lower-right (bout center ~86,102 -> scroll ~126,75)
    stampPart(base, (pset) => {
      // Neck & scroll extending upper-right
      capsule(pset, 95, 92, 123, 76, 4.2, (x, y, t, d) => (d > 0.55 ? 2 : (bayer(x, y) < 0.35 ? 2 : 1)));
      oval(pset, 126, 76, 6.2, 5.5, (x, y, u, v) => (Math.hypot(u, v) > 0.52 ? 2 : 1));
      // Peg studs on scroll
      pset(124, 70, 2);
      pset(128, 71, 2);
      // Figure-8 violin soundboard (angled slightly up-right)
      const cx = 80, cy = 104;
      for (let y = 78; y <= 130; y++) {
        for (let x = 56; x <= 112; x++) {
          const dx = x - cx, dy = y - cy;
          // Rotate -0.62 rad into violin local coords (lu along neck, lv across width)
          const c = Math.cos(0.62), s = Math.sin(0.62);
          const lu = dx * c - dy * s;
          const lv = dx * s + dy * c;
          const lowerBout = Math.hypot((lu + 12) / 14.5, lv / 16.5);
          const upperBout = Math.hypot((lu - 13) / 11.5, lv / 13.0);
          const waist = Math.abs(lu) < 8 && Math.abs(lv) < 9.5 + (lu * lu) * 0.08;
          if (lowerBout <= 1 || upperBout <= 1 || waist) {
            const isRim = (lowerBout > 0.87 && lowerBout <= 1 && lu < 4) || (upperBout > 0.86 && upperBout <= 1 && lu > -4);
            if (isRim && lv > 0) {
              pset(x, y, 2);
            } else {
              // Spruce wood arched top: sunlit wood grain parallel stripes
              const grain = Math.sin(lv * 1.15);
              let dens = 0.16 + Math.max(0, lv / 18) * 0.34 + (grain > 0.7 ? 0.25 : 0);
              if (lv < -8 && Math.abs(lu) < 16) dens = 0.05; // crisp sunlit rim highlight
              // Carved f-holes
              if (Math.abs(Math.abs(lv) - 6.2) < 1.1 && Math.abs(lu + 2) < 5.5) dens = 0.98;
              pset(x, y, bayer(x, y) < dens ? 2 : 1);
            }
          }
        }
      }
      // Subtle center seam highlight & tailpiece wedge
      capsule(pset, 66, 113, 74, 108, 2.2, () => 2);
    }, 3, true);

    // 7. Left hand cradling violin lower waist edge
    stampPart(base, (pset) => {
      oval(pset, 60, 109, 6.5, 5.2, (x, y, u, v) => (v > 0.45 && bayer(x, y) < 0.3 ? 2 : 1));
    }, 2, false);
  }

  bakeArtisan();

  function drawShavingCurl(cx, cy, t) {
    // Crisp ink-outlined curling white wood shaving floating up from thumb plane
    for (let i = 0; i <= 12; i++) {
      const a = i * 0.45 + t * 0.12;
      const r = 2 + i * 0.35;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r - i * 0.35;
      put(buf, px - 1, py, 2);
      put(buf, px + 1, py, 2);
      put(buf, px, py - 1, 2);
      put(buf, px, py + 1, 2);
      put(buf, px, py, 1);
    }
  }

  function drawStar(cx, cy, r) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 2);
      put(buf, cx + i, cy + 1, 2);
      put(buf, cx - 1, cy + i, 2);
      put(buf, cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      put(buf, cx + i, cy, 1);
      put(buf, cx, cy + i, 1);
    }
    put(buf, cx, cy, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    buf.set(base);

    // Right hand gently gliding a tiny brass thumb plane back & forth along arched spruce plate
    const glide = Math.sin((t / 48) * Math.PI * 2);
    const px = 91 + glide * 6.5;
    const py = 96 - glide * 4.2;

    stampPart(buf, (pset) => {
      // Tiny thumb plane body with crisp bright brass soleplate highlight
      for (let dy = -5; dy <= 4; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          if (Math.abs(dx) + Math.max(0, -dy) < 9) {
            pset(px + dx, py + dy, dy > 1 ? 1 : (bayer(Math.round(px + dx), Math.round(py + dy)) < 0.72 ? 2 : 1));
          }
        }
      }
      // Artisan right hand clasping plane from upper-right
      oval(pset, px + 4, py - 5, 6.2, 5.2, (x, y, u, v) => (v > 0.5 && bayer(x, y) < 0.28 ? 2 : 1));
    }, 2, false);

    // Tiny wood shaving curling upward continuously over the 48-frame cycle
    const sLift = t / 48;
    drawShavingCurl(px - 5 - Math.sin(sLift * Math.PI * 2) * 3, py - 5 - sLift * 14, t);

    // Gleaming wood-grain polish sparkle stars
    const sp1 = Math.sin(clamp((t - 8) / 10, 0, 1) * Math.PI);
    if (sp1 > 0.2) drawStar(105, 86, 6.5 * sp1);
    const sp2 = Math.sin(clamp((t - 28) / 10, 0, 1) * Math.PI);
    if (sp2 > 0.2) drawStar(75, 114, 5.5 * sp2);

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return violin_luthier_craft_mono;
}
]);
