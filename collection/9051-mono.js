window.pixelBatch("9051-mono",[
function(){
const mat_magic_dust_pile_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  const baseBuf = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function put(buf, x, y, v) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 5 || xi > N - 6 || yi < 5 || yi > N - 6) return;
    buf[yi * N + xi] = v;
  }

  function line(buf, x0, y0, x1, y1, v, r = 0.7) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(buf, cx + dx, cy + dy, v);
        }
      }
    }
  }

  function polyFill(buf, pts, shadeFn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    const ya = Math.max(5, Math.floor(y0));
    const yb = Math.min(N - 6, Math.ceil(y1));
    const xa = Math.max(5, Math.floor(x0));
    const xb = Math.min(N - 6, Math.ceil(x1));
    for (let y = ya; y <= yb; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= y + 0.01) !== (by <= y + 0.01)) {
          xs.push(ax + (y + 0.01 - ay) * (bx - ax) / (by - ay));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const la = Math.max(xa, Math.ceil(xs[i]));
        const lb = Math.min(xb, Math.floor(xs[i + 1]));
        for (let x = la; x <= lb; x++) {
          const v = shadeFn(x, y);
          if (v) buf[y * N + x] = v;
        }
      }
    }
  }

  function commitWithOutline(dst, src, lw) {
    const r2 = lw * lw + 0.35;
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (src[i]) {
          dst[i] = src[i];
          continue;
        }
        let hit = false;
        for (let dy = -lw; dy <= lw && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -lw; dx <= lw; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  function bakeScene() {
    // Spread folded white linen diamond cloth underneath dust pile
    const cloth = [
      [18, 114], [48, 96], [108, 96], [138, 112],
      [126, 129], [96, 138], [60, 138], [28, 127]
    ];
    tmp.fill(0);
    polyFill(tmp, cloth, (x, y) => {
      const dist = Math.hypot((x - 78) / 56, (y - 114) / 22);
      const fold = Math.sin((x - 78) * 0.22 + (y - 114) * 0.14) * 0.08;
      let shade = 0.04 + Math.max(0, dist - 0.58) * 0.55 + (y > 127 ? 0.28 : 0) + fold;
      // Soft ambient shadow cast from conical dust mound
      if (y > 110 && Math.abs(x - 78) < 42 && y < 126) shade += 0.20;
      return bayer(x, y) < clamp(shade) ? 1 : 2;
    });
    commitWithOutline(baseBuf, tmp, 3);

    // Subtle folded cloth seam pleats on left and right wings
    line(baseBuf, 29, 118, 49, 116, 1, 0.7);
    line(baseBuf, 108, 116, 126, 118, 1, 0.7);
    line(baseBuf, 61, 134, 95, 134, 1, 0.6);

    // Tall conical sparkling mound of mystical blue-violet powder (rendered with luminous 1-bit stipple!)
    tmp.fill(0);
    const peakY = 44;
    const baseY = 123;
    for (let y = peakY; y <= baseY; y++) {
      const t = (y - peakY) / (baseY - peakY);
      // Graceful natural heaped powder bell-cone curve
      const hw = Math.pow(t, 1.32) * 44 + t * 8;
      const archY = Math.sin(t * Math.PI) * 2.0;
      for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
        const u = (x - (78 - hw)) / (hw * 2 || 1);
        const curvedBottom = baseY - Math.pow(Math.abs(u * 2 - 1), 2.1) * 11;
        if (y > curvedBottom) continue;
        // Swirling crystalline sparkle bands contrasting light left slope & deep cosmic right slope
        const grain = hash(x, y);
        const ridge = Math.sin(u * 5.0 + t * 6.0) * 0.14;
        let shade = clamp(0.18 + u * 0.56 + t * 0.18 + ridge);
        // Bright snowy magic rim highlight down left sunlit flank
        if (u > 0.14 && u < 0.34 && t > 0.08 && t < 0.88) shade -= 0.24;
        // Tiny dazzling white powder crystals embedded throughout dark right flank
        let col = bayer(x, y) < shade ? 1 : 2;
        if (grain > 0.90) col = 2;
        else if (grain < 0.12 && u > 0.28) col = 1;
        // Soft wavy lower pile contour
        if (y + archY > curvedBottom - 2.2) col = grain > 0.35 ? 1 : 2;
        tmp[y * N + x] = col;
      }
    }
    commitWithOutline(baseBuf, tmp, 3);

    // Extra crisp bright stardust peak highlight dot
    line(baseBuf, 75, 51, 72, 65, 2, 1.2);

    // Tiny spilled magic dust grains sprinkled naturally on the white linen cloth
    const specks = [
      [34, 118], [41, 124], [48, 128], [55, 130], [64, 131],
      [94, 131], [103, 129], [111, 126], [118, 121], [123, 117],
      [38, 113], [114, 112], [68, 133], [88, 132], [58, 127], [100, 127]
    ];
    for (let i = 0; i < specks.length; i++) {
      const [sx, sy] = specks[i];
      put(baseBuf, sx, sy, 1);
      if (i % 3 === 0) put(baseBuf, sx + 1, sy, 1);
    }
  }

  function drawStar(dst, cx, cy, r) {
    if (r < 1) return;
    const x = Math.round(cx), y = Math.round(cy);
    if (r === 1) {
      put(dst, x, y, 1);
      put(dst, x - 1, y, 1);
      put(dst, x + 1, y, 1);
      put(dst, x, y - 1, 1);
      put(dst, x, y + 1, 1);
      put(dst, x, y, 2);
      return;
    }
    for (let i = -r - 1; i <= r + 1; i++) {
      put(dst, x + i, y - 1, 1);
      put(dst, x + i, y + 1, 1);
      put(dst, x - 1, y + i, 1);
      put(dst, x + 1, y + i, 1);
    }
    put(dst, x - r - 2, y, 1);
    put(dst, x + r + 2, y, 1);
    put(dst, x, y - r - 2, 1);
    put(dst, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      put(dst, x + i, y, 2);
      put(dst, x, y + i, 2);
    }
    if (r >= 4) {
      put(dst, x - 1, y - 1, 2);
      put(dst, x + 1, y - 1, 2);
      put(dst, x - 1, y + 1, 2);
      put(dst, x + 1, y + 1, 2);
    }
  }

  bakeScene();

  const motes = [
    { x: 78, y0: 52, rise: 34, amp: 5, off: 0, maxR: 6 },
    { x: 54, y0: 76, rise: 42, amp: 7, off: 12, maxR: 5 },
    { x: 102, y0: 74, rise: 38, amp: 6, off: 24, maxR: 5 },
    { x: 64, y0: 96, rise: 48, amp: 5, off: 36, maxR: 4 },
    { x: 92, y0: 94, rise: 44, amp: 6, off: 18, maxR: 4 },
    { x: 42, y0: 102, rise: 30, amp: 4, off: 30, maxR: 3 },
    { x: 114, y0: 100, rise: 32, amp: 4, off: 6, maxR: 3 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    main.set(baseBuf);

    // Twinkling crystals inside the mound itself
    for (let i = 0; i < 10; i++) {
      const tx = 58 + ((i * 19) % 42);
      const ty = 72 + ((i * 17) % 44);
      const pulse = Math.sin(ph * 2 + i * 1.3);
      if (pulse > 0.55) {
        put(main, tx, ty, 2);
        put(main, tx - 1, ty, 2);
        put(main, tx + 1, ty, 2);
        put(main, tx, ty - 1, 2);
        put(main, tx, ty + 1, 2);
      }
    }

    // Rising swirling starlight sparks ascending gracefully from mound crest
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const t = ((f + m.off) % 48) / 48;
      const life = Math.sin(t * Math.PI);
      const px = m.x + Math.sin(t * Math.PI * 2 + i) * m.amp;
      const py = m.y0 - t * m.rise;
      const r = Math.round(life * m.maxR);
      if (r >= 1) drawStar(main, px, py, r);
    }

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_magic_dust_pile_mono;
},
function(){
const inst_soprano_ukulele_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  const ukeBuf = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

  function put(buf, x, y, v) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 5 || xi > N - 6 || yi < 5 || yi > N - 6) return;
    buf[yi * N + xi] = v;
  }

  function line(buf, x0, y0, x1, y1, v, r = 0.7) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(buf, cx + dx, cy + dy, v);
        }
      }
    }
  }

  function commitWithOutline(dst, src, lw) {
    const r2 = lw * lw + 0.35;
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (src[i]) {
          dst[i] = src[i];
          continue;
        }
        let hit = false;
        for (let dy = -lw; dy <= lw && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -lw; dx <= lw; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  // Axis unit vector from lower bout center (49,107) toward headstock tip (118,34)
  const cx0 = 56, cy0 = 99;
  const ang = -Math.PI * 0.26; // tilted ~47 deg upper-right
  const ux = Math.cos(ang), uy = Math.sin(ang);
  const nx = -uy, ny = ux; // perpendicular pointing upper-left

  const toWorld = (s, w) => [cx0 + ux * s + nx * w, cy0 + uy * s + ny * w];

  function bakeUke() {
    // 1. Extruded dark wood side bout depth shifted down-right (+5, +6)
    tmp.fill(0);
    for (let y = 50; y <= 142; y++) {
      for (let x = 18; x <= 108; x++) {
        const dx = x - (cx0 + 5), dy = y - (cy0 + 6);
        const s = dx * ux + dy * uy;
        const w = dx * nx + dy * ny;
        const lower = Math.hypot((s + 13) / 21, w / 23.5);
        const upper = Math.hypot((s - 15) / 16.5, w / 17.5);
        if (lower <= 1.0 || upper <= 1.0) {
          tmp[y * N + x] = bayer(x, y) < 0.80 ? 1 : 2;
        }
      }
    }
    commitWithOutline(ukeBuf, tmp, 2);

    // 2. Cute compact figure-8 mahogany soundboard front
    tmp.fill(0);
    for (let y = 44; y <= 136; y++) {
      for (let x = 14; x <= 102; x++) {
        const dx = x - cx0, dy = y - cy0;
        const s = dx * ux + dy * uy;
        const w = dx * nx + dy * ny;
        const lower = Math.hypot((s + 13) / 21, w / 23.5);
        const upper = Math.hypot((s - 15) / 16.5, w / 17.5);
        const waist = (s > -6 && s < 9 && Math.abs(w) < 13.8);
        if (lower <= 1.0 || upper <= 1.0 || waist) {
          // Warm mahogany engraving: bright sunlit left rim, delicate grain lines
          const grain = Math.sin(w * 0.65) > 0.82 ? 0.24 : 0;
          let shade = clamp(0.16 + (-w / 24) * 0.24 + (-s / 34) * 0.14 + grain);
          if (w > 12 && (lower > 0.72 || upper > 0.72)) shade = 0.0; // crisp top-left highlight edge
          if (w < -14) shade += 0.18;
          tmp[y * N + x] = bayer(x, y) < clamp(shade) ? 1 : 2;
        }
      }
    }
    commitWithOutline(ukeBuf, tmp, 3);

    // 3. Circular soundhole + crisp decorative rosette ring
    const [hx, hy] = toWorld(7.5, 0);
    for (let y = Math.floor(hy - 13); y <= Math.ceil(hy + 13); y++) {
      for (let x = Math.floor(hx - 13); x <= Math.ceil(hx + 13); x++) {
        const d = Math.hypot(x - hx, y - hy);
        if (d <= 8.2) ukeBuf[y * N + x] = 1;
        else if (d <= 9.8) ukeBuf[y * N + x] = 2;
        else if (d <= 11.4) ukeBuf[y * N + x] = ((Math.round(Math.atan2(y - hy, x - hx) * 6)) & 1) ? 1 : 2;
      }
    }

    // 4. Compact rectangular mahogany tie-bar bridge
    tmp.fill(0);
    for (let s = -15; s <= -9; s++) {
      for (let w = -10.5; w <= 10.5; w += 0.5) {
        const [px, py] = toWorld(s, w);
        put(tmp, px, py, s > -11 ? 2 : 1);
      }
    }
    commitWithOutline(ukeBuf, tmp, 1);

    // 5. Short fretted ukulele neck running s=24..64
    tmp.fill(0);
    for (let s = 23; s <= 65; s += 0.5) {
      const half = 5.4 - ((s - 23) / 42) * 1.1;
      for (let w = -half; w <= half; w += 0.5) {
        const [px, py] = toWorld(s, w);
        const isFret = (Math.abs(((s - 23) / 6.2) - Math.round((s - 23) / 6.2)) < 0.08) && s > 26 && s < 63;
        put(tmp, px, py, isFret ? 2 : (bayer(Math.round(px), Math.round(py)) < 0.72 ? 1 : 2));
      }
    }
    commitWithOutline(ukeBuf, tmp, 2);

    // 6. Cute chunky mahogany headstock with 4 crisp white tuning peg buttons!
    const pegCoords = [
      [71, 10], [82, 9.5],
      [71, -10], [82, -9.5]
    ];
    for (const [ps, pw] of pegCoords) {
      const [px, py] = toWorld(ps, pw);
      const [ax, ay] = toWorld(ps, pw * 0.4);
      line(ukeBuf, ax, ay, px, py, 1, 1.5);
      // White oval peg knob with black rim
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = dx * dx + dy * dy;
          if (d <= 9) put(ukeBuf, px + dx, py + dy, 2);
          else if (d <= 16) put(ukeBuf, px + dx, py + dy, 1);
        }
      }
    }

    tmp.fill(0);
    for (let s = 64; s <= 87; s += 0.5) {
      const half = 6.2 + ((s - 64) / 23) * 1.4;
      for (let w = -half; w <= half; w += 0.5) {
        const [px, py] = toWorld(s, w);
        let col = bayer(Math.round(px), Math.round(py)) < 0.52 ? 1 : 2;
        if (w > 2.5) col = 2;
        put(tmp, px, py, col);
      }
    }
    commitWithOutline(ukeBuf, tmp, 2);
    // White nut line separating neck and headstock
    const [n0x, n0y] = toWorld(64, -4.5);
    const [n1x, n1y] = toWorld(64, 4.5);
    line(ukeBuf, n0x, n0y, n1x, n1y, 2, 1.0);

    // Subtle gleaming rim highlight on left bout
    for (let i = 0; i <= 14; i++) {
      const a = 0.8 + (i / 14) * 1.1;
      const [rx, ry] = toWorld(-13 + Math.cos(a) * 18, Math.sin(a) * 20);
      put(ukeBuf, rx, ry, 2);
    }
  }

  function drawSparkle(dst, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(dst, x + i, y - 1, 1);
      put(dst, x + i, y + 1, 1);
      put(dst, x - 1, y + i, 1);
      put(dst, x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      put(dst, x + i, y, 2);
      put(dst, x, y + i, 2);
    }
  }

  bakeUke();

  const stringOffsets = [-2.7, -0.9, 0.9, 2.7];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    main.set(ukeBuf);

    // 4 crisp taut white strings vibrating lively in alternating ukulele strum rhythm!
    for (let si = 0; si < 4; si++) {
      const wBase = stringOffsets[si];
      const amp = Math.sin(ph * 4 + si * 1.4) * 1.5;
      for (let s = -11; s <= 64; s += 1.0) {
        const t = (s + 11) / 75;
        const vib = Math.sin(t * Math.PI) * amp;
        const [px, py] = toWorld(s, wBase + vib);
        put(main, px, py, 2);
      }
    }

    // Playful tropical music sparkles bouncing cleanly near soundhole & headstock
    const s1 = Math.max(0, Math.sin(ph * 2));
    const s2 = Math.max(0, Math.sin(ph * 2 + Math.PI * 0.7));
    const s3 = Math.max(0, Math.sin(ph + Math.PI * 1.3));
    if (s1 > 0.25) drawSparkle(main, 33, 62 - Math.round(s1 * 4), Math.round(s1 * 6));
    if (s2 > 0.28) drawSparkle(main, 97, 94 - Math.round(s2 * 3), Math.round(s2 * 5));
    if (s3 > 0.30) drawSparkle(main, 128, 56, Math.round(s3 * 4));

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_soprano_ukulele_mono;
},
function(){
const inst_classic_guitar_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  const gtrBuf = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

  function put(buf, x, y, v) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 5 || xi > N - 6 || yi < 5 || yi > N - 6) return;
    buf[yi * N + xi] = v;
  }

  function line(buf, x0, y0, x1, y1, v, r = 0.7) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(buf, cx + dx, cy + dy, v);
        }
      }
    }
  }

  function commitWithOutline(dst, src, lw) {
    const r2 = lw * lw + 0.35;
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (src[i]) {
          dst[i] = src[i];
          continue;
        }
        let hit = false;
        for (let dy = -lw; dy <= lw && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -lw; dx <= lw; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  // Classic acoustic guitar tilted diagonally toward upper-left (opposite soprano ukulele)
  const cx0 = 96, cy0 = 96;
  const ang = -Math.PI * 0.74;
  const ux = Math.cos(ang), uy = Math.sin(ang);
  const nx = -uy, ny = ux; // perpendicular vector

  const toWorld = (s, w) => [cx0 + ux * s + nx * w, cy0 + uy * s + ny * w];

  function bakeGuitar() {
    // 1. Extruded dark walnut side body shifted slightly down-left (-4, +7)
    tmp.fill(0);
    for (let y = 42; y <= 145; y++) {
      for (let x = 44; x <= 144; x++) {
        const dx = x - (cx0 - 4), dy = y - (cy0 + 7);
        const s = dx * ux + dy * uy;
        const w = dx * nx + dy * ny;
        const lower = Math.hypot((s + 14) / 24, w / 28);
        const upper = Math.hypot((s - 18) / 18.5, w / 21);
        if (lower <= 1.0 || upper <= 1.0) {
          tmp[y * N + x] = bayer(x, y) < 0.84 ? 1 : 2;
        }
      }
    }
    commitWithOutline(gtrBuf, tmp, 2);

    // 2. Classic figure-8 spruce top soundboard with crisp warm woodcut grain
    tmp.fill(0);
    for (let y = 36; y <= 139; y++) {
      for (let x = 48; x <= 146; x++) {
        const dx = x - cx0, dy = y - cy0;
        const s = dx * ux + dy * uy;
        const w = dx * nx + dy * ny;
        const lower = Math.hypot((s + 14) / 24, w / 28);
        const upper = Math.hypot((s - 18) / 18.5, w / 21);
        const waist = (s > -6 && s < 12 && Math.abs(w) < 15.2);
        if (lower <= 1.0 || upper <= 1.0 || waist) {
          const grain = Math.sin(w * 0.72) > 0.85 ? 0.16 : 0;
          let shade = clamp(0.10 + (w / 28) * 0.18 + (-s / 36) * 0.12 + grain);
          if (Math.abs(w) > 19 && s < 0 && w < 0) shade = 0.0;
          // Crisp dark inner edge purfling pinstripe inset near guitar silhouette
          const edgeL = lower > 0.86 && lower <= 0.94 && upper > 0.95;
          const edgeU = upper > 0.86 && upper <= 0.94 && lower > 0.95;
          if (edgeL || edgeU) tmp[y * N + x] = 1;
          else tmp[y * N + x] = bayer(x, y) < clamp(shade) ? 1 : 2;
        }
      }
    }
    commitWithOutline(gtrBuf, tmp, 3);

    // 3. Round dark soundhole with ornate engraved classical mosaic rosette band
    const [hx, hy] = toWorld(9, 0);
    for (let y = Math.floor(hy - 15); y <= Math.ceil(hy + 15); y++) {
      for (let x = Math.floor(hx - 15); x <= Math.ceil(hx + 15); x++) {
        const d = Math.hypot(x - hx, y - hy);
        if (d <= 8.8) gtrBuf[y * N + x] = 1;
        else if (d <= 10.6) gtrBuf[y * N + x] = 2;
        else if (d <= 13.0) {
          const a = Math.atan2(y - hy, x - hx);
          const pat = Math.sin(a * 12) > 0 ? 1 : 2;
          gtrBuf[y * N + x] = (d > 11.4 && d < 12.4) ? pat : 1;
        }
      }
    }

    // 4. Wide ornate rosewood tie-block bridge with white bone saddle
    tmp.fill(0);
    for (let s = -16; s <= -9; s += 0.5) {
      for (let w = -13.5; w <= 13.5; w += 0.5) {
        const [px, py] = toWorld(s, w);
        put(tmp, px, py, Math.abs(s + 10.5) < 0.7 && Math.abs(w) < 9.5 ? 2 : 1);
      }
    }
    commitWithOutline(gtrBuf, tmp, 1);

    // 5. Classical wide flat ebony fretboard running s=22..72
    tmp.fill(0);
    for (let s = 21; s <= 73; s += 0.5) {
      const half = 6.2 - ((s - 21) / 52) * 1.1;
      for (let w = -half; w <= half; w += 0.5) {
        const [px, py] = toWorld(s, w);
        const isFret = (Math.abs(((s - 21) / 5.4) - Math.round((s - 21) / 5.4)) < 0.08) && s > 24 && s < 71;
        put(tmp, px, py, isFret ? 2 : (bayer(Math.round(px), Math.round(py)) < 0.78 ? 1 : 2));
      }
    }
    commitWithOutline(gtrBuf, tmp, 2);

    // 6. Slotted classical headstock with 6 white tuning pegs (3 per side)
    const pegs = [
      [79, 9.5], [86, 9.5], [93, 9.5],
      [79, -9.5], [86, -9.5], [93, -9.5]
    ];
    for (const [ps, pw] of pegs) {
      const [px, py] = toWorld(ps, pw);
      const [ax, ay] = toWorld(ps, pw * 0.4);
      line(gtrBuf, ax, ay, px, py, 1, 1.2);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = dx * dx + dy * dy;
          if (d <= 5) put(gtrBuf, px + dx, py + dy, 2);
          else if (d <= 10) put(gtrBuf, px + dx, py + dy, 1);
        }
      }
    }
    tmp.fill(0);
    for (let s = 72; s <= 98; s += 0.5) {
      const half = 6.8 + ((s - 72) / 26) * 0.8;
      for (let w = -half; w <= half; w += 0.5) {
        const [px, py] = toWorld(s, w);
        const slot = (Math.abs(w) > 1.8 && Math.abs(w) < 4.3 && s > 77 && s < 93);
        put(tmp, px, py, slot ? 2 : (bayer(Math.round(px), Math.round(py)) < 0.65 ? 1 : 2));
      }
    }
    commitWithOutline(gtrBuf, tmp, 2);

    // Crisp white bone nut bar separating fretboard and headstock
    const [n0x, n0y] = toWorld(72, -5.0);
    const [n1x, n1y] = toWorld(72, 5.0);
    line(gtrBuf, n0x, n0y, n1x, n1y, 2, 1.0);
  }

  function drawSparkle(dst, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(dst, x + i, y - 1, 1);
      put(dst, x + i, y + 1, 1);
      put(dst, x - 1, y + i, 1);
      put(dst, x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      put(dst, x + i, y, 2);
      put(dst, x, y + i, 2);
    }
  }

  bakeGuitar();

  const stringW = [-3.8, -2.3, -0.8, 0.8, 2.3, 3.8];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    main.set(gtrBuf);

    // 6 taut classical guitar strings vibrating smoothly in staggered pluck wave
    for (let si = 0; si < 6; si++) {
      const wBase = stringW[si];
      const amp = Math.sin(ph * 4 + si * 0.9) * 1.15;
      for (let s = -11; s <= 72; s += 1.0) {
        const t = (s + 11) / 83;
        const vib = Math.sin(t * Math.PI) * amp;
        const [px, py] = toWorld(s, wBase + vib);
        put(main, px, py, 2);
      }
    }

    // Subtle expanding acoustic soundwave arc above soundhole
    const wProg = (f % 24) / 24;
    const wr = 11 + wProg * 14;
    const [sx, sy] = toWorld(9, 0);
    for (let a = -0.8; a <= 0.8; a += 0.14) {
      const rx = sx + Math.cos(a + ang - Math.PI * 0.5) * wr;
      const ry = sy + Math.sin(a + ang - Math.PI * 0.5) * wr;
      if (wProg < 0.82 && Math.sin(a * 6) > -0.2) put(main, rx, ry, 1);
    }

    // Crisp musical sparkles rising gently beside guitar body
    const s1 = Math.max(0, Math.sin(ph));
    const s2 = Math.max(0, Math.sin(ph + Math.PI * 0.68));
    const s3 = Math.max(0, Math.sin(ph + Math.PI * 1.38));
    if (s1 > 0.25) drawSparkle(main, 125, 58 - Math.round(s1 * 3), Math.round(s1 * 6));
    if (s2 > 0.28) drawSparkle(main, 56, 98 - Math.round(s2 * 3), Math.round(s2 * 5));
    if (s3 > 0.30) drawSparkle(main, 30, 56, Math.round(s3 * 4));

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_classic_guitar_mono;
},
function(){
const inst_silver_flute_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  const fluteBuf = new Uint8Array(N * N);
  const tubeMask = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

  function put(buf, x, y, v) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 5 || xi > N - 6 || yi < 5 || yi > N - 6) return;
    buf[yi * N + xi] = v;
  }

  function line(buf, x0, y0, x1, y1, v, r = 0.7) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(buf, cx + dx, cy + dy, v);
        }
      }
    }
  }

  function commitWithOutline(dst, src, lw) {
    const r2 = lw * lw + 0.35;
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (src[i]) {
          dst[i] = src[i];
          continue;
        }
        let hit = false;
        for (let dy = -lw; dy <= lw && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -lw; dx <= lw; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  // Diagonal concert silver flute from footjoint (22, 134) up to headjoint cap (134, 22)
  const cx0 = 78, cy0 = 78;
  const ang = -Math.PI * 0.25;
  const ux = Math.cos(ang), uy = Math.sin(ang);
  const nx = -uy, ny = ux;
  const toWorld = (s, w) => [cx0 + ux * s + nx * w, cy0 + uy * s + ny * w];

  function bakeFlute() {
    // 1. Long sleek silver flute body tube (s=-76..76)
    tmp.fill(0);
    for (let s = -76; s <= 76; s += 0.5) {
      const half = s < 58 ? 8.2 : 8.2 - ((s - 58) / 18) * 1.2;
      for (let w = -half; w <= half; w += 0.5) {
        const [px, py] = toWorld(s, w);
        const ix = Math.round(px), iy = Math.round(py);
        // Classic polished cylindrical silver tube shading!
        const wn = w / half; // +1 upper-left lit edge, -1 lower-right dark edge
        let shade = 0.08;
        if (wn > 0.35 && wn < 0.78) shade = 0.0; // crisp mirror specular stripe!
        else if (wn <= 0.35 && wn > -0.25) shade = 0.20 + (0.35 - wn) * 0.25;
        else if (wn <= -0.25) shade = 0.56 + (-0.25 - wn) * 0.42;
        if (wn < -0.78 && wn > -0.92) shade = 0.14; // bright bounce chrome line!
        const col = bayer(ix, iy) < clamp(shade) ? 1 : 2;
        if (ix >= 5 && ix <= N - 6 && iy >= 5 && iy <= N - 6) {
          tmp[iy * N + ix] = col;
          tubeMask[iy * N + ix] = 1;
        }
      }
    }
    commitWithOutline(fluteBuf, tmp, 3);

    // 2. Crown cap ring at top-right headjoint & raised joint ferrule rings
    for (const js of [-46, 30, 72]) {
      const [a0, b0] = toWorld(js, -8.5);
      const [a1, b1] = toWorld(js, 8.5);
      line(fluteBuf, a0, b0, a1, b1, 1, 2.0);
      const [c0, d0] = toWorld(js - 1.5, -7.8);
      const [c1, d1] = toWorld(js - 1.5, 7.8);
      line(fluteBuf, c0, d0, c1, d1, 2, 0.8);
    }
    // Rounded flush crown cap tip on headjoint end aligned with tube axis
    const [cx, cy] = toWorld(75.5, 0);
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (dx * dx + dy * dy <= 28) {
          put(fluteBuf, cx + dx, cy + dy, (dx * nx + dy * ny) > 0 ? 2 : 1);
        }
      }
    }

    // 3. Raised oval embouchure lip-plate & dark tone opening hole near headjoint (s=51)
    tmp.fill(0);
    for (let s = 42; s <= 61; s += 0.5) {
      for (let w = -11; w <= 5; w += 0.5) {
        const es = (s - 51.5) / 8.8;
        const ew = (w + 1.5) / 7.5;
        if (es * es + ew * ew <= 1.0) {
          const [px, py] = toWorld(s, w);
          const hole = (es * es * 2.2 + ew * ew * 3.0) <= 0.42;
          put(tmp, px, py, hole ? 1 : (ew > 0.15 ? 2 : (bayer(Math.round(px), Math.round(py)) < 0.35 ? 1 : 2)));
        }
      }
    }
    commitWithOutline(fluteBuf, tmp, 2);

    // 4. Intricate parallel silver key rod shaft running down the lower side
    const [r0x, r0y] = toWorld(-64, -9.8);
    const [r1x, r1y] = toWorld(26, -9.8);
    line(fluteBuf, r0x, r0y, r1x, r1y, 1, 2.2);
    line(fluteBuf, r0x, r0y, r1x, r1y, 2, 0.8);

    // 5. Crisp row of individual domed silver key cups & side levers!
    const keys = [-61, -52, -37, -27, -17, -7, 3, 13, 22];
    for (let i = 0; i < keys.length; i++) {
      const ks = keys[i];
      const kw = (i === 0 || i === 1) ? 0.5 : 1.5;
      const [kx, ky] = toWorld(ks, kw);
      const rad = i < 2 ? 4.4 : 4.2;
      // Short connecting lever arm to side key rod
      const [lx, ly] = toWorld(ks, -9.2);
      line(fluteBuf, kx, ky, lx, ly, 1, 1.3);
      // Key cup rim + shiny domed white face
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= rad + 1.4 && d > rad - 0.5) put(fluteBuf, kx + dx, ky + dy, 1);
          else if (d <= rad - 0.5) {
            put(fluteBuf, kx + dx, ky + dy, (dx + dy < 1.2) ? 2 : 1);
          }
        }
      }
    }
  }

  function drawSparkle(dst, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(dst, x + i, y - 1, 1);
      put(dst, x + i, y + 1, 1);
      put(dst, x - 1, y + i, 1);
      put(dst, x + 1, y + i, 1);
    }
    put(dst, x - r - 2, y, 1);
    put(dst, x + r + 2, y, 1);
    put(dst, x, y - r - 2, 1);
    put(dst, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      put(dst, x + i, y, 2);
      put(dst, x, y + i, 2);
    }
  }

  bakeFlute();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    main.set(fluteBuf);

    // Smooth luminous silver flash traveling headjoint -> footjoint along polished tube
    const sweepS = 88 - (f / 48) * 176;
    for (let s = sweepS - 9; s <= sweepS + 9; s += 1.0) {
      for (let w = -7.2; w <= 7.2; w += 1.0) {
        const [px, py] = toWorld(s, w);
        const ix = Math.round(px), iy = Math.round(py);
        if (ix >= 5 && ix <= N - 6 && iy >= 5 && iy <= N - 6 && tubeMask[iy * N + ix]) {
          const d = Math.abs(s - sweepS);
          if (d <= 5.0) main[iy * N + ix] = 2;
          else if (d <= 7.5 && (ix + iy) % 2 === 0) main[iy * N + ix] = 2;
        }
      }
    }

    // Crisp musical silver glints popping off lip-plate, mid-keys & crown cap
    const s1 = Math.max(0, Math.sin(ph));
    const s2 = Math.max(0, Math.sin(ph + Math.PI * 0.65));
    const s3 = Math.max(0, Math.sin(ph + Math.PI * 1.32));
    if (s1 > 0.25) drawSparkle(main, 111, 35, Math.round(s1 * 6));
    if (s2 > 0.28) drawSparkle(main, 68, 72, Math.round(s2 * 5));
    if (s3 > 0.30) drawSparkle(main, 34, 108, Math.round(s3 * 5));

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_silver_flute_mono;
},
function(){
const inst_alto_sax_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  const saxBuf = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

  function put(buf, x, y, v) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 5 || xi > N - 6 || yi < 5 || yi > N - 6) return;
    buf[yi * N + xi] = v;
  }

  function line(buf, x0, y0, x1, y1, v, r = 0.7) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(buf, cx + dx, cy + dy, v);
        }
      }
    }
  }

  function commitWithOutline(dst, src, lw) {
    const r2 = lw * lw + 0.35;
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (src[i]) {
          dst[i] = src[i];
          continue;
        }
        let hit = false;
        for (let dy = -lw; dy <= lw && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -lw; dx <= lw; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  // Draw tapered engraved curved brass tube along spline samples
  function sampleQuad(p0, p1, p2, t) {
    const mt = 1 - t;
    return [
      mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0],
      mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1]
    ];
  }

  function sweepBrass(dst, pts, rFn, steps) {
    tmp.fill(0);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const [cx, cy] = pts(t);
      const [nxp, nyp] = pts(Math.min(1, t + 0.01));
      const tx = nxp - cx, ty = nyp - cy;
      const tl = Math.hypot(tx, ty) || 1;
      const perpX = -ty / tl, perpY = tx / tl;
      const r = rFn(t);
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) {
            const px = Math.round(cx + dx), py = Math.round(cy + dy);
            // Cross-sectional cylinder coordinate for lustrous 1-bit brass!
            const u = clamp((dx * perpX + dy * perpY) / (r || 1) * 0.5 + 0.5);
            let shade = 0.24;
            if (u > 0.16 && u < 0.36) shade = 0.0; // dazzling brass reflection band
            else if (u >= 0.36 && u < 0.62) shade = 0.22 + (u - 0.36) * 0.85;
            else if (u >= 0.62) shade = 0.68 + (u - 0.62) * 0.45;
            else shade = 0.42 - u * 1.1;
            const col = bayer(px, py) < clamp(shade) ? 1 : 2;
            put(tmp, px, py, col);
          }
        }
      }
    }
    commitWithOutline(dst, tmp, 3);
  }

  function bakeSax() {
    // 1. Main sweeping J-curve conical brass alto saxophone body!
    // Neck curve -> down straight main tube -> smooth curved U-bow -> flared upturned bell!
    const neckPts = t => {
      if (t < 0.22) {
        // Gooseneck arcing right to down-tube
        return sampleQuad([38, 30], [66, 17], [65, 42], t / 0.22);
      }
      if (t < 0.58) {
        // Main straight slanted brass body tube down to bow
        const u = (t - 0.22) / 0.36;
        return [65 + u * 6, 42 + u * 64];
      }
      if (t < 0.78) {
        // Graceful curved bottom U-bow
        const u = (t - 0.58) / 0.20;
        return sampleQuad([71, 106], [78, 146], [103, 108], u);
      }
      // Upturned soaring flared saxophone bell opening
      const u = (t - 0.78) / 0.22;
      return sampleQuad([103, 108], [109, 86], [102, 58], u);
    };

    const radFn = t => {
      if (t < 0.22) return 3.6 + (t / 0.22) * 1.8;
      if (t < 0.58) return 5.4 + ((t - 0.22) / 0.36) * 4.4;
      if (t < 0.78) return 9.8 + ((t - 0.58) / 0.20) * 4.4;
      const u = (t - 0.78) / 0.22;
      return 14.2 + u * u * 12.2;
    };

    sweepBrass(saxBuf, neckPts, radFn, 220);

    // 2. Crisp dark ebonite mouthpiece & cork sleeve attached to gooseneck tip
    tmp.fill(0);
    line(tmp, 28, 32, 41, 29, 1, 3.6);
    line(tmp, 30, 31, 38, 29, 2, 0.9); // bright mouthpiece shine
    commitWithOutline(saxBuf, tmp, 2);
    // Cork ring collar separating mouthpiece and brass neck
    line(saxBuf, 41, 26, 42, 33, 2, 1.8);
    line(saxBuf, 40, 26, 41, 33, 1, 0.9);

    // 3. Flared bell rim lip ellipse with velvety hollow dark interior opening
    const bx = 102, by = 56;
    tmp.fill(0);
    for (let y = by - 14; y <= by + 14; y++) {
      for (let x = bx - 29; x <= bx + 29; x++) {
        const dx = (x - bx) / 26.5;
        const dy = (y - by) / 9.2;
        const d = dx * dx + dy * dy;
        if (d <= 1.0 && d >= 0.66) {
          tmp[y * N + x] = (dx < 0.2 && dy < 0.2) ? 2 : (bayer(x, y) < 0.42 ? 1 : 2);
        } else if (d < 0.66) {
          // Deep shaded hollow interior throat of upturned bell
          const dep = clamp(0.88 - (d * 0.28) - (dx < 0 ? 0.14 : 0));
          tmp[y * N + x] = bayer(x, y) < dep ? 1 : 2;
        }
      }
    }
    commitWithOutline(saxBuf, tmp, 2);

    // 4. Crisp neck octave key rod + pearl key cups down main brass shaft!
    line(saxBuf, 57, 45, 62, 102, 1, 1.6);
    const pearlKeys = [
      [63, 49], [64, 57], [65, 65], [66, 76], [67, 85], [69, 94], [70, 103]
    ];
    for (const [kx, ky] of pearlKeys) {
      // Side key pearl touch button with crisp ink ring
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = dx * dx + dy * dy;
          if (d <= 8) put(saxBuf, kx - 5 + dx, ky + dy, 2);
          else if (d <= 15) put(saxBuf, kx - 5 + dx, ky + dy, 1);
        }
      }
    }

    // 5. Decorative bell brace strut bridging main tube and flared bell wall
    line(saxBuf, 76, 91, 95, 91, 1, 2.0);
    line(saxBuf, 77, 90, 94, 90, 2, 0.8);

    // 6. Crisp bow guard plate & bell side key cup detailing
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = dx * dx + dy * dy;
        if (d <= 7) put(saxBuf, 95 + dx, 114 + dy, 2);
        else if (d <= 13) put(saxBuf, 95 + dx, 114 + dy, 1);
      }
    }
    line(saxBuf, 102, 104, 102, 118, 1, 1.1);
  }

  function drawSparkle(dst, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(dst, x + i, y - 1, 1);
      put(dst, x + i, y + 1, 1);
      put(dst, x - 1, y + i, 1);
      put(dst, x + 1, y + i, 1);
    }
    put(dst, x - r - 2, y, 1);
    put(dst, x + r + 2, y, 1);
    put(dst, x, y - r - 2, 1);
    put(dst, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      put(dst, x + i, y, 2);
      put(dst, x, y + i, 2);
    }
  }

  function drawNoteMote(dst, x, y, on) {
    if (!on) return;
    const cx = Math.round(x), cy = Math.round(y);
    put(dst, cx, cy, 1);
    put(dst, cx + 1, cy, 1);
    put(dst, cx, cy - 1, 1);
    put(dst, cx + 1, cy - 1, 1);
    put(dst, cx + 2, cy - 1, 1);
    put(dst, cx + 2, cy - 2, 1);
    put(dst, cx + 2, cy - 3, 1);
    put(dst, cx + 2, cy - 4, 1);
    put(dst, cx + 2, cy - 5, 1);
    put(dst, cx + 3, cy - 4, 1);
    put(dst, cx + 4, cy - 3, 1);
  }

  bakeSax();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    main.set(saxBuf);

    // Traveling brass bell rim gleam sweeping around curved bell lip
    const gx = 78 + (f % 24) * 2.0;
    const gy = 56 + Math.sin(((gx - 78) / 48) * Math.PI) * 8.0;
    if (gx >= 77 && gx <= 126) {
      for (let d = -4; d <= 4; d++) {
        put(main, gx + d, gy - 1, 2);
        put(main, gx + d, gy, 2);
      }
    }

    // Floating musical spark particles & tiny eighth notes rising from upturned bell!
    const t1 = (f / 48) % 1;
    const t2 = ((f + 24) / 48) % 1;
    drawNoteMote(main, 101 + Math.sin(t1 * Math.PI * 2) * 8, 44 - t1 * 24, t1 < 0.82);
    drawNoteMote(main, 114 - Math.sin(t2 * Math.PI * 2) * 7, 46 - t2 * 26, t2 < 0.82);

    const s1 = Math.max(0, Math.sin(ph));
    const s2 = Math.max(0, Math.sin(ph + Math.PI * 0.72));
    const s3 = Math.max(0, Math.sin(ph + Math.PI * 1.4));
    if (s1 > 0.25) drawSparkle(main, 126, 48, Math.round(s1 * 6));
    if (s2 > 0.30) drawSparkle(main, 86, 129, Math.round(s2 * 5));
    if (s3 > 0.32) drawSparkle(main, 46, 72, Math.round(s3 * 4));

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_alto_sax_mono;
},
function(){
const inst_drum_stick_snare_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  const drumBuf = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

  function put(buf, x, y, v) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 5 || xi > N - 6 || yi < 5 || yi > N - 6) return;
    buf[yi * N + xi] = v;
  }

  function line(buf, x0, y0, x1, y1, v, r = 0.7) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(buf, cx + dx, cy + dy, v);
        }
      }
    }
  }

  function commitWithOutline(dst, src, lw) {
    const r2 = lw * lw + 0.35;
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (src[i]) {
          dst[i] = src[i];
          continue;
        }
        let hit = false;
        for (let dy = -lw; dy <= lw && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -lw; dx <= lw; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  function bakeDrum() {
    const cx = 78;
    const rx = 50;
    const ry = 18;
    const topY = 74;
    const botY = 122;

    // 1. Cylindrical painted red drum shell (rendered with rich bold woodcut shading!)
    tmp.fill(0);
    for (let y = topY; y <= botY + ry; y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const dx = (x - cx) / rx;
        if (Math.abs(dx) > 1.0) continue;
        const arc = Math.sqrt(1 - dx * dx) * ry;
        if (y >= topY + arc * 0.4 && y <= botY + arc) {
          const u = (x - (cx - rx)) / (rx * 2);
          const v = (y - (topY + arc * 0.4)) / (botY - topY + ry * 0.6);
          // Rich crimson-tone engraved cylinder shading: lit left streak, dark right side
          let shade = 0.28 + u * 0.56 + (v > 0.85 ? 0.20 : 0);
          if (u > 0.12 && u < 0.26) shade = 0.04;
          let col = bayer(x, y) < clamp(shade) ? 1 : 2;
          // Crisp vertical wood/lacquer shading lines on dark right curve
          if (u > 0.68 && (x % 3 === 0)) col = 1;
          tmp[y * N + x] = col;
        }
      }
    }
    commitWithOutline(drumBuf, tmp, 3);

    // 2. Crisp white bottom metallic snare hoop band
    for (let x = cx - rx; x <= cx + rx; x++) {
      const dx = (x - cx) / rx;
      const arc = Math.sqrt(Math.max(0, 1 - dx * dx)) * ry;
      const by = Math.round(botY + arc);
      for (let h = -8; h <= 0; h++) {
        const yy = by + h;
        if (h === -8 || h === 0) put(drumBuf, x, yy, 1);
        else put(drumBuf, x, yy, dx > 0.45 && (h > -4) ? (bayer(x, yy) < 0.45 ? 1 : 2) : 2);
      }
    }

    // 3. Taut bright snowy-white top drumhead ellipse + raised chrome counterhoop rim!
    tmp.fill(0);
    for (let y = topY - ry - 4; y <= topY + ry + 9; y++) {
      for (let x = cx - rx - 3; x <= cx + rx + 3; x++) {
        const dx = (x - cx) / (rx + 2);
        const dy = (y - topY) / (ry + 2);
        if (dx * dx + dy * dy <= 1.0) {
          tmp[y * N + x] = bayer(x, y) < (dy > 0.4 ? 0.10 : 0.02) ? 1 : 2;
        }
      }
    }
    commitWithOutline(drumBuf, tmp, 3);

    // Front thick raised metallic top hoop collar rim (hanging below drumhead edge)
    for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
      const dx = (x - cx) / (rx + 2);
      const arc = Math.sqrt(Math.max(0, 1 - dx * dx)) * (ry + 2);
      const ey = Math.round(topY + arc);
      for (let h = 0; h <= 7; h++) {
        const yy = ey + h;
        if (h === 0 || h === 7) put(drumBuf, x, yy, 1);
        else put(drumBuf, x, yy, dx > 0.42 && h > 2 ? (bayer(x, yy) < 0.50 ? 1 : 2) : 2);
      }
    }
    // Delicate inner tension rim ellipse on drumhead top
    for (let a = 0; a < 360; a += 2) {
      const rad = (a * Math.PI) / 180;
      const hx = cx + Math.cos(rad) * (rx - 4);
      const hy = topY + Math.sin(rad) * (ry - 3.5);
      put(drumBuf, hx, hy, 1);
    }

    // 4. Vertical gleaming white tuning tension rods & metallic drum lugs around shell!
    const rods = [-0.88, -0.52, -0.10, 0.34, 0.72, 0.92];
    for (const rpos of rods) {
      const rxPos = cx + rpos * rx;
      const arc = Math.sqrt(Math.max(0, 1 - rpos * rpos)) * ry;
      const yTop = topY + arc + 6;
      const yBot = botY + arc - 8;
      // Dark recess behind white tension rod
      line(drumBuf, rxPos + 2, yTop, rxPos + 2, yBot, 1, 1.4);
      line(drumBuf, rxPos - 2, yTop, rxPos - 2, yBot, 1, 1.0);
      line(drumBuf, rxPos, yTop, rxPos, yBot, 2, 1.5);
      // Chunky middle tension lug housing
      const midY = (yTop + yBot) * 0.5;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const edge = Math.abs(dx) === 4 || Math.abs(dy) === 6;
          put(drumBuf, rxPos + dx, midY + dy, edge ? 1 : (dx < 1 ? 2 : 1));
        }
      }
    }
  }

  function drawStick(dst, bx, by, hx, hy) {
    // Tapered wooden drumstick shaft + round bead head!
    const dx = hx - bx, dy = hy - by;
    const len = Math.hypot(dx, dy);
    const steps = Math.ceil(len * 1.4);
    const minX = Math.floor(Math.min(bx, hx) - 10);
    const maxX = Math.ceil(Math.max(bx, hx) + 10);
    const minY = Math.floor(Math.min(by, hy) - 10);
    const maxY = Math.ceil(Math.max(by, hy) + 10);
    // Clear full tmp buffer cleanly so animated drumsticks never leave stale pixels
    tmp.fill(0);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = bx + dx * t;
      const cy = by + dy * t;
      // Thicker rounded butt end at top-outer (t=0), slimmer neck near bead (t=0.88)
      const rad = t > 0.90 ? 4.4 : 4.2 - t * 2.0;
      const ri = Math.ceil(rad);
      for (let oy = -ri; oy <= ri; oy++) {
        for (let ox = -ri; ox <= ri; ox++) {
          if (ox * ox + oy * oy <= rad * rad + 0.25) {
            const c = oy < 0 ? 2 : (bayer(Math.round(cx + ox), Math.round(cy + oy)) < 0.42 ? 1 : 2);
            put(tmp, cx + ox, cy + oy, c);
          }
        }
      }
    }
    commitWithOutline(dst, tmp, 2);
  }

  function drawRipple(dst, cx, cy, p) {
    if (p <= 0 || p >= 1) return;
    const rx = 5 + p * 16;
    const ry = 2 + p * 6.5;
    for (let a = 0; a < 360; a += 18) {
      const rad = (a * Math.PI) / 180;
      put(dst, cx + Math.cos(rad) * rx, cy + Math.sin(rad) * ry, 1);
    }
  }

  bakeDrum();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    main.set(drumBuf);

    // Alternating brisk "ton-ton!" drumstick beats (4 strikes per 48f loop!)
    const hitL = Math.max(0, -Math.sin(ph * 2));
    const hitR = Math.max(0, Math.sin(ph * 2));
    const liftL = Math.pow(1 - hitL, 1.4) * 20;
    const liftR = Math.pow(1 - hitR, 1.4) * 20;

    // Expanding impact ripple ellipse directly beneath whichever bead just tapped!
    const pL = ((f % 24) / 24);
    const pR = (((f + 12) % 24) / 24);
    if (pL < 0.55) drawRipple(main, 86, 73, pL / 0.55);
    if (pR < 0.55) drawRipple(main, 69, 73, pR / 0.55);

    // Tiny subtle impact bounce marks hovering near contact points
    if (pL < 0.25) {
      line(main, 90, 62, 95, 57, 1, 0.8);
      line(main, 85, 58, 86, 52, 1, 0.8);
    }
    if (pR < 0.25) {
      line(main, 66, 62, 61, 57, 1, 0.8);
      line(main, 71, 58, 70, 52, 1, 0.8);
    }

    // Left stick angled from upper-left to drum center-right
    drawStick(main, 22, 30 - liftL * 0.45, 86, 72 - liftL);
    // Right stick angled from upper-right to drum center-left
    drawStick(main, 134, 30 - liftR * 0.45, 69, 72 - liftR);

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_drum_stick_snare_mono;
},
function(){
const inst_electric_keyboard_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  const chassisBuf = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function put(buf, x, y, v) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 5 || xi > N - 6 || yi < 5 || yi > N - 6) return;
    buf[yi * N + xi] = v;
  }

  function line(buf, x0, y0, x1, y1, v, r = 0.7) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(buf, cx + dx, cy + dy, v);
        }
      }
    }
  }

  function commitWithOutline(dst, src, lw) {
    const r2 = lw * lw + 0.35;
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (src[i]) {
          dst[i] = src[i];
          continue;
        }
        let hit = false;
        for (let dy = -lw; dy <= lw && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -lw; dx <= lw; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  function bakeChassis() {
    // Sleek trapezoid synth keyboard chassis tilted toward viewer for 3D clarity
    tmp.fill(0);
    for (let y = 41; y <= 119; y++) {
      const v = (y - 41) / 78;
      // Slightly narrower top panel widening smoothly toward front keybed!
      const inset = (1 - v) * 8.0;
      const x0 = Math.round(14 + inset);
      const x1 = Math.round(142 - inset);
      for (let x = x0; x <= x1; x++) {
        // Chamfered top corner notches
        if (y < 46 && (x < x0 + (46 - y) || x > x1 - (46 - y))) continue;
        // Deep charcoal console body rendered in refined crisp engraving halftone (never pure flat black!)
        let shade = 0.62 + (y > 75 ? 0.14 : 0) + (y > 113 ? 0.20 : 0);
        if (y <= 45) shade = 0.28; // crisp lit top bezel edge!
        if (y >= 46 && y <= 47) shade = 0.0; // crisp white edge pinstripe
        if (y >= 115 && y <= 117) shade = 0.85;
        if (x === x0 + 2 || x === x1 - 2) shade = 0.22;
        tmp[y * N + x] = bayer(x, y) < shade ? 1 : 2;
      }
    }
    commitWithOutline(chassisBuf, tmp, 3);

    // Side dotted stereo speaker grilles on upper console!
    for (let r = 0; r < 6; r++) {
      const y = 49 + r * 4;
      for (let c = 0; c < 6; c++) {
        const xl = 28 + c * 4 - r * 0.4;
        const xr = 109 + c * 4 + r * 0.4;
        put(chassisBuf, xl, y, 1);
        put(chassisBuf, xl + 1, y, 2);
        put(chassisBuf, xr, y, 1);
        put(chassisBuf, xr + 1, y, 2);
      }
    }

    // Recessed bright backlit LCD display screen frame in upper center
    for (let y = 49; y <= 63; y++) {
      for (let x = 62; x <= 94; x++) {
        if (x === 62 || x === 94 || y === 49 || y === 63) chassisBuf[y * N + x] = 1;
        else if (x === 63 || x === 93 || y === 50 || y === 62) chassisBuf[y * N + x] = 1;
        else chassisBuf[y * N + x] = 2;
      }
    }
    // Crisp white lower rim lip below keybed
    line(chassisBuf, 18, 117, 138, 117, 2, 0.7);
    // Decorative control knobs on left console corner
    for (const kx of [56, 100]) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = dx * dx + dy * dy;
          if (d <= 5) put(chassisBuf, kx + dx, 56 + dy, 2);
          else if (d <= 9) put(chassisBuf, kx + dx, 56 + dy, 1);
        }
      }
    }
  }

  bakeChassis();

  const whiteKeyCount = 14;
  // Classic 2-octave black-key positions between white keys (0-indexed gap after white key i)
  const blackGaps = [0, 1, 3, 4, 5, 7, 8, 10, 11, 12];
  const ledX = [56, 65, 74, 83, 92, 101];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    main.set(chassisBuf);

    // 1. Dancing mini equalizer bars inside bright backlit LCD screen
    for (let b = 0; b < 7; b++) {
      const bx = 66 + b * 4;
      const bh = 2 + Math.round((Math.sin(ph * 2 + b * 0.9) * 0.5 + 0.5) * 7);
      for (let y = 60; y >= 60 - bh; y--) {
        put(main, bx, y, 1);
        put(main, bx + 1, y, 1);
      }
    }

    // 2. Sequential pulsing console LED indicator buttons!
    const activeLed = Math.floor((f / 48) * ledX.length * 2) % ledX.length;
    for (let i = 0; i < ledX.length; i++) {
      const lx = ledX[i];
      const ly = 69;
      const on = (i === activeLed || i === (activeLed + 3) % ledX.length);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const border = Math.abs(dx) === 2 || Math.abs(dy) === 2;
          put(main, lx + dx, ly + dy, border ? 1 : (on ? 2 : (bayer(lx + dx, ly + dy) < 0.65 ? 1 : 2)));
        }
      }
      if (on) {
        // Tiny glowing halo cross tick above active LED
        put(main, lx, ly - 3, 2);
      }
    }

    // 3. Crisp 14 white natural piano keys waving melodically!
    const kbLeft = 18;
    const kbW = 120;
    const keyW = kbW / whiteKeyCount;
    const wavePos = (f / 48) * whiteKeyCount * 2;

    for (let k = 0; k < whiteKeyCount; k++) {
      const dist = Math.abs(((k - wavePos + whiteKeyCount * 2) % whiteKeyCount));
      const dWrap = Math.min(dist, whiteKeyCount - dist);
      const pressed = dWrap < 1.1;
      const drop = pressed ? 3 : 0;

      const x0 = Math.round(kbLeft + k * keyW);
      const x1 = Math.round(kbLeft + (k + 1) * keyW) - 1;
      const yTop = 76;
      const yBot = 112 + drop;

      for (let y = yTop; y <= yBot; y++) {
        for (let x = x0; x <= x1; x++) {
          if (x === x0) main[y * N + x] = 1;
          else if (y >= yBot - 2) main[y * N + x] = pressed ? 1 : (y === yBot ? 1 : (bayer(x, y) < 0.45 ? 1 : 2));
          else if (pressed && y > 96) main[y * N + x] = bayer(x, y) < 0.28 ? 1 : 2;
          else main[y * N + x] = 2;
        }
      }
      // Crisp dark gap line separating keys
      for (let y = yTop; y <= 115; y++) main[y * N + x1] = 1;
    }

    // 4. Elevated sharp/flat dark piano keys in classic 2-3-2-3 pattern!
    for (const g of blackGaps) {
      const bx = Math.round(kbLeft + (g + 1) * keyW);
      for (let y = 76; y <= 98; y++) {
        for (let x = bx - 3; x <= bx + 3; x++) {
          // Crisp shiny white bevel ridge down left front edge of black key!
          if (y === 98 || y === 76 || x === bx - 3 || x === bx + 3) main[y * N + x] = 1;
          else if (y >= 95) main[y * N + x] = (x === bx - 2 || x === bx - 1) ? 2 : 1;
          else if (x === bx - 2 && y < 93) main[y * N + x] = (y % 3 === 0 ? 1 : 2);
          else main[y * N + x] = 1;
        }
      }
    }

    // Subtle floating musical sparkle above active wave key
    const spX = kbLeft + ((wavePos % whiteKeyCount) + 0.5) * keyW;
    const spY = 35 - Math.round(Math.sin(ph * 4) * 3);
    const sx = Math.round(spX), sy = Math.round(spY);
    put(main, sx, sy, 2);
    put(main, sx - 1, sy, 1); put(main, sx + 1, sy, 1);
    put(main, sx, sy - 1, 1); put(main, sx, sy + 1, 1);
    put(main, sx - 2, sy, 1); put(main, sx + 2, sy, 1);
    put(main, sx, sy - 2, 1); put(main, sx, sy + 2, 1);

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_electric_keyboard_mono;
},
function(){
const inst_hand_tambourine_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

  function put(buf, x, y, v) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 5 || xi > N - 6 || yi < 5 || yi > N - 6) return;
    buf[yi * N + xi] = v;
  }

  function line(buf, x0, y0, x1, y1, v, r = 0.7) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(buf, cx + dx, cy + dy, v);
        }
      }
    }
  }

  function commitWithOutline(dst, src, lw) {
    const r2 = lw * lw + 0.35;
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (src[i]) {
          dst[i] = src[i];
          continue;
        }
        let hit = false;
        for (let dy = -lw; dy <= lw && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -lw; dx <= lw; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  function drawJinglePair(dst, cx, cy, ang, spinShimmer) {
    // Double gleaming metallic cymbal zills nested inside rim slot
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    for (let k = -1; k <= 1; k += 2) {
      const ox = cx + nx * (k * 2.1 + spinShimmer * 0.6);
      const oy = cy + ny * (k * 2.1);
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const rx = dx * Math.cos(ang) + dy * Math.sin(ang);
          const ry = -dx * Math.sin(ang) + dy * Math.cos(ang);
          const d = (rx / 6.2) * (rx / 6.2) + (ry / 3.4) * (ry / 3.4);
          if (d <= 1.0 && d > 0.56) put(dst, ox + dx, oy + dy, 1);
          else if (d <= 0.56) {
            put(dst, ox + dx, oy + dy, (rx < 1.2) ? 2 : (bayer(Math.round(ox + dx), Math.round(oy + dy)) < 0.35 ? 1 : 2));
          }
        }
      }
    }
    // Pin rivet dot
    put(dst, cx, cy, 1);
  }

  function drawSparkle(dst, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(dst, x + i, y - 1, 1);
      put(dst, x + i, y + 1, 1);
      put(dst, x - 1, y + i, 1);
      put(dst, x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      put(dst, x + i, y, 2);
      put(dst, x, y + i, 2);
    }
  }

  function renderTambourine(dst, ox, oy, tilt, shakeAmt) {
    const cx = 78 + ox;
    const cy = 78 + oy;
    const rx = 46;
    const ry = 40;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);

    // 1. Extruded outer painted tambourine shell wall (3/4 thickness!)
    tmp.fill(0);
    for (let y = 26; y <= 136; y++) {
      for (let x = 22; x <= 134; x++) {
        const dx = (x - (cx + 4)) * ca + (y - (cy + 9)) * sa;
        const dy = -(x - (cx + 4)) * sa + (y - (cy + 9)) * ca;
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const u = (dx / rx) * 0.5 + 0.5;
          const v = (dy / ry) * 0.5 + 0.5;
          const shade = clamp(0.45 + u * 0.34 + v * 0.25);
          let col = bayer(x, y) < shade ? 1 : 2;
          if (u > 0.72 && (y % 3 === 0)) col = 1;
          tmp[y * N + x] = col;
        }
      }
    }
    commitWithOutline(dst, tmp, 3);

    // 2. Front circular red frame rim ring + taut bright snowy drumhead skin
    tmp.fill(0);
    for (let y = 24; y <= 128; y++) {
      for (let x = 22; x <= 134; x++) {
        const dx = (x - cx) * ca + (y - cy) * sa;
        const dy = -(x - cx) * sa + (y - cy) * ca;
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          if (d >= 0.70) {
            // Bold red outer hoop rim in crisp woodcut engraving!
            const shade = clamp(0.32 + (dx / rx) * 0.28 + (dy / ry) * 0.24);
            let col = bayer(x, y) < shade ? 1 : 2;
            // Bright glossy curved upper-left highlight on red rim
            if (dx < -4 && dy < -8 && d > 0.78 && d < 0.90) col = 2;
            // Dark groove edge separating rim and skin
            if (d < 0.74) col = 1;
            tmp[y * N + x] = col;
          } else {
            // Crisp taut pure-white drumhead parchment with subtle inner shadow crescent
            const shadow = (dx < -6 && dy < -4) ? clamp((d - 0.36) * 0.48) : clamp((d - 0.52) * 0.22);
            tmp[y * N + x] = bayer(x, y) < shadow ? 1 : 2;
          }
        }
      }
    }
    commitWithOutline(dst, tmp, 3);

    // Delicate inner concentric tension rim crease on drumhead
    for (let a = 0; a < 360; a += 3) {
      const rad = (a * Math.PI) / 180;
      const lx = Math.cos(rad) * (rx * 0.62);
      const ly = Math.sin(rad) * (ry * 0.62);
      put(dst, cx + lx * ca - ly * sa, cy + lx * sa + ly * ca, (a % 12 < 8) ? 1 : 2);
    }

    // 3. Five sparkling double metallic zill cymbals mounted around the outer rim!
    const zillAngs = [-Math.PI * 0.80, -Math.PI * 0.46, -Math.PI * 0.14, Math.PI * 0.22, Math.PI * 0.56];
    for (let i = 0; i < zillAngs.length; i++) {
      const a = zillAngs[i] + tilt;
      const lx = Math.cos(zillAngs[i]) * (rx * 0.90);
      const ly = Math.sin(zillAngs[i]) * (ry * 0.90);
      const jx = cx + lx * ca - ly * sa;
      const jy = cy + lx * sa + ly * ca;
      drawJinglePair(dst, jx, jy, a, shakeAmt * (i % 2 === 0 ? 1 : -1));
    }

    // Sculpted white pin dots between jingle slots on outer rim
    for (let i = 0; i < zillAngs.length; i++) {
      const aMid = zillAngs[i] + Math.PI * 0.17;
      const lx = Math.cos(aMid) * (rx * 0.83);
      const ly = Math.sin(aMid) * (ry * 0.83);
      const px = cx + lx * ca - ly * sa;
      const py = cy + lx * sa + ly * ca;
      put(dst, px, py, 2);
      put(dst, px + 1, py, 1);
      put(dst, px, py + 1, 1);
    }

    // Ergonomic dark oval finger-grip recess etched near bottom-left lower wall
    const gAng = Math.PI * 0.88;
    const gx = cx + Math.cos(gAng) * 39;
    const gy = cy + Math.sin(gAng) * 35 + 4;
    line(dst, gx - 5, gy - 4, gx + 4, gy + 4, 1, 2.5);
  }

  // Pre-bake 5 crisp rhythmic tilt poses during init so per-frame render runs < 0.25ms!
  const poseBufs = [];
  const tilts = [-0.22, -0.18, -0.14, -0.10, -0.06];
  for (let p = 0; p < tilts.length; p++) {
    const buf = new Uint8Array(N * N);
    renderTambourine(buf, 0, 0, tilts[p], p % 2 === 0 ? 1.5 : -1.5);
    poseBufs.push(buf);
  }

  function blitShift(dst, src, ox, oy) {
    const sx = Math.round(ox), sy = Math.round(oy);
    for (let y = 18; y <= 138; y++) {
      const dy = y + sy;
      if (dy < 5 || dy > N - 6) continue;
      const sRow = y * N;
      const dRow = dy * N;
      for (let x = 18; x <= 138; x++) {
        const v = src[sRow + x];
        if (!v) continue;
        const dx = x + sx;
        if (dx >= 5 && dx <= N - 6) dst[dRow + dx] = v;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    main.fill(0);

    // Energetic brisk "shan-shan!" rhythmic tambourine shake!
    const shake = Math.sin(ph * 6) * 2.8;
    const poseIdx = Math.max(0, Math.min(4, Math.round(Math.sin(ph * 3) * 2 + 2)));
    const ox = shake * 0.9;
    const oy = Math.abs(Math.sin(ph * 3)) * -2.2;

    blitShift(main, poseBufs[poseIdx], ox, oy);

    // Crisp oscillating musical shimmer arcs flanking rim jingles!
    const rTick = (f % 12) < 6;
    const arcR1 = rTick ? 54 : 58;
    for (let a = -2.3; a <= -1.2; a += 0.15) {
      put(main, 78 + ox + Math.cos(a) * arcR1, 78 + oy + Math.sin(a) * (arcR1 * 0.9), 1);
    }
    for (let a = -0.35; a <= 0.65; a += 0.15) {
      put(main, 78 + ox + Math.cos(a) * arcR1, 78 + oy + Math.sin(a) * (arcR1 * 0.9), 1);
    }

    // Sparkling silver jingle bursts!
    const s1 = Math.max(0, Math.sin(ph * 3));
    const s2 = Math.max(0, Math.sin(ph * 3 + Math.PI));
    if (s1 > 0.25) drawSparkle(main, 29, 39, Math.round(s1 * 6));
    if (s2 > 0.25) drawSparkle(main, 127, 45, Math.round(s2 * 5));
    if (s1 > 0.35) drawSparkle(main, 118, 121, Math.round(s1 * 4));

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_hand_tambourine_mono;
},
function(){
const inst_wood_xylophone_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  const frameBuf = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function put(buf, x, y, v) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 5 || xi > N - 6 || yi < 5 || yi > N - 6) return;
    buf[yi * N + xi] = v;
  }

  function line(buf, x0, y0, x1, y1, v, r = 0.7) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(buf, cx + dx, cy + dy, v);
        }
      }
    }
  }

  function commitWithOutline(dst, src, lw) {
    const r2 = lw * lw + 0.35;
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (src[i]) {
          dst[i] = src[i];
          continue;
        }
        let hit = false;
        for (let dy = -lw; dy <= lw && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -lw; dx <= lw; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  function bakeBase() {
    // Sturdy angled wooden tabletop trestle stand rails beneath tone bars
    tmp.fill(0);
    // Front lower angled base apron
    for (let x = 18; x <= 138; x++) {
      const t = (x - 18) / 120;
      const yTop = Math.round(107 - t * 14);
      const yBot = Math.round(123 - t * 12);
      for (let y = yTop; y <= yBot; y++) {
        const shade = 0.58 + (y > yBot - 4 ? 0.26 : 0) + (y % 5 === 0 ? 0.14 : 0);
        tmp[y * N + x] = bayer(x, y) < shade ? 1 : 2;
      }
    }
    // Left & right chunky wooden side support legs
    for (let y = 114; y <= 131; y++) {
      for (let x = 19; x <= 32; x++) tmp[y * N + x] = bayer(x, y) < 0.72 ? 1 : 2;
    }
    for (let y = 104; y <= 122; y++) {
      for (let x = 124; x <= 137; x++) tmp[y * N + x] = bayer(x, y) < 0.72 ? 1 : 2;
    }
    commitWithOutline(frameBuf, tmp, 3);
    // Bright wood edge bevels on front apron
    line(frameBuf, 22, 108, 134, 95, 2, 0.8);

    // Back diagonal wooden resonator rail peeking behind tone bars
    line(frameBuf, 20, 62, 136, 72, 1, 3.6);
    line(frameBuf, 20, 61, 136, 71, 2, 0.9);
  }

  // Distinct tonal texture pattern index (0..7) so the 8 bars visually sing like rainbow keys!
  function barTone(idx, x, y, u, v, flash) {
    if (flash) return 2;
    if (v < 0.14) return 2; // crisp sunlit upper bar bevel
    if (v > 0.86) return 1; // dark bottom edge bevel
    if (idx === 0) return bayer(x, y) < 0.48 ? 1 : 2;
    if (idx === 1) return ((x + y) % 4 === 0) ? 1 : 2;
    if (idx === 2) return bayer(x, y) < 0.18 ? 1 : 2;
    if (idx === 3) return (y % 4 === 0) ? 1 : 2;
    if (idx === 4) return bayer(x, y) < 0.34 ? 1 : 2;
    if (idx === 5) return ((x - y) % 4 === 0) ? 1 : 2;
    if (idx === 6) return bayer(x, y) < 0.62 ? 1 : 2;
    return ((x + y) % 3 === 0) ? 1 : 2;
  }

  function drawToneBar(dst, idx, x, w, yTop, yBot, drop, flash) {
    const yt = Math.round(yTop + drop);
    const yb = Math.round(yBot + drop);
    // Subtle dark drop shadow beneath bar onto wooden trestle
    for (let sx = x + 2; sx <= x + w + 1; sx++) {
      put(dst, sx, yb + 2, 1);
      put(dst, sx, yb + 3, 1);
    }
    for (let py = yt; py <= yb; py++) {
      for (let px = x; px <= x + w; px++) {
        // Rounded corners
        if ((py === yt || py === yb) && (px === x || px === x + w)) continue;
        if (py === yt || py === yb || px === x || px === x + w || px === x + 1 && py === yt + 1) {
          put(dst, px, py, 1);
        } else {
          const u = (px - x) / w;
          const v = (py - yt) / (yb - yt || 1);
          put(dst, px, py, barTone(idx, px, py, u, v, flash));
        }
      }
    }
    // Crisp dark-rimmed top and bottom mounting pin rivets
    const mx = Math.round(x + w * 0.5);
    const p1 = yt + 7, p2 = yb - 7;
    for (const py of [p1, p2]) {
      put(dst, mx, py, 1);
      put(dst, mx + 1, py, 1);
      put(dst, mx, py + 1, 1);
      put(dst, mx + 1, py + 1, 2);
    }
  }

  function drawMallet(dst, hx, hy, cx, cy) {
    // Handle stick angled from outer corner to round bead ball head
    const steps = Math.ceil(Math.hypot(cx - hx, cy - hy) * 1.4);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const x = hx + (cx - hx) * t;
      const y = hy + (cy - hy) * t;
      line(dst, x, y, x, y, 1, 2.2);
      line(dst, x, y - 0.5, x, y - 0.5, 2, 0.7);
    }
    // Round engraved mallet bead head
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 6.8 && d > 4.6) put(dst, cx + dx, cy + dy, 1);
        else if (d <= 4.6) {
          put(dst, cx + dx, cy + dy, (dx < 0 && dy < 0) ? 2 : (bayer(Math.round(cx + dx), Math.round(cy + dy)) < 0.35 ? 1 : 2));
        }
      }
    }
  }

  function drawSparkle(dst, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(dst, x + i, y - 1, 1);
      put(dst, x + i, y + 1, 1);
      put(dst, x - 1, y + i, 1);
      put(dst, x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      put(dst, x + i, y, 2);
      put(dst, x, y + i, 2);
    }
  }

  bakeBase();

  // 8 tone bar X positions descending gracefully left-to-right!
  const bars = [];
  for (let i = 0; i < 8; i++) {
    bars.push({
      x: 20 + i * 14.8,
      w: 12,
      yTop: 50 + i * 2.7,
      yBot: 112 - i * 2.1
    });
  }

  const seq = [0, 3, 1, 5, 2, 6, 4, 7];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const stepF = (f / 6);
    const beatIdx = Math.floor(stepF) % 8;
    const sub = stepF - Math.floor(stepF); // 0..1 within beat
    const targetBar = seq[beatIdx];
    const prevBar = seq[(beatIdx + 7) % 8];

    main.set(frameBuf);

    // Draw all 8 wooden xylophone tone bars with flash & tactile dip on strike!
    for (let i = 0; i < 8; i++) {
      const b = bars[i];
      const struck = (i === targetBar && sub < 0.45);
      const drop = struck ? (1 - sub / 0.45) * 2.2 : 0;
      drawToneBar(main, i, Math.round(b.x), b.w, b.yTop, b.yBot, drop, struck && sub < 0.25);
    }

    // Alternating left and right mallets bouncing crisply across bars!
    const isLeftTurn = (beatIdx % 2 === 0);
    const bCur = bars[targetBar];
    const bPrev = bars[prevBar];
    const curX = bCur.x + bCur.w * 0.5;
    const curY = (bCur.yTop + bCur.yBot) * 0.5;
    const prevX = bPrev.x + bPrev.w * 0.5;
    const prevY = (bPrev.yTop + bPrev.yBot) * 0.5;

    const hitArc = Math.sin(sub * Math.PI);
    const lX = isLeftTurn ? curX : prevX;
    const lY = (isLeftTurn ? curY - hitArc * 10 : prevY - 18 + sub * 8);
    const rX = !isLeftTurn ? curX : prevX;
    const rY = (!isLeftTurn ? curY - hitArc * 10 : prevY - 18 + sub * 8);

    // Draw mallets anchored from upper outer corners
    drawMallet(main, 17, 26, lX, lY);
    drawMallet(main, 138, 28, rX, rY);

    // Sparkling sound star jumping upward cleanly off the struck bar!
    if (sub < 0.72) {
      const rise = sub * 24;
      drawSparkle(main, curX, bCur.yTop - 4 - rise, Math.round((1 - sub / 0.72) * 6));
    }

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_wood_xylophone_mono;
},
function(){
const sport_dodgeball_red_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

  function put(buf, x, y, v) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 5 || xi > N - 6 || yi < 5 || yi > N - 6) return;
    buf[yi * N + xi] = v;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    main.fill(0);

    // Energetic athletic rubber bounce arc with snappy subtle squash-and-stretch!
    const bounce = Math.abs(Math.sin(ph + 0.72)); // start mid-bounce so frame 0 reads round & lively!
    const lift = bounce * 32;
    const squash = bounce < 0.14 ? (1 - bounce / 0.14) * 0.055 : 0;
    const stretch = bounce > 0.25 && bounce < 0.72 ? 0.025 : 0;

    const R = 41.5;
    const rx = R * (1 + squash - stretch * 0.5);
    const ry = R * (1 - squash + stretch);
    const cx = 78;
    const groundY = 136;
    const cy = groundY - 4 - ry - lift;

    // 1. Crisp elliptical halftone ground contact shadow directly below ball
    const shScale = 1.0 - bounce * 0.42;
    const shRx = 34 * shScale;
    const shRy = 7.5 * shScale;
    for (let y = Math.floor(groundY - shRy - 1); y <= Math.ceil(groundY + shRy + 1); y++) {
      for (let x = Math.floor(cx - shRx - 1); x <= Math.ceil(cx + shRx + 1); x++) {
        const dx = (x - cx) / shRx;
        const dy = (y - groundY) / shRy;
        const d = Math.hypot(dx, dy);
        if (d <= 1.0) {
          const density = (1 - d) * (0.78 - bounce * 0.34);
          if (bayer(x, y) < density) put(main, x, y, 1);
        }
      }
    }

    // 2. Real 3D rotating sphere with textured rubber dimples & stitched white seam cross bands!
    const spinY = ph * 2;       // full brisk horizontal rotation per cycle!
    const tiltX = 0.42;         // charming angled tilt so cross seams loop naturally
    const cosY = Math.cos(spinY), sinY = Math.sin(spinY);
    const cosT = Math.cos(tiltX), sinT = Math.sin(tiltX);

    const ix0 = Math.max(5, Math.floor(cx - rx - 4));
    const ix1 = Math.min(N - 6, Math.ceil(cx + rx + 4));
    const iy0 = Math.max(5, Math.floor(cy - ry - 4));
    const iy1 = Math.min(N - 6, Math.ceil(cy + ry + 4));

    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const ux = (x - cx) / rx;
        const uy = (y - cy) / ry;
        const rr2 = ux * ux + uy * uy;
        if (rr2 > 1.0 + 0.145) continue;

        const rr = Math.sqrt(rr2);
        // Bold crisp 3px dark rubber outer silhouette contour
        if (rr > 0.928) {
          put(main, x, y, 1);
          continue;
        }

        const uz = Math.sqrt(Math.max(0, 1 - rr2));
        // Rotate unit normal into ball local coordinates for genuine 3D spinning seam projection!
        const x1 = ux * cosY + uz * sinY;
        const z1 = -ux * sinY + uz * cosY;
        const y2 = uy * cosT - z1 * sinT;
        const z2 = uy * sinT + z1 * cosT;

        // Twin orthogonal great-circle stitched white rubber dodgeball seam bands!
        const seamA = Math.abs(x1);
        const seamB = Math.abs(y2);
        const onWhiteSeam = seamA < 0.088 || seamB < 0.088;
        const onSeamBorder = !onWhiteSeam && (seamA < 0.125 || seamB < 0.125);

        // Classic bright top-left studio lighting over textured red rubber!
        const ndotl = clamp(-0.50 * ux - 0.56 * uy + 0.66 * uz);
        const spec = Math.pow(clamp(-0.42 * ux - 0.50 * uy + 0.76 * uz), 9);

        if (onWhiteSeam) {
          // Crisp pure white stitched seam with subtle shaded underside!
          const sShade = ndotl < 0.24 ? 0.34 : 0.0;
          put(main, x, y, bayer(x, y) < sShade ? 1 : 2);
        } else if (onSeamBorder) {
          put(main, x, y, 1);
        } else {
          // Authentic pebbled red rubber ball shading!
          let shade = clamp(0.84 - ndotl * 0.80);
          // Classic crisp white rubber gloss patch upper-left
          if (spec > 0.52) shade = 0.0;
          else if (spec > 0.30) shade = 0.12;
          // Crisp subtle rim bounce glow along lower-right underside curve
          if (rr > 0.80 && uy > 0.25 && ux > 0.0) shade -= 0.20;
          // Fine rubber pebble halftone grain
          const pebble = ((Math.round(x1 * 18) + Math.round(y2 * 18)) & 1) === 0 ? 0.05 : -0.05;
          shade = clamp(shade + pebble);
          let col = bayer(x, y) < shade ? 1 : 2;
          if (shade > 0.72 && ((x + y) % 3 === 0)) col = 1;
          put(main, x, y, col);
        }
      }
    }

    // Playful motion speed-lines sweeping near top when rising/falling fast!
    if (bounce > 0.35 && bounce < 0.92) {
      const mY = Math.round(cy + ry + 5);
      put(main, 33, mY - 12, 1); put(main, 33, mY - 6, 1);
      put(main, 123, mY - 14, 1); put(main, 123, mY - 7, 1);
    }

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_dodgeball_red_mono;
}
]);
