window.pixelBatch("6851-mono",[
function(){
const wooden_train_whistle_mono = (() => {
  // 四音鳴る木製の汽車笛おもちゃ　12fps・40コマ（木版画・1bitペン画）
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(size, size);
  const out = new Uint32Array(frameImg.data.buffer);
  const INK = 0xff1a1010;   // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);

  function plot(x, y, val) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi <= 151 && yi >= 4 && yi <= 151) buf[yi * size + xi] = val;
  }

  function lineB(x0, y0, x1, y1, val, thick = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    for (let s = 0; s <= steps; s++) {
      const q = s / steps;
      const px = x0 + dx * q, py = y0 + dy * q;
      if (thick <= 1) plot(px, py, val);
      else {
        plot(px, py, val);
        plot(px + 1, py, val);
        plot(px, py + 1, val);
      }
    }
  }

  function fillPoly(pts, fn) {
    let minY = size, maxY = 0, minX = size, maxX = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
    }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      if (y < 4 || y > 151) continue;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b2) => a - b2);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(4, Math.ceil(xs[k]));
        const x1 = Math.min(151, Math.floor(xs[k + 1]));
        for (let x = x0; x <= x1; x++) {
          buf[y * size + x] = fn(x, y, (x - minX) / w, (y - minY) / h);
        }
      }
    }
  }

  function drawSteamCloud(cx, cy, r) {
    const blobs = [[cx, cy, r]];
    if (r > 6.0) {
      blobs.push([cx + r * 0.55, cy + 1.8, r * 0.62]);
      blobs.push([cx - r * 0.45, cy + 2.4, r * 0.55]);
    }
    for (const [bx, by, br] of blobs) {
      const ri = Math.ceil(br + 2);
      for (let oy = -ri; oy <= ri; oy++) {
        for (let ox = -ri; ox <= ri; ox++) {
          if (Math.hypot(ox, oy) <= br + 1.7) plot(bx + ox, by + oy, 2);
        }
      }
    }
    for (const [bx, by, br] of blobs) {
      const ri = Math.ceil(br);
      for (let oy = -ri; oy <= ri; oy++) {
        for (let ox = -ri; ox <= ri; ox++) {
          if (Math.hypot(ox, oy) <= br - 0.15) {
            const yi = Math.round(by + oy), xi = Math.round(bx + ox);
            const ink = oy > br * 0.40 && bayer[yi & 3][xi & 3] < 6.0;
            plot(xi, yi, ink ? 2 : 1);
          }
        }
      }
    }
  }

  function drawNote(x, y, doubleNote) {
    // Bold crisp ink-black musical note with snowy paper-white outer halo!
    const stamp = (px, py, rad) => {
      for (let oy = -rad; oy <= rad; oy++) {
        for (let ox = -rad; ox <= rad; ox++) {
          if (ox * ox + oy * oy <= rad * rad) plot(px + ox, py + oy, 1);
        }
      }
    };
    const drawShape = (inkMode) => {
      const col = inkMode ? 2 : 1;
      const halo = inkMode ? 0 : 2;
      // Head 1
      for (let oy = -1 - halo; oy <= 3 + halo; oy++) {
        for (let ox = -1 - halo; ox <= 4 + halo; ox++) {
          if (Math.hypot((ox - 1.5) / (3.0 + halo), (oy - 1.0) / (2.3 + halo)) <= 1.0) plot(x + ox, y + oy, col);
        }
      }
      // Stem 1
      for (let k = -halo; k <= 12 + halo; k++) {
        for (let w = -halo; w <= 1 + halo; w++) plot(x + 4 + w, y - k, col);
      }
      if (doubleNote) {
        // Head 2
        for (let oy = -3 - halo; oy <= 1 + halo; oy++) {
          for (let ox = 8 - halo; ox <= 13 + halo; ox++) {
            if (Math.hypot((ox - 10.5) / (3.0 + halo), (oy + 1.0) / (2.3 + halo)) <= 1.0) plot(x + ox, y + oy, col);
          }
        }
        // Stem 2
        for (let k = 2 - halo; k <= 14 + halo; k++) {
          for (let w = -halo; w <= 1 + halo; w++) plot(x + 13 + w, y - k, col);
        }
        // Top connecting beam
        for (let i = -halo; i <= 10 + halo; i++) {
          for (let w = -halo; w <= 2 + halo; w++) {
            plot(x + 4 + i, y - 11 - Math.round(i * 0.2) + w, col);
          }
        }
      } else {
        // Single eighth-note flag
        for (let s = 0; s <= 6; s++) {
          const fx = x + 5 + s;
          const fy = y - 12 + Math.round(s * 0.75);
          for (let w = -halo; w <= 2 + halo; w++) plot(fx, fy + w, col);
        }
      }
    };
    void stamp;
    drawShape(false); // white halo
    drawShape(true);  // razor-crisp black note!
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 40 + 40) % 40;
    const ph = t / 40 * Math.PI * 2;
    const bob = Math.sin(ph * 2) > 0.45 ? -2 : 0;
    const oy = 7 + bob;

    buf.fill(0);

    const pTop = (s, w) => [35 + s * 80 + w * 24, 65 + s * 34 - w * 16 + oy];
    const pBot = (s, w) => [35 + s * 80 + w * 24, 90 + s * 34 - w * 16 + oy];

    // 1. Beveled wooden mouthpiece tip jutting up-left
    fillPoly([
      [21, 68 + oy], [46, 56 + oy], [60, 66 + oy], [35, 79 + oy]
    ], (x, y) => bayer[y & 3][x & 3] < 1.2 ? 2 : 1);
    fillPoly([
      [21, 68 + oy], [35, 79 + oy], [35, 90 + oy], [21, 77 + oy]
    ], (x, y) => (bayer[y & 3][x & 3] < 8.5 || (y % 4 === 0)) ? 2 : 1);
    // Air slot slit inside mouthpiece
    lineB(24.5, 70 + oy, 33, 76 + oy, 2, 2);

    // 2. Top sunlit birch face with bold dark painted center band & delicate woodgrain!
    fillPoly([pTop(0, 0), pTop(1, 0), pTop(1, 1), pTop(0, 1)], (x, y) => {
      const s = ((x - 35) * 80 + (y - 65 - oy) * 34) / (80 * 80 + 34 * 34);
      if (s > 0.40 && s < 0.57) {
        // Bold painted waist band (crisp white pin-stripe border + dense ink hatching!)
        if (s < 0.425 || s > 0.545) return 1;
        return (((x + y) % 2 === 0) || bayer[y & 3][x & 3] < 12.5) ? 2 : 1;
      }
      // Subtle elongated birch woodgrain flecks
      const grain = Math.sin(x * 0.11 - y * 0.28) > 0.78;
      return grain ? 2 : (bayer[y & 3][x & 3] < 0.9 ? 2 : 1);
    });

    // 3. Long front-left wooden side face (medium engraved grain shade + dark painted waist band!)
    fillPoly([pTop(0, 0), pTop(1, 0), pBot(1, 0), pBot(0, 0)], (x, y, _u, v) => {
      const s = (x - 35) / 80;
      if (s > 0.40 && s < 0.57) {
        if (s < 0.425 || s > 0.545) return 1;
        return 2; // solid deep dark painted band in shadow!
      }
      if (v < 0.12) return 1; // crisp sunlit bevel rim
      const grain = Math.sin(y * 0.48 + x * 0.06) > 0.52;
      return (grain || bayer[y & 3][x & 3] < 6.0) ? 2 : 1;
    });

    // 4. Right blocked end-cap square face with carved bevel & nail dots
    fillPoly([pTop(1, 0), pTop(1, 1), pBot(1, 1), pBot(1, 0)], (x, y, u, v) => {
      if (u < 0.12 || v < 0.12 || u > 0.88 || v > 0.88) return 2;
      return (((x + y) % 2 === 0) || bayer[y & 3][x & 3] < 10.5) ? 2 : 1;
    });
    // Two tiny dark carved wood nail pins on end-cap
    for (const [nx, ny] of [[129, 98 + oy], [120, 106 + oy]]) {
      plot(nx, ny, 1); plot(nx + 1, ny, 2); plot(nx, ny + 1, 2);
    }

    // 5. Four crisp carved rectangular windway sound holes (the 4 tones!)
    const holePairs = [
      [0.14, 0.20], [0.26, 0.32], [0.64, 0.70], [0.76, 0.82]
    ];
    for (const [s0, s1] of holePairs) {
      fillPoly([
        pTop(s0, 0.22), pTop(s1, 0.22), pTop(s1, 0.78), pTop(s0, 0.78)
      ], () => 2);
      const hp = pTop(s0, 0.22);
      lineB(hp[0] - 2, hp[1] + 1, hp[0] - 2, hp[1] + 7, 1, 1);
    }

    // Crisp dark edge lines along prism ridges
    const c0 = pTop(0, 0), c1 = pTop(1, 0), c2 = pTop(1, 1), c3 = pTop(0, 1);
    lineB(c0[0], c0[1], c1[0], c1[1], 1, 1);
    lineB(c0[0], c0[1] + 2, c1[0], c1[1] + 2, 2, 1);
    lineB(c1[0], c1[1], c2[0], c2[1], 2, 1);
    lineB(c2[0], c2[1], c3[0], c3[1], 2, 1);
    lineB(c3[0], c3[1], c0[0], c0[1], 2, 1);

    // Bold 2.5px hand-inked outer silhouette contour
    const snap = new Uint8Array(buf);
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (snap[i]) continue;
        if (snap[i - 1] || snap[i + 1] || snap[i - size] || snap[i + size] ||
            snap[i - size - 1] || snap[i - size + 1] || snap[i + size - 1] || snap[i + size + 1]) {
          buf[i] = 2;
        }
      }
    }

    // 6. Puffing white train steam clouds rising upward-left ("po-ppo!")
    for (let k = 0; k < 2; k++) {
      const sp = (t / 40 + k * 0.5) % 1;
      const sx = 39 - sp * 9 + Math.sin(sp * Math.PI * 2 + k) * 5.2 + k * 11;
      const sy = 56 - sp * 32;
      const sr = sp < 0.3 ? 4.8 + sp * 15.0 : sp < 0.75 ? 9.3 + (sp - 0.3) * 3.0 : Math.max(2.6, 10.6 - (sp - 0.75) * 29);
      if (sr >= 2.6) drawSteamCloud(sx, sy, sr);
    }

    // 7. Two bouncy musical notes popping joyfully upward from the sound holes!
    const np1 = (t / 40) % 1;
    if (np1 < 0.9) {
      drawNote(Math.round(74 + np1 * 13 + Math.sin(np1 * Math.PI * 2) * 4), Math.round(58 - np1 * 32), false);
    }
    const np2 = (t / 40 + 0.45) % 1;
    if (np2 < 0.88) {
      drawNote(Math.round(101 + np2 * 11 - Math.cos(np2 * Math.PI * 2) * 4), Math.round(67 - np2 * 36), true);
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return wooden_train_whistle_mono;
},
function(){
const brass_wall_sun_crest_mono = (() => {
  // 太陽顔のアンティーク真鍮レリーフ　12fps・40コマ（木版画・1bitペン画）
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(size, size);
  const out = new Uint32Array(frameImg.data.buffer);
  const INK = 0xff1a1010;   // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 77.5, cy = 77.5;
  const medBuf = new Uint8Array(size * size);
  const buf = new Uint8Array(size * size);

  function plot(b, x, y, val) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi <= 151 && yi >= 4 && yi <= 151) b[yi * size + xi] = val;
  }

  function bakeMedallion() {
    const R = 31.2;
    for (let y = Math.floor(cy - R - 2); y <= Math.ceil(cy + R + 2); y++) {
      for (let x = Math.floor(cx - R - 2); x <= Math.ceil(cx + R + 2); x++) {
        const u = (x - cx) / R, v = (y - cy) / R;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const d = Math.sqrt(d2);
          const nz = Math.sqrt(Math.max(0, 1 - d2));
          const lit = -0.45 * u - 0.52 * v + 0.72 * nz;
          let val = 1;
          if (d > 0.93) {
            val = 2; // crisp outer rim engraving
          } else if (d > 0.80) {
            // Beaded decorative antique rim ring!
            const bead = Math.sin(Math.atan2(v, u) * 24);
            val = bead > 0.15 ? 1 : 2;
          } else if (d > 0.75) {
            val = 2; // recessed inner bead groove
          } else {
            // Domed hammered brass face shading
            const hammer = Math.sin(x * 0.45 + y * 0.25) * 0.4 + Math.cos(y * 0.5 - x * 0.2) * 0.4;
            const dens = Math.max(0, (0.85 - lit) * 10.5 + hammer);
            val = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
          medBuf[y * size + x] = val;
        }
      }
    }

    // Serene carved classical sun face relief!
    // Raised bright cheekbones catching warm light
    for (let dx = -4; dx <= 4; dx++) {
      plot(medBuf, cx - 12 + dx, cy + 5, 1);
      plot(medBuf, cx - 12 + dx, cy + 6, 1);
      plot(medBuf, cx + 12 + dx, cy + 5, 1);
    }

    // Gentle arched brow ridges
    for (let dx = -7; dx <= 7; dx++) {
      const by = cy - 9.0 + (dx * dx) * 0.068;
      plot(medBuf, cx - 10.5 + dx, by, 2);
      plot(medBuf, cx - 10.5 + dx, by + 1, 2);
      plot(medBuf, cx + 10.5 + dx, by, 2);
      plot(medBuf, cx + 10.5 + dx, by + 1, 2);
      plot(medBuf, cx - 10.5 + dx, by - 2, 1);
      plot(medBuf, cx + 10.5 + dx, by - 2, 1);
    }

    // Calm serene half-closed smiling eyes
    for (let dx = -5; dx <= 5; dx++) {
      const ey = cy - 2.6 + Math.abs(dx) * 0.30;
      plot(medBuf, cx - 10.5 + dx, ey, 2);
      plot(medBuf, cx - 10.5 + dx, ey + 1, 2);
      plot(medBuf, cx + 10.5 + dx, ey, 2);
      plot(medBuf, cx + 10.5 + dx, ey + 1, 2);
    }
    plot(medBuf, cx - 10.5, cy + 0.5, 1);
    plot(medBuf, cx + 10.5, cy + 0.5, 1);

    // Sculpted classical nose bridge (bright left ridge, crisp dark shadow side)
    for (let dy = -7; dy <= 5; dy++) {
      plot(medBuf, cx - 1, cy + dy, 1);
      plot(medBuf, cx, cy + dy, 1);
      plot(medBuf, cx + 1, cy + dy, 2);
      plot(medBuf, cx + 2, cy + dy, 2);
    }
    plot(medBuf, cx - 3, cy + 5, 2);
    plot(medBuf, cx - 2, cy + 5.5, 2);
    plot(medBuf, cx + 3, cy + 5, 2);
    plot(medBuf, cx, cy + 6.5, 2);
    plot(medBuf, cx + 1, cy + 6.5, 2);

    // Peaceful warm subtle smile
    for (let dx = -7; dx <= 7; dx++) {
      const my = cy + 14.0 - (dx * dx) * 0.062;
      plot(medBuf, cx + dx, my, 2);
      plot(medBuf, cx + dx, my + 1, 2);
      if (Math.abs(dx) <= 5) plot(medBuf, cx + dx, my + 2.5, 1);
    }
  }

  bakeMedallion();

  function sparkle(px, py, r) {
    for (let i = -r - 2; i <= r + 2; i++) {
      plot(buf, px + i, py, 2);
      plot(buf, px, py + i, 2);
      plot(buf, px + i, py - 1, 2);
      plot(buf, px + i, py + 1, 2);
      plot(buf, px - 1, py + i, 2);
      plot(buf, px + 1, py + i, 2);
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(buf, px + i, py, 1);
      plot(buf, px, py + i, 1);
    }
    plot(buf, px, py, 1);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 40 + 40) % 40;
    const gleamAng = (t / 40) * Math.PI * 2;
    buf.fill(0);

    // 1. 16 alternating sculpted Renaissance woodcut rays (8 straight dagger + 8 wavy flame!)
    for (let rIdx = 0; rIdx < 16; rIdx++) {
      const baseAng = rIdx * Math.PI / 8;
      const isStraight = (rIdx & 1) === 0;
      const rayLen = isStraight ? 63.0 : 59.5;
      const dAng = Math.cos(baseAng - gleamAng);
      const litBoost = dAng > 0.60 ? 2 : dAng > 0.12 ? 1 : 0;

      const steps = 68;
      for (let s = 0; s <= steps; s++) {
        const p = s / steps;
        const rad = 25.0 + p * (rayLen - 25.0);
        const waveOff = isStraight ? 0 : Math.sin(p * Math.PI * 2.5) * (0.14 * (1 - p * 0.45));
        const ang = baseAng + waveOff;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const tx = -sa, ty = ca;
        const halfW = (1 - p) * (isStraight ? 7.8 : 7.0) + 1.1;
        for (let w = -halfW; w <= halfW; w += 0.75) {
          const px = Math.round(cx + ca * rad + tx * w);
          const py = Math.round(cy + sa * rad + ty * w);
          if (px < 5 || px > 150 || py < 5 || py > 150) continue;
          const isEdge = Math.abs(w) > halfW - 1.5;
          const litHalf = w < -0.2;
          let val = 1;
          if (isEdge) {
            val = 2; // razor-crisp dark contour along every ray edge
          } else if (litHalf) {
            // Sunlit raised half: crisp bright white, subtle stipple only when away from gleam
            val = litBoost >= 1 ? 1 : (bayer[py & 3][px & 3] < 2.2 ? 2 : 1);
          } else {
            // Shadow half of ray ridge: fine engraved lines softening when gleam passes!
            const dens = litBoost === 2 ? 4.5 : litBoost === 1 ? 8.5 : 13.0;
            val = ((Math.round(rad) % 2 === 0 && litBoost === 0) || bayer[py & 3][px & 3] < dens) ? 2 : 1;
          }
          buf[py * size + px] = val;
        }
      }
    }

    // Composite central domed sun medallion cleanly on top of ray roots
    for (let i = 0; i < medBuf.length; i++) {
      if (medBuf[i]) buf[i] = medBuf[i];
    }

    // Crisp outer 2px ink contour around outer tips
    const snap = new Uint8Array(buf);
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (snap[i]) continue;
        if (snap[i - 1] || snap[i + 1] || snap[i - size] || snap[i + size]) buf[i] = 2;
      }
    }

    // Alternating crisp black-haloed diamond sparkles flashing on ray tips
    const sparkIdxA = Math.floor(t / 5) % 8;
    const angA = sparkIdxA * Math.PI / 4;
    sparkle(Math.round(cx + Math.cos(angA) * 58), Math.round(cy + Math.sin(angA) * 58), (t % 5 < 3) ? 6 : 4);

    const sparkIdxB = (sparkIdxA + 4) % 8;
    const angB = sparkIdxB * Math.PI / 4 + Math.PI / 8;
    sparkle(Math.round(cx + Math.cos(angB) * 55), Math.round(cy + Math.sin(angB) * 55), ((t + 2) % 5 < 3) ? 5 : 4);

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return brass_wall_sun_crest_mono;
},
function(){
const wooden_bongo_drum_pair_mono = (() => {
  // 大小二連の温かな木製ボンゴ　12fps・32コマ（木版画・1bitペン画）
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(size, size);
  const out = new Uint32Array(frameImg.data.buffer);
  const INK = 0xff1a1010;   // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);

  function plot(x, y, val) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi <= 151 && yi >= 4 && yi <= 151) buf[yi * size + xi] = val;
  }

  function lineB(x0, y0, x1, y1, val, thick = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    for (let s = 0; s <= steps; s++) {
      const q = s / steps;
      const px = x0 + dx * q, py = y0 + dy * q;
      if (thick <= 1) plot(px, py, val);
      else {
        plot(px, py, val);
        plot(px + 1, py, val);
        plot(px, py + 1, val);
      }
    }
  }

  function drawDrum(cx, cyTop, rTop, rBot, h, hit) {
    const sq = hit * 3.0;
    const topY = cyTop + sq * 0.55;
    const botY = cyTop + h;

    // 1. Curved honey-oak wooden stave shell
    for (let y = Math.round(topY); y <= Math.round(botY); y++) {
      const p = (y - topY) / Math.max(1, botY - topY);
      const bulge = Math.sin(p * Math.PI) * 2.4;
      const hw = rTop + (rBot - rTop) * p + bulge;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        if (x < 4 || x > 151 || y < 4 || y > 151) continue;
        const u = (x - cx) / hw;
        const stave = Math.abs(Math.sin(u * Math.PI * 3.0)) < 0.085;
        let val = 1;
        if (Math.abs(u) > 0.94 || (stave && p > 0.14 && p < 0.90)) {
          val = 2; // crisp wood stave join lines!
        } else if (p > 0.87) {
          val = (((x + y) % 2 === 0) || bayer[y & 3][x & 3] < 12) ? 2 : 1;
        } else if (u < -0.58) {
          val = 1; // sunlit left oak stave
        } else if (u < -0.18) {
          val = bayer[y & 3][x & 3] < 3.0 ? 2 : 1;
        } else if (u > 0.58) {
          val = (((x + y) % 2 === 0) || ((x - y) % 3 === 0)) ? 2 : 1; // deep shadow stave
        } else {
          val = bayer[y & 3][x & 3] < (4.2 + u * 8.5) ? 2 : 1;
        }
        buf[y * size + x] = val;
      }
    }

    // Curved dark bottom rim cap
    for (let y = Math.round(botY - 6); y <= Math.round(botY + 6); y++) {
      for (let x = Math.floor(cx - rBot - 1); x <= Math.ceil(cx + rBot + 1); x++) {
        const u = (x - cx) / rBot;
        const v = (y - botY) / 5.8;
        if (u * u + v * v <= 1.0 && v > -0.1) {
          buf[y * size + x] = (v > 0.45 || u > 0.2 || ((x + y) % 2 === 0)) ? 2 : 1;
        }
      }
    }

    // 2. Vertical brushed steel tuning lug rods + tension nuts
    for (let a = -0.82; a <= 0.82; a += 0.54) {
      const lxTop = cx + Math.sin(a) * (rTop + 1.4);
      const lxBot = cx + Math.sin(a) * (rBot + 2.2);
      lineB(lxTop - 1, topY + 5, lxBot - 1, botY - 8, 2, 1);
      lineB(lxTop, topY + 5, lxBot, botY - 8, 1, 1);
      lineB(lxTop + 1, topY + 5, lxBot + 1, botY - 8, 2, 1);
      // Tension nut collar
      for (let oy = -3; oy <= 3; oy++) {
        for (let ox = -3; ox <= 3; ox++) {
          const d = Math.hypot(ox, oy);
          if (d <= 2.8) plot(lxBot + ox, botY - 8 + oy, (d > 1.7 || ox > 0.8) ? 2 : 1);
        }
      }
    }

    // 3. Gleaming chrome counter-hoop rim wrapping drum top!
    for (let y = Math.round(topY - rTop * 0.45 - 3); y <= Math.round(topY + rTop * 0.45 + 6); y++) {
      for (let x = Math.floor(cx - rTop - 4); x <= Math.ceil(cx + rTop + 4); x++) {
        const u = (x - cx) / (rTop + 3.0);
        const v = (y - (topY + 4.0)) / (rTop * 0.42 + 2.2);
        const d = Math.hypot(u, v);
        if (d <= 1.0 && d > 0.72) {
          // Crisp shiny metal alternating light/dark sheen
          const sheen = (u < -0.15 && v > -0.1) || (u > -0.7 && u < -0.3 && v < 0);
          buf[y * size + x] = (d > 0.92 || (!sheen && bayer[y & 3][x & 3] < 9.5)) ? 2 : 1;
        }
      }
    }
    for (let y = Math.round(topY - rTop * 0.45 - 2); y <= Math.round(topY + rTop * 0.45 + 2); y++) {
      for (let x = Math.floor(cx - rTop - 3); x <= Math.ceil(cx + rTop + 3); x++) {
        const u = (x - cx) / (rTop + 2.2);
        const v = (y - topY) / (rTop * 0.40);
        const d = Math.hypot(u, v);
        if (d <= 1.0) {
          buf[y * size + x] = (d > 0.92 || (u > 0.35 && v > 0.05 && d > 0.78)) ? 2 : 1;
        }
      }
    }

    // 4. Taut natural ivory rawhide drumhead (bounces downward when struck!)
    const hitRing = hit > 0.15;
    for (let y = Math.round(topY - rTop * 0.38); y <= Math.round(topY + rTop * 0.38 + 4); y++) {
      for (let x = Math.floor(cx - rTop + 1); x <= Math.ceil(cx + rTop - 1); x++) {
        const u = (x - cx) / (rTop - 2.6);
        const v = (y - (topY - 0.4 + sq * 0.5)) / (rTop * 0.34);
        const d = Math.hypot(u, v);
        if (d <= 1.0) {
          let val = 1;
          if (d > 0.90) val = 2; // crisp rim shadow crease
          else if (hitRing && d < 0.70 && d > 0.56) val = 2; // impact vibration ring!
          else if (d > 0.74 || v > 0.45) val = bayer[y & 3][x & 3] < 3.6 ? 2 : 1;
          buf[y * size + x] = val;
        }
      }
    }
  }

  function soundPip(px, py, r) {
    const ri = Math.ceil(r + 1.5);
    for (let oy = -ri; oy <= ri; oy++) {
      for (let ox = -ri; ox <= ri; ox++) {
        const d = Math.hypot(ox, oy);
        if (d <= r + 1.5) plot(px + ox, py + oy, d > r - 0.4 ? 2 : 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 32 + 32) % 32;
    const leftHit = t < 8 ? Math.sin(t / 8 * Math.PI) : 0;
    const rightHit = (t >= 16 && t < 24) ? Math.sin((t - 16) / 8 * Math.PI) : 0;

    buf.fill(0);

    // 1. Central carved wooden connecting bridge block + chrome bolt
    for (let y = 85; y <= 107; y++) {
      for (let x = 59; x <= 90; x++) {
        const val = (y <= 87 || y >= 105) ? 2 : (y < 92 ? 1 : (((x + y) % 2 === 0) ? 2 : 1));
        buf[y * size + x] = val;
      }
    }
    for (let oy = -4; oy <= 4; oy++) {
      for (let ox = -4; ox <= 4; ox++) {
        const d = Math.hypot(ox, oy);
        if (d <= 3.8) plot(74 + ox, 96 + oy, (d > 2.4 || ox > 1) ? 2 : 1);
      }
    }

    // 2. Larger right drum (hembra) slightly lower-right
    drawDrum(106.0, 71.0, 31.0, 25.0, 53.0, rightHit);

    // 3. Smaller left drum (macho) slightly higher-left
    drawDrum(47.0, 76.0, 24.5, 19.5, 48.0, leftHit);

    // Crisp outer 2px ink contour around drum pair
    const snap = new Uint8Array(buf);
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (snap[i]) continue;
        if (snap[i - 1] || snap[i + 1] || snap[i - size] || snap[i + size] ||
            (y > 95 && (snap[i - size - 1] || snap[i - size + 1]))) {
          buf[i] = 2;
        }
      }
    }

    // 4. Lively sound pop burst pips ("pon! pon!") above struck drum!
    if (t < 13) {
      const p = t / 12;
      const sx = 47.0, sy = 60.0;
      for (let k = -1; k <= 1; k++) {
        const ang = -Math.PI * 0.5 + k * 0.72;
        const rad = 14.0 + p * 25.0;
        soundPip(sx + Math.cos(ang) * rad, sy + Math.sin(ang) * rad, p < 0.55 ? 3.2 : 2.1);
      }
      if (t < 7) {
        soundPip(sx - 11 - p * 4, sy - 4 - p * 4, 2.0);
        soundPip(sx + 11 + p * 4, sy - 4 - p * 4, 2.0);
      }
    }
    if (t >= 16 && t < 29) {
      const p = (t - 16) / 12;
      const sx = 106.0, sy = 55.0;
      for (let k = -1; k <= 1; k++) {
        const ang = -Math.PI * 0.5 + k * 0.72;
        const rad = 15.0 + p * 26.0;
        soundPip(sx + Math.cos(ang) * rad, sy + Math.sin(ang) * rad, p < 0.55 ? 3.4 : 2.2);
      }
      if (t < 23) {
        soundPip(sx - 13 - p * 4, sy - 4 - p * 4, 2.0);
        soundPip(sx + 13 + p * 4, sy - 4 - p * 4, 2.0);
      }
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return wooden_bongo_drum_pair_mono;
},
function(){
const woven_reed_mat_roll_mono = (() => {
  // い草香る丸めたゴザ素材　12fps・36コマ（木版画・1bitペン画）
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(size, size);
  const out = new Uint32Array(frameImg.data.buffer);
  const INK = 0xff1a1010;   // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(size * size);

  function plot(x, y, val) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi <= 151 && yi >= 4 && yi <= 151) buf[yi * size + xi] = val;
  }

  function sparkle(px, py, r) {
    for (let i = -r - 2; i <= r + 2; i++) {
      plot(px + i, py, 2);
      plot(px, py + i, 2);
      plot(px + i, py - 1, 2);
      plot(px + i, py + 1, 2);
      plot(px - 1, py + i, 2);
      plot(px + 1, py + i, 2);
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(px + i, py, 1);
      plot(px, py + i, 1);
    }
    plot(px, py, 1);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const sheenPos = -18 + (t / 35) * 170;
    const bounce = Math.sin(ph * 2) * 3.8;

    buf.fill(0);

    // 1. Short loosely unfurled mat flap resting lower-right, gently springing!
    for (let u = 0; u <= 58; u += 0.5) {
      const p = u / 58;
      const fx = 62 + u * 1.15;
      const fyBase = 109 + u * 0.30 - Math.sin(p * Math.PI) * 2.6 + p * p * bounce;
      for (let v = 0; v <= 26; v += 0.5) {
        const px = Math.round(fx + v * 0.74);
        const py = Math.round(fyBase - v * 0.68);
        if (px < 5 || px > 150 || py < 5 || py > 150) continue;
        const isBorder = v <= 4.8 || u >= 50.5;
        let val = 1;
        if (isBorder) {
          // Dark geometric patterned cloth border tape (heri)
          const brocade = ((Math.round(u * 0.6) + Math.round(v * 0.6)) % 4 === 0);
          val = brocade && v > 1.2 && u < 56 ? 1 : 2;
        } else {
          const weave = ((Math.round(u * 0.5) + Math.round(v * 0.9)) % 3 === 0);
          const inSheen = Math.abs((u + v) - sheenPos * 0.50) < 7.5;
          if (p < 0.22) val = 2; // roll cast shadow
          else if (inSheen) val = 1;
          else val = weave ? 2 : (bayer[py & 3][px & 3] < 3.5 ? 2 : 1);
        }
        buf[py * size + px] = val;
        if (v < 0.6 || u > 57.4) {
          plot(px, py + 2, 2);
          plot(px, py + 3, 2);
        }
      }
    }

    // 2. Diagonal rolled woven igusa rush cylinder running boldly lower-left -> upper-right!
    const ax = 39.0, ay = 101.0;
    const bx = 119.0, by = 50.0;
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    const R = 27.5;

    for (let s = 0; s <= len; s += 0.45) {
      const p = s / len;
      const isLeftHeri = p < 0.14;
      const isRightHeri = p > 0.86;
      const inSheen = Math.abs(s - sheenPos) < 10.5;
      const inSheenCore = Math.abs(s - sheenPos) < 4.5;
      for (let w = -R; w <= R; w += 0.45) {
        const px = Math.round(ax + ux * s + nx * w);
        const py = Math.round(ay + uy * s + ny * w);
        if (px < 5 || px > 150 || py < 5 || py > 150) continue;
        const nw = w / R;
        let val = 1;

        if (isLeftHeri || isRightHeri) {
          // Bold dark traditional brocade heri tape wrapping ends
          if (Math.abs(s - len * 0.14) < 1.5 || Math.abs(s - len * 0.86) < 1.5) {
            val = 2;
          } else {
            const pat = ((Math.round(w * 0.45) + Math.round(s * 0.45)) & 3) === 0 &&
                        ((Math.round(w * 0.45) - Math.round(s * 0.45)) & 1) === 0;
            if (nw < -0.52) val = pat ? 1 : (bayer[py & 3][px & 3] < 9.5 ? 2 : 1);
            else if (nw > 0.42) val = 2;
            else val = pat ? 1 : 2;
          }
        } else {
          // Fine rhythmic woven igusa rush ribs curving around circumference!
          const rib = Math.sin(w * 1.15);
          const cross = ((Math.round(s * 0.48) + Math.round(w * 0.55)) & 1) === 0;
          if (inSheenCore && nw < 0.18) {
            val = 1; // bright crisp rush luster band
          } else if (inSheen && nw < 0.35) {
            val = rib > 0.35 ? 2 : 1;
          } else if (nw < -0.55) {
            val = rib > 0.4 ? 2 : 1;
          } else if (nw < -0.10) {
            val = (rib > 0.25 && cross) ? 2 : (bayer[py & 3][px & 3] < 3.6 ? 2 : 1);
          } else if (nw < 0.38) {
            val = (rib > 0.15 || bayer[py & 3][xMod(px)] < 6.8) ? 2 : 1;
          } else if (nw < 0.72) {
            val = (rib > 0.0 || cross || bayer[py & 3][px & 3] < 10.5) ? 2 : 1;
          } else {
            val = (rib > -0.25 || bayer[py & 3][px & 3] < 13.0) ? 2 : 1;
          }
        }
        buf[py * size + px] = val;
      }
    }

    // 3. Detailed concentric spiral cross-section on front-left open roll end!
    const ecx = 39.0, ecy = 101.0;
    for (let j = -30; j <= 30; j++) {
      for (let i = -26; i <= 26; i++) {
        const u = i / 22.8;
        const v = j / 27.5;
        const r = Math.hypot(u, v);
        if (r <= 1.0) {
          const ang = Math.atan2(v, u);
          const spiral = ((r * 4.5 + ang / (Math.PI * 2)) % 1 + 1) % 1;
          let val = 1;
          if (r > 0.87) val = 2; // thick dark outer heri cuff rim
          else if (r < 0.20) val = r < 0.11 ? 2 : 1; // dark core tube hollow
          else if (spiral < 0.30) val = 2; // razor-crisp spiral coil ring!
          else val = (v > 0.25 && bayer[(Math.round(ecy) + j) & 3][(Math.round(ecx) + i) & 3] < 3.5) ? 2 : 1;
          plot(ecx + i, ecy + j, val);
        }
      }
    }

    // Crisp outer 2px ink contour around mat roll silhouette
    const snap = new Uint8Array(buf);
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (snap[i]) continue;
        if (snap[i - 1] || snap[i + 1] || snap[i - size] || snap[i + size] ||
            snap[i - size - 1] || snap[i - size + 1] || snap[i + size - 1] || snap[i + size + 1]) {
          buf[i] = 2;
        }
      }
    }

    // Crisp black-haloed diamond sparkles flashing fresh rush luster
    if (t >= 18 && t <= 30) {
      sparkle(116, 30, (t >= 22 && t <= 26) ? 7 : 5);
    }
    if (t >= 6 && t <= 16) {
      sparkle(56, 48, 5);
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };

  function xMod(x) { return x & 3; }
})();
return woven_reed_mat_roll_mono;
},
function(){
const wooden_shoe_brush_tin_mono = (() => {
  // 靴磨きブラシと丸い黒ワックス缶　12fps・36コマ（木版画・1bitペン画）
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(size, size);
  const out = new Uint32Array(frameImg.data.buffer);
  const INK = 0xff1a1010;   // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const staticBuf = new Uint8Array(size * size);
  const buf = new Uint8Array(size * size);
  const tcx = 93.0, tcy = 109.0;

  function plot(b, x, y, val) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi <= 151 && yi >= 4 && yi <= 151) b[yi * size + xi] = val;
  }

  function bakeTin() {
    // 1. Propped-open vintage round brass & navy polish tin lid behind-left
    const lcx = 49.0, lcy = 98.0;
    for (let y = 70; y <= 126; y++) {
      for (let x = 20; x <= 78; x++) {
        const u = (x - lcx) / 26.8;
        const v = (y - lcy) / 25.0;
        const d = Math.hypot(u, v);
        if (d <= 1.0) {
          let val = 1;
          if (d > 0.90) {
            val = 2; // crisp outer rim
          } else if (d > 0.72) {
            // Shiny beveled brass rim edge
            val = (u + v < 0.05) ? 1 : (((x + y) % 2 === 0) ? 2 : 1);
          } else if (Math.abs(v) < 0.25) {
            // Bold bright vintage emblem ribbon across lid center!
            val = (Math.abs(v) > 0.19 || (Math.abs(v) < 0.04 && Math.abs(u) < 0.56)) ? 2 : 1;
          } else {
            // Dark engraved navy center disc!
            val = (u < -0.15 && v < -0.15) ? (bayer[y & 3][x & 3] < 10.5 ? 2 : 1) : (((x + y) % 2 === 0) || bayer[y & 3][x & 3] < 13.5 ? 2 : 1);
          }
          staticBuf[y * size + x] = val;
        }
      }
    }

    // 2. Round shallow fluted brass polish tin base cylinder
    for (let y = 109; y <= 125; y++) {
      const p = (y - 109) / 16.0;
      const rx = 36.2 - p * 0.8;
      const ry = 16.6 - p * 0.5;
      for (let x = Math.floor(tcx - rx); x <= Math.ceil(tcx + rx); x++) {
        const u = (x - tcx) / rx;
        const v = (y - (109 + p * 15.0)) / ry;
        if (u * u + v * v <= 1.0) {
          let val = 2;
          if (u > -0.72 && u < -0.34) val = 1; // crisp vertical metallic shine band
          else if (u > 0.50 || v > 0.72) val = 2;
          else val = (x % 3 === 0 || bayer[y & 3][x & 3] < 8.5) ? 2 : 1;
          staticBuf[y * size + x] = val;
        }
      }
    }

    // Crisp rolled brass rim lip around open top
    for (let y = 90; y <= 128; y++) {
      for (let x = 55; x <= 132; x++) {
        const u = (x - tcx) / 36.8;
        const v = (y - tcy) / 17.2;
        const d = Math.hypot(u, v);
        if (d <= 1.0 && d > 0.78) {
          staticBuf[y * size + x] = (d > 0.94 || (u > 0.35 && v > 0.05)) ? 2 : 1;
        }
      }
    }
  }

  bakeTin();

  function sparkle(px, py, r) {
    for (let i = -r - 2; i <= r + 2; i++) {
      plot(buf, px + i, py, 2);
      plot(buf, px, py + i, 2);
      plot(buf, px + i, py - 1, 2);
      plot(buf, px + i, py + 1, 2);
      plot(buf, px - 1, py + i, 2);
      plot(buf, px + 1, py + i, 2);
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(buf, px + i, py, 1);
      plot(buf, px, py + i, 1);
    }
    plot(buf, px, py, 1);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const glide = Math.sin(ph) * 11.2;
    const glintPos = -1.0 + (t / 35) * 2.2;

    buf.set(staticBuf);

    // Mirror-glossy obsidian black shoe wax pool with razor-sharp sweeping white glare!
    for (let y = 95; y <= 124; y++) {
      for (let x = 60; x <= 126; x++) {
        const u = (x - tcx) / 30.8;
        const v = (y - (tcy + 0.8)) / 13.0;
        const d = Math.hypot(u, v);
        if (d <= 1.0) {
          const dSheen = Math.abs((u * 0.9 + v * 0.5) - glintPos);
          const dRimSheen = Math.abs((u * 0.7 + v * 0.8) + 0.42);
          let val = 2; // rich solid mirror-black obsidian shoe wax!
          if (dSheen < 0.14) val = 1;
          else if (dSheen < 0.25 && ((x + y) & 1) === 0) val = 1;
          else if (dRimSheen < 0.09 && u < 0.15 && v < 0.15) val = 1; // crisp curved gloss arc on frame 0
          else if (u < -0.45 && v < -0.2 && d > 0.70) val = 1; // rim catch-light
          buf[y * size + x] = val;
        }
      }
    }

    // Ergonomic wooden horsehair shoe brush gliding left & right above tin!
    const bx = 77.5 + glide;
    const by = 48.0 + Math.abs(Math.cos(ph)) * 2.4;

    // Dense combed dark horsehair bristle tufts flexing subtly during glide
    for (let i = -35; i <= 35; i++) {
      const p = i / 35;
      const tuftLen = 20.0;
      const wobble = Math.cos(ph) * (p * 1.4);
      for (let k = 0; k <= tuftLen; k++) {
        const px = bx + i + wobble * (k / tuftLen);
        const py = by + 16.5 + k;
        const hairBand = (Math.abs(Math.round(i)) % 3 === 0);
        let val = 2;
        if (k < 3 || k > tuftLen - 2) val = 2;
        else if (i < -10) val = hairBand ? 2 : 1; // crisp sunlit left bristle sheen
        else if (i > 22) val = (hairBand && (k % 2 === 0)) ? 1 : 2;
        else val = hairBand ? 1 : ((Math.round(i) + Math.round(k)) % 4 === 0 ? 1 : 2);
        plot(buf, px, py, val);
      }
    }

    // Contoured rounded beechwood brush back block (with waisted side grip groove!)
    for (let y = -15; y <= 15; y++) {
      const v = y / 15.0;
      const hw = 41.2 - Math.abs(v) * 3.0 - (y >= 0 && y <= 6 ? 2.8 : 0);
      for (let x = Math.round(-hw); x <= Math.round(hw); x++) {
        const u = x / hw;
        const grain = Math.sin(x * 0.16 + y * 0.42) > 0.62;
        let val = 1;
        if (y >= 11) val = (u < -0.25 && x % 4 === 0) ? 1 : 2; // crisp ferrule base rim
        else if (y >= 4 && y <= 7) {
          // Ergonomic carved finger-grip groove shadow band!
          val = (Math.abs(u) > 0.80 || bayer[(Math.round(by) + y) & 3][(Math.round(bx) + x) & 3] < 7.0) ? 2 : 1;
        } else if (y <= -8) {
          val = 1; // sunlit top beechwood bevel!
        } else if (u > 0.62) {
          val = bayer[(Math.round(by) + y) & 3][(Math.round(bx) + x) & 3] < 8.5 ? 2 : 1;
        } else if (grain && u > -0.45) {
          val = 2;
        } else {
          val = bayer[(Math.round(by) + y) & 3][(Math.round(bx) + x) & 3] < 1.5 + Math.max(0, u) * 3.0 ? 2 : 1;
        }
        plot(buf, bx + x, by + y, val);
      }
    }

    // Crisp outer 2px ink contour around whole scene (tin, lid, brush)
    const snap = new Uint8Array(buf);
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (snap[i]) continue;
        if (snap[i - 1] || snap[i + 1] || snap[i - size] || snap[i + size] ||
            snap[i - size - 1] || snap[i - size + 1] || snap[i + size - 1] || snap[i + size + 1]) {
          buf[i] = 2;
        }
      }
    }

    // Sparkles flashing on mirror-black wax + crisp motion ticks next to bristles
    if (t >= 12 && t <= 24) {
      sparkle(Math.round(tcx + 9), Math.round(tcy + 1), (t >= 16 && t <= 20) ? 7 : 5);
    }
    if (t >= 26 && t <= 34) {
      sparkle(Math.round(tcx - 11), Math.round(tcy - 1), 5);
    }
    const dir = Math.cos(ph) >= 0 ? -1 : 1;
    for (const [ox, oy] of [[dir * 42, 27], [dir * 46, 25]]) {
      const tx = Math.round(bx + ox), ty = Math.round(by + oy);
      plot(buf, tx - 1, ty, 2); plot(buf, tx + 1, ty, 2);
      plot(buf, tx, ty - 1, 2); plot(buf, tx, ty + 1, 2);
      plot(buf, tx, ty, 1);
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return wooden_shoe_brush_tin_mono;
},
function(){
const emerald_wind_dash_fx_mono = (() => {
  // 疾走する翡翠色の風加速ライン　12fps・24コマ
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const buf = new Uint8Array(sz * sz); // 0=empty, 1=white, 2=black

  function pset(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 6 || xi >= sz - 6 || yi < 6 || yi >= sz - 6) return;
    buf[yi * sz + xi] = v;
  }

  function disc(cx, cy, r, v) {
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        if (dx * dx + dy * dy <= r2) pset(x, y, v);
      }
    }
  }

  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r - 2; d <= r + 2; d++) {
      pset(xi + d, yi, 2);
      pset(xi, yi + d, 2);
    }
    for (let oy = -r; oy <= r; oy++) {
      for (let ox = -r; ox <= r; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= Math.max(2, Math.floor(r * 0.55) + 1)) {
          pset(xi + ox, yi + oy, 2);
        }
      }
    }
    for (let d = -r; d <= r; d++) {
      pset(xi + d, yi, 1);
      pset(xi, yi + d, 1);
    }
    if (r >= 4) {
      pset(xi - 1, yi - 1, 1);
      pset(xi + 1, yi - 1, 1);
      pset(xi - 1, yi + 1, 1);
      pset(xi + 1, yi + 1, 1);
    }
  }

  function engraveRibbon(pts, halfWFn, shift, ph, toneBias) {
    const steps = 148;
    const p0 = pts[0], p1 = pts[1], p2 = pts[2], p3 = pts[3];
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const m = 1 - u;
      const x = m * m * m * p0[0] + 3 * m * m * u * p1[0] + 3 * m * u * u * p2[0] + u * u * u * p3[0];
      const y = m * m * m * p0[1] + 3 * m * m * u * p1[1] + 3 * m * u * u * p2[1] + u * u * u * p3[1];
      const dx = 3 * m * m * (p1[0] - p0[0]) + 6 * m * u * (p2[0] - p1[0]) + 3 * u * u * (p3[0] - p2[0]);
      const dy = 3 * m * m * (p1[1] - p0[1]) + 6 * m * u * (p2[1] - p1[1]) + 3 * u * u * (p3[1] - p2[1]);
      const len = Math.hypot(dx, dy) || 1;
      const tx = dx / len, ty = dy / len;
      const nx = -ty, ny = tx;
      const hw = halfWFn(u);
      if (hw < 0.8) continue;

      const rr = Math.ceil(hw + 0.6);
      const wave = Math.sin(u * 8.0 - ph * 1.0 + shift) * 0.16;
      for (let oy = -rr; oy <= rr; oy++) {
        for (let ox = -rr; ox <= rr; ox++) {
          const along = ox * tx + oy * ty;
          if (Math.abs(along) > 1.35) continue;
          const proj = ox * nx + oy * ny;
          const v = proj / hw; // -1 upper edge .. +1 lower edge
          if (Math.abs(v) > 1.0) continue;

          const xi = Math.round(x + ox), yi = Math.round(y + oy);
          if (xi < 6 || xi >= sz - 6 || yi < 6 || yi >= sz - 6) continue;
          const idx = yi * sz + xi;

          // Leading crest is bright paper-white; trailing/lower belly has flow-engraved lines + Bayer tone
          const flowLine = Math.abs(v - 0.18) < 0.11 || Math.abs(v - 0.56) < 0.10 || Math.abs(v + 0.36) < 0.08;
          const darkDensity = (1 - u) * 5.8 + Math.max(0, v + 0.15) * 6.8 + toneBias - wave * 4.0;
          const bVal = bayer[((yi & 3) << 2) | (xi & 3)];

          let px = 1;
          if (u > 0.72 && v < 0.35) {
            px = 1;
          } else if (v < -0.58 && u > 0.18) {
            px = 1;
          } else if (v > 0.76 && u < 0.78) {
            px = 2;
          } else if (hw > 4.2 && flowLine && u > 0.14 && u < 0.82 && Math.sin(u * 14 - ph + v * 3) > -0.25) {
            px = 2;
          } else if (bVal < darkDensity) {
            px = 2;
          }

          // Preserve bright upper-crest highlights when ribbons overlap
          if (buf[idx] === 1 && px === 2 && v < -0.2 && u < 0.5) continue;
          buf[idx] = px;
        }
      }
    }
  }

  function flushWithOutline() {
    for (let y = 0; y < sz; y++) {
      const row = y * sz;
      for (let x = 0; x < sz; x++) {
        const i = row + x;
        const v = buf[i];
        if (v === 2) {
          data[i] = BLACK;
        } else if (v === 1) {
          data[i] = WHITE;
        } else {
          let hit = false;
          // Crisp 2px engraving contour, slightly heavier on lower-right shadow side
          if (x > 1 && buf[i - 1]) hit = true;
          else if (x < sz - 2 && buf[i + 1]) hit = true;
          else if (y > 1 && buf[i - sz]) hit = true;
          else if (y < sz - 2 && buf[i + sz]) hit = true;
          else if (x > 2 && y > 2 && buf[i - sz - 1] && (buf[i - sz - 1] === 1 || buf[i - sz - 1] === 2)) hit = true;
          else if (x > 2 && buf[i - 2]) hit = true;
          else if (y > 2 && buf[i - sz * 2]) hit = true;
          data[i] = hit ? BLACK : 0;
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const f = ((frame % 24) + 24) % 24;
    const t = f / 24;
    const ph = t * Math.PI * 2;
    const bobA = Math.sin(ph) * 4.5;
    const bobB = Math.sin(ph + 2.0) * 3.6;
    const bobC = Math.sin(ph + 4.1) * 3.2;
    const surge = Math.sin(ph) * 4.2;

    // Upper sweeping slipstream ribbon
    engraveRibbon(
      [
        [15, 58 + bobB],
        [48, 30 + bobA],
        [92, 34 + bobC],
        [130 + surge * 0.45, 44 + bobB * 0.5]
      ],
      (u) => Math.sin(Math.pow(u, 0.78) * Math.PI) * 7.8,
      0.4, ph, -0.8
    );

    // Lower curling gust ribbon with deeper woodcut shading
    engraveRibbon(
      [
        [18, 108 + bobC],
        [56, 124 + bobB],
        [98, 98 + bobA],
        [134 - surge * 0.35, 88 + bobC * 0.5]
      ],
      (u) => Math.sin(Math.pow(u, 0.78) * Math.PI) * 8.6,
      1.9, ph, 1.4
    );

    // Hero central broad wind blade sweeping left -> right
    engraveRibbon(
      [
        [12, 86 + bobA * 0.75],
        [48, 66 + bobB * 0.85],
        [94, 80 - bobA * 0.65],
        [141 + surge * 0.25, 62 + bobB * 0.45]
      ],
      (u) => Math.sin(Math.pow(u, 0.72) * Math.PI) * 11.4,
      0.0, ph, 0.2
    );

    // Crisp soaring diagonal accent crest cutting upward-right
    engraveRibbon(
      [
        [38, 98 - bobB * 0.45],
        [68, 76 + bobC * 0.5],
        [100, 52 - bobA * 0.5],
        [136, 40 + bobB * 0.35]
      ],
      (u) => Math.sin(u * Math.PI) * 5.2,
      2.6, ph, -2.4
    );

    // Crisp horizontal trailing speed streaks
    const streaks = [
      { y: 34, len: 24, spd: 1, off: 0.04 },
      { y: 52, len: 30, spd: 2, off: 0.36 },
      { y: 76, len: 34, spd: 1, off: 0.62 },
      { y: 100, len: 28, spd: 2, off: 0.20 },
      { y: 118, len: 22, spd: 1, off: 0.78 }
    ];
    for (const st of streaks) {
      const p = (t * st.spd + st.off) % 1;
      const sx = Math.round(14 + p * (sz - 30 - st.len));
      const sy = Math.round(st.y + Math.sin(ph + st.off * 6.28) * 2.2);
      for (let i = 0; i < st.len; i++) {
        const u = i / (st.len - 1);
        const col = u > 0.42 ? 1 : (bayer[((sy & 3) << 2) | ((sx + i) & 3)] < 7 ? 2 : 1);
        pset(sx + i, sy, col);
        if (u > 0.52 && u < 0.92) pset(sx + i, sy - 1, 1);
        if (u > 0.66 && u < 0.88 && st.len >= 28) pset(sx + i, sy + 1, 2);
      }
    }

    // Crisp trailing air beads & diamond wind glints
    const sparks = [
      { off: 0.10, y: 36, big: true },
      { off: 0.48, y: 52, big: false },
      { off: 0.27, y: 108, big: true },
      { off: 0.73, y: 120, big: false }
    ];
    for (let i = 0; i < sparks.length; i++) {
      const sp = sparks[i];
      const p = (t + sp.off) % 1;
      const x = Math.round(20 + p * 114);
      const y = Math.round(sp.y + Math.sin(ph * 2 + i) * 3.0);
      if (sp.big && p > 0.14 && p < 0.88) {
        const rr = Math.sin(p * Math.PI) > 0.62 ? 6 : 4;
        sparkle(x, y, rr);
      } else if (p > 0.1 && p < 0.9) {
        disc(x, y, 2.1, p > 0.45 ? 1 : 2);
      }
    }

    flushWithOutline();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return emerald_wind_dash_fx_mono;
},
function(){
const mini_map_radar_frame_mono = (() => {
  // 走査線が回る丸いレーダーUI　12fps・36コマ
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const cx = 77.5, cy = 82.0;
  const rOut = 54.0;
  const rMid = 48.2;
  const rIn = 43.2;

  const base = new Uint8Array(sz * sz); // 0=empty, 1=white, 2=black
  const screenMask = new Uint8Array(sz * sz);
  const dxArr = new Float32Array(sz * sz);
  const dyArr = new Float32Array(sz * sz);
  const drArr = new Float32Array(sz * sz);
  const angArr = new Float32Array(sz * sz);

  // Pre-bake sculpted engraved metal bezel, top lug, side compass knobs, and rivets
  for (let y = 0; y < sz; y++) {
    for (let x = 0; x < sz; x++) {
      const i = y * sz + x;
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const r = Math.hypot(dx, dy);
      dxArr[i] = dx;
      dyArr[i] = dy;
      drArr[i] = r;
      let a = Math.atan2(dy, dx);
      if (a < 0) a += Math.PI * 2;
      angArr[i] = a;

      if (r <= rOut) {
        if (r > rIn) {
          const nx = dx / r, ny = dy / r;
          const sun = -0.58 * nx - 0.65 * ny;
          const ridge = r > rMid ? 0.20 : -0.18;
          const edge = r > rOut - 2.6 || r < rIn + 2.4;
          const groove = Math.abs(r - rMid) < 1.25;
          if (edge || groove) {
            base[i] = 2;
          } else {
            // Crisp metallic brushed engraving with Bayer halftone transition
            const tone = sun * 0.72 + ridge;
            const d = (0.48 - tone) * 14.5;
            let px = bayer[((y & 3) << 2) | (x & 3)] < d ? 2 : 1;
            // Bright crisp top-left metallic sheen band
            if (sun > 0.52 && r > rMid + 1.2 && r < rOut - 2.8) px = 1;
            // Diagonal engraving ticks on lower shadowed lip
            if (r < rMid - 1.2 && ny > 0.25 && ((x + y) & 3) === 0) px = 2;
            base[i] = px;
          }
        } else {
          screenMask[i] = 1;
          base[i] = 2;
        }
      }
    }
  }

  // Top strap loop / sensor lug (y=17..28)
  for (let y = 17; y <= 29; y++) {
    for (let x = 66; x <= 89; x++) {
      if (y === 17 && (x <= 68 || x >= 87)) continue;
      if (y === 18 && (x === 66 || x === 89)) continue;
      if (y >= 21 && y <= 24 && x >= 71 && x <= 84) continue;
      const border = y === 17 || y === 29 || x === 66 || x === 89 ||
        (y >= 20 && y <= 25 && x >= 70 && x <= 85 && !(y >= 21 && y <= 24 && x >= 71 && x <= 84));
      const shade = border ? 2 : (x < 77 && y < 25) ? 1 : (bayer[((y & 3) << 2) | (x & 3)] < 7 ? 2 : 1);
      base[y * sz + x] = shade;
    }
  }

  // Knurled side compass knobs
  for (let y = 74; y <= 90; y++) {
    for (let x = 16; x <= 25; x++) {
      const border = y === 74 || y === 90 || x === 16;
      const knurl = ((y - 74) % 3 === 0);
      base[y * sz + x] = (border || (knurl && x < 23)) ? 2 : (y < 81 ? 1 : (bayer[((y & 3) << 2) | (x & 3)] < 8 ? 2 : 1));
    }
    for (let x = 130; x <= 139; x++) {
      const border = y === 74 || y === 90 || x === 139;
      const knurl = ((y - 74) % 3 === 0);
      base[y * sz + x] = (border || (knurl && x > 132)) ? 2 : (y < 80 ? 1 : (bayer[((y & 3) << 2) | (x & 3)] < 10 ? 2 : 1));
    }
  }

  // 4 cardinal slotted screws on bezel
  const rivets = [
    [77.5, 31.0],
    [77.5, 133.0],
    [26.5, 82.0],
    [128.5, 82.0]
  ];
  for (const [rx, ry] of rivets) {
    for (let oy = -4; oy <= 4; oy++) {
      for (let ox = -4; ox <= 4; ox++) {
        const px = Math.round(rx + ox), py = Math.round(ry + oy);
        const d = Math.hypot(px + 0.5 - rx, py + 0.5 - ry);
        if (d <= 3.6) {
          if (d > 2.4 || Math.abs(ox + oy * 0.8) < 0.75) base[py * sz + px] = 2;
          else base[py * sz + px] = (ox + oy < 0) ? 1 : (bayer[((py & 3) << 2) | (px & 3)] < 6 ? 2 : 1);
        }
      }
    }
  }

  // Outer 2px ink contour baked once into base
  const baked = new Uint8Array(sz * sz);
  for (let y = 0; y < sz; y++) {
    for (let x = 0; x < sz; x++) {
      const i = y * sz + x;
      if (base[i]) {
        baked[i] = base[i];
      } else {
        let hit = false;
        if (x > 1 && base[i - 1]) hit = true;
        else if (x < sz - 2 && base[i + 1]) hit = true;
        else if (y > 1 && base[i - sz]) hit = true;
        else if (y < sz - 2 && base[i + sz]) hit = true;
        else if (x > 2 && y > 2 && base[i - sz - 1] && (x + y) > 0) hit = true;
        else if (x > 2 && base[i - 2]) hit = true;
        else if (y > 2 && base[i - sz * 2]) hit = true;
        if (hit) baked[i] = 2;
      }
    }
  }

  const buf = new Uint8Array(sz * sz);
  const friendBlips = [
    { x: 58, y: 101 },
    { x: 101, y: 97 }
  ];
  const target = { x: 99, y: 63 };
  const targetAng = (() => {
    let a = Math.atan2(target.y + 0.5 - cy, target.x + 0.5 - cx);
    if (a < 0) a += Math.PI * 2;
    return a;
  })();

  function normDiff(sw, a) {
    let d = sw - a;
    while (d < 0) d += Math.PI * 2;
    while (d >= Math.PI * 2) d -= Math.PI * 2;
    return d;
  }

  function plotScr(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= sz || yi < 0 || yi >= sz) return;
    const i = yi * sz + xi;
    if (screenMask[i]) buf[i] = v;
  }

  return function(frame = 0) {
    buf.set(baked);
    const f = ((frame % 36) + 36) % 36;
    const sweep = (f / 36) * Math.PI * 2 - Math.PI * 0.5;
    const tailLen = Math.PI * 0.68;

    for (let y = 36; y <= 128; y++) {
      const row = y * sz;
      for (let x = 32; x <= 123; x++) {
        const i = row + x;
        if (!screenMask[i]) continue;
        const r = drArr[i];
        const dx = dxArr[i], dy = dyArr[i];
        const dAng = normDiff(sweep, angArr[i]);
        const bVal = bayer[((y & 3) << 2) | (x & 3)];

        let px = 2; // dark engraved radar dial background

        // Crisp concentric range rings & reticle crosshair
        const onRing =
          Math.abs(r - 15.0) < 0.72 ||
          Math.abs(r - 29.0) < 0.72 ||
          (Math.abs(dx) < 0.65 && (y % 4 !== 0 || r < 34)) ||
          (Math.abs(dy) < 0.65 && (x % 4 !== 0 || r < 34));
        if (onRing) px = 1;

        // Outer compass tick marks around screen rim
        if (r > 37.5 && r < 42.2) {
          const deg = Math.round((angArr[i] * 180) / Math.PI);
          if ((deg % 15 === 0 && r > 39.2) || (deg % 45 === 0 && r > 36.8)) px = 1;
        }

        // Rotating sweeping radar phosphor beam (crisp white needle + dithered decaying wake)
        if (dAng < tailLen && r < rIn - 0.8) {
          const k = 1 - dAng / tailLen;
          if (dAng < 0.065) {
            px = 1;
          } else if (dAng < 0.14) {
            px = (r < 39) ? 1 : 2;
          } else if (bVal < k * k * 14.5) {
            px = 1;
          }
        }

        // Subtle crisp curved glass reflection arc near top-left
        if (r > 29 && r < 39 && dx < -8 && dy < -10) {
          if (Math.abs(r - 35.0) < 1.3 && dx + dy < -34) px = 1;
        }

        buf[i] = px;
      }
    }

    // Central cross beacon dot
    for (let oy = -3; oy <= 3; oy++) {
      for (let ox = -3; ox <= 3; ox++) {
        const d = Math.abs(ox) + Math.abs(oy);
        if (d <= 3) plotScr(77.5 + ox, 82 + oy, d <= 2 ? 1 : 2);
      }
    }

    // Secondary radar blips pulsing bright as beam sweeps past
    for (const bl of friendBlips) {
      let ba = Math.atan2(bl.y + 0.5 - cy, bl.x + 0.5 - cx);
      if (ba < 0) ba += Math.PI * 2;
      const bd = normDiff(sweep, ba);
      const hot = bd < 1.45 ? 1 - bd / 1.45 : 0;
      const rr = hot > 0.35 ? 3 : 2;
      for (let oy = -rr - 1; oy <= rr + 1; oy++) {
        for (let ox = -rr - 1; ox <= rr + 1; ox++) {
          const d = Math.hypot(ox, oy);
          if (d <= rr + 0.9 && d > rr - 0.1) plotScr(bl.x + ox, bl.y + oy, 2);
          else if (d <= rr - 0.1) plotScr(bl.x + ox, bl.y + oy, 1);
        }
      }
    }

    // Hero target blip with crisp expanding radar ping ring
    const tNorm = normDiff(sweep, targetAng) / (Math.PI * 2);
    const ping = tNorm < 0.45 ? 1 - tNorm / 0.45 : 0;
    if (ping > 0.08) {
      const ringR = 4.5 + (1 - ping) * 11.0;
      const ri = Math.ceil(ringR + 2);
      for (let oy = -ri; oy <= ri; oy++) {
        for (let ox = -ri; ox <= ri; ox++) {
          const d = Math.hypot(ox, oy);
          if (Math.abs(d - ringR) < 1.15 && (ping > 0.28 || ((ox + oy + f) & 1) === 0)) {
            plotScr(target.x + ox, target.y + oy, 1);
          } else if (Math.abs(d - (ringR + 1.4)) < 0.7 && ping > 0.35) {
            plotScr(target.x + ox, target.y + oy, 2);
          }
        }
      }
    }
    // Crisp diamond target reticle
    for (let oy = -5; oy <= 5; oy++) {
      for (let ox = -5; ox <= 5; ox++) {
        const md = Math.abs(ox) + Math.abs(oy);
        if (md === 5) plotScr(target.x + ox, target.y + oy, 2);
        else if (md <= 4 && md >= 2) plotScr(target.x + ox, target.y + oy, 1);
        else if (md <= 1) plotScr(target.x + ox, target.y + oy, ping > 0.3 ? 1 : 2);
      }
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mini_map_radar_frame_mono;
},
function(){
const wooden_tandem_bicycle_mono = (() => {
  // 二人乗りの赤いレトロ自転車　12fps・24コマ
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const buf = new Uint8Array(sz * sz);

  function pset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= sz - 5 || yi < 5 || yi >= sz - 5) return;
    buf[yi * sz + xi] = v;
  }

  function disc(cx, cy, r, vFn) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const d = Math.hypot(dx, dy);
        if (d <= r) pset(x, y, typeof vFn === "function" ? vFn(dx / r, dy / r, d / r, x, y) : vFn);
      }
    }
  }

  function line(x0, y0, x1, y1, w, vFn) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.8));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t;
      if (w <= 0.8) pset(px, py, typeof vFn === "function" ? vFn(t) : vFn);
      else disc(px, py, w, typeof vFn === "function" ? vFn(t) : vFn);
    }
  }

  function tube(x0, y0, x1, y1, r, darkBias) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5, py = y + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          // Engraved cylindrical frame tube: crisp white top crest, shaded mid, dark belly
          const s = ((py - qy) * 0.78 + (px - qx) * 0.25) / Math.max(0.5, r);
          const bVal = bayer[((y & 3) << 2) | (x & 3)];
          let v = 1;
          if (s < -0.28) v = 1;
          else if (s > 0.42) v = 2;
          else v = bVal < darkBias ? 2 : 1;
          pset(x, y, v);
        }
      }
    }
  }

  function drawWheel(wx, wy, ang) {
    const rOut = 23.0;
    const rWall = 18.8;
    const rRim = 15.8;
    const rIn = 13.6;

    // Spinning wire spokes with crisp ink backing
    for (let k = 0; k < 8; k++) {
      const a = ang + (k * Math.PI) / 4;
      const sx = wx + Math.cos(a) * rIn;
      const sy = wy + Math.sin(a) * rIn;
      line(wx, wy, sx, sy, 0.7, (k & 1) ? 2 : 1);
    }

    // Tire tread + vintage cream sidewall + engraved chrome rim
    const x0 = Math.floor(wx - rOut - 1), x1 = Math.ceil(wx + rOut + 1);
    const y0 = Math.floor(wy - rOut - 1), y1 = Math.ceil(wy + rOut + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - wx, dy = y + 0.5 - wy;
        const d = Math.hypot(dx, dy);
        if (d <= rOut && d >= rIn) {
          const bVal = bayer[((y & 3) << 2) | (x & 3)];
          const a = Math.atan2(dy, dx) - ang;
          if (d > rWall) {
            // Bold black tire tread with rotating notch ticks & top sheen
            const notch = Math.cos(a * 16) > 0.78 && d > rOut - 1.7;
            const sheen = dy < -14 && d > rWall + 1.0 && d < rOut - 1.8 && Math.abs(dx) < 10;
            pset(x, y, (notch || sheen) ? 1 : 2);
          } else if (d > rRim) {
            // Vintage cream sidewall white band with light lower engraving shade
            const shade = dy > 8 ? 5.5 : dy > 0 ? 1.5 : 0;
            pset(x, y, bVal < shade ? 2 : 1);
          } else {
            // Inner metal rim with dark edge line
            pset(x, y, (Math.abs(d - rRim) < 0.7 || Math.abs(d - rIn) < 0.6) ? 2 : (dy < -4 ? 1 : 2));
          }
        }
      }
    }

    // Rotating bright valve reflector bead
    const vx = wx + Math.cos(ang) * 14.8;
    const vy = wy + Math.sin(ang) * 14.8;
    disc(vx, vy, 2.3, (_u, _v, d) => d > 0.65 ? 2 : 1);

    // Wheel hub
    disc(wx, wy, 4.4, (_u, v, d) => d > 0.72 ? 2 : v < 0 ? 1 : 2);
  }

  function drawFender(wx, wy, deg0, deg1) {
    for (let deg = deg0; deg <= deg1; deg += 1.6) {
      const a = (deg * Math.PI) / 180;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let rr = 24.8; rr <= 27.2; rr += 0.6) {
        const px = wx + ca * rr, py = wy + sa * rr;
        const v = rr > 25.9 && sa < -0.25 ? 1 : (bayer[((Math.round(py) & 3) << 2) | (Math.round(px) & 3)] < 10 ? 2 : 1);
        pset(px, py, v);
      }
    }
  }

  function drawSaddle(sx, sy) {
    for (let oy = -5; oy <= 5; oy++) {
      const xl = oy === -5 ? -10 : oy === 5 ? -6 : -13;
      const xr = oy === -5 ? 8 : oy === 5 ? 6 : 11;
      for (let ox = xl; ox <= xr; ox++) {
        const bVal = bayer[(((Math.round(sy + oy)) & 3) << 2) | ((Math.round(sx + ox)) & 3)];
        let v = 2;
        if (oy <= -3 && ox < 7) v = 1;
        else if (oy === -2) v = bVal < 5 ? 2 : 1;
        else if (oy >= 2) v = 2;
        else v = bVal < 11 ? 2 : 1;
        pset(sx + ox, sy + oy, v);
      }
    }
    // Brass rear rivets
    pset(sx - 10, sy - 1, 1); pset(sx - 9, sy - 1, 1);
    pset(sx - 6, sy, 1); pset(sx - 5, sy, 1);
  }

  function drawCrank(cx, cy, ang, rGear) {
    // Toothed chainring
    disc(cx, cy, rGear, (u, v, d, x, y) => {
      if (d > 0.72) {
        const a = Math.atan2(v, u) - ang;
        return Math.cos(a * 10) > 0 ? 1 : 2;
      }
      if (d < 0.34) return 1;
      return bayer[((y & 3) << 2) | (x & 3)] < 10 ? 2 : 1;
    });
    const px = cx + Math.cos(ang) * 11.4;
    const py = cy + Math.sin(ang) * 11.4;
    tube(cx, cy, px, py, 2.0, 5.5);
    // Horizontal flat pedal
    for (let oy = -2; oy <= 2; oy++) {
      for (let ox = -5; ox <= 5; ox++) {
        pset(px + ox, py + oy, (oy === -2 || ox === -5 || ox === 5) ? 1 : 2);
      }
    }
  }

  function flushWithOutline() {
    for (let y = 0; y < sz; y++) {
      const row = y * sz;
      for (let x = 0; x < sz; x++) {
        const i = row + x;
        const v = buf[i];
        if (v === 2) {
          data[i] = BLACK;
        } else if (v === 1) {
          data[i] = WHITE;
        } else {
          let hit = false;
          if (x > 1 && buf[i - 1]) hit = true;
          else if (x < sz - 2 && buf[i + 1]) hit = true;
          else if (y > 1 && buf[i - sz]) hit = true;
          else if (y < sz - 2 && buf[i + sz]) hit = true;
          data[i] = hit ? BLACK : 0;
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const f = ((frame % 24) + 24) % 24;
    const ang = (f / 24) * Math.PI * 2;
    const bob = Math.sin(ang * 2) * 1.1;

    const rWx = 38.5, fWx = 117.5, wy = 98.0;
    const rBBx = 60.5, fBBx = 91.5, bby = 95.0 + bob * 0.4;
    const rTopX = 55.0, rTopY = 64.5 + bob;
    const fTopX = 86.0, fTopY = 64.5 + bob;
    const headTx = 108.5, headTy = 59.0 + bob;
    const headBx = 112.0, headBy = 72.5 + bob;

    // Wheels
    drawWheel(rWx, wy, ang);
    drawWheel(fWx, wy, ang);

    // Classic curved fenders
    drawFender(rWx, wy, 178, 316);
    drawFender(fWx, wy, 200, 324);

    // Moving synchronized timing chain & rear drive chain
    for (let x = Math.round(rWx + 4); x <= Math.round(fBBx); x += 2) {
      const tick = (((x - Math.round(f * 2.2)) >> 2) & 1) === 0;
      if (x >= rBBx - 2) {
        pset(x, bby - 6.6, tick ? 1 : 2);
        pset(x, bby + 6.6, tick ? 2 : 1);
      } else {
        const u = (x - rWx) / Math.max(1, rBBx - rWx);
        pset(x, wy - 3.2 + (bby - 6.6 - (wy - 3.2)) * u, tick ? 1 : 2);
        pset(x, wy + 3.2 + (bby + 6.6 - (wy + 3.2)) * u, 2);
      }
    }

    // Vintage wooden slatted rear rack
    tube(25.5, 69.0 + bob, 49.0, 69.0 + bob, 2.2, 7.0);
    line(31.0, 71.0 + bob, rWx, wy, 1.3, 2);

    // Double-diamond tandem engraved frame (rich red rendered as crisp balanced midtone + bright top sheen)
    tube(rWx, wy, rTopX, rTopY, 2.2, 5.5);
    tube(rWx, wy, rBBx, bby, 2.2, 6.2);
    tube(rBBx, bby, rTopX, rTopY, 2.5, 5.8);
    tube(fBBx, bby, fTopX, fTopY, 2.5, 5.8);
    tube(rTopX, rTopY, fTopX, fTopY, 2.6, 5.0);
    tube(rTopX + 1.0, rTopY + 2.5, fBBx, bby, 2.2, 6.0);
    tube(rBBx, bby, fBBx, bby, 2.5, 6.4);
    tube(fTopX, fTopY, headTx, headTy + 2.2, 2.5, 5.2);
    tube(fBBx, bby, headBx, headBy, 2.5, 6.4);
    tube(headTx, headTy, headBx, headBy, 3.0, 5.8);
    tube(headBx, headBy, fWx, wy, 2.3, 5.5);

    // Crisp bright top highlight bar along main crossbar
    line(rTopX + 5, rTopY - 1.4, fTopX - 5, fTopY - 1.4, 0.7, 1);

    // Seat posts & leather saddles
    tube(rTopX, rTopY, rTopX - 2.6, rTopY - 10.0, 2.0, 4.5);
    tube(fTopX, fTopY, fTopX - 2.2, fTopY - 10.0, 2.0, 4.5);
    drawSaddle(rTopX - 3.2, rTopY - 11.5);
    drawSaddle(fTopX - 2.8, fTopY - 11.5);

    // Stoker & pilot swept-back cruiser handlebars + leather grips
    tube(fTopX, fTopY, fTopX - 4.2, fTopY - 8.2, 1.9, 4.5);
    tube(fTopX - 4.2, fTopY - 8.2, fTopX - 13.0, fTopY - 8.8, 2.0, 4.5);
    tube(fTopX - 12.0, fTopY - 8.8, fTopX - 18.2, fTopY - 7.8, 2.6, 11.5);

    tube(headTx, headTy, headTx - 1.2, headTy - 12.5, 2.1, 4.5);
    tube(headTx - 1.2, headTy - 12.5, headTx - 12.2, headTy - 13.0, 2.2, 4.5);
    tube(headTx - 10.5, headTy - 13.0, headTx - 17.5, headTy - 9.4, 2.7, 11.5);

    // Brass bell atop front stem
    disc(headTx + 2.2, headTy - 14.0, 3.4, (u, v, d) => d > 0.78 ? 2 : (u + v < -0.25 ? 1 : 2));

    // Retro headlamp + blinking engraved star spark rays
    disc(headTx + 9.5, headTy + 3.8, 5.2, (u, v, d) => {
      if (d > 0.82) return 2;
      if (u > 0.30) return 1;
      return v < -0.1 ? 1 : 2;
    });
    const gl = (f % 12) < 6;
    line(headTx + 16, headTy + 3.8, headTx + (gl ? 23 : 20), headTy + 3.8, 0.9, 1);
    if (gl) {
      line(headTx + 16, headTy - 1.0, headTx + 21, headTy - 4.0, 0.8, 1);
      line(headTx + 16, headTy + 8.6, headTx + 21, headTy + 11.6, 0.8, 1);
    }

    // Rear tail reflector lamp
    disc(26.5, 73.2 + bob, 3.2, (_u, v, d) => d > 0.7 ? 2 : v < 0 ? 1 : 2);

    // Unison tandem cranks & pedals
    drawCrank(rBBx, bby, ang, 8.2);
    drawCrank(fBBx, bby, ang, 7.2);

    flushWithOutline();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_tandem_bicycle_mono;
},
function(){
const stone_lighthouse_cottage_mono = (() => {
  // 赤白縞の小さな灯台と番人小屋　12fps・48コマ
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const base = new Uint8Array(sz * sz);
  const solid = new Uint8Array(sz * sz);

  function psetB(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 6 || xi >= sz - 6 || yi < 6 || yi >= sz - 6) return;
    base[yi * sz + xi] = v;
    solid[yi * sz + xi] = 1;
  }
  function rectB(x, y, w, h, v) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) psetB(x + i, y + j, v);
  }
  function polyB(pts, fn) {
    let x0 = 999, x1 = -999, y0 = 999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const px = x + 0.5, py = y + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) psetB(x, y, fn(x, y));
      }
    }
  }

  const ox = -7;

  // Rugged sculpted coastal granite cliff mound
  polyB(
    [
      [22 + ox, 130], [26 + ox, 114], [44 + ox, 105], [72 + ox, 103],
      [100 + ox, 103], [124 + ox, 112], [132 + ox, 130], [122 + ox, 136], [32 + ox, 136]
    ],
    (x, y) => {
      const bVal = bayer[((y & 3) << 2) | (x & 3)];
      const crack = (y === 119 && x > 38 + ox && x < 62 + ox) ||
        (y === 123 && x > 86 + ox && x < 114 + ox) ||
        (Math.abs((x - 74 - ox) - (y - 108) * 0.7) < 0.9 && y > 110 && y < 130) ||
        (Math.abs((x - 52 - ox) + (y - 118) * 0.9) < 0.9 && y > 114 && y < 132);
      if (crack || y >= 133) return 2;
      if (y < 115 && (x < 64 + ox || (x > 84 + ox && x < 104 + ox))) return bVal < 3.2 ? 2 : 1;
      if (x > 96 + ox) return (bVal < 11 || ((x - y) % 5) === 0) ? 2 : 1;
      return (bVal < 6.2 || ((x + y) % 6) === 0) ? 2 : 1;
    }
  );

  // Coastal grassy turf cap
  for (let x = 26 + ox; x <= 122 + ox; x++) {
    const topY = 105 + Math.round(Math.sin((x - ox) * 0.08) * 2.2);
    const thick = (x > 34 + ox && x < 114 + ox) ? 8 : 5;
    for (let j = 0; j < thick; j++) {
      const tuft = (j === thick - 1 && ((x * 5) & 3) === 0) ? 2 : 0;
      const bVal = bayer[(((topY + j) & 3) << 2) | (x & 3)];
      psetB(x, topY + j + tuft, j < 2 ? 1 : (j >= thick - 1 ? 2 : (bVal < 6 ? 2 : 1)));
    }
  }

  // Stone chimney rising behind cottage roof
  for (let y = 66; y <= 86; y++) {
    for (let x = 42 + ox; x <= 51 + ox; x++) {
      const mortar = (y % 5 === 0);
      const border = x === 42 + ox || x === 51 + ox;
      psetB(x, y, (border || mortar) ? 2 : (x < 46 + ox ? 1 : (bayer[((y & 3) << 2) | (x & 3)] < 7 ? 2 : 1)));
    }
  }
  rectB(39 + ox, 63, 15, 5, 2);
  rectB(40 + ox, 64, 13, 2, 1);

  // Cream stone cottage walls with delicate ashlar stone joints
  for (let y = 86; y <= 108; y++) {
    for (let x = 38 + ox; x <= 77 + ox; x++) {
      const bVal = bayer[((y & 3) << 2) | (x & 3)];
      const shade = x > 69 + ox ? 10 : x > 62 + ox ? 4.5 : y < 90 ? 11 : y === 108 ? 12 : 0.8;
      const joint = ((y === 94 || y === 101) && ((x + y) % 10 < 5)) || ((x === 44 + ox || x === 72 + ox) && ((y & 3) === 0));
      psetB(x, y, (joint || bVal < shade) ? 2 : 1);
    }
  }
  // Wooden cottage door with planks & white handle
  for (let y = 94; y <= 109; y++) {
    for (let x = 59 + ox; x <= 69 + ox; x++) {
      const frame = y === 94 || x === 59 + ox || x === 69 + ox;
      const plank = (x === 62 + ox || x === 66 + ox);
      psetB(x, y, (frame || plank) ? 2 : (x < 64 + ox ? 1 : (bayer[((y & 3) << 2) | (x & 3)] < 9 ? 2 : 1)));
    }
  }
  psetB(67 + ox, 102, 1); psetB(67 + ox, 103, 1);

  // Warm cottage casement opening with muntin crossbars & white sill
  rectB(44 + ox, 92, 11, 11, 2);
  rectB(46 + ox, 94, 7, 7, 1);
  for (let i = 46 + ox; i <= 52 + ox; i++) psetB(i, 97, 2);
  for (let j = 94; j <= 100; j++) psetB(49 + ox, j, 2);
  rectB(43 + ox, 103, 13, 2, 1);

  // Pitched shingled cottage roof (dark engraved courses vs sunlit left edge)
  polyB(
    [[29 + ox, 88], [44 + ox, 70], [77 + ox, 70], [84 + ox, 88]],
    (x, y) => {
      const tile = (y % 4 === 0) || (((x + ((y >> 2) & 1) * 3) % 6) === 0);
      const bVal = bayer[((y & 3) << 2) | (x & 3)];
      if (y <= 71) return 1;
      if (y >= 86) return 2;
      if (x < 44 + ox) return tile ? 2 : 1;
      if (x > 68 + ox) return (tile || bVal < 11) ? 2 : 1;
      return (tile || bVal < 6.5) ? 2 : 1;
    }
  );

  // Tall red & white striped lighthouse tower (bold alternating dark-engraved vs crisp white bands!)
  const lcx = 97.5 + ox;
  for (let y = 51; y <= 108; y++) {
    const t = (y - 51) / 57;
    const hw = 10.0 + t * 6.8;
    const band = Math.floor((y - 51) / 9.5);
    const isRed = (band & 1) === 0;
    for (let x = Math.floor(lcx - hw); x <= Math.ceil(lcx + hw); x++) {
      const nx = (x + 0.5 - lcx) / hw;
      if (Math.abs(nx) > 1.0) continue;
      const bVal = bayer[((y & 3) << 2) | (x & 3)];
      let v = 1;
      if (y === 51 || Math.abs(Math.abs(nx) - 1) < 0.08) {
        v = 2;
      } else if (isRed) {
        // Bold dark striped woodcut bands with crisp sunlit left reflection
        const d = nx < -0.52 ? 4.5 : nx < -0.05 ? 10.0 : nx < 0.45 ? 13.5 : 16.0;
        const hatch = ((y & 1) === 0 && nx > -0.45);
        v = (hatch || bVal < d) ? 2 : 1;
      } else {
        // Clean paper-white stripes with gentle cylindrical right-side halftone shadow
        const d = nx < 0.15 ? 0 : nx < 0.55 ? 4.2 : 9.8;
        v = bVal < d ? 2 : 1;
      }
      psetB(x, y, v);
    }
  }
  // Tower arched doorway & slit panes
  rectB(94 + ox, 98, 7, 11, 2);
  rectB(96 + ox, 100, 3, 8, 1);
  rectB(96 + ox, 82, 4, 6, 2); psetB(97 + ox, 84, 1); psetB(98 + ox, 84, 1);
  rectB(96 + ox, 65, 4, 6, 2); psetB(97 + ox, 67, 1); psetB(98 + ox, 67, 1);

  // Gallery deck & iron railing posts
  rectB(81 + ox, 46, 34, 6, 2);
  rectB(83 + ox, 47, 30, 2, 1);
  rectB(82 + ox, 41, 32, 2, 2);
  for (let x = 83 + ox; x <= 113 + ox; x += 6) {
    rectB(x, 42, 2, 5, 2);
  }

  // Red dome roof & brass ball finial
  polyB(
    [[86 + ox, 34], [90 + ox, 25], [97.5 + ox, 21.5], [105 + ox, 25], [109 + ox, 34]],
    (x, y) => {
      const nx = (x - lcx) / 11;
      const bVal = bayer[((y & 3) << 2) | (x & 3)];
      if (nx < -0.35) return bVal < 3 ? 2 : 1;
      if (nx < 0.25) return bVal < 9 ? 2 : 1;
      return 2;
    }
  );
  rectB(96 + ox, 16, 3, 6, 2);
  psetB(97 + ox, 15, 1); psetB(98 + ox, 15, 1);
  psetB(97 + ox, 16, 1);

  const buf = new Uint8Array(sz * sz);
  const lRoomY = 39.5;

  function drawBeam(ang) {
    const dx = Math.cos(ang);
    const depth = Math.sin(ang);
    const absX = Math.abs(dx);
    if (absX <= 0.14) return;
    const len = 18 + absX * 30;
    const spread = 0.22 + (1 - absX) * 0.10;
    const dir = dx >= 0 ? 1 : -1;
    for (let s = 8; s <= len; s++) {
      const u = s / len;
      const hw = 3.5 + s * spread;
      const px = Math.round(lcx + dir * s);
      if (px < 6 || px >= sz - 6) continue;
      for (let oy = -Math.ceil(hw); oy <= Math.ceil(hw); oy++) {
        const yi = Math.round(lRoomY + oy);
        if (yi < 6 || yi >= sz - 6) continue;
        const v = Math.abs(oy) / hw;
        if (v > 1.0) continue;
        const idx = yi * sz + px;
        if (depth < 0 && solid[idx]) continue;
        // Clean luminous cone bordered by crisp dashed engraving outline
        if (v > 0.88 || s === Math.floor(len)) {
          buf[idx] = 2;
        } else {
          const ray = Math.abs(v) < 0.24 || Math.abs(v - 0.50) < 0.12;
          const bVal = bayer[((yi & 3) << 2) | (px & 3)];
          const d = u * 2.8 + v * 2.6 + (ray ? -3.0 : 0.4);
          buf[idx] = bVal < d ? 2 : 1;
        }
      }
    }
  }

  function plotBuf(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= sz - 6 || yi < 6 || yi >= sz - 6) return;
    buf[yi * sz + xi] = v;
  }

  function flushWithOutline() {
    for (let y = 0; y < sz; y++) {
      const row = y * sz;
      for (let x = 0; x < sz; x++) {
        const i = row + x;
        const v = buf[i];
        if (v === 2) {
          data[i] = BLACK;
        } else if (v === 1) {
          data[i] = WHITE;
        } else {
          let hit = false;
          if (x > 1 && buf[i - 1]) hit = true;
          else if (x < sz - 2 && buf[i + 1]) hit = true;
          else if (y > 1 && buf[i - sz]) hit = true;
          else if (y < sz - 2 && buf[i + sz]) hit = true;
          else if (x > 2 && buf[i - 2]) hit = true;
          else if (y > 2 && buf[i - sz * 2]) hit = true;
          data[i] = hit ? BLACK : 0;
        }
      }
    }
  }

  return function(frame = 0) {
    buf.set(base);
    const f = ((frame % 48) + 48) % 48;
    const t = f / 48;
    const ang = t * Math.PI * 2;
    const depth = Math.sin(ang);

    if (depth < 0) drawBeam(ang);

    // Lantern room glass house & rotating bright lens
    for (let y = 34; y <= 45; y++) {
      for (let x = 90 + ox; x <= 105 + ox; x++) {
        const bar = x === 90 + ox || x === 94 + ox || x === 101 + ox || x === 105 + ox || y === 34 || y === 45;
        buf[y * sz + x] = bar ? 2 : 1;
      }
    }
    const fx = Math.round(lcx + Math.cos(ang) * 4.2);
    for (let y = 37; y <= 42; y++) {
      for (let x = fx - 2; x <= fx + 2; x++) {
        if (x >= 91 + ox && x <= 104 + ox) buf[y * sz + x] = 1;
      }
    }

    if (depth >= 0) drawBeam(ang);

    // Burst cross-rays flashing brightly when lantern faces viewer
    if (depth > 0.62) {
      const rr = depth > 0.86 ? 9 : 5;
      for (let d = -rr; d <= rr; d++) {
        plotBuf(lcx + d, lRoomY, Math.abs(d) > rr - 2 ? 2 : 1);
        plotBuf(lcx, lRoomY + d, Math.abs(d) > rr - 2 ? 2 : 1);
      }
    }

    // Crisp black-outlined white smoke puffs curling off chimney
    for (let s = 0; s < 3; s++) {
      const p = (t * 2 + s / 3) % 1;
      const sx = 45 + ox - p * 12 + Math.sin(p * Math.PI * 2) * 2.5;
      const sy = 59 - p * 26;
      const r = p < 0.35 ? 3.8 : p < 0.7 ? 4.8 : 3.0;
      for (let oy2 = -Math.ceil(r + 1); oy2 <= Math.ceil(r + 1); oy2++) {
        for (let ox2 = -Math.ceil(r + 1); ox2 <= Math.ceil(r + 1); ox2++) {
          const d = Math.hypot(ox2, oy2);
          if (d <= r + 1.0) {
            plotBuf(sx + ox2, sy + oy2, d > r - 0.15 ? 2 : 1);
          }
        }
      }
    }

    flushWithOutline();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_lighthouse_cottage_mono;
},
function(){
const opal_tear_pendant_eq_mono = (() => {
  // 遊色輝くオパールの雫ペンダント　12fps・36コマ
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const cx = 77.5;
  function tearHalfWidth(y, topY, botY) {
    if (y < topY || y > botY) return -1;
    const t = (y - topY) / (botY - topY);
    return Math.pow(t, 0.85) * Math.sqrt(Math.max(0, 1 - t)) * 69.5;
  }

  const base = new Uint8Array(sz * sz);
  const opalMask = new Uint8Array(sz * sz);
  const opalU = new Float32Array(sz * sz);
  const opalV = new Float32Array(sz * sz);

  function psetB(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= sz - 5 || yi < 5 || yi >= sz - 5) return;
    base[yi * sz + xi] = v;
  }
  function discB(px, py, r, fn) {
    const x0 = Math.floor(px - r - 1), x1 = Math.ceil(px + r + 1);
    const y0 = Math.floor(py - r - 1), y1 = Math.ceil(py + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - px, dy = y + 0.5 - py;
        const d = Math.hypot(dx, dy);
        if (d <= r) psetB(x, y, fn(dx / r, dy / r, d / r, x, y));
      }
    }
  }

  // Chain links rising from bail (y=15..35)
  for (let y = 15; y <= 35; y += 0.6) {
    const t = (y - 15) / 20;
    const spread = Math.sin(t * Math.PI) * 11.4 + 4.8;
    const link = (Math.round(y) % 4 < 2);
    discB(cx - spread, y, 2.3, (_u, v, d) => d > 0.7 ? 2 : (link && v > 0 ? 2 : 1));
    discB(cx + spread, y, 2.3, (_u, v, d) => d > 0.7 ? 2 : (!link && v > 0 ? 2 : 1));
  }

  // Top faceted diamond bail collar
  discB(cx, 35.0, 9.0, (u, v, d, x, y) => {
    if (d > 0.78) return 2;
    if (d < 0.44) return (u + v < 0.15) ? 1 : (bayer[((y & 3) << 2) | (x & 3)] < 7 ? 2 : 1);
    return (u + v < -0.25) ? 1 : (bayer[((y & 3) << 2) | (x & 3)] < 11 ? 2 : 1);
  });

  // Ornate symmetrical filigree scroll wings cradling upper bezel
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 44; s++) {
      const t = s / 44;
      const sx = cx + side * (15.5 + Math.sin(t * Math.PI * 1.15) * 24.5);
      const sy = 45.5 + t * 32.0 + Math.cos(t * Math.PI * 1.4) * 3.2;
      discB(sx, sy, 3.2 - t * 0.7, (u, v, d) => d > 0.72 ? 2 : (u * side < 0.1 && v < 0.25 ? 1 : 2));
    }
    discB(cx + side * 36.2, 68.5, 4.8, (u, v, d) => d > 0.72 ? 2 : (u + v < -0.1 ? 1 : 2));
  }

  // Sculpted scalloped silver bezel enclosing cabochon opal
  for (let y = 40; y <= 131; y++) {
    const hwOut = tearHalfWidth(y, 40.5, 130.5) + 6.8;
    const hwIn = tearHalfWidth(y, 46.8, 124.2);
    if (hwOut <= 0) continue;
    for (let x = Math.floor(cx - hwOut - 1); x <= Math.ceil(cx + hwOut + 1); x++) {
      const dx = x + 0.5 - cx;
      const adx = Math.abs(dx);
      if (adx <= hwOut) {
        if (hwIn > 0 && adx <= hwIn) {
          const i = y * sz + x;
          opalMask[i] = 1;
          opalU[i] = dx / Math.max(1, hwIn);
          opalV[i] = (y - 85.5) / 38.5;
          base[i] = 1;
        } else {
          const rim = adx / Math.max(0.5, hwOut);
          const nx = dx / Math.max(0.5, hwOut);
          const ny = (y - 85) / 44;
          const bVal = bayer[((y & 3) << 2) | (x & 3)];
          const light = -0.58 * nx - 0.62 * ny + (rim > 0.70 && rim < 0.90 ? 0.28 : 0);
          const innerLip = hwIn > 0 && adx < hwIn + 1.8;
          const outerLip = adx > hwOut - 1.6;
          if (innerLip || outerLip) base[y * sz + x] = 2;
          else base[y * sz + x] = bVal < (0.42 - light) * 14.0 ? 2 : 1;
        }
      }
    }
  }

  // Four jewel claw prongs gripping the opal cabochon
  const prongs = [
    [51.0, 76.5, -1],
    [104.0, 76.5, 1],
    [49.5, 106.5, -1],
    [105.5, 106.5, 1]
  ];
  for (const [px, py, sx] of prongs) {
    discB(px, py, 4.4, (u, v, d) => d > 0.74 ? 2 : (u * sx < 0.1 && v < 0.25 ? 1 : 2));
  }

  // Bottom teardrop charm bead
  discB(cx, 134.8, 5.4, (u, v, d, x, y) => {
    if (d > 0.75) return 2;
    return (u + v < -0.2) ? 1 : (bayer[((y & 3) << 2) | (x & 3)] < 11 ? 2 : 1);
  });

  // Bake outer 2px ink contour around static metalwork
  const baked = new Uint8Array(sz * sz);
  for (let y = 0; y < sz; y++) {
    for (let x = 0; x < sz; x++) {
      const i = y * sz + x;
      if (base[i]) {
        baked[i] = base[i];
      } else {
        let hit = false;
        if (x > 1 && base[i - 1]) hit = true;
        else if (x < sz - 2 && base[i + 1]) hit = true;
        else if (y > 1 && base[i - sz]) hit = true;
        else if (y < sz - 2 && base[i + sz]) hit = true;
        else if (x > 2 && base[i - 2]) hit = true;
        else if (y > 2 && base[i - sz * 2]) hit = true;
        if (hit) baked[i] = 2;
      }
    }
  }

  const buf = new Uint8Array(sz * sz);

  function sparkle(px, py, r) {
    const xi = Math.round(px), yi = Math.round(py);
    for (let d = -r - 1; d <= r + 1; d++) {
      if (xi + d >= 2 && xi + d < sz - 2) buf[yi * sz + xi + d] = 2;
      if (yi + d >= 2 && yi + d < sz - 2) buf[(yi + d) * sz + xi] = 2;
    }
    for (let oy = -r; oy <= r; oy++) {
      for (let ox = -r; ox <= r; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= Math.max(2, Math.floor(r * 0.5) + 1)) {
          buf[(yi + oy) * sz + xi + ox] = 2;
        }
      }
    }
    for (let d = -r + 1; d <= r - 1; d++) {
      buf[yi * sz + xi + d] = 1;
      buf[(yi + d) * sz + xi] = 1;
    }
    buf[yi * sz + xi] = 1;
  }

  return function(frame = 0) {
    buf.set(baked);
    const f = ((frame % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;

    // Animated swirling play-of-color facets inside luminous milky teardrop opal
    for (let y = 46; y <= 125; y++) {
      const row = y * sz;
      for (let x = 40; x <= 115; x++) {
        const i = row + x;
        if (!opalMask[i]) continue;
        const u = opalU[i];
        const v = opalV[i];
        const r2 = u * u + v * v * 0.72;
        const bVal = bayer[((y & 3) << 2) | (x & 3)];

        // Base dome lighting (bright luminous upper-left, gently dithered lower-right)
        const baseShade = (0.48 - (-0.36 * u - 0.52 * v - r2 * 0.42 + 0.55)) * 10.5;
        let px = bVal < baseShade ? 2 : 1;

        // Distinct engraved fire ribbons sweeping through the stone
        const fade = Math.max(0, 1 - r2 * 0.65);
        const w1 = Math.sin(u * 3.2 + v * 2.2 - ph) * Math.cos(v * 2.8 + u * 1.4 + ph * 0.5) * fade;
        const w2 = Math.sin(u * 2.8 - v * 3.0 + ph + 1.8) * Math.cos(u * 1.8 + v * 2.0) * fade;
        const w3 = Math.sin(u * 2.4 + v * 3.4 + ph + 3.9) * Math.cos(v * 1.6 - u * 2.3 - ph * 0.5) * fade;

        if (w1 > 0.28) {
          // Crisp diagonal parallel engraving band
          px = (((x + y) & 3) === 0) ? 2 : 1;
          if (w1 > 0.52) px = (((x + y) % 3) === 0) ? 1 : 2;
        } else if (w2 > 0.26) {
          // Fine cross-hatched iridescent facet pocket
          px = ((((x - y) & 3) === 0) || (((x + y) & 3) === 0)) ? 2 : 1;
        } else if (w3 > 0.30) {
          // Sparkling stipple flash
          px = bVal < 10.5 ? 2 : 1;
        }

        // Crisp glossy dome crescent highlight along upper-left curve
        if (u > -0.70 && u < -0.10 && v > -0.64 && v < 0.22) {
          const arc = Math.abs(Math.hypot(u + 0.04, v * 0.86 + 0.08) - 0.52);
          if (arc < 0.13) px = 1;
          else if (arc < 0.18 && u < -0.25) px = 2;
        }

        // Bright lower-right rim bounce
        if (u > 0.30 && v > 0.42 && v < 0.78 && Math.abs(r2 - 0.85) < 0.14) px = 1;

        buf[i] = px;
      }
    }

    // Crisp black-halo diamond sparkles twinkling around pendant
    const s1 = Math.sin(ph);
    const s2 = Math.sin(ph + 2.1);
    const s3 = Math.sin(ph + 4.3);
    if (s1 > 0.28) sparkle(36, 56, s1 > 0.74 ? 8 : 5);
    if (s2 > 0.28) sparkle(116, 86, s2 > 0.74 ? 8 : 5);
    if (s3 > 0.34) sparkle(68, 70, s3 > 0.78 ? 6 : 4);

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return opal_tear_pendant_eq_mono;
}
]);
