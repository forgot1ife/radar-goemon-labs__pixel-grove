window.pixelBatch("7461-mono",[
function(){
const bg_pottery_kiln_yard_mono = (() => {
  // 陽だまりの陶芸工房庭（情景）　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  // Rounded woodcut postcard vignette: 11..144 (134px / 156 = 85.9%, edge = 0)
  function insideFrame(x, y) {
    if (x < 11 || y < 11 || x > 144 || y > 144) return false;
    const dx = Math.max(0, 17 - x, x - 138);
    const dy = Math.max(0, 17 - y, y - 138);
    return dx + dy <= 6;
  }
  function isBorder(x, y) {
    if (!insideFrame(x, y)) return false;
    return !insideFrame(x - 2, y) || !insideFrame(x + 2, y) || !insideFrame(x, y - 2) || !insideFrame(x, y + 2);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!insideFrame(x, y) || !c) return;
    main[y * N + x] = c;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      const v = typeof fn === "function" ? fn(i, j) : fn;
      if (v) px(i, j, v);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry + 0.5); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const val = typeof fn === "function" ? fn(x, y) : fn;
        if (val) px(x, y, val);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const val = typeof fn === "function" ? fn(x, y) : fn;
          if (val) px(x, y, val);
        }
      }
    }
  }

  function drawPot(cx, by, rW, h, hasHandles, glint) {
    // Contact shadow on sunny flagstones
    oval(cx + 3, by + 1, rW * 0.96, 4.0, (x, y) => bayer(x, y) < 0.7 ? K : W);
    const topY = by - h;
    for (let y = topY; y <= by; y++) {
      const t = (y - topY) / h;
      let w;
      if (t < 0.14) w = rW * 0.62;
      else if (t < 0.25) w = rW * 0.46;
      else if (t < 0.78) w = rW * (0.46 + 0.56 * Math.sin(((t - 0.22) / 0.66) * Math.PI));
      else w = rW * (0.64 - (t - 0.78) * 0.5);
      const xL = Math.round(cx - w), xR = Math.round(cx + w);
      px(xL - 1, y, K); px(xL - 2, y, K);
      px(xR + 1, y, K); px(xR + 2, y, K);
      for (let x = xL; x <= xR; x++) {
        const u = (x - cx) / Math.max(0.5, w);
        let d = 0.22 + u * 0.48;
        if (t < 0.12) d = u < 0 ? 0.05 : 0.45;
        else if (u < -0.52) d = glint && t > 0.3 && t < 0.55 ? 0 : 0.02;
        else if (y % 6 === 0 && t > 0.26 && t < 0.8) d += 0.32;
        px(x, y, bayer(x, y) < d ? K : W);
      }
    }
    oval(cx, topY, rW * 0.54, 2.8, K);
    oval(cx, topY - 1, rW * 0.62, 1.0, K);
    if (hasHandles) {
      for (const side of [-1, 1]) {
        const hx = Math.round(cx + side * rW * 0.88);
        oval(hx, topY + h * 0.36, Math.max(2.5, rW * 0.26), Math.max(3.5, h * 0.18), K);
        oval(hx, topY + h * 0.36, Math.max(1.0, rW * 0.11), Math.max(1.8, h * 0.09), W);
      }
    }
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const cloudDrift = Math.round(Math.sin(ph) * 6);

    // 1. Airy copperplate horizontal sky lines
    rect(11, 11, 134, 72, (x, y) => {
      if (y < 28) return (y % 3 === 0 && bayer(x, y) < 0.42) ? K : W;
      if (y < 46) return (y % 4 === 0 && bayer(x, y) < 0.28) ? K : W;
      return W;
    });

    // Drifting crisp white clouds with delicate stippled undersides
    for (const [cx0, cy0, rx, ry] of [[42 + cloudDrift, 28, 14, 6.5], [53 + cloudDrift, 30, 12, 5], [122 - cloudDrift, 24, 11, 5.2]]) {
      oval(cx0, cy0, rx + 1.4, ry + 1.4, K);
      oval(cx0, cy0, rx, ry, (x, y) => y > cy0 + ry * 0.35 && bayer(x, y) < 0.25 ? K : W);
    }

    // 2. Lush cypress & workshop courtyard foliage behind wall
    const sway = (f % 24) < 12 ? 0 : 2;
    for (const [fx, fy, rx, ry] of [[28, 62, 16, 18], [50 + sway, 55, 11, 21], [126, 65, 18, 16]]) {
      oval(fx, fy, rx + 1.5, ry + 1.5, K);
      oval(fx, fy, rx, ry, (x, y) => {
        const u = (x - fx) / rx, v = (y - fy) / ry;
        const leafTex = ((x + y * 2) % 4 === 0 && ((x * 3 - y) % 5 === 0));
        const d = 0.28 + u * 0.32 + v * 0.22 + (leafTex ? 0.3 : 0);
        return bayer(x, y) < d ? K : W;
      });
    }

    // 3. Left workshop plaster wall & scalloped terracotta tile roof
    rect(12, 59, 54, 34, (x, y) => {
      if (y < 66) return bayer(x, y) < 0.36 ? K : W;
      return bayer(x, y) < 0.08 ? K : W;
    });
    // Eave shadow & roof line
    poly([[11, 58], [62, 58], [56, 48], [11, 48]], (x, y) => {
      if (y <= 50) return W;
      if (y >= 57) return K;
      const tile = (((x + y) % 6) < 2) || (y % 4 === 0);
      return tile ? K : W;
    });
    // Workshop casement & sill
    rect(28, 68, 14, 14, K);
    rect(30, 70, 10, 10, (x, y) => (y % 3 === 0) ? K : W);
    rect(27, 82, 16, 3, (x, y) => y === 82 ? W : K);

    // Connecting stone garden wall
    rect(61, 76, 83, 18, (x, y) => {
      if (y <= 78) return W;
      const row = Math.floor((y - 78) / 5);
      const mortar = ((y - 78) % 5 === 0) || (((x + row * 6) % 13) === 0);
      return mortar ? K : (bayer(x, y) < 0.2 ? K : W);
    });

    // 4. Gently curling white kiln smoke rising into the sky
    for (let i = 0; i < 4; i++) {
      const t = ((f / 48) + i * 0.25) % 1;
      const sx = 104 + t * 24 + Math.sin(t * 7 + i) * 3.2;
      const sy = 34 - t * 20;
      const sr = 3.8 + t * 5.6;
      if (sy > 15 && sx < 138) {
        oval(sx, sy, sr + 1.4, sr * 0.78 + 1.4, K);
      }
    }
    for (let i = 0; i < 4; i++) {
      const t = ((f / 48) + i * 0.25) % 1;
      const sx = 104 + t * 24 + Math.sin(t * 7 + i) * 3.2;
      const sy = 34 - t * 20;
      const sr = 3.8 + t * 5.6;
      if (sy > 15 && sx < 138) {
        oval(sx, sy, sr, sr * 0.78, (x, y) => (y > sy + sr * 0.25 && bayer(x, y) < 0.22) ? K : W);
      }
    }

    // 5. Brick kiln & tall chimney
    rect(97, 34, 15, 28, (x, y) => {
      if (x <= 99 || x >= 110) return K;
      if (y % 5 === 0 || ((x + Math.floor(y / 5) * 4) % 7 === 0)) return K;
      return bayer(x, y) < (x < 104 ? 0.14 : 0.45) ? K : W;
    });
    rect(95, 31, 19, 5, (x, y) => y <= 32 ? W : K);
    // Brick dome
    oval(100, 78, 26, 22, (x, y) => {
      if (y > 95) return 0;
      const u = (x - 100) / 26;
      const mortar = (y % 6 === 0) || ((x + (Math.floor(y / 6) % 2) * 5) % 10 === 0);
      if (mortar) return K;
      return bayer(x, y) < (0.2 + u * 0.42) ? K : W;
    });
    rect(75, 80, 50, 18, (x, y) => {
      if (x <= 76 || x >= 123) return K;
      const mortar = (y % 6 === 0) || ((x + (Math.floor(y / 6) % 2) * 5) % 11 === 0);
      if (mortar) return K;
      return bayer(x, y) < (x < 92 ? 0.18 : 0.46) ? K : W;
    });
    // Kiln arched mouth with bright cozy flickering flames
    const ember = (f % 16) < 8 ? 0 : 1.2;
    oval(98, 92, 11, 12.2, (x, y) => {
      if (y > 97) return 0;
      const d = Math.hypot(x - 98, (y - 93) * 0.85);
      if (d > 9.0) return (x + y) % 3 === 0 ? W : K;
      if (d < 4.5 + ember && y >= 89) return W;
      if (d < 6.4 && y >= 87 && ((x + y) & 1) === 0) return W;
      return K;
    });
    // Stacked firewood logs beside kiln
    for (let k = 0; k < 3; k++) {
      oval(129, 94 - k * 4.5, 4.8, 3.0, (x) => Math.abs(x - 129) < 1.5 ? W : K);
    }
    oval(134, 94, 4.4, 3.0, (x) => x === 134 ? W : K);

    // 6. Sun-dappled cobblestone courtyard
    rect(11, 96, 134, 48, (x, y) => {
      const sunPool = Math.hypot((x - 68) * 0.65, (y - 118) * 1.4) < 38;
      const row = Math.floor((y - 96) / 9);
      const shift = (row % 2) * 9;
      const mortar = ((y - 96) % 9 === 0) || (((x + shift) % 18) === 0);
      if (mortar) return K;
      if (sunPool) return bayer(x, y) < 0.04 ? K : W;
      if (y < 106 && x < 54) return bayer(x, y) < 0.35 ? K : W;
      return bayer(x, y) < 0.16 ? K : W;
    });

    // Grass tufts at corners
    for (const gx of [17, 133]) {
      rect(gx, 99, 2, 4, K);
      rect(gx + 3, 97, 2, 6, K);
      rect(gx + 6, 100, 2, 3, K);
    }

    // 7. Wooden drying bench & small fresh pots
    rect(18, 103, 36, 4, (x, y) => y === 103 ? W : K);
    rect(20, 107, 4, 9, K);
    rect(48, 107, 4, 9, K);
    drawPot(27, 103, 6.4, 14, false, false);
    drawPot(40, 103, 7.2, 16, true, false);

    // 8. Hero foreground terracotta pottery array
    const gIdx = Math.floor(f / 12) % 4;
    drawPot(40, 135, 11.8, 25, true, gIdx === 0);
    drawPot(65, 131, 14.0, 29, false, gIdx === 1);
    drawPot(94, 137, 12.6, 25, true, gIdx === 2);
    drawPot(119, 133, 10.8, 21, false, gIdx === 3);

    // Subtle sunlit dust sparkles drifting gently
    for (let i = 0; i < 4; i++) {
      const k = (f + i * 12) % 48;
      const sx = Math.round(32 + i * 29 + Math.sin(k * 0.2) * 4);
      const sy = Math.round(64 + (i % 2) * 32 + Math.cos(k * 0.2) * 5);
      if (k % 12 < 5) {
        px(sx, sy, W);
        px(sx - 1, sy, K); px(sx + 1, sy, K);
        px(sx, sy - 1, K); px(sx, sy + 1, K);
      }
    }

    // Crisp thick rounded vignette border
    for (let y = 11; y <= 144; y++) {
      for (let x = 11; x <= 144; x++) {
        if (isBorder(x, y)) main[y * N + x] = K;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_pottery_kiln_yard_mono;
},
function(){
const wooden_pull_snail_mono = (() => {
  // ひも引き木製カタツムリ　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const val = typeof fn === "function" ? fn(x, y) : fn;
        if (val) px(x, y, val);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const val = typeof fn === "function" ? fn(x, y) : fn;
          if (val) px(x, y, val);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), y0 = Math.max(4, by0 - t);
    const x1 = Math.min(N - 5, bx1 + t), y1 = Math.min(N - 5, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let d = 1; d <= t && !hit; d++) {
          if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawWheel(cx, cy, ang) {
    part(() => {
      oval(cx, cy, 14.2, 14.2, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > 11.4) {
          const lit = (-0.5 * dx - 0.6 * dy) / 14;
          return lit > 0.35 ? W : (bayer(x, y) < 0.72 - lit * 0.3 ? K : W);
        }
        if (r < 5.0) return dy < 0 ? W : (bayer(x, y) < 0.45 ? K : W);
        const lit = (-0.55 * dx - 0.65 * dy) / 13;
        return lit > 0.42 ? W : (bayer(x, y) < 0.56 - lit * 0.35 ? K : W);
      });
      // Rotating 3 spoke pins inside rim so rolling reads clearly
      for (let s = 0; s < 3; s++) {
        const a = ang + (s * Math.PI * 2) / 3;
        const sx = cx + Math.cos(a) * 8.2;
        const sy = cy + Math.sin(a) * 8.2;
        oval(sx, sy, 2.0, 2.0, W);
      }
      oval(cx, cy, 2.2, 2.2, K);
      px(cx - 1, cy - 1, W);
    }, K, 2);
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const shellRot = ph * 2;
    const bob = Math.sin(ph * 4) > 0.55 ? -2 : 0;

    // 1. Braided pull string & round wooden bead knob
    part(() => {
      const knotX = 110, knotY = 96 + bob;
      const knobX = 136, knobY = 89 + Math.round(Math.sin(ph * 2) * 4.5);
      const pts = 28;
      for (let i = 0; i <= pts; i++) {
        const t = i / pts;
        const sx = knotX + (knobX - knotX) * t;
        const sag = Math.sin(t * Math.PI) * (7.5 + Math.sin(ph * 2 + 0.5) * 2.5);
        const sy = knotY + (knobY - knotY) * t + sag;
        oval(sx, sy, 1.3, 1.3, i % 3 === 0 ? W : K);
      }
      oval(knobX, knobY, 6.2, 6.2, (x, y) => {
        const dx = (x - knobX) / 6.2, dy = (y - knobY) / 6.2;
        const l = -0.5 * dx - 0.55 * dy + 0.5 * Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        return l > 0.48 ? W : (bayer(x, y) < 0.65 - l * 0.6 ? K : W);
      });
    }, K, 2);

    // 2. Cute tiny dust puffs rolling behind rear wheel
    const puff = f % 16;
    if (puff < 11) {
      const pdx = Math.round(puff * 1.2);
      part(() => {
        oval(24 - pdx * 0.6, 121 - Math.floor(puff * 0.5), puff < 6 ? 4.2 : 2.6, puff < 6 ? 3.5 : 2.2, W);
      }, K, 1);
    }

    // 3. Cute wooden antennae with dark stippled bobbles
    part(() => {
      const sway = Math.sin(ph * 2) * 2.5;
      seg(99, 64 + bob, 96 + sway * 0.6, 39 + bob, W, 3.6);
      seg(108, 64 + bob, 114 + sway, 41 + bob, W, 3.6);
      oval(96 + sway * 0.6, 34 + bob, 5.4, 5.4, (x, y) => {
        const dx = (x - (96 + sway * 0.6)) / 5.4, dy = (y - (34 + bob)) / 5.4;
        return (-dx - dy > 0.35) ? W : (bayer(x, y) < 0.68 ? K : W);
      });
      oval(114 + sway, 37 + bob, 5.4, 5.4, (x, y) => {
        const dx = (x - (114 + sway)) / 5.4, dy = (y - (37 + bob)) / 5.4;
        return (-dx - dy > 0.35) ? W : (bayer(x, y) < 0.68 ? K : W);
      });
    }, K, 2);

    // 4. Sculpted natural beechwood snail body & smiling head
    part(() => {
      poly([
        [21, 98 + bob], [32, 87 + bob], [85, 87 + bob], [96, 73 + bob],
        [112, 73 + bob], [115, 105 + bob], [105, 117 + bob], [30, 117 + bob], [21, 108 + bob]
      ], (x, y) => {
        const grain = Math.sin(y * 0.36 + x * 0.08) > 0.72;
        if (y <= 90 + bob) return W;
        if (y >= 112 + bob) return bayer(x, y) < 0.44 ? K : W;
        if (grain) return bayer(x, y) < 0.36 ? K : W;
        return bayer(x, y) < 0.08 ? K : W;
      });
      // Rounded wooden head
      oval(104, 71 + bob, 14.2, 13.2, (x, y) => {
        const dx = (x - 104) / 14.2, dy = (y - (71 + bob)) / 13.2;
        const lit = -0.45 * dx - 0.55 * dy + 0.55 * Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        if (lit > 0.52) return W;
        return bayer(x, y) < Math.max(0, 0.36 - lit * 0.42) ? K : W;
      });
      // Expressive button eye, stippled rosy cheek & happy smile
      oval(109, 67 + bob, 3.2, 3.8, K);
      oval(108, 65.5 + bob, 1.2, 1.2, W);
      oval(101.5, 74.5 + bob, 3.4, 2.2, (x, y) => ((x + y) & 1) === 0 ? K : W);
      seg(108, 76 + bob, 112, 76 + bob, K, 1.5);
      seg(112, 76 + bob, 114.5, 73.5 + bob, K, 1.5);
      // Brass eyelet screw on chest
      oval(112, 95 + bob, 2.5, 2.5, W);
      px(112, 95 + bob, K);
    }, K, 2);

    // 5. Hero rotating 6-band Archimedean woodcut spiral shell
    const scx = 60, scy = 64 + bob, sR = 33;
    part(() => {
      oval(scx, scy, sR, sR, (x, y) => {
        const dx = x - scx, dy = y - scy;
        const r = Math.hypot(dx, dy);
        if (r > 28.6) {
          const lit = (-0.5 * dx - 0.6 * dy) / sR;
          return lit > 0.25 ? W : (bayer(x, y) < 0.38 - lit * 0.25 ? K : W);
        }
        if (r < 4.8) return dy < 0 ? W : (bayer(x, y) < 0.45 ? K : W);
        const theta = Math.atan2(dy, dx) - shellRot;
        const spiralVal = (theta / (Math.PI * 2)) + r * 0.064;
        const wrapped = ((spiralVal % 1) + 1) % 1;
        const band = Math.floor(wrapped * 6) % 6;
        // Distinct 6-pattern monochrome textures so spiral rotation reads effortlessly!
        const lit = (-0.48 * dx - 0.58 * dy) / 29.0;
        if (lit > 0.68 && r < 26 && r > 9) return W;
        if (band === 0) return W;
        if (band === 1) return bayer(x, y) < 0.16 ? K : W;
        if (band === 2) return ((x + y) % 4 === 0) ? K : W;
        if (band === 3) return bayer(x, y) < 0.52 ? K : W;
        if (band === 4) return (((x + y) % 4 === 0) || ((x - y + 300) % 4 === 0)) ? K : W;
        return bayer(x, y) < 0.78 ? K : W;
      });
      // Bold continuous spiral divider seam following turn
      const steps = 140;
      for (let i = 10; i < steps; i++) {
        const t = i / steps;
        const rr = 4.5 + t * 24.0;
        const a = shellRot - (rr * 0.064) * Math.PI * 2;
        oval(scx + Math.cos(a) * rr, scy + Math.sin(a) * rr, 1.0, 1.0, K);
      }
      // Glossy top-left lacquer arc
      for (let i = 0; i < 14; i++) {
        const a = -2.55 + i * 0.085;
        oval(scx + Math.cos(a) * 21.5, scy + Math.sin(a) * 21.5, 1.4, 1.4, W);
      }
    }, K, 2);

    // 6. Chunky rolling red-style wooden wheels
    drawWheel(41, 121, shellRot);
    drawWheel(92, 121, shellRot);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_pull_snail_mono;
},
function(){
const rowing_ergometer_pull_mono = (() => {
  // 室内ローイングマシン　12fps・36コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      const v = typeof fn === "function" ? fn(i, j) : fn;
      if (v) px(i, j, v);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const val = typeof fn === "function" ? fn(x, y) : fn;
        if (val) px(x, y, val);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const val = typeof fn === "function" ? fn(x, y) : fn;
          if (val) px(x, y, val);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), y0 = Math.max(4, by0 - t);
    const x1 = Math.min(N - 5, bx1 + t), y1 = Math.min(N - 5, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let d = 1; d <= t && !hit; d++) {
          if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function scene(f) {
    const t = f / 36;
    const pull = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
    const fanAng = t * Math.PI * 2 * 3 + Math.sin(t * Math.PI * 2) * 1.1;

    // 1. Rear stabilizer foot & front forked support leg with caster wheel
    part(() => {
      poly([[124, 87], [135, 87], [140, 122], [129, 122]], (x, y) => {
        if (x < 129) return bayer(x, y) < 0.35 ? K : W;
        return bayer(x, y) < 0.8 ? K : W;
      });
      rect(122, 122, 22, 7, (x, y) => y <= 123 ? W : (bayer(x, y) < 0.78 ? K : W));
      // Front forked legs
      poly([[25, 122], [36, 89], [45, 89], [34, 122]], (x, y) => bayer(x, y) < (x < 33 ? 0.34 : 0.76) ? K : W);
      poly([[49, 91], [60, 91], [69, 122], [58, 122]], (x, y) => bayer(x, y) < (x < 57 ? 0.3 : 0.74) ? K : W);
      rect(18, 122, 58, 7, (x, y) => y <= 123 ? W : (bayer(x, y) < 0.82 ? K : W));
      oval(20, 127, 4.8, 4.8, (x, y) => y < 127 ? W : K);
      oval(62, 127, 4.0, 4.0, (x, y) => y < 127 ? W : K);
    }, K, 2);

    // 2. Long inclined slide monorail beam & footrest stretcher
    part(() => {
      poly([[49, 76], [138, 82], [138, 93], [49, 87]], (x, y) => {
        const topY = 76 + (x - 49) * (6 / 89);
        if (y - topY < 2.8) return W;
        if (y - topY < 5.0) return bayer(x, y) < 0.3 ? K : W;
        if (y - topY < 8.2) return ((x + y) % 4 === 0) ? K : (bayer(x, y) < 0.65 ? K : W);
        return K;
      });
      // Footrest plate with heel strap
      poly([[54, 76], [67, 76], [65, 96], [54, 92]], (x, y) => y <= 78 ? W : (bayer(x, y) < 0.72 ? K : W));
      seg(56, 80, 63, 89, W, 2.2);
      // Gliding rail glint synced with seat motion
      const glX = Math.round(62 + pull * 62);
      const glY = Math.round(76 + (glX - 49) * (6 / 89));
      rect(glX, glY, 8, 2, W);
    }, K, 2);

    // 3. LCD monitor arm & animated bar screen
    part(() => {
      poly([[42, 54], [54, 34], [60, 36], [49, 58]], (x, y) => x < 50 ? W : (bayer(x, y) < 0.78 ? K : W));
      poly([[51, 22], [74, 24], [71, 47], [49, 45]], (x, y) => y <= 25 ? W : (bayer(x, y) < 0.8 ? K : W));
      // Crisp display frame with animated rowing pace bars
      poly([[54, 27], [69, 29], [67, 42], [51, 40]], (x, y) => {
        const barH = Math.floor(pull * 6) + 2;
        if (x >= 55 && x <= 65 && ((x - 55) % 4 < 2) && y >= 40 - barH && y <= 38) return W;
        if (y <= 29) return W;
        return K;
      });
    }, K, 2);

    // 4. Chain drive line pulling from flywheel chute to handle
    const seatX = 74 + pull * 42;
    const seatY = 76 + (seatX - 49) * (6 / 89);
    const handleX = 65 + pull * 58;
    const handleY = 60 + Math.round((1 - pull) * 4.5);

    const csX = 56, csY = 69;
    const len = Math.max(1, Math.ceil(Math.hypot(handleX - csX, handleY - csY)));
    for (let i = 0; i <= len; i++) {
      const cx = csX + (handleX - csX) * (i / len);
      const cy = csY + (handleY - csY) * (i / len);
      const hi = (Math.floor(i / 2) + Math.floor(pull * 8)) % 2 === 0;
      px(cx, cy - 1, K);
      px(cx, cy, hi ? W : K);
      px(cx, cy + 1, K);
    }

    // 5. Large circular brushed-silver flywheel fan housing & spinning blades
    const fcx = 37, fcy = 76;
    part(() => {
      oval(fcx, fcy, 23.6, 23.6, (x, y) => {
        const dx = x - fcx, dy = y - fcy;
        const r = Math.hypot(dx, dy);
        if (r > 19.6) {
          const lit = (-0.5 * dx - 0.6 * dy) / 23.5;
          if (lit > 0.42) return W;
          return bayer(x, y) < 0.48 - lit * 0.35 ? K : W;
        }
        if (r > 7.2) {
          const a = Math.atan2(dy, dx) + fanAng;
          const blade = Math.sin(a * 6);
          if (blade > 0.32) return bayer(x, y) < 0.14 ? K : W;
          if (blade > -0.25) return bayer(x, y) < 0.56 ? K : W;
          return K;
        }
        return (dx < -1 && dy < -1) ? W : (bayer(x, y) < 0.48 ? K : W);
      });
      // Static radial protective cage ribs over spinning blades
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        seg(fcx + Math.cos(a) * 8.0, fcy + Math.sin(a) * 8.0, fcx + Math.cos(a) * 19.2, fcy + Math.sin(a) * 19.2, W, 1.5);
        seg(fcx + Math.cos(a) * 8.0, fcy + Math.sin(a) * 8.0 + 1.5, fcx + Math.cos(a) * 19.2, fcy + Math.sin(a) * 19.2 + 1.5, K, 1);
      }
      // Crisp specular highlight arc on upper-left outer rim
      for (let i = 0; i < 12; i++) {
        const a = -2.55 + i * 0.095;
        oval(fcx + Math.cos(a) * 21.4, fcy + Math.sin(a) * 21.4, 1.3, 1.3, W);
      }
      // Damper lever tab
      rect(16, 81, 4, 9, (x, y) => x < 18 ? W : K);
      // Chain sprocket exit chute
      rect(54, 67, 9, 7, (x, y) => y <= 69 ? W : (bayer(x, y) < 0.68 ? K : W));
    }, K, 2);

    // 6. Sliding ergonomic padded seat & roller carriage
    part(() => {
      rect(Math.round(seatX - 9), Math.round(seatY - 2), 18, 11, (x, y) => bayer(x, y) < 0.72 ? K : W);
      oval(seatX - 6, seatY + 7, 2.2, 2.2, W);
      oval(seatX + 6, seatY + 7, 2.2, 2.2, W);
      poly([
        [seatX - 13, seatY - 9], [seatX + 13, seatY - 9],
        [seatX + 11, seatY - 2], [seatX - 11, seatY - 2]
      ], (x, y) => y <= seatY - 7 ? W : (bayer(x, y) < 0.68 ? K : W));
    }, K, 2);

    // 7. Rowing T-handle pulled along chain line
    part(() => {
      seg(handleX, handleY, handleX + 4, handleY - 5, W, 2);
      seg(handleX, handleY, handleX + 4, handleY + 5, W, 2);
      rect(Math.round(handleX + 2), Math.round(handleY - 9), 7, 20, (x, y) => {
        if (x <= Math.round(handleX + 4)) return W;
        return ((x + y) % 3 === 0) ? W : K;
      });
    }, K, 2);

    // Subtle motion breeze ticks beside flywheel during active drive pull
    if (pull > 0.25 && pull < 0.78) {
      seg(11, 56, 15, 59, K, 1.5);
      seg(9, 66, 13, 66, K, 1.5);
    }
    // Crisp floor grounding shadow line
    seg(18, 131, 144, 131, K, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rowing_ergometer_pull_mono;
},
function(){
const dutch_wooden_clogs_mono = (() => {
  // チューリップ模様のオランダ木靴　12fps・36コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const val = typeof fn === "function" ? fn(x, y) : fn;
        if (val) px(x, y, val);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const val = typeof fn === "function" ? fn(x, y) : fn;
          if (val) px(x, y, val);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), y0 = Math.max(4, by0 - t);
    const x1 = Math.min(N - 5, bx1 + t), y1 = Math.min(N - 5, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let d = 1; d <= t && !hit; d++) {
          if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawClog(pivotX, pivotY, angle, flipX, darkBack) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    function xf(lx, ly) {
      const sx = flipX ? -lx : lx;
      return [pivotX + sx * ca - ly * sa, pivotY + sx * sa + ly * ca];
    }

    part(() => {
      const outline = [
        [-41, -25], [-21, -27], [-7, -20], [9, -9], [25, -7], [38, -14], [43, -11],
        [38, 2], [25, 14], [4, 18], [-27, 18], [-39, 11], [-43, -5]
      ].map(([x, y]) => xf(x, y));

      poly(outline, (x, y) => {
        const dx = x - pivotX, dy = y - pivotY;
        const rx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const lx = flipX ? -rx : rx;

        // Carved lower sole bevel shading
        if (ly > 12) return bayer(x, y) < (darkBack ? 0.65 : 0.44) ? K : W;
        if (ly > 7) return bayer(x, y) < (darkBack ? 0.36 : 0.2) ? K : W;

        // Painted Dutch tulip blossom, stem & arched leaves on vamp (clear 3-petal silhouette)
        const tx = lx - 11.0;
        const ty = ly + 1.5;
        // Slender stem with crisp white breathing gap
        if (Math.abs(tx) < 1.1 && ty >= 3.0 && ty <= 11.5) return K;
        // Twin graceful angled tulip leaves
        const lLeaf = Math.hypot((tx + 6.2) * 0.72 + (ty - 7.8) * 0.52, (ty - 7.8) * 1.1);
        const rLeaf = Math.hypot((tx - 6.2) * 0.72 - (ty - 7.8) * 0.52, (ty - 7.8) * 1.1);
        if (lLeaf < 3.4 && ty > 3.8 && ty < 11.6) return (lLeaf < 1.6 && ty < 7.6) ? W : K;
        if (rLeaf < 3.4 && ty > 3.8 && ty < 11.6) return (rLeaf < 1.6 && ty < 7.6) ? W : (bayer(x, y) < 0.8 ? K : W);
        // Distinct 3-petal tulip cup with crisp white V-notches between petals
        const cup = Math.hypot(tx * 0.82, (ty + 1.2) * 0.85);
        if (cup < 5.6 && ty < 3.8) {
          if (ty < -2.8 && Math.abs(tx + 2.4) < 1.15) return W;
          if (ty < -2.8 && Math.abs(tx - 2.4) < 1.15) return W;
          if (ty > -3.5 && ty < 1.6 && Math.abs(tx + 1.9) < 0.75) return W;
          if (ty > -3.5 && ty < 1.6 && Math.abs(tx - 1.9) < 0.75) return W;
          return ty > 0.5 ? (bayer(x, y) < 0.85 ? K : W) : K;
        }
        // Subtle tiny decorative dots framing ankle rim
        if (ly > -21 && ly < -17.5 && lx > -35 && lx < -12 && Math.round(lx + 40) % 9 < 3) return K;

        // Glossy bright yellow painted exterior (clean airy white with gentle curved contour shading)
        const baseD = darkBack ? 0.14 : 0.04;
        if (ly < -13 || (lx > 25 && ly < -5)) return W;
        return bayer(x, y) < baseD ? K : W;
      });

      // Carved dark hollow wooden ankle opening
      const opening = [
        [-36, -23], [-18, -24], [-9, -16], [-25, -13], [-37, -16]
      ].map(([x, y]) => xf(x, y));
      poly(opening, (x, y) => {
        const dx = x - pivotX, dy = y - pivotY;
        const ly = -dx * sa + dy * ca;
        if (ly < -18) return K;
        return (((x + y) % 3 === 0) || ((x - y + 300) % 5 === 0)) ? K : W;
      });

      // Glossy curved lacquer sheen line along instep
      const g1 = xf(19, -5.5), g2 = xf(32, -10.5);
      seg(g1[0], g1[1], g2[0], g2[1], W, 2.2);
      const h1 = xf(-31, -11), h2 = xf(-20, -9);
      seg(h1[0], h1[1], h2[0], h2[1], W, 1.5);
    }, K, 2);
  }

  function scene(f) {
    const ph = (f / 36) * Math.PI * 2;
    const bounceL = Math.max(0, Math.sin(ph));
    const bounceR = Math.max(0, Math.sin(ph + Math.PI));

    const yL = 63 - Math.round(bounceL * 13);
    const angL = -0.14 + Math.sin(ph) * 0.22;
    const yR = 102 - Math.round(bounceR * 13);
    const angR = 0.08 - Math.sin(ph) * 0.22;

    const xL = 64 - Math.round(Math.cos(ph) * 2.5);
    const xR = 92 + Math.round(Math.cos(ph) * 2.5);

    // Clatter tap impact marks when landing
    if (bounceL < 0.14) {
      seg(29, 85, 24, 80, K, 2);
      seg(100, 85, 105, 80, K, 2);
    }
    if (bounceR < 0.14) {
      seg(42, 130, 36, 125, K, 2);
      seg(127, 130, 133, 125, K, 2);
    }

    // Back-left clog (facing left)
    drawClog(xL, yL, angL, true, true);

    // Playful hop arc dashes beside bouncing upper clog
    if (bounceL > 0.7) {
      seg(22, 31, 29, 27, K, 2);
      seg(106, 29, 113, 25, K, 2);
    }

    // Front-right hero clog (facing right)
    drawClog(xR, yR, angR, false, false);

    if (bounceR > 0.65) {
      seg(130, 89, 138, 84, K, 2);
      oval(138, 94, 1.5, 1.5, K);
    }

    // Crisp cross-hatched oval drop shadow grounding pair
    oval(78, 137, 37, 4.5, (x, y) => bayer(x, y) < 0.78 ? K : W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dutch_wooden_clogs_mono;
},
function(){
const rooibos_red_glass_mono = (() => {
  // ルイボスティーの耐熱ガラス杯　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const val = typeof fn === "function" ? fn(x, y) : fn;
        if (val) px(x, y, val);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), y0 = Math.max(4, by0 - t);
    const x1 = Math.min(N - 5, bx1 + t), y1 = Math.min(N - 5, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let d = 1; d <= t && !hit; d++) {
          if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function steamWisp(bx, by, h, f, seed) {
    const ph = (f / 48) * Math.PI * 2;
    const pts = [];
    for (let k = 0; k < h; k++) {
      const m = (k - Math.floor(f * 1.1) + seed * 15 + 96) % 30;
      if (m >= 22) continue;
      const sway = Math.sin(k * 0.16 - ph + seed * 1.9) * (4.0 + k * 0.16);
      pts.push([Math.round(bx + sway), by - k, k < h - 8]);
    }
    // Clean black ink rim around airy white steam wisps
    for (const [x, y, wide] of pts) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= (wide ? 4 : 2); dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 8 && ny >= 8 && nx <= N - 9 && ny <= N - 9 && !main[ny * N + nx]) main[ny * N + nx] = K;
      }
    }
    for (const [x, y, wide] of pts) {
      px(x, y, W); px(x + 1, y, W);
      if (wide) px(x + 2, y, W);
    }
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const ripple = Math.sin(ph * 2);

    // 1. Curved clear glass C-handle on right
    part(() => {
      const cx = 100, cy = 94;
      for (let y = 62; y <= 122; y++) {
        for (let x = 99; x <= 130; x++) {
          const dx = (x - cx) / 25.5;
          const dy = (y - cy) / 23.0;
          const d = Math.hypot(dx, dy);
          if (d >= 0.62 && d <= 1.0 && x >= 100) {
            if (d > 0.85 && y < 104) px(x, y, W);
            else if (d < 0.72) px(x, y, bayer(x, y) < 0.78 ? K : W);
            else if (y > 106) px(x, y, bayer(x, y) < 0.42 ? K : W);
            else px(x, y, bayer(x, y) < 0.14 ? K : W);
          }
        }
      }
      seg(117, 76, 123, 88, W, 2.5);
    }, K, 2);

    // 2. Clear borosilicate glass mug & glowing ruby-amber rooibos tea
    part(() => {
      const cx = 69.5;
      for (let y = 55; y <= 135; y++) {
        const t = (y - 55) / 80;
        const halfW = t < 0.78 ? 36 - t * 3.2 : 33.5 - Math.pow((t - 0.78) / 0.22, 1.8) * 8.0;
        const xL = Math.round(cx - halfW), xR = Math.round(cx + halfW);

        for (let x = xL; x <= xR; x++) {
          const u = (x - cx) / halfW;
          // Thick solid glass base refracting luminous amber band
          if (y >= 123) {
            if (y === 123 || y >= 133) px(x, y, bayer(x, y) < 0.55 ? K : W);
            else if (Math.abs(u) < 0.56) px(x, y, bayer(x, y) < 0.22 ? K : W);
            else if (u < -0.68) px(x, y, W);
            else px(x, y, bayer(x, y) < 0.35 ? K : W);
            continue;
          }
          // Outer clear glass wall thickness
          if (x <= xL + 4 || x >= xR - 4) {
            px(x, y, x <= xL + 3 ? W : (x >= xR - 1 ? K : (bayer(x, y) < 0.24 ? K : W)));
            continue;
          }
          // Clear upper air band above tea meniscus
          if (y < 66) {
            px(x, y, u < -0.45 ? W : (bayer(x, y) < (u > 0.55 ? 0.32 : 0.1) ? K : W));
            continue;
          }
          // Luminous ruby-amber tea interior rendered with rich woodcut gradation
          const lT = (y - 66) / 57;
          const coreGlow = Math.exp(-Math.pow((u + 0.12) * 2.1, 2) - Math.pow((lT - 0.42) * 2.4, 2));
          let d = 0.52 - coreGlow * 0.54 + lT * 0.3 + Math.abs(u) * 0.18;
          // Subtle right internal bounce highlight
          if (u > 0.72 && lT > 0.2 && lT < 0.75) d -= 0.24;
          // Gentle horizontal liquid cross-hatch in deeper lower ruby body
          const hatch = (lT > 0.62 && y % 4 === 0 && bayer(x, y) < 0.72);
          px(x, y, hatch || bayer(x, y) < d ? K : W);
        }
      }

      // Settled rooibos needle leaves resting at bottom
      seg(48, 120, 60, 117, K, 2); seg(53, 120, 57, 115, K, 1.5);
      seg(73, 121, 86, 117, K, 2); seg(80, 120, 84, 122, K, 1.5);

      // Luminous top elliptical tea surface meniscus
      oval(cx, 67, 31.5, 7.6, (x, y) => {
        const dx = (x - cx) / 31.5, dy = (y - 67) / 7.6;
        const sh = Math.sin(x * 0.18 + ph * 2);
        if (Math.abs(dy) > 0.68 && dy < 0) return W;
        if (dx < -0.3 && dy < 0.2) return W;
        if (sh > 0.62 && Math.abs(dx) < 0.62 && dy > -0.25 && dy < 0.45) return W;
        return bayer(x, y) < (dy > 0.35 ? 0.3 : 0.12) ? K : W;
      });

      // Floating delicate rooibos needle twig swaying gently
      const twX = 70 + ripple * 2.2, twY = 67;
      seg(twX - 11, twY + 2, twX + 9, twY - 2, K, 2);
      seg(twX - 4, twY, twX - 9, twY - 4, K, 1.5);
      seg(twX + 2, twY, twX + 7, twY + 2, K, 1.5);
      oval(twX + 5, twY - 4, 1.4, 1.4, K);

      // Open elliptical top glass rim lip
      for (let i = 0; i < 140; i++) {
        const a = (i / 140) * Math.PI * 2;
        const rx = cx + Math.cos(a) * 35.5;
        const ry = 56 + Math.sin(a) * 8.2;
        oval(rx, ry, 1.5, 1.5, Math.sin(a) > 0.2 ? W : (bayer(Math.round(rx), Math.round(ry)) < 0.25 ? K : W));
        px(rx, ry - 2.5, K);
      }

      // Crisp vertical borosilicate glass specular highlights down left curve
      seg(41, 71, 43, 120, W, 3.0);
      seg(48, 78, 50, 108, W, 1.5);
      // Surface glint pulse
      if ((f % 24) < 10) {
        seg(54, 65, 58, 65, W, 2);
      }
      // Ground shadow under glass base
      seg(48, 136, 91, 136, K, 2);
    }, K, 2);

    // 3. Soft curling black-rimmed white steam wisps ascending above mug
    steamWisp(52, 46, 30, f, 0);
    steamWisp(70, 44, 33, f, 1);
    steamWisp(86, 46, 28, f, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rooibos_red_glass_mono;
},
function(){
const amber_insect_pendant_mono = (() => {
  // 琥珀と羽虫の雫ペンダント　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const r = Math.floor(w * 0.5);
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= (w * 0.55) * (w * 0.55)) px(x + dx, y + dy, c);
        }
      }
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), y0 = Math.max(4, by0 - t);
    const x1 = Math.min(N - 5, bx1 + t), y1 = Math.min(N - 5, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let d = 1; d <= t && !hit; d++) {
          if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const c = Math.max(1, Math.floor(r / 3));
      for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) {
        if (Math.abs(i) + Math.abs(j) <= c + 1) px(cx + i, cy + j, W);
      }
    }, K, 1);
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.14;
    const pivotX = 78, pivotY = 14;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const luster = Math.sin(ph * 2) * 19;

    function toS(lx, ly) {
      return [pivotX + lx * ca - ly * sa, pivotY + lx * sa + ly * ca];
    }

    // 1. Lush teardrop amber stone & fossilized winged insect
    part(() => {
      for (let ly = 29; ly <= 125; ly += 0.9) {
        const t = (ly - 29) / 96;
        const halfW = 38 * Math.pow(t, 0.62) * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.64) / 0.36, 2) * (t > 0.64 ? 1 : 0)));
        if (halfW < 0.8) continue;
        for (let lx = -Math.ceil(halfW); lx <= Math.ceil(halfW); lx += 0.9) {
          const u = lx / Math.max(0.5, halfW);
          if (Math.abs(u) > 1.0) continue;
          const edge = Math.min(1 - Math.abs(u), Math.min(t * 2.5, (1 - t) * 3.0));
          const lit = (-0.42 * u - 0.48 * (t - 0.55) + 0.55 * edge);
          const wave = Math.exp(-Math.pow((lx + (ly - 78) * 0.7 - luster) / 12, 2));
          const [sx, sy] = toS(lx, ly);
          const ix = Math.round(sx), iy = Math.round(sy);

          // Rich translucent dome refraction: stippled cognac edge -> halftone honey -> bright core glow
          let d = 0.62 - lit * 0.72 - wave * 0.38;
          if (edge < 0.14) d = (u < 0 && t < 0.6) ? 0.28 : 0.74;
          else if (edge < 0.28) d += 0.12;
          // Bright luminous halo glowing behind the insect
          const inDist = Math.hypot(lx * 0.9, (ly - 86) * 0.85);
          if (inDist < 17) d -= (17 - inDist) * 0.04;
          // Glossy curved left specular highlight ribbon
          if (u > -0.78 && u < -0.35 && t > 0.32 && t < 0.62 && Math.abs(u + 0.56) < 0.15) {
            px(ix, iy, W);
            continue;
          }
          // Tiny trapped natural air bubbles
          if (Math.hypot(lx - 18, ly - 71) < 2.2 || Math.hypot(lx + 16, ly - 105) < 2.0) {
            px(ix, iy, W);
            continue;
          }
          px(ix, iy, bayer(ix, iy) < d ? K : W);
        }
      }

      // Ancient winged insect fossilized diagonally inside amber center
      const icx = 0, icy = 86;
      const wingL = [[-4, -4], [-21, -14], [-23, -5], [-16, 0], [-4, 0]];
      const wingR = [[2, -4], [18, -16], [21, -7], [14, -2], [2, 0]];
      for (const wp of [wingL, wingR]) {
        for (let y = -16; y <= 2; y++) {
          for (let x = -23; x <= 21; x++) {
            let inside = false;
            for (let i = 0, j = wp.length - 1; i < wp.length; j = i++) {
              const a = wp[i], b = wp[j];
              if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
            }
            if (inside) {
              const [sx, sy] = toS(icx + x, icy + y);
              const ix = Math.round(sx), iy = Math.round(sy);
              // Translucent gossamer veins drawn over crisp bright wings
              const vein = ((x + y * 2) % 6 === 0);
              px(ix, iy, vein ? K : (bayer(ix, iy) < 0.1 ? K : W));
            }
          }
        }
        // Crisp black ink wing edges
        for (let i = 0; i < wp.length; i++) {
          const p0 = toS(icx + wp[i][0], icy + wp[i][1]);
          const p1 = toS(icx + wp[(i + 1) % wp.length][0], icy + wp[(i + 1) % wp.length][1]);
          seg(p0[0], p0[1], p1[0], p1[1], K, 1.4);
        }
      }
      // Slender prehistoric legs
      const legs = [
        [[-2, 2], [-11, 9], [-16, 16]],
        [[2, 2], [11, 9], [16, 16]],
        [[-2, 0], [-14, 5]],
        [[2, 0], [14, 5]],
        [[-2, -5], [-9, -11]],
        [[2, -5], [9, -11]]
      ];
      for (const leg of legs) {
        for (let i = 1; i < leg.length; i++) {
          const p0 = toS(icx + leg[i - 1][0], icy + leg[i - 1][1]);
          const p1 = toS(icx + leg[i][0], icy + leg[i][1]);
          seg(p0[0], p0[1], p1[0], p1[1], K, 1.8);
        }
      }
      // Segmented dark insect body (head, thorax, tapered abdomen)
      for (let i = -7; i <= 16; i += 0.8) {
        const w = i < -2 ? 2.6 : (i < 5 ? 4.0 : (i < 13 ? 3.0 : 1.5));
        const ox = i * 0.2;
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx += 0.8) {
          if (Math.abs(dx) <= w) {
            const [sx, sy] = toS(icx + ox + dx, icy + i);
            px(sx, sy, (Math.round(i) % 4 === 0 && Math.abs(dx) < 1.1) ? W : K);
          }
        }
      }
      // Extra specular gleam dot
      const gl = toS(-19, 66);
      seg(gl[0], gl[1], gl[0] - 2, gl[1] + 2, W, 2.5);
    }, K, 2);

    // 2. Ornate sterling silver eyelet loop & teardrop cap
    part(() => {
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2;
        const [sx, sy] = toS(Math.cos(a) * 7.2, 7.2 + Math.sin(a) * 7.2);
        seg(sx, sy, sx, sy, Math.sin(a) < 0.1 && Math.cos(a) < 0.1 ? W : K, 2.8);
      }
      for (let ly = 16; ly <= 39; ly++) {
        const hw = ly < 25 ? 4.8 : 4.8 + (ly - 23) * 1.12;
        for (let lx = -Math.ceil(hw); lx <= Math.ceil(hw); lx += 0.8) {
          if (Math.abs(lx) > hw) continue;
          const [sx, sy] = toS(lx, ly);
          const u = lx / Math.max(1, hw);
          px(sx, sy, u < -0.25 ? W : (bayer(Math.round(sx), Math.round(sy)) < (u > 0.35 ? 0.68 : 0.22) ? K : W));
        }
      }
      // Delicate side prong curls hugging amber shoulder
      const pL = toS(-11.2, 42.5), pR = toS(11.2, 42.5);
      const qL = toS(-8.5, 36), qR = toS(8.5, 36);
      seg(qL[0], qL[1], pL[0], pL[1], W, 2.0);
      seg(qR[0], qR[1], pR[0], pR[1], K, 2.0);
    }, K, 2);

    // Winking golden-style sparkles
    const sp1 = [0, 3, 6, 8, 6, 3, 0, 0][Math.floor(((f + 4) % 48) / 6)];
    if (sp1 > 0) {
      const p = toS(-21, 61);
      star(p[0], p[1], sp1);
    }
    const sp2 = [0, 0, 3, 6, 3, 0, 0, 0][Math.floor(((f + 26) % 48) / 6)];
    if (sp2 > 0) {
      const p = toS(25, 100);
      star(p[0], p[1], sp2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amber_insect_pendant_mono;
},
function(){
const azurite_deep_mineral_mono = (() => {
  // 藍銅鉱の原石塊　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const val = typeof fn === "function" ? fn(x, y) : fn;
          if (val) px(x, y, val);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const r = Math.floor(w * 0.5);
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) px(x + dx, y + dy, c);
      }
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), y0 = Math.max(4, by0 - t);
    const x1 = Math.min(N - 5, bx1 + t), y1 = Math.min(N - 5, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let d = 1; d <= t && !hit; d++) {
          if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const c = Math.max(1, Math.floor(r / 3));
      for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) {
        if (Math.abs(i) + Math.abs(j) <= c + 1) px(cx + i, cy + j, W);
      }
    }, K, 1);
  }

  function crystal(ptsLeft, ptsRight, ridgeTop, ridgeBot, sweep) {
    // Sunlit left prismatic face: crisp white/light halftone + sharp diagonal glint streak
    poly([...ptsLeft, ridgeBot, ridgeTop], (x, y) => {
      const band = Math.abs((x * 0.8 + y * 0.9) - sweep);
      if (band < 3.6) return W;
      if (band < 5.8) return ((x + y) & 1) ? K : W;
      const t = (y - ridgeTop[1]) / Math.max(1, ridgeBot[1] - ridgeTop[1]);
      return bayer(x, y) < (0.12 + t * 0.28) ? K : W;
    });
    // Velvety deep-ultramarine shadow face: heavy diagonal engraving hatch + halftone
    poly([ridgeTop, ridgeBot, ...ptsRight], (x, y) => {
      const band = Math.abs((x * 0.8 + y * 0.9) - sweep);
      if (band < 2.6 && y < 88) return W;
      const t = (y - ridgeTop[1]) / Math.max(1, ridgeBot[1] - ridgeTop[1]);
      const hatch = ((x + y) % 4 === 0) || (t > 0.65 && (x - y + 300) % 5 === 0);
      return hatch || bayer(x, y) < (0.45 + t * 0.28) ? K : W;
    });
    // Razor-sharp white ridge separating monoclinic crystal faces
    seg(ridgeTop[0], ridgeTop[1], ridgeBot[0], ridgeBot[1], W, 2.2);
    seg(ridgeTop[0] + 2, ridgeTop[1], ridgeBot[0] + 2, ridgeBot[1], K, 1);
  }

  function scene(f) {
    const ph = f / 48;
    const sweep1 = 42 + ph * 188;
    const sweep2 = ((ph + 0.45) % 1) * 188 + 38;

    // 1. Rear tall azurite prism cluster
    part(() => {
      crystal([[85, 60], [89, 101]], [[117, 78], [119, 37]], [108, 25], [101, 99], sweep2);
      crystal([[25, 62], [34, 101]], [[57, 99], [50, 53]], [34, 44], [46, 101], sweep1 - 28);
    }, K, 2);

    // 2. Central towering chisel-terminated azurite crystal
    part(() => {
      poly([[50, 32], [69, 16], [87, 28], [73, 44]], (x, y) => {
        const b = Math.abs((x + y) - sweep1);
        if (b < 4.5) return W;
        return x < 71 ? (bayer(x, y) < 0.08 ? K : W) : (bayer(x, y) < 0.42 ? K : W);
      });
      crystal([[50, 32], [55, 103]], [[92, 101], [87, 28]], [73, 44], [76, 103], sweep1);
      // Horizontal stepped crystal growth striations
      seg(55, 55, 71, 62, K, 1.5);
      seg(57, 78, 73, 85, K, 1.5);
    }, K, 2);

    // 3. Craggy angular grey host matrix rock block with winding pale malachite vein
    part(() => {
      poly([
        [16, 103], [32, 80], [62, 82], [96, 78], [131, 87],
        [138, 112], [119, 135], [73, 140], [30, 135], [16, 119]
      ], (x, y) => {
        if (y > 127) return bayer(x, y) < 0.72 ? K : W;
        if (y < 94 && x < 64) return bayer(x, y) < 0.14 ? K : W;
        if (y < 98 && x < 110) return bayer(x, y) < 0.28 ? K : W;
        if (x > 115 || y > 118) return bayer(x, y) < 0.56 ? K : W;
        const grit = ((x * 5 + y * 11) % 13 === 0);
        return grit || bayer(x, y) < 0.36 ? K : W;
      });
      // Angular rock plane fractures
      seg(32, 80, 50, 105, K, 2);
      seg(50, 105, 83, 112, K, 2.2);
      seg(83, 112, 131, 101, K, 1.8);
      seg(23, 108, 50, 105, W, 2);
      // Winding bright mineral vein threading through dark rock matrix
      const vein = [[39, 112], [50, 117], [64, 112], [80, 121], [96, 117], [110, 124]];
      for (let i = 1; i < vein.length; i++) {
        seg(vein[i - 1][0], vein[i - 1][1], vein[i][0], vein[i][1], K, 5.2);
      }
      for (let i = 1; i < vein.length; i++) {
        seg(vein[i - 1][0], vein[i - 1][1], vein[i][0], vein[i][1], W, 2.4);
      }
      const gv = Math.floor(f / 8) % vein.length;
      seg(vein[gv][0] - 1, vein[gv][1], vein[gv][0] + 1, vein[gv][1], W, 3.6);
      // Secondary pale mineral patch near right base
      poly([[105, 94], [119, 92], [124, 103], [108, 103]], (x, y) => ((x + y) % 3 === 0) ? K : W);
    }, K, 2);

    // 4. Foreground jutting smaller azurite crystals
    part(() => {
      crystal([[30, 89], [37, 110]], [[60, 105], [53, 78]], [41, 71], [48, 108], sweep2 + 18);
      crystal([[83, 85], [87, 110]], [[117, 105], [117, 76]], [103, 66], [101, 108], sweep1 + 32);
      crystal([[62, 96], [66, 112]], [[83, 110], [80, 89]], [71, 82], [73, 112], sweep2);
    }, K, 2);

    // Sharp crystal termination sparkles
    const sp1 = [0, 3, 6, 9, 6, 3, 0, 0][Math.floor(((f + 4) % 48) / 6)];
    if (sp1 > 0) star(69, 18, sp1);
    const sp2 = [0, 0, 3, 6, 3, 0, 0, 0][Math.floor(((f + 22) % 48) / 6)];
    if (sp2 > 0) star(108, 30, sp2);
    const sp3 = [0, 3, 6, 3, 0, 0, 0, 0][Math.floor(((f + 36) % 48) / 6)];
    if (sp3 > 0) star(41, 73, sp3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return azurite_deep_mineral_mono;
},
function(){
const english_horn_cor_anglais_mono = (() => {
  // コールアングレ（イングリッシュホルン）　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const val = typeof fn === "function" ? fn(x, y) : fn;
        if (val) px(x, y, val);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), y0 = Math.max(4, by0 - t);
    const x1 = Math.min(N - 5, bx1 + t), y1 = Math.min(N - 5, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let d = 1; d <= t && !hit; d++) {
          if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawNote(nx, ny, doubleNote) {
    part(() => {
      oval(nx, ny, 5.2, 4.0, W);
      seg(nx + 4.5, ny, nx + 4.5, ny - 14, W, 2.2);
      if (doubleNote) {
        oval(nx + 13.5, ny - 2, 4.8, 3.6, W);
        seg(nx + 18, ny - 2, nx + 18, ny - 16, W, 2.2);
        seg(nx + 4.5, ny - 14, nx + 18, ny - 16, W, 3.2);
      } else {
        seg(nx + 4.5, ny - 14, nx + 12, ny - 9, W, 3.0);
        seg(nx + 7, ny - 11, nx + 12, ny - 4, W, 2.2);
      }
    }, K, 2);
  }

  function scene(f) {
    const sheenT = f / 48;

    // 1. Curved silver S-shaped bocal tube & cane double reed
    part(() => {
      const bocal = [
        [20, 56], [22, 47], [27, 40], [34, 42], [41, 49], [48, 58]
      ];
      for (let i = 1; i < bocal.length; i++) {
        seg(bocal[i - 1][0], bocal[i - 1][1], bocal[i][0], bocal[i][1], K, 4.2);
        seg(bocal[i - 1][0], bocal[i - 1][1] - 1.2, bocal[i][0], bocal[i][1] - 1.2, W, 2.0);
      }
      // Cork collar & flat pinched double reed
      seg(18, 58, 20, 54, (x, y) => bayer(x, y) < 0.35 ? K : W, 4.0);
      seg(16, 65, 18, 58, W, 3.4);
      px(16, 63, K);
    }, K, 2);

    // 2. Tapered grenadilla blackwood body & iconic pear-shaped bell
    part(() => {
      const x0 = 47, y0 = 56, x1 = 105, y1 = 107;
      const dx = x1 - x0, dy = y1 - y0;
      const L = Math.hypot(dx, dy);
      const ux = dx / L, uy = dy / L;
      const nx = uy, ny = -ux;

      for (let i = 0; i <= Math.ceil(L * 1.5); i++) {
        const t = i / (L * 1.5);
        const cx = x0 + dx * t;
        const cy = y0 + dy * t;
        const halfW = 6.0 + t * 4.0;
        for (let k = -Math.ceil(halfW); k <= Math.ceil(halfW); k += 0.65) {
          const sx = cx + nx * k;
          const sy = cy + ny * k;
          const u = k / halfW;
          const sheen = Math.abs(t - sheenT) < 0.08;
          const ix = Math.round(sx), iy = Math.round(sy);
          // Rich ebony sheen: crisp glossy white upper spine, deep textured cross-hatch underside
          if (u > 0.56) px(ix, iy, sheen ? W : (bayer(ix, iy) < 0.14 ? K : W));
          else if (u > 0.2) px(ix, iy, sheen ? W : (bayer(ix, iy) < 0.5 ? K : W));
          else px(ix, iy, ((ix + iy) % 5 === 0) ? W : K);
        }
      }

      // Upper cork joint & silver ferrule ring
      for (let k = -6.8; k <= 6.8; k += 0.6) {
        px(48 + nx * k, 57 + ny * k, k > 0 ? W : (bayer(Math.round(48 + nx * k), Math.round(57 + ny * k)) < 0.45 ? K : W));
        px(50 + nx * k, 59 + ny * k, k > 0 ? W : K);
      }

      // Iconic bulbous pear-shaped wooden bell (Liebesfuss)
      const bX = 105, bY = 107;
      for (let i = 0; i <= 54; i++) {
        const t = i / 54;
        const cx = bX + ux * (t * 29);
        const cy = bY + uy * (t * 29);
        const bulb = Math.sin(Math.pow(t, 0.85) * Math.PI);
        const halfW = 9.0 + bulb * 8.4 - (t > 0.7 ? (t - 0.7) * 10.6 : 0);
        for (let k = -Math.ceil(halfW); k <= Math.ceil(halfW); k += 0.65) {
          const sx = cx + nx * k;
          const sy = cy + ny * k;
          const u = k / Math.max(0.5, halfW);
          const ix = Math.round(sx), iy = Math.round(sy);
          const sheen = Math.abs((0.75 + t * 0.25) - sheenT) < 0.1;
          if (t < 0.12 || t > 0.92) {
            px(ix, iy, u > 0.15 ? W : (bayer(ix, iy) < 0.58 ? K : W));
          } else {
            if (u > 0.48 && t > 0.22 && t < 0.78) px(ix, iy, W);
            else if (u > 0.18) px(ix, iy, sheen ? W : (bayer(ix, iy) < 0.36 ? K : W));
            else px(ix, iy, ((ix + iy) % 6 === 0 && u > -0.3) ? W : K);
          }
        }
      }
      // Hollow bore ellipse facing lower-right corner
      oval(126.5, 126.5, 5.0, 6.8, K);
    }, K, 2);

    // 3. Delicate silver keywork rod & raised cup keys popping cleanly off ebony
    part(() => {
      seg(56, 56, 100, 96, W, 2.2);
      const keys = [
        [56, 62], [65, 70], [74, 78], [83, 86], [92, 94]
      ];
      for (let i = 0; i < keys.length; i++) {
        const [kx, ky] = keys[i];
        oval(kx + 2, ky - 1, 2.8, 2.8, (x, y) => y < ky - 1 ? W : (bayer(x, y) < 0.25 ? K : W));
        if (i === 1 || i === 3) {
          seg(kx - 3.5, ky + 3.5, kx - 7, ky + 7, W, 2.0);
        }
      }
      seg(100, 98, 109, 107, W, 2.0);
    }, K, 1);

    // 4. Floating white musical notes rising gently from mouthpiece area
    const t1 = ((f / 48) + 0.0) % 1;
    const n1x = 40 + t1 * 42 + Math.sin(t1 * Math.PI * 2) * 5;
    const n1y = 48 - t1 * 15;
    if (n1y >= 26 && n1x <= 108) drawNote(n1x, n1y, false);

    const t2 = ((f / 48) + 0.52) % 1;
    const n2x = 34 + t2 * 50 + Math.cos(t2 * Math.PI * 2) * 4.5;
    const n2y = 52 - t2 * 18;
    if (n2y >= 26 && n2x <= 112) drawNote(n2x, n2y, true);

    // Tiny light motes rising from reed
    for (let i = 0; i < 4; i++) {
      const mt = ((f / 48) + i * 0.25) % 1;
      const mx = Math.round(29 + mt * 40 + Math.sin(mt * 8 + i) * 4.5);
      const my = Math.round(54 - mt * 23);
      if (my >= 24 && my <= 58) {
        px(mx, my, W);
        px(mx + 1, my, K);
        px(mx, my + 1, K);
      }
    }
    // Pulsing bell curve glint
    if ((f % 24) < 8) {
      seg(115, 114, 119, 117, W, 2.5);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return english_horn_cor_anglais_mono;
},
function(){
const citrus_zester_grater_mono = (() => {
  // 柑橘のゼスター削り　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const val = typeof fn === "function" ? fn(x, y) : fn;
        if (val) px(x, y, val);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), y0 = Math.max(4, by0 - t);
    const x1 = Math.min(N - 5, bx1 + t), y1 = Math.min(N - 5, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let d = 1; d <= t && !hit; d++) {
          if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const c = Math.max(1, Math.floor(r / 3));
      for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) {
        if (Math.abs(i) + Math.abs(j) <= c + 1) px(cx + i, cy + j, W);
      }
    }, K, 1);
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const sheenT = f / 48;

    // Diagonal orientation: rounded pommel bottom-left (25, 130) -> tip top-right (119, 36)
    const x0 = 25, y0 = 130, x1 = 119, y1 = 36;
    const dx = x1 - x0, dy = y1 - y0;
    const L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L;
    const nx = uy, ny = -ux;

    // 1. Sunny ergonomic wooden handle (airy bright white top + woodgrain lines + lower stipple)
    part(() => {
      for (let i = 0; i <= 92; i++) {
        const t = i / 92;
        const pos = t * 58;
        const cx = x0 + ux * pos;
        const cy = y0 + uy * pos;
        const halfW = t < 0.16 ? 5.5 + Math.sin((t / 0.16) * Math.PI * 0.5) * 6.0 :
                      11.5 + Math.sin(((t - 0.16) / 0.84) * Math.PI) * 1.8 - t * 3.2;
        for (let k = -Math.ceil(halfW); k <= Math.ceil(halfW); k += 0.65) {
          const sx = cx + nx * k;
          const sy = cy + ny * k;
          const u = k / Math.max(0.5, halfW);
          const ix = Math.round(sx), iy = Math.round(sy);
          const grain = Math.sin(t * 24 + u * 2.8) > 0.78;
          const gloss = Math.abs(t - sheenT) < 0.08;
          if (u > 0.45) px(ix, iy, W);
          else if (u > 0.05) px(ix, iy, gloss ? W : (grain ? K : (bayer(ix, iy) < 0.08 ? K : W)));
          else if (u > -0.42) px(ix, iy, grain ? K : (bayer(ix, iy) < 0.25 ? K : W));
          else px(ix, iy, bayer(ix, iy) < 0.62 ? K : W);
        }
      }
      // Hanging eyelet hole punched in handle pommel
      const hx = x0 + ux * 10.5, hy = y0 + uy * 10.5;
      oval(hx, hy, 3.2, 3.2, K);
      px(hx, hy, W);
    }, K, 2);

    // 2. Chrome bolster ferrule collar
    part(() => {
      for (let i = 0; i <= 22; i++) {
        const pos = 57 + i * 0.56;
        const cx = x0 + ux * pos;
        const cy = y0 + uy * pos;
        const halfW = 8.6 - i * 0.14;
        for (let k = -Math.ceil(halfW); k <= Math.ceil(halfW); k += 0.6) {
          const u = k / halfW;
          const ix = Math.round(cx + nx * k), iy = Math.round(cy + ny * k);
          px(ix, iy, u > 0.28 ? W : (bayer(ix, iy) < (u > -0.22 ? 0.3 : 0.82) ? K : W));
        }
      }
    }, K, 2);

    // 3. Brushed stainless steel neck & flat 5-hole cutting head
    part(() => {
      for (let i = 0; i <= 106; i++) {
        const t = i / 106;
        const pos = 68 + t * 64;
        const cx = x0 + ux * pos;
        const cy = y0 + uy * pos;
        const halfW = t < 0.42 ? 4.2 :
                      t < 0.88 ? 4.2 + Math.sin(((t - 0.42) / 0.46) * Math.PI * 0.5) * 10.0 :
                      14.2 * Math.cos(((t - 0.88) / 0.12) * Math.PI * 0.46);
        for (let k = -Math.ceil(halfW); k <= Math.ceil(halfW); k += 0.6) {
          const u = k / Math.max(0.5, halfW);
          const ix = Math.round(cx + nx * k), iy = Math.round(cy + ny * k);
          const gloss = Math.abs((0.5 + t * 0.5) - sheenT) < 0.08;
          if (t >= 0.45 && Math.abs(u) < 0.72) {
            if (gloss) px(ix, iy, W);
            else px(ix, iy, ((ix - iy + 300) % 7 === 0 && u < 0.1) ? K : (bayer(ix, iy) < (u < -0.35 ? 0.34 : 0.08) ? K : W));
          } else {
            px(ix, iy, u > 0.3 ? W : (bayer(ix, iy) < (u > -0.2 ? 0.28 : 0.78) ? K : W));
          }
        }
      }
      // Iconic FIVE crisp circular zesting holes across blade head
      const tipPos = 116;
      const tcx = x0 + ux * tipPos;
      const tcy = y0 + uy * tipPos;
      for (let h = -2; h <= 2; h++) {
        const hx = Math.round(tcx + nx * (h * 5.6));
        const hy = Math.round(tcy + ny * (h * 5.6));
        oval(hx, hy, 2.6, 2.6, W);
        oval(hx, hy, 1.5, 1.5, K);
      }
      // Subtle tooth groove bar behind holes
      const barPos = 109;
      seg(
        x0 + ux * barPos + nx * 9.5, y0 + uy * barPos + ny * 9.5,
        x0 + ux * barPos - nx * 9.5, y0 + uy * barPos - ny * 9.5,
        K, 1.5
      );
    }, K, 2);

    // 4. Playful dancing spiral lemon peel zest curl popping off tip
    const bounce = Math.sin(ph * 2) * 3.6;
    const twist = Math.cos(ph * 2) * 0.28;
    part(() => {
      const ox = 119, oy = 39 + bounce * 0.35;
      const steps = 86;
      for (let i = 0; i < steps; i++) {
        const t = i / steps;
        const a = t * Math.PI * 2.7 + twist;
        const r = 4.2 + t * 12.2;
        const sx = ox + t * 16.5 + Math.cos(a) * r * 0.78;
        const sy = oy - t * 16.5 + Math.sin(a) * r * 0.62 + bounce * t;
        const thick = 2.8 - t * 0.85;
        oval(sx, sy, thick, thick, (x, y) => {
          if (Math.sin(a) > 0.35) return W;
          return bayer(x, y) < (y < sy ? 0.06 : 0.26) ? K : W;
        });
      }
      // Secondary fluttering curl beside tip
      seg(124, 43 + bounce * 0.5, 131, 37 + bounce * 0.6, W, 2.2);
      px(133, 35 + bounce * 0.6, W);
    }, K, 2);

    // Fresh bright citrus oil-mist sparkles
    const sp1 = [0, 3, 6, 3, 0, 0, 0, 0][Math.floor(((f + 4) % 48) / 6)];
    if (sp1 > 0) star(107, 29, sp1);
    const sp2 = [0, 3, 6, 8, 6, 3, 0, 0][Math.floor(((f + 26) % 48) / 6)];
    if (sp2 > 0) star(132, 20, sp2);
    for (let i = 0; i < 3; i++) {
      const k = (f + i * 16) % 48;
      if (k < 18) {
        const dx2 = Math.round(118 + k * 0.95 + (i - 1) * 7);
        const dy2 = Math.round(25 - k * 0.52 + (i % 2) * 7);
        if (dx2 < 144 && dy2 > 10) {
          px(dx2, dy2, W);
          px(dx2 + 1, dy2, K);
          px(dx2, dy2 + 1, K);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return citrus_zester_grater_mono;
},
function(){
const fx_comet_tail_arc_mono = (() => {
  // 弧を描く彗星軌跡エフェクト　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    main[y * N + x] = c;
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      px(cx + k, cy, W); px(cx, cy + k, W);
    }
    if (r >= 3) {
      px(cx - 1, cy - 1, W); px(cx + 1, cy - 1, W);
      px(cx - 1, cy + 1, W); px(cx + 1, cy + 1, W);
    }
  }

  // Smooth sweeping quadratic Bezier arc from bottom-left to top-right
  function arcPt(t) {
    const u = 1 - t;
    return [
      u * u * 18 + 2 * u * t * 50 + t * t * 128,
      u * u * 126 + 2 * u * t * 50 + t * t * 32
    ];
  }
  function arcTan(t) {
    const u = 1 - t;
    const dx = 2 * u * (50 - 18) + 2 * t * (128 - 50);
    const dy = 2 * u * (50 - 126) + 2 * t * (32 - 50);
    const L = Math.hypot(dx, dy) || 1;
    return [dx / L, dy / L];
  }

  function outlineAll() {
    const src = main.slice();
    for (let y = 5; y < N - 5; y++) {
      for (let x = 5; x < N - 5; x++) {
        const i = y * N + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          main[i] = K;
        }
      }
    }
  }

  function scene(f) {
    const headT = 0.86 + Math.sin((f / 48) * Math.PI * 2) * 0.08;
    const shimmer = f * 0.35;

    // 1. Twin curved comet tails (upper bright ion tail + lower textured dust tail)
    const segs = 220;
    for (let i = 0; i <= segs; i++) {
      const s = i / segs;
      const t = s * headT;
      const [cx, cy] = arcPt(t);
      const [tx, ty] = arcTan(t);
      const nx = ty, ny = -tx;

      const split = (1 - Math.pow(s, 1.35)) * 11.2;
      const ionW = 2.0 + Math.pow(s, 0.9) * 10.0;
      const dstW = 2.2 + Math.pow(s, 1.15) * 11.2;

      // Lower inner dust tail: engraved diagonal-hatch & halftone dither ribbon
      const vx = cx - nx * split * 1.15;
      const vy = cy - ny * split * 1.15;
      for (let w = -Math.ceil(dstW); w <= Math.ceil(dstW); w += 0.9) {
        const d = Math.abs(w) / Math.max(0.5, dstW);
        const sx = Math.round(vx + nx * w);
        const sy = Math.round(vy + ny * w);
        const b = bayer(sx + (f & 1), sy);
        if (s < 0.22 && b > s * 4.2) continue;
        if (d > 0.82 && b > 0.55) continue;
        const streak = Math.sin(s * 24 - shimmer) * 0.5 + 0.5;
        if (s > 0.72 && d < 0.38) px(sx, sy, W);
        else if (streak > 0.78 && s > 0.32 && d < 0.5) px(sx, sy, W);
        else px(sx, sy, ((sx + sy) % 4 === 0) || b < (0.48 + d * 0.32) ? K : W);
      }

      // Upper outer ion tail: blazing white core tapering with crisp energy streaks
      const ix = cx + nx * split * 0.45;
      const iy = cy + ny * split * 0.45;
      for (let w = -Math.ceil(ionW); w <= Math.ceil(ionW); w += 0.9) {
        const d = Math.abs(w) / Math.max(0.5, ionW);
        const sx = Math.round(ix + nx * w);
        const sy = Math.round(iy + ny * w);
        const b = bayer(sx, sy + (f & 1));
        if (s < 0.16 && b > s * 5.0) continue;
        if (d > 0.82 && b > 0.5) continue;
        const streak = Math.sin(s * 28 - shimmer * 1.3) * 0.5 + 0.5;
        if (d < 0.56 || (streak > 0.78 && d < 0.72)) px(sx, sy, W);
        else px(sx, sy, b < (d - 0.38) * 0.85 ? K : W);
      }
    }

    // 2. Blazing white comet nucleus & radiating starburst spikes
    const [hx, hy] = arcPt(headT);
    const pulse = Math.sin((f / 24) * Math.PI * 2);
    for (let y = Math.floor(hy - 16); y <= Math.ceil(hy + 16); y++) {
      for (let x = Math.floor(hx - 16); x <= Math.ceil(hx + 16); x++) {
        const d = Math.hypot(x - hx, y - hy);
        if (d <= 14.2) {
          if (d <= 9.2) px(x, y, W);
          else if (d <= 12.0) px(x, y, bayer(x, y) < 0.25 ? K : W);
          else if (((x + y) & 1) === 0) px(x, y, W);
        }
      }
    }
    const rayL = Math.round(17 + pulse * 2.5);
    for (let k = 1; k <= rayL; k++) {
      px(hx + k, hy, W); px(hx - k, hy, W);
      px(hx, hy + k, W); px(hx, hy - k, W);
      if (k < 9) {
        px(hx + k, hy - 1, W); px(hx - k, hy - 1, W);
        px(hx - 1, hy + k, W); px(hx - 1, hy - k, W);
      }
    }
    for (let k = 1; k <= 9; k++) {
      px(hx + k, hy + k, W); px(hx - k, hy - k, W);
      px(hx + k, hy - k, W); px(hx - k, hy + k, W);
    }

    // 3. Swirling sparkling stardust particles trailing behind comet wake
    for (let i = 0; i < 10; i++) {
      const drift = ((f / 48) + i * 0.1) % 1;
      const stT = Math.max(0.04, headT - drift * 0.84);
      const [sx0, sy0] = arcPt(stT);
      const [tx, ty] = arcTan(stT);
      const nx = ty, ny = -tx;
      const side = (i % 2 === 0 ? 1 : -1) * (10 + (i % 3) * 5.8 + drift * 7);
      const sx = sx0 + nx * side;
      const sy = sy0 + ny * side;
      if (sx > 12 && sx < N - 13 && sy > 12 && sy < N - 13) {
        const size = ((f + i * 5) % 16) < 6 ? 4 : 2;
        star(sx, sy, size);
      }
    }

    outlineAll();
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_comet_tail_arc_mono;
}
]);
