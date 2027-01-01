window.pixelBatch("8851-mono",[
function(){
const char_astronaut_suit_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === 'function' ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x; if (x > x1b) x1b = x;
    if (y < y0b) y0b = y; if (y > y1b) y1b = y;
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.max(rx, ry) + 1;
    const xa = Math.max(2, Math.floor(cx - R)), xb = Math.min(N - 3, Math.ceil(cx + R));
    const ya = Math.max(2, Math.floor(cy - R)), yb = Math.min(N - 3, Math.ceil(cy + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    const ya = Math.max(2, Math.floor(lo)), yb = Math.min(N - 3, Math.ceil(hi));
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(2, Math.round(xs[i])), xb = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function cap(ax, ay, bx, by, r0, r1, c) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    const xa = Math.max(2, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(N - 3, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(2, Math.floor(Math.min(ay, by) - R)), yb = Math.min(N - 3, Math.ceil(Math.max(ay, by) + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
      const ex = x - ax - dx * t, ey = y - ay - dy * t, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c); else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function stroke(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = 2) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const r2 = edge * edge + 0.35;
    const ya = Math.max(2, y0b), yb = Math.min(N - 3, y1b);
    const xa = Math.max(2, x0b), xb = Math.min(N - 3, x1b);
    if (edge > 0) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let dy = -edge; dy <= edge; dy++) {
          const ty = y + dy; if (ty < 2 || ty > N - 3) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const tx = x + dx; if (tx < 2 || tx > N - 3) continue;
            const ti = ty * N + tx;
            if (!temp[ti]) main[ti] = 1;
          }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * N;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }
  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, 2); px(cx, cy + i, 2); }
    }, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const fy = Math.round(Math.sin(ph) * 5.5);
    const wave = Math.sin(ph * 2) * 0.35;
    main.fill(0);

    // 1. Boxy EVA life-support backpack (PLSS) + comms antenna
    part(() => {
      // Antenna rising above left shoulder
      line(46, 52 + fy, 43, 21 + fy, 1, 2.6);
      line(45.5, 50 + fy, 42.6, 22 + fy, 2, 1);
      ell(43, 20 + fy, 3.2, 3.2, 2);
      // Backpack body
      poly([[37, 56 + fy], [66, 56 + fy], [66, 102 + fy], [37, 102 + fy]], (x, y) => {
        const u = (x - 37) / 29, v = (y - (56 + fy)) / 46;
        return bay(x, y) < clamp(0.14 + v * 0.25 + (1 - u) * 0.08, 0.05, 0.48) ? 1 : 2;
      });
      // Rib vents on backpack side
      for (let k = 0; k < 3; k++) line(41, 66 + fy + k * 7, 50, 66 + fy + k * 7, 1, 1.5);
      // Lower cylindrical oxygen pack
      ell(46, 98 + fy, 9, 5, (x, y) => bay(x, y) < 0.35 ? 1 : 2);
    }, 3);

    // 2. Floating legs & chunky moon boots (zero-gravity drift!)
    const lBob = Math.round(Math.sin(ph + 0.8) * 2.5);
    const rBob = Math.round(Math.sin(ph + 2.4) * 2.5);
    part(() => {
      // Left leg angled gently back
      cap(65, 104 + fy, 55, 122 + fy + lBob, 9.2, 8.2, (x, y) => bay(x, y) < (x > 63 ? 0.22 : 0.04) ? 1 : 2);
      // Ribbed knee rings
      stroke([[51, 113 + fy + lBob * 0.5], [64, 117 + fy + lBob * 0.5]], 1, 1.6);
      stroke([[49, 117 + fy + lBob * 0.5], [62, 121 + fy + lBob * 0.5]], 1, 1.6);
      // Left moon boot
      ell(49, 128 + fy + lBob, 11.5, 6.8, (x, y) => y > 130 + fy + lBob ? 1 : (bay(x, y) < 0.16 ? 1 : 2), -0.35);
      line(41, 126 + fy + lBob, 56, 121 + fy + lBob, 1, 1.3);

      // Right leg slightly lifted forward
      cap(86, 104 + fy, 96, 120 + fy + rBob, 9.5, 8.5, (x, y) => bay(x, y) < (x > 92 ? 0.3 : 0.05) ? 1 : 2);
      stroke([[83, 113 + fy + rBob * 0.5], [97, 110 + fy + rBob * 0.5]], 1, 1.6);
      stroke([[85, 117 + fy + rBob * 0.5], [99, 114 + fy + rBob * 0.5]], 1, 1.6);
      // Right moon boot
      ell(103, 124 + fy + rBob, 11.5, 6.8, (x, y) => y > 126 + fy + rBob ? 1 : (bay(x, y) < 0.22 ? 1 : 2), 0.25);
      line(95, 122 + fy + rBob, 110, 126 + fy + rBob, 1, 1.3);
    }, 3);

    // 3. Bulky puffy EVA suit torso, ribbed shoulders, chest control module
    part(() => {
      // Main torso pill
      ell(76, 86 + fy, 25, 22, (x, y) => {
        const u = (x - 76) / 25, v = (y - (86 + fy)) / 22;
        return bay(x, y) < clamp(0.03 + Math.max(0, u * 0.24 + v * 0.18), 0, 0.36) ? 1 : 2;
      });
      // Waist strap band
      cap(53, 98 + fy, 99, 98 + fy, 3.2, 3.2, (x, y) => bay(x, y) < 0.45 ? 1 : 2);
      // Neck pressure ring collar
      ell(76, 67 + fy, 17, 5, (x, y) => bay(x, y) < 0.58 ? 1 : 2);

      // Chest control pack panel (DCM)
      poly([[66, 75 + fy], [88, 75 + fy], [88, 92 + fy], [66, 92 + fy]], (x, y) => bay(x, y) < 0.16 ? 1 : 2);
      stroke([[66, 75 + fy], [88, 75 + fy], [88, 92 + fy], [66, 92 + fy], [66, 75 + fy]], 1, 1.4);
      // Switches & gauges on chest panel
      poly([[69, 78 + fy], [77, 78 + fy], [77, 83 + fy], [69, 83 + fy]], 1);
      px(71, 80 + fy, 2); px(74, 80 + fy, 2);
      ell(82, 80.5 + fy, 2.5, 2.5, 1); px(81.5, 80 + fy, 2);
      for (const sx of [70, 75, 80, 84]) ell(sx, 87.5 + fy, 1.5, 2.1, 1);

      // Left arm floating out
      cap(53, 76 + fy, 34, 89 + fy, 8, 7.2, (x, y) => bay(x, y) < (y > 85 + fy ? 0.25 : 0.04) ? 1 : 2);
      stroke([[40, 80 + fy], [46, 89 + fy]], 1, 1.5);
      // Left insulated glove (dark wrist ring)
      cap(36, 84 + fy, 39, 92 + fy, 2.6, 2.6, 1);
      ell(30, 91 + fy, 7.2, 6.2, (x, y) => bay(x, y) < 0.5 ? 1 : 2);
      ell(33, 86 + fy, 3, 2.8, (x, y) => bay(x, y) < 0.5 ? 1 : 2);
    }, 3);

    // 4. Right arm raised cheerfully waving in zero gravity!
    const elbowX = 109, elbowY = 74 + fy;
    const wAng = -1.2 + wave;
    const handX = elbowX + Math.cos(wAng) * 20;
    const handY = elbowY + Math.sin(wAng) * 20;
    part(() => {
      cap(96, 76 + fy, elbowX, elbowY, 8.2, 7.5, (x, y) => bay(x, y) < (y > 76 + fy ? 0.22 : 0.04) ? 1 : 2);
      cap(elbowX, elbowY, handX, handY, 7.4, 6.8, (x, y) => bay(x, y) < 0.14 ? 1 : 2);
      // Ribbed elbow lines
      stroke([[elbowX - 5, elbowY - 5], [elbowX + 4, elbowY + 5]], 1, 1.5);
      // Glove wrist ring
      const wx = handX - Math.cos(wAng) * 6, wy = handY - Math.sin(wAng) * 6;
      ell(wx, wy, 5.5, 5.5, 1);
      // Waving astronaut glove
      ell(handX, handY, 7.5, 6.8, (x, y) => bay(x, y) < 0.35 ? 1 : 2);
      // Cute waving thumb & finger arcs
      ell(handX - 5.5, handY + 1, 3.2, 2.6, 2);
      stroke([[handX - 2, handY - 5], [handX - 2, handY + 1]], 1, 1.2);
      stroke([[handX + 2, handY - 5], [handX + 2, handY + 1]], 1, 1.2);
    }, 2);

    // 5. Large iconic round white helmet with glossy reflective visor!
    const hx = 77, hy = 42 + fy;
    part(() => {
      // Helmet outer shell
      ell(hx, hy, 26.5, 25.5, (x, y) => {
        const u = (x - hx) / 26.5, v = (y - hy) / 25.5;
        return bay(x, y) < clamp(0.02 + Math.max(0, u * 0.25 + v * 0.18), 0, 0.38) ? 1 : 2;
      });
      // Outer visor rubber frame
      ell(hx + 3, hy + 2, 20.5, 16.5, (x, y) => bay(x, y) < 0.55 ? 1 : 2);
      // Solid glossy dark gold/ink visor dome with sleek diagonal reflection ribbon!
      ell(hx + 3.5, hy + 2.5, 18.2, 14.5, (x, y) => {
        const u = (x - (hx + 3.5)) / 18.2, v = (y - (hy + 2.5)) / 14.5;
        // Sleek narrow specular reflection stripe across upper-left visor
        if (Math.abs((u + 0.32) * 0.85 - (v + 0.2) * 0.95) < 0.14 && u > -0.7 && u < 0.1 && v > -0.75 && v < 0.25) return 2;
        if (u > -0.25 && u < -0.1 && v > -0.68 && v < -0.42) return 2;
        // Subtle lower-right horizon reflection band
        if (v > 0.52 && v < 0.72 && u > -0.35 && u < 0.65) return bay(x, y) < 0.58 ? 1 : 2;
        return 1;
      });
      // Crisp bright small glint speck on upper-left visor
      ell(hx - 6.5, hy - 3.5, 2.2, 3.2, 2);
      px(hx + 9, hy - 5, 2);
      // Side helmet comms pod & tiny indicator light
      ell(hx - 26, hy + 3, 4.2, 6.2, (x, y) => bay(x, y) < 0.35 ? 1 : 2);
      px(hx - 26, hy + 1, 2);
    }, 3);

    // 6. Floating zero-g stars around astronaut
    const stars = [[22, 34, 0], [126, 26, 12], [20, 114, 24], [134, 102, 36]];
    for (const [sx, sy, lag] of stars) {
      const p = Math.sin((f + lag) * Math.PI * 2 / 48) * 0.5 + 0.5;
      if (p > 0.35) star(sx, sy, Math.round((p - 0.35) * 10));
    }

    for (let i = 0; i < N * N; i++) {
      out[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_astronaut_suit_mono;
},
function(){
const char_soccer_player_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === 'function' ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x; if (x > x1b) x1b = x;
    if (y < y0b) y0b = y; if (y > y1b) y1b = y;
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.max(rx, ry) + 1;
    const xa = Math.max(2, Math.floor(cx - R)), xb = Math.min(N - 3, Math.ceil(cx + R));
    const ya = Math.max(2, Math.floor(cy - R)), yb = Math.min(N - 3, Math.ceil(cy + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    const ya = Math.max(2, Math.floor(lo)), yb = Math.min(N - 3, Math.ceil(hi));
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(2, Math.round(xs[i])), xb = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function cap(ax, ay, bx, by, r0, r1, c) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    const xa = Math.max(2, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(N - 3, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(2, Math.floor(Math.min(ay, by) - R)), yb = Math.min(N - 3, Math.ceil(Math.max(ay, by) + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
      const ex = x - ax - dx * t, ey = y - ay - dy * t, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c); else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function stroke(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = 2) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const r2 = edge * edge + 0.35;
    const ya = Math.max(2, y0b), yb = Math.min(N - 3, y1b);
    const xa = Math.max(2, x0b), xb = Math.min(N - 3, x1b);
    if (edge > 0) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let dy = -edge; dy <= edge; dy++) {
          const ty = y + dy; if (ty < 2 || ty > N - 3) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const tx = x + dx; if (tx < 2 || tx > N - 3) continue;
            const ti = ty * N + tx;
            if (!temp[ti]) main[ti] = 1;
          }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * N;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const beat = Math.abs(Math.sin(ph * 2));
    const bob = Math.round(beat * 4);
    const kick = Math.pow(Math.max(0, Math.sin(ph * 2)), 1.4);
    const ballY = 123 - Math.round(Math.pow(Math.sin(ph * 2), 2) * 32);
    const blink = f === 30 || f === 31;
    main.fill(0);

    // 1. Athletic arms swinging dynamically for balance
    part(() => {
      // Back/left arm
      cap(47, 73 - bob, 30, 88 - bob + Math.round(kick * 4), 5.2, 4.4, 2);
      poly([[43, 70 - bob], [55, 70 - bob], [48, 82 - bob], [37, 78 - bob]], (x, y) => bay(x, y) < 0.56 ? 1 : 2);
      ell(28, 91 - bob + Math.round(kick * 4), 4.8, 4.5, 2);
      // Right arm
      cap(81, 73 - bob, 98, 84 - bob - Math.round(kick * 5), 5.2, 4.4, 2);
      poly([[73, 70 - bob], [85, 70 - bob], [92, 78 - bob], [81, 82 - bob]], (x, y) => bay(x, y) < 0.62 ? 1 : 2);
      ell(100, 85 - bob - Math.round(kick * 5), 4.8, 4.5, 2);
    }, 2);

    // 2. Planted left leg + raised juggling right leg + soccer cleats
    part(() => {
      // Planted left leg
      cap(56, 108 - bob, 53, 129, 5.6, 4.6, 2);
      // Striped tall sock
      cap(54, 117 - bob * 0.4, 53, 129, 5.2, 4.8, (x, y) => (Math.floor(y) % 6 < 2 ? 2 : (bay(x, y) < 0.6 ? 1 : 2)));
      // Left studded cleat
      ell(51, 134, 10.5, 4.8, 1);
      line(44, 132, 57, 131, 2, 1.4);
      for (const cx of [44, 50, 56]) px(cx, 138, 1);

      // Kicking/juggling right leg lifted under the ball!
      const kx = 89 + Math.round(kick * 7);
      const ky = 114 - bob - Math.round(kick * 6);
      cap(75, 104 - bob, kx - 2, ky, 5.8, 4.8, 2);
      cap(kx - 2, ky, kx + 7, ky + 13 - Math.round(kick * 8), 5.0, 4.4, (x, y) => (Math.floor(y) % 6 < 2 ? 2 : (bay(x, y) < 0.65 ? 1 : 2)));
      // Kicking cleat angled up slightly
      ell(kx + 11, ky + 15 - Math.round(kick * 8), 10.5, 4.8, 1, -0.35);
      line(kx + 5, ky + 14 - Math.round(kick * 8), kx + 16, ky + 11 - Math.round(kick * 8), 2, 1.4);
    }, 2);

    // 3. Blue/white vertical striped jersey & dark shorts
    part(() => {
      // Athletic dark shorts
      poly([[46, 94 - bob], [82, 94 - bob], [86, 111 - bob], [66, 111 - bob], [64, 106 - bob], [62, 111 - bob], [42, 111 - bob]], (x, y) => {
        if (x < 46 || x > 82) return 2;
        return bay(x, y) < 0.72 ? 1 : 2;
      });
      // Vertical striped jersey torso
      poly([[47, 68 - bob], [81, 68 - bob], [83, 96 - bob], [45, 96 - bob]], (x, y) => {
        const stripe = Math.floor((x - 45) / 7) % 2 === 0;
        return stripe ? (bay(x, y) < 0.58 ? 1 : 2) : (bay(x, y) < 0.04 ? 1 : 2);
      });
      // White rounded V collar
      poly([[56, 68 - bob], [72, 68 - bob], [64, 76 - bob]], 2);
      // Small chest emblem crest
      ell(72, 78 - bob, 3.6, 4.2, 2);
      px(72, 78 - bob, 1);
    }, 3);

    // 4. Head, energetic spiky hair, bright sporty smile
    const hy = 46 - bob;
    part(() => {
      ell(64, hy + 5, 19.5, 18, 2);
      // Energetic swept spiky ink hair
      poly([
        [43, hy + 1], [38, hy - 14], [49, hy - 18], [52, hy - 30],
        [63, hy - 22], [73, hy - 31], [80, hy - 20], [92, hy - 19],
        [87, hy - 6], [85, hy + 4], [79, hy - 3], [72, hy + 2],
        [65, hy - 4], [57, hy + 2], [49, hy - 3], [45, hy + 4]
      ], (x, y) => {
        if (y < hy - 12 && ((x + y * 2) % 8 < 2)) return 2;
        return 1;
      });
      // Ears
      ell(44, hy + 6, 3.2, 4, 2);
      ell(84, hy + 6, 3.2, 4, 2);
      // Eyes looking slightly toward the juggling ball
      if (blink) {
        stroke([[54, hy + 7], [58, hy + 5], [62, hy + 7]], 1, 1.8);
        stroke([[69, hy + 7], [73, hy + 5], [77, hy + 7]], 1, 1.8);
      } else {
        ell(58, hy + 7, 3.6, 4.4, 1);
        ell(57.5, hy + 5.3, 1.4, 1.6, 2);
        ell(73, hy + 7, 3.6, 4.4, 1);
        ell(72.5, hy + 5.3, 1.4, 1.6, 2);
        line(53, hy + 1, 61, hy + 2, 1, 1.6);
        line(69, hy + 2, 77, hy + 1, 1, 1.6);
      }
      // Big energetic smile
      poly([[60, hy + 13.5], [72, hy + 13.5], [70, hy + 18], [62, hy + 18]], 1);
      line(61.5, hy + 14.8, 70.5, hy + 14.8, 2, 1.2);
    }, 3);

    // 5. Classic black-and-white pentagon soccer ball juggling up & down!
    const bx = 117, by = ballY, br = 16;
    const spin = ph * 2;
    part(() => {
      ell(bx, by, br, br, (x, y) => {
        const u = (x - bx) / br, v = (y - by) / br;
        return bay(x, y) < clamp(0.02 + Math.max(0, u * 0.25 + v * 0.28), 0, 0.34) ? 1 : 2;
      });
      // Center rotating pentagon patch
      const pcx = bx + Math.sin(spin) * 3, pcy = by + Math.cos(spin) * 2;
      const pent = [];
      for (let i = 0; i < 5; i++) {
        const a = spin + i * Math.PI * 2 / 5;
        pent.push([pcx + Math.cos(a) * 6.2, pcy + Math.sin(a) * 6.2]);
      }
      poly(pent, 1);
      // Seam lines extending to outer black panels
      for (let i = 0; i < 5; i++) {
        const a = spin + i * Math.PI * 2 / 5;
        const px1 = pcx + Math.cos(a) * 6.2, py1 = pcy + Math.sin(a) * 6.2;
        const px2 = bx + Math.cos(a) * (br - 1), py2 = by + Math.sin(a) * (br - 1);
        line(px1, py1, px2, py2, 1, 1.4);
        ell(px2, py2, 4.5, 4.2, 1);
      }
      // Crisp bright specular glint arc on upper-left of ball
      ell(bx - 5.5, by - 6.5, 3, 2, 2);
    }, 2);

    // Little bounce motion arcs underneath the juggling ball
    if (ballY < 114) {
      part(() => {
        line(bx - 8, ballY + br + 5, bx - 12, ballY + br + 10, 2, 1.8);
        line(bx, ballY + br + 6, bx, ballY + br + 13, 2, 1.8);
        line(bx + 8, ballY + br + 5, bx + 12, ballY + br + 10, 2, 1.8);
      }, 1);
    }

    for (let i = 0; i < N * N; i++) {
      out[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_soccer_player_mono;
},
function(){
const mon_green_slime_king_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === 'function' ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x; if (x > x1b) x1b = x;
    if (y < y0b) y0b = y; if (y > y1b) y1b = y;
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.max(rx, ry) + 1;
    const xa = Math.max(2, Math.floor(cx - R)), xb = Math.min(N - 3, Math.ceil(cx + R));
    const ya = Math.max(2, Math.floor(cy - R)), yb = Math.min(N - 3, Math.ceil(cy + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    const ya = Math.max(2, Math.floor(lo)), yb = Math.min(N - 3, Math.ceil(hi));
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(2, Math.round(xs[i])), xb = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function cap(ax, ay, bx, by, r0, r1, c) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    const xa = Math.max(2, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(N - 3, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(2, Math.floor(Math.min(ay, by) - R)), yb = Math.min(N - 3, Math.ceil(Math.max(ay, by) + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
      const ex = x - ax - dx * t, ey = y - ay - dy * t, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c); else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function stroke(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = 2) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const r2 = edge * edge + 0.35;
    const ya = Math.max(2, y0b), yb = Math.min(N - 3, y1b);
    const xa = Math.max(2, x0b), xb = Math.min(N - 3, x1b);
    if (edge > 0) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let dy = -edge; dy <= edge; dy++) {
          const ty = y + dy; if (ty < 2 || ty > N - 3) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const tx = x + dx; if (tx < 2 || tx > N - 3) continue;
            const ti = ty * N + tx;
            if (!temp[ti]) main[ti] = 1;
          }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * N;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    // Joyful squash & stretch hop!
    const hopCycle = Math.sin(ph * 2);
    const air = Math.max(0, hopCycle);
    const squash = hopCycle < 0 ? -hopCycle : 0;
    const stretch = 1 + air * 0.16 - squash * 0.14;
    const wide = 1 / Math.sqrt(stretch);
    const lift = Math.round(air * 16);
    const baseY = 132 - lift;
    const rx = 50 * wide;
    const ry = 42 * stretch;
    const cx = 78;
    const cy = baseY - ry * 0.85;
    const sway = Math.sin(ph * 2 - 0.5) * 0.25;
    const blink = f === 24 || f === 25 || f === 26;
    main.fill(0);

    // 1. Subtle ground jelly splash shadow (shrinks when airborne!)
    const shR = rx * (0.94 - air * 0.35);
    part(() => {
      ell(cx, 135, shR, 4.2 - air * 1.4, (x, y) => bay(x, y) < 0.62 ? 1 : 2);
    }, 0);

    // 2. Classic JRPG teardrop forest slime dome (unmistakably slime, never apple!)
    const topY = cy - ry - 4;
    part(() => {
      const ya = Math.max(24, Math.floor(topY - 2));
      const yb = Math.min(136, Math.ceil(baseY + 2));
      for (let y = ya; y <= yb; y++) {
        const v = (y - topY) / (baseY - topY);
        if (v < 0 || v > 1) continue;
        // Narrower rounded onion/teardrop crown swelling smoothly into wide plump gelatinous base!
        const crown = Math.sin(clamp(v, 0, 1) * Math.PI);
        const drop = Math.pow(v, 0.56);
        const hw = rx * 1.08 * Math.pow(crown, 0.52) * (0.68 + 0.44 * drop);
        const xa = Math.max(8, Math.floor(cx - hw));
        const xb = Math.min(148, Math.ceil(cx + hw));
        for (let x = xa; x <= xb; x++) {
          const u = (x - cx) / (hw || 1);
          // Translucent jelly lighting: bright top-left dome, lush Bayer body, crisp caustic bottom rim!
          let d = 0.08 + v * 0.56 + u * 0.16;
          if (v > 0.72 && v < 0.9 && Math.abs(u) < 0.78) d -= 0.28;
          if (u < -0.22 && v < 0.46) d -= 0.24;
          if (v > 0.92) d += 0.2;
          // Crisp tiny suspended bubbles inside translucent slime
          if (Math.hypot(x - (cx + 24 * wide), y - (cy - 2 * stretch)) < 4.2) { px(x, y, 2); continue; }
          if (Math.hypot(x - (cx - 29 * wide), y - (cy + 16 * stretch)) < 3.4) { px(x, y, 2); continue; }
          if (Math.hypot(x - (cx + 18 * wide), y - (cy + 20 * stretch)) < 2.6) { px(x, y, 2); continue; }
          px(x, y, bay(x, y) < clamp(d, 0.02, 0.84) ? 1 : 2);
        }
      }

      // Glossy bold white jelly specular patch on upper-left brow
      ell(cx - 17 * wide, cy - 13 * stretch, 10.5 * wide, 5.5 * stretch, 2, -0.68);
      ell(cx - 27 * wide, cy - 1 * stretch, 4.0 * wide, 3.0 * stretch, 2, -0.35);

      // Translucent curved light arc along lower rim
      stroke([
        [cx - 34 * wide, baseY - 12 * stretch],
        [cx - 10 * wide, baseY - 6 * stretch],
        [cx + 18 * wide, baseY - 8 * stretch]
      ], 2, 2.2);

      // Expressive cute slime face!
      const ey = cy + 6 * stretch;
      if (blink) {
        stroke([[cx - 20 * wide, ey], [cx - 14 * wide, ey - 3], [cx - 8 * wide, ey]], 1, 2.8);
        stroke([[cx + 8 * wide, ey], [cx + 14 * wide, ey - 3], [cx + 20 * wide, ey]], 1, 2.8);
      } else {
        ell(cx - 14 * wide, ey, 5.5, 7.2, 1);
        ell(cx - 15.8 * wide, ey - 2.6, 2.3, 2.7, 2);
        px(cx - 12.2 * wide, ey + 3, 2);

        ell(cx + 14 * wide, ey, 5.5, 7.2, 1);
        ell(cx + 12.2 * wide, ey - 2.6, 2.3, 2.7, 2);
        px(cx + 15.8 * wide, ey + 3, 2);
      }
      // Rosy jelly blush dots
      ell(cx - 26 * wide, ey + 7, 3.6, 2.0, (x, y) => bay(x, y) < 0.45 ? 1 : 2);
      ell(cx + 26 * wide, ey + 7, 3.6, 2.0, (x, y) => bay(x, y) < 0.45 ? 1 : 2);
      // Adorable tiny happy smile
      stroke([
        [cx - 6.5 * wide, ey + 8],
        [cx, ey + 12.5],
        [cx + 6.5 * wide, ey + 8]
      ], 1, 2.2);
    }, 3);

    // 3. Cute sprouting twin-leaf bud on top of slime crown!
    const stemBaseX = cx, stemBaseY = topY + 3;
    const stemTipX = cx + Math.sin(sway * 2) * 5, stemTipY = stemBaseY - 19;
    part(() => {
      // Curved green sprout stem
      stroke([[stemBaseX, stemBaseY], [stemBaseX + Math.sin(sway) * 2, stemBaseY - 10], [stemTipX, stemTipY]], 2, 4.2);
      stroke([[stemBaseX, stemBaseY], [stemBaseX + Math.sin(sway) * 2, stemBaseY - 10], [stemTipX, stemTipY]], 1, 1.3);

      // Left sprouting leaf
      const lx = stemTipX - 15, ly = stemTipY - 7 + Math.sin(sway * 2) * 3;
      ell(lx + 4, ly + 2, 14, 7.5, (x, y) => {
        if (y < ly + 1) return bay(x, y) < 0.14 ? 1 : 2;
        return bay(x, y) < 0.42 ? 1 : 2;
      }, -0.42 + sway);
      stroke([[stemTipX, stemTipY], [lx - 5, ly - 3]], 1, 1.4);

      // Right sprouting leaf
      const rx2 = stemTipX + 14, ry2 = stemTipY - 5 - Math.sin(sway * 2) * 3;
      ell(rx2 - 3, ry2 + 1, 12.5, 6.8, (x, y) => {
        if (y < ry2) return bay(x, y) < 0.16 ? 1 : 2;
        return bay(x, y) < 0.48 ? 1 : 2;
      }, 0.36 + sway);
      stroke([[stemTipX, stemTipY], [rx2 + 5, ry2 - 1]], 1, 1.4);
    }, 2);

    // 4. Tiny popping jelly droplets flying off sides during bounce!
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1;
      const t = ((f + i * 24) % 48) / 48;
      if (t < 0.55) {
        const u = t / 0.55;
        const dx = cx + side * (rx + 8 + u * 16);
        const dy = cy + 6 - Math.sin(u * Math.PI) * 22;
        if (dx > 12 && dx < 144) {
          part(() => ell(dx, dy, 3.8 - u * 1.4, 3.8 - u * 1.4, 2), 1);
        }
      }
    }

    for (let i = 0; i < N * N; i++) {
      out[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_green_slime_king_mono;
},
function(){
const mon_fire_imp_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === 'function' ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x; if (x > x1b) x1b = x;
    if (y < y0b) y0b = y; if (y > y1b) y1b = y;
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.max(rx, ry) + 1;
    const xa = Math.max(2, Math.floor(cx - R)), xb = Math.min(N - 3, Math.ceil(cx + R));
    const ya = Math.max(2, Math.floor(cy - R)), yb = Math.min(N - 3, Math.ceil(cy + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    const ya = Math.max(2, Math.floor(lo)), yb = Math.min(N - 3, Math.ceil(hi));
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(2, Math.round(xs[i])), xb = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function cap(ax, ay, bx, by, r0, r1, c) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    const xa = Math.max(2, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(N - 3, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(2, Math.floor(Math.min(ay, by) - R)), yb = Math.min(N - 3, Math.ceil(Math.max(ay, by) + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
      const ex = x - ax - dx * t, ey = y - ay - dy * t, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c); else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function stroke(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = 2) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const r2 = edge * edge + 0.35;
    const ya = Math.max(2, y0b), yb = Math.min(N - 3, y1b);
    const xa = Math.max(2, x0b), xb = Math.min(N - 3, x1b);
    if (edge > 0) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let dy = -edge; dy <= edge; dy++) {
          const ty = y + dy; if (ty < 2 || ty > N - 3) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const tx = x + dx; if (tx < 2 || tx > N - 3) continue;
            const ti = ty * N + tx;
            if (!temp[ti]) main[ti] = 1;
          }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * N;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const flap = Math.sin(ph * 4);
    const fy = Math.round(Math.sin(ph * 2) * 5);
    const cx = 68, cy = 78 + fy;
    main.fill(0);

    // 1. Scalloped bat wings flapping behind imp!
    const wingLift = flap * 14;
    part(() => {
      for (const s of [-1, 1]) {
        const wx0 = cx + s * 16, wy0 = cy - 4;
        const tipX = cx + s * 48, tipY = cy - 26 + wingLift;
        const midX = cx + s * 39, midY = cy - 4 + wingLift * 0.6;
        const lowX = cx + s * 28, lowY = cy + 12 + wingLift * 0.35;
        poly([
          [wx0, wy0], [cx + s * 30, cy - 24 + wingLift * 0.65],
          [tipX, tipY], [cx + s * 42, cy - 11 + wingLift * 0.8],
          [midX, midY], [cx + s * 32, cy + 4 + wingLift * 0.45],
          [lowX, lowY], [wx0, cy + 8]
        ], (x, y) => {
          const d = clamp(0.76 + (y - tipY) * 0.005, 0.64, 0.94);
          return bay(x, y) < d ? 1 : 2;
        });
        // Crisp white leading edge & bone struts
        stroke([[wx0, wy0], [cx + s * 30, cy - 24 + wingLift * 0.65], [tipX, tipY]], 2, 1.8);
        line(cx + s * 30, cy - 24 + wingLift * 0.65, midX, midY, 2, 1.1);
        line(cx + s * 30, cy - 24 + wingLift * 0.65, lowX, lowY, 2, 1.1);
      }
    }, 3);

    // 2. Curving devil tail tipped with a blazing flickering flame!
    const tailWag = Math.sin(ph * 2 - 0.8) * 6;
    const fBaseX = 122, fBaseY = 92 + fy * 0.4 + tailWag;
    part(() => {
      const tPts = [
        [cx + 12, cy + 20], [cx + 30, cy + 29],
        [cx + 46, cy + 26 + tailWag * 0.4],
        [fBaseX, fBaseY + 8], [fBaseX, fBaseY]
      ];
      stroke(tPts, 1, 5.2);
      stroke(tPts, (x, y) => bay(x, y) < 0.45 ? 1 : 2, 2.2);
    }, 2);
    // Flame tongue flickering dynamically at tail tip
    const fl = Math.sin(ph * 6) * 4;
    part(() => {
      poly([
        [fBaseX, fBaseY + 7], [fBaseX - 11, fBaseY - 2],
        [fBaseX - 10, fBaseY - 17 + fl * 0.4], [fBaseX - 3, fBaseY - 12],
        [fBaseX + 1 + fl * 0.4, fBaseY - 30 - Math.abs(fl * 0.5)],
        [fBaseX + 8, fBaseY - 14], [fBaseX + 14, fBaseY - 19 - fl * 0.4],
        [fBaseX + 12, fBaseY - 1]
      ], (x, y) => {
        const d = Math.hypot(x - fBaseX, y - (fBaseY - 5));
        if (d < 9) return 2; // incandescent pure white inner flame core
        return bay(x, y) < clamp((d - 9) / 18 * 0.55 + 0.12, 0.08, 0.62) ? 1 : 2;
      });
      // Inner pure white tear flame
      ell(fBaseX, fBaseY - 4, 6.5, 8.5, 2);
    }, 2);
    // Floating flame ember sparks
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 16) % 48) / 48;
      const sx = fBaseX + Math.sin(t * Math.PI * 2 + i * 2) * 11;
      const sy = fBaseY - 28 - t * 24;
      if (sy > 12 && sx < 145) {
        part(() => ell(sx, sy, 2.2 - t * 1.1, 2.2 - t * 1.1, 2), 1);
      }
    }

    // 3. Agile legs with tiny pointed hooves floating in air
    part(() => {
      cap(cx - 10, cy + 16, cx - 18, cy + 31, 6.2, 4.5, (x, y) => bay(x, y) < 0.46 ? 1 : 2);
      poly([[cx - 23, cy + 32], [cx - 14, cy + 30], [cx - 17, cy + 40], [cx - 25, cy + 38]], 1);
      cap(cx + 10, cy + 16, cx + 19, cy + 30, 6.2, 4.5, (x, y) => bay(x, y) < 0.52 ? 1 : 2);
      poly([[cx + 14, cy + 29], [cx + 23, cy + 30], [cx + 24, cy + 39], [cx + 15, cy + 38]], 1);
    }, 2);

    // 4. Imp torso + light belly plate + mischievous outstretched clawed arms
    part(() => {
      ell(cx, cy + 7, 17, 18, (x, y) => {
        const u = (x - cx) / 17, v = (y - (cy + 7)) / 18;
        return bay(x, y) < clamp(0.42 + u * 0.2 + v * 0.2, 0.22, 0.72) ? 1 : 2;
      });
      // Lighter belly patch
      ell(cx, cy + 11, 9.5, 11, (x, y) => bay(x, y) < 0.14 ? 1 : 2);
      // Left arm raised playfully
      cap(cx - 15, cy + 1, cx - 30, cy + 10, 4.8, 3.8, (x, y) => bay(x, y) < 0.42 ? 1 : 2);
      ell(cx - 32, cy + 12, 4.5, 4.2, (x, y) => bay(x, y) < 0.4 ? 1 : 2);
      // Right arm pointing mischievously toward flame
      cap(cx + 15, cy + 1, cx + 31, cy - 3, 4.8, 3.8, (x, y) => bay(x, y) < 0.5 ? 1 : 2);
      ell(cx + 33, cy - 3, 4.5, 4.2, (x, y) => bay(x, y) < 0.45 ? 1 : 2);
    }, 3);

    // 5. Head, pointed ears, curved horns, glowing mischievous grin!
    const hy = cy - 22;
    part(() => {
      // Pointed side ears
      poly([[cx - 18, hy - 3], [cx - 36, hy - 14], [cx - 21, hy + 10]], (x, y) => bay(x, y) < 0.45 ? 1 : 2);
      poly([[cx + 18, hy - 3], [cx + 36, hy - 14], [cx + 21, hy + 10]], (x, y) => bay(x, y) < 0.58 ? 1 : 2);
      stroke([[cx - 22, hy + 1], [cx - 31, hy - 8]], 1, 1.4);
      stroke([[cx + 22, hy + 1], [cx + 31, hy - 8]], 1, 1.4);

      // Curved sharp devil horns on crown
      poly([[cx - 12, hy - 14], [cx - 23, hy - 34], [cx - 14, hy - 25], [cx - 6, hy - 16]], (x, y) => bay(x, y) < (x > cx - 12 ? 0.35 : 0.06) ? 1 : 2);
      poly([[cx + 12, hy - 14], [cx + 23, hy - 34], [cx + 14, hy - 25], [cx + 6, hy - 16]], (x, y) => bay(x, y) < (x > cx + 12 ? 0.45 : 0.12) ? 1 : 2);
      // Horn ridges
      line(cx - 17, hy - 23, cx - 10, hy - 20, 1, 1.2);
      line(cx + 10, hy - 20, cx + 17, hy - 23, 1, 1.2);

      // Round mischievous head
      ell(cx, hy, 22.5, 19.5, (x, y) => {
        const u = (x - cx) / 22.5, v = (y - hy) / 19.5;
        return bay(x, y) < clamp(0.32 + u * 0.24 + v * 0.18, 0.1, 0.68) ? 1 : 2;
      });
      // Bright mischievous forehead glint
      ell(cx - 9, hy - 10, 6, 3.2, 2, -0.4);
      // Fierce cute angled glowing eyes
      poly([[cx - 16, hy - 4], [cx - 4, hy + 1], [cx - 6, hy + 7], [cx - 14, hy + 5]], 2);
      ell(cx - 9.5, hy + 2.5, 2.2, 3.2, 1);
      px(cx - 10.2, hy + 1, 2);

      poly([[cx + 16, hy - 4], [cx + 4, hy + 1], [cx + 6, hy + 7], [cx + 14, hy + 5]], 2);
      ell(cx + 9.5, hy + 2.5, 2.2, 3.2, 1);
      px(cx + 8.8, hy + 1, 2);

      // Mischievous wide toothy grin with cute little fangs!
      poly([[cx - 12, hy + 9], [cx + 12, hy + 9], [cx + 8, hy + 15.5], [cx - 8, hy + 15.5]], 1);
      poly([[cx - 8, hy + 9], [cx - 6, hy + 13], [cx - 4, hy + 9]], 2);
      poly([[cx + 4, hy + 9], [cx + 6, hy + 13], [cx + 8, hy + 9]], 2);
    }, 3);

    for (let i = 0; i < N * N; i++) {
      out[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_fire_imp_mono;
},
function(){
const mon_ice_golem_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hatch = (gap, dx, dy, w = 1) => (x, y) => (((x * dx + y * dy) % gap + gap) % gap < w ? 1 : 2);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === 'function' ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x; if (x > x1b) x1b = x;
    if (y < y0b) y0b = y; if (y > y1b) y1b = y;
  }
  function ell(cx, cy, rx, ry, c) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(N - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(N - 3, Math.ceil(cy + ry + 1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    const ya = Math.max(2, Math.floor(lo)), yb = Math.min(N - 3, Math.ceil(hi));
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(2, Math.round(xs[i])), xb = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c); else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function stroke(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = 2) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const r2 = edge * edge + 0.35;
    const ya = Math.max(2, y0b), yb = Math.min(N - 3, y1b);
    const xa = Math.max(2, x0b), xb = Math.min(N - 3, x1b);
    if (edge > 0) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let dy = -edge; dy <= edge; dy++) {
          const ty = y + dy; if (ty < 2 || ty > N - 3) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const tx = x + dx; if (tx < 2 || tx > N - 3) continue;
            const ti = ty * N + tx;
            if (!temp[ti]) main[ti] = 1;
          }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * N;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }
  function facet(pts, shade) {
    poly(pts, (x, y) => bay(x, y) < shade ? 1 : 2);
  }
  function flake(cx, cy, r) {
    part(() => {
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        line(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2, 1.4);
      }
    }, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const heave = Math.round(Math.sin(ph) * 3.0);
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;
    main.fill(0);

    // 1. Massive faceted ice pillar legs & crystal boots (tucked cleanly for occ ~82%)
    part(() => {
      // Left leg
      facet([[52, 99 + heave * 0.4], [73, 99 + heave * 0.4], [71, 127], [49, 127]], 0.14);
      facet([[64, 99 + heave * 0.4], [73, 99 + heave * 0.4], [71, 127], [62, 127]], 0.42);
      facet([[45, 121], [72, 121], [74, 130], [42, 130]], 0.25);
      stroke([[47, 123], [63, 123]], 2, 1.6);
      // Right leg
      facet([[83, 99 + heave * 0.4], [104, 99 + heave * 0.4], [107, 127], [85, 127]], 0.24);
      facet([[97, 99 + heave * 0.4], [104, 99 + heave * 0.4], [107, 127], [96, 127]], 0.56);
      facet([[84, 121], [111, 121], [114, 130], [82, 130]], 0.36);
      stroke([[85, 123], [100, 123]], 2, 1.6);
    }, 3);

    // 2. Massive geometric ice torso + pelvis + glowing diamond crystal core!
    const ty = 55 + heave;
    part(() => {
      // Pelvis block
      facet([[55, 92 + heave], [101, 92 + heave], [94, 105 + heave * 0.5], [62, 105 + heave * 0.5]], 0.32);
      line(78, 94 + heave, 78, 104 + heave * 0.5, 1, 1.5);

      // Broad faceted crystal chest block
      poly([[46, ty], [110, ty], [102, ty + 40], [54, ty + 40]], (x, y) => {
        if (x < 68) return bay(x, y) < 0.08 ? 1 : 2;
        if (x < 88) return bay(x, y) < 0.2 ? 1 : 2;
        return hatch(4, 1, -1, 1)(x, y) === 1 ? 1 : (bay(x, y) < 0.4 ? 1 : 2);
      });
      // Internal ice fracture planes & bright facet ridge highlights
      stroke([[46, ty], [68, ty + 13], [61, ty + 39]], 1, 1.6);
      stroke([[110, ty], [88, ty + 13], [95, ty + 39]], 1, 1.6);
      stroke([[49, ty + 3], [67, ty + 14]], 2, 2.0);
      stroke([[48, ty + 2], [51, ty + 23]], 2, 1.8);

      // Recessed dark crystal core cavity
      poly([[78, ty + 6], [92, ty + 20], [78, ty + 34], [64, ty + 20]], 1);
      // Glowing magic diamond crystal core pulsing inside chest!
      const cr = 1 + pulse * 0.16;
      poly([
        [78, ty + 20 - 10 * cr], [78 + 9.5 * cr, ty + 20],
        [78, ty + 20 + 10 * cr], [78 - 9.5 * cr, ty + 20]
      ], 2);
      line(78, ty + 10, 78, ty + 30, 1, 1.1);
      line(68, ty + 20, 88, ty + 20, 1, 1.1);
      if (pulse > 0.5) {
        ell(78, ty + 20, 3.6, 3.6, 2);
      }
    }, 3);

    // 3. Huge jagged crystal shoulder pauldrons & heavy piston ice fists!
    part(() => {
      // Left shoulder crystal spikes
      facet([[28, ty - 14], [49, ty - 7], [52, ty + 17], [29, ty + 15], [22, ty + 2]], 0.08);
      facet([[43, ty - 7], [52, ty + 17], [39, ty + 16]], 0.34);
      stroke([[29, ty - 11], [25, ty + 2], [31, ty + 12]], 2, 2);
      // Left heavy forearm & huge faceted fist
      facet([[25, ty + 17], [47, ty + 17], [44, ty + 39], [23, ty + 38]], 0.14);
      facet([[20, ty + 38], [46, ty + 38], [44, ty + 60], [21, ty + 60]], 0.18);
      facet([[36, ty + 38], [46, ty + 38], [44, ty + 60], [34, ty + 60]], 0.45);
      line(24, ty + 49, 43, ty + 49, 1, 1.5);
      line(29, ty + 39, 29, ty + 59, 1, 1.4);

      // Right shoulder crystal spikes
      facet([[107, ty - 7], [128, ty - 16], [134, ty + 2], [127, ty + 15], [104, ty + 17]], 0.28);
      facet([[120, ty - 12], [134, ty + 2], [127, ty + 15], [115, ty + 16]], 0.56);
      stroke([[108, ty - 5], [126, ty - 13]], 2, 1.8);
      // Right heavy forearm & huge faceted fist
      facet([[109, ty + 17], [131, ty + 17], [133, ty + 38], [112, ty + 39]], 0.36);
      facet([[110, ty + 38], [136, ty + 38], [135, ty + 60], [112, ty + 60]], 0.4);
      facet([[127, ty + 38], [136, ty + 38], [135, ty + 60], [125, ty + 60]], 0.62);
      line(113, ty + 49, 132, ty + 49, 1, 1.5);
      line(127, ty + 39, 127, ty + 59, 1, 1.4);
    }, 3);

    // 4. Angular geometric ice crown head + fierce glowing slit eyes
    const hy = 39 + heave;
    part(() => {
      // Crystal crown spikes atop head
      facet([[64, hy - 8], [67, hy - 19], [75, hy - 11]], 0.08);
      facet([[73, hy - 10], [78, hy - 21], [85, hy - 10]], 0.14);
      facet([[82, hy - 10], [89, hy - 18], [92, hy - 8]], 0.35);

      // Blocky faceted ice head
      poly([[60, hy - 9], [96, hy - 9], [93, hy + 17], [63, hy + 17]], (x, y) => {
        if (x < 78) return bay(x, y) < 0.12 ? 1 : 2;
        return bay(x, y) < 0.38 ? 1 : 2;
      });
      stroke([[62, hy - 7], [64, hy + 14]], 2, 1.8);
      line(78, hy - 9, 78, hy + 17, 1, 1.4);
      // Dark eye visor recess + bright glowing crystalline eyes!
      poly([[64, hy - 1], [92, hy - 1], [90, hy + 7], [66, hy + 7]], 1);
      poly([[67, hy + 1], [75, hy + 3], [74, hy + 5.5], [68, hy + 4.5]], 2);
      poly([[89, hy + 1], [81, hy + 3], [82, hy + 5.5], [88, hy + 4.5]], 2);
      // Heavy angular jaw seam
      stroke([[67, hy + 12], [78, hy + 14], [89, hy + 12]], 1, 1.6);
    }, 3);

    // 5. Drifting cold snowflake crystal motes around the golem
    const flakes = [[24, 34, 0], [132, 32, 14], [19, 78, 26], [137, 78, 38]];
    for (const [fx0, fy0, lag] of flakes) {
      const t = ((f + lag) % 48) / 48;
      const fx = fx0 + Math.sin(t * Math.PI * 2) * 2.5;
      const fyy = fy0 + t * 18 - 9;
      if (fyy > 20 && fyy < 130) flake(fx, fyy, 4.2 + Math.sin(t * Math.PI) * 1.6);
    }

    for (let i = 0; i < N * N; i++) {
      out[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_ice_golem_mono;
},
function(){
const mon_shadow_bat_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === 'function' ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x; if (x > x1b) x1b = x;
    if (y < y0b) y0b = y; if (y > y1b) y1b = y;
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.max(rx, ry) + 1;
    const xa = Math.max(2, Math.floor(cx - R)), xb = Math.min(N - 3, Math.ceil(cx + R));
    const ya = Math.max(2, Math.floor(cy - R)), yb = Math.min(N - 3, Math.ceil(cy + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    const ya = Math.max(2, Math.floor(lo)), yb = Math.min(N - 3, Math.ceil(hi));
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(2, Math.round(xs[i])), xb = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c); else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function stroke(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = 2) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const r2 = edge * edge + 0.35;
    const ya = Math.max(2, y0b), yb = Math.min(N - 3, y1b);
    const xa = Math.max(2, x0b), xb = Math.min(N - 3, x1b);
    if (edge > 0) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let dy = -edge; dy <= edge; dy++) {
          const ty = y + dy; if (ty < 2 || ty > N - 3) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const tx = x + dx; if (tx < 2 || tx > N - 3) continue;
            const ti = ty * N + tx;
            if (!temp[ti]) main[ti] = 1;
          }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * N;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const flap = Math.sin(ph * 2);
    const by = 80 - Math.round(Math.sin(ph * 2 - 0.5) * 9);
    const cx = 78;
    main.fill(0);

    // 1. Wide jagged scalloped shadow bat wings sweeping dramatically!
    const elbowY = by - 20 + flap * 10;
    const tipY = by - 36 + flap * 26;
    const dropY = by + 18 + flap * 16;
    part(() => {
      for (const s of [-1, 1]) {
        const shoulder = [cx + s * 15, by - 4];
        const elbow = [cx + s * 36, elbowY];
        const tip = [cx + s * 64, tipY];
        const p2 = [cx + s * 56, by + 1 + flap * 19];
        const p3 = [cx + s * 42, dropY];
        const p4 = [cx + s * 28, dropY - 2 - flap * 4];
        const hip = [cx + s * 13, by + 16];

        // Curved scalloped inner bay vertices
        const b1 = [cx + s * 53, by - 11 + flap * 21];
        const b2 = [cx + s * 43, by + 4 + flap * 14];
        const b3 = [cx + s * 31, by + 10 + flap * 9];
        const b4 = [cx + s * 20, by + 10 + flap * 4];

        poly([shoulder, elbow, tip, b1, p2, b2, p3, b3, p4, b4, hip], (x, y) => {
          const dist = Math.hypot(x - cx, y - by);
          // Rich dark shadow bat membrane with crisp stippled charcoal folds
          const fold = Math.sin((x - cx) * 0.16) * 0.12;
          const d = clamp(0.76 + fold + (dist > 42 ? 0.1 : -0.06), 0.58, 0.96);
          return bay(x, y) < d ? 1 : 2;
        });

        // Bold crisp white upper wing bone highlight & continuous radial bone veins!
        stroke([shoulder, elbow, tip], 2, 2.8);
        stroke([elbow, p2], 2, 2.0);
        stroke([elbow, p3], 2, 2.0);
        stroke([elbow, p4], 2, 1.8);
        // Tiny white thumb claw at elbow apex
        poly([
          [elbow[0] - s * 2, elbow[1] - 1],
          [elbow[0] + s * 2, elbow[1] - 9],
          [elbow[0] + s * 4, elbow[1] - 1]
        ], 2);
      }
    }, 3);

    // 2. Little curled bat feet tucked beneath fluffy torso
    part(() => {
      for (const s of [-1, 1]) {
        const fx = cx + s * 8, fy = by + 26;
        line(fx, fy - 5, fx + s * 2, fy + 4, 2, 2.5);
        line(fx + s * 2, fy + 4, fx + s * 5, fy + 7, 2, 1.8);
        line(fx + s * 2, fy + 4, fx - s * 1, fy + 7, 2, 1.8);
      }
    }, 2);

    // 3. Fuzzy rounded bat torso + big pointed ears + glowing fierce eyes + fangs!
    part(() => {
      // Big pointed shadow bat ears
      poly([[cx - 21, by - 14], [cx - 26, by - 40], [cx - 5, by - 22]], (x, y) => bay(x, y) < 0.85 ? 1 : 2);
      poly([[cx + 21, by - 14], [cx + 26, by - 40], [cx + 5, by - 22]], (x, y) => bay(x, y) < 0.9 ? 1 : 2);
      // Inner hatched ear hollows (gives awesome readable depth!)
      poly([[cx - 18, by - 17], [cx - 22, by - 33], [cx - 10, by - 21]], (x, y) => bay(x, y) < 0.36 ? 1 : 2);
      poly([[cx + 18, by - 17], [cx + 22, by - 33], [cx + 10, by - 21]], (x, y) => bay(x, y) < 0.44 ? 1 : 2);

      // Plump fuzzy round body & head silhouette
      ell(cx, by + 2, 23, 25, (x, y) => {
        const u = (x - cx) / 23, v = (y - (by + 2)) / 25;
        // Dramatic dark silhouette with crisp stippled top-left rim sheen
        if (u < -0.18 && v < -0.15) return bay(x, y) < 0.56 ? 1 : 2;
        return bay(x, y) < clamp(0.84 + u * 0.14 + v * 0.08, 0.65, 0.98) ? 1 : 2;
      });
      // Fluffy white chest fur tufts
      poly([
        [cx - 11, by + 13], [cx - 5, by + 20], [cx, by + 15], [cx + 5, by + 20], [cx + 11, by + 13],
        [cx + 6, by + 23], [cx, by + 19], [cx - 6, by + 23]
      ], (x, y) => bay(x, y) < 0.38 ? 1 : 2);
      // Upper crown fur sheen highlight arc
      stroke([[cx - 14, by - 11], [cx - 6, by - 18], [cx + 4, by - 19]], 2, 2);

      // Fierce glowing angled shadow bat eyes!
      poly([[cx - 16, by - 7], [cx - 4, by - 2], [cx - 6, by + 5], [cx - 15, by + 3]], 2);
      ell(cx - 9.5, by + 0.5, 2.0, 2.8, 1);
      px(cx - 10, by - 0.8, 2);

      poly([[cx + 16, by - 7], [cx + 4, by - 2], [cx + 6, by + 5], [cx + 15, by + 3]], 2);
      ell(cx + 9.5, by + 0.5, 2.0, 2.8, 1);
      px(cx + 9, by - 0.8, 2);

      // Snarling toothy mouth with sharp white vampire fangs!
      stroke([[cx - 9, by + 10], [cx, by + 8], [cx + 9, by + 10]], 2, 1.4);
      poly([[cx - 7, by + 9.5], [cx - 5, by + 16], [cx - 2.5, by + 9.5]], 2);
      poly([[cx + 7, by + 9.5], [cx + 5, by + 16], [cx + 2.5, by + 9.5]], 2);
    }, 3);

    // Subtle crisp wing-flap air arc lines at high/low peaks
    if (Math.abs(flap) > 0.65) {
      part(() => {
        const ay = flap > 0 ? by - 46 : by + 34;
        line(cx - 58, ay, cx - 44, ay + (flap > 0 ? 4 : -4), 2, 1.6);
        line(cx + 58, ay, cx + 44, ay + (flap > 0 ? 4 : -4), 2, 1.6);
      }, 1);
    }

    for (let i = 0; i < N * N; i++) {
      out[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_shadow_bat_mono;
},
function(){
const mon_mushroom_walker_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hatch = (gap, dx, dy, w = 1) => (x, y) => (((x * dx + y * dy) % gap + gap) % gap < w ? 1 : 2);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === 'function' ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x; if (x > x1b) x1b = x;
    if (y < y0b) y0b = y; if (y > y1b) y1b = y;
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.max(rx, ry) + 1;
    const xa = Math.max(2, Math.floor(cx - R)), xb = Math.min(N - 3, Math.ceil(cx + R));
    const ya = Math.max(2, Math.floor(cy - R)), yb = Math.min(N - 3, Math.ceil(cy + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function cap(ax, ay, bx, by, r0, r1, c) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    const xa = Math.max(2, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(N - 3, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(2, Math.floor(Math.min(ay, by) - R)), yb = Math.min(N - 3, Math.ceil(Math.max(ay, by) + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
      const ex = x - ax - dx * t, ey = y - ay - dy * t, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c); else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function stroke(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = 2) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const r2 = edge * edge + 0.35;
    const ya = Math.max(2, y0b), yb = Math.min(N - 3, y1b);
    const xa = Math.max(2, x0b), xb = Math.min(N - 3, x1b);
    if (edge > 0) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let dy = -edge; dy <= edge; dy++) {
          const ty = y + dy; if (ty < 2 || ty > N - 3) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const tx = x + dx; if (tx < 2 || tx > N - 3) continue;
            const ti = ty * N + tx;
            if (!temp[ti]) main[ti] = 1;
          }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * N;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const walk = Math.sin(ph * 2);
    const bounce = Math.round(Math.abs(walk) * 4);
    const tilt = walk * 0.1;
    const cx = 78;
    const blink = f === 28 || f === 29;
    main.fill(0);

    // 1. Subtle waddling ground shadow
    part(() => {
      ell(cx, 134, 42, 6, (x, y) => bay(x, y) < 0.7 ? 1 : 2);
    }, 0);

    // 2. Stubby cheerful stepping legs & little brown/ink boots
    const lLift = Math.max(0, Math.round(walk * 6));
    const rLift = Math.max(0, Math.round(-walk * 6));
    part(() => {
      cap(63, 113 - bounce, 59, 129 - lLift, 7.5, 6.5, (x, y) => bay(x, y) < 0.12 ? 1 : 2);
      ell(56, 132 - lLift, 11, 6.5, (x, y) => bay(x, y) < (y < 129 - lLift ? 0.3 : 0.72) ? 1 : 2);
      cap(93, 113 - bounce, 97, 129 - rLift, 7.5, 6.5, (x, y) => bay(x, y) < 0.22 ? 1 : 2);
      ell(100, 132 - rLift, 11, 6.5, (x, y) => bay(x, y) < (y < 129 - rLift ? 0.36 : 0.76) ? 1 : 2);
    }, 2);

    // 3. Cute swinging stubby mushroom arms
    part(() => {
      cap(52, 99 - bounce, 36, 108 - bounce - walk * 5, 6.2, 5.2, 2);
      cap(104, 99 - bounce, 120, 108 - bounce + walk * 5, 6.2, 5.2, 2);
    }, 2);

    // 4. Plump cream stalk body with cheerful face!
    const bodyY = 100 - bounce;
    part(() => {
      ell(cx, bodyY, 29, 25, (x, y) => {
        const u = (x - cx) / 29, v = (y - bodyY) / 25;
        // Soft plush Bayer shading under cap and on lower-right cheek
        if (v < -0.45) return bay(x, y) < 0.4 ? 1 : 2;
        const d = 0.02 + Math.max(0, u * 0.24) + Math.max(0, v * 0.16);
        return bay(x, y) < clamp(d, 0, 0.34) ? 1 : 2;
      });
      // Cute wide-set face
      if (blink) {
        stroke([[63, bodyY + 1], [67, bodyY - 2], [71, bodyY + 1]], 1, 2.2);
        stroke([[85, bodyY + 1], [89, bodyY - 2], [93, bodyY + 1]], 1, 2.2);
      } else {
        ell(67, bodyY + 1, 4.2, 5.5, 1);
        ell(65.8, bodyY - 1.2, 1.7, 2.0, 2);
        ell(89, bodyY + 1, 4.2, 5.5, 1);
        ell(87.8, bodyY - 1.2, 1.7, 2.0, 2);
      }
      // Rosy stippled cheeks & tiny happy smile
      ell(58, bodyY + 7, 3.2, 1.8, (x, y) => bay(x, y) < 0.45 ? 1 : 2);
      ell(98, bodyY + 7, 3.2, 1.8, (x, y) => bay(x, y) < 0.45 ? 1 : 2);
      stroke([[72, bodyY + 8], [78, bodyY + 12], [84, bodyY + 8]], 1, 2);
    }, 3);

    // 5. Huge plump polka-dot mushroom cap with radiating gills underneath!
    const capX = cx + Math.round(walk * 2);
    const capY = 60 - bounce;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const rotPt = (dx, dy) => [capX + dx * ca - dy * sa, capY + dx * sa + dy * ca];
    part(() => {
      // Cream gill underside ellipse
      ell(capX, capY + 21, 49, 13, (x, y) => {
        const dx = (x - capX), dy = (y - (capY + 17));
        const a = Math.atan2(dy * 2.2, dx);
        const rib = Math.sin(a * 14);
        return rib > 0.35 ? 1 : 2;
      }, tilt);

      // Huge plump dome cap (red represented by lush woodcut dark-mid Bayer + crisp white spots!)
      const ya = Math.max(12, Math.floor(capY - 40));
      const yb = Math.min(96, Math.ceil(capY + 26));
      const xa = Math.max(14, Math.floor(capX - 58));
      const xb = Math.min(142, Math.ceil(capX + 58));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const dx0 = x - capX, dy0 = y - capY;
        const dx = dx0 * ca + dy0 * sa;
        const dy = -dx0 * sa + dy0 * ca;
        // Dome top curved strongly, gently arched lower rim
        if (dy > 20 - (dx * dx) / 600) continue;
        const u = dx / 54, v = (dy + 34) / 56;
        if (v < 0) continue;
        const profile = Math.pow(Math.sin(clamp(v, 0, 1) * Math.PI * 0.62), 0.72);
        if (Math.abs(u) > profile * 1.04) continue;
        const shade = clamp(0.46 + u * 0.28 + v * 0.22, 0.28, 0.9);
        px(x, y, bay(x, y) < shade ? 1 : 2);
      }

      // Iconic big snowy-white mushroom polka dots (with soft ink lower rim!)
      const spots = [
        [0, -16, 12.5, 9.5],
        [-30, -2, 11.5, 9.5],
        [30, -2, 11.5, 9.5],
        [-42, 12, 7.5, 6.0],
        [43, 12, 7.2, 5.8],
        [-12, 9, 8.8, 7.0],
        [15, 11, 8.2, 6.5]
      ];
      for (const [sx, sy, srx, sry] of spots) {
        const [wx, wy] = rotPt(sx, sy);
        ell(wx, wy + 1.2, srx + 1.2, sry + 1.0, 1, tilt);
        ell(wx, wy, srx, sry, (x, y) => {
          return y > wy + sry * 0.55 ? (bay(x, y) < 0.22 ? 1 : 2) : 2;
        }, tilt);
      }
      // Crisp bright cap upper-left rim sheen
      const r1 = rotPt(-34, -17), r2 = rotPt(-18, -28), r3 = rotPt(-3, -31);
      stroke([r1, r2, r3], 2, 2.2);
    }, 3);

    for (let i = 0; i < N * N; i++) {
      out[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_mushroom_walker_mono;
},
function(){
const mon_stone_gargoyle_mini_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === 'function' ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x; if (x > x1b) x1b = x;
    if (y < y0b) y0b = y; if (y > y1b) y1b = y;
  }
  function ell(cx, cy, rx, ry, c) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(N - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(N - 3, Math.ceil(cy + ry + 1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    const ya = Math.max(2, Math.floor(lo)), yb = Math.min(N - 3, Math.ceil(hi));
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(2, Math.round(xs[i])), xb = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function cap(ax, ay, bx, by, r0, r1, c) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    const xa = Math.max(2, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(N - 3, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(2, Math.floor(Math.min(ay, by) - R)), yb = Math.min(N - 3, Math.ceil(Math.max(ay, by) + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
      const ex = x - ax - dx * t, ey = y - ay - dy * t, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c); else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function stroke(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = 2) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const r2 = edge * edge + 0.35;
    const ya = Math.max(2, y0b), yb = Math.min(N - 3, y1b);
    const xa = Math.max(2, x0b), xb = Math.min(N - 3, x1b);
    if (edge > 0) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let dy = -edge; dy <= edge; dy++) {
          const ty = y + dy; if (ty < 2 || ty > N - 3) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const tx = x + dx; if (tx < 2 || tx > N - 3) continue;
            const ti = ty * N + tx;
            if (!temp[ti]) main[ti] = 1;
          }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * N;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }
  function stone(base) {
    return (x, y) => {
      const grain = (hash(x >> 1, y >> 1) - 0.5) * 0.14;
      return bay(x, y) < clamp(base + grain, 0.08, 0.88) ? 1 : 2;
    };
  }
  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, 2); px(cx, cy + i, 2); }
    }, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const stir = Math.sin(ph) * 0.5 + 0.5;
    const eyeFlare = Math.pow(Math.max(0, Math.sin(ph - 0.5)), 4);
    const wingOut = Math.round(stir * 9);
    const cx = 78;
    main.fill(0);

    // 1. Carved stone pedestal plinth!
    part(() => {
      // Lower wide plinth base
      poly([[26, 126], [130, 126], [132, 136], [24, 136]], stone(0.55));
      stroke([[28, 128], [128, 128]], 2, 1.5);
      // Middle recessed column block
      poly([[34, 113], [122, 113], [122, 126], [34, 126]], (x, y) => {
        const u = (x - 78) / 44;
        return stone(0.38 + u * 0.2)(x, y);
      });
      // Carved cracks & granite seams
      stroke([[48, 114], [52, 121], [47, 125]], 1, 1.2);
      stroke([[104, 125], [100, 118]], 1, 1.2);
      // Top beveled slab ledge
      poly([[28, 105], [128, 105], [130, 113], [26, 113]], (x, y) => y < 109 ? stone(0.14)(x, y) : stone(0.45)(x, y));
      stroke([[30, 107], [126, 107]], 2, 2.0);
    }, 3);

    // 2. Carved angular stone wings spreading subtly behind shoulders!
    part(() => {
      for (const s of [-1, 1]) {
        const ax = cx + s * 16, ay = 64;
        const tipX = cx + s * (50 + wingOut), tipY = 26 - Math.round(wingOut * 0.4);
        const m1X = cx + s * (48 + wingOut * 0.8), m1Y = 56;
        const m2X = cx + s * (38 + wingOut * 0.4), m2Y = 79;
        poly([
          [ax, ay], [cx + s * (33 + wingOut * 0.5), 35],
          [tipX, tipY], [cx + s * (42 + wingOut * 0.6), 47],
          [m1X, m1Y], [cx + s * (34 + wingOut * 0.4), 66],
          [m2X, m2Y], [ax, 84]
        ], (x, y) => stone(s < 0 ? 0.32 : 0.52)(x, y));
        // Carved stone wing ribs & bright upper bevel
        stroke([[ax, ay], [cx + s * (33 + wingOut * 0.5), 35], [tipX, tipY]], 2, 1.8);
        line(cx + s * (33 + wingOut * 0.5), 35, m1X, m1Y, 1, 1.4);
        line(cx + s * (33 + wingOut * 0.5), 35, m2X, m2Y, 1, 1.4);
      }
    }, 3);

    // 3. Crouched stone gargoyle torso, crossed arms, clawed feet on ledge!
    part(() => {
      // Crouched stone legs
      ell(cx - 17, 94, 11, 12, stone(0.32));
      ell(cx + 17, 94, 11, 12, stone(0.52));
      // Stone torso
      poly([[cx - 21, 58], [cx + 21, 58], [cx + 18, 96], [cx - 18, 96]], (x, y) => stone(0.28 + (x - cx) * 0.008)(x, y));
      // Chest armor ridge line & stone crack
      stroke([[cx, 62], [cx, 80]], 1, 1.5);
      // Crossed grumpy stone arms folded across chest with crisp ink separation!
      cap(cx - 24, 65, cx + 10, 79, 8.2, 6.8, stone(0.22));
      stroke([[cx - 12, 76], [cx + 9, 84]], 1, 2.2);
      cap(cx + 24, 65, cx - 10, 81, 8.2, 6.8, stone(0.46));
      stroke([[cx - 23, 62], [cx + 8, 75]], 2, 1.8);
      stroke([[cx - 12, 74], [cx + 12, 67]], 1, 2.0);
      stroke([[cx - 11, 72], [cx + 12, 65]], 2, 1.4);
      // Carved stone clawed feet gripping top pedestal ledge
      for (const s of [-1, 1]) {
        for (const ox of [-5, 0, 5]) {
          poly([[cx + s * 17 + ox - 2, 100], [cx + s * 17 + ox + 2, 100], [cx + s * 17 + ox + s * 1, 108]], 2);
        }
      }
    }, 3);

    // 4. Gargoyle horned head & fierce flashing glowing eyes!
    const hy = 46;
    part(() => {
      // Pointed stone bat-like ears
      poly([[cx - 17, hy - 5], [cx - 33, hy - 18], [cx - 18, hy + 8]], stone(0.28));
      poly([[cx + 17, hy - 5], [cx + 33, hy - 18], [cx + 18, hy + 8]], stone(0.52));
      // Small curved stone horns
      poly([[cx - 12, hy - 15], [cx - 19, hy - 32], [cx - 7, hy - 25], [cx - 5, hy - 15]], stone(0.22));
      poly([[cx + 12, hy - 15], [cx + 19, hy - 32], [cx + 7, hy - 25], [cx + 5, hy - 15]], stone(0.42));

      // Rounded-angular stone skull/face
      poly([
        [cx - 21, hy - 9], [cx - 12, hy - 18], [cx + 12, hy - 18], [cx + 21, hy - 9],
        [cx + 19, hy + 13], [cx, hy + 18], [cx - 19, hy + 13]
      ], (x, y) => stone(0.22 + (x - cx) * 0.008 + (y - hy) * 0.004)(x, y));
      // Highlight bevel along brow & left cheek
      stroke([[cx - 18, hy - 8], [cx - 11, hy - 15], [cx + 8, hy - 15]], 2, 1.8);
      // Heavy brow shadow overhang
      poly([[cx - 17, hy - 6], [cx + 17, hy - 6], [cx + 15, hy + 3], [cx, hy + 6], [cx - 15, hy + 3]], 1);
      // Glowing white fierce eyes!
      poly([[cx - 14, hy - 3], [cx - 4, hy + 1], [cx - 5, hy + 5], [cx - 13, hy + 3]], 2);
      poly([[cx + 14, hy - 3], [cx + 4, hy + 1], [cx + 5, hy + 5], [cx + 13, hy + 3]], 2);
      // Stern stone frown mouth
      stroke([[cx - 8, hy + 11], [cx, hy + 9.5], [cx + 8, hy + 11]], 1, 2);
      // Hairline stone weathering crack on cheek
      stroke([[cx + 10, hy + 5], [cx + 13, hy + 10], [cx + 11, hy + 14]], 1, 1.1);
    }, 3);

    // 5. Dramatic cross-star flare when gargoyle's eyes gleam!
    if (eyeFlare > 0.15) {
      const r = Math.round(3 + eyeFlare * 9);
      star(cx - 9, hy + 1, r);
      star(cx + 9, hy + 1, r);
    }

    for (let i = 0; i < N * N; i++) {
      out[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_stone_gargoyle_mini_mono;
},
function(){
const mon_baby_dragon_red_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === 'function' ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x; if (x > x1b) x1b = x;
    if (y < y0b) y0b = y; if (y > y1b) y1b = y;
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.max(rx, ry) + 1;
    const xa = Math.max(2, Math.floor(cx - R)), xb = Math.min(N - 3, Math.ceil(cx + R));
    const ya = Math.max(2, Math.floor(cy - R)), yb = Math.min(N - 3, Math.ceil(cy + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    const ya = Math.max(2, Math.floor(lo)), yb = Math.min(N - 3, Math.ceil(hi));
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(2, Math.round(xs[i])), xb = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function cap(ax, ay, bx, by, r0, r1, c) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    const xa = Math.max(2, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(N - 3, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(2, Math.floor(Math.min(ay, by) - R)), yb = Math.min(N - 3, Math.ceil(Math.max(ay, by) + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
      const ex = x - ax - dx * t, ey = y - ay - dy * t, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c); else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function stroke(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = 2) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const r2 = edge * edge + 0.35;
    const ya = Math.max(2, y0b), yb = Math.min(N - 3, y1b);
    const xa = Math.max(2, x0b), xb = Math.min(N - 3, x1b);
    if (edge > 0) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let dy = -edge; dy <= edge; dy++) {
          const ty = y + dy; if (ty < 2 || ty > N - 3) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const tx = x + dx; if (tx < 2 || tx > N - 3) continue;
            const ti = ty * N + tx;
            if (!temp[ti]) main[ti] = 1;
          }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * N;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }
  function dragonHide(base) {
    return (x, y) => {
      // Subtle 1-bit stippled scale crescents for authentic woodcut dragon skin!
      const sy = Math.floor(y / 6);
      const sx = (x + (sy & 1) * 4) % 8;
      const ly = y % 6;
      const scaleEdge = (ly === 5 && sx >= 2 && sx <= 5) || (ly === 4 && (sx === 1 || sx === 6));
      return (scaleEdge && base > 0.25) ? 1 : (bay(x, y) < base ? 1 : 2);
    };
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 2.5);
    const flap = Math.sin(ph * 4) * 14;
    const wag = Math.sin(ph * 2 - 0.7) * 8;
    const blink = f === 33 || f === 34;
    main.fill(0);

    // 1. Sweeping curled baby dragon tail behind body!
    part(() => {
      const tailPts = [
        [64, 113 + bob], [43, 121 + bob],
        [24, 111 + bob + wag * 0.5], [18, 92 + bob + wag],
        [24, 78 + bob + wag]
      ];
      for (let i = 0; i < tailPts.length - 1; i++) {
        const r0 = 12 - i * 2.2, r1 = 12 - (i + 1) * 2.2;
        cap(tailPts[i][0], tailPts[i][1], tailPts[i + 1][0], tailPts[i + 1][1], r0, r1, (x, y) => dragonHide(0.42)(x, y));
      }
      // Cute spade tail tip
      const tx = 24, ty = 78 + bob + wag;
      poly([[tx, ty + 4], [tx - 9, ty - 4], [tx - 2, ty - 14], [tx + 8, ty - 5]], (x, y) => bay(x, y) < 0.28 ? 1 : 2);
      // Dorsal ridge spikes along tail
      poly([[37, 114 + bob + wag * 0.2], [32, 105 + bob + wag * 0.3], [43, 109 + bob + wag * 0.2]], 2);
      poly([[24, 101 + bob + wag * 0.6], [17, 94 + bob + wag * 0.7], [28, 95 + bob + wag * 0.6]], 2);
    }, 3);

    // 2. Cute little dragon wings flapping briskly behind shoulders!
    part(() => {
      // Far wing (slightly peeking right/behind neck)
      poly([
        [72, 66 + bob], [86, 42 + bob + flap * 0.6],
        [102, 46 + bob + flap * 0.8], [94, 62 + bob + flap * 0.5],
        [82, 74 + bob]
      ], (x, y) => bay(x, y) < 0.66 ? 1 : 2);
      stroke([[72, 66 + bob], [86, 42 + bob + flap * 0.6]], 2, 1.8);

      // Near hero bat-dragon wing with sweeping curved bone & scalloped concave outer bays!
      poly([
        [62, 76 + bob], [50, 56 + bob + flap * 0.5], [38, 43 + bob + flap],
        [27, 48 + bob + flap * 1.1], [20, 57 + bob + flap * 1.1],
        [30, 61 + bob + flap * 0.8], [30, 76 + bob + flap * 0.6],
        [41, 73 + bob + flap * 0.4], [47, 84 + bob + flap * 0.3],
        [60, 87 + bob]
      ], (x, y) => bay(x, y) < 0.52 ? 1 : 2);
      // Curved wing bone struts & bright inner membrane crease
      stroke([[62, 76 + bob], [50, 56 + bob + flap * 0.5], [38, 43 + bob + flap], [20, 57 + bob + flap * 1.1]], 2, 2.2);
      line(38, 43 + bob + flap, 30, 76 + bob + flap * 0.6, 2, 1.4);
      line(38, 43 + bob + flap, 47, 84 + bob + flap * 0.3, 2, 1.4);
    }, 3);

    // 3. Cute chubby standing dragon legs & clawed feet
    part(() => {
      // Far leg
      ell(84, 121 + bob * 0.3, 10, 12, dragonHide(0.55));
      ell(90, 132, 12, 5.5, dragonHide(0.45));
      for (const ox of [94, 99]) px(ox, 133, 2);
      // Near chunky leg
      ell(64, 120 + bob * 0.3, 12, 14, dragonHide(0.36));
      ell(69, 132, 13.5, 6, dragonHide(0.3));
      // White rounded dragon claws
      for (const ox of [75, 80]) ell(ox, 133, 2.5, 2.2, 2);
    }, 2);

    // 4. Chubby red dragon body + bright segmented cream belly scutes!
    part(() => {
      ell(74, 98 + bob, 25, 26, (x, y) => {
        const u = (x - 74) / 25, v = (y - (98 + bob)) / 26;
        return dragonHide(clamp(0.34 + (1 - u) * 0.14 + v * 0.18, 0.2, 0.72))(x, y);
      });
      // Iconic bright white segmented dragon belly plates
      ell(84, 103 + bob, 14.5, 19, (x, y) => bay(x, y) < 0.06 ? 1 : 2);
      for (let k = -2; k <= 2; k++) {
        const sy = 102 + bob + k * 6.5;
        stroke([[72, sy], [84, sy + 2.2], [96, sy - 1]], 1, 1.4);
      }
      // Cute stubby front arm waving slightly
      cap(85, 87 + bob, 99, 95 + bob, 6.2, 5.2, dragonHide(0.36));
      for (const oy of [92, 96, 100]) ell(102, oy + bob, 2.4, 1.6, 2);
    }, 3);

    // 5. Cute rounded dragon head, horns, snout, sparkling eye, tiny flame puff!
    const hx = 83, hy = 52 + bob;
    part(() => {
      // Back & front curved dragon horns
      poly([[hx - 8, hy - 15], [hx - 24, hy - 32], [hx - 14, hy - 29], [hx - 2, hy - 17]], (x, y) => bay(x, y) < 0.14 ? 1 : 2);
      poly([[hx - 19, hy - 12], [hx - 35, hy - 23], [hx - 25, hy - 23], [hx - 11, hy - 16]], (x, y) => bay(x, y) < 0.28 ? 1 : 2);
      // Horn ridge rings
      line(hx - 15, hy - 24, hx - 9, hy - 21, 1, 1.1);
      // Neck dorsal spines
      poly([[hx - 18, hy + 4], [hx - 27, hy + 7], [hx - 18, hy + 13]], 2);
      poly([[hx - 20, hy + 16], [hx - 29, hy + 19], [hx - 20, hy + 25]], 2);

      // Head cranium & chubby dragon snout facing right
      ell(hx, hy, 22, 20, (x, y) => {
        const u = (x - hx) / 22, v = (y - hy) / 20;
        return dragonHide(clamp(0.28 + v * 0.22 - u * 0.1, 0.12, 0.62))(x, y);
      });
      ell(hx + 20, hy + 5, 13.5, 10.5, (x, y) => dragonHide(clamp(0.24 + (y - hy) * 0.015, 0.1, 0.56))(x, y));
      // Glossy forehead sheen
      ell(hx - 6, hy - 10, 6.5, 3.2, 2, -0.4);
      // Cute nostril dot & open smiling jaw puffing fire
      ell(hx + 25, hy + 1.5, 1.8, 2.2, 1);
      poly([[hx + 16, hy + 11], [hx + 30, hy + 8], [hx + 26, hy + 14.5], [hx + 17, hy + 14]], 1);
      poly([[hx + 23, hy + 9], [hx + 25, hy + 12], [hx + 27, hy + 8.5]], 2); // tiny baby tooth

      // Big adorable dragon eye!
      if (blink) {
        stroke([[hx + 1, hy - 1], [hx + 7, hy - 4], [hx + 12, hy - 1]], 1, 2.2);
      } else {
        ell(hx + 7, hy - 1.5, 6.2, 7.2, 2);
        ell(hx + 8.2, hy - 1, 4.4, 5.4, 1);
        ell(hx + 6.5, hy - 3.6, 2.0, 2.2, 2);
        px(hx + 10, hy + 1.8, 2);
      }
      // Cute brow ridge arc
      stroke([[hx + 1, hy - 10], [hx + 8, hy - 11], [hx + 14, hy - 8]], 1, 2.0);
    }, 3);

    // 6. Animated cute fire puff & floating ember sparks bursting from snout!
    const puff = (((f + 8) % 24) / 24);
    if (puff < 0.72) {
      const u = puff / 0.72;
      const fx = hx + 33 + u * 20;
      const fy = hy + 9 - u * 4 + Math.sin(ph * 4) * 2;
      const r = Math.sin(u * Math.PI) * 9.5;
      if (r > 2 && fx < 143) {
        part(() => {
          ell(fx, fy, r * 1.15, r * 0.85, (x, y) => {
            const d = Math.hypot(x - fx, y - fy);
            return d < r * 0.62 ? 2 : (bay(x, y) < 0.55 ? 1 : 2);
          });
          ell(fx - r * 0.25, fy, r * 0.52, r * 0.45, 2);
        }, 1);
      }
    }
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 8) % 24) / 24;
      const ex = hx + 33 + t * 24 + i * 2;
      const ey = hy + 7 - t * 18 + Math.sin(t * Math.PI * 2 + i) * 5;
      if (ex < 146 && ey > 16) {
        part(() => ell(ex, ey, 2.2 - t, 2.2 - t, 2), 1);
      }
    }

    for (let i = 0; i < N * N; i++) {
      out[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_baby_dragon_red_mono;
},
function(){
const mon_bone_warrior_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === 'function' ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x; if (x > x1b) x1b = x;
    if (y < y0b) y0b = y; if (y > y1b) y1b = y;
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.max(rx, ry) + 1;
    const xa = Math.max(2, Math.floor(cx - R)), xb = Math.min(N - 3, Math.ceil(cx + R));
    const ya = Math.max(2, Math.floor(cy - R)), yb = Math.min(N - 3, Math.ceil(cy + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    const ya = Math.max(2, Math.floor(lo)), yb = Math.min(N - 3, Math.ceil(hi));
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(2, Math.round(xs[i])), xb = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function cap(ax, ay, bx, by, r0, r1, c) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    const xa = Math.max(2, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(N - 3, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(2, Math.floor(Math.min(ay, by) - R)), yb = Math.min(N - 3, Math.ceil(Math.max(ay, by) + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
      const ex = x - ax - dx * t, ey = y - ay - dy * t, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c); else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function stroke(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = 2) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const r2 = edge * edge + 0.35;
    const ya = Math.max(2, y0b), yb = Math.min(N - 3, y1b);
    const xa = Math.max(2, x0b), xb = Math.min(N - 3, x1b);
    if (edge > 0) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let dy = -edge; dy <= edge; dy++) {
          const ty = y + dy; if (ty < 2 || ty > N - 3) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const tx = x + dx; if (tx < 2 || tx > N - 3) continue;
            const ti = ty * N + tx;
            if (!temp[ti]) main[ti] = 1;
          }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * N;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }
  function bone(ax, ay, bx, by, w = 3.2) {
    cap(ax, ay, bx, by, w, w, (x, y) => bay(x, y) < 0.08 ? 1 : 2);
    ell(ax, ay, w + 1.4, w + 1.4, 2);
    ell(bx, by, w + 1.4, w + 1.4, 2);
  }
  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, 2); px(cx, cy + i, 2); }
    }, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 1.6);
    // Clack-clack chattering jaw rhythm!
    const clack = Math.abs(Math.sin(ph * 6)) > 0.65 && f % 24 < 12 ? 3 : 0;
    const swTilt = -0.32 + Math.sin(ph * 2) * 0.16;
    const cx = 76;
    main.fill(0);

    // 1. Skeletal leg bones & bony feet
    part(() => {
      // Left leg femur + tibia + foot
      bone(cx - 11, 102 + bob, cx - 14, 118 + bob * 0.5, 3.0);
      bone(cx - 14, 119 + bob * 0.5, cx - 15, 132, 2.8);
      cap(cx - 24, 134, cx - 12, 133, 3.4, 3.2, 2);
      // Right leg femur + tibia + foot
      bone(cx + 11, 102 + bob, cx + 14, 118 + bob * 0.5, 3.0);
      bone(cx + 14, 119 + bob * 0.5, cx + 16, 132, 2.8);
      cap(cx + 13, 133, cx + 25, 134, 3.2, 3.4, 2);
    }, 2);

    // 2. Pelvis bone, spine, crisp ribcage over dark hollow interior!
    part(() => {
      // Pelvis butterfly bone
      ell(cx, 99 + bob, 16, 7.5, (x, y) => bay(x, y) < 0.08 ? 1 : 2);
      ell(cx - 7, 100 + bob, 3.8, 3.2, 1);
      ell(cx + 7, 100 + bob, 3.8, 3.2, 1);

      // Dark ribcage cavity backing for unmistakable graphic skeleton silhouette!
      ell(cx, 81 + bob, 17, 14, 1);
      // Spine column down center
      cap(cx, 66 + bob, cx, 97 + bob, 3.0, 3.0, 2);
      // Four curved ivory white ribs wrapping dark hollow cavity
      for (let i = 0; i < 4; i++) {
        const ry = 71 + bob + i * 5.8;
        const rw = 16.5 - i * 1.4;
        stroke([[cx - rw, ry], [cx, ry - 2.2], [cx + rw, ry]], 2, 2.6);
        line(cx - rw, ry, cx - rw + 2, ry + 1.5, 1, 1);
        line(cx + rw, ry, cx + rw - 2, ry + 1.5, 1, 1);
      }
      // Clavicle collar bone
      bone(cx - 19, 68 + bob, cx + 19, 68 + bob, 2.6);
    }, 3);

    // 3. Right skeletal arm holding notched iron short sword!
    const hx = 109, hy = 82 + bob - Math.round(Math.sin(ph * 2) * 2.5);
    const sx = Math.cos(swTilt), sy = Math.sin(swTilt), nx = -sy, ny = sx;
    part(() => {
      bone(cx + 19, 69 + bob, cx + 29, 80 + bob, 2.6);
      bone(cx + 29, 80 + bob, hx, hy, 2.5);
      // Bony hand grip
      ell(hx, hy, 4.5, 4.5, 2);

      // Short RPG dagger/sword pointed sharply up-right with battle notch!
      const tipX = hx + sx * 44, tipY = hy + sy * 44 - 8;
      poly([
        [hx + sx * 4 + nx * 4.5, hy + sy * 4 + ny * 4.5],
        [hx + sx * 30 + nx * 4.0, hy + sy * 30 + ny * 4.0 - 4],
        [tipX, tipY],
        [hx + sx * 24 - nx * 4.0, hy + sy * 24 - ny * 4.0 - 3],
        [hx + sx * 19 - nx * 1.0, hy + sy * 19 - ny * 1.0 - 2], // battle notch!
        [hx + sx * 15 - nx * 4.2, hy + sy * 15 - ny * 4.2 - 1],
        [hx + sx * 4 - nx * 4.5, hy + sy * 4 - ny * 4.5]
      ], (x, y) => {
        const side = (x - (hx + sx * 4)) * nx + (y - (hy + sy * 4)) * ny;
        return side < 0 ? 2 : (bay(x, y) < 0.45 ? 1 : 2);
      });
      line(hx + sx * 5, hy + sy * 5, hx + sx * 34, hy + sy * 34 - 5, 1, 1);
      // Rusted crossguard & pommel
      cap(hx + sx * 4 - nx * 9, hy + sy * 4 - ny * 9, hx + sx * 4 + nx * 9, hy + sy * 4 + ny * 9, 2.5, 2.5, 1);
      cap(hx - sx * 10, hy - sy * 10, hx, hy, 2.4, 2.4, 1);
      ell(hx - sx * 11, hy - sy * 11, 3.2, 3.2, 2);
    }, 2);

    // 4. Left skeletal arm & battered round wooden/iron shield!
    const shX = 43, shY = 89 + bob + Math.round(Math.sin(ph * 2 + 0.6) * 1.4);
    part(() => {
      bone(cx - 19, 69 + bob, cx - 29, 80 + bob, 2.6);
      // Outer rusted iron shield rim
      ell(shX, shY, 19.5, 21.5, (x, y) => {
        const u = (x - shX) / 19.5, v = (y - shY) / 21.5;
        return bay(x, y) < clamp(0.45 + u * 0.25 + v * 0.2, 0.22, 0.85) ? 1 : 2;
      });
      // Plank wood inner face with curved iron cross-strap & battle scratches
      ell(shX, shY, 14.5, 16.5, (x, y) => {
        const plank = Math.abs(x - shX) === 5;
        if (plank) return 1;
        return bay(x, y) < clamp(0.18 + (x - shX) * 0.018 + (y - shY) * 0.012, 0.04, 0.54) ? 1 : 2;
      });
      // Iron boss dome + crisp highlight speck
      ell(shX, shY, 6.2, 6.8, (x, y) => bay(x, y) < clamp(0.08 + (x - shX) * 0.065, 0.0, 0.76) ? 1 : 2);
      ell(shX - 2, shY - 2, 2.0, 2.2, 2);
      stroke([[shX - 10, shY - 9], [shX - 4, shY - 4]], 1, 1.3);
      // Rim rivets
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        px(shX + Math.cos(a) * 16.8, shY + Math.sin(a) * 18.8, 2);
      }
      // Top-left rim highlight
      stroke([[shX - 16, shY - 4], [shX - 13, shY - 14], [shX - 5, shY - 18]], 2, 1.8);
    }, 3);

    // 5. Crisp iconic ivory skull with chattering lower jaw!
    const hy0 = 42 + bob;
    part(() => {
      // Lower hinged jawbone (clacks open & shut!)
      poly([
        [cx - 12, hy0 + 11 + clack], [cx + 12, hy0 + 11 + clack],
        [cx + 10, hy0 + 23 + clack], [cx - 10, hy0 + 23 + clack]
      ], 2);
      // Upper skull cranium dome
      ell(cx, hy0 - 3, 21.5, 19.5, (x, y) => {
        const u = (x - cx) / 21.5, v = (y - (hy0 - 3)) / 19.5;
        return bay(x, y) < clamp(0.02 + Math.max(0, u * 0.25 + v * 0.14), 0, 0.34) ? 1 : 2;
      });
      // Zygomatic cheekbones
      ell(cx - 13, hy0 + 10, 8.5, 7, 2);
      ell(cx + 13, hy0 + 10, 8.5, 7, 2);
      // Upper teeth ridge & crisp tooth dividers
      poly([[cx - 11, hy0 + 12], [cx + 11, hy0 + 12], [cx + 11, hy0 + 18], [cx - 11, hy0 + 18]], 2);
      if (clack > 0) {
        poly([[cx - 10, hy0 + 15.5], [cx + 10, hy0 + 15.5], [cx + 9, hy0 + 18 + clack], [cx - 9, hy0 + 18 + clack]], 1);
      }
      line(cx - 10, hy0 + 16, cx + 10, hy0 + 16, 1, 1.3);
      for (let tx = -7; tx <= 7; tx += 4.6) {
        line(cx + tx, hy0 + 12.5, cx + tx, hy0 + 22 + clack * 0.6, 1, 1.1);
      }

      // Deep dark eye sockets with eerie faint spark glints!
      ell(cx - 8.5, hy0 + 1.5, 6.2, 6.8, 1);
      ell(cx + 8.5, hy0 + 1.5, 6.2, 6.8, 1);
      px(cx - 8.5, hy0 + 1.5, 2); px(cx + 8.5, hy0 + 1.5, 2);
      // Triangular nasal cavity
      poly([[cx, hy0 + 6], [cx - 3.5, hy0 + 12], [cx + 3.5, hy0 + 12]], 1);
      // Hairline skull crack on upper forehead
      stroke([[cx + 6, hy0 - 20], [cx + 4, hy0 - 13], [cx + 8, hy0 - 9]], 1, 1.3);
    }, 3);

    // Subtle blade glint flash
    const g = Math.sin(ph * 2 - 0.6);
    if (g > 0.5) star(hx + sx * 38, hy + sy * 38 - 7, Math.round((g - 0.5) * 14));

    for (let i = 0; i < N * N; i++) {
      out[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_bone_warrior_mono;
}
]);
