window.pixelBatch("7321-mono",[
function(){
const volcanic_hot_spring_mist_mono = (() => {
  // 赤い紅葉と青い湯けむり地獄谷　12fps・48コマ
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

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const RX0 = 13, RY0 = 13, RX1 = 142, RY1 = 142, RAD = 24;
  function frameSDF(x, y) {
    const cx = (RX0 + RX1) * 0.5, cy = (RY0 + RY1) * 0.5;
    const hw = (RX1 - RX0) * 0.5 - RAD, hh = (RY1 - RY0) * 0.5 - RAD;
    const dx = Math.max(Math.abs(x - cx) - hw, 0);
    const dy = Math.max(Math.abs(y - cy) - hh, 0);
    return Math.hypot(dx, dy) - RAD;
  }

  const inInner = new Uint8Array(N * N);
  const frameIdxList = [];
  const frameColList = [];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const idx = y * N + x;
      const d = frameSDF(x, y);
      if (d <= -3.5) inInner[idx] = 1;
      if (d <= 0 && d > -4.2) { frameIdxList.push(idx); frameColList.push(K); }
      else if (d <= -4.2 && d > -5.6) { frameIdxList.push(idx); frameColList.push(W); }
      else if (d > 0) { frameIdxList.push(idx); frameColList.push(0); }
    }
  }
  const frameIdx = new Int32Array(frameIdxList);
  const frameCol = new Uint32Array(frameColList);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const idx = y * N + x;
    if (!inInner[idx]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[idx] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(2, by0 - e); y <= Math.min(N - 3, by1 + e); y++) {
      for (let x = Math.max(2, bx0 - e); x <= Math.min(N - 3, bx1 + e); x++) {
        const i = y * N + x;
        if (!inInner[i]) continue;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  function rockShade(x, y, base) {
    const strata = Math.sin(y * 0.24 + Math.sin(x * 0.08) * 1.4);
    const diag = (((x + y * 2) % 6) + 6) % 6;
    let d = base + (strata > 0.45 ? 0.16 : strata < -0.55 ? -0.14 : 0);
    if (diag === 0 && d > 0.32) d += 0.22;
    if (hash(x >> 1, y >> 1) > 0.85) d += 0.12;
    return bayer(x, y) < clamp(d, 0.12, 0.94) ? K : W;
  }

  function foliageShade(cx, cy, rx, ry) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const diag = (((x - y) % 5) + 5) % 5;
      const d = 0.38 + v * 0.42 + u * 0.12;
      if (v < -0.36 && u < 0.25 && bayer(x, y) > 0.18) return W;
      if (v > 0.28 && diag < 2) return K;
      return bayer(x, y) < clamp(d, 0.12, 0.88) ? K : W;
    };
  }

  const backdrop = new Uint32Array(N * N);
  {
    main.fill(0);
    // Twilight sky with engraved horizontal lines
    for (let y = 14; y < 74; y++) {
      const v = (y - 14) / 60;
      for (let x = 14; x < 142; x++) {
        if (frameSDF(x, y) > -3.5) continue;
        const glow = Math.hypot((x - 74) / 40, (y - 54) / 28);
        let c = W;
        if (glow < 0.72) {
          c = bayer(x, y) < 0.08 * glow ? K : W;
        } else if (y < 36) {
          c = (y % 3 === 0 || bayer(x, y) < 0.76 - v * 0.22) ? K : W;
        } else {
          const lineHit = (y % 4 === 0) && bayer(x, y) < 0.85 - v * 0.4;
          c = (lineHit || bayer(x, y) < 0.48 - v * 0.32) ? K : W;
        }
        main[y * N + x] = c;
      }
    }
    // Tiny engraved sky stars
    for (const [sx, sy] of [[32, 26], [56, 23], [96, 24], [122, 29], [46, 36]]) {
      main[sy * N + sx] = W;
      main[sy * N + sx - 1] = W;
      main[sy * N + sx + 1] = W;
      main[(sy - 1) * N + sx] = W;
      main[(sy + 1) * N + sx] = W;
    }

    // Distant volcanic ridge
    part(() => {
      poly([[12, 68], [32, 50], [50, 56], [68, 42], [88, 46], [108, 38], [130, 48], [144, 62], [144, 96], [12, 96]],
        (x, y) => rockShade(x, y, 0.48 + (y - 42) * 0.008));
    }, K, 2);

    // Left stepped canyon cliff
    part(() => {
      poly([[12, 48], [35, 52], [47, 68], [56, 86], [52, 108], [36, 126], [12, 130]],
        (x, y) => rockShade(x, y, 0.56 + (x > 36 ? 0.14 : 0) + (y - 60) * 0.005));
      for (const y of [66, 80, 96, 110]) line(16, y, 44, y - 4, W, 1);
      line(34, 54, 46, 69, W, 2);
      line(46, 69, 54, 86, W, 2);
    }, K, 2);

    // Right stepped canyon cliff
    part(() => {
      poly([[144, 46], [116, 54], [102, 72], [96, 94], [102, 114], [118, 128], [144, 132]],
        (x, y) => rockShade(x, y, 0.62 + (y - 54) * 0.004));
      for (const y of [68, 84, 100, 114]) line(106, y, 138, y + 3, W, 1);
      line(116, 55, 103, 72, W, 2);
    }, K, 2);

    // Valley floor shelf behind pool
    part(() => {
      poly([[12, 94], [48, 92], [108, 92], [144, 96], [144, 144], [12, 144]],
        (x, y) => rockShade(x, y, 0.68 + (y - 94) * 0.004));
    }, K, 1);

    // Maple tree trunks
    part(() => {
      line(28, 70, 34, 42, K, 4);
      line(33, 52, 46, 44, K, 2);
      line(124, 68, 118, 38, K, 4);
      line(119, 48, 106, 42, K, 2);
    }, K, 0);

    // Autumn foliage clusters (woodcut scalloped canopies)
    const canopies = [
      [34, 34, 24, 14],
      [54, 41, 16, 11],
      [25, 58, 15, 10],
      [118, 35, 24, 15],
      [100, 44, 17, 11],
      [129, 57, 14, 10]
    ];
    for (const [cx, cy, rx, ry] of canopies) {
      part(() => {
        oval(cx, cy, rx, ry, foliageShade(cx, cy, rx, ry));
        oval(cx - rx * 0.35, cy - ry * 0.15, rx * 0.55, ry * 0.55, foliageShade(cx - rx * 0.25, cy - ry * 0.2, rx * 0.6, ry * 0.6));
        oval(cx + rx * 0.34, cy - ry * 0.05, rx * 0.5, ry * 0.5, foliageShade(cx + rx * 0.2, cy, rx * 0.55, ry * 0.55));
        for (let i = -2; i <= 2; i++) {
          line(cx + i * rx * 0.28, cy + ry * 0.22, cx + i * rx * 0.24 - 3, cy + ry * 0.72, K, 1);
        }
      }, K, 2);
    }

    backdrop.set(main);
  }

  // Pre-bake foreground warm boulders framing pool
  const boulderIdxList = [];
  const boulderColList = [];
  {
    main.fill(0);
    part(() => {
      oval(34, 126, 20, 14, (x, y) => rockShade(x, y, (y - 114) * 0.025 + (x - 16) * 0.008 + 0.25));
      oval(28, 120, 9, 5, W);
    }, K, 2);
    part(() => {
      oval(122, 127, 22, 15, (x, y) => rockShade(x, y, (y - 114) * 0.024 + (142 - x) * 0.006 + 0.28));
      oval(126, 121, 9, 4, W);
    }, K, 2);
    for (let i = 0; i < N * N; i++) {
      if (main[i]) { boulderIdxList.push(i); boulderColList.push(main[i]); }
    }
  }
  const boulderIdx = new Int32Array(boulderIdxList);
  const boulderCol = new Uint32Array(boulderColList);

  const art = (t) => {
    main.set(backdrop);

    // Blue hot spring pool with animated woodcut water ripples
    part(() => {
      poly([[28, 140], [46, 108], [76, 98], [108, 108], [128, 140]], (x, y) => {
        const v = (y - 98) / 42;
        const rip = Math.sin(y * 0.52 + wave(t, 48, x * 0.09) * 1.4);
        const edgeFoam = Math.abs(x - 78) > 36 - (y - 108) * 0.35;
        if (edgeFoam && bayer(x, y) > 0.35) return W;
        if (rip > 0.62) return W;
        if (rip < -0.52) return K;
        return bayer(x, y) < 0.26 + v * 0.26 ? K : W;
      });
      // Crisp ripple highlight streaks
      for (let i = 0; i < 4; i++) {
        const ry = 109 + i * 7;
        const shift = wave(t, 48, i * 1.6) * 6;
        const hw = 14 + i * 6;
        line(78 - hw + shift, ry, 78 + hw + shift, ry, W, 2);
        line(78 - hw * 0.7 - shift * 0.5, ry + 2, 78 + hw * 0.7 - shift * 0.5, ry + 2, K, 1);
      }
    }, K, 2);

    // Foreground warm boulders framing pool (pre-baked)
    for (let i = 0; i < boulderIdx.length; i++) main[boulderIdx[i]] = boulderCol[i];

    // Rising billowing white steam plumes (MERGED into ONE unified cloud outline!)
    const puffs = [
      [74, 102, 12, 0.0],
      [63, 91, 14, 1.0],
      [84, 88, 13, 2.2],
      [74, 74, 16, 3.1],
      [94, 68, 13, 4.0],
      [58, 66, 12, 5.0],
      [82, 54, 17, 1.7],
      [69, 40, 14, 2.8],
      [96, 46, 13, 3.6],
      [85, 29, 13, 4.7]
    ];
    const dynPuffs = puffs.map(([px0, py0, r0, ph], i) => {
      const lift = ((t / 48 + i * 0.17) % 1);
      return [
        px0 + wave(t, 48, ph) * 3.2,
        py0 + Math.sin(lift * Math.PI * 2) * 3.2,
        r0 + (i % 3 === 0 ? Math.sin(lift * Math.PI * 2) * 0.9 : 0)
      ];
    });
    part(() => {
      // Base lower-belly subtle halftone shadow for whole cloud volume
      for (const [cx, cy, r] of dynPuffs) {
        oval(cx, cy, r, r * 0.86, (x, y) => {
          const u = (x - cx) / r, v = (y - cy) / (r * 0.86);
          if (v > 0.25 && u > -0.45) return bayer(x, y) < (v - 0.15) * 0.42 ? K : W;
          return W;
        });
      }
      // Second pass: snowy white billowing inner puffs cleanly fusing the silhouette!
      for (const [cx, cy, r] of dynPuffs) {
        oval(cx - r * 0.12, cy - r * 0.16, r * 0.82, r * 0.72, W);
      }
      // Delicate internal woodcut curl ticks suggesting overlapping billow folds
      for (let i = 1; i < dynPuffs.length; i++) {
        const [cx, cy, r] = dynPuffs[i];
        for (let a = 0.35; a <= 1.95; a += 0.12) {
          if (i % 2 === 0 && a > 1.3) continue;
          const x = cx + Math.cos(a) * (r * 0.78);
          const y = cy + Math.sin(a) * (r * 0.64);
          if (bayer(Math.round(x), Math.round(y)) < 0.72) px(x, y, K);
        }
      }
    }, K, 2);

    // Small outlined mist beads floating upward
    for (let i = 0; i < 6; i++) {
      const p = (t / 48 + i / 6) % 1;
      const bx = 54 + ((i * 23) % 52) + Math.sin(p * Math.PI * 2 + i) * 5;
      const by = 96 - p * 68;
      if (by > 20 && by < 104) {
        const br = p < 0.7 ? 3 : 2;
        part(() => oval(bx, by, br, br, W), K, 1);
      }
    }

    // Crisp outer rounded-square vignette frame border (pre-computed)
    for (let i = 0; i < frameIdx.length; i++) main[frameIdx[i]] = frameCol[i];
  };

  return function(frame = 0) {
    art(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return volcanic_hot_spring_mist_mono;
},
function(){
const brass_towel_ring_holder_mono = (() => {
  // 壁掛けの丸い真鍮タオルリング　12fps・48コマ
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
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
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
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(2, by0 - e); y <= Math.min(N - 3, by1 + e); y++) {
      for (let x = Math.max(2, bx0 - e); x <= Math.min(N - 3, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const staticLayer = new Uint32Array(N * N);
  {
    main.fill(0);
    // Brass circular ring (back torus)
    part(() => {
      const cx = 78, cy = 62, rOut = 43, rIn = 30;
      for (let y = Math.floor(cy - rOut); y <= Math.ceil(cy + rOut); y++) {
        for (let x = Math.floor(cx - rOut); x <= Math.ceil(cx + rOut); x++) {
          const dx = x - cx, dy = y - cy;
          const r = Math.hypot(dx, dy);
          if (r >= rIn && r <= rOut) {
            const u = (r - rIn) / (rOut - rIn); // 0 inner, 1 outer
            const ang = Math.atan2(dy, dx);
            const lit = Math.cos(ang + 2.25);
            const tubeLit = Math.sin(u * Math.PI);
            let d = 0.56 - lit * 0.34 - (tubeLit - 0.5) * 0.42;
            // Crisp dark rim core band for engraved brass gleam
            if (u > 0.25 && u < 0.55 && lit < 0.15) d += 0.22;
            if (u > 0.65 && u < 0.85 && lit > -0.2) d -= 0.35;
            if (r < rIn + 1.8 || r > rOut - 1.8) d = 0.95;
            // Engraved hatching tick sheen near lower right
            if (dx > 10 && dy > -10 && (((x + y) % 5) === 0)) d += 0.16;
            px(x, y, bayer(x, y) < clamp(d, 0.04, 0.96) ? K : W);
          }
        }
      }
      // Clean white specular crescent arc on upper-left rim
      for (let a = -2.75; a <= -1.35; a += 0.025) {
        const rr = 38.5;
        px(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, W);
        px(cx + Math.cos(a) * (rr + 1.2), cy + Math.sin(a) * (rr + 1.2), W);
      }
    }, K, 2);

    // Bracket collar connecting knob to ring
    part(() => {
      rect(71, 34, 14, 13, (x, y) => {
        const u = (x - 71) / 13;
        return bayer(x, y) < (0.28 + Math.abs(u - 0.35) * 0.85) ? K : W;
      });
      line(71, 41, 84, 41, K, 1);
    }, K, 2);

    // Spherical brass wall mount knob at top
    part(() => {
      const cx = 78, cy = 27, rx = 16, ry = 14;
      oval(cx, cy, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = clamp(-0.5 * u - 0.55 * v + 0.66 * z, 0, 1);
        if (Math.hypot(u + 0.38, v + 0.36) < 0.32) return W;
        const band = 0.72 - l * 0.78;
        if (v > 0.52 && z > 0.3 && bayer(x, y) > 0.45) return W; // brass bounce rim
        return bayer(x, y) < clamp(band, 0.05, 0.96) ? K : W;
      });
    }, K, 2);

    staticLayer.set(main);
  }

  const art = (t) => {
    main.set(staticLayer);

    const swayMax = wave(t, 48, 0) * 6.5;

    // Draped soft white waffle-weave hand towel
    part(() => {
      const yTop = 62, yBot = 136;
      for (let y = yTop; y <= yBot; y++) {
        const v = (y - yTop) / (yBot - yTop);
        const sway = swayMax * v * v;
        const halfW = 29 + v * 12 + Math.sin(v * Math.PI) * 3;
        const xL = Math.round(78 - halfW + sway);
        const xR = Math.round(78 + halfW + sway);
        const waveBot = y > yBot - 4 ? Math.round(Math.sin((xL + xR) * 0.1) * 0.5) : 0;

        for (let x = xL; x <= xR; x++) {
          const u = (x - xL) / Math.max(1, xR - xL);
          const fold = Math.sin(u * Math.PI * 3.0 + sway * 0.06);
          const shade = Math.max(0, -fold) * 0.22 + (u > 0.8 ? (u - 0.8) * 1.1 : 0);

          // Decorative embroidered hem band near bottom
          let c = W;
          if (y >= 122 && y <= 130) {
            const dy = y - 122;
            if (dy === 0 || dy === 8) c = K;
            else if (dy === 2 || dy === 6) c = ((x - xL) % 4 < 2) ? K : W;
            else if (dy === 4) c = (Math.abs(((x - xL) % 8) - 4) <= 1) ? K : W;
            else c = bayer(x, y) < 0.12 ? K : W;
          } else if (y > 130) {
            // Soft bottom fringe ribbing
            c = ((x - Math.round(sway)) % 3 === 0 && y >= 133) ? K : (bayer(x, y) < 0.14 + shade ? K : W);
          } else if (v < 0.14) {
            // Rolled upper drape fold over the brass ring
            const dTop = 0.08 + (1 - v / 0.14) * 0.24 + shade * 0.7;
            c = bayer(x, y) < dTop ? K : W;
            if (y === yTop + 1 || y === yTop + 2) c = W;
          } else {
            // Subtle crisp waffle-weave texture (airy paper white, never noisy!)
            const tx = (x - Math.round(sway)) % 6;
            const ty = (y - yTop) % 6;
            const waffle = (tx === 0 && ty % 2 === 0) || (ty === 0 && tx % 2 === 0);
            const pocket = tx === 3 && ty === 3;
            if (waffle) c = bayer(x, y) < 0.42 + shade * 0.8 ? K : W;
            else if (pocket && shade > 0.08) c = bayer(x, y) < 0.28 + shade ? K : W;
            else c = bayer(x, y) < shade ? K : W;
          }

          // Vertical drape fold contour strokes
          if (y > 72 && y < 121 && Math.abs(fold + 0.82) < 0.16 && (y % 2 === 0)) c = K;
          // Crisp dark side hem edges inside outline
          if (x === xL + 2 || x === xR - 2) c = (y % 3 === 0) ? K : c;
          px(x, y + waveBot, c);
        }
      }
      // Curved fold highlight shadow tucked right under top wrap
      for (let i = -24; i <= 24; i++) {
        px(78 + i, 74 + Math.round(Math.cos(i / 24 * 1.4) * 4), (i % 2 === 0) ? K : W);
      }
    }, K, 2);

    // Subtle sparkle on brass mounting knob
    star(65, 19, Math.round(7 * pulse(t, 6, 12, 16, 24)));
    star(114, 52, Math.round(5 * pulse(t, 26, 31, 35, 42)));
  };

  return function(frame = 0) {
    art(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_towel_ring_holder_mono;
},
function(){
const painted_wooden_birdhouse_mono = (() => {
  // 花模様の小さな壁掛け巣箱飾り　12fps・48コマ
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
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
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
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(2, by0 - e); y <= Math.min(N - 3, by1 + e); y++) {
      for (let x = Math.max(2, bx0 - e); x <= Math.min(N - 3, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  function miniFlower(cx, cy, r) {
    for (let a = 0; a < 5; a++) {
      const ang = a * Math.PI * 2 / 5 - 0.5;
      oval(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, r * 0.65, r * 0.65, K);
    }
    for (let a = 0; a < 5; a++) {
      const ang = a * Math.PI * 2 / 5 - 0.5;
      oval(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, r * 0.42, r * 0.42, W);
    }
    oval(cx, cy, r * 0.48, r * 0.48, K);
  }

  const staticLayer = new Uint32Array(N * N);
  {
    main.fill(0);
    // Scalloped hanging bottom wooden base ledge
    part(() => {
      for (const sx of [42, 56, 70, 84, 98, 112]) oval(sx, 129, 7, 6, (x, y) => bayer(x, y) < 0.52 ? K : W);
      poly([[34, 120], [116, 117], [123, 124], [38, 128]], (x, y) => bayer(x, y) < (y < 123 ? 0.24 : 0.62) ? K : W);
      line(38, 122, 116, 119, W, 1);
    }, K, 2);

    // Front light painted wooden wall (3/4 view facing left-front)
    part(() => {
      poly([[38, 68], [67, 41], [95, 68], [95, 122], [38, 124]], (x, y) => {
        const shade = (y < 76 ? 0.28 : 0.08) + ((x === 52 || x === 66 || x === 80) ? 0.4 : 0);
        return bayer(x, y) < shade ? K : W;
      });
      // Vertical wood plank engraving lines
      for (const lx of [52, 66, 80]) line(lx, 56 + Math.abs(lx - 67), lx, 122, K, 1);
      // Tiny painted flowers & vines on front wall
      line(47, 119, 46, 98, K, 1);
      line(86, 118, 86, 99, K, 1);
      oval(44, 108, 4, 2, K);
      oval(89, 108, 4, 2, K);
      miniFlower(46, 96, 3.6);
      miniFlower(86, 97, 3.2);
      miniFlower(55, 113, 2.6);
      miniFlower(79, 113, 2.6);
    }, K, 2);

    // Right shaded side wall
    part(() => {
      poly([[95, 66], [122, 60], [122, 117], [95, 122]], (x, y) => {
        const hatch = (((x + y) % 4) === 0);
        return (hatch || bayer(x, y) < 0.48 + (y - 62) * 0.002) ? K : W;
      });
      // Side vine & blossom
      line(109, 114, 108, 93, W, 1);
      miniFlower(108, 93, 3.0);
    }, K, 2);

    // Circular entry hole with crisp beveled wooden rim
    part(() => {
      oval(66, 78, 17, 17, (x, y) => {
        const d = Math.hypot(x - 66, y - 78);
        if (d > 13.5) return W;
        return K;
      });
      // Deep hole inner lip shading
      for (let a = -2.8; a <= 0.1; a += 0.08) {
        px(66 + Math.cos(a) * 12, 78 + Math.sin(a) * 12, W);
      }
      oval(66, 79, 11.5, 11.5, K);
    }, K, 2);

    // Steep pitched roof overhanging eaves
    // Brass finial knob on peak
    part(() => {
      oval(67, 21, 5.5, 5.5, (x, y) => {
        if (Math.hypot(x - 65, y - 19) < 2) return W;
        return bayer(x, y) < 0.56 ? K : W;
      });
      oval(64, 17, 2.5, 2.5, W);
    }, K, 2);

    // Right shingled roof slope (darker woodcut texture)
    part(() => {
      poly([[67, 24], [107, 22], [134, 62], [126, 68], [97, 68]], (x, y) => {
        const row = Math.floor((y - 22) / 8);
        const col = Math.floor((x + (row & 1) * 5) / 10);
        const edgeRow = (y - 22) % 8 === 0;
        const edgeCol = (x + (row & 1) * 5) % 10 === 0;
        if (edgeRow || (edgeCol && y > 26)) return K;
        return bayer(x, y) < 0.54 + (col % 2) * 0.12 ? K : W;
      });
      // Highlight edge ridge
      line(69, 25, 106, 23, W, 2);
    }, K, 2);

    // Left front roof gable overhang trim (crisp light board framing front)
    part(() => {
      poly([[67, 24], [24, 65], [32, 72], [67, 39], [99, 71], [105, 65]], (x, y) => {
        const d = y < 44 ? 0.14 : 0.24;
        return bayer(x, y) < d ? K : W;
      });
      line(67, 27, 27, 65, W, 2);
      line(67, 27, 102, 65, K, 2);
    }, K, 2);

    staticLayer.set(main);
  }

  const art = (t) => {
    main.set(staticLayer);

    // Wooden perch peg + gently swaying hanging acorn/beaded charm
    const swing = wave(t, 48, 0) * 5.0;
    part(() => {
      oval(66, 98, 5, 4, (x, y) => y < 98 ? W : K);
      line(66, 100, 66 + swing, 114, K, 2);
      oval(66 + swing, 116, 4, 5, (x, y) => {
        const u = x - (66 + swing), v = y - 116;
        if (v < -1.5 && u < 0.5) return W;
        return bayer(x, y) < 0.44 ? K : W;
      });
    }, K, 1);

    // Little sparkles dancing around circular entry hole
    star(42, 66, Math.round(7 * pulse(t, 2, 8, 13, 21)));
    star(89, 64, Math.round(8 * pulse(t, 14, 20, 25, 33)));
    star(79, 91, Math.round(6 * pulse(t, 28, 33, 37, 45)));
    star(124, 42, Math.round(6 * pulse(t, 0, 5, 9, 17)));
  };

  return function(frame = 0) {
    art(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return painted_wooden_birdhouse_mono;
},
function(){
const desert_solar_glider_mono = (() => {
  // 青い太陽翼が広がる無人滑空機　12fps・48コマ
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
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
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
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(2, by0 - e); y <= Math.min(N - 3, by1 + e); y++) {
      for (let x = Math.max(2, bx0 - e); x <= Math.min(N - 3, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  function solarFill(sweepX, cx0, cy0, dirX, dirY) {
    // Clean crisp cell grid strictly aligned along each wing's span/chord axes!
    const norm = Math.hypot(dirX, dirY);
    const ux = dirX / norm, uy = dirY / norm;
    const vx = -uy, vy = ux;
    return (x, y) => {
      const dx = x - cx0, dy = y - cy0;
      const u = dx * ux + dy * uy;
      const v = dx * vx + dy * vy;
      const gu = ((Math.floor(u) % 11) + 11) % 11;
      const gv = ((Math.floor(v) % 7) + 7) % 7;
      if (gu === 0 || gv === 0) return W;
      // Gliding sunlit specular glint across solar cells
      const glint = Math.abs(x - sweepX + (y - 78) * 0.45);
      if (glint < 6) return W;
      if (glint < 11) return bayer(x, y) < 0.25 ? K : W;
      // Crisp deep dark solar silicon tile fill
      return bayer(x, y) < 0.80 ? K : W;
    };
  }

  const art = (t) => {
    main.fill(0);
    const flex = wave(t, 48, 0) * 4.5;
    const bob = wave(t, 48, 0.7) * 2.5;
    const sweep = 10 + (t / 48) * 145;

    // Far tail stabilizer & upper right solar wing (banking away)
    part(() => {
      const tipY = 46 + bob - flex;
      poly([
        [72, 74 + bob],
        [136, tipY],
        [142, tipY + 15],
        [84, 88 + bob]
      ], solarFill(sweep, 72, 74 + bob, 64, tipY - (74 + bob)));
      // Crisp bright white leading edge of right wing
      line(73, 75 + bob, 136, tipY + 1, W, 2);
      // Small winglet tip
      poly([[136, tipY], [142, tipY - 6], [142, tipY + 13]], W);
    }, K, 2);

    // Tall slender T-tail fin & horizontal stabilizer
    part(() => {
      // Vertical fin
      poly([
        [104, 86 + bob],
        [114, 69 + bob],
        [124, 71 + bob],
        [118, 92 + bob]
      ], (x, y) => bayer(x, y) < (x > 115 ? 0.36 : 0.08) ? K : W);
      // T-tail horizontal winglet
      poly([
        [105, 67 + bob],
        [135, 78 + bob],
        [129, 85 + bob],
        [102, 73 + bob]
      ], (x, y) => bayer(x, y) < 0.24 ? K : W);
      line(107, 68 + bob, 133, 78 + bob, W, 1);
    }, K, 2);

    // Slender aerodynamic white fuselage (nose left-up -> tail right-down)
    part(() => {
      poly([
        [15, 62 + bob],
        [27, 56 + bob],
        [52, 62 + bob],
        [84, 76 + bob],
        [116, 91 + bob],
        [113, 98 + bob],
        [76, 87 + bob],
        [44, 76 + bob],
        [22, 68 + bob]
      ], (x, y) => {
        const lineY = 58 + (x - 18) * 0.34 + bob;
        const rel = y - lineY;
        if (rel < 4) return W;
        if (rel < 7) return bayer(x, y) < 0.12 ? K : W;
        return bayer(x, y) < 0.42 + (rel - 7) * 0.04 ? K : W;
      });
      // Cockpit sensor glass stripe near nose
      poly([[23, 60 + bob], [37, 63 + bob], [34, 67 + bob], [20, 64 + bob]], K);
      line(24, 61 + bob, 33, 64 + bob, W, 1);
      // Clean nose glint highlight
      line(17, 62 + bob, 26, 58 + bob, W, 1);
    }, K, 2);

    // Front main solar wing sweeping diagonally down-left
    part(() => {
      const tipY = 104 + bob + flex;
      poly([
        [66, 80 + bob],
        [20, tipY],
        [33, tipY + 17],
        [85, 89 + bob]
      ], solarFill(sweep + 18, 66, 80 + bob, -46, tipY - (80 + bob)));
      // Bright crisp leading edge rib
      line(66, 81 + bob, 21, tipY + 1, W, 2);
      // Little upturned wingtip fin
      poly([[20, tipY], [15, tipY - 5], [22, tipY + 9], [33, tipY + 16]], W);
      line(16, tipY - 4, 21, tipY + 7, K, 1);
    }, K, 2);

    // Delicate wind slipstream lines below/behind glider
    const drift = (t / 48) * 28;
    for (let i = 0; i < 2; i++) {
      const sx = 64 + i * 24 + (drift % 14);
      const sy = 114 + i * 6 + bob;
      line(sx, sy, sx + 18, sy - 6, K, 1);
    }

    // Crisp sun sparkles glinting off solar wings
    star(120, 44 + bob - flex * 0.6, Math.round(8 * pulse(t, 4, 9, 13, 21)));
    star(46, 102 + bob + flex * 0.5, Math.round(7 * pulse(t, 24, 29, 33, 41)));
    star(96, 62 + bob, Math.round(5 * pulse(t, 14, 19, 23, 29)));
  };

  return function(frame = 0) {
    art(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_solar_glider_mono;
},
function(){
const banded_collar_linen_mono = (() => {
  // 立ち襟の生成りリネンシャツ　12fps・48コマ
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

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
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
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(2, by0 - e); y <= Math.min(N - 3, by1 + e); y++) {
      for (let x = Math.max(2, bx0 - e); x <= Math.min(N - 3, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  function linenShade(x, y, extra = 0) {
    // Crisp airy natural linen texture (delicate vertical slub threads + soft drape shading)
    const slub = (x % 8 === 0 && hash(x, y >> 2) > 0.72) || (y % 11 === 0 && hash(x >> 2, y) > 0.78);
    const fold = Math.max(0, Math.sin((x - 42) * 0.14)) * 0.06;
    const rightShade = x > 98 ? (x - 98) * 0.004 : 0;
    const bottomShade = y > 122 ? (y - 122) * 0.011 : 0;
    let d = extra * 0.68 + fold + rightShade + bottomShade;
    if (slub && y > 34) d += 0.14;
    return bayer(x, y) < Math.min(0.80, d) ? K : W;
  }

  const art = (t) => {
    main.fill(0);
    const breeze = wave(t, 48, 0) * 4.5;
    const cuffSwing = wave(t, 48, 0.9) * 3.5;

    // Back dark collar neck interior
    part(() => {
      oval(78, 28, 21, 10, (x, y) => {
        const hatch = (((x - y) % 3) === 0);
        return (hatch || bayer(x, y) < 0.78) ? K : W;
      });
    }, K, 2);

    // Sleeves left and right (breezy relaxed 3/4 drop sleeves)
    part(() => {
      poly([
        [46, 36],
        [30, 50],
        [24 + cuffSwing * 0.7, 94],
        [31 + cuffSwing, 102],
        [45 + cuffSwing * 0.6, 98],
        [48, 66]
      ], (x, y) => {
        const u = (x - 24) / 24;
        const innerShade = u > 0.62 ? 0.28 : 0.06;
        return linenShade(x, y, innerShade + (y > 92 ? 0.22 : 0));
      });
      line(26 + cuffSwing, 92, 43 + cuffSwing * 0.6, 95, K, 1);
      line(31, 56, 31 + cuffSwing * 0.4, 86, K, 1);
    }, K, 2);

    part(() => {
      poly([
        [110, 36],
        [126, 50],
        [132 + cuffSwing * 0.7, 94],
        [125 + cuffSwing, 102],
        [111 + cuffSwing * 0.6, 98],
        [108, 66]
      ], (x, y) => {
        const u = (x - 108) / 24;
        const innerShade = u < 0.36 ? 0.32 : 0.14;
        return linenShade(x, y, innerShade + (y > 92 ? 0.24 : 0));
      });
      line(113 + cuffSwing * 0.6, 95, 130 + cuffSwing, 92, K, 1);
      line(125, 56, 125 + cuffSwing * 0.4, 86, K, 1);
    }, K, 2);

    // Main shirt torso body with gently swaying curved shirttail hem
    part(() => {
      const hemL = 128 + breeze * 0.4;
      const hemM = 136 + breeze * 0.2;
      const hemR = 127 - breeze * 0.3;
      const bodyPts = [
        [58, 28], [46, 36], [42, 68],
        [38 + breeze * 0.6, hemL],
        [56 + breeze * 0.5, hemM - 1],
        [78 + breeze * 0.35, hemM],
        [100 + breeze * 0.25, hemM - 2],
        [118 + breeze * 0.2, hemR],
        [114, 68], [110, 36], [98, 28]
      ];
      poly(bodyPts, (x, y) => {
        const sideShadow = (Math.abs(x - 44) < 6 && y > 62) ? 0.24 : 0;
        return linenShade(x, y, 0.04 + sideShadow);
      });
      // Soft shoulder yoke seam lines
      line(46, 38, 63, 46, K, 1);
      line(110, 38, 93, 46, K, 1);
      // Graceful vertical drape fold lines swaying softly
      line(56, 86, 54 + breeze * 0.55, hemM - 5, K, 1);
      line(101, 88, 103 + breeze * 0.25, hemM - 6, K, 1);
      line(65, 106, 63 + breeze * 0.45, hemM - 4, K, 1);
      // Curved bottom hem stitching
      line(40 + breeze * 0.6, hemL - 4, 78 + breeze * 0.35, hemM - 4, K, 1);
      line(78 + breeze * 0.35, hemM - 4, 116 + breeze * 0.2, hemR - 4, K, 1);
    }, K, 2);

    // Center front button placket + shell buttons
    part(() => {
      poly([
        [73, 35], [83, 35],
        [83 + breeze * 0.32, 134],
        [73 + breeze * 0.32, 134]
      ], (x, y) => bayer(x, y) < 0.08 ? K : W);
      line(73, 35, 73 + breeze * 0.32, 134, K, 1);
      line(83, 35, 83 + breeze * 0.32, 134, K, 1);
      for (let i = 0; i < 5; i++) {
        const by = 46 + i * 17;
        const bx = 78 + breeze * 0.32 * (by - 35) / 100;
        oval(bx, by, 3, 3, K);
        oval(bx - 0.5, by - 0.5, 1.5, 1.5, W);
        px(bx + 0.5, by + 0.5, K);
      }
    }, K, 0);

    // Left chest patch pocket
    part(() => {
      poly([[88, 60], [106, 60], [106, 82], [97, 86], [88, 82]], (x, y) => {
        if (y < 64) return bayer(x, y) < 0.22 ? K : W;
        return linenShade(x, y, 0.06);
      });
      line(89, 64, 105, 64, K, 1);
      line(88, 84, 97, 88, K, 1);
    }, K, 1);

    // Crisp standing Mandarin banded collar
    part(() => {
      poly([
        [59, 19], [66, 22], [78, 25], [90, 22], [97, 19],
        [98, 32], [89, 36], [78, 38], [67, 36], [58, 32]
      ], (x, y) => {
        const v = (y - 19) / 19;
        return bayer(x, y) < (v > 0.72 ? 0.32 : 0.08 + (x > 84 ? 0.14 : 0)) ? K : W;
      });
      line(60, 22, 78, 27, W, 1);
      line(78, 27, 96, 22, W, 1);
      oval(78, 33, 2.8, 2.8, K);
      oval(77.5, 32.5, 1.3, 1.3, W);
    }, K, 2);

    // Subtle crisp breeze curl lines beside the shirt
    const p = (t / 48) * Math.PI * 2;
    const wx = Math.round(Math.sin(p) * 3);
    line(14 + wx, 74, 21 + wx, 72, K, 1);
    line(16 + wx, 80, 20 + wx, 79, K, 1);
    line(135 - wx, 60, 141 - wx, 58, K, 1);
  };

  return function(frame = 0) {
    art(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return banded_collar_linen_mono;
},
function(){
const ear_thermometer_cover_mono = (() => {
  // 体温計の保護カバー小箱　12fps・36コマ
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
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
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
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(2, by0 - e); y <= Math.min(N - 3, by1 + e); y++) {
      for (let x = Math.max(2, bx0 - e); x <= Math.min(N - 3, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function drawConeTip(cx, yBase, yTip, halfBase, glintY) {
    part(() => {
      for (let y = Math.round(yTip); y <= Math.round(yBase); y++) {
        const v = (y - yTip) / Math.max(1, yBase - yTip);
        const hw = Math.max(2, 2.6 + v * (halfBase - 2.6));
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          // Translucent conical cover: crisp white vertical specular strip + cool Bayer sheen
          let c = W;
          if (u > -0.62 && u < -0.18) c = W;
          else if (u >= 0.45) c = bayer(x, y) < 0.56 ? K : W;
          else if (u >= 0.12) c = bayer(x, y) < 0.28 ? K : W;
          else if (u <= -0.78) c = bayer(x, y) < 0.34 ? K : W;
          else c = bayer(x, y) < 0.08 ? K : W;
          // Moving diagonal gloss band
          if (glintY > 0 && Math.abs((y - glintY) + (x - cx) * 0.6) < 3.0) c = W;
          // Rim collar band near base
          if (y > yBase - 4) c = (y === yBase - 3) ? K : (bayer(x, y) < 0.38 ? K : W);
          px(x, y, c);
        }
      }
      // Rounded dome cap at very tip
      oval(cx, yTip + 1, 3.2, 2.5, W);
    }, K, 2);
  }

  const art = (t) => {
    main.fill(0);
    const lift = pulse(t, 4, 13, 22, 32) * 11;
    const glintPos = 18 + (t / 36) * 44;

    // Back dark box cavity interior
    part(() => {
      poly([[34, 58], [62, 42], [118, 42], [94, 58]], (x, y) => {
        const hatch = (((x + y) % 3) === 0);
        return (hatch || bayer(x, y) < 0.78) ? K : W;
      });
    }, K, 2);

    // Three conical translucent ear thermometer probe covers rising from open top
    drawConeTip(52, 60, 29, 9.5, 0);
    drawConeTip(96, 60, 29, 9.5, 0);
    drawConeTip(74, 62 - lift * 0.6, 26 - lift, 11.2, lift > 2 ? glintPos - lift : 0);

    // Front carton face (upper clean white + lower bold dark medical blue band)
    part(() => {
      poly([[34, 60], [100, 60], [100, 132], [34, 132]], (x, y) => {
        if (y < 92) {
          // Upper clean crisp white band
          return bayer(x, y) < (x > 94 ? 0.16 : 0.04) ? K : W;
        }
        if (y >= 92 && y <= 98) {
          // Clean crisp light accent stripe echoing two-tone medical packaging
          return bayer(x, y) < 0.24 ? K : W;
        }
        // Subtle lighter inner band reflection stripe
        if (y >= 103 && y <= 107) {
          return bayer(x, y) < 0.36 ? K : W;
        }
        // Lower solid medical blue band represented by rich engraved halftone
        const hatch = (((x - y) % 5) === 0);
        const shade = 0.56 + (y - 98) * 0.005;
        return (hatch || bayer(x, y) < shade) ? K : W;
      });
      // Soft crisp horizontal border separating bands
      line(34, 92, 100, 92, K, 2);
      line(34, 98, 100, 98, K, 1);

      // White bottom trim dots/dashes mimicking printed spec text
      line(43, 123, 62, 123, W, 2);
      line(67, 123, 73, 123, W, 2);
      line(79, 123, 91, 123, W, 2);

      // Printed crisp info lines on right side of upper white panel
      line(72, 74, 92, 74, K, 2);
      line(72, 81, 88, 81, K, 2);
      line(72, 87, 84, 87, K, 1);
    }, K, 2);

    // Crisp circular medical cross emblem on front left
    part(() => {
      oval(55, 79, 13, 13, (x, y) => {
        const d = Math.hypot(x - 55, y - 79);
        if (d > 10.5) return K;
        return bayer(x, y) < 0.54 ? K : W;
      });
      // Pure white crisp plus cross
      rect(52, 71, 7, 17, W);
      rect(47, 76, 17, 7, W);
    }, K, 1);

    // Right shaded 3D cardboard side wall
    part(() => {
      poly([[100, 60], [122, 46], [122, 118], [100, 132]], (x, y) => {
        const lineY = 92 - (x - 100) * 0.63;
        if (y < lineY) {
          return bayer(x, y) < 0.34 ? K : W;
        }
        const hatch = (((x + y) % 3) === 0);
        return (hatch || bayer(x, y) < 0.78) ? K : W;
      });
      // Vertical inner box crease edge highlight
      line(101, 61, 101, 130, W, 1);
    }, K, 2);

    // Folded open front scalloped flap notch dipping at top edge
    part(() => {
      poly([[34, 60], [60, 60], [66, 66], [82, 66], [88, 60], [100, 60], [100, 56], [34, 56]], W);
      poly([[34, 58], [46, 51], [62, 56], [84, 56], [94, 51], [100, 58], [100, 60], [34, 60]], W);
      // Small semicircular thumb notch in middle of lip
      oval(74, 61, 9, 4, (x, y) => bayer(x, y) < 0.65 ? K : W);
    }, K, 2);

    // Crisp left vertical side lid fold accent
    line(36, 54, 48, 46, K, 2);

    // Gleaming star sparkle traveling above rising center cover
    star(86, 20 - lift * 0.6, Math.round(7 * pulse(t, 8, 13, 18, 26)));
    star(60, 28 - lift * 0.3, Math.round(5 * pulse(t, 20, 25, 29, 34)));
  };

  return function(frame = 0) {
    art(((frame % 36) + 36) % 36);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ear_thermometer_cover_mono;
},
function(){
const kids_house_frame_bed_mono = (() => {
  // 屋根枠が可愛い家型子どもベッド　12fps・44コマ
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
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
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(2, by0 - e); y <= Math.min(N - 3, by1 + e); y++) {
      for (let x = Math.max(2, bx0 - e); x <= Math.min(N - 3, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function woodFill(dark = false) {
    return (x, y) => {
      const grain = (x % 8 === 0) && ((y % 13) < 9);
      if (dark) return grain ? K : (bayer(x, y) < 0.44 ? K : W);
      return grain ? (bayer(x, y) < 0.42 ? K : W) : (bayer(x, y) < 0.05 ? K : W);
    };
  }
  function miniStar(cx, cy, r, filled) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const ang = i * Math.PI / 5 - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.44;
      pts.push([cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad]);
    }
    part(() => {
      poly(pts, filled ? (x, y) => bayer(x, y) < 0.42 ? K : W : W);
    }, K, 1);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const staticLayer = new Uint32Array(N * N);
  {
    main.fill(0);

    // Back-left vertical post + back-right vertical post (recessed wood)
    part(() => {
      poly([[34, 62], [43, 62], [43, 126], [34, 126]], woodFill(true));
      poly([[112, 60], [122, 60], [122, 124], [112, 124]], woodFill(true));
      // Back upper horizontal rail
      poly([[42, 64], [113, 62], [113, 70], [42, 72]], woodFill(true));
    }, K, 2);

    // Cozy bed base shadow underside + slats
    part(() => {
      poly([[28, 122], [126, 122], [126, 130], [28, 130]], (x, y) => {
        const hatch = (((x + y) % 3) === 0);
        return (hatch || bayer(x, y) < 0.72) ? K : W;
      });
    }, K, 2);

    // Soft puffy white mattress base
    part(() => {
      poly([[31, 102], [125, 102], [125, 121], [31, 121]], (x, y) => {
        const v = (y - 102) / 19;
        return bayer(x, y) < (v > 0.72 ? 0.34 : 0.08) ? K : W;
      });
      line(33, 104, 123, 104, W, 1);
    }, K, 2);

    // Puffy white pillow on left side
    part(() => {
      poly([[35, 92], [58, 91], [63, 104], [33, 105]], (x, y) => {
        const d = (y - 92) / 13;
        return bayer(x, y) < (d > 0.65 ? 0.28 : 0.04) ? K : W;
      });
      // Cute dark patch detail on pillow
      oval(44, 98, 4.5, 3, (x, y) => bayer(x, y) < 0.56 ? K : W);
      line(37, 94, 56, 93, W, 1);
    }, K, 2);

    // Cozy puffy blue quilted blanket / duvet covering right 2/3
    part(() => {
      poly([[56, 90], [108, 88], [125, 97], [125, 118], [58, 118]], (x, y) => {
        const v = (y - 88) / 30;
        const quilt = (((x - 56) % 13 === 0 && y % 3 === 0) || ((y - 90) % 11 === 0 && x % 3 === 0));
        const base = v < 0.28 ? 0.26 : (v > 0.72 ? 0.68 : 0.48);
        if (quilt) return K;
        return bayer(x, y) < base ? K : W;
      });
      // Crisp bright billow crease & top folded edge
      poly([[54, 90], [67, 89], [69, 116], [58, 116]], (x, y) => bayer(x, y) < 0.10 ? K : W);
      line(69, 91, 116, 91, W, 2);
      oval(86, 102, 5.5, 3.8, W);
    }, K, 2);

    // Lower front & side wooden bed rail frame
    part(() => {
      poly([[22, 112], [134, 112], [134, 125], [22, 125]], woodFill(false));
      line(24, 114, 132, 114, W, 1);
      line(24, 122, 132, 122, K, 1);
    }, K, 2);

    // Front gable wooden frame posts & pitched A-frame roof rafters
    part(() => {
      // Left front vertical corner post
      poly([[20, 62], [30, 62], [30, 134], [20, 134]], woodFill(false));
      line(22, 64, 22, 132, W, 1);
      // Right front vertical corner post
      poly([[126, 62], [136, 62], [136, 134], [126, 134]], woodFill(false));
      line(128, 64, 128, 132, W, 1);
      // Top eaves side beam connecting posts
      poly([[22, 60], [134, 60], [134, 68], [22, 68]], woodFill(true));
    }, K, 2);

    // Pitched triangular house-frame rafters
    part(() => {
      // Back left rafter depth shadow
      poly([[34, 62], [68, 22], [75, 22], [43, 62]], woodFill(true));
      // Back right rafter depth shadow
      poly([[122, 62], [88, 22], [81, 22], [113, 62]], woodFill(true));
      // Top ridge beam
      poly([[42, 20], [114, 20], [114, 29], [42, 29]], woodFill(false));
      line(44, 22, 112, 22, W, 2);
      // Front left sloped gable beam
      poly([[18, 64], [46, 20], [56, 20], [29, 64]], woodFill(false));
      line(21, 61, 49, 22, W, 1);
      // Front right sloped gable beam
      poly([[138, 64], [110, 20], [100, 20], [127, 64]], woodFill(false));
      line(135, 61, 107, 22, W, 1);
    }, K, 2);

    staticLayer.set(main);
  }

  const art = (t) => {
    main.set(staticLayer);

    // Gently swaying star garland strung across the front roof beam
    const sway = wave(t, 44, 0) * 3.8;
    const xL = 33, xR = 123;
    const yEnd = 36;
    part(() => {
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const x = xL + (xR - xL) * u;
        const sag = 4 * u * (1 - u);
        const y = yEnd + sag * (18 + sway);
        px(x, y, K);
        px(x, y + 1, K);
      }
    }, K, 0);

    // 5 crisp hanging garland stars
    const stars = [0.16, 0.33, 0.50, 0.67, 0.84];
    for (let i = 0; i < stars.length; i++) {
      const u = stars[i];
      const sag = 4 * u * (1 - u);
      const sx = xL + (xR - xL) * u + wave(t, 44, i * 0.6) * 1.4;
      const sy = yEnd + sag * (18 + sway) + 5;
      line(sx, sy - 5, sx, sy - 1, K, 1);
      miniStar(sx, sy, i === 2 ? 7.5 : 6.0, (i % 2) === 1);
    }
  };

  return function(frame = 0) {
    art(((frame % 44) + 44) % 44);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kids_house_frame_bed_mono;
},
function(){
const brass_baritone_horn_mono = (() => {
  // 豊かな丸音の小型バリトンホルン　12fps・36コマ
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
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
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
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let px0 = cx + Math.cos(a0) * rx, py0 = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const px1 = cx + Math.cos(a) * rx, py1 = cy + Math.sin(a) * ry;
      line(px0, py0, px1, py1, c, w);
      px0 = px1; py0 = py1;
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(2, by0 - e); y <= Math.min(N - 3, by1 + e); y++) {
      for (let x = Math.max(2, bx0 - e); x <= Math.min(N - 3, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function brassTube(cx, cy, r, ang) {
    // Rich gleaming engraved brass tube cross-section
    const nx = Math.cos(ang), ny = Math.sin(ang);
    oval(cx, cy, r, r, (x, y) => {
      const proj = ((x - cx) * nx + (y - cy) * ny) / r; // -1 inner lit side -> +1 dark outer
      if (proj > -0.68 && proj < -0.26) return W;
      if (proj > 0.72) return bayer(x, y) < 0.25 ? K : W; // crisp brass bounce rim!
      const shade = clamp(0.45 + proj * 0.45, 0.08, 0.92);
      return bayer(x, y) < shade ? K : W;
    });
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  const staticLayer = new Uint32Array(N * N);
  {
    main.fill(0);

    // Back inner curved bow tubing
    part(() => {
      for (let i = 0; i <= 50; i++) {
        const u = i / 50;
        const ang = Math.PI * 0.95 - u * Math.PI * 1.1;
        const cx = 80 + Math.cos(ang) * 28;
        const cy = 62 + Math.sin(ang) * 20;
        brassTube(cx, cy, 7.5, ang);
      }
    }, K, 2);

    // Leadpipe & mouthpiece curving outward to the right
    part(() => {
      for (let i = 0; i <= 26; i++) {
        const u = i / 26;
        const x = 96 + u * 31;
        const y = 76 - Math.sin(u * Math.PI * 0.65) * 14 - u * 12;
        brassTube(x, y, 4.2, -0.8);
      }
      // Flared silver/white mouthpiece cup tip
      oval(128, 52, 5.5, 4.2, (x, y) => {
        if (y < 52) return W;
        return bayer(x, y) < 0.45 ? K : W;
      });
    }, K, 2);

    // Main fat coiled outer U-bow body wrapping down around bottom
    part(() => {
      for (let i = 0; i <= 120; i++) {
        const u = i / 120;
        let cx, cy, r, ang;
        if (u < 0.35) {
          const s = u / 0.35;
          cx = 56 - Math.sin(s * Math.PI * 0.2) * 3;
          cy = 56 + s * 46;
          r = 16 - s * 1.8;
          ang = 0.0;
        } else if (u < 0.72) {
          const s = (u - 0.35) / 0.37;
          const a = Math.PI - s * Math.PI;
          cx = 79 + Math.cos(a) * 26;
          cy = 102 + Math.sin(a) * 22;
          r = 14.2 - s * 3.0;
          ang = a + Math.PI * 0.5;
        } else {
          const s = (u - 0.72) / 0.28;
          cx = 105 - s * 2;
          cy = 102 - s * 48;
          r = 11.2 - s * 1.6;
          ang = -Math.PI * 0.15;
        }
        brassTube(cx, cy, r, ang);
      }
      // Inner secondary brace pipe running vertically
      for (let i = 0; i <= 30; i++) {
        const y = 70 + i * 1.4;
        brassTube(78, y, 5.5, 0.1);
      }
    }, K, 2);

    // Big upward-flared bell on upper-left
    part(() => {
      for (let y = 34; y <= 66; y++) {
        const v = (y - 34) / 32;
        const flare = Math.pow(1 - v, 1.8) * 18;
        const hw = 14 + flare;
        for (let x = Math.round(56 - hw); x <= Math.round(56 + hw); x++) {
          const u = (x - 56) / hw;
          let c;
          if (u > -0.72 && u < -0.25) c = W;
          else if (u > 0.74) c = bayer(x, y) < 0.32 ? K : W;
          else c = bayer(x, y) < clamp(0.45 + u * 0.44 + v * 0.16, 0.08, 0.9) ? K : W;
          px(x, y, c);
        }
      }
      // Wide open bell lip rim (dark interior throat + bright rolled white outer edge)
      oval(56, 36, 31, 10, (x, y) => {
        const d = Math.hypot((x - 56) / 31, (y - 36) / 10);
        if (d > 0.80) return (y < 36 || x < 42) ? W : (bayer(x, y) < 0.36 ? K : W);
        const hatch = (((x + y) % 3) === 0);
        return (hatch || bayer(x, y) < 0.76 - d * 0.25) ? K : W;
      });
      oval(56, 38, 17, 5, K);
    }, K, 2);

    // Valve casing cylinders (center-right)
    part(() => {
      for (const vx of [75, 86, 97]) {
        rect(vx - 4, 64, 9, 32, (x, y) => {
          const u = (x - vx) / 4;
          if (u > -0.6 && u < -0.1) return W;
          return bayer(x, y) < clamp(0.44 + u * 0.42, 0.12, 0.88) ? K : W;
        });
        line(vx - 4, 65, vx + 4, 65, K, 1);
        line(vx - 4, 93, vx + 4, 93, K, 1);
      }
    }, K, 2);

    staticLayer.set(main);
  }

  const art = (t) => {
    main.set(staticLayer);

    // Three animated brass piston valve buttons popping up & down sequentially
    const xs = [75, 86, 97];
    for (let i = 0; i < 3; i++) {
      const p = pulse(t, i * 10, i * 10 + 4, i * 10 + 8, i * 10 + 13);
      const press = Math.round(p * 6);
      const vx = xs[i];
      part(() => {
        // Valve stem rod
        rect(vx - 1.5, 53 + press, 4, 12 - press * 0.4, (x, y) => x < vx ? W : K);
        // Knurled white/brass button cap
        oval(vx + 0.5, 52 + press, 4.5, 2.8, (x, y) => y < 52 + press ? W : K);
      }, K, 1);
    }

    // Floating warm acoustic sound arcs rising out of the bell
    for (let i = 0; i < 3; i++) {
      const phase = ((t / 36 + i / 3) % 1);
      const r = 14 + phase * 18;
      const cy = 28 - phase * 14;
      if (cy > 9 && phase > 0.08 && phase < 0.92) {
        part(() => {
          arc(56, cy, r, r * 0.34, Math.PI * 1.15, Math.PI * 1.85, W, 2);
        }, K, 1);
      }
    }

    // Crisp gleam stars
    star(25, 28, Math.round(6 * pulse(t, 4, 9, 13, 20)));
    star(114, 108, Math.round(7 * pulse(t, 18, 23, 27, 34)));
  };

  return function(frame = 0) {
    art(((frame % 36) + 36) % 36);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_baritone_horn_mono;
},
function(){
const sun_bear_crescent_mono = (() => {
  // 胸に太陽模様のマレーグマ　12fps・48コマ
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
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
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
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let px0 = cx + Math.cos(a0) * rx, py0 = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const px1 = cx + Math.cos(a) * rx, py1 = cy + Math.sin(a) * ry;
      line(px0, py0, px1, py1, c, w);
      px0 = px1; py0 = py1;
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(2, by0 - e); y <= Math.min(N - 3, by1 + e); y++) {
      for (let x = Math.max(2, bx0 - e); x <= Math.min(N - 3, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  // Rich woodcut dark bear coat: NEVER a solid flat black blob!
  // Uses directional curved sheen + white engraved fur flicks + crisp rim highlight!
  function furFill(cx, cy, rx, ry) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const r2 = u * u + v * v;
      const z = Math.sqrt(Math.max(0, 1 - r2));
      const lit = clamp(-0.45 * u - 0.55 * v + 0.65 * z, 0, 1);
      // Curved directional white fur-stroke flicks following volume curvature
      const streak = Math.sin((u * 5.2) + Math.sin(v * 3.8) * 1.1);
      const flick = (streak > 0.84 && ((x + y) % 3 === 0));
      // Glossy top-left sheen band
      if (lit > 0.66) return bayer(x, y) < 0.42 ? K : W;
      if (flick && lit > 0.25) return W;
      // Rich dark fur mid-tone with subtle engraved stipple texture
      return bayer(x, y) < clamp(0.86 - lit * 0.44, 0.50, 0.88) ? K : W;
    };
  }

  const art = (t) => {
    main.fill(0);
    const sway = wave(t, 48, 0) * 3.2;
    const bob = Math.abs(wave(t, 48, 0)) * 2.5;
    const hx = 78 + sway * 0.8;
    const hy = 53 - bob;

    // Cute seated torso body (pear shaped dark coat with crisp chest markings)
    part(() => {
      oval(78 + sway * 0.2, 101 - bob * 0.3, 31, 33, furFill(78 + sway * 0.2, 95 - bob * 0.3, 31, 33));
      // Crisp bright inner rim strokes along shoulders
      arc(78 + sway * 0.2, 101 - bob * 0.3, 28, 30, 3.2, 4.1, W, 1);
      arc(78 + sway * 0.2, 101 - bob * 0.3, 28, 30, 5.2, 5.9, W, 1);
    }, K, 2);

    // Iconic dazzling pure-WHITE U-crescent sun marking on chest!
    part(() => {
      const cx = 78 + sway * 0.35;
      const cy = 81 - bob * 0.4;
      for (let y = Math.floor(cy - 8); y <= Math.ceil(cy + 24); y++) {
        for (let x = Math.floor(cx - 24); x <= Math.ceil(cx + 24); x++) {
          const outD = Math.hypot((x - cx) / 21.5, (y - cy) / 20);
          const inD = Math.hypot((x - cx) / 11.5, (y - (cy - 4)) / 13.5);
          if (outD <= 1.0 && inD >= 1.0 && y > cy - 6) {
            px(x, y, W);
          }
        }
      }
      // Rounded crisp horn tips of U-crescent
      oval(cx - 16.5, cy - 3.5, 4.2, 3.2, W);
      oval(cx + 16.5, cy - 3.5, 4.2, 3.2, W);
    }, K, 2);

    // Seated arms/front paws resting inward over belly (separated with crisp white rim arcs!)
    part(() => {
      oval(55 + sway * 0.15, 102 - bob * 0.2, 11.5, 18, furFill(55, 96, 11.5, 18));
      arc(55 + sway * 0.15, 102 - bob * 0.2, 9.5, 15.5, 2.5, 4.4, W, 1);
      // Toe separation ticks
      line(56 + sway * 0.15, 114 - bob * 0.2, 58 + sway * 0.15, 118 - bob * 0.2, W, 1);
      line(60 + sway * 0.15, 113 - bob * 0.2, 62 + sway * 0.15, 117 - bob * 0.2, W, 1);
    }, K, 2);

    part(() => {
      oval(101 + sway * 0.15, 102 - bob * 0.2, 11.5, 18, furFill(101, 96, 11.5, 18));
      arc(101 + sway * 0.15, 102 - bob * 0.2, 9.5, 15.5, -1.2, 0.7, W, 1);
      line(96 + sway * 0.15, 113 - bob * 0.2, 94 + sway * 0.15, 117 - bob * 0.2, W, 1);
      line(100 + sway * 0.15, 114 - bob * 0.2, 98 + sway * 0.15, 118 - bob * 0.2, W, 1);
    }, K, 2);

    // Hind feet tucked neatly outward with pale oval paw pads
    for (const side of [-1, 1]) {
      const fx = 78 + side * 22;
      const fy = 127;
      part(() => {
        oval(fx, fy, 12.5, 10.5, furFill(fx, fy - 2, 12.5, 10.5));
        // Cute pale paw sole + toe dots
        oval(fx + side * 1, fy + 2, 6.5, 5.2, (x, y) => bayer(x, y) < 0.22 ? K : W);
        oval(fx - 3.5 + side, fy - 4, 2.2, 2.2, W);
        oval(fx + 0.5 + side, fy - 5, 2.2, 2.2, W);
        oval(fx + 4.5 + side, fy - 3.5, 2.2, 2.2, W);
      }, K, 2);
    }

    // Small round high-set ears (bright pale inner ear rim!)
    for (const side of [-1, 1]) {
      const ex = hx + side * 24;
      const ey = hy - 23;
      part(() => {
        oval(ex, ey, 11, 11, furFill(ex, ey, 11, 11));
        arc(ex, ey, 8.5, 8.5, side < 0 ? 2.4 : -1.0, side < 0 ? 4.8 : 1.0, W, 1);
        oval(ex + side * 1.5, ey + 1.5, 5, 5, (x, y) => bayer(x, y) < 0.35 ? K : W);
      }, K, 2);
    }

    // Round expressive sun bear head with crisp fur sheen & white rim highlights
    part(() => {
      oval(hx, hy, 31, 27, furFill(hx, hy - 3, 31, 27));
      // Forehead crown glossy curved white rim highlight
      arc(hx, hy, 28, 24, 3.55, 5.05, W, 1);
      // Soft cheek fur tufts separating face cleanly
      arc(hx, hy, 27, 23, 2.45, 3.05, W, 1);
      arc(hx, hy, 27, 23, 0.1, 0.7, W, 1);
      // Subtle pale eyebrow ticks so eyes sparkle expressively!
      line(hx - 17, hy - 11, hx - 11, hy - 12, W, 2);
      line(hx + 11, hy - 12, hx + 17, hy - 11, W, 2);
    }, K, 2);

    // Classic pale sun bear muzzle oval
    part(() => {
      oval(hx, hy + 10, 14.5, 11.5, (x, y) => {
        const v = (y - (hy + 10)) / 11.5;
        return bayer(x, y) < (v > 0.55 ? 0.28 : 0.06) ? K : W;
      });
      // Glossy button nose with bright white glint dot
      oval(hx, hy + 6, 5.5, 4, K);
      rect(hx - 3, hy + 4, 2, 2, W);
      // Cheerful little smile corners
      line(hx, hy + 10, hx, hy + 14, K, 2);
      arc(hx - 3.5, hy + 13, 3.5, 2.8, 0.2, 2.4, K, 1);
      arc(hx + 3.5, hy + 13, 3.5, 2.8, 0.6, 2.9, K, 1);
    }, K, 1);

    // Glossy eyes with crisp bright catchlights (ink ring + dark eye + white glint!)
    for (const side of [-1, 1]) {
      const ex = hx + side * 14;
      const ey = hy - 2;
      oval(ex, ey, 5.2, 5.2, W);
      oval(ex, ey, 3.8, 3.8, K);
      rect(ex - 2, ey - 2, 2, 2, W);
      px(ex + 1, ey + 1, W);
    }

    // Playful long wagging tongue sticking out cheerfully down-right!
    const wag = wave(t, 48, 0.4) * 3.5;
    part(() => {
      poly([
        [hx - 2, hy + 13],
        [hx + 6, hy + 13],
        [hx + 11 + wag, hy + 26],
        [hx + 7 + wag, hy + 30],
        [hx + 1 + wag * 0.7, hy + 27]
      ], (x, y) => {
        const u = (x - (hx + 4)) / 6;
        return bayer(x, y) < (u > 0.35 ? 0.34 : 0.12) ? K : W;
      });
      // Center tongue crease
      line(hx + 2, hy + 15, hx + 6 + wag * 0.8, hy + 25, K, 1);
      px(hx + 3, hy + 17, W);
      px(hx + 4, hy + 20, W);
    }, K, 2);

    // Cute sparkle twinkling by chest crescent & playful face
    star(116, 48, Math.round(7 * pulse(t, 8, 13, 18, 26)));
    star(41, 78, Math.round(6 * pulse(t, 26, 31, 36, 44)));
  };

  return function(frame = 0) {
    art(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sun_bear_crescent_mono;
},
function(){
const wind_carved_hoodoo_spire_mono = (() => {
  // 赤い帽子岩の細長い尖塔地形　12fps・48コマ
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
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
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
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(2, by0 - e); y <= Math.min(N - 3, by1 + e); y++) {
      for (let x = Math.max(2, bx0 - e); x <= Math.min(N - 3, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function strataRock(x, y, cx, hw) {
    const u = (x - cx) / Math.max(1, hw);
    const band = Math.sin(y * 0.34 + Math.sin(x * 0.08) * 0.9);
    const diag = (((x + y * 2) % 6) + 6) % 6;
    let d = 0.42 + u * 0.36;
    if (band > 0.65) d += 0.22;
    else if (band < -0.68) d -= 0.28;
    if (diag === 0 && u > 0.05) d += 0.20;
    if (u < -0.58) d -= 0.26;
    return bayer(x, y) < clamp(d, 0.06, 0.94) ? K : W;
  }

  const staticLayer = new Uint32Array(N * N);
  {
    main.fill(0);

    // Mounded rocky desert base
    part(() => {
      poly([
        [20, 134], [38, 121], [58, 114], [98, 114], [118, 122], [136, 134],
        [130, 138], [26, 138]
      ], (x, y) => strataRock(x, y, 78, 56));
      // Highlight ridge on sunlit left mound slope
      line(28, 129, 54, 117, W, 2);
      // Tiny desert pebble stones & scrub tuft on left
      oval(42, 128, 4.5, 3, W);
      line(38, 126, 35, 118, K, 2);
      line(40, 126, 42, 116, K, 2);
      line(43, 126, 47, 119, K, 1);
    }, K, 2);

    // Tall sculpted wind-carved hoodoo pillar with pinched neck & strata rings
    part(() => {
      const profile = [
        [63, 46], [56, 52], [58, 60], [64, 67], [58, 76],
        [56, 90], [60, 102], [52, 118],
        [104, 118],
        [96, 102], [100, 90], [98, 76], [92, 67], [98, 60], [100, 52], [93, 46]
      ];
      poly(profile, (x, y) => {
        const hw = y < 68 ? 19 : (y < 102 ? 22 : 25);
        // Crisp shorter undercut shadow beneath capstone so pinched neck catches left light!
        if (y < 53 || (y < 58 && x > 68)) {
          const hatch = (((x - y) % 3) === 0);
          return (hatch || bayer(x, y) < 0.78) ? K : W;
        }
        return strataRock(x, y, 78, hw);
      });
      // Bold crisp horizontal carved shelf cracks & highlight ledges
      for (const sy of [67, 79, 91, 105]) {
        line(60, sy, 96, sy, K, 1);
        line(60, sy - 2, 78, sy - 2, W, 1);
      }
      // Vertical fissure crack line
      line(83, 72, 85, 96, K, 1);
    }, K, 2);

    // Massive rounded mushroom capstone boulder perched atop the narrow neck
    part(() => {
      poly([
        [49, 32], [54, 21], [72, 17], [96, 19], [107, 29],
        [105, 43], [92, 48], [62, 48], [50, 42]
      ], (x, y) => {
        const d = strataRock(x, y, 78, 29);
        if (y > 41) return bayer(x, y) < 0.82 ? K : W;
        return d;
      });
      // Crisp bright sunlit crown highlight
      line(56, 22, 82, 19, W, 2);
      line(54, 25, 68, 23, W, 2);
      // Heavy brow fracture line
      line(54, 34, 98, 35, K, 1);
    }, K, 2);

    staticLayer.set(main);
  }

  function swirlBand(yBase, rx, t, ph) {
    part(() => {
      const spin = (t / 48) * Math.PI * 2 + ph;
      const a0 = 0.25 + Math.sin(spin) * 0.2;
      const a1 = Math.PI - 0.25 + Math.sin(spin) * 0.2;
      for (let i = 0; i <= 32; i++) {
        const u = i / 32;
        const a = a0 + (a1 - a0) * u;
        const x = 78 + Math.cos(a) * rx;
        const y = yBase + Math.sin(a) * 6.0;
        const rad = Math.sin(u * Math.PI) * 1.4 + 0.5;
        oval(x, y, rad, rad * 0.72, W);
      }
    }, K, 1);
  }

  const art = (t) => {
    main.set(staticLayer);

    // Graceful continuous sand-dust ribbons swirling cleanly in front of hoodoo
    swirlBand(68, 34, t, 0.0);
    swirlBand(92, 40, t, 2.1);

    // Minimal crisp floating dust specks (aligned along outer swirl orbit)
    for (let i = 0; i < 4; i++) {
      const ang = (t / 48) * Math.PI * 2 + i * Math.PI * 0.5;
      const sx = 78 + Math.cos(ang) * (44 + (i & 1) * 5);
      const sy = 64 + i * 13 + Math.sin(ang) * 4;
      part(() => rect(sx, sy, 2, 2, W), K, 1);
    }
  };

  return function(frame = 0) {
    art(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wind_carved_hoodoo_spire_mono;
}
]);
