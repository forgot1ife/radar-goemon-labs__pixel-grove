window.pixelBatch("6961-mono",[
function(){
const brush_pen_water_cup_mono = (() => {
  // 筆先を洗う二槽式ミニ筆洗　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > 151 || y > 151) return;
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
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(0, r - i, i - (w - 1 - r));
        const dy = Math.max(0, r - j, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + 0.3) px(x + i, y + j, c);
      }
    }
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
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(target, draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), x1 = Math.min(151, bx1 + t);
    const y0 = Math.max(4, by0 - t), y1 = Math.min(151, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { target[i] = tmp[i]; continue; }
        if (!edge || t <= 0) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 4 || yy > 151) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= 4 && xx <= 151 && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = Math.max(4, by0); y <= Math.min(151, by1); y++) {
      tmp.fill(0, y * N + Math.max(4, bx0), y * N + Math.min(151, bx1) + 1);
    }
  }

  // Soft cast ground shadow under square two-chamber brush washer cup
  cur = base;
  oval(78, 134, 54, 8, (x, y) => bay(x, y) < 0.35 ? K : 0);

  // Back raised translucent hinge rim / brush-rest lid behind the cup
  part(base, () => {
    rrect(24, 56, 108, 30, 6, (x, y) => {
      const u = (x - 24) / 108, v = (y - 56) / 30;
      const diag = Math.abs((x - 42) + (y - 56) * 0.9);
      if (diag < 7) return W;
      return bay(x, y) < (0.14 + v * 0.22 + (u > 0.5 ? 0.14 : 0)) ? K : W;
    });
    // Back divider rib
    rect(76, 56, 4, 30, (x, y) => bay(x, y) < 0.52 ? K : W);
    // Cute side handle notch tab
    rect(128, 72, 9, 14, (x, y) => bay(x, y) < 0.4 ? K : W);
    // Upper lip ridge highlight
    rect(26, 57, 104, 3, W);
  }, K, 2);

  // Front two-chamber clear plastic square cup housing
  part(base, () => {
    // Left chamber (clear pale water)
    rrect(24, 78, 53, 56, 7, (x, y) => {
      const v = (y - 78) / 56;
      // crisp upper glass wall
      if (y < 90) return bay(x, y) < 0.08 ? K : W;
      // crisp glass shine band diagonally left
      if (Math.abs((x - 35) + (y - 90) * 0.55) < 5) return W;
      if (Math.abs((x - 46) + (y - 90) * 0.55) < 2) return W;
      return bay(x, y) < (0.15 + v * 0.18 + (v > 0.85 ? 0.25 : 0)) ? K : W;
    });
    // Right chamber (deeper blue rinse water)
    rrect(79, 78, 53, 56, 7, (x, y) => {
      const u = (x - 79) / 53, v = (y - 78) / 56;
      if (y < 90) return bay(x, y) < 0.12 ? K : W;
      // deeper halftone water with diagonal glass reflections
      if (Math.abs((x - 95) + (y - 90) * 0.6) < 4) return W;
      let d = 0.44 + v * 0.28 + u * 0.1;
      if ((((x + y) % 5 === 0) && v > 0.25 && u > 0.35)) d += 0.18;
      return bay(x, y) < d ? K : W;
    });
    // Center partition wall
    rect(75, 76, 6, 58, (x, y) => {
      if (x === 75 || x === 80) return K;
      return bay(x, y) < (x < 78 ? 0.12 : 0.48) ? K : W;
    });
    // Crisp white top bevel rim lip across both chambers
    rect(24, 75, 108, 6, (x, y) => {
      if (y === 75 || y === 80) return K;
      return W;
    });
    // Bottom thick glass base strip
    rect(25, 128, 106, 6, (x, y) => bay(x, y) < (x > 78 ? 0.72 : 0.42) ? K : W);
    // Curved left-rim brush notch
    oval(49, 76, 6, 3, K);
  }, K, 3);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    main.set(base);

    // Subtle sloshing waterline inside left clear chamber
    cur = main;
    for (let x = 28; x <= 72; x++) {
      const wave = Math.sin((x - 28) * 0.18 + ph) * 1.4;
      const ly = Math.round(90 + wave);
      px(x, ly - 1, W);
      px(x, ly, K);
      px(x, ly + 1, bay(x, ly + 1) < 0.35 ? K : W);
    }

    // Swishing rinse water surface & concentric expanding ripples in right chamber
    const tipSway = Math.sin(ph) * 6.5;
    const tipX = 104 + tipSway;
    const tipY = 93 + Math.cos(ph * 2) * 1.2;

    for (let x = 83; x <= 128; x++) {
      const wave = Math.sin((x - tipX) * 0.28 + ph * 2) * 1.5;
      const ry = Math.round(90 + wave);
      px(x, ry - 1, W);
      px(x, ry, K);
    }
    // Expanding oval ripples inside right chamber front glass & meniscus
    for (let k = 0; k < 2; k++) {
      const rp = ((t / 24) + k * 0.5) % 1;
      const rx = 5 + rp * 18;
      const ry = 1.8 + rp * 5.2;
      for (let a = 0; a < 48; a++) {
        const ang = (a / 48) * Math.PI * 2;
        const rpx = tipX + Math.cos(ang) * rx;
        const rpy = 93 + Math.sin(ang) * ry;
        if (rpx >= 83 && rpx <= 128 && rpy >= 85 && rpy <= 124) {
          if (rp < 0.8) px(rpx, rpy, rp < 0.55 ? W : (a % 2 === 0 ? W : K));
        }
      }
    }

    // Animated diagonal paintbrush gently swirling inside right chamber
    const angle = 0.22 + Math.sin(ph) * 0.095;
    const pivotX = tipX;
    const pivotY = 95;
    const dx = Math.sin(angle);
    const dy = -Math.cos(angle);

    // Submerged brush bristles inside translucent right water
    for (let s = 0; s <= 18; s++) {
      const bx = pivotX - dx * s * 0.85;
      const by = pivotY + (-dy) * s * 0.85;
      const r = (1 - s / 22) * 5.2 + 1;
      oval(bx, by, r, r * 0.8, (x, y) => {
        if (s > 12) return K;
        return bay(x, y) < 0.78 ? K : W;
      });
    }

    // Upper brush handle, metal ferrule, and tuft emerging above water
    part(main, () => {
      // Lower wooden handle neck
      for (let s = 0; s <= 70; s++) {
        const hx = pivotX + dx * s;
        const hy = pivotY + dy * s;
        const r = s < 14 ? 4.4 : s < 32 ? 4.9 : s < 58 ? 4.5 - (s - 32) * 0.05 : Math.max(1.2, 3.2 - (s - 58) * 0.16);
        oval(hx, hy, r, r, (x, y) => {
          const perp = (x - hx) * (-dy) + (y - hy) * dx;
          if (s < 14) {
            // gleaming silver metal ferrule
            return perp < -0.5 ? W : bay(x, y) < (perp > 1.8 ? 0.75 : 0.25) ? K : W;
          }
          // rounded hardwood handle with bright white top edge
          if (perp < -1.4) return W;
          if (s >= 22 && s <= 25) return K; // collar band
          if (s >= 60) return K; // dipped dark tip cap
          return bay(x, y) < (0.35 + (perp / Math.max(1, r)) * 0.45) ? K : W;
        });
      }
    }, K, 2);

    // Floating tiny water droplets sparkling near rim
    const dt = (t % 24) / 24;
    if (dt < 0.65) {
      const dropY = Math.round(80 - Math.sin(dt / 0.65 * Math.PI) * 10);
      const dropX = Math.round(93 + dt * 6);
      part(main, () => oval(dropX, dropY, 1.8, 2.2, W), K, 1);
    }

    // Subtle sparkle on clear left glass rim
    const sp = Math.max(0, Math.min(1, (t - 18) / 5, (32 - t) / 6));
    const sr = Math.round(5.5 * sp);
    if (sr >= 2) {
      part(main, () => {
        for (let i = -sr; i <= sr; i++) { px(36 + i, 86, W); px(36, 86 + i, W); }
        rect(35, 85, 3, 3, W);
      }, K, 1);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brush_pen_water_cup_mono;
},
function(){
const brass_oil_wick_trimmer_mono = (() => {
  // 蝋燭の芯を切る皿付きハサミ　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > 151 || y > 151) return;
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
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(target, draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), x1 = Math.min(151, bx1 + t);
    const y0 = Math.max(4, by0 - t), y1 = Math.min(151, by1 + t);
    const w = N;
    for (let y = y0; y <= y1; y++) {
      const row = y * w;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i]) { target[i] = tmp[i]; continue; }
        if (!edge || t <= 0) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - w] || tmp[i + w] ||
            tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * w] || tmp[i + 2 * w] ||
            tmp[i - w - 1] || tmp[i - w + 1] || tmp[i + w - 1] || tmp[i + w + 1] ||
            (t >= 3 && (tmp[i - 3] || tmp[i + 3] || tmp[i - 3 * w] || tmp[i + 3 * w] ||
              tmp[i - 2 * w - 1] || tmp[i - 2 * w + 1] || tmp[i + 2 * w - 1] || tmp[i + 2 * w + 1] ||
              tmp[i - w - 2] || tmp[i - w + 2] || tmp[i + w - 2] || tmp[i + w + 2]))) {
          target[i] = edge;
        }
      }
    }
    for (let y = Math.max(4, by0); y <= Math.min(151, by1); y++) {
      tmp.fill(0, y * w + Math.max(4, bx0), y * w + Math.min(151, bx1) + 1);
    }
  }
  function rot(px0, py0, cx, cy, ang) {
    const dx = px0 - cx, dy = py0 - cy;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function brassShade(cx, cy) {
    return (x, y) => {
      const l = ((x - cx) * 0.014 + (y - cy) * 0.02);
      if ((x + y) % 13 === 0 && l > 0.1) return K;
      return bay(x, y) < Math.max(0.05, Math.min(0.85, 0.25 + l)) ? K : W;
    };
  }
  function drawRing(cx, cy, ro, ri) {
    for (let y = Math.floor(cy - ro - 1); y <= Math.ceil(cy + ro + 1); y++) {
      for (let x = Math.floor(cx - ro - 1); x <= Math.ceil(cx + ro + 1); x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= ro && d >= ri) {
          const u = (x - cx) / ro, v = (y - cy) / ro;
          let shade = 0.24 + u * 0.34 + v * 0.4;
          if (u + v < -0.55) shade = 0.04;
          if (d < ri + 1.8) shade = 0.85;
          px(x, y, bay(x, y) < shade ? K : W);
        }
      }
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    // Open smoothly, snip shut sharply around t=20..24, pause briefly, reopen!
    let open = 0.2;
    if (t < 14) open = 0.06 + (t / 14) * 0.22;
    else if (t < 20) open = 0.28 * (1 - Math.pow((t - 14) / 6, 1.8));
    else if (t < 30) open = 0.0;
    else open = Math.sin(((t - 30) / 18) * Math.PI * 0.5) * 0.06;

    main.fill(0);
    const pivX = 83, pivY = 66;

    // 1. Lower blade + attached square boxy brass wick-catch tray (pivots slightly)
    const angA = open * 0.45;
    part(main, () => {
      // Lower handle stem angled bottom-left
      const h1 = rot(36, 114, pivX, pivY, angA);
      line(h1[0], h1[1], pivX, pivY, brassShade(60, 90), 9);
      // Finger loop lower-right of lower stem
      const r1 = rot(33, 116, pivX, pivY, angA);
      drawRing(r1[0], r1[1], 19, 10.5);
      // Decorative scroll bead near pivot neck
      const b1 = rot(64, 83, pivX, pivY, angA);
      oval(b1[0], b1[1], 7, 5, (x, y) => bay(x, y) < (y < b1[1] ? 0.14 : 0.62) ? K : W);

      // Lower straight blade & signature boxy catch tray at upper-right
      const p1 = rot(80, 62, pivX, pivY, angA);
      const p2 = rot(128, 86, pivX, pivY, angA);
      const p3 = rot(120, 109, pivX, pivY, angA);
      const p4 = rot(75, 80, pivX, pivY, angA);
      poly([p1, p2, p3, p4], (x, y) => {
        const u = (x - 78) / 50, v = (y - 62) / 47;
        // recessed dark interior lip inside tray
        if (u > 0.36 && u < 0.85 && v > 0.25 && v < 0.72) {
          return bay(x, y) < (0.72 + ((x - y) % 4 === 0 ? 0.18 : 0)) ? K : W;
        }
        if ((x + y) % 6 === 0 && v > 0.55) return K;
        return bay(x, y) < (0.16 + v * 0.44 + u * 0.15) ? K : W;
      });
      // Crisp bright bevel edge along front lip of brass tray
      line(p1[0] + 2, p1[1] + 2, p2[0] - 2, p2[1] + 1, W, 2);
      // Front side face of tray for crisp 3D depth
      const q1 = rot(82, 82, pivX, pivY, angA);
      const q2 = rot(121, 103, pivX, pivY, angA);
      line(q1[0], q1[1], q2[0], q2[1], K, 2);
    }, K, 3);

    // 2. Small resting black trimmed wick nub inside the tray (dropped right after snip!)
    const nubDrop = t >= 20 && t < 44 ? Math.min(1, (t - 20) / 5) : 0;
    if (t >= 20 && t < 46) {
      const nx = Math.round(111 - nubDrop * 6);
      const ny = Math.round(69 + nubDrop * nubDrop * 13);
      part(main, () => {
        oval(nx, ny, 3.6, 5.2, K);
        px(nx - 1, ny - 2, W);
      }, W, 1);
    }

    // 3. Upper handle & cutting plunger blade (moves down to snip cleanly into tray!)
    const angB = -open * 0.95;
    part(main, () => {
      // Upper handle shaft
      const h2 = rot(34, 67, pivX, pivY, angB);
      line(h2[0], h2[1], pivX, pivY, brassShade(56, 65), 9);
      // Finger loop upper-left
      const r2 = rot(28, 66, pivX, pivY, angB);
      drawRing(r2[0], r2[1], 18.5, 10);
      // Plunger cutting blade extending toward top-right lip of tray
      const t1 = rot(78, 60, pivX, pivY, angB);
      const t2 = rot(128, 43, pivX, pivY, angB);
      const t3 = rot(134, 59, pivX, pivY, angB);
      const t4 = rot(84, 71, pivX, pivY, angB);
      poly([t1, t2, t3, t4], (x, y) => {
        const v = (y - 42) / 30;
        if (v < 0.25) return W;
        return bay(x, y) < (0.14 + v * 0.42 + (((x - y) % 7 === 0) ? 0.16 : 0)) ? K : W;
      });
      // Vertical cutting plate nose pressing down onto tray edge
      const n1 = rot(124, 46, pivX, pivY, angB);
      const n2 = rot(131, 61, pivX, pivY, angB);
      line(n1[0], n1[1], n2[0], n2[1], K, 2);
      // Rivet pivot pin at crossing
      oval(pivX, pivY, 6.5, 6.5, (x, y) => {
        const d = Math.hypot(x - pivX, y - pivY);
        if (d > 4.2) return K;
        return bay(x, y) < ((x - pivX) * 0.12 + (y - pivY) * 0.15 + 0.2) ? K : W;
      });
      px(pivX - 2, pivY - 2, W);
    }, K, 3);

    // 4. Snip flash / tiny brass sparkles when blades close
    const snipSp = Math.round(9 * pulse(t, 19, 22, 24, 29));
    if (snipSp >= 2) {
      part(main, () => {
        for (let i = -snipSp; i <= snipSp; i++) {
          px(124 + i, 56, W); px(124, 56 + i, W);
        }
        rect(122, 54, 5, 5, W);
      }, K, 1);
    }
    const brassGlint = Math.round(6 * pulse(t, 4, 8, 10, 15));
    if (brassGlint >= 2) {
      part(main, () => {
        for (let i = -brassGlint; i <= brassGlint; i++) {
          px(25 + i, 52, W); px(25, 52 + i, W);
        }
        rect(24, 51, 3, 3, W);
      }, K, 1);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_oil_wick_trimmer_mono;
},
function(){
const archimedes_screw_lab_mono = (() => {
  // 水を運ぶ透明なアルキメデスの螺旋　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > 151 || y > 151) return;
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
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(target, draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), x1 = Math.min(151, bx1 + t);
    const y0 = Math.max(4, by0 - t), y1 = Math.min(151, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { target[i] = tmp[i]; continue; }
        if (!edge || t <= 0) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 4 || yy > 151) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= 4 && xx <= 151 && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = Math.max(4, by0); y <= Math.min(151, by1); y++) {
      tmp.fill(0, y * N + Math.max(4, bx0), y * N + Math.min(151, bx1) + 1);
    }
  }

  // Geometry axis of tilted glass cylinder
  const ax0 = 32, ay0 = 114, ax1 = 104, ay1 = 44;
  const dx = ax1 - ax0, dy = ay1 - ay0;
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const nx = -uy, ny = ux; // perpendicular pointing up-left

  // Bake sturdy wooden laboratory L-frame base & stand support
  cur = base;
  part(base, () => {
    // Lower horizontal plank base
    rect(14, 124, 128, 12, (x, y) => {
      if (y === 124) return W;
      if (y % 4 === 0 && (x % 17 < 12)) return K;
      return bay(x, y) < (y > 131 ? 0.8 : 0.48) ? K : W;
    });
    // Vertical back-right pillar holding upper end of cylinder
    rect(92, 66, 13, 60, (x, y) => {
      if (x === 92 || x === 93) return W;
      if (x % 5 === 0) return K;
      return bay(x, y) < (x > 100 ? 0.78 : 0.45) ? K : W;
    });
    // Small front cradle prop holding lower left of cylinder
    rect(46, 102, 10, 24, (x, y) => bay(x, y) < (x > 52 ? 0.75 : 0.36) ? K : W);
    // Decorative bevel feet
    rect(14, 133, 18, 5, K);
    rect(124, 133, 18, 5, K);
  }, K, 3);

  // Left lower source reservoir basin (transparent acrylic with water)
  part(base, () => {
    rect(17, 104, 34, 21, (x, y) => {
      if (y < 109) return bay(x, y) < 0.08 ? K : W;
      if (x < 24 && (x + y) % 8 < 2) return W;
      return bay(x, y) < (0.36 + (y - 109) * 0.025) ? K : W;
    });
    rect(16, 103, 36, 3, W);
  }, K, 2);

  // Right taller receiving glass beaker
  part(base, () => {
    rect(108, 86, 28, 39, (x, y) => {
      if (y < 102) {
        // empty upper clear glass wall
        if (x === 112 || x === 113) return W;
        return bay(x, y) < (x > 129 ? 0.25 : 0.04) ? K : W;
      }
      // filled water halftone inside beaker
      if (x === 113 || x === 114) return W;
      return bay(x, y) < (0.38 + (y - 102) * 0.015) ? K : W;
    });
    // Pour lip rim
    rect(106, 84, 32, 4, W);
  }, K, 2);

  // Collect cylinder interior pixel coordinates for ultra-fast animated helix rendering
  const cylR = 16;
  const cylPix = [];
  for (let y = 24; y <= 130; y++) {
    for (let x = 16; x <= 122; x++) {
      const s = (x - ax0) * ux + (y - ay0) * uy;
      const p = (x - ax0) * nx + (y - ay0) * ny;
      if (s >= 0 && s <= len && Math.abs(p) <= cylR) {
        cylPix.push([x, y, s, p]);
      }
    }
  }
  // Bake crisp outer black cylinder wall outline
  for (const [x, y, s, p] of cylPix) {
    if (Math.abs(p) > cylR - 2.3) base[y * N + x] = K;
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    // 2 complete smooth rotations in 48 frames
    const ph = (t / 48) * Math.PI * 4;
    main.set(base);

    // 1. Render rotating Archimedes screw helix + rising pockets of water inside glass tube
    for (let i = 0; i < cylPix.length; i++) {
      const c = cylPix[i];
      const x = c[0], y = c[1], s = c[2], p = c[3];
      if (Math.abs(p) > cylR - 2.3) continue;

      // Central solid drive axle rod
      if (Math.abs(p) < 2.6) {
        main[y * N + x] = p < -0.5 ? W : K;
        continue;
      }

      // Helical ribbon wave travelling upward (+s direction as ph increases)
      const hVal = Math.sin(s * 0.24 - ph);
      const hBack = Math.sin(s * 0.24 - ph + Math.PI);
      const edgeDist = Math.abs(p - hVal * 11.8);
      const backDist = Math.abs(p - hBack * 11.8);

      // Rising blue-tone halftone water pockets nestled right behind rising screw faces
      const waterZone = Math.sin(s * 0.24 - ph - 0.9);
      let d = 0.04; // clear air inside glass

      if (edgeDist < 2.2) {
        // crisp bright front auger blade edge with dark outline
        d = edgeDist < 1.1 ? 0.0 : 0.95;
      } else if (backDist < 1.5 && p > hBack * 10.0) {
        // recessed back side of auger blade
        d = 0.55;
      } else if (waterZone > 0.25 && p > -5) {
        // rising water slug trapped inside helix chamber!
        d = 0.45 + (p > 4 ? 0.28 : 0.0);
        if (Math.abs(p - 2) < 1.5) d = 0.0; // foam sparkle line
      }

      // Continuous glass cylinder specular reflection band along top edge
      if (p < -8.5 && p > -12.5) d = 0.0;
      else if (p > 11.5) d = Math.max(d, 0.35);

      main[y * N + x] = bay(x, y) < d ? K : W;
    }

    // 2. End brass collar rings on cylinder (lower + upper spout exit)
    for (const [ex, ey] of [[ax0, ay0], [ax1, ay1]]) {
      part(main, () => {
        for (let k = -17; k <= 17; k++) {
          const cx = ex + nx * k, cy = ey + ny * k;
          oval(cx, cy, 4, 4, (x, y) => bay(x, y) < (k < -5 ? 0.14 : k > 8 ? 0.72 : 0.35) ? K : W);
        }
      }, K, 2);
    }

    // 3. Falling sparkling water stream pouring from top exit down into right beaker
    const spoutX = 114, spoutY = 58;
    part(main, () => {
      for (let step = 0; step <= 44; step++) {
        const k = step / 44;
        const sx = spoutX + k * 7.5 + Math.sin(k * 9 - ph * 2) * 0.7;
        const sy = spoutY + k * k * 46;
        const r = 2.6 - k * 0.4 + Math.sin(k * 12 - ph * 3) * 0.6;
        oval(sx, sy, r, r, (x, y) => {
          if (((step + t * 2) % 9) < 3) return W;
          return bay(x, y) < 0.38 ? K : W;
        });
      }
    }, K, 1);

    // Bobbing foam ripples on receiving beaker surface
    cur = main;
    for (let x = 110; x <= 134; x++) {
      const ry = Math.round(102 + Math.sin((x - 122) * 0.4 + ph * 2) * 1.4);
      px(x, ry - 1, W);
      px(x, ry, K);
    }

    // 4. Rotating top-right wooden hand crank handle!
    const crankLen = 14;
    const knobX = ax1 + 10 + Math.cos(ph) * crankLen;
    const knobY = ay1 - 10 + Math.sin(ph) * (crankLen * 0.72);
    part(main, () => {
      line(ax1, ay1, ax1 + 10, ay1 - 10, W, 5);
      line(ax1 + 10, ay1 - 10, knobX, knobY, (x, y) => bay(x, y) < 0.4 ? K : W, 4);
      oval(knobX, knobY, 5.2, 5.2, (x, y) => {
        return bay(x, y) < ((x - knobX) * 0.14 + (y - knobY) * 0.16 + 0.25) ? K : W;
      });
      px(knobX - 2, knobY - 2, W);
    }, K, 2);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return archimedes_screw_lab_mono;
},
function(){
const kite_maker_artisan_mono = (() => {
  // 竹骨を組む笑顔の凧職人　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > 151 || y > 151) return;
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
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(target, draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), x1 = Math.min(151, bx1 + t);
    const y0 = Math.max(4, by0 - t), y1 = Math.min(151, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { target[i] = tmp[i]; continue; }
        if (!edge || t <= 0) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 4 || yy > 151) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= 4 && xx <= 151 && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = Math.max(4, by0); y <= Math.min(151, by1); y++) {
      tmp.fill(0, y * N + Math.max(4, bx0), y * N + Math.min(151, bx1) + 1);
    }
  }

  function indigo(x, y) {
    // Rich dark navy indigo samue cloth with fine linen cross-weave
    const weave = ((x + y) % 5 === 0) ? 0.14 : 0;
    return bay(x, y) < (0.64 + weave) ? K : W;
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 1.5);
    const kiteTilt = Math.sin(ph) * 0.08;
    const kiteLift = Math.round(Math.sin(ph) * 3.5);
    main.fill(0);

    // Subtle ground shadow under artisan feet
    cur = main;
    oval(54, 137, 26, 6, (x, y) => bay(x, y) < 0.35 ? K : 0);

    // 1. Two flowing kite streamer tails waving smoothly in the breeze
    for (let s = 0; s < 2; s++) {
      const tx0 = s === 0 ? 96 : 126;
      const ty0 = 84 + kiteLift + (s === 0 ? 1 : -1) * Math.round(kiteTilt * 16);
      part(main, () => {
        for (let step = 0; step <= 34; step++) {
          const k = step / 34;
          const sx = tx0 + Math.sin(k * 4.5 - ph * 1 + s * 1.4) * (4 + k * 7) + (s === 0 ? -k * 6 : k * 5);
          const sy = ty0 + k * 42;
          const r = 3.2 - k * 1.0;
          oval(sx, sy, r, r, (x, y) => {
            if (Math.floor(k * 6) % 2 === 0) return W;
            return bay(x, y) < 0.65 ? K : W;
          });
        }
      }, K, 1);
    }

    // 2. Artisan's wooden geta sandals & feet
    part(main, () => {
      rect(34, 127, 17, 10, (x, y) => y > 132 ? K : bay(x, y) < 0.35 ? K : W);
      rect(57, 127, 17, 10, (x, y) => y > 132 ? K : bay(x, y) < 0.35 ? K : W);
      // White tabi toes
      oval(42, 129, 5, 3, W);
      oval(65, 129, 5, 3, W);
    }, K, 2);

    // 3. Navy indigo samue trousers & tunic body
    part(main, () => {
      // Trousers
      poly([[31, 101 + bob], [77, 101 + bob], [79, 128], [56, 128], [54, 112], [52, 128], [29, 128]], (x, y) => {
        const fold = Math.abs(x - 54) < 3 ? 0.85 : 0;
        const hem = y > 122 ? 0.15 : 0;
        if (x < 34 || x > 74) return bay(x, y) < 0.82 ? K : W;
        return bay(x, y) < Math.min(0.92, (x > 60 ? 0.72 : 0.56) + fold + hem) ? K : W;
      });
      // Tunic upper torso with crisp white collar lapel overlap
      poly([[27, 68 + bob], [81, 68 + bob], [84, 106 + bob], [24, 106 + bob]], (x, y) => {
        // sash obi waist belt
        if (y >= 95 + bob && y <= 103 + bob) {
          return y === 95 + bob || y === 103 + bob ? K : bay(x, y) < 0.25 ? K : W;
        }
        return indigo(x, y);
      });
      // Crisp white under-shirt V collar
      poly([[42, 68 + bob], [66, 68 + bob], [54, 86 + bob]], W);
      // Crossing indigo lapel lines
      line(41, 69 + bob, 55, 88 + bob, K, 3);
      line(67, 69 + bob, 49, 94 + bob, K, 3);
      // Left hanging sleeve holding bamboo strut
      poly([[28, 70 + bob], [16, 92 + bob], [31, 98 + bob], [37, 81 + bob]], indigo);
      // Right raised sleeve holding the tall Japanese kite
      poly([[79, 70 + bob], [96, 60 + bob], [94, 79 + bob], [76, 86 + bob]], indigo);
      // Crisp white lapel highlight strokes on sleeves
      line(21, 88 + bob, 29, 73 + bob, W, 1);
      line(81, 71 + bob, 92, 63 + bob, W, 1);
    }, K, 3);

    // 4. Curved bamboo frame strut held in artisan's left hand
    part(main, () => {
      const flex = Math.sin(ph) * 2.5;
      for (let s = 0; s <= 40; s++) {
        const k = s / 40;
        const bx = 14 + k * 42;
        const by = 104 + bob - Math.sin(k * Math.PI) * (10 + flex);
        oval(bx, by, 2.5, 2.5, (x, y) => y < by ? W : bay(x, y) < 0.45 ? K : W);
      }
      // Small left hand grasping bamboo
      oval(25, 96 + bob, 6, 5.5, (x, y) => bay(x, y) < 0.08 ? K : W);
    }, K, 2);

    // 5. Smiling craftsman head, dark hair, and crisp white hachimaki headband
    part(main, () => {
      // Hair back silhouette
      oval(54, 44 + bob, 22, 19, (x, y) => (x < 46 && y < 38 + bob) ? bay(x, y) < 0.68 ? K : W : K);
      // Face oval
      oval(54, 51 + bob, 19.5, 18.5, (x, y) => {
        const u = (x - 54) / 20, v = (y - (51 + bob)) / 19;
        const blush = (Math.hypot(x - 42, y - (56 + bob)) < 4 || Math.hypot(x - 66, y - (56 + bob)) < 4);
        if (blush) return bay(x, y) < 0.35 ? K : W;
        return bay(x, y) < Math.max(0, (u * 0.25 + v * 0.28 - 0.12)) ? K : W;
      });
      // Crisp white hachimaki headband across forehead
      rect(32, 34 + bob, 44, 9, (x, y) => {
        if (y === 34 + bob || y === 42 + bob) return K;
        return bay(x, y) < ((x > 64) ? 0.16 : 0.02) ? K : W;
      });
      // Hachimaki tie knot peeking behind left temple
      oval(30, 38 + bob, 4.5, 5.5, W);
      // Cheerful dark bangs framing brow
      poly([[34, 42 + bob], [74, 42 + bob], [72, 48 + bob], [62, 45 + bob], [54, 48 + bob], [44, 44 + bob], [35, 48 + bob]], K);
      // Happy curved eyes & tiny nose
      line(42, 52 + bob, 48, 52 + bob, K, 3);
      line(60, 52 + bob, 66, 52 + bob, K, 3);
      line(54, 55 + bob, 54, 57 + bob, K, 2);
      // Big warm smile
      poly([[47, 60 + bob], [61, 60 + bob], [58, 65 + bob], [50, 65 + bob]], K);
      line(49, 61 + bob, 59, 61 + bob, W, 1);
    }, K, 3);

    // 6. Bright square Japanese Kaku-dako kite raised proudly in right hand
    const kcx = 111, kcy = 56 + kiteLift;
    const ca = Math.cos(kiteTilt), sa = Math.sin(kiteTilt);
    function kr(lx, ly) {
      return [kcx + lx * ca - ly * sa, kcy + lx * sa + ly * ca];
    }
    part(main, () => {
      const p0 = kr(-24, -30), p1 = kr(24, -30), p2 = kr(24, 30), p3 = kr(-24, 30);
      poly([p0, p1, p2, p3], (x, y) => {
        const dx = x - kcx, dy = y - kcy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        // Bold hatched dark crimson border frame
        if (Math.abs(lx) > 18.5 || Math.abs(ly) > 24.5) {
          return bay(x, y) < (((x + y) % 4 === 0) ? 0.9 : 0.6) ? K : W;
        }
        // Bold central radiating sun emblem on snowy white paper!
        const rad = Math.hypot(lx, ly);
        if (rad < 10.5) return bay(x, y) < (rad < 6.5 ? 0.78 : 0.1) ? K : W;
        const ang = Math.atan2(ly, lx);
        if (Math.cos(ang * 8) > 0.55 && rad < 20) return bay(x, y) < 0.72 ? K : W;
        // Crisp cross bamboo ribs visible softly through washi paper
        if (Math.abs(lx) < 1.3 || Math.abs(ly) < 1.3) return K;
        return W;
      });
      // Outer crisp inner hairline rule
      line(p0[0], p0[1], p1[0], p1[1], K, 2);
      line(p1[0], p1[1], p2[0], p2[1], K, 2);
      line(p2[0], p2[1], p3[0], p3[1], K, 2);
      line(p3[0], p3[1], p0[0], p0[1], K, 2);
      // Right hand gripping kite edge
      oval(91, 66 + bob, 6, 5.5, (x, y) => bay(x, y) < 0.08 ? K : W);
    }, K, 3);

    // Subtle sparkle beside proud kite corner
    const sr = Math.round(6 * Math.max(0, Math.min(1, (t - 10) / 5, (24 - t) / 6)));
    if (sr >= 2) {
      part(main, () => {
        for (let i = -sr; i <= sr; i++) { px(136 + i, 24, W); px(136, 24 + i, W); }
        rect(135, 23, 3, 3, W);
      }, K, 1);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kite_maker_artisan_mono;
},
function(){
const canola_train_embankment_mono = (() => {
  // 菜の花の土手を走る春の線路　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Precompute rounded square tile mask (130x130 centered at 78,78 -> x,y in 13..143)
  const mask = new Uint8Array(N * N); // 0 outside, 1 frame border, 2 inside
  const x0 = 13, y0 = 13, sz = 130, r = 20;
  for (let y = y0; y < y0 + sz; y++) {
    for (let x = x0; x < x0 + sz; x++) {
      const lx = x - x0, ly = y - y0;
      const dx = Math.max(0, r - lx, lx - (sz - 1 - r));
      const dy = Math.max(0, r - ly, ly - (sz - 1 - r));
      const d = Math.hypot(dx, dy);
      if (d <= r) {
        if (d > r - 3.4 || lx < 3.4 || lx > sz - 4.4 || ly < 3.4 || ly > sz - 4.4) {
          mask[y * N + x] = 1;
        } else {
          mask[y * N + x] = 2;
        }
      }
    }
  }

  // Precompute sky pixels, canola pixels, and static hill+track base once during init
  const base = new Uint32Array(N * N);
  const skyList = [];
  const canolaList = [];
  const sigX = 87, sigY = 47;

  for (let y = y0; y < y0 + sz; y++) {
    const py = Math.max(0.02, (y - 54) / 86);
    const trackHalfW = 2.0 + py * 28.0;
    const gravelHalfW = trackHalfW + 1.5 + py * 7.5;
    const railPos = 0.58 * trackHalfW;
    const railThick = 0.8 + py * 2.4;
    const persp = 1.0 / (py + 0.14);
    const tiePhase = ((persp * 2.4) % 1 + 1) % 1;
    const skyD = Math.max(0.02, 0.28 - (y - 16) * 0.006);

    for (let x = x0; x < x0 + sz; x++) {
      const idx = y * N + x;
      const m = mask[idx];
      if (m === 0) continue;
      if (m === 1) { base[idx] = K; continue; }

      if (y < 58) {
        const hillY = 50 - Math.cos((x - 56) * 0.055) * 9 - Math.sin(x * 0.1) * 1.5;
        if (y >= hillY) {
          const hillShade = 0.56 + (y - hillY) * 0.015 + (((x + y * 2) % 6 === 0) ? 0.16 : 0);
          base[idx] = bay(x, y) < hillShade ? K : W;
        } else {
          skyList.push(idx, x, y, bay(x, y) < skyD ? K : W);
        }
        continue;
      }

      const distC = Math.abs(x - 78);
      if (distC <= gravelHalfW) {
        if (distC > trackHalfW) {
          const sh = 0.5 + (hash(x, y) - 0.5) * 0.4;
          base[idx] = bay(x, y) < sh ? K : W;
        } else {
          const dRail = Math.abs(distC - railPos);
          if (dRail < railThick) {
            base[idx] = dRail < railThick * 0.42 ? W : K;
          } else if (tiePhase < 0.44) {
            const tieShade = 0.68 + ((x % 4 === 0) ? 0.2 : 0);
            base[idx] = bay(x, y) < tieShade ? K : W;
          } else {
            const g = 0.22 + hash(x >> 1, y >> 1) * 0.24;
            base[idx] = bay(x, y) < g ? K : W;
          }
        }
        continue;
      }

      const u = (x - 78) / 62;
      const side = u < 0 ? -1 : 1;
      const edgeAdd = Math.max(0, Math.abs(u) - 0.68) * 0.25 + py * 0.12;
      const wArg = py * 16 - distC * 0.08 + side * 0.5;
      const sArg = x * 0.12 - y * 0.08;
      const bt = BAYER[(y & 3) * 4 + (x & 3)];
      const hVal = hash(Math.floor(x / 3), Math.floor(y / 3));
      canolaList.push(idx, x, y, py, wArg, sArg, edgeAdd, (bt + 0.5) / 16, hVal);
    }
  }
  // Bake static striped signal post
  for (let y = sigY - 8; y <= sigY + 12; y++) {
    for (let x = sigX - 2; x <= sigX + 2; x++) {
      if (mask[y * N + x] !== 2) continue;
      if (x === sigX - 2 || x === sigX + 2 || y === sigY - 8) base[y * N + x] = K;
      else base[y * N + x] = (Math.floor((y - sigY + 8) / 3) % 2 === 0) ? K : W;
    }
  }

  function cloudHit(dx, dy, rx, ry) {
    const u = dx / rx, v = dy / ry;
    if (u * u + v * v <= 1) return u * u + v * v;
    const u2 = (dx + rx * 0.65) / (rx * 0.68), v2 = (dy - 3) / (ry * 0.72);
    const d2 = u2 * u2 + v2 * v2;
    const u3 = (dx - rx * 0.68) / (rx * 0.62), v3 = (dy - 4) / (ry * 0.68);
    const d3 = u3 * u3 + v3 * v3;
    return d2 < d3 ? d2 : d3;
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    main.set(base);

    const c1x = 42 + Math.sin(ph) * 8;
    const c2x = 114 - Math.sin(ph) * 7;
    for (let i = 0; i < skyList.length; i += 4) {
      const idx = skyList[i], x = skyList[i + 1], y = skyList[i + 2];
      let dC = 2;
      if (Math.abs(x - c1x) < 30 && Math.abs(y - 30) < 12) dC = cloudHit(x - c1x, y - 30, 18, 9);
      if (dC > 0.87 && Math.abs(x - c2x) < 26 && Math.abs(y - 36) < 10) {
        const d2 = cloudHit(x - c2x, y - 36, 15, 7.5);
        if (d2 < dC) dC = d2;
      }
      main[idx] = dC < 1 ? (dC > 0.76 && y > 28 ? K : W) : skyList[i + 3];
    }

    const ph2 = ph * 2;
    for (let i = 0; i < canolaList.length; i += 9) {
      const idx = canolaList[i], x = canolaList[i + 1], y = canolaList[i + 2];
      const py = canolaList[i + 3];
      const wave = Math.sin(canolaList[i + 4] - ph2);
      const swell = Math.sin(canolaList[i + 5] - ph);
      let d = 0.14 + (1 - wave) * 0.19 + (1 - swell) * 0.08 + canolaList[i + 6];
      const bl = canolaList[i + 8];
      if (bl > 0.72 && wave > 0) d = 0;
      else if (bl < 0.14 && py > 0.28) d += 0.42;
      if (py > 0.35 && wave < -0.55 && ((x + y) & 3) === 0) d = 0.78;
      main[idx] = canolaList[i + 7] < d ? K : W;
    }

    const lampOn = (t % 24) < 12;
    main[(sigY - 5) * N + sigX] = lampOn ? W : K;
    main[(sigY - 5) * N + sigX + 1] = lampOn ? W : K;

    for (let i = 0; i < 4; i++) {
      const px0 = 26 + ((i * 33 + Math.round(t * 2.2)) % 104);
      const py0 = 66 + ((i * 19 + Math.round(Math.sin(ph + i) * 7)) % 56);
      if (mask[py0 * N + px0] === 2) {
        main[py0 * N + px0] = W;
        if (mask[(py0 + 1) * N + px0] === 2) main[(py0 + 1) * N + px0] = K;
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return canola_train_embankment_mono;
},
function(){
const brass_pendulum_wall_sun_mono = (() => {
  // 太陽の振り子が揺れる壁掛け飾り　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > 151 || y > 151) return;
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
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(target, draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), x1 = Math.min(151, bx1 + t);
    const y0 = Math.max(4, by0 - t), y1 = Math.min(151, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { target[i] = tmp[i]; continue; }
        if (!edge || t <= 0) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 4 || yy > 151) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= 4 && xx <= 151 && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = Math.max(4, by0); y <= Math.min(151, by1); y++) {
      tmp.fill(0, y * N + Math.max(4, bx0), y * N + Math.min(151, bx1) + 1);
    }
  }

  const scx = 78, scy = 55;
  // Bake ornate 12-ray sunburst brass body & crisp dial bezel
  cur = base;
  part(base, () => {
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const isLong = i % 2 === 0;
      const outerR = isLong ? 37 : 31;
      const baseW = isLong ? 0.21 : 0.17;
      const tip = [scx + Math.cos(ang) * outerR, scy + Math.sin(ang) * outerR];
      const pL = [scx + Math.cos(ang - baseW) * 24, scy + Math.sin(ang - baseW) * 24];
      const pR = [scx + Math.cos(ang + baseW) * 24, scy + Math.sin(ang + baseW) * 24];
      const mid = [scx + Math.cos(ang) * 22, scy + Math.sin(ang) * 22];
      // Classic woodcut sunburst: one faceted half bright white/light, other half shaded hatched!
      poly([mid, pL, tip], (x, y) => bay(x, y) < 0.08 ? K : W);
      poly([mid, tip, pR], (x, y) => bay(x, y) < (0.58 + (((x + y) % 4 === 0) ? 0.18 : 0)) ? K : W);
      line(mid[0], mid[1], tip[0], tip[1], K, 1);
    }
    // Outer brass bezel disc
    oval(scx, scy, 26, 26, (x, y) => {
      const u = (x - scx) / 26, v = (y - scy) / 26;
      return bay(x, y) < (0.3 + u * 0.32 + v * 0.35) ? K : W;
    });
    // Crisp dark inner rim ring
    oval(scx, scy, 21, 21, K);
    // Clean snowy white dial face
    oval(scx, scy, 19, 19, (x, y) => {
      const u = (x - scx) / 19, v = (y - scy) / 19;
      if (u + v > 1.15) return bay(x, y) < 0.2 ? K : W;
      return W;
    });
    // Crisp 12 engraved clock hour tick markers
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r0 = i % 3 === 0 ? 13 : 15;
      line(scx + Math.cos(a) * r0, scy + Math.sin(a) * r0, scx + Math.cos(a) * 17.5, scy + Math.sin(a) * 17.5, K, i % 3 === 0 ? 2 : 1);
    }
  }, K, 2);

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const pendAng = Math.sin(ph) * 0.32;
    main.fill(0);

    // 1. Swinging brass pendulum rod & spherical bob drawn BEHIND sunburst rim
    const bobDist = 69;
    const bx = scx + Math.sin(pendAng) * bobDist;
    const by = scy + Math.cos(pendAng) * bobDist;
    part(main, () => {
      line(scx, scy + 20, bx, by, (x, y) => {
        const perp = (x - scx) * Math.cos(pendAng) - (y - scy) * Math.sin(pendAng);
        return perp < 0 ? W : bay(x, y) < 0.65 ? K : W;
      }, 4);
      // decorative bead collar above bob
      const mx = scx + Math.sin(pendAng) * (bobDist - 15);
      const my = scy + Math.cos(pendAng) * (bobDist - 15);
      oval(mx, my, 4.5, 4.5, (x, y) => bay(x, y) < 0.25 ? K : W);
      // round gleaming brass pendulum bob
      oval(bx, by, 13.5, 13.5, (x, y) => {
        const u = (x - bx) / 13.5, v = (y - by) / 13.5;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = Math.max(0, -0.52 * u - 0.56 * v + 0.64 * z);
        if (Math.hypot(u + 0.36, v + 0.38) < 0.24) return W;
        return bay(x, y) < (0.86 - l * 0.92) ? K : W;
      });
    }, K, 3);

    // 2. Composite baked sunburst clock face on top of pendulum hinge
    for (let i = 0; i < N * N; i++) {
      if (base[i]) main[i] = base[i];
    }

    // 3. Moving clock hands (minute hand ticks cleanly around, hour hand slowly drifts)
    cur = main;
    const minAng = -Math.PI / 2 + (Math.round(t / 6) / 8) * Math.PI * 2;
    const hrAng = -Math.PI / 6 + (t / 48) * 0.22;
    line(scx, scy, scx + Math.cos(hrAng) * 9, scy + Math.sin(hrAng) * 9, K, 3);
    line(scx, scy, scx + Math.cos(minAng) * 14, scy + Math.sin(minAng) * 14, K, 2);
    oval(scx, scy, 3, 3, K);
    px(scx - 1, scy - 1, W);

    // 4. Twinkling sparkles on brass sunburst tips & swinging bob
    const sparks = [
      [scx, 19, 2, 5],
      [112, 37, 14, 5],
      [44, 37, 26, 5],
      [Math.round(bx - 5), Math.round(by - 5), 34, 5]
    ];
    for (const [sx, sy, lag, mr] of sparks) {
      const r = Math.round(mr * pulse((t - lag + 48) % 48, 0, 4, 6, 12));
      if (r >= 2) {
        part(main, () => {
          for (let i = -r; i <= r; i++) { px(sx + i, sy, W); px(sx, sy + i, W); }
          rect(sx - 1, sy - 1, 3, 3, W);
        }, K, 1);
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_pendulum_wall_sun_mono;
},
function(){
const persimmon_autumn_twig_mono = (() => {
  // 葉を落とした枝に実る熟れ柿二個　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > 151 || y > 151) return;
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
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function curve(pts, c, w = 2) {
    for (let i = 1; i < pts.length; i++) {
      line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
    }
  }
  function part(target, draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), x1 = Math.min(151, bx1 + t);
    const y0 = Math.max(4, by0 - t), y1 = Math.min(151, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { target[i] = tmp[i]; continue; }
        if (!edge || t <= 0) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 4 || yy > 151) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= 4 && xx <= 151 && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = Math.max(4, by0); y <= Math.min(151, by1); y++) {
      tmp.fill(0, y * N + Math.max(4, bx0), y * N + Math.min(151, bx1) + 1);
    }
  }

  function bark(x, y) {
    if (((x + y * 2) % 6 === 0)) return K;
    return bay(x, y) < 0.72 ? K : W;
  }

  // Bake arching bare autumn persimmon branch
  cur = base;
  part(base, () => {
    curve([[18, 56], [36, 44], [60, 34], [85, 30], [112, 36], [128, 47]], bark, 8);
    // crisp top rim highlight along arching branch
    curve([[20, 53], [37, 41], [61, 31], [86, 27], [112, 33]], W, 1);
    // Small bare upper twig shoots
    curve([[42, 41], [37, 30], [34, 24]], bark, 4);
    curve([[75, 30], [82, 22], [86, 20]], bark, 4);
    curve([[109, 35], [116, 26]], bark, 3);
    // Knots
    oval(50, 38, 3.5, 2.5, K);
    oval(93, 31, 3, 2.2, K);
  }, K, 3);

  function drawPersimmon(cx, cy, rx, ry, ang, isBack) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(main, () => {
      // Plump rounded-squarish 4-lobed persimmon fruit
      for (let ly = Math.floor(-ry - 2); ly <= Math.ceil(ry + 2); ly++) {
        for (let lx = Math.floor(-rx - 2); lx <= Math.ceil(rx + 2); lx++) {
          const u = lx / rx;
          const v = ly / ry;
          // slightly squared plump persimmon shoulder curve (superellipse)
          const r4 = Math.pow(Math.abs(u), 2.35) + Math.pow(Math.abs(v), 2.25);
          if (r4 <= 1.0) {
            const x = cx + lx * ca - ly * sa;
            const y = cy + lx * sa + ly * ca;
            const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85 - v * v * 0.85));
            const l = Math.max(0, -0.52 * u - 0.56 * v + 0.64 * z);
            // subtle vertical persimmon lobe groove creases
            const crease = Math.abs(u) < 0.08 && v > 0.1 ? 0.14 : 0;
            let d = (isBack ? 0.72 : 0.62) - l * 0.82 + crease;
            // crisp sunlit white glossy highlight spot on upper-left cheek
            const hl = Math.hypot(u + 0.38, v + 0.34);
            if (hl < 0.3) d = 0.0;
            else if (hl < 0.42 && !isBack) d *= 0.25;
            // engraved cross-hatch on deep lower-right underside shadow
            if (u + v > 0.65 && ((Math.round(x) - Math.round(y) + 200) % 4 === 0)) d += 0.22;
            px(x, y, bay(x, y) < d ? K : W);
          }
        }
      }
      // Crisp 4-pointed dark calyx cap seated right on top of the fruit
      for (let i = 0; i < 4; i++) {
        const a = -0.35 + i * (Math.PI / 2) + ang;
        const pL = [cx + Math.cos(a - 0.35) * 6 + Math.sin(ang) * ry * 0.72, cy - ry * 0.78 * Math.cos(ang) + Math.sin(a - 0.35) * 5];
        const pR = [cx + Math.cos(a + 0.35) * 6 + Math.sin(ang) * ry * 0.72, cy - ry * 0.78 * Math.cos(ang) + Math.sin(a + 0.35) * 5];
        const tip = [cx + Math.cos(a) * (rx * 0.74) + Math.sin(ang) * ry * 0.72, cy - ry * 0.78 * Math.cos(ang) + Math.sin(a) * (ry * 0.36) + (i % 2 === 0 ? 4 : -1)];
        poly([pL, tip, pR], (x, y) => bay(x, y) < 0.72 ? K : W);
      }
      oval(cx + Math.sin(ang) * ry * 0.75, cy - ry * 0.78 * Math.cos(ang), 6, 3.5, K);
    }, K, 3);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    main.set(base);

    // 1. Back-right swaying persimmon
    const piv2x = 91, piv2y = 33;
    const ang2 = Math.sin(ph + 0.9) * 0.095;
    const p2x = piv2x + Math.sin(ang2) * 35;
    const p2y = piv2y + Math.cos(ang2) * 35;
    cur = main;
    line(piv2x, piv2y, p2x, p2y - 18, K, 4);
    drawPersimmon(p2x, p2y + 4, 24, 22, -ang2 * 0.85, true);

    // 2. Single dry curled autumn leaf fluttering at right tip of twig
    const lx0 = 120, ly0 = 42;
    const leafAng = 0.65 + Math.sin(ph * 1 + 0.3) * 0.24 + Math.sin(ph * 2) * 0.06;
    const ca = Math.cos(leafAng), sa = Math.sin(leafAng);
    function lr(u, v) { return [lx0 + u * ca - v * sa, ly0 + u * sa + v * ca]; }
    part(main, () => {
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const s = i / 12;
        const w = Math.sin(s * Math.PI) * 9.5;
        pts.push(lr(s * 22, -w));
      }
      for (let i = 12; i >= 0; i--) {
        const s = i / 12;
        const w = Math.sin(s * Math.PI) * 9.5;
        pts.push(lr(s * 22, w));
      }
      poly(pts, (x, y) => {
        const d = Math.hypot(x - lx0, y - ly0) / 22;
        if (((x + y) % 5 === 0) && d > 0.3) return K;
        return bay(x, y) < (0.28 + d * 0.38) ? K : W;
      });
      // Center leaf vein & crisp white rim
      const tip = lr(20, 0);
      line(lx0, ly0, tip[0], tip[1], K, 1);
      line(lr(4, -3.5)[0], lr(4, -3.5)[1], lr(13, -6)[0], lr(13, -6)[1], W, 1);
    }, K, 2);

    // 3. Front-left larger ripe persimmon swaying slightly out of phase
    const piv1x = 57, piv1y = 37;
    const ang1 = Math.sin(ph) * 0.085;
    const p1x = piv1x + Math.sin(ang1) * 44;
    const p1y = piv1y + Math.cos(ang1) * 44;
    cur = main;
    line(piv1x, piv1y, p1x, p1y - 22, K, 5);
    drawPersimmon(p1x, p1y + 8, 28, 25, -ang1 * 0.9, false);

    // Crisp dry autumn breeze lines drifting gently past lower side
    const bt = (t % 24) / 24;
    if (bt > 0.08 && bt < 0.88) {
      const wx = Math.round(118 - bt * 26);
      const wy = Math.round(108 + Math.sin(bt * Math.PI * 2) * 3);
      part(main, () => line(wx, wy, wx + 13, wy, W, 1), K, 1);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return persimmon_autumn_twig_mono;
},
function(){
const argyle_knit_vest_mono = (() => {
  // ダイヤ柄のトラッドニットベスト　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > 151 || y > 151) return;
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
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(target, draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), x1 = Math.min(151, bx1 + t);
    const y0 = Math.max(4, by0 - t), y1 = Math.min(151, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { target[i] = tmp[i]; continue; }
        if (!edge || t <= 0) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 4 || yy > 151) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= 4 && xx <= 151 && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = Math.max(4, by0); y <= Math.min(151, by1); y++) {
      tmp.fill(0, y * N + Math.max(4, bx0), y * N + Math.min(151, bx1) + 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const breath = Math.sin(ph) * 2.4;
    const rise = Math.sin(ph) * 1.1;
    main.fill(0);

    part(main, () => {
      // Full knit vest silhouette evaluated cleanly per pixel for crisp argyle diamond texture!
      const topY = Math.round(18 - rise);
      const botY = 136;
      const neckBotY = Math.round(62 - rise * 0.6);

      for (let y = topY; y <= botY; y++) {
        const v = (y - topY) / (botY - topY); // 0 shoulder -> 1 bottom hem
        // Outer width contour with subtle warm breathing puff across chest!
        const chestPuff = Math.sin(v * Math.PI) * breath;
        let halfW = 47 + chestPuff;
        if (v < 0.08) halfW = 33 + (v / 0.08) * 14;
        else if (v < 0.43) {
          // sculpted curved sleeveless armhole cutout
          const armK = (v - 0.08) / 0.35;
          halfW = 49 - Math.sin(armK * Math.PI) * 11 + chestPuff;
        } else if (v > 0.84) {
          // snug ribbed waist band tapers slightly
          halfW = 49 - ((v - 0.84) / 0.16) * 4;
        }

        // V-neck collar opening
        let neckHalfW = 0;
        if (y < neckBotY) {
          const nk = (neckBotY - y) / (neckBotY - topY);
          neckHalfW = nk * 21.5;
        }

        for (let x = Math.round(78 - halfW); x <= Math.round(78 + halfW); x++) {
          const dx = Math.abs(x - 78);
          if (dx < neckHalfW) continue;
          const distSide = halfW - dx;
          const distNeck = y < neckBotY ? dx - neckHalfW : 99;
          const isHem = y > botY - 14;
          const isNeckRib = distNeck < 6.5 && y < neckBotY + 6;
          const isArmRib = v >= 0.07 && v <= 0.44 && distSide < 5.5;
          const u = (x - 78) / halfW; // -1 left -> +1 right
          const sideShade = Math.max(0, Math.abs(u) - 0.58) * 0.45 + (u > 0.2 ? 0.14 : 0);

          if (isHem || isNeckRib || isArmRib) {
            // Crisp vertical ribbed knit band trim
            const rib = ((x % 4 === 0) ? 0.86 : 0.38);
            const border = (y === botY - 14 || y === botY - 13 || distNeck < 1.8) ? 0.95 : 0;
            // neat white inner stripe in neck trim
            const stripe = isNeckRib && distNeck > 2.2 && distNeck < 4.0 ? -0.35 : 0;
            px(x, y, bay(x, y) < Math.max(border, rib + stripe + sideShade * 0.5) ? K : W);
            continue;
          }

          // Classic Argyle Diamond Pattern! (warped subtly with chest breathing!)
          const sx = (x - 78) / (1 + Math.sin(v * Math.PI) * breath * 0.015);
          const sy = (y - 76 + rise * 0.5);
          const cell = 28;
          // 45-degree rotated Manhattan grid
          const gx = (sx + sy) / cell;
          const gy = (sx - sy) / cell;
          const ix = Math.floor(gx);
          const iy = Math.floor(gy);
          const fx = gx - ix;
          const fy = gy - iy;
          // subtle knit stitch V-weave grain
          const knit = ((x + (y & 1)) % 3 === 0) ? 0.09 : -0.05;
          // traveling soft daylight sheen gently sweeping across warm wool
          const sheen = Math.abs((u * 0.8 + v * 0.5) - ((t / 48) * 2.4 - 0.8)) < 0.2 ? -0.14 : 0;

          // Diamond parity gives crisp 3-value traditional argyle: White / Mid halftone / Dark hatched!
          const pat = ((ix + iy) % 2 + 2) % 2;
          const isAlt = ((ix % 2) + 2) % 2 === 0;
          let d;
          if (pat === 0) {
            // Crisp snowy white diamond
            d = 0.06 + sideShade * 0.6 + sheen;
          } else if (isAlt) {
            // Rich dark navy diamond with fine diagonal knit hatching
            d = 0.72 + ((x + y) % 4 === 0 ? 0.18 : 0) + sideShade * 0.3;
          } else {
            // Warm mid-tone burgundy diamond (even Bayer stipple)
            d = 0.42 + knit + sideShade * 0.4 + sheen;
          }

          // Signature crisp argyle crossing stitch lines (dashed lines through diamond centers!)
          const dLine1 = Math.abs(fx - 0.5);
          const dLine2 = Math.abs(fy - 0.5);
          if (dLine1 < 0.055 || dLine2 < 0.055) {
            const dash = (Math.floor((x - y + 400) / 3) % 2 === 0);
            if (dash) d = pat === 0 ? 0.92 : 0.04;
          }

          px(x, y, bay(x, y) < Math.max(0, Math.min(1, d)) ? K : W);
        }
      }
      // Crisp tiny dark shadow crease inside V-neck collar apex
      line(78, neckBotY + 3, 78, neckBotY + 12, K, 2);
      // Shoulder seam back collar curve
      for (let x = 58; x <= 98; x++) {
        const y = topY + 2 + Math.pow((x - 78) / 20, 2) * 3;
        px(x, y, K);
        px(x, y + 1, K);
      }
    }, K, 3);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return argyle_knit_vest_mono;
},
function(){
const smart_egg_incubator_mono = (() => {
  // 温める小型の卓上ふ化器　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > 151 || y > 151) return;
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
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(0, r - i, i - (w - 1 - r));
        const dy = Math.max(0, r - j, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + 0.3) px(x + i, y + j, c);
      }
    }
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
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(target, draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), x1 = Math.min(151, bx1 + t);
    const y0 = Math.max(4, by0 - t), y1 = Math.min(151, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { target[i] = tmp[i]; continue; }
        if (!edge || t <= 0) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 4 || yy > 151) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= 4 && xx <= 151 && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = Math.max(4, by0); y <= Math.min(151, by1); y++) {
      tmp.fill(0, y * N + Math.max(4, bx0), y * N + Math.min(151, bx1) + 1);
    }
  }

  // Bake soft tabletop shadow
  cur = base;
  oval(78, 134, 54, 7, (x, y) => bay(x, y) < 0.35 ? K : 0);

  // Small rubber feet under cream incubator base
  part(base, () => {
    rect(34, 128, 16, 7, K);
    rect(106, 128, 16, 7, K);
  }, K, 1);

  // Curved transparent glass dome backing interior (subtle warm light halftone behind eggs)
  part(base, () => {
    for (let y = 24; y <= 92; y++) {
      for (let x = 26; x <= 130; x++) {
        const u = (x - 78) / 51, v = (y - 92) / 68;
        if (u * u + v * v <= 1.0) {
          // airy light-grey engraved dome wall
          let d = 0.08 + Math.max(0, u * 0.2) + Math.max(0, -v - 0.72) * 0.6;
          if (Math.hypot(u, v) > 0.94) d = 0.95; // crisp dark rim inside dome
          px(x, y, bay(x, y) < d ? K : W);
        }
      }
    }
    // Top cap knob / air vent cap
    oval(78, 25, 16, 5, (x, y) => bay(x, y) < (y > 25 ? 0.55 : 0.14) ? K : W);
  }, K, 3);

  // Scalloped egg cradle tray inside bottom of dome
  part(base, () => {
    rect(30, 82, 96, 12, (x, y) => {
      if (y === 82) return W;
      return bay(x, y) < (0.45 + (y - 82) * 0.03) ? K : W;
    });
  }, K, 2);

  // Rounded cream tabletop base housing + dark recessed control display screen
  part(base, () => {
    rrect(22, 88, 112, 42, 16, (x, y) => {
      const u = (x - 78) / 56, v = (y - 88) / 42;
      if (y < 93) return W; // crisp top bevel rim highlight
      let d = 0.1 + Math.max(0, v - 0.35) * 0.45 + Math.max(0, u * 0.22);
      if (v > 0.8) d += 0.25;
      return bay(x, y) < d ? K : W;
    });
    // Mid collar seam ring separating dome from cream base
    rect(23, 89, 110, 5, (x, y) => (y === 89 || y === 93) ? K : W);
    // Tiny left & right recessed side vents
    for (let i = 0; i < 3; i++) {
      rect(31, 104 + i * 5, 12, 2, K);
      rect(113, 104 + i * 5, 12, 2, K);
    }
    // Crisp dark digital display panel in center
    rrect(54, 100, 48, 18, 4, K);
    // Crisp bright pixel digits "37.8" inside dark panel
    // 3
    line(60, 105, 65, 105, W, 1); line(65, 105, 65, 113, W, 1);
    line(61, 109, 65, 109, W, 1); line(60, 113, 65, 113, W, 1);
    // 7
    line(69, 105, 74, 105, W, 1); line(74, 105, 72, 113, W, 1);
    // dot
    rect(76, 112, 2, 2, W);
    // 8
    rect(81, 105, 6, 9, W); rect(82, 106, 4, 2, K); rect(82, 110, 4, 3, K);
    // Small tactile round control buttons
    oval(49, 122, 3.2, 3.2, W);
    oval(107, 122, 3.2, 3.2, W);
    // Plus/minus micro engravings
    line(48, 122, 50, 122, K, 1);
    line(106, 122, 108, 122, K, 1); line(107, 121, 107, 123, K, 1);
  }, K, 3);

  function drawEgg(cx, cy, tilt) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    part(main, () => {
      for (let ly = -19; ly <= 17; ly++) {
        const k = (ly + 19) / 36; // 0 top narrow -> 1 bottom plump
        const rx = 11.5 * Math.sin(Math.acos(Math.max(-1, Math.min(1, ly / 19)))) * (0.82 + k * 0.25);
        for (let lx = Math.floor(-rx - 1); lx <= Math.ceil(rx + 1); lx++) {
          if (Math.abs(lx) <= rx) {
            const x = cx + lx * ca - ly * sa;
            const y = cy + lx * sa + ly * ca;
            const u = lx / Math.max(1, rx), v = ly / 18;
            let d = Math.max(0, (u * 0.35 + v * 0.42 - 0.14));
            if (u < -0.25 && v < 0.05) d = 0.0; // crisp snowy white egg cheek highlight
            if (v > 0.65) d += 0.25;
            px(x, y, bay(x, y) < d ? K : W);
          }
        }
      }
    }, K, 2);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    main.set(base);

    // 1. Gently pulsing warm heat lamp suspended at top center of glass dome
    const glow = (Math.sin(ph * 2) + 1) * 0.5; // 0..1 smooth pulse
    const rayLen = Math.round(7 + glow * 8);
    cur = main;
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * 0.2 + (i / 4) * Math.PI * 0.6;
      const x0 = 78 + Math.cos(a) * 10, y0 = 36 + Math.sin(a) * 6;
      const x1 = 78 + Math.cos(a) * (10 + rayLen), y1 = 36 + Math.sin(a) * (6 + rayLen * 0.75);
      // alternating clean dashed rays
      if ((i + Math.floor(t / 6)) % 2 === 0 || glow > 0.45) {
        line(x0, y0, x1, y1, K, 1);
      }
    }
    part(main, () => {
      oval(78, 36, 9, 6.5, (x, y) => {
        const d = Math.hypot((x - 78) / 9, (y - 36) / 6.5);
        if (glow > 0.55) return d > 0.78 ? K : W;
        return bay(x, y) < (0.15 + d * 0.4) ? K : W;
      });
    }, K, 2);

    // 2. Three smooth upright white eggs gently rocking out of phase!
    const w1 = Math.sin(ph) * 0.085;
    const w2 = Math.sin(ph + 2.1) * 0.075;
    const w3 = Math.sin(ph + 4.2) * 0.085;
    drawEgg(52, 70, w1);
    drawEgg(78, 69, w2);
    drawEgg(104, 70, w3);

    // Redraw front lip of scalloped egg tray rim to tuck bottoms of eggs cleanly in!
    cur = main;
    rect(30, 82, 96, 8, (x, y) => {
      if (y === 82 || y === 89) return K;
      if (y === 83) return W;
      return bay(x, y) < 0.35 ? K : W;
    });

    // 3. Curved glass dome specular reflection bands drawn cleanly across the front
    for (let y = 34; y <= 78; y++) {
      const k = (y - 34) / 44;
      const gxL = Math.round(45 - Math.sin(k * Math.PI * 0.7) * 10);
      const gxR = Math.round(112 + Math.sin(k * Math.PI * 0.7) * 8);
      if (y < 66) {
        px(gxL, y, W); px(gxL + 1, y, W); px(gxL + 2, y, W);
        px(gxL - 1, y, K);
      }
      if (y > 42 && y < 60 && y % 2 === 0) {
        px(gxR, y, W);
      }
    }

    // Status LED dot pulsing gently right of digital readout
    const ledOn = (t % 24) < 12;
    oval(96, 109, 2, 2, ledOn ? W : K);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smart_egg_incubator_mono;
},
function(){
const analog_light_meter_mono = (() => {
  // 光を測る白い受光球の露出計　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > 151 || y > 151) return;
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
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(0, r - i, i - (w - 1 - r));
        const dy = Math.max(0, r - j, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + 0.3) px(x + i, y + j, c);
      }
    }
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
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(target, draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), x1 = Math.min(151, bx1 + t);
    const y0 = Math.max(4, by0 - t), y1 = Math.min(151, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { target[i] = tmp[i]; continue; }
        if (!edge || t <= 0) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 4 || yy > 151) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= 4 && xx <= 151 && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = Math.max(4, by0); y <= Math.min(151, by1); y++) {
      tmp.fill(0, y * N + Math.max(4, bx0), y * N + Math.min(151, bx1) + 1);
    }
  }

  // Bake wrist strap loop curling off bottom-right side
  cur = base;
  part(base, () => {
    for (let s = 0; s <= 40; s++) {
      const k = s / 40;
      const sx = 98 + Math.sin(k * Math.PI) * 20;
      const sy = 126 + Math.sin(k * Math.PI * 1.15) * 11 - k * 42;
      oval(sx, sy, 3.6, 3.6, (x, y) => bay(x, y) < (0.55 + (((x + y) % 4 === 0) ? 0.25 : 0)) ? K : W);
    }
  }, K, 2);

  // Iconic snowy white hemispherical lumisphere dome protruding from top!
  part(base, () => {
    oval(73, 39, 19.5, 19.5, (x, y) => {
      if (y > 43) return 0;
      const u = (x - 73) / 19.5, v = (y - 39) / 19.5;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, -0.52 * u - 0.58 * v + 0.62 * z);
      // super clean luminous white sphere with soft lower-right stipple only!
      let d = Math.max(0, 0.52 - l * 0.72);
      if (u + v < -0.3) d = 0.0;
      return bay(x, y) < d ? K : W;
    });
    // Neck collar ring holding the white dome
    rect(50, 38, 46, 9, (x, y) => {
      if (y === 38 || y === 46) return K;
      return bay(x, y) < ((x > 80) ? 0.65 : 0.16) ? K : W;
    });
  }, K, 3);

  // Handheld palm-sized dark charcoal meter casing
  part(base, () => {
    // Side red/dark thumb trigger button left edge
    rect(34, 62, 6, 15, (x, y) => bay(x, y) < 0.45 ? K : W);

    // Rounded dark engraved chassis
    rrect(39, 44, 68, 92, 13, (x, y) => {
      const u = (x - 73) / 34, v = (y - 90) / 46;
      // crisp white bevel highlight along left & top rim
      if ((x < 43 && y < 126) || (y < 48 && x < 98)) return W;
      // dark cross-hatched leatherette grip casing
      let d = 0.72 + Math.max(0, u * 0.16 + v * 0.12);
      if (y > 88 && (x + y) % 4 === 0) d = 0.92;
      if (y > 88 && (x - y + 200) % 4 === 0) d = 0.92;
      return bay(x, y) < d ? K : W;
    });

    // Crisp silver-trimmed inner face plate
    rrect(46, 51, 54, 78, 8, (x, y) => {
      if (y === 51 || y === 128 || x === 46 || x === 99) return K;
      return bay(x, y) < (y < 86 ? 0.08 : 0.68) ? K : W;
    });

    // Upper analog meter scale box (bright white face!)
    rrect(50, 56, 46, 29, 4, W);
    // Crisp dark bezel border around scale display
    for (let x = 50; x <= 95; x++) { px(x, 56, K); px(x, 84, K); }
    for (let y = 56; y <= 84; y++) { px(50, y, K); px(95, y, K); }

    // Curved exposure scale arc & ticks inside white dial pane
    for (let i = 0; i <= 12; i++) {
      const a = -Math.PI * 0.8 + (i / 12) * Math.PI * 0.6;
      const px0 = 73 + Math.cos(a) * 18;
      const py0 = 83 + Math.sin(a) * 18;
      const r1 = i % 3 === 0 ? 13 : 15;
      line(px0, py0, 73 + Math.cos(a) * r1, 83 + Math.sin(a) * r1, K, i === 6 ? 2 : 1);
    }

    // Lower rotary exposure calculator dial with knurled ring
    const dcx = 73, dcy = 107;
    oval(dcx, dcy, 19.5, 19.5, (x, y) => {
      const d = Math.hypot(x - dcx, y - dcy);
      const a = Math.atan2(y - dcy, x - dcx);
      // knurled grip teeth outer rim
      if (d > 16.5) return Math.sin(a * 20) > 0 ? W : K;
      if (d > 14.5) return K;
      if (d > 10.5) return (Math.cos(a * 12) > 0.72) ? K : W;
      if (d > 8.5) return K;
      return bay(x, y) < (0.48 + ((x - dcx) * 0.03 + (y - dcy) * 0.03)) ? K : W;
    });
    // crisp center dial pointer dot & index triangle
    oval(dcx, dcy, 3.2, 3.2, W);
    rect(72, 87, 3, 3, W);
  }, K, 3);

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    main.set(base);

    // 1. Smoothly sweeping analog exposure needle hunting & settling onto center EV mark!
    const sweep = Math.sin(ph) * 0.44 + Math.sin(ph * 2) * 0.14;
    const needleAng = -Math.PI / 2 + sweep;
    cur = main;
    const nx1 = 73 + Math.cos(needleAng) * 20;
    const ny1 = 83 + Math.sin(needleAng) * 20;
    line(73, 82, nx1, ny1, K, 2);
    // tiny pivot cap at bottom of meter glass
    oval(73, 83, 4.5, 3, K);

    // 2. Crisp diagonal glass glint passing slowly across white meter pane
    const glintX = 52 + ((t * 1.4) % 42);
    for (let y = 59; y <= 76; y++) {
      const gx = Math.round(glintX - (y - 59) * 0.45);
      if (gx >= 52 && gx <= 92) {
        if (main[y * N + gx] === K && Math.abs(gx - nx1) > 2) main[y * N + gx] = W;
      }
    }

    // 3. Soft sunlit gleam star pulsing atop white lumisphere sensor dome
    const sr = Math.round(7 * pulse(t, 8, 14, 18, 26));
    if (sr >= 2) {
      part(main, () => {
        for (let i = -sr; i <= sr; i++) { px(64 + i, 28, W); px(64, 28 + i, W); }
        rect(63, 27, 3, 3, W);
      }, K, 1);
    }
    // Small green/ready LED pulse above scale
    const ready = Math.abs(sweep) < 0.18;
    oval(91, 53, 2, 2, ready ? W : K);

    // Small ambient light rays twinkling gently around top dome
    if (ready) {
      for (const a of [-2.4, -1.9, -1.25, -0.75]) {
        line(73 + Math.cos(a) * 23, 38 + Math.sin(a) * 23, 73 + Math.cos(a) * 28, 38 + Math.sin(a) * 28, K, 1);
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return analog_light_meter_mono;
}
]);
