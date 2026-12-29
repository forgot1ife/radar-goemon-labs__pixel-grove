window.pixelBatch("6971-mono",[
function(){
const wooden_fife_flute_mono = (() => {
  // 行進用の細い木製横笛ファイフ　12fps・48コマ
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
    const w = N;
    for (let y = y0; y <= y1; y++) {
      const row = y * w;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i]) { target[i] = tmp[i]; continue; }
        if (!edge || t <= 0) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - w] || tmp[i + w] ||
            (t >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * w] || tmp[i + 2 * w] ||
              tmp[i - w - 1] || tmp[i - w + 1] || tmp[i + w - 1] || tmp[i + w + 1])) ||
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

  // Pre-bake sleek rosewood marching fife barrel with brass ferrules & six tone holes!
  const fluteBuf = new Uint32Array(N * N);
  const ax0 = 20, ay0 = 132, ax1 = 134, ay1 = 44;
  const dx = ax1 - ax0, dy = ay1 - ay0;
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const nx = -uy, ny = ux;

  part(fluteBuf, () => {
    for (let s = 0; s <= len; s++) {
      const k = s / len;
      const cx = ax0 + ux * s;
      const cy = ay0 + uy * s;
      const rad = 7.4 + Math.sin(k * Math.PI) * 0.6;
      const isBrass = (k < 0.1 || (k > 0.43 && k < 0.52) || k > 0.89);

      for (let p = -rad - 1; p <= rad + 1; p += 0.7) {
        if (Math.abs(p) > rad) continue;
        const x = cx + nx * p;
        const y = cy + ny * p;
        const u = p / rad;
        if (isBrass) {
          if (Math.abs(k - 0.1) < 0.012 || Math.abs(k - 0.43) < 0.012 || Math.abs(k - 0.52) < 0.012 || Math.abs(k - 0.89) < 0.012) {
            px(x, y, K);
          } else {
            let d = 0.08 + Math.max(0, (u + 0.35) * 0.62);
            if (u < -0.2 && u > -0.68) d = 0.0;
            px(x, y, bay(x, y) < d ? K : W);
          }
        } else {
          let d = 0.64 + u * 0.34;
          if (u < -0.35 && u > -0.68) d = 0.06;
          if (u < -0.1 && u >= -0.35 && ((Math.round(s) % 9) < 2)) d = 0.15;
          if (u > 0.35 && ((Math.round(s + p) % 5) === 0)) d = 0.94;
          px(x, y, bay(x, y) < d ? K : W);
        }
      }
    }
    oval(ax0, ay0, 4.5, 6.5, K);
    const ex = ax0 + ux * (len * 0.8), ey = ay0 + uy * (len * 0.8);
    oval(ex - nx * 2.2, ey - ny * 2.2, 4.0, 2.8, K);
    px(ex - nx * 3.5, ey - ny * 3.5, W);
    for (const frac of [0.19, 0.27, 0.35, 0.58, 0.66, 0.74]) {
      const hx = ax0 + ux * (len * frac) - nx * 1.6;
      const hy = ay0 + uy * (len * frac) - ny * 1.6;
      oval(hx, hy, 2.8, 2.4, K);
      px(hx - 1.5, hy - 1.5, W);
    }
  }, K, 3);

  const fIdxList = [], fColList = [];
  for (let i = 0; i < N * N; i++) {
    if (fluteBuf[i]) { fIdxList.push(i); fColList.push(fluteBuf[i]); }
  }
  const fIdx = new Int32Array(fIdxList);
  const fCol = new Uint32Array(fColList);

  function drawNote(cx, cy, doubleNote) {
    part(main, () => {
      if (doubleNote) {
        oval(cx - 5, cy + 7, 5, 3.8, W);
        oval(cx + 6, cy + 4, 5, 3.8, W);
        line(cx - 1, cy + 6, cx - 1, cy - 8, W, 3);
        line(cx + 10, cy + 3, cx + 10, cy - 11, W, 3);
        line(cx - 1, cy - 8, cx + 10, cy - 11, W, 4);
      } else {
        oval(cx - 2, cy + 6, 5.2, 3.8, W);
        line(cx + 2, cy + 5, cx + 2, cy - 9, W, 3);
        line(cx + 2, cy - 9, cx + 8, cy - 4, W, 3);
      }
    }, K, 2);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const swayY = Math.round(Math.sin(ph) * 2.5);
    const shift = swayY * N;
    main.fill(0);

    // Stamp pre-baked rosewood fife shifted by vertical bob
    for (let i = 0; i < fIdx.length; i++) {
      const pos = fIdx[i] + shift;
      if (pos >= 624 && pos < 23712) main[pos] = fCol[i];
    }

    // Buoyant floating white musical notes popping off upper flute shaft
    const n1p = t / 48;
    drawNote(Math.round(92 + Math.sin(ph * 1.5) * 8), Math.round(52 - Math.sin(n1p * Math.PI) * 28), true);

    const n2p = ((t + 24) % 48) / 48;
    if (n2p > 0.08 && n2p < 0.92) {
      drawNote(Math.round(118 + Math.cos(ph) * 6), Math.round(44 - Math.sin(n2p * Math.PI) * 22), false);
    }

    const sp1 = Math.round(6 * Math.max(0, Math.min(1, (t - 6) / 4, (18 - t) / 5)));
    if (sp1 >= 2) {
      part(main, () => {
        for (let i = -sp1; i <= sp1; i++) { px(74 + i, 86 + swayY, W); px(74, 86 + swayY + i, W); }
        rect(73, 85 + swayY, 3, 3, W);
      }, K, 1);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_fife_flute_mono;
},
function(){
const river_cobble_ford_pad_mono = (() => {
  // 丸石が敷き詰まる浅瀬の渡河床　12fps・48コマ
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

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const topMask = new Uint8Array(N * N);
  const sideMask = new Uint8Array(N * N);

  function inRR(x, y, x0, y0, w, h, r) {
    const lx = x - x0, ly = y - y0;
    if (lx < 0 || ly < 0 || lx >= w || ly >= h) return false;
    const dx = Math.max(0, r - lx, lx - (w - 1 - r));
    const dy = Math.max(0, r - ly, ly - (h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.3;
  }

  for (let y = 14; y <= 142; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * N + x;
      if (inRR(x, y, 16, 20, 124, 98, 20)) topMask[idx] = 1;
      else if (inRR(x, y, 16, 36, 124, 98, 20)) sideMask[idx] = 1;
    }
  }

  // Seven smooth rounded river cobble stepping stones [cx, cy, rx, ry, toneOffset]
  const stones = [
    [45, 44, 15, 11, 0.08],
    [82, 41, 14, 10, 0.25],
    [115, 49, 13, 10, 0.04],
    [60, 68, 16, 12, 0.16],
    [98, 72, 15, 11, 0.05],
    [40, 89, 15, 11, 0.22],
    [76, 97, 16, 11, 0.02],
    [114, 95, 12, 9, 0.18]
  ];

  // Precompute static border, rocky side cliff wall, ALL cobble stones, and compact water list!
  const waterIdx = [];
  const waterX = [];
  const waterY = [];
  const waterBay = [];
  const waterNearStone = []; // -1 none, else stone index for foam collar
  const waterWakeStone = []; // -1 none, else stone index for trailing wake

  for (let y = 14; y <= 142; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * N + x;
      if (!topMask[idx] && !sideMask[idx]) {
        let near = false;
        for (let dy = -3; dy <= 3 && !near; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (dx * dx + dy * dy > 9.5) continue;
            const xx = x + dx, yy = y + dy;
            if (xx >= 12 && xx <= 144 && yy >= 14 && yy <= 142 && (topMask[yy * N + xx] || sideMask[yy * N + xx])) {
              near = true; break;
            }
          }
        }
        if (near) base[idx] = K;
        continue;
      }

      if (sideMask[idx]) {
        if (!sideMask[(y - 1) * N + x] && topMask[(y - 1) * N + x]) {
          base[idx] = K;
        } else {
          const layer = ((y % 7 === 0) && (x % 13 < 8)) ? 0.85 : 0;
          const hatch = ((x + y) % 4 === 0) ? 0.24 : 0;
          base[idx] = bay(x, y) < (0.62 + hatch + layer) ? K : W;
        }
        continue;
      }

      // Top water/stone region
      let onStone = false;
      let foamIdx = -1;
      let wakeIdx = -1;
      for (let i = 0; i < stones.length; i++) {
        const st = stones[i];
        const u = (x - st[0]) / st[2];
        const v = (y - st[1]) / st[3];
        const distSq = u * u + v * v;
        if (distSq <= 1.0) {
          onStone = true;
          if (distSq > 0.74) {
            base[idx] = K;
          } else {
            const z = Math.sqrt(Math.max(0, 1 - distSq));
            const l = Math.max(0, -0.5 * u - 0.56 * v + 0.65 * z);
            let d = (0.62 + st[4]) - l * 0.72;
            if ((u + 0.35) * (u + 0.35) + (v + 0.32) * (v + 0.32) < 0.1) d = 0.0;
            if (v > 0.48) d += 0.25;
            base[idx] = bay(x, y) < d ? K : W;
          }
          break;
        }
        if (foamIdx < 0 && distSq < 1.54 && u < 0.65 && (Math.abs(v) < 0.9 || distSq < 1.35)) {
          foamIdx = i;
        }
        if (wakeIdx < 0 && x > st[0] + st[2] * 0.8 && x < st[0] + st[2] * 2.1 && Math.abs(y - st[1]) < st[3] * 0.75) {
          wakeIdx = i;
        }
      }
      if (onStone) continue;

      if (!topMask[(y - 2) * N + x]) { base[idx] = W; continue; }
      if (!topMask[(y - 1) * N + x]) { base[idx] = K; continue; }

      waterIdx.push(idx);
      waterX.push(x);
      waterY.push(y);
      waterBay.push(bay(x, y));
      waterNearStone.push(foamIdx);
      waterWakeStone.push(wakeIdx);
    }
  }

  // Precompute static flow base wave argument per water pixel (super fast frame loop!)
  const nWat = waterIdx.length;
  const fIdx = new Int32Array(waterIdx);
  const fX = new Uint8Array(waterX);
  const fY = new Uint8Array(waterY);
  const fBay = new Float32Array(waterBay);
  const fNear = new Int8Array(waterNearStone);
  const fWake = new Int8Array(waterWakeStone);
  const fFlowArg = new Float32Array(nWat);
  const fRipArg = new Float32Array(nWat);
  for (let i = 0; i < nWat; i++) {
    fFlowArg[i] = fX[i] * 0.14 + Math.sin(fY[i] * 0.12) * 2.2;
    fRipArg[i] = fX[i] * 0.09 + fY[i] * 0.16;
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const ph2 = ph * 2;
    const ph6 = ph * 6;
    main.set(base);

    for (let i = 0; i < nWat; i++) {
      const idx = fIdx[i];
      const ns = fNear[i];
      if (ns >= 0) {
        if (Math.sin(ph2 + ns * 1.1) > -0.35) { main[idx] = W; continue; }
      }
      const ws = fWake[i];
      if (ws >= 0) {
        const wv = Math.sin((fX[i] - ph6) * 0.35 + ws);
        if (wv > 0.5 && ((fY[i] + (wv > 0.8 ? 1 : 0)) & 3) === 0) {
          main[idx] = W; continue;
        }
      }
      const flow = Math.sin(fFlowArg[i] - ph2);
      if (flow > 0.76 && (fY[i] % 3 === 0)) { main[idx] = W; continue; }
      const rip = Math.sin(fRipArg[i] - ph);
      const d = 0.28 + (1 - flow) * 0.12 + (1 - rip) * 0.08;
      main[idx] = fBay[i] < d ? K : W;
    }

    for (let i = 0; i < 3; i++) {
      const sx = 32 + ((i * 38 + t * 2) % 92);
      const sy = 32 + ((i * 25 + Math.round(Math.sin(ph + i) * 6)) % 70);
      if (topMask[sy * N + sx] && main[sy * N + sx] === W) {
        for (let k = -2; k <= 2; k++) {
          if (topMask[sy * N + (sx + k)]) main[sy * N + (sx + k)] = W;
          if (topMask[(sy + k) * N + sx]) main[(sy + k) * N + sx] = W;
        }
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return river_cobble_ford_pad_mono;
},
function(){
const harbor_dredger_barge_mono = (() => {
  // 海底をさらう小さな浚渫作業船　12fps・48コマ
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

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bob = Math.sin(ph) * 2.5;
    const boomLift = Math.sin(ph) * 0.2;
    main.fill(0);

    // 1. Tall mast & radar crossbar atop white wheelhouse
    part(main, () => {
      line(37, 54 + bob, 37, 23 + bob, K, 3);
      line(30, 31 + bob, 44, 31 + bob, K, 2);
      // blinking beacon lamp at top of mast
      oval(37, 22 + bob, 3.6, 3.6, (t % 16 < 8) ? W : K);
      // tiny smokestack pipe right of wheelhouse
      rect(48, 49 + bob, 8, 16, (x, y) => bay(x, y) < (x > 52 ? 0.8 : 0.35) ? K : W);
    }, K, 2);

    // 2. White boxy harbor wheelhouse cabin with dark framed panes
    part(main, () => {
      rect(22, 54 + bob, 29, 34, (x, y) => {
        const shade = x > 43 ? 0.26 : y > 80 ? 0.2 : 0.04;
        return bay(x, y) < shade ? K : W;
      });
      // Overhanging white roof cap
      rect(19, 51 + bob, 35, 5, (x, y) => (y === 51 + bob || y === 55 + bob) ? K : W);
      // Crisp dark pilot-house glass panes
      rect(26, 61 + bob, 11, 10, (x, y) => (x + y) % 5 === 0 ? W : K);
      rect(40, 61 + bob, 8, 10, (x, y) => (x + y) % 5 === 0 ? W : K);
      // Side doorway stripe
      rect(22, 76 + bob, 29, 3, (x, y) => bay(x, y) < 0.5 ? K : W);
    }, K, 3);

    // 3. Central yellow-tone crane cab & pivoting lattice crane boom arm
    const cabX = 68, cabY = 81 + bob;
    const boomAng = -0.68 - boomLift;
    const tipX = cabX + Math.cos(boomAng) * 55;
    const tipY = cabY - 4 + Math.sin(boomAng) * 55;
    const bucketDrop = 24 + (1 - Math.sin(ph)) * 5;
    const buckX = tipX + 1;
    const buckY = Math.min(111, tipY + bucketDrop);

    part(main, () => {
      // Crane pivot pedestal turret box
      poly([[58, 92 + bob], [59, 72 + bob], [76, 72 + bob], [82, 92 + bob]], (x, y) => {
        if (x > 64 && x < 72 && y > 75 + bob && y < 84 + bob) return W; // small glass pane
        return bay(x, y) < (x > 74 ? 0.58 : 0.24) ? K : W;
      });
      // Slanted crane boom girder arm
      const perpX = -Math.sin(boomAng) * 5.2;
      const perpY = Math.cos(boomAng) * 5.2;
      poly([
        [cabX - perpX, cabY - 4 - perpY],
        [tipX - perpX * 0.55, tipY - perpY * 0.55],
        [tipX + perpX * 0.55, tipY + perpY * 0.55],
        [cabX + perpX, cabY - 4 + perpY]
      ], (x, y) => {
        // bright metallic crane boom with crisp engraved truss dashes
        return bay(x, y) < ((((x + y) % 8 === 0) ? 0.65 : 0.14)) ? K : W;
      });
      // Top pulley sheave wheel
      oval(tipX, tipY, 5.2, 5.2, (x, y) => bay(x, y) < 0.45 ? K : W);
      px(tipX - 1, tipY - 1, W);
    }, K, 2);

    // Steel hoist cable & hinged clamshell dredger bucket
    cur = main;
    line(tipX, tipY + 3, buckX, buckY - 10, K, 2);
    const jawOpen = 0.22 + (1 - Math.sin(ph)) * 0.16;
    part(main, () => {
      oval(buckX, buckY - 9, 4, 3.5, K);
      // Left clamshell iron scoop
      poly([
        [buckX - 2, buckY - 8],
        [buckX - 11 - jawOpen * 10, buckY + 2],
        [buckX - 4 - jawOpen * 7, buckY + 10],
        [buckX - 1, buckY + 2]
      ], (x, y) => bay(x, y) < (0.72 + ((x + y) % 4 === 0 ? 0.18 : 0)) ? K : W);
      // Right clamshell iron scoop
      poly([
        [buckX + 2, buckY - 8],
        [buckX + 11 + jawOpen * 10, buckY + 2],
        [buckX + 4 + jawOpen * 7, buckY + 10],
        [buckX + 1, buckY + 2]
      ], (x, y) => bay(x, y) < (0.8 + ((x - y + 200) % 4 === 0 ? 0.15 : 0)) ? K : W);
    }, K, 2);

    // 4. Sturdy flat-bottomed barge hull (dark cross-hatched iron red tone + portholes!)
    part(main, () => {
      poly([[15, 92 + bob], [104, 92 + bob], [98, 114 + bob], [19, 114 + bob]], (x, y) => {
        if (y < 97 + bob) return bay(x, y) < 0.22 ? K : W; // crisp light deck gunwale stripe
        if (y > 106 + bob) return bay(x, y) < 0.88 ? K : W; // dark lower waterline hull
        return bay(x, y) < (0.62 + (((x + y) % 5 === 0) ? 0.18 : 0)) ? K : W;
      });
      // Crisp bright white porthole circles along hull side
      for (const px0 of [33, 49, 65]) {
        oval(px0, 102 + bob, 3.2, 3.2, W);
        px(px0, 102 + bob, K);
      }
      // Small safety deck railing bollards on stern & bow
      rect(16, 86 + bob, 4, 7, K);
      rect(96, 86 + bob, 4, 7, K);
    }, K, 3);

    // 5. Rolling harbor sea waves with frothy white crests curling continuously across bottom!
    part(main, () => {
      for (let x = 14; x <= 142; x++) {
        const w1 = Math.sin((x - t * 3.1) * 0.095) * 4.2;
        const w2 = Math.cos((x + t * 2.2) * 0.17) * 1.8;
        const topY = Math.round(111 + w1 + w2);
        for (let y = topY; y <= 132; y++) {
          const depth = (y - topY) / 22;
          if (y < topY + 3) {
            px(x, y, W); // frothy curling white wave crest!
          } else {
            const stripe = ((x + Math.round(y * 1.4 - t * 2.5)) % 9 < 2) && depth < 0.6;
            const d = stripe ? 0.15 : (0.5 + depth * 0.38);
            px(x, y, bay(x, y) < d ? K : W);
          }
        }
      }
    }, K, 3);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return harbor_dredger_barge_mono;
},
function(){
const wooden_stacking_rainbow_mono = (() => {
  // 七色アーチの木製虹積み木　12fps・48コマ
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

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function archFill(idx, x, y, u, v, dNorm) {
    const grain = (Math.sin(x * 0.25 + y * 0.08 + idx) > 0.72) ? 0.14 : 0;
    const rim = (dNorm > 0.76 && v < -0.25 && u < 0.35) ? -0.35 : 0;
    const shadeRight = Math.max(0, u * 0.18);
    let d;
    switch (idx) {
      case 0: d = 0.74 + ((x + y) % 4 === 0 ? 0.18 : 0); break;
      case 1: d = 0.06 + grain; break;
      case 2: d = 0.32 + (((x - y + 200) % 5 === 0) ? 0.2 : 0); break;
      case 3: d = 0.56 + ((x % 4 === 0) ? 0.2 : 0); break;
      case 4: d = 0.14 + grain; break;
      case 5: d = 0.78 + (((x - y + 200) % 4 === 0) ? 0.15 : 0); break;
      default: d = 0.38 + grain; break;
    }
    return bay(x, y) < Math.max(0, Math.min(1, d + rim + shadeRight)) ? K : W;
  }

  // Pre-bake each of the 7 wooden arches with crisp 2px outlines into tight pixel stamps!
  const cx = 78, baseY = 128, bands = 7, outerR = 64, bandW = 7.4;
  const stamps = [];

  for (let i = 0; i < bands; i++) {
    const rOut = outerR - i * bandW;
    const rIn = i === bands - 1 ? 0 : outerR - (i + 1) * bandW;
    tmp.fill(0);
    let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
    for (let y = Math.floor(baseY - rOut - 2); y <= baseY; y++) {
      for (let x = Math.floor(cx - rOut - 2); x <= Math.ceil(cx + rOut + 2); x++) {
        const dx = x - cx, dy = y - baseY;
        const d = Math.hypot(dx, dy);
        if (d <= rOut && d >= rIn) {
          const u = dx / Math.max(1, rOut);
          const v = dy / Math.max(1, rOut);
          const dNorm = (d - rIn) / Math.max(1, rOut - rIn);
          tmp[y * N + x] = (y >= baseY - 1) ? K : archFill(i, x, y, u, v, dNorm);
          if (x < bx0) bx0 = x;
          if (x > bx1) bx1 = x;
          if (y < by0) by0 = y;
          if (y > by1) by1 = y;
        }
      }
    }
    // Right bevel foot thickness edge
    for (let x = Math.floor(cx + rIn); x <= Math.floor(cx + rOut); x++) {
      for (let y = baseY; y <= baseY + 3; y++) {
        tmp[(y - 1) * N + (x + 1)] = K;
        if (x + 1 > bx1) bx1 = x + 1;
        if (y - 1 > by1) by1 = y - 1;
      }
    }
    const x0 = Math.max(4, bx0 - 2), x1 = Math.min(151, bx1 + 2);
    const y0 = Math.max(4, by0 - 2), y1 = Math.min(151, by1 + 2);
    const pxIdx = [], pxCol = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * N + x;
        if (tmp[idx]) { pxIdx.push(idx); pxCol.push(tmp[idx]); continue; }
        let hit = false;
        for (let dy = -2; dy <= 2 && !hit; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy > 4.5) continue;
            if (tmp[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) { pxIdx.push(idx); pxCol.push(K); }
      }
    }
    stamps.push({ idx: new Int32Array(pxIdx), col: new Uint32Array(pxCol) });
  }

  // Pre-bake base ground shadow
  const shadow = new Uint32Array(N * N);
  for (let x = 16; x <= 140; x++) {
    for (let y = 128; y <= 134; y++) {
      if (bay(x, y) < 0.32) shadow[y * N + x] = K;
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    main.set(shadow);

    for (let i = bands - 1; i >= 0; i--) {
      const wave = Math.sin(ph - i * 0.42);
      const lift = wave > 0 ? Math.round(wave * (18 - i * 1.9)) : 0;
      const shift = lift * N;
      const s = stamps[i];
      const si = s.idx, sc = s.col;
      for (let k = 0; k < si.length; k++) {
        const pos = si[k] - shift;
        if (pos >= 624 && pos < 23712) main[pos] = sc[k];
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_stacking_rainbow_mono;
},
function(){
const pet_fountain_bowl_post_mono = (() => {
  // 低い水皿が付いた犬用水飲み柱　12fps・48コマ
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

  function ironTube(x0, x1) {
    return (x, y) => {
      const u = (x - x0) / Math.max(1, x1 - x0);
      // fluted cast-iron vertical column (bright white rim left, deep engraved dark right!)
      if (u > 0.08 && u < 0.25) return W;
      let d = 0.42 + u * 0.48;
      if (u > 0.58 && (x % 3 === 0)) d += 0.22;
      if (((x + y) % 5 === 0) && u > 0.45) d += 0.14;
      return bay(x, y) < d ? K : W;
    };
  }

  // Bake stone park curb base pad under post + dog bowl
  cur = base;
  part(base, () => {
    oval(78, 131, 49, 11, (x, y) => {
      const v = (y - 131) / 11;
      if (v > 0.35) return bay(x, y) < 0.85 ? K : W;
      return bay(x, y) < (0.3 + ((x + y) % 6 === 0 ? 0.18 : 0)) ? K : W;
    });
  }, K, 3);

  // Dark fluted vintage cast-iron fountain post & dome cap
  part(base, () => {
    // Stepped lower pedestal skirt
    rect(41, 108, 30, 22, ironTube(41, 71));
    oval(56, 128, 19, 6, (x, y) => bay(x, y) < (x < 54 ? 0.35 : 0.8) ? K : W);
    // Main slender fluted vertical column
    rect(46, 36, 20, 74, ironTube(46, 66));
    // Ornamental collar rings
    for (const [ry, rw] of [[44, 15], [64, 14], [106, 17]]) {
      oval(56, ry, rw, 4.5, (x, y) => bay(x, y) < ((x - 56) / rw * 0.42 + 0.42) ? K : W);
    }
    // Rounded domed finial cap atop post
    oval(56, 33, 14, 12, (x, y) => {
      const u = (x - 56) / 14, v = (y - 33) / 12;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, -0.5 * u - 0.56 * v + 0.65 * z);
      return bay(x, y) < (0.9 - l * 0.82) ? K : W;
    });
    // Tiny top knob
    oval(56, 19, 5.5, 4.5, (x, y) => (x < 56 && y < 19) ? W : bay(x, y) < 0.55 ? K : W);
    // Side push-button valve handle on left
    rect(34, 48, 12, 8, (x, y) => y < 51 ? W : bay(x, y) < 0.65 ? K : W);
  }, K, 3);

  // Curved gleaming silver faucet spout extending right over dog bowl
  part(base, () => {
    line(66, 51, 90, 51, (x, y) => y < 50 ? W : bay(x, y) < 0.5 ? K : W, 7);
    line(90, 51, 94, 58, (x, y) => x < 92 ? W : bay(x, y) < 0.6 ? K : W, 6);
    // small spout nozzle lip
    rect(90, 57, 8, 4, K);
  }, K, 2);

  // Short sturdy iron mounting bracket linking post to low silver pet bowl
  part(base, () => {
    rect(68, 114, 14, 8, K);
  }, K, 1);

  // Shiny low round stainless-steel pet water bowl resting on right side
  const bcx = 94, bcy = 109;
  part(base, () => {
    // Curved metallic bowl body
    for (let y = bcy; y <= bcy + 19; y++) {
      const k = (y - bcy) / 19;
      const hw = 25.5 - k * k * 5;
      for (let x = Math.round(bcx - hw); x <= Math.round(bcx + hw); x++) {
        const u = (x - bcx) / hw;
        // bright brushed stainless reflection!
        let d = 0.14 + Math.max(0, (u + 0.35) * 0.58) + k * 0.24;
        if (u > -0.62 && u < -0.25) d = 0.0; // crisp vertical mirror sheen
        if (k > 0.78) d = Math.max(d, 0.76);
        px(x, y, bay(x, y) < d ? K : W);
      }
    }
    // Crisp top bevel rim ellipse
    oval(bcx, bcy, 26, 8.5, (x, y) => {
      const u = (x - bcx) / 26, v = (y - bcy) / 8.5;
      if (Math.hypot(u, v) < 0.85) return 0; // punch out water surface
      return bay(x, y) < (0.14 + 0.45 * Math.max(0, u)) ? K : W;
    });
  }, K, 3);

  // Precompute bowl water surface ellipse mask
  const watMask = [];
  for (let y = bcy - 9; y <= bcy + 9; y++) {
    for (let x = bcx - 24; x <= bcx + 24; x++) {
      const u = (x - bcx) / 22.5, v = (y - bcy) / 6.8;
      const d = u * u + v * v;
      if (d <= 1.0) {
        watMask.push([x, y, u, v, Math.sqrt(d)]);
        base[y * N + x] = W;
      }
    }
  }
  cur = base;
  for (let a = 0; a < 90; a++) {
    const th = (a / 90) * Math.PI * 2;
    px(bcx + Math.cos(th) * 23, bcy + Math.sin(th) * 7.2, K);
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    main.set(base);

    // 1. Expanding concentric cool ripples inside the low pet water bowl
    for (let i = 0; i < watMask.length; i++) {
      const m = watMask[i];
      const x = m[0], y = m[1], v = m[3], rad = m[4];
      const ring = Math.sin(rad * 16 - ph * 3);
      let d = 0.08 + Math.max(0, (v + 0.25) * 0.14);
      if (ring > 0.65 && rad < 0.92) d = 0.58;
      else if (ring < -0.72) d = 0.0;
      main[y * N + x] = bay(x, y) < d ? K : W;
    }

    // 2. Thin sparkling water stream pouring steadily from faucet spout down into bowl!
    part(main, () => {
      for (let step = 0; step <= 48; step++) {
        const k = step / 48;
        const wx = 94 + Math.sin(k * 10 - ph * 3) * 0.55;
        const wy = 60 + k * 49;
        const r = 2.0 + Math.sin(k * 18 - ph * 4) * 0.55;
        oval(wx, wy, r, r * 1.15, (x, y) => {
          if (((step + t * 2) % 8) < 4) return W;
          return bay(x, y) < 0.34 ? K : W;
        });
      }
    }, K, 1);

    // 3. Cute bouncing tiny splash droplets where the stream meets bowl water!
    for (let s = -1; s <= 1; s += 2) {
      const sp = ((t / 16) + (s === -1 ? 0 : 0.5)) % 1;
      const dx = Math.round(94 + s * (3 + sp * 9));
      const dy = Math.round(107 - Math.sin(sp * Math.PI) * 8);
      part(main, () => oval(dx, dy, 1.5, 1.7, W), K, 1);
    }

    // Crisp sunlight sparkle on top cast-iron dome cap & stainless bowl lip
    const rCap = Math.round(6 * pulse(t, 6, 12, 16, 24));
    if (rCap >= 2) {
      part(main, () => {
        for (let i = -rCap; i <= rCap; i++) { px(50 + i, 26, W); px(50, 26 + i, W); }
        rect(49, 25, 3, 3, W);
      }, K, 1);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pet_fountain_bowl_post_mono;
},
function(){
const spiky_hedgehog_hair_mono = (() => {
  // ツンツン逆立つハリネズミ髪　12fps・47コマ
  const N = 156;
  const PERIOD = 47;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint8Array(N * N);
  const outline = new Uint8Array(N * N);

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const grain = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      grain[y * N + x] = ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    }
  }

  // Scaled natively so max span stays cleanly around 126px (~81% occupancy)
  const cx = 78, cy = 88;
  const spikes = [
    { ang: -2.86, len: 42, hw: 11, bend: -5,  ph: 0.2, shade: 0.78 },
    { ang: -2.56, len: 51, hw: 13, bend: -6,  ph: 0.6, shade: 0.70 },
    { ang: -2.22, len: 55, hw: 14, bend: -5,  ph: 1.1, shade: 0.64 },
    { ang: -1.88, len: 58, hw: 15, bend: -3,  ph: 1.6, shade: 0.58 },
    { ang: -1.56, len: 59, hw: 15, bend:  1,  ph: 2.1, shade: 0.56 },
    { ang: -1.24, len: 56, hw: 14, bend:  4,  ph: 2.6, shade: 0.64 },
    { ang: -0.90, len: 52, hw: 14, bend:  7,  ph: 3.1, shade: 0.72 },
    { ang: -0.54, len: 48, hw: 13, bend:  8,  ph: 3.6, shade: 0.78 },
    { ang: -0.26, len: 41, hw: 11, bend:  6,  ph: 4.1, shade: 0.84 }
  ];

  // Curved natural layered fringe bangs hanging across forehead
  const bangs = [
    { x0: 27, y0: 93, x1: 23, y1: 115, hw: 8.5, ph: 0.3, shade: 0.66 },
    { x0: 38, y0: 94, x1: 36, y1: 120, hw: 10,  ph: 0.8, shade: 0.60 },
    { x0: 51, y0: 95, x1: 49, y1: 124, hw: 10.5,ph: 1.3, shade: 0.54 },
    { x0: 64, y0: 95, x1: 62, y1: 127, hw: 11,  ph: 1.8, shade: 0.52 },
    { x0: 78, y0: 96, x1: 79, y1: 129, hw: 11.5,ph: 2.3, shade: 0.54 },
    { x0: 93, y0: 95, x1: 95, y1: 126, hw: 11,  ph: 2.8, shade: 0.58 },
    { x0: 106,y0: 94, x1: 111,y1: 121, hw: 10.5,ph: 3.3, shade: 0.66 },
    { x0: 118,y0: 93, x1: 125,y1: 116, hw: 9.5, ph: 3.8, shade: 0.74 },
    { x0: 128,y0: 92, x1: 134,y1: 112, hw: 7.5, ph: 4.3, shade: 0.80 }
  ];

  // Precompute dome crown radial strand table (avoids per-pixel Math.atan2 every frame!)
  const domeStrand = new Float32Array(N * N);
  for (let y = 50; y <= 125; y++) {
    for (let x = 20; x <= 136; x++) {
      domeStrand[y * N + x] = Math.sin(Math.atan2(y - 78, x - 72) * 26);
    }
  }

  // Fast analytical curved-spike rasterizer (with built-in 2px ink contour — no slow global outline scan!)
  function drawSpike(bx, by, tx, ty, hw, bend, shadeBase, lightLeft) {
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy) || 1;
    const invLen = 1 / len;
    const ux = dx * invLen, uy = dy * invLen;
    const nx = -uy, ny = ux;
    const minX = Math.max(10, Math.floor(Math.min(bx, tx) - hw - Math.abs(bend) - 3));
    const maxX = Math.min(N - 11, Math.ceil(Math.max(bx, tx) + hw + Math.abs(bend) + 3));
    const minY = Math.max(14, Math.floor(Math.min(by, ty) - hw - Math.abs(bend) - 3));
    const maxY = Math.min(N - 14, Math.ceil(Math.max(by, ty) + hw + Math.abs(bend) + 3));

    for (let y = minY; y <= maxY; y++) {
      const ry = y - by;
      const row = y * N;
      const bRow = (y & 3) << 2;
      for (let x = minX; x <= maxX; x++) {
        const rx = x - bx;
        const s = (rx * ux + ry * uy) * invLen;
        if (s < -0.02 || s > 1.04) continue;
        const sc = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = hw * (1 - sc * sc * 0.90 - sc * 0.10);
        const curve = (4 * sc * (1 - sc)) * bend;
        const across = (rx * nx + ry * ny) - curve;
        const ad = across < 0 ? -across : across;
        if (ad > w + 1.8) continue;

        const idx = row + x;
        if (ad > w - 1.2 || s > 0.88) {
          layer[idx] = 2;
          continue;
        }
        // Woodcut strand stripe without expensive per-pixel trig
        const sMod = ((across * 0.28 + sc * 0.5) + 8) % 1;
        const isDarkGroove = sMod < 0.24;
        const isLightCut = sMod > 0.68 && sc > 0.18 && sc < 0.68;
        let density = shadeBase + sc * 0.12;
        if (lightLeft ? across < -1.0 : across > 1.0) {
          density -= 0.24;
          if (isLightCut) density -= 0.42;
        } else {
          density += 0.10;
        }
        if (isDarkGroove) density += 0.22;
        if (ad < 0.85 && sc > 0.15 && sc < 0.72) density += 0.24;
        density += (grain[idx] - 0.5) * 0.10;
        const thr = (BAYER[bRow | (x & 3)] + 0.5) * 0.0625;
        layer[idx] = thr < density ? 2 : 1;
      }
    }
  }

  function plot(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 8 && xi <= N - 9 && yi >= 8 && yi <= N - 9) layer[yi * N + xi] = v;
  }

  function drawStar(cx0, cy0, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, 2);
      plot(cx0, cy0 + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx0 + dx, cy0 + dy, 2);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx0 + i, cy0, 1);
      plot(cx0, cy0 + i, 1);
    }
    plot(cx0, cy0, 1);
  }

  function addOutlineFast() {
    outline.fill(0);
    for (let y = 16; y <= 140; y++) {
      const row = y * N;
      for (let x = 12; x <= 144; x++) {
        const i = row + x;
        if (layer[i] !== 0) continue;
        if (
          layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N] ||
          layer[i - 2] || layer[i + 2] || layer[i - 2 * N] || layer[i + 2 * N] ||
          layer[i - N - 1] || layer[i - N + 1] || layer[i + N - 1] || layer[i + N + 1]
        ) {
          outline[i] = 1;
        }
      }
    }
    for (let y = 16; y <= 140; y++) {
      const row = y * N;
      for (let x = 12; x <= 144; x++) {
        if (outline[row + x]) layer[row + x] = 2;
      }
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const phase = (t / PERIOD) * Math.PI * 2;
    const bob = Math.sin(phase * 2) * 1.4;
    const sheenShift = Math.sin(phase) * 7.5;

    layer.fill(0);

    // 1. Radiating spiky top locks
    for (let i = 0; i < spikes.length; i++) {
      const sp = spikes[i];
      const sway = Math.sin(phase - sp.ph) * 0.065;
      const a = sp.ang + sway;
      const bx = cx + Math.cos(sp.ang) * 16;
      const by = cy - 6 + Math.sin(sp.ang) * 11 + bob * 0.5;
      const len = sp.len + Math.sin(phase * 2 - sp.ph) * 2.0;
      const tx = bx + Math.cos(a) * len;
      const ty = by + Math.sin(a) * len + bob * 0.6;
      drawSpike(bx, by, tx, ty, sp.hw, sp.bend + Math.sin(phase - sp.ph) * 2.8, sp.shade, bx <= cx);
    }

    // 2. Crown volume dome with sleek jagged anime hair-gloss band
    const domeY = cy + 2 + bob * 0.4;
    for (let y = Math.floor(domeY - 30); y <= Math.ceil(domeY + 28); y++) {
      const v = (y - domeY) / 27;
      const row = y * N;
      const bRow = (y & 3) << 2;
      for (let x = 25; x <= 131; x++) {
        const u = (x - cx) / 52;
        const rad = u * u + v * v * (v < 0 ? 1.04 : 0.85);
        if (rad > 1.0) continue;
        const idx = row + x;
        const strand = domeStrand[idx];

        // Sleek tapered jagged highlight ribbon ("angel ring") across crown
        const bandY = (domeY - 3) + Math.pow((x - (cx + sheenShift * 0.45)) / 38, 2) * 13;
        const tooth = ((x + Math.round(sheenShift)) & 7) < 4 ? 1.6 : -1.4;
        const bandD = Math.abs(y - (bandY + tooth * 0.5));
        if (x > 40 && x < 116 && bandD < 3.5 + tooth * 0.25 && strand > -0.45) {
          layer[idx] = 1;
          continue;
        }
        let d = 0.68 + u * 0.14 + v * 0.10 + (strand < -0.55 ? 0.18 : strand > 0.6 ? -0.18 : 0);
        if (rad > 0.88) d = 1.0;
        const thr = (BAYER[bRow | (x & 3)] + 0.5) * 0.0625;
        layer[idx] = thr < d ? 2 : 1;
      }
    }

    // 3. Layered spiky bangs tapering seamlessly from crown downward
    for (let i = 0; i < bangs.length; i++) {
      const b = bangs[i];
      const swing = Math.sin(phase - b.ph) * 2.5;
      drawSpike(b.x0, b.y0 + bob * 0.4, b.x1 + swing, b.y1 + bob * 0.6, b.hw, swing * 0.5, b.shade, i < 5);
    }

    // Fast cardinal 1px contour pass to thicken outer silhouette cleanly
    outline.fill(0);
    for (let y = 18; y <= 136; y++) {
      const row = y * N;
      for (let x = 14; x <= 142; x++) {
        const i = row + x;
        if (layer[i] === 0 && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          outline[i] = 1;
        }
      }
    }
    for (let y = 18; y <= 136; y++) {
      const row = y * N;
      for (let x = 14; x <= 142; x++) {
        if (outline[row + x]) layer[row + x] = 2;
      }
    }

    // Crisp 1-bit hair sheen sparkles
    const p1 = pulse(t, 4, 9, 13, 21);
    const p2 = pulse(t, 24, 29, 33, 41);
    if (p1 > 0.2) drawStar(54 + Math.round(sheenShift * 0.3), 75 + Math.round(bob), Math.round(5 * p1));
    if (p2 > 0.2) drawStar(101 + Math.round(sheenShift * 0.2), 77 + Math.round(bob), Math.round(5 * p2));

    for (let i = 0; i < N * N; i++) {
      const v = layer[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spiky_hedgehog_hair_mono;
},
function(){
const climbing_quickdraw_clip_mono = (() => {
  // 登攀を支える二連クイックドロー　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint8Array(N * N);

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function distSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const t = l2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    const nx = px - (ax + dx * t), ny = py - (ay + dy * t);
    return { d2: nx * nx + ny * ny, nx, ny };
  }

  function plot(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 8 && xi <= N - 9 && yi >= 8 && yi <= N - 9) layer[yi * N + xi] = v;
  }

  function drawLine(x0, y0, x1, y1, val, r) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const ir = Math.ceil(r), r2 = r * r;
    for (let i = 0; i <= steps; i++) {
      const px = x0 + (x1 - x0) * i / steps;
      const py = y0 + (y1 - y0) * i / steps;
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy <= r2) plot(px + dx, py + dy, val);
        }
      }
    }
  }

  // Beveled metallic carabiner bar with integrated 2.4px ink rim (no expensive global outline scan needed!)
  function drawMetalBar(ax, ay, bx, by, radius, baseTone, sheenPos, isBrightGate) {
    const rOut = radius + 2.4;
    const rOut2 = rOut * rOut;
    const rIn2 = radius * radius;
    const x0 = Math.max(10, Math.floor(Math.min(ax, bx) - rOut - 1));
    const x1 = Math.min(N - 11, Math.ceil(Math.max(ax, bx) + rOut + 1));
    const y0 = Math.max(12, Math.floor(Math.min(ay, by) - rOut - 1));
    const y1 = Math.min(N - 13, Math.ceil(Math.max(ay, by) + rOut + 1));
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const res = distSegSq(x, y, ax, ay, bx, by);
        if (res.d2 > rOut2) continue;
        const idx = row + x;
        if (res.d2 > rIn2) {
          if (layer[idx] === 0) layer[idx] = 2;
          continue;
        }
        const d = Math.sqrt(res.d2);
        const ndl = (-res.nx * 0.68 - res.ny * 0.73) / Math.max(0.5, radius);
        const rimRatio = d / radius;
        let density = baseTone - ndl * 0.36;
        if (ndl > 0.32 && rimRatio > 0.22 && rimRatio < 0.80) density -= 0.45;
        if (isBrightGate && ndl > -0.1) density -= 0.32;
        if (ndl < -0.45 && rimRatio > 0.45) density += 0.28;
        const sheenDist = Math.abs((x * 0.55 + y * 0.84) - sheenPos);
        if (sheenDist < 5.5) density -= (1 - sheenDist / 5.5) * 0.68;
        layer[idx] = bayer(x, y) < clamp(density, 0.0, 1.0) ? 2 : 1;
      }
    }
  }

  function drawRivet(cx, cy, r) {
    const ir = Math.ceil(r + 1.5);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r + 1.2 && d > r) plot(cx + dx, cy + dy, 2);
        else if (d <= r) plot(cx + dx, cy + dy, (dx < 0 && dy < 0) ? 1 : bayer(Math.round(cx + dx), Math.round(cy + dy)) < 0.32 ? 2 : 1);
      }
    }
  }

  function drawStar(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2);
      plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx + i, cy, 1);
      plot(cx, cy + i, 1);
    }
    plot(cx, cy, 1);
  }

  // Scaled slightly so height stays cleanly ~124px (~79.5% occupancy!)
  const topSpine = [
    [82, 26, 4.9],
    [68, 20, 5.2],
    [52, 29, 5.4],
    [56, 49, 5.4],
    [67, 63, 5.3],
    [77, 65, 4.8]
  ];
  const botSpine = [
    [87, 89, 4.9],
    [72, 95, 5.4],
    [61, 111, 5.5],
    [67, 129, 5.4],
    [85, 134, 5.2],
    [100, 124, 4.9]
  ];

  // Wider sturdy yellow stitched dogbone sling with bold bar-tack stitch boxes
  function drawSling(bob, sheenPos) {
    const y0 = 59 + bob, y1 = 94 + bob;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const u = (y - y0) / (y1 - y0);
      const cx = 73 + u * 11;
      const hw = 7.8 + Math.abs(u - 0.5) * 3.0;
      for (let x = Math.floor(cx - hw - 2.2); x <= Math.ceil(cx + hw + 2.2); x++) {
        const dx = Math.abs(x - cx);
        if (dx > hw + 2.2) continue;
        const idx = y * N + x;
        if (dx > hw || y <= y0 + 1.6 || y >= y1 - 1.6) { layer[idx] = 2; continue; }
        const weave = ((x + y) % 4 === 0 && (x - y + 40) % 4 === 0) ? 0.20 : 0;
        let density = 0.14 + ((x - cx) / hw) * 0.14 + weave;
        // Bold bar-tack stitch reinforcement bands at top & bottom loops
        if ((u > 0.12 && u < 0.24 || u > 0.76 && u < 0.88) && dx < hw - 1.5) {
          density = ((x % 2 === 0) ? 0.92 : 0.12);
        }
        // Central woven seam stitch line
        if (dx < 1.1 && u > 0.30 && u < 0.70) density = 0.78;
        if (Math.abs((x * 0.55 + y * 0.84) - sheenPos) < 4.5) density -= 0.15;
        layer[idx] = bayer(x, y) < clamp(density, 0.02, 0.96) ? 2 : 1;
      }
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const sheenPos = 22 + (t / PERIOD) * 155;

    let gateOpen = 0;
    if (t >= 8 && t < 15) gateOpen = Math.sin(((t - 8) / 7) * Math.PI * 0.5);
    else if (t >= 15 && t < 20) gateOpen = 1.0;
    else if (t >= 20 && t < 24) gateOpen = 1.0 - ((t - 20) / 4);
    else if (t >= 24 && t < 28) gateOpen = Math.sin((t - 24) * 1.4) * 0.08;

    const bob = Math.sin((t / PERIOD) * Math.PI * 4) * 0.9;
    layer.fill(0);

    // 1. Top carabiner (red anodized mid-dark halftone)
    for (let i = 0; i < topSpine.length - 1; i++) {
      const a = topSpine[i], b = topSpine[i + 1];
      drawMetalBar(a[0], a[1] + bob, b[0], b[1] + bob, a[2], 0.56, sheenPos, false);
    }
    drawMetalBar(82, 26 + bob, 78, 63 + bob, 2.8, 0.22, sheenPos, true);
    drawRivet(78, 63 + bob, 2.2);
    drawLine(80, 25 + bob, 86, 29 + bob, 2, 1.3);

    // 2. Central yellow stitched dogbone sling
    drawSling(bob, sheenPos);

    // 3. Lower carabiner (blue anodized deeper halftone)
    for (let i = 0; i < botSpine.length - 1; i++) {
      const a = botSpine[i], b = botSpine[i + 1];
      drawMetalBar(a[0], a[1] + bob, b[0], b[1] + bob, a[2], 0.66, sheenPos - 30, false);
    }
    // Pivoting bent wire gate on lower carabiner
    const hx = 100, hy = 124 + bob;
    const vx = 87 - hx, vy = (89 + bob) - hy;
    const ang = -gateOpen * 0.44;
    const ox = hx + vx * Math.cos(ang) - vy * Math.sin(ang);
    const oy = hy + vx * Math.sin(ang) + vy * Math.cos(ang);
    const mx = (hx + ox) * 0.5 + 3.2;
    const my = (hy + oy) * 0.5 - 1.2;
    drawMetalBar(hx, hy, mx, my, 2.6, 0.20, sheenPos - 30, true);
    drawMetalBar(mx, my, ox, oy, 2.6, 0.20, sheenPos - 30, true);
    drawRivet(hx, hy, 2.3);
    drawLine(85, 87 + bob, 92, 91 + bob, 2, 1.2);

    // Snap-click lines & gleaming metallic stars
    const clickP = pulse(t, 23, 25, 27, 32);
    if (clickP > 0.2) {
      drawLine(97, 86 + bob, 105, 80 + bob, 2, 1.1);
      drawLine(101, 93 + bob, 110, 92 + bob, 2, 1.1);
      drawLine(94, 81 + bob, 99, 73 + bob, 2, 1.1);
    }
    const star1 = pulse(t, 4, 8, 12, 18);
    const star2 = pulse(t, 28, 33, 37, 43);
    if (star1 > 0.2) drawStar(56, 28 + Math.round(bob), Math.round(5 * star1));
    if (star2 > 0.2) drawStar(66, 110 + Math.round(bob), Math.round(5 * star2));

    for (let i = 0; i < N * N; i++) {
      const v = layer[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return climbing_quickdraw_clip_mono;
},
function(){
const raw_kyanite_blade_mono = (() => {
  // 深い青の藍晶石ブレード原石　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N);
  const bladeId = new Uint8Array(N * N);
  const bladeU = new Float32Array(N * N);
  const bladeV = new Float32Array(N * N);

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const t = l2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function polyEdgeDist(px, py, pts) {
    let d = 1e9;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const s = distSeg(px, py, a[0], a[1], b[0], b[1]);
      if (s < d) d = s;
    }
    return d;
  }

  // Three overlapping kyanite crystal blades matching 16bit arrangement
  const blades = [
    // Left blade tilted left
    {
      id: 1,
      pts: [[40, 42], [53, 50], [66, 118], [46, 121], [35, 58]],
      ridgeTop: [40, 42],
      ridgeBot: [52, 119],
      axis: [47, 81],
      dir: [0.14, 0.99],
      splitX: -0.05,
      baseTone: 0.56
    },
    // Right blade tilted right
    {
      id: 2,
      pts: [[113, 44], [124, 62], [111, 122], [90, 118], [100, 52]],
      ridgeTop: [113, 44],
      ridgeBot: [102, 120],
      axis: [107, 82],
      dir: [-0.14, 0.99],
      splitX: 0.12,
      baseTone: 0.66
    },
    // Dominant tall center blade
    {
      id: 3,
      pts: [[77, 16], [96, 36], [93, 121], [63, 122], [60, 38]],
      ridgeTop: [77, 16],
      ridgeBot: [78, 122],
      axis: [78, 69],
      dir: [0.01, 1.0],
      splitX: 0.10,
      baseTone: 0.52
    }
  ];

  // Rugged rock matrix pedestal
  const rockPts = [
    [32, 122], [44, 114], [62, 112], [80, 114], [99, 112], [116, 115], [126, 125],
    [122, 134], [104, 141], [78, 143], [52, 141], [35, 133]
  ];

  // Precompute rock matrix base
  for (let y = 108; y <= 146; y++) {
    for (let x = 28; x <= 130; x++) {
      if (!pointInPoly(x + 0.5, y + 0.5, rockPts)) continue;
      const edge = polyEdgeDist(x + 0.5, y + 0.5, rockPts);
      const idx = y * N + x;
      if (edge < 2.3) { base[idx] = 2; continue; }
      const crag = Math.sin(x * 0.24 + y * 0.18) * 0.12 + Math.cos(x * 0.52 - y * 0.31) * 0.10;
      const isTopLip = y < 121 && edge < 6.5;
      let d = isTopLip ? 0.42 + crag : 0.78 + (y - 122) * 0.012 + crag;
      if (x > 96) d += 0.12;
      base[idx] = bayer(x, y) < clamp(d, 0.2, 0.96) ? 2 : 1;
    }
  }

  // Precompute crystal blade planes, cleavage striations, and sharp woodcut facets
  for (const bl of blades) {
    const ux = bl.dir[0], uy = bl.dir[1];
    const nx = uy, ny = -ux;
    for (let y = 12; y <= 126; y++) {
      for (let x = 30; x <= 130; x++) {
        if (!pointInPoly(x + 0.5, y + 0.5, bl.pts)) continue;
        const edge = polyEdgeDist(x + 0.5, y + 0.5, bl.pts);
        const idx = y * N + x;
        bladeId[idx] = bl.id;
        if (edge < 2.4) { base[idx] = 2; continue; }

        const rx = x - bl.axis[0], ry = y - bl.axis[1];
        const along = (rx * ux + ry * uy) / 52;
        const across = (rx * nx + ry * ny) / 16;
        bladeU[idx] = across;
        bladeV[idx] = along;

        // Sharp ridge line dividing sunlit left plane & shaded right plane
        const ridgeD = distSeg(x, y, bl.ridgeTop[0], bl.ridgeTop[1], bl.ridgeBot[0], bl.ridgeBot[1]);
        // Termination pyramid bevel near top tip
        const isTipBevel = along < -0.58;
        // Authentic vertical blade striations of kyanite
        const stria = Math.sin(across * 15.0 + Math.sin(along * 2.5) * 0.35);
        const striaFine = Math.sin(across * 29.0);
        let density;

        if (isTipBevel && across < bl.splitX) {
          density = 0.08 + (stria < -0.6 ? 0.28 : 0.0);
        } else if (across < -0.52) {
          // Bright crisp white outer left bevel edge
          density = 0.14 + (along + 1) * 0.08;
        } else if (across < bl.splitX) {
          // Sunlit main crystal face with crisp engraved vertical striations
          density = 0.34 + along * 0.12 + (stria < -0.45 ? 0.28 : stria > 0.6 ? -0.22 : 0);
        } else if (across < 0.62) {
          // Rich dark blue shadow facet with woodcut cross-hatch feel
          density = bl.baseTone + 0.16 + along * 0.10 + (striaFine < -0.55 ? 0.20 : 0);
          if (((x + y) % 5 === 0) && stria < 0.2) density += 0.16;
        } else {
          // Deepest right rim facet
          density = 0.84 + along * 0.06;
        }

        // Crisp dark crystal ridge crease and white highlight right beside it
        if (ridgeD < 1.2) {
          base[idx] = 2;
          continue;
        }
        if (ridgeD < 2.8 && across < bl.splitX) {
          base[idx] = 1;
          continue;
        }
        // Horizontal natural crystal fracture ticks
        const crack = Math.abs(Math.sin(along * 6.4 + bl.id * 1.9));
        if (crack > 0.992 && across > -0.4 && across < 0.5) {
          base[idx] = 2;
          continue;
        }
        // Dark base occlusion where blade enters rock matrix
        if (along > 0.72) density += (along - 0.72) * 0.95;

        base[idx] = bayer(x, y) < clamp(density, 0.04, 0.96) ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) out[yi * N + xi] = col;
  }

  function drawStar(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, BLACK);
      plot(cx, cy + i, BLACK);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, BLACK);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx + i, cy, WHITE);
      plot(cx, cy + i, WHITE);
    }
    plot(cx, cy, WHITE);
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  const sparkles = [
    [72, 27, 2],
    [43, 55, 16],
    [110, 62, 30],
    [84, 88, 38]
  ];

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    // Traveling vertical blue-silver gleam down each blade in staggered phase
    const p1 = -1.35 + (((t + 16) % PERIOD) / PERIOD) * 2.7;
    const p2 = -1.35 + (((t + 32) % PERIOD) / PERIOD) * 2.7;
    const p3 = -1.35 + (t / PERIOD) * 2.7;

    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      if (v === 0) { out[i] = 0; continue; }
      let col = v === 2 ? BLACK : WHITE;
      const bid = bladeId[i];
      if (bid !== 0) {
        const across = bladeU[i];
        const along = bladeV[i];
        const sweep = bid === 3 ? p3 : bid === 1 ? p1 : p2;
        const d = Math.abs(along - (sweep - across * 0.28));
        if (d < 0.20 && Math.abs(across) < 0.72) {
          // Razor crisp silver highlight band crossing the striated blade
          const edgeKeep = v === 2 && Math.abs(across) > 0.62;
          if (!edgeKeep && (d < 0.11 || ((i + (i / N | 0)) & 1) === 0)) {
            col = WHITE;
          }
        }
      }
      out[i] = col;
    }

    for (const [sx, sy, lag] of sparkles) {
      const p = pulse((t - lag + PERIOD) % PERIOD, 0, 3, 6, 12);
      const r = Math.round(7 * p);
      if (r >= 2) drawStar(sx, sy, r);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_kyanite_blade_mono;
},
function(){
const wooden_pasta_drying_rack_mono = (() => {
  // 生パスタを干す木製スタンド　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint8Array(N * N);
  const outline = new Uint8Array(N * N);

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function plot(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) layer[yi * N + xi] = v;
  }

  function fillEllipse(cx, cy, rx, ry, shadeFn) {
    const x0 = Math.max(4, Math.floor(cx - rx) - 1);
    const x1 = Math.min(N - 5, Math.ceil(cx + rx) + 1);
    const y0 = Math.max(4, Math.floor(cy - ry) - 1);
    const y1 = Math.min(N - 5, Math.ceil(cy + ry) + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) layer[y * N + x] = shadeFn(x, y, u, v);
      }
    }
  }

  function drawWoodRod(ax, ay, bx, by, r, isFront) {
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    const x0 = Math.max(4, Math.floor(Math.min(ax, bx) - r - 2));
    const x1 = Math.min(N - 5, Math.ceil(Math.max(ax, bx) + r + 2));
    const y0 = Math.max(4, Math.floor(Math.min(ay, by) - r - 2));
    const y1 = Math.min(N - 5, Math.ceil(Math.max(ay, by) + r + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / (len * len), 0, 1);
        const qx = ax + dx * t, qy = ay + dy * t;
        const d = Math.hypot(x - qx, y - qy);
        if (d > r + 1.4) continue;
        if (d > r) { layer[y * N + x] = 2; continue; }
        const ny = (y - qy) / r;
        let density = (isFront ? 0.14 : 0.34) + Math.max(0, ny + 0.1) * 0.48;
        if (ny < -0.35) density = 0.04;
        if (Math.sin(t * 20) > 0.65 && ny > -0.1) density += 0.16;
        layer[y * N + x] = bayer(x, y) < clamp(density, 0, 1) ? 2 : 1;
      }
    }
    // Rounded turned wooden knob cap at rod tip
    fillEllipse(bx, by, r + 1.4, r + 1.4, (x, y, u, v) => {
      if (u * u + v * v > 0.62) return 2;
      const d = (isFront ? 0.16 : 0.34) + (u * 0.3 + v * 0.45);
      return bayer(x, y) < clamp(d, 0, 0.92) ? 2 : 1;
    });
  }

  // Hanging pasta ribbon strands swaying gently with bottom lag
  function drawPastaBundle(ax, ay, len, strands, swayX, phase, darkBack) {
    for (let s = 0; s < strands; s++) {
      const off = (s - (strands - 1) * 0.5) * 3.1;
      const strandLen = len + Math.sin(s * 2.1 + phase) * 3.5;
      const steps = Math.ceil(strandLen);
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const bend = u * u * swayX + Math.sin(u * 3.4 + phase + s * 0.5) * (1.2 + u * 2.0);
        const px = ax + off + bend;
        const py = ay + i;
        const w = 1.65;
        for (let dx = -2; dx <= 2; dx++) {
          const xi = Math.round(px + dx);
          if (xi < 4 || xi > N - 5 || py < 4 || py > N - 5) continue;
          const rel = dx / w;
          if (Math.abs(rel) > 1.3) continue;
          if (Math.abs(rel) > 0.85 || i === steps) {
            plot(xi, py, 2);
          } else {
            // Crisp creamy yellow pasta ribbon value with subtle underside drape shadow
            let d = (darkBack ? 0.28 : 0.08) + (u < 0.14 ? (0.14 - u) * 2.6 : 0);
            if (dx > 0.3) d += 0.18;
            if (i % 9 === 0 && !darkBack) d += 0.10;
            plot(xi, py, bayer(xi, py | 0) < clamp(d, 0.02, 0.85) ? 2 : 1);
          }
        }
      }
    }
  }

  // Precompute static wooden pedestal base and turned center post
  const base = new Uint8Array(N * N);

  function buildStaticBase() {
    layer.fill(0);
    // Round wooden stand base (3/4 perspective ellipse)
    const bcx = 78, bcy = 128;
    // Lower skirt thickness of base disc
    for (let y = 124; y <= 141; y++) {
      for (let x = 44; x <= 112; x++) {
        const u = (x - bcx) / 31;
        const v = (y - (bcy + 5)) / 10;
        if (u * u + v * v <= 1.0) {
          let d = 0.42 + u * 0.30 + v * 0.18;
          if (y === 124 || u * u + v * v > 0.80) d = 1.0;
          else if (Math.sin(x * 0.65) > 0.72) d += 0.2;
          layer[y * N + x] = bayer(x, y) < clamp(d, 0.1, 1.0) ? 2 : 1;
        }
      }
    }
    // Sunlit top face of base disc with concentric woodgrain
    fillEllipse(bcx, bcy, 31, 10, (x, y, u, v) => {
      if (u * u + v * v > 0.78) return 2;
      const ring = Math.sin(Math.hypot(u * 12, v * 5) * 1.4);
      let d = 0.14 + u * 0.20 + (ring > 0.55 ? 0.20 : 0);
      // Cast shadow on right half from central post
      if (u > 0.0 && Math.abs(v) < 0.45 && u < 0.65) d += 0.28;
      return bayer(x, y) < clamp(d, 0.04, 0.86) ? 2 : 1;
    });

    // Central turned wooden post
    for (let y = 26; y <= 128; y++) {
      const halfW = y < 44 ? 6.5 : y > 116 ? 7.8 : 5.4;
      for (let x = Math.floor(bcx - halfW - 2); x <= Math.ceil(bcx + halfW + 2); x++) {
        const u = (x - bcx) / halfW;
        if (Math.abs(u) > 1.32) continue;
        if (Math.abs(u) > 0.94) { layer[y * N + x] = 2; continue; }
        let d = 0.12 + Math.max(0, u + 0.35) * 0.56;
        if (u < -0.25) d = 0.03;
        if (y % 14 === 0 && u > -0.2) d += 0.18;
        layer[y * N + x] = bayer(x, y) < clamp(d, 0.02, 0.94) ? 2 : 1;
      }
    }
    // Turned wooden neck ring and top finial knob
    fillEllipse(bcx, 42, 11, 5.5, (x, y, u, v) => {
      if (u * u + v * v > 0.72) return 2;
      return bayer(x, y) < clamp(0.18 + u * 0.36 + v * 0.25, 0.04, 0.92) ? 2 : 1;
    });
    fillEllipse(bcx, 22, 7.5, 7.2, (x, y, u, v) => {
      if (u * u + v * v > 0.66) return 2;
      return bayer(x, y) < clamp(0.16 + u * 0.40 + v * 0.35, 0.02, 0.92) ? 2 : 1;
    });

    base.set(layer);
  }
  buildStaticBase();

  // Eight radiating dowel arms (sorted back -> front so overlap feels 3D)
  const arms = [
    { x1: 78,  y1: 29, len: 0, dx: -14, dy: -11, front: false, hasPasta: true,  px: 66, py: 32, plen: 52, n: 2 },
    { x1: 78,  y1: 29, len: 0, dx:  16, dy: -10, front: false, hasPasta: true,  px: 91, py: 32, plen: 52, n: 2 },
    { x1: 78,  y1: 35, len: 0, dx: -46, dy:  -3, front: false, hasPasta: true,  px: 44, py: 37, plen: 68, n: 3 },
    { x1: 78,  y1: 35, len: 0, dx:  46, dy:  -2, front: false, hasPasta: true,  px: 112, py: 37, plen: 66, n: 3 },
    { x1: 78,  y1: 42, len: 0, dx: -42, dy:  11, front: true,  hasPasta: true,  px: 49, py: 48, plen: 60, n: 3 },
    { x1: 78,  y1: 42, len: 0, dx:  42, dy:  12, front: true,  hasPasta: true,  px: 108, py: 49, plen: 60, n: 3 },
    { x1: 78,  y1: 45, len: 0, dx: -22, dy:  19, front: true,  hasPasta: true,  px: 61, py: 56, plen: 54, n: 2 },
    { x1: 78,  y1: 45, len: 0, dx:  22, dy:  19, front: true,  hasPasta: true,  px: 95, py: 56, plen: 54, n: 2 }
  ];

  function reinforceOutline() {
    outline.fill(0);
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (layer[i] !== 0) continue;
        let hit = false;
        for (let dy = -1; dy <= 1 && !hit; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (layer[(y + dy) * N + (x + dx)] !== 0) { hit = true; break; }
          }
        }
        if (hit) outline[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (outline[i]) layer[i] = 2;
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const phase = (t / PERIOD) * Math.PI * 2;
    const sway = Math.sin(phase) * 7.5;

    layer.fill(0);

    // 1. Back arms + back pasta bundles
    for (let i = 0; i < arms.length; i++) {
      const a = arms[i];
      if (a.front) continue;
      drawPastaBundle(a.px, a.py + 2, a.plen, a.n, sway * 0.72, phase + i * 0.8, true);
      drawWoodRod(78, a.y1, 78 + a.dx, a.y1 + a.dy, 2.7, false);
    }

    // 2. Central stand base + post composited over back layer
    for (let i = 0; i < N * N; i++) {
      if (base[i] !== 0) layer[i] = base[i];
    }

    // 3. Front dowel arms + swaying front golden pasta strands
    for (let i = 0; i < arms.length; i++) {
      const a = arms[i];
      if (!a.front) continue;
      drawWoodRod(78, a.y1, 78 + a.dx, a.y1 + a.dy, 2.9, true);
      drawPastaBundle(a.px, a.py + 2, a.plen, a.n, sway + Math.sin(phase * 2 + i) * 1.4, phase + i * 0.65, false);
      // Small arched pasta loop sitting neatly over the wooden rod
      fillEllipse(a.px, a.py - 1, a.n * 1.7 + 1.2, 3.0, (x, y, u, v) => {
        if (u * u + v * v > 0.72) return 2;
        return bayer(x, y) < (v > 0.2 ? 0.26 : 0.05) ? 2 : 1;
      });
    }

    // Subtle crisp breeze curl lines floating gently across right edge
    const bShift = Math.round(((t / PERIOD) * 14));
    for (let k = 0; k < 2; k++) {
      const yBase = 64 + k * 28;
      const xStart = 122 + (k * 4) - (bShift % 10);
      if (xStart > 114 && xStart < 136) {
        for (let i = 0; i < 8; i++) {
          plot(xStart + i, yBase + Math.sin(i * 0.6 + phase) * 1.4, 2);
        }
      }
    }

    reinforceOutline();

    for (let i = 0; i < N * N; i++) {
      const v = layer[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_pasta_drying_rack_mono;
},
function(){
const nasal_speculum_tool_mono = (() => {
  // 鼻腔を診察する銀の鼻鏡　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint8Array(N * N);

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function plot(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 6 && xi <= N - 7 && yi >= 6 && yi <= N - 7) layer[yi * N + xi] = v;
  }

  function rotPoint(px, py, cx, cy, ang) {
    const dx = px - cx, dy = py - cy;
    const c = Math.cos(ang), s = Math.sin(ang);
    return [cx + dx * c - dy * s, cy + dx * s + dy * c];
  }

  function distSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const t = l2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    const nx = px - (ax + dx * t), ny = py - (ay + dy * t);
    return { d2: nx * nx + ny * ny, nx, ny, t };
  }

  // Fast bounding-box segment chrome renderer (4x faster than oversampled disc stamping!)
  function drawChromeSeg(ax, ay, bx, by, rA, rB, sheenY) {
    const rMax = Math.max(rA, rB) + 2.4;
    const x0 = Math.max(12, Math.floor(Math.min(ax, bx) - rMax));
    const x1 = Math.min(N - 13, Math.ceil(Math.max(ax, bx) + rMax));
    const y0 = Math.max(10, Math.floor(Math.min(ay, by) - rMax));
    const y1 = Math.min(N - 11, Math.ceil(Math.max(ay, by) + rMax));
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    const nxU = -dy / len, nyU = dx / len;

    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      const g = Math.abs(y - sheenY);
      const sheenBoost = g < 8.0 ? (1 - g / 8.0) * 0.56 : 0;
      for (let x = x0; x <= x1; x++) {
        const res = distSegSq(x, y, ax, ay, bx, by);
        const r = rA + (rB - rA) * res.t;
        const rOut = r + 2.2;
        if (res.d2 > rOut * rOut) continue;
        const idx = row + x;
        if (res.d2 > r * r) {
          if (layer[idx] === 0) layer[idx] = 2;
          continue;
        }
        const side = (res.nx * nxU + res.ny * nyU) / Math.max(0.5, r);
        const lit = (-res.nx * 0.66 - res.ny * 0.75) / Math.max(0.5, r);
        let density = 0.34 - lit * 0.32 - sheenBoost;
        if (Math.abs(side - 0.12) < 0.24) density += 0.36;
        if (side < -0.28) density = 0.02;
        layer[idx] = bayer(x, y) < clamp(density, 0.0, 0.94) ? 2 : 1;
      }
    }
  }

  function drawBlade(cx, cy, ang, side, sheenY) {
    const rawPts = [
      [cx, cy, 5.4],
      [cx + side * 4.5, cy - 18, 4.7],
      [cx + side * 6.4, cy - 36, 4.1],
      [cx + side * 5.0, cy - 51, 3.6],
      [cx + side * 2.5, cy - 56, 3.2]
    ];
    const pts = rawPts.map(p => {
      const rp = rotPoint(p[0], p[1], cx, cy, ang);
      return [rp[0], rp[1], p[2]];
    });
    for (let i = 0; i < pts.length - 1; i++) {
      drawChromeSeg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], pts[i + 1][2], sheenY);
    }
    // Crisp engraved inner spoon hollow dashed line
    for (let i = 1; i < pts.length - 1; i++) {
      const p0 = pts[i], p1 = pts[i + 1];
      for (let k = 0; k <= 10; k += 2) {
        plot(p0[0] + (p1[0] - p0[0]) * k / 10 - side * 1.0, p0[1] + (p1[1] - p0[1]) * k / 10, 2);
      }
    }
  }

  function drawHandle(cx, cy, ang, side, sheenY) {
    const rawPts = [
      [cx, cy, 5.0],
      [cx + side * 14, cy + 11, 5.4],
      [cx + side * 31, cy + 25, 5.8],
      [cx + side * 41, cy + 43, 5.8],
      [cx + side * 40, cy + 56, 5.4],
      [cx + side * 33, cy + 62, 5.4],
      [cx + side * 26, cy + 60, 5.4]
    ];
    const pts = rawPts.map(p => {
      const rp = rotPoint(p[0], p[1], cx, cy, ang);
      return [rp[0], rp[1], p[2]];
    });
    for (let i = 0; i < pts.length - 1; i++) {
      drawChromeSeg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], pts[i + 1][2], sheenY);
    }
  }

  function drawPivotPin(cx, cy) {
    const r = 10.2;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 2.0) continue;
        const xi = (cx + dx) | 0, yi = (cy + dy) | 0;
        if (d > r) { layer[yi * N + xi] = 2; continue; }
        if (d > 7.4 && d < 9.2) { layer[yi * N + xi] = 2; continue; }
        const lit = (-dx * 0.6 - dy * 0.7) / r;
        let density = d < 4.5 ? 0.56 - lit * 0.30 : 0.24 - lit * 0.22;
        if (Math.abs(dx * 0.72 + dy * 0.69) < 1.1 && d < 4.2) density = 0.96;
        layer[yi * N + xi] = bayer(xi, yi) < clamp(density, 0.0, 1.0) ? 2 : 1;
      }
    }
  }

  function drawStar(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2);
      plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx + i, cy, 1);
      plot(cx, cy + i, 1);
    }
    plot(cx, cy, 1);
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const phase = (t / PERIOD) * Math.PI * 2;
    const open = (1 - Math.cos(phase)) * 0.5;
    const ang = open * 0.14;
    const cx = 78, cy = 73;
    const sheenY = 140 - (t / PERIOD) * 130;

    layer.fill(0);

    // Return spring strap inside handles
    const span = 26 - open * 6.5;
    const springY = 104;
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const sx = cx - span + u * span * 2;
      const sy = springY + Math.sin(u * Math.PI) * (5 + open * 3.5);
      for (let dy = -1; dy <= 1; dy++) plot(sx, sy + dy, dy === 0 ? 1 : 2);
    }

    drawHandle(cx, cy, ang, -1, sheenY);
    drawHandle(cx, cy, -ang, 1, sheenY);
    drawBlade(cx, cy, ang, -1, sheenY);
    drawBlade(cx, cy, -ang, 1, sheenY);
    drawPivotPin(cx, cy);

    if (open > 0.72) {
      plot(66, 17, 2); plot(64, 15, 2);
      plot(90, 17, 2); plot(92, 15, 2);
    }
    const p1 = pulse(t, 12, 17, 21, 28);
    if (p1 > 0.2) drawStar(75, 23, Math.round(6 * p1));
    const p2 = pulse(t, 30, 35, 39, 45);
    if (p2 > 0.2) drawStar(45, 114, Math.round(5 * p2));

    for (let i = 0; i < N * N; i++) {
      const v = layer[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nasal_speculum_tool_mono;
}
]);
