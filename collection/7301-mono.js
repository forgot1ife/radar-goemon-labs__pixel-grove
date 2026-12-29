window.pixelBatch("7301-mono",[
function(){
const brass_cable_stripper_mono = (() => {
  // 被覆を剥く赤いワイヤーストリッパー　12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.5 && temp[(y + dy) * N + (x + dx)]) {
              main[i] = edge;
              hit = true;
              break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, PAPER); px(x, y + i, PAPER); }
      if (r >= 4) rect(x - 1, y - 1, 3, 3, PAPER);
    }, INK, 1);
  }

  function art(t) {
    const ph = (t / 48) * Math.PI * 2;
    // Snip timing: gentle sway + crisp snappy bite at t=10..24
    const snip = t >= 10 && t <= 24 ? Math.sin(((t - 10) / 14) * Math.PI) : 0;
    const open = (1 - snip) * 0.12 + Math.sin(ph) * 0.015;
    const hop = t >= 16 && t <= 36 ? (t - 16) / 20 : -1;

    // 1. Horizontal wire being stripped across the jaws (left intact cable + inner copper core)
    part(() => {
      // Exposed bright copper inner wire stretching through bite zone
      rect(60, 45, 36, 4, (x, y) => y === 46 ? PAPER : bayer(x, y) < 0.24 ? INK : PAPER);
      // Left insulated red cable jacket
      poly([[29, 43], [67, 43], [67, 51], [29, 51]], (x, y) => {
        if (y <= 45) return PAPER;
        return bayer(x, y) < 0.34 + (y > 47 ? 0.20 : 0) ? INK : PAPER;
      });
      // Right intact tip end of cable
      poly([[98, 43], [122, 43], [126, 45], [126, 49], [122, 51], [98, 51]], (x, y) => {
        if (y <= 45) return PAPER;
        return bayer(x, y) < 0.36 + (y > 47 ? 0.18 : 0) ? INK : PAPER;
      });
    }, INK, 2);

    // Snipped-off red wire sleeve piece hopping merrily up-right after snip!
    if (hop >= 0 && hop <= 1) {
      const px0 = 86 + hop * 34;
      const py0 = 46 - Math.sin(hop * Math.PI) * 20;
      const rot = hop * 2.2;
      const ca = Math.cos(rot), sa = Math.sin(rot);
      part(() => {
        const pts = [[-7, -4], [7, -4], [7, 4], [-7, 4]].map(([lx, ly]) => [
          px0 + lx * ca - ly * sa, py0 + lx * sa + ly * ca
        ]);
        poly(pts, (x, y) => bayer(x, y) < 0.42 + (y > py0 ? 0.2 : 0) ? INK : PAPER);
        line(px0 - 5 * ca, py0 - 5 * sa, px0 + 5 * ca, py0 + 5 * sa, PAPER, 1);
      }, INK, 2);
    }

    // 2. Curved metallic steel stripper jaws pivoting around (78, 66)
    const jawPivotX = 78, jawPivotY = 66;
    for (const side of [-1, 1]) {
      const a = side * open;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tf = (lx, ly) => [jawPivotX + lx * ca - ly * sa, jawPivotY + lx * sa + ly * ca];
      part(() => {
        const jawPts = [
          tf(side * 12, 4),
          tf(side * 15, -26),
          tf(side * 10, -48),
          tf(side * 1, -48),
          tf(side * 0, -42),
          tf(side * 3.8, -38), // wire gauge notch 1
          tf(side * 0, -34),
          tf(side * 0, -29),
          tf(side * 4.5, -24), // wire gauge notch 2
          tf(side * 0, -19),
          tf(side * 0, -14),
          tf(side * 5.0, -9),  // wire gauge notch 3
          tf(side * 0, -4),
          tf(side * 0, 6)
        ];
        poly(jawPts, (x, y) => {
          const dx = x - jawPivotX;
          if (side < 0 && dx < -8) return PAPER;
          if (side > 0 && dx > 2 && dx < 7) return PAPER;
          return bayer(x, y) < 0.36 + (side > 0 ? 0.24 : 0.08) + ((y % 6) === 0 ? 0.1 : 0) ? INK : PAPER;
        });
      }, INK, 2);
    }

    // 3. Textured ergonomic non-slip red handles curving downward
    for (const side of [-1, 1]) {
      const a = -side * open * 0.72;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tf = (lx, ly) => [jawPivotX + lx * ca - ly * sa, jawPivotY + lx * sa + ly * ca];
      part(() => {
        const hPts = [
          tf(side * 12, 4),
          tf(side * 22, 22),
          tf(side * 25, 48),
          tf(side * 23, 69),
          tf(side * 15, 73),
          tf(side * 9, 68),
          tf(side * 9, 44),
          tf(side * 6, 20),
          tf(side * 3, 6)
        ];
        poly(hPts, (x, y) => {
          const relY = y - jawPivotY;
          const relX = (x - jawPivotX) * side;
          // Crisp bright rubber highlight ridge on outer curved left/inner edge
          if (side < 0 && relX > 16) return PAPER;
          if (side > 0 && relX < 10) return PAPER;
          // Anti-slip horizontal grip ridges across body of handle
          const ridge = (Math.floor(relY) % 5) === 0;
          const d = 0.42 + (relX / 28) * 0.24 + (relY > 56 ? 0.16 : 0) + (ridge ? 0.26 : 0);
          return bayer(x, y) < d ? INK : PAPER;
        });
        // Moulded rubber thumb guard flange near pivot
        const g0 = tf(side * 4, 14), g1 = tf(side * 21, 14);
        line(g0[0], g0[1], g1[0], g1[1], INK, 3);
        line(g0[0], g0[1] - 1, g1[0], g1[1] - 1, PAPER, 1);
      }, INK, 3);
    }

    // 4. Center brass rivet pivot joint & screw slot
    part(() => {
      oval(jawPivotX, jawPivotY + 2, 10.5, 10.5, (x, y) => {
        const dx = x - jawPivotX, dy = y - (jawPivotY + 2);
        if (dx + dy < -2.5) return PAPER;
        return bayer(x, y) < 0.28 + (dx + dy) * 0.04 ? INK : PAPER;
      });
      oval(jawPivotX, jawPivotY + 2, 4.5, 4.5, PAPER);
      line(jawPivotX - 3, jawPivotY, jawPivotX + 3, jawPivotY + 4, INK, 1);
    }, INK, 2);

    // Crisp metallic glint on jaws right as they snap shut + subtle brass bolt gleam
    if (t >= 14 && t <= 22) {
      star(78, 46, Math.round(7 * Math.sin(((t - 14) / 8) * Math.PI)));
    }
    const g2 = Math.max(0, Math.sin(ph - 1.2));
    if (g2 > 0.72) star(72, 62, Math.round(5 * (g2 - 0.72) / 0.28 + 2));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_cable_stripper_mono;
},
function(){
const wooden_gears_board_toy_mono = (() => {
  // 噛み合って回る虹色歯車ボード　12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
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

  function rrectDist(x, y, cx, cy, hw, hh, r) {
    const qx = Math.abs(x - cx) - hw + r;
    const qy = Math.abs(y - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.5 && temp[(y + dy) * N + (x + dx)]) {
              main[i] = edge;
              hit = true;
              break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Pre-build static pale birch wood pegboard base
  const boardBuf = new Uint32Array(N * N);
  function buildBoard() {
    main.fill(0);
    // Drop bevel wooden base side slab
    part(() => {
      for (let y = 24; y <= 136; y++) {
        for (let x = 14; x <= 142; x++) {
          if (rrectDist(x, y, 78, 82, 61, 51, 14) <= 0) {
            px(x, y, bayer(x, y) < 0.72 ? INK : PAPER);
          }
        }
      }
    }, INK, 3);
    // Top warm pale wooden board face with delicate horizontal grain lines
    part(() => {
      for (let y = 20; y <= 130; y++) {
        for (let x = 14; x <= 142; x++) {
          const d = rrectDist(x, y, 78, 74, 61, 50, 14);
          if (d > 0) continue;
          if (d > -2.5 && y < 74) { px(x, y, PAPER); continue; }
          const grain = Math.sin(y * 0.38 + Math.sin(x * 0.05) * 2.2);
          const shade = (grain > 0.84 ? 0.14 : 0.03) + ((y > 114) ? 0.08 : 0);
          px(x, y, bayer(x, y) < shade ? INK : PAPER);
        }
      }
      // Four cute wooden corner mounting peg screws
      for (const [sx, sy] of [[28, 36], [128, 36], [28, 112], [128, 112]]) {
        oval(sx, sy, 3.2, 3.2, INK);
        oval(sx, sy, 1.8, 1.8, PAPER);
      }
    }, INK, 3);
    boardBuf.set(main);
  }
  buildBoard();

  function drawGear(cx, cy, rOuter, rRoot, teeth, ang, patternFn) {
    part(() => {
      const pad = Math.ceil(rOuter) + 2;
      for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
        for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
          const dx = x - cx, dy = y - cy;
          const dist = Math.hypot(dx, dy);
          if (dist > rOuter) continue;
          const a = Math.atan2(dy, dx) - ang;
          const sector = ((a * teeth / (Math.PI * 2)) % 1 + 1) % 1;
          const maxR = sector < 0.45 ? rOuter : rRoot;
          if (dist > maxR) continue;
          // Crisp bright upper-left rim highlight separating overlapping wooden gears
          const l = -dx / rOuter * 0.55 - dy / rOuter * 0.65;
          if (dist > maxR - 2.4 && l > 0.28) {
            px(x, y, PAPER);
          } else if (dist > rRoot - 4.5 && dist < rRoot - 2.2) {
            px(x, y, l > 0.1 ? PAPER : INK);
          } else {
            px(x, y, patternFn(x, y, dx, dy, dist, l));
          }
        }
      }
      // Center raised wooden peg knob
      oval(cx, cy, 5.5, 5.5, INK);
      oval(cx - 0.5, cy - 0.5, 3.6, 3.6, PAPER);
      px(cx + 1, cy + 1, INK);
      // Rotating hand-painted toy peg marker dot so full rotation reads clearly
      const kx = cx + Math.cos(ang) * (rRoot * 0.62);
      const ky = cy + Math.sin(ang) * (rRoot * 0.62);
      oval(kx, ky, 3.0, 3.0, INK);
      oval(kx - 0.5, ky - 0.5, 1.8, 1.8, PAPER);
    }, INK, 2);
  }

  function art(t) {
    main.set(boardBuf);
    const ph = (t / 48) * Math.PI * 2;

    // 1. Upper-left large red gear (CW): rich stipple-hatch mid-dark
    drawGear(51, 56, 24.5, 18.0, 8, ph, (x, y, dx, dy, dist, l) => {
      const d = 0.52 - l * 0.28 + ((((x + y) % 4) === 0) ? 0.14 : 0);
      return bayer(x, y) < d ? INK : PAPER;
    });

    // 2. Center lower medium yellow gear (CCW): bright airy woodcut tone
    drawGear(78, 76, 17.0, 12.2, 6, -ph * (8 / 6) + 0.3, (x, y, dx, dy, dist, l) => {
      const d = 0.16 - l * 0.14;
      return bayer(x, y) < d ? INK : PAPER;
    });

    // 3. Upper-right large green gear (CW): parallel diagonal engraving lines
    drawGear(105, 56, 24.5, 18.0, 8, ph + 0.2, (x, y, dx, dy, dist, l) => {
      const stripe = (((x - y) % 4) + 4) % 4 === 0;
      const d = 0.36 - l * 0.22 + (stripe ? 0.36 : 0);
      return bayer(x, y) < d ? INK : PAPER;
    });

    // 4. Lower-right medium blue gear (CCW): dense cross-hatch deep woodcut shade
    drawGear(107, 99, 19.5, 14.0, 7, -ph * (8 / 7) + 0.15, (x, y, dx, dy, dist, l) => {
      const h1 = (x + y) % 3 === 0;
      const h2 = ((x - y) % 5 + 5) % 5 === 0;
      const d = 0.60 - l * 0.26 + ((h1 || h2) ? 0.18 : 0);
      return bayer(x, y) < d ? INK : PAPER;
    });
  }

  return function(frame = 0) {
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_gears_board_toy_mono;
},
function(){
const cloud_whale_calf_mono = (() => {
  // 綿雲を潮に吹く小さな空クジラ　12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.5 && temp[(y + dy) * N + (x + dx)]) {
              main[i] = edge;
              hit = true;
              break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawCloudPuff(cx, cy, r) {
    if (r < 2.5) return;
    part(() => {
      oval(cx, cy, r, r * 0.88, (x, y) => {
        const u = (x - cx) / r, v = (y - cy) / (r * 0.88);
        if (v < 0.25 && u < 0.25) return PAPER;
        return bayer(x, y) < Math.max(0, v * 0.52 + u * 0.22 - 0.14) ? INK : PAPER;
      });
    }, INK, 2);
  }

  function art(t) {
    const ph = (t / 48) * Math.PI * 2;
    const bob = Math.sin(ph) * 4.0;
    const tailBob = Math.sin(ph - 1.1) * 5.0;
    const flap = Math.sin(ph * 2) * 0.35;

    // 1. Plump billowing cotton cloud cluster spout rising from blowhole at (55, 68)
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % 48) / 48;
      const cx = 57 + Math.sin(p * 3.8 + i * 1.1) * 7 + p * 10;
      const cy = 65 + bob * 0.5 - p * 46;
      const r = 6 + Math.sin(p * Math.PI) * 10.5;
      if (cy > 18) {
        drawCloudPuff(cx, cy, r);
        if (r > 7.5) {
          drawCloudPuff(cx - r * 0.58, cy + r * 0.16, r * 0.62);
          drawCloudPuff(cx + r * 0.52, cy - r * 0.22, r * 0.55);
        }
      }
    }
    // Base spout neck stem
    part(() => {
      oval(55, 66 + bob, 5.5, 4.5, PAPER);
    }, INK, 2);

    // 2. Cute small rear far flipper peeking under chin
    part(() => {
      oval(50, 118 + bob, 7.5, 4.5, (x, y) => bayer(x, y) < 0.45 ? INK : PAPER);
    }, INK, 2);

    // 3. Tapered sky-blue baby whale calf body + forked tail fluke facing LEFT
    part(() => {
      // Main plump head & rounded back
      oval(58, 96 + bob, 33, 25, (x, y) => {
        const dx = (x - 58) / 33, dy = (y - (96 + bob)) / 25;
        if (dy > 0.36 && dx < 0.72) {
          // Bright snowy pleated belly
          const rib = ((y - (104 + bob)) % 4 === 0) ? 0.14 : 0;
          return bayer(x, y) < rib ? INK : PAPER;
        }
        // Soft airy sky-blue woodcut stipple shading on back
        const topLight = dy < -0.55 && dx < 0.25;
        if (topLight) return PAPER;
        const d = 0.22 + Math.max(0, dx * 0.25 + dy * 0.35) + (dy > 0.1 ? 0.12 : 0);
        return bayer(x, y) < d ? INK : PAPER;
      });
      // Connecting streamlined rear torso tapering toward tail
      poly([
        [72, 74 + bob],
        [114, 88 + bob * 0.5 + tailBob * 0.4],
        [114, 102 + bob * 0.5 + tailBob * 0.4],
        [72, 118 + bob]
      ], (x, y) => {
        const mid = 95 + bob * 0.75;
        if (y > mid + 7) return bayer(x, y) < 0.12 ? INK : PAPER;
        if (y < mid - 12) return PAPER;
        return bayer(x, y) < 0.26 + ((y - mid) * 0.015) ? INK : PAPER;
      });
      // Forked twin horizontal tail flukes bobbing gracefully
      const tx = 117, ty = 94 + tailBob;
      poly([[tx - 4, ty - 4], [tx + 15, ty - 19], [tx + 24, ty - 12], [tx + 9, ty + 2]], (x, y) => {
        return y < ty - 10 ? PAPER : bayer(x, y) < 0.30 ? INK : PAPER;
      });
      poly([[tx - 4, ty + 4], [tx + 19, ty + 11], [tx + 12, ty + 18], [tx - 6, ty + 7]], (x, y) => {
        return bayer(x, y) < 0.40 ? INK : PAPER;
      });
      // Soft belly groove line separating blue back from cream underside
      arc(66, 98 + bob, 32, 15, 0.75, 2.75, INK, 1);
      // Curved bright dorsal rim highlight along forehead
      arc(58, 95 + bob, 29, 21, 3.6, 5.1, PAPER, 2);
      // Tiny blowhole crescent
      arc(55, 73 + bob, 4, 2, 0.2, 2.9, INK, 1);
    }, INK, 3);

    // 4. Cute face details: glossy dark eye with white catchlight + smile + blush
    const ex = 44, ey = 97 + bob;
    oval(ex, ey, 4.4, 4.6, INK);
    px(ex - 1.4, ey - 1.6, PAPER);
    px(ex - 0.6, ey - 1.6, PAPER);
    // Gentle smiling mouth arc
    arc(38, 102 + bob, 8.5, 5.5, 0.3, 1.5, INK, 2);
    // Delicate woodcut stipple rosy cheek
    oval(52, 105 + bob, 4.2, 2.4, (x, y) => ((x + y) & 1) === 0 ? INK : PAPER);

    // 5. Front wing-like pectoral flipper gently flapping
    part(() => {
      const fx = 69, fy = 104 + bob;
      const ca = Math.cos(flap), sa = Math.sin(flap);
      const pts = [[0, -3], [15, 4], [20, 12], [11, 13], [2, 6]].map(([lx, ly]) => [
        fx + lx * ca - ly * sa,
        fy + lx * sa + ly * ca
      ]);
      poly(pts, (x, y) => {
        const d = (y - fy) * 0.025 + 0.24;
        return bayer(x, y) < d ? INK : PAPER;
      });
      line(fx + 2, fy + 1, pts[1][0] - 2, pts[1][1] - 1, PAPER, 1);
    }, INK, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloud_whale_calf_mono;
},
function(){
const medical_penlight_mono = (() => {
  // 瞳孔を確認する銀のペンライト　12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.5 && temp[(y + dy) * N + (x + dx)]) {
              main[i] = edge;
              hit = true;
              break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, PAPER); px(x, y + i, PAPER); }
      if (r >= 4) rect(x - 1, y - 1, 3, 3, PAPER);
    }, INK, 1);
  }

  // Diagonal penlight oriented from upper-left tail click button down-right to glowing tip lens
  const ANG = 0.785;
  const CA = Math.cos(ANG), SA = Math.sin(ANG);
  const OX = 61, OY = 59;
  function toW(u, v) { return [OX + u * CA - v * SA, OY + u * SA + v * CA]; }

  function art(t) {
    const ph = (t / 48) * Math.PI * 2;
    const glow = 0.35 + 0.65 * (Math.sin(ph) * 0.5 + 0.5);
    const coneLen = 48 + glow * 7;

    // 1. Softly flaring crisp white diagnostic light cone fanning down-right from tip lens
    part(() => {
      const tip0 = toW(38, -7), tip1 = toW(38, 7);
      const far0 = toW(38 + coneLen, -27 * (0.85 + glow * 0.15));
      const far1 = toW(38 + coneLen, 27 * (0.85 + glow * 0.15));
      poly([tip0, far0, far1, tip1], (x, y) => {
        const dx = x - OX, dy = y - OY;
        const u = dx * CA + dy * SA - 38;
        const v = -dx * SA + dy * CA;
        const frac = Math.max(0, u / coneLen);
        const edgeDist = Math.abs(v) / (7 + frac * 20);
        if (frac < 0.52 && edgeDist < 0.76) return PAPER;
        const d = Math.max(0, (frac - 0.34) * 0.64 + (edgeDist - 0.6) * 0.44);
        const ray = Math.abs(Math.sin(Math.atan2(v, u + 8) * 18 + Math.sin(ph) * 0.4)) > 0.94 ? -0.18 : 0;
        return bayer(x, y) < d + ray ? INK : PAPER;
      });
      // Crisp radial white beams slicing inside outer edge of cone
      for (const rv of [-0.55, 0, 0.55]) {
        const a = toW(43, rv * 6), b = toW(35 + coneLen * 0.85, rv * 22);
        line(a[0], a[1], b[0], b[1], PAPER, 2);
      }
    }, INK, 1);

    // 2. Dark click-button tail cap at upper-left end
    part(() => {
      const cPts = [toW(-47, -7), toW(-34, -8), toW(-34, 8), toW(-47, 7)];
      poly(cPts, (x, y) => {
        const dx = x - OX, dy = y - OY;
        const v = -dx * SA + dy * CA;
        if (v < -3.5) return PAPER;
        return bayer(x, y) < 0.68 + v * 0.04 ? INK : PAPER;
      });
      const tailRound = toW(-47, 0);
      oval(tailRound[0], tailRound[1], 6, 7.5, INK);
      px(tailRound[0] - 2, tailRound[1] - 2, PAPER);
    }, INK, 2);

    // 3. Slender stainless-steel cylindrical barrel
    part(() => {
      const bPts = [toW(-35, -10.5), toW(33, -10.5), toW(37, -7.5), toW(37, 7.5), toW(33, 10.5), toW(-35, 10.5)];
      poly(bPts, (x, y) => {
        const dx = x - OX, dy = y - OY;
        const u = dx * CA + dy * SA;
        const v = -dx * SA + dy * CA;
        // Subtle indicator colored band near nozzle head
        if (u > 13 && u < 18) return bayer(x, y) < 0.62 ? INK : PAPER;
        // Fine engraved metal knurling ring lines near grip
        if ((Math.round(u) === -18 || Math.round(u) === -14) && v > -8 && v < 8) return INK;
        // Classic bright cylinder reflection ribbon along upper side
        if (v < -2.5 && v > -7.2) return PAPER;
        if (v > 6.5) return INK;
        const d = 0.14 + Math.max(0, (v + 3) / 13.5) * 0.56;
        return bayer(x, y) < d ? INK : PAPER;
      });
      // Nozzle neck bevel line
      const n0 = toW(31, -10), n1 = toW(31, 10);
      line(n0[0], n0[1], n1[0], n1[1], INK, 1);
      // Glowing front glass lens oval
      const lens = toW(38, 0);
      oval(lens[0], lens[1], 6.5, 7.5, PAPER);
    }, INK, 3);

    // 4. Curved stainless steel pocket clip running down upper side of barrel
    part(() => {
      const clPts = [
        toW(-33, -10), toW(-33, -15), toW(7, -15),
        toW(9, -12), toW(4, -9), toW(2, -11.5), toW(-27, -11.5), toW(-27, -10)
      ];
      poly(clPts, (x, y) => {
        const dx = x - OX, dy = y - OY;
        const v = -dx * SA + dy * CA;
        return v < -12.5 ? PAPER : bayer(x, y) < 0.35 ? INK : PAPER;
      });
      const tipB = toW(6, -12.5);
      oval(tipB[0], tipB[1], 3.0, 2.8, PAPER);
    }, INK, 2);

    // 5. Crisp twinkling beam glint right in front of lens tip
    const s = toW(46 + glow * 8, -2);
    star(s[0], s[1], Math.round(5 + glow * 4));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return medical_penlight_mono;
},
function(){
const chaos_magnet_pendulum_mono = (() => {
  // 磁石の上で踊るカオス振り子　12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.5 && temp[(y + dy) * N + (x + dx)]) {
              main[i] = edge;
              hit = true;
              break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function bobPos(t) {
    const ph = (t / 48) * Math.PI * 2;
    // Playful Lissajous-like chaotic loop visiting all 3 magnets cleanly inside A-frame
    const x = 78 + Math.sin(ph) * 20 + Math.sin(ph * 2 + 0.7) * 9;
    const y = 85 + Math.cos(ph * 2) * 10 + Math.sin(ph * 3) * 4;
    return [x, y];
  }

  function drawMagnetDisk(cx, cy, shadeMode) {
    part(() => {
      // Cylindrical lower magnet rim wall
      oval(cx, cy + 4.5, 16, 8.8, (x, y) => {
        const u = (x - cx) / 16;
        return bayer(x, y) < 0.62 + u * 0.25 ? INK : PAPER;
      });
      // Top circular beveled disk face
      oval(cx, cy, 16, 8.8, (x, y) => {
        const u = (x - cx) / 16, v = (y - cy) / 8.8;
        if (u < -0.15 && v < -0.22) return PAPER;
        if (shadeMode === 0) {
          return bayer(x, y) < 0.30 + u * 0.20 + v * 0.12 ? INK : PAPER;
        } else if (shadeMode === 1) {
          return bayer(x, y) < 0.10 + (((x - y) % 5 === 0) ? 0.22 : 0) ? INK : PAPER;
        } else {
          return bayer(x, y) < 0.50 + u * 0.20 + (((x + y) % 4 === 0) ? 0.12 : 0) ? INK : PAPER;
        }
      });
    }, INK, 2);
  }

  function art(t) {
    // 1. Symmetrical A-frame arched brass/wood support gantry behind base platter
    part(() => {
      // Left leg angled inward up to apex
      poly([[32, 108], [41, 108], [76, 28], [67, 24]], (x, y) => {
        const d = (x - (32 + (108 - y) * 0.44)) / 10;
        if (d < 0.32) return PAPER;
        return bayer(x, y) < 0.36 + d * 0.35 + ((y % 6 === 0) ? 0.12 : 0) ? INK : PAPER;
      });
      // Right leg angled inward up to apex
      poly([[115, 108], [124, 108], [89, 24], [80, 28]], (x, y) => {
        const d = (x - (115 - (108 - y) * 0.44)) / 10;
        if (d < 0.25) return PAPER;
        return bayer(x, y) < 0.44 + d * 0.32 + ((y % 6 === 0) ? 0.12 : 0) ? INK : PAPER;
      });
    }, INK, 3);

    // 2. Round dark wooden pedestal platter base
    part(() => {
      oval(78, 120, 48, 20, (x, y) => {
        const u = (x - 78) / 48;
        return bayer(x, y) < 0.72 + u * 0.18 ? INK : PAPER;
      });
      oval(78, 113, 47, 19.5, (x, y) => {
        const u = (x - 78) / 47, v = (y - 113) / 19.5;
        if (v < -0.68 && u < 0.35) return PAPER;
        const grain = ((y % 5) === 0) ? 0.14 : 0;
        return bayer(x, y) < 0.32 + Math.max(0, v * 0.22 + u * 0.22) + grain ? INK : PAPER;
      });
    }, INK, 3);

    // 3. Three color-coded circular disk magnets sitting atop platter
    drawMagnetDisk(78, 99, 1);  // rear green
    drawMagnetDisk(51, 114, 0); // front-left red
    drawMagnetDisk(105, 114, 2);// front-right blue

    // 4. Crown arch pivot mount cap at top apex (78, 24)
    part(() => {
      oval(78, 25, 13.5, 9.5, (x, y) => {
        const u = (x - 78) / 13.5, v = (y - 25) / 9.5;
        if (u < -0.1 && v < 0.05) return PAPER;
        return bayer(x, y) < 0.28 + (u + v) * 0.32 ? INK : PAPER;
      });
      oval(78, 26, 4.2, 4.2, INK);
      px(77, 25, PAPER);
    }, INK, 2);

    // 5. Chaotic swinging motion trail dots behind the steel bob
    for (let k = 6; k >= 1; k--) {
      const [tx, ty] = bobPos(t - k * 1.4);
      if (k % 2 === 0) {
        oval(tx, ty, 2.0, 2.0, INK);
        px(tx, ty, PAPER);
      } else {
        px(tx, ty, INK);
      }
    }

    // 6. Taut suspension cord + glossy chrome hanging pendulum bob sphere
    const [bx, by] = bobPos(t);
    line(78, 28, bx, by - 9, INK, 2);
    line(77, 28, bx - 1, by - 9, PAPER, 1);

    part(() => {
      oval(bx, by, 13.5, 13.5, (x, y) => {
        const u = (x - bx) / 13.5, v = (y - by) / 13.5;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = Math.max(0, -0.52 * u - 0.58 * v + 0.62 * z);
        if (l > 0.78) return PAPER;
        // Reflected bottom horizon bounce highlight typical of polished steel ball
        if (v > 0.55 && Math.abs(u) < 0.55) return PAPER;
        return bayer(x, y) < 0.78 - l * 0.85 ? INK : PAPER;
      });
      // Pinpoint mirror specular glint
      oval(bx - 4.5, by - 4.8, 3.0, 2.4, PAPER);
    }, INK, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chaos_magnet_pendulum_mono;
},
function(){
const cycling_water_bidon_mono = (() => {
  // 自転車ケージの競技用ボトル　12fps・24コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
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
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = 0; by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const e2 = e * e + 1;
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < by0 || ny > by1) continue;
          const row = ny * N;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > e2) continue;
            const nx = x + dx;
            if (nx < bx0 || nx > bx1) continue;
            if (temp[row + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, PAPER); px(x, y + i, PAPER); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) {
        if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, PAPER);
      }
    }, INK, 1);
  }

  // Bottle tilted right (~16 deg) matching the sports frame cage angle
  const CX = 77, CY = 88;
  const ANG = 0.285;
  const CA = Math.cos(ANG), SA = Math.sin(ANG);
  function toLocal(x, y) {
    const dx = x - CX, dy = y - CY;
    return [dx * CA + dy * SA, -dx * SA + dy * CA];
  }
  function toWorld(u, v) {
    return [CX + u * CA - v * SA, CY + u * SA + v * CA];
  }

  const baseBuf = new Uint32Array(N * N);

  function buildBase() {
    main.fill(0);

    // Rear diagonal frame tube mount (behind the cage)
    part(() => {
      for (let y = 18; y < 142; y++) {
        for (let x = 28; x < 120; x++) {
          const [u, v] = toLocal(x, y);
          // Back aluminum spine plate + lower flange mounting bolts
          if (Math.abs(u + 25) < 5.5 && v > -18 && v < 46) {
            const lit = u + 25 < -1.5;
            px(x, y, lit ? (bayer(x, y) < 0.25 ? INK : PAPER) : INK);
          }
          // Lower mounting bracket cradle hook at bottom
          if (v >= 41 && v <= 49 && u > -28 && u < 20) {
            px(x, y, v < 44 && u > -18 && u < 14 ? (bayer(x, y) < 0.35 ? INK : PAPER) : INK);
          }
        }
      }
    }, INK, 2);

    // Main sports water bottle body
    part(() => {
      for (let y = 16; y < 142; y++) {
        for (let x = 28; x < 124; x++) {
          const [u, v] = toLocal(x, y);
          // Body cylinder profile: v in [-28, 43]
          let hw = 0;
          if (v >= -22 && v <= 43) {
            hw = 21.5;
            if (v > 37) hw = 21.5 - (v - 37) * 0.7; // rounded bottom heel
            if (v >= -6 && v <= 4) hw = 19.8; // ergonomic squeeze waist
          } else if (v >= -33 && v < -22) {
            // Tapered shoulder
            hw = 21.5 - (-22 - v) * 0.45;
          } else continue;

          if (Math.abs(u) > hw) continue;
          const nu = u / hw; // -1 (left lit) .. +1 (right shadow)
          const b = bayer(x, y);

          // Bottom shadow lip
          if (v > 38) {
            px(x, y, nu < -0.3 && b > 0.55 ? PAPER : INK);
            continue;
          }
          // Squeeze waist band: crisp engraved white+orange accent band
          if (v >= -4.5 && v <= 2.5) {
            if (v > -3.2 && v < -1.5) px(x, y, PAPER); // bright top edge line
            else if (Math.abs(v + 0.5) < 1.1) px(x, y, b < 0.42 ? INK : PAPER); // amber accent tone
            else if (nu > 0.55) px(x, y, INK);
            else px(x, y, b < 0.25 ? INK : PAPER);
            continue;
          }
          // Racing diagonal graphic stripe running along lower left
          if (v >= 4 && v <= 36 && u > -16 && u < -4) {
            const stripeEdge = Math.abs(u + 10) < 4.5;
            if (stripeEdge && v > 6 && v < 34) {
              px(x, y, (y % 5 === 0 && b < 0.25) ? INK : PAPER);
              continue;
            }
          }
          // Blue bidon body: lighter engraved woodcut shade so black aluminum cage pops sharply!
          if (nu < -0.56) {
            px(x, y, nu < -0.72 && nu > -0.92 ? PAPER : (b < 0.10 ? INK : PAPER));
          } else if (nu < -0.18) {
            px(x, y, b < 0.22 ? INK : PAPER);
          } else if (nu < 0.35) {
            const rib = (Math.round(v) & 3) === 0 ? 0.12 : 0;
            px(x, y, b < (0.36 + nu * 0.16 + rib) ? INK : PAPER);
          } else if (nu < 0.72) {
            px(x, y, b < 0.56 ? INK : PAPER);
          } else {
            px(x, y, nu > 0.84 && nu < 0.92 && (Math.round(v) % 3 !== 0) ? PAPER : INK);
          }

          // Shoulder highlight bevel ring
          if (v < -22 && v > -25) {
            px(x, y, nu < 0.4 ? PAPER : INK);
          }
          // Dark grip collar grooves near bottom of body
          if (v > 29 && v < 35 && Math.round(v) % 2 === 0 && nu > -0.45) {
            px(x, y, INK);
          }
          // Vertical logo/measure notch ticks on right-middle face
          if (v > 8 && v < 26 && Math.abs(u - 5) < 1.2 && ((Math.round(v) % 5) === 0)) {
            px(x, y, PAPER);
          }
        }
      }
    }, INK, 3);

    // Wide ribbed screw cap & collar
    part(() => {
      for (let y = 12; y < 86; y++) {
        for (let x = 40; x < 126; x++) {
          const [u, v] = toLocal(x, y);
          // Collar ring: v in [-44, -30]
          if (v >= -44 && v <= -30) {
            const hw = v < -39 ? 17.5 : 19.2;
            if (Math.abs(u) <= hw) {
              const nu = u / hw;
              // Crisp vertical knurled grip ribs
              const rib = (Math.floor((u + 24) / 3.2) & 1) === 0;
              if (v < -41.5 && nu < 0.5) px(x, y, PAPER);
              else if (v > -32.5) px(x, y, INK);
              else if (nu < -0.35) px(x, y, rib ? PAPER : (bayer(x, y) < 0.4 ? INK : PAPER));
              else if (nu < 0.35) px(x, y, rib ? (bayer(x, y) < 0.52 ? INK : PAPER) : INK);
              else px(x, y, rib && nu < 0.72 ? PAPER : INK);
            }
          }
          // Rubber dome tip: v in [-51, -43]
          if (v >= -51 && v < -43) {
            const hw = 13.5 - (-43 - v) * 0.75;
            if (Math.abs(u) <= hw) {
              const nu = u / hw;
              px(x, y, nu < -0.3 ? PAPER : (nu < 0.25 && bayer(x, y) < 0.55 ? INK : INK));
            }
          }
          // Pull-top bite valve nozzle: v in [-58.5, -50]
          if (v >= -58.5 && v < -50) {
            const hw = v < -55 ? 6.5 : 5.2;
            if (Math.abs(u) <= hw) {
              const nu = u / hw;
              if (v > -53 && v < -51.5) px(x, y, INK);
              else px(x, y, nu < 0.0 ? PAPER : (bayer(x, y) < 0.45 ? INK : PAPER));
            }
          }
        }
      }
    }, INK, 2);

    // Bold black aluminum frame cage arms wrapping front of the bottle
    part(() => {
      for (let y = 24; y < 146; y++) {
        for (let x = 22; x < 126; x++) {
          const [u, v] = toLocal(x, y);
          let hit = false, spec = false;

          // Left main diagonal cage spine (thick aluminum strut)
          if (u >= -26.5 && u <= -18.5 && v >= -16 && v <= 42) {
            hit = true;
            if (u >= -25.0 && u <= -22.2 && v > -12 && v < 38) spec = true;
          }
          // Bottom cradle bar
          if (v >= 39.5 && v <= 47.0 && u >= -25 && u <= 23) {
            hit = true;
            if (v >= 41.0 && v <= 42.6 && u > -21 && u < 19) spec = true;
          }
          // Right retaining hook arm curving upward along lower-right flank
          if (u >= 18.0 && u <= 25.5 && v >= 6 && v <= 45) {
            hit = true;
            if (u >= 19.6 && u <= 21.4 && v > 10 && v < 40) spec = true;
          }
          // Upper slanted front wraparound wings embracing bottle waist
          // Left-to-center wing
          const wingY1 = -16 + (u + 22) * 0.72;
          if (u >= -24 && u <= -1 && Math.abs(v - wingY1) < 3.6) {
            hit = true;
            if (v - wingY1 < -1.0 && v - wingY1 > -2.5) spec = true;
          }
          // Right-to-center wing
          const wingY2 = 9 - (u - 21) * 0.78;
          if (u >= 1 && u <= 24 && Math.abs(v - wingY2) < 3.6) {
            hit = true;
            if (v - wingY2 < -1.0 && v - wingY2 > -2.5) spec = true;
          }
          // Center front bridge clasp
          if (v >= -3.5 && v <= 10 && Math.abs(u) < 4.5) {
            hit = true;
            if (u < -0.5 && v > -1 && v < 7) spec = true;
          }
          // Diagonal lower side brace connecting left spine to bottom front
          const braceV = 12 + (u + 21) * 0.68;
          if (u >= -22 && u <= 21 && Math.abs(v - braceV) < 3.4) {
            hit = true;
            if (v - braceV < -0.8 && v - braceV > -2.3 && u < 14) spec = true;
          }

          if (hit) {
            // Add crisp white aluminum bevel highlight line for unmistakably metallic look
            if (spec && grain(x, y) > 0.08) px(x, y, PAPER);
            else px(x, y, INK);
          }
        }
      }
      // Subtle rivets/bolts on left spine
      for (const bv of [-4, 24]) {
        const [bx, by] = toWorld(-22.5, bv);
        oval(bx, by, 2.2, 2.2, PAPER);
        px(bx, by, INK);
      }
    }, INK, 2);

    // Subtle crisp paper inner rim lines separating cage straps from dark bottle shadow
    for (let v = -12; v < 38; v += 2) {
      const [wx, wy] = toWorld(-16.5, v);
      if (main[Math.round(wy) * N + Math.round(wx)] === INK) px(wx, wy, PAPER);
    }

    baseBuf.set(main);
  }

  function drawDrop(cx, cy, rx, ry) {
    part(() => {
      oval(cx, cy, rx, ry, (x, y) => {
        const u = (x - cx) / Math.max(0.5, rx);
        const v = (y - cy) / Math.max(0.5, ry);
        return (u < 0.2 && v < 0.25) ? PAPER : (bayer(x, y) < 0.45 ? INK : PAPER);
      });
      px(cx - rx * 0.35, cy - ry * 0.35, PAPER);
    }, INK, 2);
  }

  buildBase();

  return function(frame = 0) {
    const t = ((frame % 24) + 24) % 24;
    main.set(baseBuf);

    // Main arcing splash jet that pops up gracefully and retreats cleanly (stays <=86% occ)
    const [sx, sy] = toWorld(0, -59);
    const phase = ((t + 6) % 24) / 24;
    const pop = Math.sin(phase * Math.PI);
    const burst = Math.sin(clamp(((t + 5) % 24) / 14, 0, 1) * Math.PI);
    const [d1x, d1y] = [sx + 3 + burst * 5, sy - 4 - burst * 11];
    const [d2x, d2y] = [sx - 4 - burst * 6, sy - 2 - burst * 8];
    const [d3x, d3y] = [sx + 1 + Math.sin(phase * Math.PI * 2) * 3, sy - 6 - pop * 6];

    if (burst > 0.14) {
      drawDrop(d1x, d1y, 2.8 + burst * 1.1, 3.2 + burst * 1.0);
      drawDrop(d2x, d2y, 2.0 + burst * 0.8, 2.3 + burst * 0.8);
    }
    if (pop > 0.2) {
      drawDrop(d3x, d3y, 2.3 + pop * 1.2, 2.6 + pop * 1.2);
    }
    // Delicate splash droplets arcing down right side
    if (t >= 7 && t <= 20) {
      const f = (t - 7) / 13;
      const fx = sx + 7 + f * 15;
      const fy = sy - 7 + f * f * 24 - f * 10;
      drawDrop(fx, fy, 2.0, 2.0);
      if (t >= 10 && t <= 19) {
        const f2 = (t - 10) / 9;
        drawDrop(sx - 5 - f2 * 8, sy - 5 + f2 * f2 * 18 - f2 * 7, 1.7, 1.7);
      }
    }

    // Crisp glinting highlight stars
    if (t >= 3 && t <= 15) {
      const s1 = Math.sin((t - 3) / 12 * Math.PI);
      star(sx - 18, sy + 18, Math.round(7 * s1));
    }
    if (t >= 11 && t <= 22) {
      const s2 = Math.sin((t - 11) / 11 * Math.PI);
      star(sx + 20, sy + 42, Math.round(6 * s2));
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cycling_water_bidon_mono;
},
function(){
const porcelain_slip_pitcher_mono = (() => {
  // 磁器土の真っ白な泥漿ピッチャー　12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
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

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const nx = cx + Math.cos(a) * rx, ny = cy + Math.sin(a) * ry;
      line(qx, qy, nx, ny, c, w);
      qx = nx; qy = ny;
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = 0; by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const e2 = e * e + 1;
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < by0 || ny > by1) continue;
          const row = ny * N;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > e2) continue;
            const nx = x + dx;
            if (nx < bx0 || nx > bx1) continue;
            if (temp[row + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, PAPER); px(x, y + i, PAPER); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) {
        if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, PAPER);
      }
    }, INK, 1);
  }

  function bodyHalfWidth(y) {
    // Sculpted ceramic pitcher silhouette: rim y=30, neck y=44, plump belly y=82, base y=126
    if (y < 29 || y > 127) return 0;
    const t = (y - 29) / 98;
    if (t < 0.22) {
      // slight waist under rim
      const u = t / 0.22;
      return 30 - Math.sin(u * Math.PI) * 3.5;
    }
    // plump belly curving gently down to sturdy foot
    const u = (t - 0.22) / 0.78;
    return 29 + Math.sin(Math.pow(u, 0.76) * Math.PI) * 9.5 - Math.pow(u, 2.6) * 8.0;
  }

  const baseBuf = new Uint32Array(N * N);

  function buildBase() {
    main.fill(0);

    // Thick curved stoneware handle on the left
    part(() => {
      for (let y = 34; y <= 98; y++) {
        for (let x = 18; x <= 56; x++) {
          const dy = (y - 65) / 26;
          const dx = (x - 42) / 18;
          const d = Math.hypot(dx, dy);
          if (d >= 0.56 && d <= 1.0 && x < 48) {
            const b = bayer(x, y);
            const outerRim = d > 0.84;
            const innerDark = d < 0.68 || y > 76;
            if (outerRim && y < 68) px(x, y, PAPER);
            else if (innerDark && b < 0.68) px(x, y, INK);
            else px(x, y, b < 0.34 ? INK : PAPER);
          }
        }
      }
      // Attach tabs
      oval(44, 42, 6, 5, PAPER);
      oval(44, 88, 6, 5, (x, y) => bayer(x, y) < 0.45 ? INK : PAPER);
    }, INK, 3);

    // Main ceramic pitcher body
    part(() => {
      for (let y = 29; y <= 127; y++) {
        const hw = bodyHalfWidth(y);
        for (let x = Math.floor(72 - hw); x <= Math.ceil(72 + hw); x++) {
          const nu = (x - 72) / hw; // -1 left .. +1 right
          const b = bayer(x, y);
          // Unglazed terracotta/clay foot ring below y=108
          if (y >= 109) {
            const wave = Math.sin(x * 0.19) * 1.4;
            if (y < 110.5 + wave) {
              px(x, y, INK); // crisp glaze drip edge line
              continue;
            }
            // Darker stippled & cross-hatched unglazed clay base
            const cross = ((x + y) % 5 === 0) || ((x - y + 200) % 7 === 0);
            let dens = 0.42 + (nu + 1) * 0.19 + (y - 110) * 0.012;
            if (nu < -0.58 && y < 123) dens = 0.12; // subtle left rim light
            if (y > 123) dens = 0.72;
            px(x, y, (b < dens || (nu > 0.25 && cross)) ? INK : PAPER);
            continue;
          }

          // Smooth cool glazed stoneware body: crisp woodcut cylinder roll
          let dens = 0.06;
          if (nu < -0.62) dens = 0.02;
          else if (nu < -0.30) dens = 0.12;
          else if (nu < 0.05) dens = 0.25 + (nu + 0.30) * 0.28;
          else if (nu < 0.45) dens = 0.42 + (nu - 0.05) * 0.45;
          else if (nu < 0.78) dens = 0.62 + (nu - 0.45) * 0.42;
          else dens = 0.80;

          // Subtle curved potter's wheel turning lines
          if (y > 46 && (y % 6 === 0) && nu > -0.25) dens += 0.14;
          // Slight vertical sheen band on upper-left shoulder
          if (nu > -0.68 && nu < -0.44 && y > 46 && y < 96) {
            px(x, y, PAPER);
            continue;
          }
          // Thin reflected highlight right edge separating pitcher from background
          if (nu > 0.84 && nu < 0.92 && y > 48 && y < 106) {
            px(x, y, PAPER);
            continue;
          }
          // Shadow tucked right under the spout overhang
          if (nu > 0.35 && y < 56) dens += 0.25;

          px(x, y, b < clamp(dens, 0, 0.95) ? INK : PAPER);
        }
      }
      // Curved spout lip projecting on the right
      for (let y = 32; y <= 49; y++) {
        const reach = 114 - Math.pow((y - 35) / 14, 2) * 14;
        for (let x = 96; x <= reach; x++) {
          const v = (y - 32) / 17;
          const dens = v > 0.6 ? 0.65 : v > 0.3 ? 0.35 : 0.05;
          px(x, y, bayer(x, y) < dens ? INK : PAPER);
        }
      }
    }, INK, 3);

    // Top oval mouth rim of the pitcher
    part(() => {
      oval(74, 30, 34, 10, (x, y) => {
        const dy = (y - 30) / 10;
        const dx = (x - 74) / 34;
        // Outer white glazed porcelain lip
        if (Math.hypot(dx, dy) > 0.80) return dy < 0.2 ? PAPER : (bayer(x, y) < 0.22 ? INK : PAPER);
        return PAPER;
      });
      // Slight rounded lip bulge reaching right toward spout
      oval(104, 33, 13, 6, PAPER);
    }, INK, 2);

    // Dark interior shadow band visible behind white liquid pool
    oval(73, 29, 27, 6.2, (x, y) => {
      const dy = (y - 29) / 6.2;
      return dy < -0.1 ? (bayer(x, y) < 0.45 ? INK : PAPER) : PAPER;
    });

    baseBuf.set(main);
  }

  buildBase();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    main.set(baseBuf);

    // Soft glossy white slip liquid surface rippling inside the mouth
    const ripple = Math.sin(ph * 2) * 1.4;
    part(() => {
      oval(74, 32 + ripple * 0.4, 28, 6.2, PAPER);
      // Curved gloss sheen arc near front of pool
      arc(73, 33, 19, 3.5, 0.3, 2.5, (x, y) => bayer(x, y) < 0.22 ? INK : PAPER, 1);
      // Tiny ripple line drifting across liquid
      const rx = 62 + Math.sin(ph) * 6;
      line(rx - 8, 30 + ripple * 0.5, rx + 8, 30 + ripple * 0.5, INK, 1);
      // Overflowing glossy lip tongue draping down over the spout
      oval(102, 36, 11, 5.5, PAPER);
      oval(108, 41, 8, 7, PAPER);
    }, INK, 2);

    // Heavy viscous white porcelain slip drip hanging & stretching slowly from spout
    const cycle = t / 48;
    const stretch = cycle < 0.72
      ? Math.pow(cycle / 0.72, 1.45) * 34
      : Math.max(0, 34 * (1 - (cycle - 0.72) / 0.28));

    part(() => {
      // Root stream attached to spout tip
      for (let y = 39; y <= 55 + stretch * 0.45; y++) {
        const u = (y - 39) / Math.max(1, 16 + stretch * 0.45);
        const w = 8.2 * (1 - u * 0.58) + Math.sin(u * Math.PI) * 1.2;
        const cx = 110 + Math.sin(ph) * 0.6;
        for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
          const nu = (x - cx) / Math.max(0.5, w);
          // Creamy porcelain white with crisp dark curved shadow edge on right
          px(x, y, nu > 0.68 ? (bayer(x, y) < 0.6 ? INK : PAPER) : PAPER);
        }
      }
      // Plump lower drip bulb
      if (cycle < 0.72) {
        const by = 52 + stretch;
        const br = 6.8 + (cycle / 0.72) * 1.8;
        oval(110, by, br * 0.88, br * 1.15, (x, y) => {
          const nu = (x - 110) / br, nv = (y - by) / br;
          if (nu > 0.45 && nv > 0.1) return bayer(x, y) < 0.55 ? INK : PAPER;
          return PAPER;
        });
      }
    }, INK, 2);

    // Falling detached teardrop after stretch threshold (t: 34..46)
    if (t >= 34 && t <= 46) {
      const f = (t - 34) / 12;
      const dy = 86 + f * f * 39;
      part(() => {
        oval(110, dy, 5.2 - f * 0.8, 7.2 + f * 1.2, (x, y) => {
          const nu = (x - 110) / 5.2;
          return nu > 0.5 ? (bayer(x, y) < 0.5 ? INK : PAPER) : PAPER;
        });
        px(108, dy - 2, PAPER);
      }, INK, 2);
    }

    // Glossy white puddle of porcelain slip beneath the spout
    const impact = t >= 43 ? Math.sin((t - 43) / 5 * Math.PI) : (t < 8 ? Math.sin(t / 8 * Math.PI) * 0.45 : 0);
    part(() => {
      oval(108, 129, 27 + impact * 2.5, 7.8 + impact * 0.8, (x, y) => {
        const nu = (x - 108) / 27, nv = (y - 129) / 7.8;
        if (nv > 0.48) return bayer(x, y) < 0.36 ? INK : PAPER;
        if (Math.hypot(nu, nv) > 0.82 && nv > 0) return bayer(x, y) < 0.25 ? INK : PAPER;
        return PAPER;
      });
    }, INK, 2);
    // Concentric ripple oval inside puddle
    const rScale = 0.25 + ((t + 5) % 24) / 24 * 0.65;
    arc(108, 128, 22 * rScale, 5.2 * rScale, 0.2, 2.9, INK, 1);
    if (impact > 0.25) {
      oval(108 - 10 * impact, 122 - 4 * impact, 2.2, 2.2, PAPER);
      oval(108 + 11 * impact, 121 - 3 * impact, 2.2, 2.2, PAPER);
    }

    // Sparkling glaze highlight stars
    star(55, 58, Math.round(7 * Math.max(0, Math.sin((t / 48) * Math.PI * 2))));
    star(122, 62, Math.round(6 * Math.max(0, Math.sin(((t + 20) / 48) * Math.PI * 2))));

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return porcelain_slip_pitcher_mono;
},
function(){
const jade_ribbon_chakram_mono = (() => {
  // 翡翠輪と赤い房の舞踏戦輪　12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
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

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = 0; by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const e2 = e * e + 1;
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < by0 || ny > by1) continue;
          const row = ny * N;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > e2) continue;
            const nx = x + dx;
            if (nx < bx0 || nx > bx1) continue;
            if (temp[row + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, PAPER); px(x, y + i, PAPER); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) {
        if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, PAPER);
      }
    }, INK, 1);
  }

  // Precompute ring lookup table once at init for ultra-fast <0.3ms frames!
  const RO = 48.0, RI = 29.0;
  const ringCountMax = 5800;
  const rOx = new Int8Array(ringCountMax);
  const rOy = new Int8Array(ringCountMax);
  const rCos = new Float32Array(ringCountMax);
  const rSin = new Float32Array(ringCountMax);
  const rU = new Float32Array(ringCountMax);
  const rBaseDens = new Float32Array(ringCountMax);
  const rEdge = new Uint8Array(ringCountMax); // 1=outer ink outline, 2=groove
  let rLen = 0;

  for (let dy = -51; dy <= 51; dy++) {
    for (let dx = -51; dx <= 51; dx++) {
      const r = Math.hypot(dx, dy);
      if (r < RI - 2.4 || r > RO + 2.4) continue;
      if (r < RI || r > RO) {
        rOx[rLen] = dx; rOy[rLen] = dy;
        rEdge[rLen] = 1;
        rLen++;
        continue;
      }
      const inv = 1 / Math.max(0.001, r);
      const cosA = dx * inv, sinA = dy * inv;
      const u = (r - (RI + RO) * 0.5) / ((RO - RI) * 0.5);
      const bevel = Math.sqrt(Math.max(0, 1 - u * u));
      const dir = -cosA * 0.55 - sinA * 0.55;
      let dens = 0.52 - bevel * 0.25 - dir * 0.24;
      if (u > 0.72) dens -= 0.34;
      else if (u < -0.74) dens += 0.20;
      const vein = Math.sin(dx * 0.22 + dy * 0.17 + Math.sin(r * 0.4) * 1.6);
      if (vein > 0.86) dens -= 0.26;
      rOx[rLen] = dx; rOy[rLen] = dy;
      rCos[rLen] = cosA; rSin[rLen] = sinA; rU[rLen] = u;
      rBaseDens[rLen] = clamp(dens, 0.04, 0.90);
      rEdge[rLen] = Math.abs(u) < 0.07 ? 2 : 0;
      rLen++;
    }
  }

  // Graceful flowing tapered silk ribbon tail (smooth cubic S-curve, sharp fluttering point!)
  function drawSilkRibbon(p0, p1, p2, p3, maxW, dark) {
    part(() => {
      const steps = 38;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const mu = 1 - u;
        const bx = mu * mu * mu * p0[0] + 3 * mu * mu * u * p1[0] + 3 * mu * u * u * p2[0] + u * u * u * p3[0];
        const by = mu * mu * mu * p0[1] + 3 * mu * mu * u * p1[1] + 3 * mu * u * u * p2[1] + u * u * u * p3[1];
        const tx = 3 * mu * mu * (p1[0] - p0[0]) + 6 * mu * u * (p2[0] - p1[0]) + 3 * u * u * (p3[0] - p2[0]);
        const ty = 3 * mu * mu * (p1[1] - p0[1]) + 6 * mu * u * (p2[1] - p1[1]) + 3 * u * u * (p3[1] - p2[1]);
        const len = Math.max(0.01, Math.hypot(tx, ty));
        const nx = -ty / len, ny = tx / len;
        const w = Math.max(0.8, maxW * Math.sin(Math.pow(u, 0.65) * Math.PI * 0.95));
        for (let k = -w; k <= w; k += 0.9) {
          const x = Math.round(bx + nx * k);
          const y = Math.round(by + ny * k);
          if (x < 4 || y < 4 || x > N - 5 || y > N - 5) continue;
          const v = k / w;
          const b = bayer(x, y);
          let c = INK;
          if (Math.abs(v + 0.30) < 0.25 && u > 0.08 && u < 0.80) c = PAPER;
          else if (v < -0.58) c = b < (dark ? 0.50 : 0.28) ? INK : PAPER;
          else if (v > 0.38) c = INK;
          else c = b < (dark ? 0.78 : 0.60) ? INK : PAPER;
          cur[y * N + x] = c;
          if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
          if (y < by0) by0 = y; if (y > by1) by1 = y;
        }
      }
    }, INK, 2);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    main.fill(0);

    const cx = 67, cy = Math.round(66 + Math.sin(ph) * 2.0);
    const spin = ph;
    const cA = Math.cos(spin - Math.PI * 0.55), sA = Math.sin(spin - Math.PI * 0.55);
    const cB = Math.cos(spin + Math.PI * 0.45), sB = Math.sin(spin + Math.PI * 0.45);
    const cS = Math.cos(spin - 2.2), sS = Math.sin(spin - 2.2);

    // Fast precomputed jade ring blit with rotating ornate gold clasps & polished sheen!
    for (let i = 0; i < rLen; i++) {
      const x = cx + rOx[i];
      const y = cy + rOy[i];
      const idx = y * N + x;
      const e = rEdge[i];
      if (e === 1) { main[idx] = INK; continue; }

      const cosA = rCos[i], sinA = rSin[i];
      const u = rU[i];
      const dA = cosA * cA + sinA * sA;
      const dB = cosA * cB + sinA * sB;
      const b = bayer(x, y);

      if (dA > 0.978 || dB > 0.978) {
        const d = dA > 0.978 ? dA : dB;
        if (d < 0.986) main[idx] = INK;
        else if (d > 0.998 && Math.abs(u) < 0.52) main[idx] = INK;
        else main[idx] = (u > 0.58 || u < -0.68) ? (b < 0.42 ? INK : PAPER) : PAPER;
        continue;
      }

      if (e === 2) { main[idx] = b < 0.65 ? INK : PAPER; continue; }

      const shine = cosA * cS + sinA * sS;
      if (shine > 0.88 && Math.abs(u) < 0.62) { main[idx] = PAPER; continue; }
      main[idx] = b < rBaseDens[i] ? INK : PAPER;
    }

    const kx = cx + Math.cos(0.72) * (RO - 6);
    const ky = cy + Math.sin(0.72) * (RO - 6);
    const w1 = Math.sin(ph) * 5;
    const w2 = Math.sin(ph - 1.2) * 8;
    const w3 = Math.sin(ph - 0.8) * 6;
    const w4 = Math.sin(ph - 2.0) * 9;

    // Two graceful flowing double-tailed red silk ribbons!
    drawSilkRibbon(
      [kx, ky],
      [kx + 16, ky - 2 + w1 * 0.4],
      [kx + 32, ky + 6 + w2 * 0.6],
      [kx + 45, ky + 20 + w1 * 0.5],
      7.2, false
    );
    drawSilkRibbon(
      [kx - 2, ky + 3],
      [kx + 8, ky + 18 + w3 * 0.3],
      [kx + 16, ky + 31 + w4 * 0.5],
      [kx + 34, ky + 43 + w3 * 0.4],
      7.8, true
    );

    // Ornate knotted silk collar wrapping the jade rim
    part(() => {
      oval(kx - 1, ky + 2, 8.2, 7.2, (x, y) => {
        const u = (x - kx) / 8.2, v = (y - ky - 2) / 7.2;
        if (u < -0.1 && v < -0.1) return PAPER;
        return bayer(x, y) < 0.66 ? INK : PAPER;
      });
      line(kx - 6, ky - 2, kx + 4, ky + 5, PAPER, 1);
      line(kx - 5, ky + 4, kx + 5, ky - 1, INK, 1);
    }, INK, 2);

    star(cx - 32, cy - 36, Math.round(7 * Math.max(0, Math.sin(ph))));
    star(cx + 38, cy - 32, Math.round(8 * Math.max(0, Math.sin(ph + 2.1))));
    star(cx - 42, cy + 28, Math.round(6 * Math.max(0, Math.sin(ph + 4.0))));

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return jade_ribbon_chakram_mono;
},
function(){
const tin_can_pyramid_toss_mono = (() => {
  // 積み上げた空き缶倒しゲーム　12fps・42コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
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
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = 0; by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const e2 = e * e + 1;
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < by0 || ny > by1) continue;
          const row = ny * N;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > e2) continue;
            const nx = x + dx;
            if (nx < bx0 || nx > bx1) continue;
            if (temp[row + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Distinct woodcut texture per tin can flavor:
  // "R" (red): rich diagonal cross-hatch + bold white diamond emblem
  // "B" (blue): crisp horizontal engraved ribbing + halftone sheen
  // "Y" (yellow): bright airy white with delicate stipple + thin dark label trim
  function drawCan(cx, cy, tilt, style) {
    const hw = 12.2, hh = 15.0;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    part(() => {
      for (let dy = -hh - 5; dy <= hh + 5; dy++) {
        for (let dx = -hw - 5; dx <= hw + 5; dx++) {
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          if (Math.abs(u) > hw || Math.abs(v) > hh) continue;
          const wx = cx + dx, wy = cy + dy;
          const nu = u / hw;
          const b = bayer(Math.round(wx), Math.round(wy));

          // Bright metallic top lid & bottom flange rims
          if (v < -hh + 3.4 || v > hh - 3.4) {
            if (v < -hh + 1.8) px(wx, wy, PAPER);
            else if (v > hh - 1.4) px(wx, wy, INK);
            else px(wx, wy, nu < 0.15 ? PAPER : (b < 0.40 ? INK : PAPER));
            continue;
          }
          if (Math.abs(v + hh - 4.0) < 0.8 || Math.abs(v - hh + 4.0) < 0.8) {
            px(wx, wy, INK);
            continue;
          }
          // Vertical bright specular metallic stripe separating can curvature
          if (nu > -0.66 && nu < -0.38) {
            px(wx, wy, PAPER);
            continue;
          }

          if (style === "R") {
            // Solid crisp dark engraved crimson band + clean bright middle stripe
            if (Math.abs(v) < 2.6) {
              px(wx, wy, PAPER);
              continue;
            }
            const dens = 0.68 + nu * 0.22;
            px(wx, wy, b < dens ? INK : PAPER);
          } else if (style === "B") {
            // Clean horizontal pinstripe blue tone
            const band = (Math.round(v + 30) % 3) === 0;
            const dens = 0.34 + nu * 0.22 + (band ? 0.16 : 0);
            px(wx, wy, b < dens ? INK : PAPER);
          } else {
            // Bright airy yellow tin can with crisp thin center label line
            if (Math.abs(v) < 1.3) {
              px(wx, wy, INK);
              continue;
            }
            const dens = 0.06 + Math.max(0, nu) * 0.20;
            px(wx, wy, b < dens ? INK : PAPER);
          }
          if (nu > 0.78) px(wx, wy, INK);
        }
      }
      const topX = cx - (-hh) * sa, topY = cy + (-hh) * ca;
      oval(topX, topY, hw - 1.2, 2.0, (x, y) => bayer(x, y) < 0.20 ? INK : PAPER);
    }, INK, 2);
  }

  return function(frame = 0) {
    const t = ((frame % 42) + 42) % 42;
    main.fill(0);

    // Ball trajectory: left wait -> launch arc -> hit middle-left/top can -> recoil back
    let bx = 28, by = 82;
    let impact = 0;
    if (t >= 3 && t < 13) {
      const f = (t - 3) / 10;
      bx = 28 + f * 35;
      by = 82 - Math.sin(f * Math.PI) * 18 - f * 8;
    } else if (t >= 13 && t < 27) {
      const f = (t - 13) / 14;
      bx = 63 - f * 35;
      by = 74 + Math.sin(f * Math.PI * 0.85) * 14 + f * 8;
      impact = Math.max(0, 1 - f * 1.4);
    }

    // Damped wobble response on pyramid tiers after ball hits at frame 13
    const wob = t >= 13 ? Math.exp(-(t - 13) * 0.14) * Math.sin((t - 13) * 1.35) : 0;
    const wobTop = t >= 13 ? Math.exp(-(t - 13) * 0.11) * Math.sin((t - 13) * 1.45 - 0.5) : 0;

    // Thick wooden plank shelf base
    part(() => {
      for (let y = 122; y <= 134; y++) {
        for (let x = 40; x <= 140; x++) {
          const b = bayer(x, y);
          // Beveled sunlit top ledge
          if (y < 125) px(x, y, b < 0.20 ? INK : PAPER);
          else if (y > 131) px(x, y, INK);
          else {
            // Wood grain engraved horizontal streaks
            const wg = Math.sin(x * 0.16 + Math.sin(y * 0.9) * 2.0);
            px(x, y, (wg > 0.55 || b < 0.52) ? INK : PAPER);
          }
        }
      }
      // Subtle cast shadows directly under the three bottom cans
      for (const sx of [61, 90, 119]) oval(sx + 1, 123, 13, 2, INK);
    }, INK, 2);

    // Bottom tier: 3 cans (Red, Yellow, Blue) — clear crisp gaps between cans
    drawCan(60 + wob * 0.8, 106, wob * 0.02, "R");
    drawCan(90 + wob * 0.3, 106, 0, "Y");
    drawCan(120 + wob * 0.2, 106, 0, "B");

    // Middle tier: 2 cans (Blue, Red) — rattle noticeably
    drawCan(75 + wob * 4.2, 74 - Math.abs(wob) * 1.2, wob * 0.14, "B");
    drawCan(105 + wob * 2.4, 74, wob * 0.08, "R");

    // Top tier: 1 can (Yellow) — rocks dramatically and settles back
    drawCan(90 + wobTop * 6.5, 42 - Math.abs(wobTop) * 3.0, wobTop * 0.26, "Y");

    // Impact shock ticks right at collision
    if (impact > 0.25) {
      for (let i = 0; i < 4; i++) {
        const a = -2.2 + i * 0.65;
        const r0 = 14 + (1 - impact) * 6;
        const r1 = r0 + 7;
        line(62 + Math.cos(a) * r0, 72 + Math.sin(a) * r0, 62 + Math.cos(a) * r1, 72 + Math.sin(a) * r1, INK, 2);
      }
    }

    // Small motion-arc dashes trailing behind the thrown ball
    if (t >= 5 && t < 13) {
      for (let i = 1; i <= 3; i++) {
        const px0 = bx - i * 7, py0 = by + i * 1.8;
        oval(px0, py0, 2.2 - i * 0.4, 1.4, INK);
      }
    }

    // Glossy heavy toss ball (red -> engraved dark sphere with crisp bright crescent gleam)
    part(() => {
      oval(bx, by, 11.8, 11.8, (x, y) => {
        const u = (x - bx) / 11.8, v = (y - by) / 11.8;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = -0.45 * u - 0.55 * v + 0.70 * z;
        // Crisp white specular circle highlight
        if (Math.hypot(u + 0.36, v + 0.38) < 0.26) return PAPER;
        const b = bayer(x, y);
        if (l > 0.72) return b < 0.28 ? INK : PAPER;
        if (l > 0.38) return b < 0.62 ? INK : PAPER;
        return INK;
      });
    }, INK, 2);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tin_can_pyramid_toss_mono;
},
function(){
const relic_socket_slot_ui_mono = (() => {
  // 遺物を嵌める三連宝石ソケットUI　12fps・46コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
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
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = 0; by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const e2 = e * e + 1;
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < by0 || ny > by1) continue;
          const row = ny * N;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > e2) continue;
            const nx = x + dx;
            if (nx < bx0 || nx > bx1) continue;
            if (temp[row + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, PAPER); px(x, y + i, PAPER); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) {
        if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, PAPER);
      }
    }, INK, 1);
  }

  const baseBuf = new Uint32Array(N * N);

  function buildBase() {
    main.fill(0);

    // Ornate symmetric silver relic socket plate with top & bottom triangular crests and side wing tabs
    part(() => {
      // Main crest diamonds top & bottom
      poly([[78, 30], [95, 56], [61, 56]], (x, y) => x < 78 ? PAPER : (bayer(x, y) < 0.48 ? INK : PAPER));
      poly([[78, 132], [95, 106], [61, 106]], (x, y) => x < 78 ? (bayer(x, y) < 0.42 ? INK : PAPER) : INK);
      // Left & right wing point tabs
      poly([[14, 81], [28, 67], [28, 95]], (x, y) => y < 81 ? PAPER : (bayer(x, y) < 0.55 ? INK : PAPER));
      poly([[142, 81], [128, 67], [128, 95]], (x, y) => y < 81 ? (bayer(x, y) < 0.4 ? INK : PAPER) : INK);

      // Heavy chamfered rectangular frame bar
      poly([
        [27, 56], [129, 56], [136, 65], [136, 97],
        [129, 106], [27, 106], [20, 97], [20, 65]
      ], (x, y) => {
        const b = bayer(x, y);
        // Bright beveled top rim highlight
        if (y < 62) return PAPER;
        // Heavy dark lower chamfer bevel
        if (y > 99) return INK;
        if (y > 94) return b < 0.65 ? INK : PAPER;
        // Brushed steel mid-band
        const grain = ((x + y * 2) % 9 === 0) ? 0.14 : 0;
        return b < (0.30 + (y - 60) * 0.008 + grain) ? INK : PAPER;
      });
      // Inner center plate facet line
      line(30, 62, 126, 62, INK, 1);
      line(30, 100, 126, 100, PAPER, 1);
      // Engraved center ridge lines on top/bottom crests
      line(78, 34, 78, 56, INK, 1);
      line(78, 106, 78, 128, PAPER, 1);
      // Corner rivets
      for (const [rx, ry] of [[27, 65], [129, 65], [27, 97], [129, 97]]) {
        oval(rx, ry, 2.5, 2.5, INK);
        px(rx - 1, ry - 1, PAPER);
      }
    }, INK, 3);

    // Three circular socket bezel collars (cx = 44, 78, 112; cy = 81)
    for (const cx of [44, 78, 112]) {
      part(() => {
        oval(cx, 81, 17.5, 17.5, (x, y) => {
          const u = (x - cx) / 17.5, v = (y - 81) / 17.5;
          const l = -u * 0.55 - v * 0.65;
          return l > 0.12 ? PAPER : (bayer(x, y) < 0.62 ? INK : PAPER);
        });
      }, INK, 2);
      oval(cx, 81, 14.0, 14.0, INK);
    }

    // Socket 1: faceted ruby gem (dramatic deep darks + razor-sharp white crystal facets)
    part(() => {
      oval(44, 81, 13.5, 13.5, (x, y) => {
        const u = (x - 44) / 13.5, v = (y - 81) / 13.5;
        const r = Math.hypot(u, v);
        // Octagonal crown table facet
        const inTable = Math.max(Math.abs(u), Math.abs(v)) < 0.45 && Math.abs(u) + Math.abs(v) < 0.66;
        if (inTable) return (u + v < -0.1) ? PAPER : (bayer(x, y) < 0.58 ? INK : PAPER);
        // Bold dark faceted skirt
        if (u + v < -0.35 && r > 0.46) return PAPER;
        if (u > 0.2 && v > 0.2) return INK;
        return bayer(x, y) < 0.78 ? INK : PAPER;
      });
      oval(39.5, 76.5, 3.0, 2.2, PAPER);
    }, INK, 1);

    // Socket 2: faceted sapphire gem (mid-tone crisp engraved blue crystal with bright white cross sparkle)
    part(() => {
      oval(78, 81, 13.5, 13.5, (x, y) => {
        const u = (x - 78) / 13.5, v = (y - 81) / 13.5;
        const inTable = Math.max(Math.abs(u), Math.abs(v)) < 0.46 && Math.abs(u) + Math.abs(v) < 0.68;
        if (inTable) return (u < 0.1 && v < 0.15) ? PAPER : (bayer(x, y) < 0.30 ? INK : PAPER);
        const facet = Math.floor((Math.atan2(v, u) + Math.PI) / (Math.PI / 4));
        const b = bayer(x, y);
        return b < ((facet & 1) ? 0.62 : 0.40) ? INK : PAPER;
      });
      oval(73.5, 76.5, 3.2, 2.4, PAPER);
    }, INK, 1);

    baseBuf.set(main);
  }

  buildBase();

  return function(frame = 0) {
    const t = ((frame % 46) + 46) % 46;
    const ph = t / 46 * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph);
    main.set(baseBuf);

    // Socket 3: empty golden slot with pulsing luminous rim and bold `+` insert mark
    const gcx = 112, gcy = 81;
    part(() => {
      oval(gcx, gcy, 15.2, 15.2, (x, y) => {
        const r = Math.hypot(x - gcx, y - gcy);
        if (r > 12.6) return (pulse > 0.35 || bayer(x, y) < 0.72) ? PAPER : INK;
        return INK;
      });
      // Pulsing golden inner cross `+`
      const hw = pulse > 0.5 ? 6 : 5;
      const th = pulse > 0.65 ? 3 : 2;
      rect(gcx - hw, gcy - Math.floor(th / 2), hw * 2 + 1, th, PAPER);
      rect(gcx - Math.floor(th / 2), gcy - hw, th, hw * 2 + 1, PAPER);
    }, INK, 1);

    // Crisp pulsing rays radiating around empty socket to invite placement
    if (pulse > 0.45) {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + 0.39;
        const r0 = 18.5;
        const r1 = 21 + pulse * 4;
        line(gcx + Math.cos(a) * r0, gcy + Math.sin(a) * r0, gcx + Math.cos(a) * r1, gcy + Math.sin(a) * r1, INK, 2);
      }
    }

    // Floating inverted-teardrop beacon cursor hovering above the empty socket
    const by = 32 + Math.sin(ph) * 4.5;
    part(() => {
      poly([[gcx, by + 11], [gcx - 8, by], [gcx, by - 9], [gcx + 8, by]], (x, y) => {
        if (x < gcx && y < by + 2) return PAPER;
        return bayer(x, y) < (pulse > 0.5 ? 0.16 : 0.42) ? INK : PAPER;
      });
      oval(gcx, by - 1, 2.2, 2.2, PAPER);
    }, INK, 2);

    // Subtle glints on the installed gems
    star(39, 73, Math.round(6 * Math.max(0, Math.sin(ph))));
    star(82, 74, Math.round(7 * Math.max(0, Math.sin(ph + 2.4))));

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return relic_socket_slot_ui_mono;
}
]);
