window.pixelBatch("7491-mono",[
function(){
const coastal_wave_cut_notch_mono = (() => {
  // 波に深くえぐられた海岸の波食窪み崖　12fps・48コマ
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function oval(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn ? c(x, y) : c);
      }
    }
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y0 = Math.max(3, Math.floor(lo)), y1 = Math.min(N - 4, Math.ceil(hi));
    const fn = typeof c === "function";
    for (let y = y0; y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.round(xs[i])), xb = Math.min(N - 4, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, fn ? c(x, y) : c);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }

  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.5) continue;
            const tx = x + dx, ty = y + dy;
            if (tx >= 0 && ty >= 0 && tx < N && ty < N && temp[ty * N + tx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Sedimentary cliff engraving texture with deep wet shadow inside crescent notch
  function rockTone(x, y) {
    const warp = Math.sin(x * 0.11) * 3.1;
    const band = Math.floor((y + x * 0.14 + warp) / 9.2);
    let d = 0.28 + (band % 3) * 0.13;
    // Deep recessed crescent wave-cut cavity shadow
    const nd = (x - 94) * (x - 94) / 720 + (y - 89) * (y - 89) / 320;
    if (nd < 1.25 && x < 106 && y > 64 && y < 108) {
      d = nd < 0.72 ? 0.88 : 0.66;
      if (((x + y) % 3 === 0) || ((x - y) % 5 + 5) % 5 === 0) return K;
      return bayer(x, y) < d ? K : W;
    }
    // Crisp sunlit sandstone overhang face upper-left
    if (x < 58 && y > 38 && y < 60) d -= 0.16;
    // Subtle tilted sedimentary strata line etching
    const strata = Math.abs((y + x * 0.14 + warp) % 9.2);
    if (strata < 1.1) d += 0.34;
    return bayer(x, y) < d ? K : W;
  }

  function render(f) {
    main.fill(0);
    const ph = f / 48 * Math.PI * 2;
    const surge = 0.5 - 0.5 * Math.cos(ph);
    const breeze = Math.round(Math.sin(ph) * 2.0);

    // 1. Tall stratified sandstone cliff with deep concave crescent notch
    part(() => {
      const cliff = [
        [45, 38], [80, 27], [129, 29], [138, 40], [138, 120],
        [98, 127], [62, 116],
        // deep concave crescent wave-cut notch floor -> back wall -> overhanging roof
        [76, 107], [103, 103], [112, 91], [105, 76], [80, 67],
        [49, 65], [36, 58], [38, 45]
      ];
      poly(cliff, rockTone);

      // Dramatic geological erosion cracks & strata lines
      line(76, 34, 129, 38, K, 1);
      line(54, 47, 125, 49, K, 1);
      line(45, 58, 102, 60, K, 1);
      line(109, 60, 134, 62, K, 1);
      line(114, 78, 135, 80, K, 1);
      line(112, 96, 134, 98, K, 2);
      // Vertical fracture lines
      line(56, 42, 54, 62, K, 1);
      line(94, 40, 96, 65, K, 1);
      line(122, 49, 120, 94, K, 1);
      // Bright sunlit upper overhang rim highlight
      line(40, 49, 54, 49, W, 2);
      line(42, 52, 67, 52, W, 1);
    }, K, 2);

    // 2. Lush grassy cliff-top turf crown with swaying blades & sea daisies
    part(() => {
      poly([
        [36, 42], [49, 29], [78, 22], [109, 22], [134, 29],
        [138, 38], [123, 42], [103, 38], [82, 42], [60, 40], [40, 47]
      ], (x, y) => {
        if (y <= 27) return bayer(x, y) < 0.08 ? K : W;
        if (y <= 32) return bayer(x, y) < 0.22 ? K : W;
        if (y >= 40) return bayer(x, y) < 0.72 ? K : W;
        return ((x % 4 === 0) && bayer(x, y) < 0.56) ? K : (bayer(x, y) < 0.28 ? K : W);
      });
      // Swaying grass blade tufts along ridge
      for (const tx of [45, 61, 81, 100, 118]) {
        const by = tx > 107 ? 29 : (tx < 54 ? 31 : 24);
        line(tx, by + 2, tx + breeze, by - 4, K, 1);
        line(tx + 3, by + 2, tx + 3 + breeze, by - 3, W, 1);
        // Hanging turf shadow notches
        line(tx, 41, tx + 1, 45, K, 2);
      }
      // Two tiny white coastal daisies with dark centers
      for (const [fx, fy] of [[69, 29], [98, 27]]) {
        oval(fx, fy, 3.0, 2.5, W);
        px(fx, fy, K);
      }
    }, K, 2);

    // 3. Stepped cutaway ocean slab entering notch floor
    part(() => {
      const sea = [
        [16, 102], [62, 100], [105, 100], [107, 109], [100, 129], [22, 129], [16, 116]
      ];
      poly(sea, (x, y) => {
        // Horizontal woodcut wave-line engraving deepening downward
        const gap = y >= 122 ? 2 : (y >= 113 ? 3 : 4);
        const wave = Math.sin(x * 0.14 - ph * 2) * 1.4;
        if (Math.abs((y + wave) % gap) < 1.0) return K;
        return bayer(x, y) < (y >= 122 ? 0.52 : (y >= 113 ? 0.34 : 0.14)) ? K : W;
      });
      // Seabed rock cutaway wedge at bottom right
      poly([[94, 116], [109, 109], [136, 114], [138, 120], [100, 129]], (x, y) => {
        return (((x + y) % 3 === 0) || bayer(x, y) < 0.72) ? K : W;
      });
      // Bright rippled sea surface line
      for (let x = 20; x <= 98; x++) {
        const wy = Math.round(100 + Math.sin(x * 0.2 - ph * 2) * 2.3);
        px(x, wy, W); px(x, wy + 1, W);
        px(x, wy + 2, (x % 7 < 3 ? K : W));
      }
    }, K, 2);

    // 4. Lively stark-white curling wave rushing deep into the notch
    const wx = Math.round(30 + surge * 61);
    const waveH = Math.round(9 + Math.sin(surge * Math.PI) * 14);
    part(() => {
      // Sweeping concave wave back sloping cleanly into sea surface
      const crest = [
        [Math.max(17, wx - 28), 103],
        [Math.max(19, wx - 16), 99 - Math.round(waveH * 0.45)],
        [Math.max(21, wx - 5), 94 - waveH],
        [wx + 10, 91 - waveH],
        [wx + 14, 96 - Math.round(waveH * 0.55)],
        [wx + 7, 98 - Math.round(waveH * 0.35)],
        [wx + 11, 104],
        [Math.max(17, wx - 22), 105]
      ];
      poly(crest, (x, y) => {
        if (y <= 97 - waveH || x >= wx + 2) return W;
        const streak = Math.abs((y - 96) + (x - wx) * 0.32) < 1.8;
        if (streak) return W;
        return bayer(x, y) < 0.24 ? K : W;
      });
      // Curling lacy white foam lip along wave crest
      for (let i = -7; i <= 11; i += 3) {
        const fy = 92 - waveH + Math.abs(i - 3) * 0.42;
        oval(wx + i, fy, 3.2, 2.4, W);
      }
      // Curved barrel shadow under curling lip
      line(wx + 3, 98 - Math.round(waveH * 0.45), wx + 8, 97 - Math.round(waveH * 0.35), K, 1);
    }, K, 2);

    // 5. Crisp white-and-ink splash droplets arcing inside notch at peak surge
    if (surge > 0.52) {
      const sp = (surge - 0.52) / 0.48;
      const drops = [
        [96, 78, -7, -7], [100, 76, -2, -11], [89, 80, -11, -4],
        [105, 82, -4, -9], [85, 85, -9, -2]
      ];
      for (const [dx0, dy0, vx, vy] of drops) {
        const pxX = Math.round(dx0 + vx * sp);
        const pxY = Math.round(dy0 + vy * sp + sp * sp * 13);
        if (pxY > 65 && pxY < 100 && pxX > 22 && pxX < 116) {
          part(() => { oval(pxX, pxY, 2.2 - sp * 0.8, 2.2 - sp * 0.8, W); }, K, 1);
        }
      }
    }

    // 6. Receding foam ribbon streaks across water
    const foamX = Math.round(78 - surge * 22);
    for (let k = 0; k < 4; k++) {
      const fx = Math.max(20, foamX - k * 11);
      line(fx, 105 + (k % 2) * 2, fx + 5, 105 + (k % 2) * 2, W, 2);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return coastal_wave_cut_notch_mono;
},
function(){
const bg_cork_oak_harvest_grove_mono = (() => {
  // 樹皮を剥いだコルク樫が並ぶ赤い森の風景　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  // Woodcut landscape card frame [11..144, 11..144] -> 134/156 = 85.9%, 11px clean margin!
  const X0 = 11, Y0 = 11, X1 = 144, Y1 = 144;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < X0 + 2 || x > X1 - 2 || y < Y0 + 2 || y > Y1 - 2 || !c) return;
    buf[y * N + x] = c;
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  // Precompute static sky/hill/meadow landscape base once for fast frame rendering
  const skyHill = new Uint32Array(N * N);
  for (let y = Y0 + 2; y <= 76; y++) {
    const t = (y - (Y0 + 2)) / 63;
    for (let x = X0 + 2; x <= X1 - 2; x++) {
      // Classic copperplate sky: crisp horizontal engraved lines widening near bright horizon
      const gap = t < 0.35 ? 3 : (t < 0.68 ? 4 : 6);
      const isLine = ((y - Y0) % gap === 0) && t < 0.88;
      skyHill[y * N + x] = isLine ? (bayer(x, y) < (0.58 - t * 0.36) ? K : W) : W;
    }
  }
  for (let x = X0 + 2; x <= X1 - 2; x++) {
    const h1 = 67 + Math.sin(x * 0.042) * 7.8 + Math.cos(x * 0.018) * 4.5;
    for (let y = Math.round(h1); y <= Y1 - 2; y++) {
      const hy = 89 + Math.sin(x * 0.036 + 0.5) * 7.0;
      if (y < hy) {
        // Distant sunlit rolling olive hills: delicate slanted line engraving
        const rim = (y <= Math.round(h1) + 1);
        const hatch = ((x - y) % 5 + 5) % 5 === 0;
        skyHill[y * N + x] = rim ? K : (hatch || bayer(x, y) < 0.16 ? K : W);
      } else {
        const t = (y - hy) / 53;
        const pathC = 74 + Math.sin(y * 0.072) * 18;
        const pathW = 4.8 + t * 10.5;
        if (Math.abs(x - pathC) < pathW) {
          // Bright winding sunlit ochre dirt trail bordered by ink edge
          const edge = Math.abs(x - pathC) > pathW - 1.5;
          skyHill[y * N + x] = edge ? K : (bayer(x, y) < 0.07 ? K : W);
        } else {
          // Rolling sunlit meadow contour engraving
          const contour = Math.abs((y + Math.sin(x * 0.07) * 2.5) % 5) < 1.0;
          const base = 0.10 + t * 0.28;
          skyHill[y * N + x] = (contour && t > 0.2) || bayer(x, y) < base ? K : W;
        }
      }
    }
  }

  function drawCanopy(cx, cy, w, h, sway) {
    const puffs = [
      [cx - w * 0.42 + sway, cy + 2, w * 0.42, h * 0.56],
      [cx + w * 0.42 + sway, cy + 4, w * 0.40, h * 0.54],
      [cx + sway, cy - 4, w * 0.58, h * 0.68],
      [cx - w * 0.18 + sway, cy - h * 0.25, w * 0.36, h * 0.45],
      [cx + w * 0.22 + sway, cy - h * 0.22, w * 0.34, h * 0.42]
    ];
    // Soft crisp outer contour ink halo
    for (const [qx, qy, rx, ry] of puffs) oval(qx, qy, rx + 1.5, ry + 1.5, K);
    // Rich woodcut stippled oak foliage puffs
    for (const [qx, qy, rx, ry] of puffs) {
      oval(qx, qy, rx, ry, (x, y, u, v) => {
        const l = -0.38 * u - 0.62 * v;
        if (l > 0.42) return bayer(x, y) < 0.08 ? K : W;
        if (l > 0.10) return bayer(x, y) < 0.30 ? K : W;
        if (l > -0.25) return bayer(x, y) < 0.58 ? K : W;
        return ((x + y) % 2 === 0 || bayer(x, y) < 0.85) ? K : W;
      });
    }
  }

  function drawCorkOak(cx, yBase, trunkW, trunkH, canW, canH, sway, fg) {
    const forkY = yBase - trunkH;
    const stripY = forkY + Math.round(trunkH * 0.27);

    // Dappled oval ground shadow
    oval(cx + 6, yBase + 2, canW * 0.54, fg ? 6 : 3.5, (x, y) => {
      return (y % 2 === 0 || bayer(x, y) < 0.55) ? K : W;
    });

    // Trunk (rough dark cork bark above cut line, crisp lighter stripped bark below!)
    for (let y = forkY - 4; y <= yBase; y++) {
      const t = (y - forkY) / Math.max(1, trunkH);
      const flare = t > 0.78 ? (t - 0.78) * (fg ? 20 : 10) : 0;
      const hw = trunkW * 0.5 + flare;
      const xl = Math.round(cx - hw), xr = Math.round(cx + hw);
      px(xl - 1, y, K); px(xr + 1, y, K);
      for (let x = xl; x <= xr; x++) {
        const u = (x - cx) / Math.max(0.5, hw);
        if (y === stripY || y === stripY + 1) {
          // Crisp harvest ring line dividing cork bark from stripped trunk
          px(x, y, K);
        } else if (y < stripY) {
          // Rugged dark unstripped cork bark (dense vertical/cross engraving)
          const bark = (x % 3 === 0 || y % 4 === 0);
          px(x, y, (u < -0.2 && !bark) ? W : (bayer(x, y) < (0.68 + u * 0.2) ? K : W));
        } else {
          // Harvested smooth stripped inner trunk (distinctly bright vertical woodgrain shading!)
          let d = 0.22 + (u + 0.5) * 0.34;
          if (fg && (x === Math.round(cx + hw * 0.25))) d += 0.22;
          if (u < -0.35) d = 0.04;
          px(x, y, bayer(x, y) < d ? K : W);
        }
      }
    }
    // Spreading upper branches
    for (const dir of [-1, 1]) {
      const bl = fg ? 16 : 9;
      line(cx, forkY, cx + dir * bl, forkY - bl * 0.55, K);
      line(cx, forkY + 1, cx + dir * bl, forkY - bl * 0.55 + 1, K);
      line(cx, forkY + 2, cx + dir * bl, forkY - bl * 0.55 + 2, dir < 0 ? W : K);
    }
    drawCanopy(cx, forkY - Math.round(canH * 0.62), canW, canH, sway);
  }

  function render(f) {
    buf.set(skyHill);
    const ph = f / 48 * Math.PI * 2;
    const swayA = Math.round(Math.sin(ph) * 1.9);
    const swayB = Math.round(Math.sin(ph + 1.4) * 1.9);
    const cloudShift = f / 48 * 124;

    // 1. Drifting bright white clouds outlined crisply against engraved sky
    for (const [bx, by, rw] of [[30, 31, 18], [102, 24, 22]]) {
      const cx = X0 + 5 + ((bx + cloudShift) % 120);
      oval(cx, by, rw + 1, 8, K);
      oval(cx - rw * 0.35, by - 3, rw * 0.48 + 1, 6, K);
      oval(cx + rw * 0.3, by - 2, rw * 0.42 + 1, 5.5, K);
      oval(cx, by, rw, 7, (x, y, u, v) => (v > 0.35 ? (bayer(x, y) < 0.25 ? K : W) : W));
      oval(cx - rw * 0.35, by - 3, rw * 0.48, 5, W);
      oval(cx + rw * 0.3, by - 2, rw * 0.42, 4.5, W);
    }

    // 2. Swaying bright dappled sunlight pools on the meadow slope
    for (let y = 96; y <= Y1 - 4; y += 2) {
      for (let x = X0 + 4; x <= X1 - 4; x += 2) {
        const dap = Math.sin(x * 0.11 + y * 0.13 + ph) * Math.cos(x * 0.06 - ph);
        if (dap > 0.62) {
          px(x, y, W);
          px(x + 1, y, W);
        }
      }
    }

    // 3. Distant background cork oaks
    drawCorkOak(49, 91, 4.8, 18, 20, 15, swayB, false);
    drawCorkOak(98, 93, 5.2, 20, 22, 15, swayA, false);
    drawCorkOak(130, 95, 4.4, 16, 17, 13, swayB, false);

    // 4. Foreground hero cork oaks showcasing harvested trunks!
    drawCorkOak(32, 123, 11.5, 48, 42, 28, swayA, true);
    drawCorkOak(82, 112, 8.2, 33, 31, 22, swayB, true);
    drawCorkOak(120, 131, 12.0, 52, 44, 30, swayA, true);

    // 5. Wildflower flecks & waving grass tufts in foreground
    const wf = swayA > 0 ? 1 : 0;
    for (const [fx, fy] of [[24 + wf, 133], [48, 128], [62 + wf, 137], [96, 124], [105 + wf, 137], [134, 137]]) {
      px(fx - 1, fy, K); px(fx + 1, fy, K); px(fx, fy - 1, K); px(fx, fy + 1, K);
      px(fx, fy, W);
    }

    // 6. Soft diagonal white sunbeams drifting across grove
    for (let k = 0; k < 3; k++) {
      const bx = 38 + k * 38 + Math.sin(ph + k) * 6;
      for (let s = 0; s < 86; s += 2) {
        const sx = Math.round(bx + s * 0.42);
        const sy = Math.round(Y0 + 5 + s * 1.15);
        if ((sx + sy + Math.floor(f / 3)) % 8 < 2) {
          px(sx, sy, W);
          px(sx + 1, sy, W);
        }
      }
    }

    // 7. Tiny fluttering falling leaf (white leaf with black ink rim)
    const lt = (f % 48) / 48;
    const lx = Math.round(62 + lt * 40 + Math.sin(lt * Math.PI * 4) * 6);
    const ly = Math.round(52 + lt * 68);
    oval(lx, ly, 3.0, 1.8, K);
    oval(lx, ly, 1.8, 0.9, W);

    // 8. Crisp rounded double-rule woodcut print border [X0..X1, Y0..Y1]
    for (let x = X0; x <= X1; x++) {
      buf[Y0 * N + x] = K; buf[(Y0 + 1) * N + x] = K;
      buf[Y1 * N + x] = K; buf[(Y1 - 1) * N + x] = K;
    }
    for (let y = Y0; y <= Y1; y++) {
      buf[y * N + X0] = K; buf[y * N + (X0 + 1)] = K;
      buf[y * N + X1] = K; buf[y * N + (X1 - 1)] = K;
    }
    // Delicate chamfered card corners
    for (const [cx, cy] of [[X0, Y0], [X1, Y0], [X0, Y1], [X1, Y1]]) buf[cy * N + cx] = 0;

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return bg_cork_oak_harvest_grove_mono;
},
function(){
const tin_space_rocket_toy_mono = (() => {
  // 尾翼と窓が可愛いレトロなブリキ宇宙船　12fps・48コマ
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function oval(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn ? c(x, y, u, v) : c);
      }
    }
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y0 = Math.max(3, Math.floor(lo)), y1 = Math.min(N - 4, Math.ceil(hi));
    const fn = typeof c === "function";
    for (let y = y0; y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.round(xs[i])), xb = Math.min(N - 4, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, fn ? c(x, y) : c);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }

  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.5) continue;
            const tx = x + dx, ty = y + dy;
            if (tx >= 0 && ty >= 0 && tx < N && ty < N && temp[ty * N + tx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function halfWidth(y) {
    if (y < 32 || y > 108) return 0;
    const t = (y - 32) / 76;
    if (t < 0.25) return Math.pow(t / 0.25, 0.72) * 19.5;
    if (t < 0.65) return 19.5 + Math.sin((t - 0.25) / 0.4 * Math.PI) * 5.0;
    return 19.5 - (t - 0.65) / 0.35 * 6.8;
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= k + 1) px(cx + dx, cy + dy, W);
        }
      }
    }, K, 1);
  }

  function render(f) {
    main.fill(0);
    const ph = f / 48 * Math.PI * 2;
    const oy = Math.round(Math.sin(ph * 2) * 4.5);
    const cx = 78;

    // 1. Crackling flickering retro exhaust flame & sparks
    part(() => {
      const fLen = 17 + Math.round(Math.sin(f * 1.1) * 5.0);
      poly([
        [cx - 11, 110 + oy],
        [cx + 11, 110 + oy],
        [cx + 7, 123 + oy + Math.round(fLen * 0.4)],
        [cx, 115 + oy + fLen],
        [cx - 7, 123 + oy + Math.round(fLen * 0.4)]
      ], (x, y) => {
        const d = Math.abs(x - cx);
        if (y < 118 + oy && d < 6) return W;
        if (y > 122 + oy + fLen * 0.38) return bayer(x, y) < 0.72 ? K : W;
        return (d < 4 || ((y % 3 === 0) && d < 7)) ? W : (bayer(x, y) < 0.45 ? K : W);
      });
      const sparks = [
        [-13, 126, 0], [13, 124, 2], [-5, 134, 4], [9, 132, 6], [0, 136, 1]
      ];
      for (const [sx, sy, st] of sparks) {
        if (((f + st) % 6) < 3) {
          const py = sy + oy - ((f + st) % 3) * 2;
          if (py <= 141) oval(cx + sx, py, 2.0, 2.0, W);
        }
      }
    }, K, 2);

    // 2. Sweeping left & right retro tail fins (dark engraved hatching to distinguish red fins!)
    part(() => {
      // Left fin
      poly([
        [cx - 16, 81 + oy], [cx - 38, 101 + oy], [cx - 38, 121 + oy],
        [cx - 25, 112 + oy], [cx - 14, 103 + oy]
      ], (x, y) => {
        if (x < cx - 34 && y < 114 + oy) return W;
        const hatch = (((x - y) % 4 + 4) % 4 === 0) ? 0.28 : 0;
        const topLit = y < 94 + oy ? -0.18 : 0.14;
        return bayer(x, y) < (0.44 + hatch + topLit) ? K : W;
      });
      line(cx - 35, 102 + oy, cx - 18, 86 + oy, W, 2);

      // Right fin (darker cross-hatched shade side)
      poly([
        [cx + 16, 81 + oy], [cx + 38, 101 + oy], [cx + 38, 121 + oy],
        [cx + 25, 112 + oy], [cx + 14, 103 + oy]
      ], (x, y) => {
        const hatch = (((x + y) % 4) === 0 || ((x - y) % 6 + 6) % 6 === 0) ? 0.30 : 0;
        return bayer(x, y) < (0.58 + hatch) ? K : W;
      });
    }, K, 2);

    // 3. Exhaust nozzle bell under fuselage
    part(() => {
      poly([
        [cx - 11, 106 + oy], [cx + 11, 106 + oy],
        [cx + 13, 113 + oy], [cx - 13, 113 + oy]
      ], (x, y) => {
        const u = (x - cx) / 13;
        return u < -0.35 ? W : (bayer(x, y) < (0.55 + u * 0.35) ? K : W);
      });
    }, K, 2);

    // 4. Streamlined silver & red tin-plate rocket body
    part(() => {
      // Antenna needle spire & spherical finial ball
      line(cx, 23 + oy, cx, 33 + oy, W, 2);
      oval(cx, 21 + oy, 3.8, 3.8, (x, y, u, v) => (u + v < -0.3 ? W : (bayer(x, y) < 0.65 ? K : W)));

      for (let y = 32; y <= 108; y++) {
        const hw = halfWidth(y);
        const isDarkBand = (y <= 48) || (y >= 85 && y <= 90);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / Math.max(1, hw);
          let dens;
          if (isDarkBand) {
            // Darker engraved nosecone & waist stripe (vivid contrast vs shiny tin body!)
            dens = 0.56 + u * 0.38;
            if (Math.abs(u + 0.36) < 0.14) dens = 0.0;
            else if (((x + y) % 5 === 0) && u > -0.1) dens += 0.22;
          } else {
            // Bright polished cylindrical chrome tin
            dens = 0.16 + Math.max(0, u + 0.25) * 0.58;
            if (u > -0.52 && u < -0.22) dens = 0.0;
            if (y === 49 || y === 84 || y === 91) dens = 0.85;
          }
          px(x, y + oy, bayer(x, y) < dens ? K : W);
        }
      }
      // Subtle tin-plate panel seam & crisp corner rivets
      for (let y = 55; y <= 102; y += 13) {
        oval(cx - 14, y + oy, 1.5, 1.5, K);
        px(cx - 14, y - 1 + oy, W);
        oval(cx + 14, y + oy, 1.5, 1.5, K);
      }
    }, K, 2);

    // 5. Center front sculpted fin facing viewer
    part(() => {
      poly([
        [cx - 4.5, 88 + oy], [cx + 4.5, 88 + oy],
        [cx + 4.5, 121 + oy], [cx, 126 + oy], [cx - 4.5, 121 + oy]
      ], (x, y) => {
        if (x < cx) return W;
        return ((y % 3 === 0) || bayer(x, y) < 0.65) ? K : W;
      });
      line(cx - 2, 91 + oy, cx - 2, 119 + oy, W, 1);
    }, K, 2);

    // 6. Big round chrome-bezeled porthole
    part(() => {
      const py = 68 + oy;
      // Outer shiny tin bezel ring
      oval(cx, py, 12.2, 12.2, (x, y, u, v) => {
        return (u + v < -0.25) ? W : (bayer(x, y) < (0.35 + (u + v) * 0.35) ? K : W);
      });
      // Deep starry dark glass interior
      oval(cx, py, 8.6, 8.6, (x, y, u, v) => {
        const d = u * u + v * v;
        if (u + v < -0.45 && d < 0.72) return W;
        return ((x + y) % 4 === 0 || bayer(x, y) < 0.86) ? K : W;
      });
      // Glossy diagonal glass reflection streak & tiny stars inside
      line(cx - 4, py - 4, cx - 1, py - 5, W, 2);
      px(cx + 3, py + 2, W);
      // Four bezel screws
      for (const [sx, sy] of [[0, -10], [0, 10], [-10, 0], [10, 0]]) {
        px(cx + sx, py + sy, K);
      }
    }, K, 2);

    // 7. Sliding glint & nose twinkle star
    const shY = 53 + ((f % 24) * 1.4);
    if (shY < 82) {
      px(cx - 7, shY + oy, W);
      px(cx - 6, shY + oy, W);
    }
    if (f >= 10 && f <= 16) {
      const r = [0, 3, 5, 6, 4, 2, 0][f - 10];
      star(cx + 22, 32 + oy, r);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return tin_space_rocket_toy_mono;
},
function(){
const disc_golf_chain_basket_mono = (() => {
  // 鎖が鳴って円盤を受けるディスクゴルフ籠　12fps・48コマ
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, fn ? c(x + i, y + j) : c);
    }
  }

  function oval(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn ? c(x, y, u, v) : c);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }

  function ellRing(cx, cy, rx, ry, a0, a1, c, w = 2) {
    const steps = Math.max(32, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 2));
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }

  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.5) continue;
            const tx = x + dx, ty = y + dy;
            if (tx >= 0 && ty >= 0 && tx < N && ty < N && temp[ty * N + tx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawDisc(dx, dy, rx, ry, tilt) {
    part(() => {
      const ca = Math.cos(tilt), sa = Math.sin(tilt);
      for (let y = Math.floor(dy - ry - 6); y <= Math.ceil(dy + ry + 6); y++) {
        for (let x = Math.floor(dx - rx - 6); x <= Math.ceil(dx + rx + 6); x++) {
          const lx = (x - dx) * ca + (y - dy) * sa;
          const ly = (y - dy) * ca - (x - dx) * sa;
          const u = lx / rx, v = ly / ry;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          // Crisp dark-toned flying disc with sharp bright specular rim
          if (v < -0.52 && u > -0.55 && u < 0.25) px(x, y, W);
          else if (v < -0.25 && d2 < 0.72) px(x, y, bayer(x, y) < 0.28 ? K : W);
          else px(x, y, bayer(x, y) < (0.62 + v * 0.28) ? K : W);
        }
      }
    }, K, 2);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= k + 1) px(cx + dx, cy + dy, W);
        }
      }
    }, K, 1);
  }

  function render(f) {
    main.fill(0);
    const cx = 84;
    let swing = 0;
    if (f >= 11 && f < 38) {
      const t = (f - 11) / 27;
      swing = Math.sin(t * Math.PI * 5.2) * Math.exp(-t * 3.1) * 13.0;
    }

    // 1. Center steel pole & sturdy oval disc stand
    part(() => {
      oval(cx, 134, 28, 7.5, (x, y, u, v) => {
        if (v < -0.35) return bayer(x, y) < 0.14 ? K : W;
        return bayer(x, y) < (0.48 + v * 0.32) ? K : W;
      });
      line(cx - 18, 132, cx - 5, 124, W, 2);
      line(cx + 18, 132, cx + 5, 124, K, 2);
      // Tall center steel pole
      rect(cx - 4, 39, 9, 96, (x, y) => {
        if (x <= cx - 2) return W;
        if (x >= cx + 3) return K;
        return bayer(x, y) < 0.42 ? K : W;
      });
      // Sliding chain collar above basket
      rect(cx - 9, 67, 18, 7, (x, y) => (y <= 69 ? W : (y >= 72 ? K : (bayer(x, y) < 0.36 ? K : W))));
    }, K, 2);

    // 2. Back half of wire catching basket
    part(() => {
      ellRing(cx, 80, 36, 9.5, Math.PI, Math.PI * 2, W, 3);
      ellRing(cx, 101, 27, 7.2, Math.PI, Math.PI * 2, K, 2);
      for (const a of [-2.6, -2.0, -1.57, -1.1, -0.55]) {
        line(cx + Math.cos(a) * 36, 80 + Math.sin(a) * 9.5, cx + Math.cos(a) * 27, 101 + Math.sin(a) * 7.2, W, 2);
      }
    }, K, 1);

    // 3. Back hanging chain strands
    part(() => {
      for (const ox of [-23, -11, 0, 11, 23]) {
        for (let s = 0; s <= 16; s++) {
          const u = s / 16;
          const x = cx + ox * (1 - u * 0.62) + swing * 0.55 * Math.sin(u * Math.PI);
          const y = 37 + u * 31;
          oval(x, y, 1.3, 1.6, (s & 1) ? K : W);
        }
      }
    }, K, 1);

    // 4. Disc trajectory state
    let disc = null;
    if (f < 11) {
      const t = ease(f / 11);
      disc = { x: 28 + t * 47, y: 39 + t * 11, rx: 14.2, ry: 5.3, tilt: -0.22 + t * 0.12 };
    } else if (f < 21) {
      const t = ease((f - 11) / 10);
      disc = { x: 75 + Math.sin(t * Math.PI) * 7, y: 50 + t * 41, rx: 13.8, ry: 5.0, tilt: 0.35 * (1 - t) - 0.1 };
    } else if (f < 41) {
      const settle = Math.sin((f - 21) / 5 * Math.PI) * (f < 26 ? 2.0 : 0);
      disc = { x: 81, y: 91 - settle, rx: 14.0, ry: 5.0, tilt: -0.08 };
    } else {
      const u = (f - 41) / 7;
      if (u < 0.6) {
        const s = 1 - u / 0.6;
        disc = { x: 81, y: 89, rx: Math.max(3.5, 14.0 * s), ry: Math.max(2.0, 5.0 * s), tilt: -0.08 };
      }
    }

    if (disc && f >= 14) {
      drawDisc(disc.x, disc.y, disc.rx, disc.ry, disc.tilt);
    }

    // 5. Front dense hanging chain curtain (crisp linked steel chains!)
    part(() => {
      const strands = [-28, -19, -10, 0, 10, 19, 28];
      for (let i = 0; i < strands.length; i++) {
        const ox = strands[i];
        const phaseLag = (i - 3) * 0.2;
        const localSwing = swing * Math.cos(phaseLag * 0.5) * (ox < 0 ? 1.15 : 0.85);
        for (let s = 0; s <= 17; s++) {
          const u = s / 17;
          const x = cx + ox * (1 - u * 0.72) + localSwing * Math.sin(u * Math.PI * 0.88);
          const y = 39 + u * 33;
          if (s % 2 === 0) oval(x, y, 1.8, 2.0, W);
          else {
            rect(Math.round(x) - 1, Math.round(y) - 1, 3, 2, K);
            px(Math.round(x), Math.round(y), W);
          }
        }
      }
    }, K, 1);

    // 6. Bright sunny cylindrical top deflector band (airy halftone + crisp rivets)
    part(() => {
      oval(cx, 25, 34, 7.2, (x, y, u) => {
        return u < -0.25 ? W : (bayer(x, y) < (0.06 + Math.max(0, u) * 0.16) ? K : W);
      });
      for (let y = 25; y <= 39; y++) {
        for (let dx = -34; dx <= 34; dx++) {
          const u = dx / 34;
          let d = 0.12 + Math.max(0, u + 0.18) * 0.44;
          if (u > -0.58 && u < -0.20) d = 0.0;
          if (y === 38 || y === 39) d = 0.86;
          px(cx + dx, y, bayer(cx + dx, y) < d ? K : W);
        }
      }
      // Top cap finial screw & band rivets
      rect(cx - 2, 20, 4, 4, W);
      px(cx + 1, 22, K);
      for (const rx of [-25, -12, 12, 25]) {
        px(cx + rx, 32, K); px(cx + rx + 1, 32, K);
        px(cx + rx, 33, K);
      }
    }, K, 2);

    // 7. Front wire catching basket spokes & horizontal rings
    part(() => {
      ellRing(cx, 101, 27, 7.5, 0, Math.PI, W, 3);
      for (const a of [0.25, 0.72, 1.18, 1.57, 1.98, 2.44, 2.9]) {
        const x0 = cx + Math.cos(a) * 36, y0 = 80 + Math.sin(a) * 9.5;
        const x1 = cx + Math.cos(a) * 27, y1 = 101 + Math.sin(a) * 7.2;
        line(x0, y0, x1, y1, a < 1.57 ? K : W, 2);
      }
      ellRing(cx, 90.5, 32, 8.6, 0, Math.PI, W, 2);
      ellRing(cx, 80, 36, 9.8, 0, Math.PI, W, 3);
      ellRing(cx, 82.5, 36, 9.8, 0.2, Math.PI - 0.2, K, 1);
    }, K, 1);

    // 8. Incoming flying disc before hitting chains (with crisp speed lines!)
    if (disc && f < 14) {
      if (f < 11) {
        const sx = Math.round(disc.x - 18), sy = Math.round(disc.y - 2);
        part(() => {
          line(Math.max(10, sx - 10), sy - 2, sx, sy, W, 2);
          line(Math.max(10, sx - 6), sy + 5, sx + 2, sy + 5, W, 2);
        }, K, 1);
      }
      drawDisc(disc.x, disc.y, disc.rx, disc.ry, disc.tilt);
    }

    // 9. Metallic chain-jangle sound ticks & exit sparkle
    if (f >= 11 && f <= 18) {
      const sp = f - 11;
      if (sp < 5) {
        star(cx + 38, 48, sp < 3 ? 5 : 3);
        star(cx - 40, 52, sp < 2 ? 4 : 2);
      }
      if (sp >= 2 && sp < 7) {
        line(cx + 42, 57, cx + 46, 55, K, 2);
        line(cx + 41, 61, cx + 45, 62, K, 2);
      }
    }
    if (f >= 43 && f <= 47) {
      const r = [3, 6, 6, 3, 0][f - 43];
      star(81, 89, r);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return disc_golf_chain_basket_mono;
},
function(){
const scottish_tam_oshanter_mono = (() => {
  // 格子柄と赤い房のスコットランドベレー　12fps・48コマ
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    if (edge && thick === 2) {
      for (let y = y0; y <= y1; y++) {
        const row = y * N;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N] ||
              temp[i - 2] || temp[i + 2] || temp[i - N * 2] || temp[i + N * 2] ||
              temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1]) {
            main[i] = edge;
          }
        }
      }
    } else if (edge && thick === 1) {
      for (let y = y0; y <= y1; y++) {
        const row = y * N;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
        }
      }
    } else {
      for (let y = y0; y <= y1; y++) {
        const row = y * N;
        for (let x = x0; x <= x1; x++) {
          if (temp[row + x]) main[row + x] = temp[row + x];
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Authentic woven 1-bit Scottish tartan twill plaid!
  function tartanBit(u, v, light, x, y) {
    const twill = ((x + y) & 1) === 0 ? 0.08 : -0.06;
    const L = Math.max(0, Math.min(1, light + twill));
    const p = 14;
    const su = (((u * p) % p) + p) % p;
    const sv = (((v * p) % p) + p) % p;

    const rU = (su >= 2.1 && su < 5.6);
    const rV = (sv >= 2.1 && sv < 5.6);
    const nU = (su >= 9.0 && su < 12.2);
    const nV = (sv >= 9.0 && sv < 12.2);
    const overU = (su >= 10.3 && su < 11.1);
    const overV = (sv >= 10.3 && sv < 11.1);

    // Crisp bright white overcheck threads weave unmistakably across the dark wool!
    if (overU || overV) return W;
    // Intersecting navy cross-bars: richest dark wool
    if (nU && nV) return bayer(x, y) < (0.94 - L * 0.16) ? K : W;
    // Red-on-red square: bright mid-light hatched wool accent
    if (rU && rV) return ((x - y) % 4 + 4) % 4 === 0 ? K : (bayer(x, y) < (0.28 - L * 0.18) ? K : W);
    // Single red stripe band
    if (rU || rV) {
      if (nU || nV) return bayer(x, y) < (0.78 - L * 0.24) ? K : W;
      return ((x + y) % 3 === 0) ? K : (bayer(x, y) < (0.36 - L * 0.22) ? K : W);
    }
    // Single dark cross-bar
    if (nU || nV) return bayer(x, y) < (0.76 - L * 0.26) ? K : W;
    // Forest green wool base (balanced mid-dark Bayer weave!)
    return bayer(x, y) < (0.56 - L * 0.40) ? K : W;
  }

  // Precompute static ribbed headband and tartan crown buffer once for ultra-fast animation
  const bandBuf = new Uint32Array(N * N);
  const crownBuf = new Uint32Array(N * N);
  {
    cur = bandBuf; bx0 = by0 = N; bx1 = by1 = 0;
    for (let y = 101; y <= 128; y++) {
      const t = (y - 101) / 27;
      const hw = 43.0 + Math.sin(t * Math.PI) * 2.5 - t * 2.0;
      const curve = Math.pow(Math.max(0, 1 - t), 0.7) * 3.2;
      for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
        const u = (x - 78) / hw;
        const arch = Math.round((1 - u * u) * 5.8);
        const rib = ((x - 78) & 3) < 2;
        let d = rib ? 0.34 : 0.76;
        if (u < -0.35 && rib) d = 0.14;
        if (u > 0.55 || y >= 125) d += 0.28;
        px(x, y + arch - Math.round(curve * 0.4), bayer(x, y) < d ? K : W);
      }
    }
    for (let x = 35; x <= 121; x++) {
      const u = (x - 78) / 43.0;
      const py = 101 + Math.round((1 - u * u) * 5.8);
      px(x, py, (x % 6 < 3) ? W : K);
      px(x, py + 1, K);
    }

    cur = crownBuf;
    const cx = 78, cy = 77, rx = 59.0, ry = 35.0;
    for (let y = 37; y <= 116; y++) {
      for (let x = 15; x <= 141; x++) {
        const lx = (x - cx) * 0.99 + (y - cy) * 0.14;
        const ly = (y - cy) * 0.99 - (x - cx) * 0.14;
        const ryEff = ly > 0 ? ry * 0.88 : ry * 1.06;
        const lobe = Math.cos(Math.atan2(ly, lx) * 6) * 0.036;
        const d2 = (lx / rx) * (lx / rx) + (ly / ryEff) * (ly / ryEff);
        if (d2 > 1 + lobe) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const light = 0.22 + 0.78 * Math.max(0, -0.45 * (lx / rx) - 0.55 * (ly / ryEff) + 0.65 * z);
        const u = Math.asin(Math.max(-1, Math.min(1, lx / (rx * 1.02)))) * 1.25 + 0.5;
        const v = Math.asin(Math.max(-1, Math.min(1, ly / (ryEff * 1.02)))) * 1.15 + 0.3;
        let col = tartanBit(u, v, light, x, y);
        if (ly > 22.5) col = bayer(x, y) < 0.88 ? K : W;
        px(x, y, col);
      }
    }
    px(48, 97, K); px(49, 98, K);
    px(103, 92, K); px(104, 93, K);
    cur = main;
  }

  function blitWithOutline(src, ox, thick = 2) {
    for (let y = 34; y <= 134; y++) {
      const row = y * N;
      for (let x = 12; x <= 144; x++) {
        const sx = x - ox;
        if (sx < 3 || sx > N - 4) continue;
        const v = src[row + sx];
        if (v) { main[row + x] = v; continue; }
        if (thick === 2 && (src[row + sx - 1] || src[row + sx + 1] || src[row - N + sx] || src[row + N + sx] ||
            src[row + sx - 2] || src[row + sx + 2] || src[row - N * 2 + sx] || src[row + N * 2 + sx] ||
            src[row - N + sx - 1] || src[row - N + sx + 1] || src[row + N + sx - 1] || src[row + N + sx + 1])) {
          main[row + x] = K;
        }
      }
    }
  }

  function render(f) {
    main.fill(0);
    const ph = f / 48 * Math.PI * 2;
    const sway = Math.sin(ph * 2) * 9.0;
    const bounce = Math.abs(Math.sin(ph * 2)) * 3.4;
    const hatShift = Math.round(sway * 0.22);

    // 1. Snug ribbed wool headband underneath beret crown
    blitWithOutline(bandBuf, 0, 2);

    // 2. Plump rounded Scottish tam o' shanter tartan crown (jaunty tilt!)
    blitWithOutline(crownBuf, Math.round(hatShift * 0.5), 2);

    // 3. Fluffy bouncing red yarn pom-pom ("toorie") on crown peak!
    const pxC = 78 + sway;
    const pyC = 37 - bounce;
    const sqX = 1 + Math.abs(Math.sin(ph * 2)) * 0.1;
    const sqY = 1 - Math.abs(Math.sin(ph * 2)) * 0.08;
    // Tiny woven yarn stalk anchoring pom-pom to center
    part(() => {
      for (let i = 0; i <= 9; i++) {
        const sx = 78 + sway * (i / 14);
        const sy = 48 - i * 0.9;
        px(sx - 1, sy, K); px(sx, sy, W); px(sx + 1, sy, K);
      }
    }, K, 1);

    part(() => {
      const baseR = 13.0;
      for (let dy = -16; dy <= 16; dy++) {
        for (let dx = -16; dx <= 16; dx++) {
          const ang = Math.atan2(dy, dx);
          const tuft = Math.cos(ang * 7 + sway * 0.25) * 1.7 + Math.cos(ang * 13) * 0.7;
          const dist = Math.hypot(dx / sqX, dy / sqY);
          if (dist > baseR + tuft) continue;
          const l = 0.35 - 0.35 * (dx / baseR) - 0.48 * (dy / baseR) + (dist < 4.5 ? 0.34 : 0);
          // Fluffy yarn stipple with crisp white top-left tuft highlights
          let d = 0.68 - l * 0.78;
          if (l > 0.74) d = 0.0;
          else if (Math.abs(dist - (baseR - 2)) < 1.2 && (Math.cos(ang * 7) > 0.4)) d += 0.2;
          px(pxC + dx, pyC + dy, bayer(Math.round(pxC + dx), Math.round(pyC + dy)) < d ? K : W);
        }
      }
      // Crisp bright highlight tuft cluster dots
      for (const [hx, hy] of [[-5, -5], [-4, -6], [-3, -7], [-6, -4]]) {
        px(pxC + hx, pyC + hy, W);
      }
    }, K, 2);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return scottish_tam_oshanter_mono;
},
function(){
const soba_tea_buckwheat_mono = (() => {
  // 香ばしい粒が沈む黄金色のそば茶湯呑み　12fps・48コマ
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function oval(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn ? c(x, y) : c);
      }
    }
  }

  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.5) continue;
            const tx = x + dx, ty = y + dy;
            if (tx >= 0 && ty >= 0 && tx < N && ty < N && temp[ty * N + tx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    main.fill(0);
    const cx = 78;
    const ph = f / 48 * Math.PI * 2;

    // 1. Hand-thrown rustic ash-glazed yunomi stoneware teacup
    part(() => {
      // Recessed unglazed dark clay foot ring (kodai)
      for (let y = 123; y <= 136; y++) {
        const hw = 24.5 - (y - 123) * 0.35;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          let d = 0.62 + u * 0.25;
          if (y >= 134) d = 0.90;
          if (((x + y) % 3 === 0)) d += 0.14;
          px(x, y, bayer(x, y) < d ? K : W);
        }
      }
      // Organic slightly tapered yunomi body with subtle throwing ribs
      for (let y = 60; y <= 125; y++) {
        const t = (y - 60) / 65;
        const rib = Math.sin(y * 0.42) * 1.1;
        const hw = 39.5 + Math.sin(t * Math.PI * 0.85) * 2.0 - Math.pow(t, 1.9) * 12.2 + rib;
        const arch = Math.round(Math.sin(t * 1.1) * 4.2);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          const drip = 112 + Math.sin(x * 0.28) * 5.2 + (x % 11 === 0 ? 3.5 : 0);
          if (y > drip) {
            // Raw unglazed stoneware clay band near foot (richer cross-hatch!)
            const ch = (((x + y) % 3 === 0) || ((x - y) % 5 + 5) % 5 === 0) ? 0.22 : 0;
            const d = 0.56 + u * 0.28 + ch;
            px(x, y + arch, bayer(x, y) < d ? K : W);
            continue;
          }
          // Olive-ash ceramic glaze (smooth throwing ribs + specular strip + iron specks)
          let d = 0.26 + (u + 0.2) * 0.42;
          if (u > -0.58 && u < -0.34 && y < 103 && (y % 9 > 1)) d = 0.0;
          else if (u < -0.58) d = 0.10;
          // Delicate dripping glaze streaks
          if (y > 75 && y < 108 && (x % 16 === 0) && u > -0.35 && u < 0.35) d = Math.max(0, d - 0.26);
          // Wheel-throw horizontal subtle groove lines
          if (y % 12 === 0) d += 0.14;
          else if (y % 12 === 6) d -= 0.08;
          // Mineral iron speckles
          if (hash(x >> 1, y >> 1) > 0.94) d = 0.95;
          px(x, y + arch, bayer(x, y) < d ? K : W);
        }
      }
      // Flared rounded stoneware rim lip (elevated 3/4 view)
      const rimY = 60, rx = 41.0, ry = 18.0;
      for (let dy = -ry - 2; dy <= ry + 2; dy++) {
        for (let dx = -rx - 2; dx <= rx + 2; dx++) {
          const d = (dx / rx) * (dx / rx) + (dy / ry) * (dy / ry);
          if (d <= 1.05 && d >= 0.72) {
            let dens = 0.20 + (dx / rx) * 0.28;
            if (dy < -5 && dx < 10) dens = 0.0;
            else if (dy > 7) dens = 0.08;
            px(cx + dx, rimY + dy, bayer(cx + dx, rimY + dy) < dens ? K : W);
          }
        }
      }
    }, K, 2);

    // 2. Luminous clear golden soba tea surface with concentric ripples
    const rimY = 61.5;
    const rxT = 34.5, ryT = 14.5;
    for (let dy = -ryT; dy <= ryT; dy++) {
      for (let dx = -rxT; dx <= rxT; dx++) {
        const u = dx / rxT, v = dy / ryT;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        // Back inner ceramic wall peeking behind meniscus
        if (v < -0.58) {
          px(cx + dx, rimY + dy, bayer(cx + dx, rimY + dy) < (u < -0.2 ? 0.28 : 0.62) ? K : W);
          continue;
        }
        // Bright translucent liquid tone so dark sunken buckwheat seeds pop clearly!
        let dens = 0.14;
        if (d2 < 0.28 && v > 0) dens = 0.28;
        else if (d2 > 0.68 && v < 0) dens = 0.42;
        else if (v > 0.46) dens = 0.06;
        // Subtle animated concentric shimmer ripple lines
        const dist = Math.hypot(dx * 0.7, dy * 1.45);
        const ripple = Math.sin(dist * 0.42 - ph * 2);
        if (ripple > 0.84 && d2 > 0.08 && d2 < 0.84) dens = 0.0;
        px(cx + dx, rimY + dy, bayer(cx + dx, rimY + dy) < dens ? K : W);
      }
    }
    // Crisp curved meniscus highlight ribbon
    for (let a = 1.65; a <= 3.1; a += 0.06) {
      px(cx + Math.cos(a) * 31, rimY + Math.sin(a) * 11.5, W);
      px(cx + Math.cos(a) * 31, rimY + Math.sin(a) * 11.5 + 1, W);
    }
    oval(cx - 18, rimY - 2, 2.5, 1.2, W);

    // 3. Cute triangular/teardrop roasted soba buckwheat seeds sunk inside
    const grainBob = Math.round(Math.sin(ph) * 1.4);
    const grains = [
      [-9, 2 + grainBob], [2, 5], [12, 0 - grainBob], [-2, 7], [-14, 5], [7, 7], [0, 0]
    ];
    for (const [gx, gy] of grains) {
      const sx = cx + gx, sy = Math.round(rimY + gy);
      part(() => {
        oval(sx, sy, 2.8, 2.0, K);
        px(sx - 1, sy - 1, W);
      }, W, 1);
    }

    // 4. Delicate curling white aromatic steam wisps (with crisp 1px black ink rim!)
    const wisps = [
      { x: cx - 17, h: 36, seed: 0 },
      { x: cx, h: 42, seed: 2 },
      { x: cx + 17, h: 34, seed: 4 }
    ];
    part(() => {
      for (const wp of wisps) {
        for (let k = 0; k < wp.h; k++) {
          if (((k - Math.floor(f * 1.1) + wp.seed * 7 + 96) % 26) >= 15) continue;
          const sx = Math.round(wp.x + Math.sin(k * 0.21 - ph * 2 + wp.seed) * 4.4);
          const sy = Math.round(54 - k);
          if (sy < 14) continue;
          const w = k < wp.h - 10 ? 2.6 : 1.7;
          oval(sx, sy, w, 1.5, W);
        }
      }
    }, K, 1);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return soba_tea_buckwheat_mono;
},
function(){
const porcelain_cat_figurine_mono = (() => {
  // 金の首輪を巻いた優雅な白磁の座り猫像　12fps・48コマ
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d2) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y0 = Math.max(3, Math.floor(lo)), y1 = Math.min(N - 4, Math.ceil(hi));
    const fn = typeof c === "function";
    for (let y = y0; y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.round(xs[i])), xb = Math.min(N - 4, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, fn ? c(x, y) : c);
      }
    }
  }

  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.5) continue;
            const tx = x + dx, ty = y + dy;
            if (tx >= 0 && ty >= 0 && tx < N && ty < N && temp[ty * N + tx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= k + 1) px(cx + dx, cy + dy, W);
        }
      }
    }, K, 1);
  }

  function render(f) {
    main.fill(0);
    // Smooth traveling white glossy sheen sweeping across the white glazed cat!
    const sheenPos = (f / 48) * 204 - 30;

    function glazeBit(x, y, u, v, d2) {
      const z = Math.sqrt(Math.max(0, 1 - d2));
      const lit = -0.45 * u - 0.5 * v + 0.72 * z;
      // Clean snowy white porcelain with airy delicate Bayer shadow on right flanks
      let d = Math.max(0, (0.48 - lit) * 0.55);
      const sd = Math.abs((x * 0.6 + y * 0.9) - sheenPos);
      if (sd < 4.5) d = 0.0;
      else if (sd < 8.5) d *= 0.25;
      return bayer(x, y) < d ? K : W;
    }

    // 1. Sleek oval glazed porcelain plinth pedestal
    part(() => {
      ell(78, 131, 39, 10.5, (x, y, u, v, d2) => {
        if (v > 0.36) return bayer(x, y) < 0.44 ? K : W;
        return glazeBit(x, y, u, v, d2);
      });
      ell(78, 126, 37, 8.2, (x, y, u, v, d2) => glazeBit(x, y, u, v, d2));
    }, K, 2);

    // 2. Graceful curled porcelain tail sweeping behind & around right hip
    part(() => {
      for (let i = 0; i <= 48; i++) {
        const t = i / 48;
        const a = Math.PI * 0.1 + t * Math.PI * 0.92;
        const tx = 83 + Math.cos(a) * 32 * (1 - t * 0.25);
        const ty = 110 - Math.sin(a) * 26.5;
        const r = 7.2 - t * 2.5;
        ell(tx, ty, r, r, (x, y, u, v, d2) => glazeBit(x, y, u, v, d2));
      }
      ell(108, 82, 5.2, 6.4, (x, y, u, v, d2) => glazeBit(x, y, u, v, d2));
    }, K, 2);

    // 3. Regal upright seated body, arched chest & dainty front paws
    part(() => {
      ell(83, 106, 24, 22, (x, y, u, v, d2) => glazeBit(x, y, u, v, d2));
      poly([[62, 59], [90, 57], [99, 92], [96, 124], [57, 124], [60, 89]], (x, y) => {
        const u = (x - 78) / 21;
        let d = Math.max(0, (u - 0.1) * 0.56);
        const sd = Math.abs((x * 0.6 + y * 0.9) - sheenPos);
        if (sd < 4.5) d = 0.0;
        return bayer(x, y) < d ? K : W;
      });
      // Slender front leg pair touching cleanly
      ell(68, 122, 7.8, 5.0, (x, y, u, v, d2) => glazeBit(x, y, u, v, d2));
      ell(82, 122, 7.8, 5.0, (x, y, u, v, d2) => glazeBit(x, y, u, v, d2));
      for (let y = 78; y <= 122; y++) {
        px(74, y, bayer(74, y) < (y > 110 ? 0.85 : 0.45) ? K : W);
        px(75, y, K);
        px(63, y, W); px(64, y, W);
      }
      // Curved graceful chest puff
      ell(70, 78, 12, 16.5, (x, y, u, v, d2) => glazeBit(x, y, u, v, d2));
    }, K, 2);

    // 4. Sculpted poised cat head & pointed delicate ears
    part(() => {
      // Pointed left & right ears (delicate shaded inner ear hollows!)
      poly([[57, 43], [55, 19], [71, 31]], (x, y) => {
        if (x > 60 && x < 67 && y > 27) return bayer(x, y) < 0.28 ? K : W;
        return glazeBit(x, y, -0.3, -0.3, 0.2);
      });
      poly([[78, 31], [94, 19], [92, 43]], (x, y) => {
        if (x > 82 && x < 89 && y > 27) return bayer(x, y) < 0.34 ? K : W;
        return glazeBit(x, y, 0.3, -0.3, 0.2);
      });
      // Smooth oval porcelain head
      ell(75, 47, 19.0, 16.6, (x, y, u, v, d2) => glazeBit(x, y, u, v, d2));
      // Delicate sculpted muzzle cheeks
      ell(69, 52, 7.2, 4.8, W);
      ell(79, 52, 7.2, 4.8, (x, y) => bayer(x, y) < 0.06 ? K : W);
      // Serene painted eyes, tiny nose & gentle curved mouth
      ell(65, 46, 2.2, 1.5, K); px(64, 45, W);
      ell(82, 46, 2.2, 1.5, K); px(81, 45, W);
      px(73, 50, K); px(74, 50, K); px(73.5, 51, K);
      px(71, 54, K); px(72, 53, K); px(73.5, 52, K); px(75, 53, K); px(76, 54, K);
    }, K, 2);

    // 5. Braided dark silk collar cord & gleaming metallic round bell
    part(() => {
      for (let dx = -16; dx <= 16; dx++) {
        const cy = 63 + (1 - (dx / 16) * (dx / 16)) * 5.0;
        for (let t = -2; t <= 2; t++) {
          const twist = (((dx + t * 2) % 6 + 6) % 6) < 2;
          px(75 + dx, cy + t, twist && t < 1 ? W : K);
        }
      }
      // Shiny golden-shaded bell suspended at chest center
      ell(74, 73, 7.2, 7.2, (x, y, u, v) => {
        if (u < -0.15 && v < -0.15) return W;
        if (u > 0.38 || v > 0.48) return K;
        return bayer(x, y) < (0.36 + (u + v) * 0.25) ? K : W;
      });
      // Bell acoustic slit & center dot
      for (let bx = 70; bx <= 78; bx++) px(bx, 76, K);
      ell(74, 76, 1.5, 1.5, K);
      px(71, 70, W); px(72, 70, W);
    }, K, 2);

    // 6. Crisp glint twinkles hopping from ear edge to chest bell!
    if (f >= 14 && f <= 21) {
      const r = [0, 3, 6, 8, 6, 3, 1, 0][f - 14];
      star(54, 34, r);
    }
    if (f >= 30 && f <= 37) {
      const r = [0, 3, 5, 6, 4, 2, 0, 0][f - 30];
      star(74, 71, r);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return porcelain_cat_figurine_mono;
},
function(){
const rhodonite_pink_slab_mono = (() => {
  // 薔薇色に黒い脈が走るバラ輝石の原石　12fps・48コマ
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y0 = Math.max(3, Math.floor(lo)), y1 = Math.min(N - 4, Math.ceil(hi));
    const fn = typeof c === "function";
    for (let y = y0; y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.round(xs[i])), xb = Math.min(N - 4, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, fn ? c(x, y) : c);
      }
    }
  }

  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.5) continue;
            const tx = x + dx, ty = y + dy;
            if (tx >= 0 && ty >= 0 && tx < N && ty < N && temp[ty * N + tx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function distSegSq(px0, py0, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((px0 - x0) * dx + (py0 - y0) * dy) / (dx * dx + dy * dy || 1)));
    const ex = px0 - (x0 + t * dx), ey = py0 - (y0 + t * dy);
    return ex * ex + ey * ey;
  }

  // Artistic ink-black branching manganese oxide dendritic veins
  const veins = [
    [30, 71, 57, 62, 3.6], [57, 62, 82, 76, 3.1], [82, 76, 108, 57, 2.7],
    [108, 57, 131, 50, 2.2], [57, 62, 66, 36, 2.4], [82, 76, 73, 105, 2.9],
    [73, 105, 50, 117, 2.2], [82, 76, 112, 99, 2.6], [112, 99, 129, 87, 1.8],
    [44, 89, 64, 82, 1.7], [94, 46, 108, 57, 1.9], [71, 94, 92, 108, 1.8]
  ];

  const facePoly = [
    [41, 29], [82, 25], [124, 39], [133, 71],
    [122, 106], [85, 119], [39, 112], [20, 82], [25, 48]
  ];

  // Precompute polished stone face & vein mask once for silky fast animation!
  const baseFace = new Uint32Array(N * N);
  const veinMask = new Uint8Array(N * N);
  {
    let lo = N, hi = 0;
    for (const q of facePoly) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = lo; y <= hi; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < facePoly.length; i++) {
        const a = facePoly[i], b = facePoly[(i + 1) % facePoly.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const warp = Math.sin(x * 0.06 + y * 0.045) * 3.1 + Math.cos(y * 0.1 - x * 0.036) * 2.6;
          // Soft mottled mineral halftone (bright airy stone so ink veins pop dramatically!)
          const band = (y - 28) * 0.028 + (x - 28) * 0.014 + warp * 0.11;
          let dens = 0.10 + band * 0.12;
          // Pale quartz inclusion pockets
          const qd1 = Math.hypot((x - 96) * 0.9, (y - 55) * 1.3);
          const qd2 = Math.hypot((x - 46) * 1.0, (y - 94) * 1.2);
          if (qd1 < 12.5 + Math.sin(x * 0.4) * 2.5) dens = 0.02;
          if (qd2 < 9.5 + Math.cos(y * 0.4) * 1.8) dens = 0.02;

          let minD2 = 9999;
          const wx = x + Math.sin(y * 0.22) * 1.4;
          const wy = y + Math.cos(x * 0.22) * 1.4;
          for (const [x0, y0, x1, y1, w] of veins) {
            const d2 = distSegSq(wx, wy, x0, y0, x1, y1) / (w * w);
            if (d2 < minD2) minD2 = d2;
          }
          const idx = y * N + x;
          if (minD2 < 0.3136) {
            baseFace[idx] = K;
            veinMask[idx] = 1;
          } else if (minD2 < 0.8464) {
            baseFace[idx] = ((x + y) % 2 === 0 || bayer(x, y) < 0.72) ? K : W;
          } else {
            baseFace[idx] = bayer(x, y) < dens ? K : W;
          }
        }
      }
    }
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= k + 1) px(cx + dx, cy + dy, W);
        }
      }
    }, K, 1);
  }

  function render(f) {
    main.fill(0);
    const sweep = (f / 48) * 268 - 54;

    // 1. Thick rough chiseled outer rock crust backing
    part(() => {
      const crust = [
        [41, 29], [82, 25], [124, 39], [138, 67], [138, 89],
        [124, 119], [87, 133], [41, 128], [20, 101], [20, 82], [25, 48]
      ];
      poly(crust, (x, y) => {
        if (y > 120) return (((x + y) % 3 === 0) || ((x - y) % 4 + 4) % 4 === 0) ? K : W;
        if (x > 124) return (((x - y) % 3 + 3) % 3 === 0 || bayer(x, y) < 0.56) ? K : W;
        return bayer(x, y) < 0.42 ? K : W;
      });
    }, K, 2);

    // 2. Mirror-polished flat slab face with traveling white sheen ribbon!
    part(() => {
      for (let i = 0; i < N * N; i++) {
        const base = baseFace[i];
        if (!base) continue;
        const x = i % N, y = (i / N) | 0;
        const d = Math.abs((x * 0.85 + y * 0.55) - sweep);
        if (d < 5.0) main[i] = W;
        else if (d < 10.5 && !veinMask[i]) main[i] = W;
        else main[i] = base;
      }
    }, K, 2);

    // 3. Crisp beveled stone edge glint rim along sunlit upper-left edges
    for (let i = 0; i < facePoly.length; i++) {
      if (i >= 3 && i <= 5) continue;
      const a = facePoly[i], b = facePoly[(i + 1) % facePoly.length];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let s = 0; s <= n; s++) {
        const rx = a[0] + (b[0] - a[0]) * s / n;
        const ry = a[1] + (b[1] - a[1]) * s / n;
        px(rx, ry, W);
        if (Math.abs(rx * 0.85 + ry * 0.55 - sweep) < 26) {
          px(rx, ry + 1, W);
        }
      }
    }

    // 4. Delicate crystal sparkles at polished corners
    if (f >= 12 && f <= 19) {
      const r = [0, 3, 6, 8, 6, 3, 1, 0][f - 12];
      star(48, 44, r);
    }
    if (f >= 32 && f <= 39) {
      const r = [0, 3, 5, 6, 4, 2, 0, 0][f - 32];
      star(103, 57, r);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return rhodonite_pink_slab_mono;
},
function(){
const viola_da_gamba_mono = (() => {
  // 六弦とフレットが優雅な古楽器ヴィオラダガンバ　12fps・48コマ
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, fn ? c(x + i, y + j) : c);
    }
  }

  function oval(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn ? c(x, y) : c);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }

  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.5) continue;
            const tx = x + dx, ty = y + dy;
            if (tx >= 0 && ty >= 0 && tx < N && ty < N && temp[ty * N + tx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Authentic viola da gamba sloping-shoulder contour profile (y=58..136)
  function gambaHalf(y) {
    if (y < 58 || y > 136) return 0;
    const t = (y - 58) / 78;
    if (t < 0.16) return 7.2 + (t / 0.16) * 15.2;
    if (t < 0.36) return 22.4 + Math.sin((t - 0.16) / 0.2 * Math.PI) * 3.1;
    if (t < 0.56) return 22.4 - Math.sin((t - 0.36) / 0.2 * Math.PI) * 6.3;
    if (t < 0.85) return 22.4 + Math.sin((t - 0.56) / 0.29 * Math.PI) * 9.8;
    return Math.max(0, 22.4 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.85) / 0.15, 2))));
  }

  function render(f) {
    main.fill(0);
    const cx = 78;
    const ph = f / 48 * Math.PI * 2;
    const bowShift = Math.sin(ph) * 14.5;
    const vib = Math.round(Math.sin(f * 2.3));

    // 1. Ornate curved pegbox, carved scroll finial & 6 lateral pegs
    part(() => {
      // Pegbox body
      rect(cx - 7, 22, 14, 22, (x, y) => (x < cx ? (bayer(x, y) < 0.2 ? K : W) : (bayer(x, y) < 0.58 ? K : W)));
      rect(cx - 4, 24, 8, 18, K);
      // Carved ornate scroll crown finial
      oval(cx, 18, 9.0, 5.2, (x, y) => (y < 17 && x < cx + 2 ? W : (bayer(x, y) < 0.34 ? K : W)));
      oval(cx - 2, 18, 3.0, 2.2, K);
      px(cx - 3, 16, W); px(cx - 2, 16, W);
      // Six tuning pegs (3 left, 3 right!)
      for (const py of [26, 33, 40]) {
        line(cx - 16, py, cx - 7, py, K, 2);
        oval(cx - 16, py, 2.8, 3.2, (x, y) => (y < py ? W : K));
        line(cx + 7, py, cx + 16, py, K, 2);
        oval(cx + 16, py, 2.8, 3.2, (x, y) => (y < py ? W : K));
      }
      // Neck wood behind fingerboard
      rect(cx - 7, 42, 14, 20, (x, y) => (x < cx ? (bayer(x, y) < 0.2 ? K : W) : (bayer(x, y) < 0.55 ? K : W)));
    }, K, 2);

    // 2. Honey-amber spruce viola da gamba wooden body with double purfling & C-holes!
    part(() => {
      for (let y = 58; y <= 136; y++) {
        const hw = gambaHalf(y);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / Math.max(1, hw);
          const distEdge = hw - Math.abs(x - cx);
          // Delicate vertical woodgrain spruce lines
          const grain = (((x * 2 + Math.floor(Math.sin(y * 0.08) * 2)) % 6) === 0);
          let d = 0.22 + (u + 0.25) * 0.36 + (grain ? 0.14 : 0);
          if (u < -0.35 && u > -0.68 && ((y > 72 && y < 86) || (y > 103 && y < 120))) d = 0.0;
          // Crisp inlaid double purfling decorative border line
          if (distEdge < 3.0) d = 0.72;
          else if (distEdge >= 3.0 && distEdge < 4.5 && y > 64 && y < 130) d = 0.05;
          else if (distEdge >= 4.5 && distEdge < 5.6 && y > 64 && y < 130) d = 0.88;
          px(x, y, bayer(x, y) < d ? K : W);
        }
      }

      // Authentic mirror-facing C-shaped soundholes flanking the bridge
      for (const side of [-1, 1]) {
        for (let s = -9; s <= 9; s++) {
          const cyH = 105 + s;
          const curve = Math.abs(s) >= 6 ? -3.1 : (Math.abs(s) >= 2 ? 1.4 : 2.8);
          const sx = Math.round(cx + side * (16.0 + curve));
          rect(sx - 1, cyH, 3, 1, K);
        }
        oval(cx + side * 13.5, 96, 2.2, 2.2, K);
        oval(cx + side * 13.5, 114, 2.2, 2.2, K);
      }

      // Carved wooden bridge
      rect(cx - 10, 102, 20, 4, (x, y) => (y === 102 ? W : (y === 105 ? K : (bayer(x, y) < 0.24 ? K : W))));
      // Dark tapered ebony tailpiece
      for (let y = 116; y <= 134; y++) {
        const tw = 7.4 - (y - 116) * 0.45;
        for (let x = Math.round(cx - tw); x <= Math.round(cx + tw); x++) {
          px(x, y, (x === Math.round(cx - tw) + 1) ? W : (bayer(x, y) < 0.84 ? K : W));
        }
      }
      // Endpin button
      oval(cx, 136, 2.5, 2.0, K);
    }, K, 2);

    // 3. Dark ebony fingerboard & 7 crisp tied pale gut frets!
    part(() => {
      for (let y = 42; y <= 88; y++) {
        const t = (y - 42) / 46;
        const hw = 5.8 + t * 3.2;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          px(x, y, (x < cx - hw + 1.4) ? W : (bayer(x, y) < 0.86 ? K : W));
        }
        if (y === 47 || y === 52 || y === 57 || y === 63 || y === 70 || y === 77 || y === 83) {
          for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
            px(x, y, W);
          }
        }
      }
    }, K, 2);

    // 4. Six crisp taut strings spanning from tailpiece over bridge to pegbox
    const stringXs = [-5.5, -3.3, -1.1, 1.1, 3.3, 5.5];
    for (let i = 0; i < 6; i++) {
      const topX = cx + stringXs[i] * 0.78;
      const botX = cx + stringXs[i] * 1.22;
      for (let y = 36; y <= 118; y++) {
        const u = (y - 36) / 82;
        let sx = topX + (botX - topX) * u;
        if (y > 88 && y < 102 && (i === 1 || i === 3 || i === 4)) {
          sx += ((y % 2 === 0) ? vib * 0.75 : -vib * 0.55);
        }
        px(sx, y, W);
      }
    }

    // 5. Curved Baroque stick bow reciprocating gracefully near the bridge!
    const bx = cx + bowShift;
    const by = 97;
    part(() => {
      // Horsehair ribbon crossing cleanly over lower strings
      line(bx - 35, by + 3.2, bx + 35, by - 1.2, W, 2);
      // Graceful curved wood bow stick above hair
      for (let i = -35; i <= 35; i++) {
        const u = i / 35;
        const stickY = by - 5.0 - (1 - u * u) * 2.6 + (-u * 1.1);
        px(bx + i, stickY - 1, W);
        px(bx + i, stickY, K);
        px(bx + i, stickY + 1, K);
      }
      // Frog handle end & tapered tip
      rect(bx - 40, by - 5, 7, 9, (x, y) => (y < by - 2 ? W : K));
      line(bx + 35, by - 4, bx + 38, by - 1, W, 2);
    }, K, 2);

    // 6. Delicate floating musical note specks rising softly from C-holes!
    for (const [ox, ph0] of [[-26, 0], [26, 24]]) {
      const mt = ((f + ph0) % 48) / 48;
      if (mt < 0.72) {
        const mx = Math.round(cx + ox + Math.sin(mt * Math.PI * 3) * 5.0);
        const my = Math.round(98 - mt * 48);
        part(() => {
          oval(mx, my, 2.8, 2.2, K);
          line(mx + 2, my, mx + 2, my - 9, K, 2);
          line(mx + 2, my - 9, mx + 6, my - 6, K, 2);
        }, W, 1);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return viola_da_gamba_mono;
},
function(){
const cherry_pitter_press_mono = (() => {
  // さくらんぼの種をぽんと抜く赤い種抜き器　12fps・48コマ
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d2) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y0 = Math.max(3, Math.floor(lo)), y1 = Math.min(N - 4, Math.ceil(hi));
    const fn = typeof c === "function";
    for (let y = y0; y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.round(xs[i])), xb = Math.min(N - 4, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, fn ? c(x, y) : c);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }

  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.5) continue;
            const tx = x + dx, ty = y + dy;
            if (tx >= 0 && ty >= 0 && tx < N && ty < N && temp[ty * N + tx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    main.fill(0);
    let close = 0;
    if (f >= 8 && f < 19) close = ease((f - 8) / 11);
    else if (f >= 19 && f < 28) close = 1;
    else if (f >= 28 && f < 42) close = 1 - ease((f - 28) / 14);

    const pivX = 115, pivY = 78;
    const armAng = (1 - close) * 0.24;

    // 1. Lower fixed red enamel arm & cupped cherry cradle with exit spout
    part(() => {
      poly([[50, 85], [117, 80], [136, 101], [126, 110], [110, 94], [52, 96]], (x, y) => {
        if (y <= 85 || (x > 115 && y < 100)) return bayer(x, y) < 0.26 ? K : W;
        if (y >= 96 && x < 114) return bayer(x, y) < 0.80 ? K : W;
        return bayer(x, y) < 0.56 ? K : W;
      });
      line(54, 87, 113, 82, W, 2);

      // Ergonomic cupped cherry cradle
      ell(48, 87, 22, 12, (x, y, u, v) => {
        if (v < -0.22) return bayer(x, y) < 0.24 ? K : W;
        if (v > 0.42) return bayer(x, y) < 0.82 ? K : W;
        return bayer(x, y) < 0.54 ? K : W;
      });
      // Bottom spout ring where cherry pit pops out
      poly([[41, 96], [55, 96], [52, 106], [44, 106]], (x, y) => (x < 48 ? (bayer(x, y) < 0.46 ? K : W) : K));
      // Small bright silver coil spring between handles
      for (let sy = 71; sy <= 81; sy += 4) {
        line(96, sy, 103, sy, W, 2);
        line(96, sy + 2, 103, sy + 2, K, 1);
      }
      // Dark interior cup hole recess
      ell(48, 81, 14.5, 5.2, K);
    }, K, 2);

    // 2. Plump glossy cherry nestled snugly in the cradle
    const squish = close > 0.65 ? Math.round((close - 0.65) * 7) : 0;
    part(() => {
      // Curved stem & delicate leaf
      line(39, 62 + squish, 25, 46 + squish, K, 2);
      line(25, 46 + squish, 18, 50 + squish, K, 2);
      ell(31, 50 + squish, 7.2, 3.6, (x, y, u, v) => (v < 0 ? (bayer(x, y) < 0.22 ? K : W) : (bayer(x, y) < 0.68 ? K : W)));
      // Deep glossy cherry sphere (rich dark stipple + vivid white highlight!)
      ell(48, 73 + squish, 14.2 + squish * 0.8, 12.8 - squish * 0.8, (x, y, u, v, d2) => {
        const l = -0.5 * u - 0.55 * v + 0.65 * Math.sqrt(Math.max(0, 1 - d2));
        if (l > 0.86) return W;
        return bayer(x, y) < (0.86 - l * 0.62) ? K : W;
      });
      // Glossy specular catchlight dot
      ell(41, 67 + squish, 2.8, 2.0, W);
    }, K, 2);

    // 3. Slender stainless-steel coring plunger rod bolted to upper arm collar
    const capPos = rot(48, 50, pivX, pivY, armAng);
    const tipX = 48;
    const tipY = 60 + close * 27;
    part(() => {
      poly([
        [capPos[0] - 3.5, capPos[1] + 2],
        [capPos[0] + 3.5, capPos[1] + 2],
        [tipX + 3.5, tipY],
        [tipX - 3.5, tipY]
      ], (x, y) => (x < (capPos[0] + tipX) * 0.5 ? W : (bayer(x, y) < 0.34 ? K : W)));
      line(tipX - 3, tipY, tipX + 3, tipY, W, 2);
      px(tipX, tipY + 2, K);
    }, K, 2);

    // 4. Upper hinged red enamel lever arm squeezing downward
    part(() => {
      const rp = (x, y) => rot(x, y, pivX, pivY, armAng);
      poly([
        rp(34, 53), rp(117, 66), rp(136, 50), rp(126, 41), rp(110, 57), rp(36, 41)
      ], (x, y) => {
        const ref = rp(78, 50);
        if (y < ref[1] - 1) return bayer(x, y) < 0.22 ? K : W;
        if (y > ref[1] + 13) return bayer(x, y) < 0.80 ? K : W;
        return bayer(x, y) < 0.52 ? K : W;
      });
      const h0 = rp(41, 44), h1 = rp(108, 58);
      line(h0[0], h0[1], h1[0], h1[1], W, 2);
      // Rounded cap collar holding plunger rod
      ell(capPos[0], capPos[1], 8.6, 6.4, (x, y, u, v) => (v < -0.1 ? (bayer(x, y) < 0.24 ? K : W) : (bayer(x, y) < 0.68 ? K : W)));
      // Sturdy stainless steel pivot hinge pin joining both arms
      ell(pivX, pivY, 7.6, 7.6, (x, y, u, v) => {
        if (u + v < -0.2) return W;
        return bayer(x, y) < (0.35 + (u + v) * 0.4) ? K : W;
      });
      ell(pivX - 2, pivY - 2, 1.8, 1.8, W);
    }, K, 2);

    // 5. Little cherry pit popping cheerfully out the bottom spout ("pon!")
    if (f >= 18 && f <= 35) {
      const u = (f - 18) / 17;
      const py = Math.round(106 + u * 29);
      const pxP = Math.round(48 + Math.sin(u * Math.PI) * 6.0);
      if (py <= 137) {
        part(() => {
          ell(pxP, py, 6.4, 7.4, (x, y, uu, vv) => {
            if (uu < -0.2 && vv < -0.2) return W;
            return bayer(x, y) < (0.42 + (uu + vv) * 0.36) ? K : W;
          });
          ell(pxP - 2, py - 2, 1.6, 2.0, W);
        }, K, 2);
      }
      // Crisp celebratory "pop!" droplets right at spout exit
      if (f >= 18 && f <= 23) {
        const sp = f - 18;
        part(() => {
          ell(36 - sp * 2.2, 110 + sp * 1.1, 2.0, 2.0, W);
          ell(60 + sp * 2.2, 108 + sp * 1.1, 2.0, 2.0, W);
          ell(48, 117 + sp * 2.2, 2.2, 2.2, W);
        }, K, 1);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return cherry_pitter_press_mono;
}
]);
