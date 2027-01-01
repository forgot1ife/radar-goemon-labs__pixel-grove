window.pixelBatch("9091-16bit",[
function(){
const body_open_hand_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#2b1822"),
    s0: c32("#a85c4f"),
    s1: c32("#cf7d65"),
    s2: c32("#eba081"),
    s3: c32("#fabfa0"),
    s4: c32("#ffdec4"),
    s5: c32("#fff2e6"),
    pk0: c32("#de7b80"),
    pk1: c32("#f7a8a8"),
    cr: c32("#b56254"),
    wv: c32("#ffe394"),
    W: c32("#ffffff")
  };

  function tpx(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    tmp[y * S + x] = col;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) buf[idx] = edge;
      }
    }
    tmp.fill(0);
  }

  // Distance to a tapered rounded capsule segment (x0,y0,r0) -> (x1,y1,r1)
  function segDist(px, py, x0, y0, r0, x1, y1, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / len2));
    const cx = x0 + dx * t;
    const cy = y0 + dy * t;
    const r = r0 + (r1 - r0) * t;
    return Math.hypot(px - cx, py - cy) - r;
  }

  // Local hand geometry centered around wrist pivot (0, 0), pointing UP (-y)
  const CAPS = [
    // Wrist cuff
    [-5.5, -2.5, 4.4,  6.2, -2.5, 4.4],
    // Palm plump rounded mound (left/center/right blending)
    [-8.5, -14.0, 6.2,  8.5, -15.5, 6.2],
    [-6.0, -21.5, 6.0,  7.0, -22.5, 6.0],
    [-6.5, -7.5,  4.8,  6.5, -7.5,  4.8],
    // Thumb angled warmly out-left
    [-9.5, -14.5, 4.6, -18.5, -25.0, 3.6],
    // Index finger
    [-6.5, -25.0, 3.4, -10.5, -43.0, 3.0],
    // Middle finger (tallest)
    [-0.5, -26.5, 3.5, -1.0,  -47.5, 3.1],
    // Ring finger
    [5.5,  -25.5, 3.3,  8.2,  -44.0, 2.9],
    // Pinky finger
    [10.2, -22.5, 3.0, 15.8,  -36.0, 2.6]
  ];

  // Fingertip centers for cute rosy tip pads
  const TIPS = [
    [-18.5, -25.0],
    [-10.5, -43.0],
    [-1.0,  -47.5],
    [8.2,   -44.0],
    [15.8,  -36.0]
  ];

  function handSdf(lx, ly) {
    let d = 999;
    for (const c of CAPS) {
      const cd = segDist(lx, ly, c[0], c[1], c[2], c[3], c[4], c[5]);
      if (cd < d) d = cd;
    }
    return d;
  }

  function waveArc(side, ang, rad, col) {
    const cx = 34, cy = 48;
    const base = side < 0 ? Math.PI + 0.52 : -0.52;
    for (let k = -0.22; k <= 0.22; k += 0.05) {
      const a = base + k + ang * 0.45;
      const px = Math.round(cx + Math.cos(a) * rad);
      const py = Math.round(cy + Math.sin(a) * rad);
      if (px > 3 && py > 3 && px < S - 3 && py < S - 3) {
        buf[py * S + px] = col;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Lively friendly bye-bye wave swinging smoothly twice in 48 frames
    const wave = Math.sin(f * Math.PI * 2 / 24);
    const ang = wave * 0.19; // +/- ~11 deg
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const px0 = 34, py0 = 56; // wrist pivot

    tmp.fill(0);
    for (let y = 5; y <= 61; y++) {
      for (let x = 5; x <= 62; x++) {
        // Transform canvas coords into local hand coords (slightly scaled down for clean margin)
        const s = 0.90;
        const dx = (x - px0) / s;
        const dy = (y - py0) / s;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;

        const d = handSdf(lx, ly);
        if (d > 0) continue;

        // Soft 3D rounded fleshy pillow shading from upper-left light
        const inner = Math.min(1, -d / 3.8);
        const shade = inner * 0.65 - (lx / 26) * 0.25 - (ly / 50) * 0.10;
        let col = C.s3;
        if (d > -0.95 && (lx > 4 || ly > -12)) col = C.s0;
        else if (shade > 0.68) col = C.s4;
        else if (shade > 0.36) col = C.s3;
        else if (shade > 0.10) col = C.s2;
        else col = C.s1;

        // Smooth fleshy pillow shading without harsh patch edge
        const palmDist = Math.hypot(lx + 0.5, ly + 17.0);
        if (palmDist < 5.5 && d < -2.2 && col === C.s2) {
          col = C.s3;
        }
        // Subtle inner wrist base shading
        if (ly > -3.5) {
          col = lx < 0 ? C.s2 : C.s0;
        }
        if (ly > -1.0) {
          col = C.s0;
        }

        // Cute soft rosy finger pads at each rounded fingertip
        for (let i = 0; i < TIPS.length; i++) {
          const td = Math.hypot(lx - TIPS[i][0], ly - TIPS[i][1]);
          if (td < 2.2) {
            col = (lx - TIPS[i][0] < 0 && ly - TIPS[i][1] < 0) ? C.s5 : C.pk1;
          }
        }

        // Subtle finger highlight along left side of each finger
        if (d > -2.0 && d < -0.5 && lx < -1 && ly < -25) col = C.s4;

        // Iconic soft palm crease lines (life line + heart line)
        // Heart line curve
        if (lx >= -6 && lx <= 10) {
          const hy = -23.0 + Math.pow((lx - 2) * 0.14, 2) * 3.0;
          if (Math.abs(ly - hy) < 0.58) col = C.cr;
        }
        // Life line curve around thumb pad
        if (lx >= -8 && lx <= -1 && ly >= -22 && ly <= -10) {
          const tx = -1.5 - Math.sqrt(Math.max(0, 36 - Math.pow(ly + 16, 2))) * 0.9;
          if (Math.abs(lx - tx) < 0.55) col = C.cr;
        }
        // Finger knuckle crease pips
        for (const [kx, ky] of [[-9.2, -33], [-0.8, -36], [7.2, -34], [13.5, -29]]) {
          if (Math.abs(ly - ky) < 0.5 && Math.abs(lx - kx) < 1.5) col = C.s1;
        }
        // Wrist line creases
        if (Math.abs(ly + 6.5) < 0.55 && Math.abs(lx) < 5.5) col = C.cr;
        // Soft thumb pad curve shadow
        if (Math.hypot(lx + 10.5, ly + 18) < 2.6 && Math.hypot(lx + 10.5, ly + 18) > 1.8 && lx > -10) {
          col = C.s2;
        }

        tpx(x, y, col);
      }
    }

    flush(C.K);

    // Friendly curved bye-bye motion wave lines near outer swing peak!
    if (wave > 0.48) {
      waveArc(1, ang, 31, C.wv);
      if (wave > 0.72) waveArc(1, ang, 34, C.W);
    }
    if (wave < -0.48) {
      waveArc(-1, ang, 31, C.wv);
      if (wave < -0.72) waveArc(-1, ang, 34, C.W);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_open_hand_16bit;
},
function(){
const body_white_tooth_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#23223b"),
    t0: c32("#8b9ec4"),
    t1: c32("#b5c5e3"),
    t2: c32("#d8e3f5"),
    t3: c32("#eef3fc"),
    t4: c32("#f9fbff"),
    t5: c32("#ffffff"),
    bl0: c32("#459ee8"),
    bl1: c32("#85d4ff"),
    bl2: c32("#ccf0ff"),
    gd: c32("#ffe87d"),
    W: c32("#ffffff")
  };

  function tpx(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    tmp[y * S + x] = col;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) buf[idx] = edge;
      }
    }
    tmp.fill(0);
  }

  // Smooth plump rounded molar SDF built from blended oval lobes
  function smin(a, b, k) {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
  }

  function ellDist(x, y, cx, cy, rx, ry) {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    return (Math.hypot(nx, ny) - 1.0) * Math.min(rx, ry);
  }

  function capDist(x, y, x0, y0, r0, x1, y1, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
    const cx = x0 + dx * t, cy = y0 + dy * t;
    return Math.hypot(x - cx, y - cy) - (r0 + (r1 - r0) * t);
  }

  function toothSdf(x, y) {
    // Left and right cute rounded crown cusps
    const cL = ellDist(x, y, 24.5, 20.5, 13.0, 12.2);
    const cR = ellDist(x, y, 43.5, 20.5, 13.0, 12.2);
    let d = smin(cL, cR, 4.5);
    // Mid crown belly fullness
    const belly = ellDist(x, y, 34.0, 29.0, 18.8, 12.5);
    d = smin(d, belly, 4.2);
    // Two tapering rounded roots curving gently inward at tip
    const rL = capDist(x, y, 23.5, 36.0, 8.8, 22.8, 53.0, 5.2);
    const rR = capDist(x, y, 44.5, 36.0, 8.8, 45.2, 53.0, 5.2);
    const roots = Math.min(rL, rR);
    d = smin(d, roots, 2.5);
    // Carve clean crisp valley cleft between the two roots
    const cleft = capDist(x, y, 34.0, 48.0, 3.6, 34.0, 62.0, 6.2);
    d = Math.max(d, -cleft);
    return d;
  }

  function drawSparkle(cx, cy, size, onWhite) {
    if (size <= 0) return;
    cx = Math.round(cx); cy = Math.round(cy);
    // Crisp blue-ice rim around white star so it sparkles brightly even on white enamel!
    const rim = onWhite ? C.bl0 : C.bl1;
    const tip = onWhite ? C.bl1 : C.gd;
    for (let k = 1; k <= size; k++) {
      const c = k === size ? tip : C.W;
      if (onWhite && k <= size) {
        if (cx - k - 1 > 2 && !buf[cy * S + cx - k - 1]) buf[cy * S + cx - k - 1] = rim;
        buf[(cy - 1) * S + (cx - k)] = rim;
        buf[(cy + 1) * S + (cx - k)] = rim;
        buf[(cy - 1) * S + (cx + k)] = rim;
        buf[(cy + 1) * S + (cx + k)] = rim;
        buf[(cy - k) * S + (cx - 1)] = rim;
        buf[(cy - k) * S + (cx + 1)] = rim;
        buf[(cy + k) * S + (cx - 1)] = rim;
        buf[(cy + k) * S + (cx + 1)] = rim;
      }
      buf[cy * S + (cx - k)] = c;
      buf[cy * S + (cx + k)] = c;
      buf[(cy - k) * S + cx] = c;
      buf[(cy + k) * S + cx] = c;
    }
    buf[cy * S + cx] = C.W;
    if (size >= 3) {
      buf[(cy - 1) * S + (cx - 1)] = C.W;
      buf[(cy - 1) * S + (cx + 1)] = C.W;
      buf[(cy + 1) * S + (cx - 1)] = C.W;
      buf[(cy + 1) * S + (cx + 1)] = C.W;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Subtle gleam wave traveling diagonally across the enamel
    const gleam = ((f % 48) / 48) * 68 - 10;
    // Tiny gentle cheer bounce synced softly with sparkles
    const bobY = Math.round(Math.sin(f * Math.PI * 2 / 48) * 0.7);

    tmp.fill(0);
    for (let y = 6; y <= 62; y++) {
      for (let x = 8; x <= 60; x++) {
        const ly = y - bobY;
        const d = toothSdf(x, ly);
        if (d > 0) continue;

        const nx = (x - 34) / 22;
        const ny = (ly - 30) / 26;
        const inner = Math.min(1, -d / 4.2);

        // Dimensional porcelain tooth shading: cool sky-blue-lavender shadows!
        let col = C.t4;
        if (d > -1.3 && (nx > 0.25 || ny > 0.35)) {
          col = C.t0;
        } else if (d > -2.3 && (nx > 0.45 || ny > 0.50)) {
          col = C.t1;
        } else if (ny > 0.28 || nx > 0.45) {
          col = C.t2;
        } else if (ny > 0.05 || nx > 0.18) {
          col = C.t3;
        } else {
          col = C.t5;
        }

        // Shade inner arch between the two roots nicely
        if (ly > 39 && Math.abs(x - 34) < 8.5) {
          col = Math.abs(x - 34) < 5.5 ? C.t0 : C.t1;
        }

        // Subtle crown top dimple curve crease between twin cusps
        const cuspY = 17.5 - Math.abs(x - 34) * 0.28;
        if (Math.abs(x - 34) < 6.5 && ly > 12 && ly < 22) {
          if (Math.abs(ly - (16.0 - Math.abs(x - 34) * 0.25)) < 1.1) col = C.t1;
        }
        void cuspY;

        // Traveling glossy diagonal enamel shine band
        const diag = (x - 14) * 0.75 + (ly - 10) * 0.55;
        if (Math.abs(diag - gleam) < 3.4) col = C.t5;
        else if (Math.abs(diag - gleam) < 5.2 && col === C.t2) col = C.t3;

        // Lush big glossy bean highlight on upper-left crown cheek
        if (Math.hypot((x - 22.5) / 4.2, (ly - 19.5) / 6.0) <= 1.0 && inner > 0.25) {
          col = C.t5;
        }
        if (Math.hypot((x - 22.0) / 1.8, (ly - 29.0) / 2.2) <= 1.0) {
          col = C.t5;
        }
        // Subtle glossy sheen rim on right cusp shoulder
        if (x >= 44 && x <= 49 && ly >= 14 && ly <= 17 && inner > 0.35) {
          col = C.t5;
        }
        // Cute tiny cool cyan enamel glint near lower-left root
        if (d > -2.4 && d < -0.9 && x < 24 && ly > 28 && ly < 44) {
          col = C.bl2;
        }

        tpx(x, y, col);
      }
    }
    flush(C.K);

    // THREE white starlight sparkles twinkling in sequence across the tooth surface!
    // Sparkle 1 (upper-left crown edge): peaks around f=6
    const s1 = f < 16 ? [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 1, 0, 0, 0, 0, 0][f] : 0;
    // Sparkle 2 (right cheek surface): peaks around f=22
    const s2 = (f >= 14 && f < 31) ? [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 1, 0, 0, 0, 0, 0, 0][f - 14] : 0;
    // Sparkle 3 (lower-left waist/root edge): peaks around f=38
    const s3 = (f >= 30 && f < 47) ? [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 1, 0, 0, 0, 0, 0, 0][f - 30] : 0;

    drawSparkle(21, 14 + bobY, s1, true);
    drawSparkle(47, 29 + bobY, s2, true);
    drawSparkle(19, 43 + bobY, s3, false);

    // Subtle secondary ambient tiny dot twinkle near upper-right edge
    if (f >= 24 && f <= 30) {
      drawSparkle(53, 15 + bobY, [0, 1, 2, 2, 1, 0, 0][f - 24], false);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_white_tooth_16bit;
},
function(){
const body_brain_idea_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#2d1629"),
    p0: c32("#99395d"),
    p1: c32("#c75679"),
    p2: c32("#e87b9a"),
    p3: c32("#ffa8bf"),
    p4: c32("#ffd1dc"),
    p5: c32("#fff0f5"),
    st: c32("#c96b85"),
    y0: c32("#d98b14"),
    y1: c32("#ffbe2e"),
    y2: c32("#ffe666"),
    y3: c32("#fff7bd"),
    W: c32("#ffffff")
  };

  function tpx(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    tmp[y * S + x] = col;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) buf[idx] = edge;
      }
    }
    tmp.fill(0);
  }

  function drawFold(pts, r) {
    // Draw plump shaded sausage-like gyrus fold curve with dark crease border
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
      for (let k = 0; k <= n; k++) {
        const t = k / n;
        const cx = x0 + (x1 - x0) * t;
        const cy = y0 + (y1 - y0) * t;
        for (let dy = -Math.ceil(r + 1.2); dy <= Math.ceil(r + 1.2); dy++) {
          for (let dx = -Math.ceil(r + 1.2); dx <= Math.ceil(r + 1.2); dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r + 1.0 && d > r - 0.1) {
              if (dx > -0.2 || dy > 0.2) tpx(cx + dx, cy + dy, C.p0);
            }
          }
        }
      }
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
      for (let k = 0; k <= n; k++) {
        const t = k / n;
        const cx = x0 + (x1 - x0) * t;
        const cy = y0 + (y1 - y0) * t;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r) {
              const l = -0.45 * (dx / r) - 0.55 * (dy / r);
              let col = C.p2;
              if (l > 0.55) col = C.p4;
              else if (l > 0.12) col = C.p3;
              else if (l > -0.35) col = C.p2;
              else col = C.p1;
              tpx(cx + dx, cy + dy, col);
            }
          }
        }
      }
    }
  }

  function star(x, y, r, col) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    buf[y * S + x] = C.W;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : C.W;
      if (x - k > 2) buf[y * S + x - k] = c;
      if (x + k < S - 2) buf[y * S + x + k] = c;
      if (y - k > 2) buf[(y - k) * S + x] = c;
      if (y + k < S - 2) buf[(y + k) * S + x] = c;
    }
  }

  function drawSparkBurst(cx, cy, f) {
    // Crisp glowing golden idea spark star right above the brain center
    const pulse = 0.5 + 0.5 * Math.sin(f * Math.PI * 2 / 24);
    const coreR = 2.6 + pulse * 1.1;

    tmp.fill(0);
    // Warm golden diamond halo + crisp white core
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        const euc = Math.hypot(dx, dy);
        if (euc <= coreR) {
          tpx(cx + dx, cy + dy, euc < coreR * 0.55 ? C.W : C.y3);
        } else if (man <= 6 + Math.round(pulse * 1.6) && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1)) {
          tpx(cx + dx, cy + dy, man < 5 ? C.y2 : C.y1);
        }
      }
    }
    flush(C.y0);

    // Radiating lively diagonal spark dashes around the crown
    const rayLen = 3 + Math.round(pulse * 1.8);
    const rayStart = 8 + Math.round(pulse * 1.5);
    const angles = [-Math.PI * 0.5, -Math.PI * 0.78, -Math.PI * 0.22, -Math.PI * 0.96, -Math.PI * 0.04];
    for (let i = 0; i < angles.length; i++) {
      const a = angles[i];
      const off = (i & 1) ? 0 : 1;
      for (let k = rayStart; k <= rayStart + rayLen - off; k++) {
        const rx = Math.round(cx + Math.cos(a) * k);
        const ry = Math.round(cy + 3 + Math.sin(a) * k);
        if (rx > 3 && ry > 3 && rx < S - 3 && ry < S - 3) {
          buf[ry * S + rx] = k === rayStart ? C.W : (k < rayStart + 2 ? C.y2 : C.y1);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Gentle living pulse
    const pulse = Math.sin(f * Math.PI * 2 / 24);
    const scale = 1.0 + pulse * 0.045;
    const cx = 34, cy = 40;

    // 1. Small cute rounded brain stem at bottom-center
    tmp.fill(0);
    for (let y = 50; y <= 59; y++) {
      const w = 4.2 - (y - 50) * 0.14;
      for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) {
        tpx(x, y, x < cx ? C.st : C.p0);
      }
    }
    flush(C.K);

    // 2. Plump twin pink hemispheres base silhouette
    tmp.fill(0);
    const blobs = [
      // Left hemisphere cluster (slightly puffed outer curves!)
      [-10.5 * scale, -8.0 * scale, 10.2 * scale, 9.2 * scale],
      [-13.0 * scale,  0.5 * scale, 10.4 * scale, 9.5 * scale],
      [-9.0  * scale,  7.5 * scale, 9.5  * scale, 8.2 * scale],
      // Right hemisphere cluster
      [ 10.5 * scale, -8.0 * scale, 10.2 * scale, 9.2 * scale],
      [ 13.0 * scale,  0.5 * scale, 10.4 * scale, 9.5 * scale],
      [ 9.0  * scale,  7.5 * scale, 9.5  * scale, 8.2 * scale]
    ];

    for (let y = 18; y <= 58; y++) {
      for (let x = 8; x <= 60; x++) {
        const lx = x - cx, ly = y - cy;
        let hit = false;
        let best = 999;
        for (const [bx, by, rx, ry] of blobs) {
          const d = Math.hypot((lx - bx) / rx, (ly - by) / ry);
          if (d < best) best = d;
          if (d <= 1.0) hit = true;
        }
        // Subtle inner cleft notch between left and right halves
        if (Math.abs(lx) < 1.1 && Math.abs(ly) > 12.5) hit = false;
        if (!hit) continue;

        let col = C.p2;
        const l = -0.35 * (lx / 22) - 0.55 * (ly / 18) + (1 - best) * 0.45;
        if (l > 0.48) col = C.p4;
        else if (l > 0.14) col = C.p3;
        else if (l > -0.20) col = C.p2;
        else col = C.p1;
        if (ly > 10 && Math.abs(lx) > 8) col = C.p0;
        tpx(x, y, col);
      }
    }

    // 3. Signature rounded brain gyri folds sculpted cleanly on both lobes!
    const s = scale;
    // Left folds
    drawFold([[cx - 4 * s, cy - 11 * s], [cx - 12 * s, cy - 10 * s], [cx - 15 * s, cy - 4 * s]], 3.0);
    drawFold([[cx - 16 * s, cy + 1 * s], [cx - 10 * s, cy - 2 * s], [cx - 4 * s, cy + 2 * s]], 2.9);
    drawFold([[cx - 13 * s, cy + 8 * s], [cx - 7 * s, cy + 6 * s], [cx - 3 * s, cy + 9 * s]], 2.8);
    // Right folds (mirror-organic)
    drawFold([[cx + 4 * s, cy - 11 * s], [cx + 12 * s, cy - 10 * s], [cx + 15 * s, cy - 4 * s]], 3.0);
    drawFold([[cx + 16 * s, cy + 1 * s], [cx + 10 * s, cy - 2 * s], [cx + 4 * s, cy + 2 * s]], 2.9);
    drawFold([[cx + 13 * s, cy + 8 * s], [cx + 7 * s, cy + 6 * s], [cx + 3 * s, cy + 9 * s]], 2.8);

    // Crisp central longitudinal sulcus dividing left & right brain halves
    for (let y = Math.round(cy - 15 * s); y <= Math.round(cy + 13 * s); y++) {
      const waveX = Math.round(Math.sin(y * 0.45) * 0.5);
      tpx(cx + waveX, y, C.p0);
      if (y < cy + 10 * s && y > cy - 13 * s) {
        tpx(cx + waveX - 1, y, C.p1);
      }
    }

    // Lush glossy white-pink specular highlights on top lobes
    for (let dx = -2; dx <= 2; dx++) tpx(cx - 10 * s + dx, cy - 11 * s, C.p5);
    tpx(cx - 12 * s, cy - 10 * s, C.p5);
    tpx(cx + 8 * s, cy - 11 * s, C.p5);
    tpx(cx + 9 * s, cy - 11 * s, C.p5);
    // Subtle warm golden glow reflection along top ridge when spark pulses bright
    if (pulse > 0.2) {
      for (let dx = -5; dx <= 5; dx += 2) {
        if (Math.abs(dx) > 1) tpx(cx + dx, cy - 13 * s, C.y3);
      }
    }

    flush(C.K);

    // 4. Golden eureka spark burst popping above the brain!
    drawSparkBurst(cx, 12, f);

    // Drifting tiny twinkling golden idea motes popping on either side
    const m1 = (f + 4) % 24;
    if (m1 < 12) {
      const y = 20 - Math.floor(m1 * 0.7);
      star(13, y, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0, 0, 0][m1], C.y2);
    }
    const m2 = (f + 16) % 24;
    if (m2 < 12) {
      const y = 21 - Math.floor(m2 * 0.7);
      star(54, y, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0, 0, 0][m2], C.y2);
    }
    const m3 = (f + 10) % 24;
    if (m3 < 9) {
      star(47, 11 - Math.floor(m3 * 0.3), [0, 1, 2, 2, 1, 1, 0, 0, 0][m3], C.y3);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_brain_idea_16bit;
},
function(){
const body_lungs_breath_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#2b1521"),
    c0: c32("#8f2c3e"),
    c1: c32("#bd4251"),
    c2: c32("#e36469"),
    c3: c32("#fa8c88"),
    c4: c32("#ffbab2"),
    c5: c32("#ffe3de"),
    tr0: c32("#7890b0"),
    tr1: c32("#a8bdd6"),
    tr2: c32("#d6e4f2"),
    tr3: c32("#f2f7fc"),
    br: c32("#f5bcc0"),
    air: c32("#c2eeff"),
    W: c32("#ffffff")
  };

  function tpx(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    tmp[y * S + x] = col;
  }

  function tline(x0, y0, x1, y1, col, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      for (let dy = -w; dy <= w; dy++) {
        for (let dx = -w; dx <= w; dx++) {
          if (dx * dx + dy * dy <= w * w + 0.15) tpx(x + dx, y + dy, col);
        }
      }
    }
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) buf[idx] = edge;
      }
    }
    tmp.fill(0);
  }

  // Smooth pear-bean rounded lung lobe SDF for left (-1) or right (+1)
  function lungDist(x, y, side, cx, cy, sx, sy) {
    const lx = (x - cx) * side; // positive toward outer shoulder
    const ly = y - cy;
    // Gently tilted outward toward bottom base
    const centerShift = 12.2 + ly * 0.16;
    const rx = (10.2 + Math.max(0, ly * 0.12)) * sx;
    const ry = 18.8 * sy;
    const nx = (lx - centerShift) / rx;
    const ny = ly / ry;
    // Flatten slightly along inner edge toward trachea/heart space
    const innerCurve = lx < 6.0 ? (6.0 - lx) * 0.25 : 0;
    // Gently concave bottom diaphragm base
    let d = Math.hypot(nx, ny) - 1.0 + innerCurve * 0.28;
    if (ny > 0.62 && Math.abs(nx) < 0.72) {
      d += (0.72 - Math.abs(nx)) * (ny - 0.62) * 0.8;
    }
    return d;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Calm slow deep breathing cycle (inhale 0..22, hold, exhale 24..47)
    const breath = 0.5 - 0.5 * Math.cos(f * Math.PI * 2 / 48);
    const sx = 0.94 + breath * 0.18;
    const sy = 0.96 + breath * 0.10;
    const cx = 34;
    const cy = 38 - breath * 1.2;

    // 1. Plump coral-pink left & right lung lobes
    for (const side of [-1, 1]) {
      tmp.fill(0);
      for (let y = 14; y <= 62; y++) {
        for (let x = 5; x <= 63; x++) {
          const d = lungDist(x, y, side, cx, cy, sx, sy);
          if (d > 0) continue;

          const lx = (x - cx) * side;
          const ly = y - cy;
          const inner = Math.min(1, -d * 2.2);
          const l = -0.35 * ((x - cx) / 24) - 0.50 * (ly / 20) + inner * 0.50 + breath * 0.10;

          let col = C.c2;
          if (d > -0.10 && (x > cx + 4 || ly > 8)) col = C.c0;
          else if (l > 0.62) col = C.c4;
          else if (l > 0.30) col = C.c3;
          else if (l > -0.04) col = C.c2;
          else if (l > -0.36) col = C.c1;
          else col = C.c0;

          // Subtle rounded lobe fissure lines (anatomical charm!)
          if (side === -1) {
            if (Math.abs(ly - (lx * -0.38 + 4.5)) < 0.72 && d < -0.14) col = C.c0;
          } else {
            if (Math.abs(ly - (lx * -0.35 + 2.0)) < 0.72 && d < -0.14) col = C.c0;
            if (Math.abs(ly - (lx * 0.25 + 6.5)) < 0.68 && lx > 10 && d < -0.16) col = C.c0;
          }

          // Glossy coral-peach shoulder highlight pill
          const hx = (x - (cx + side * (12 * sx) - 2)) / 3.2;
          const hy = (y - (cy - 10 * sy)) / 5.5;
          if (Math.hypot(hx, hy) <= 1.0 && d < -0.22) {
            col = side === -1 ? C.c5 : C.c4;
          }

          tpx(x, y, col);
        }
      }

      // Soft delicate inner bronchial tree glow pulsing gently with breath!
      const bCol = breath > 0.55 ? C.W : C.br;
      tline(cx + side * 6, 30, cx + side * (14 * sx), 35, bCol, 0);
      tline(cx + side * (14 * sx), 35, cx + side * (17 * sx), 30, bCol, 0);
      tline(cx + side * (14 * sx), 35, cx + side * (16 * sx), 42, bCol, 0);
      tline(cx + side * (14 * sx), 35, cx + side * (11 * sx), 45, bCol, 0);

      flush(C.K);
    }

    // 2. Central ringed trachea windpipe branching into both lungs
    tmp.fill(0);
    // Main left/right bronchi branches
    tline(cx - 1, 25, cx - 10, 31, C.tr1, 2.2);
    tline(cx + 1, 25, cx + 10, 31, C.tr1, 2.2);
    tline(cx - 1, 24, cx - 10, 30, C.tr3, 1.0);
    tline(cx + 1, 24, cx + 10, 30, C.tr2, 1.0);

    // Vertical windpipe cylinder (y: 10..27)
    for (let y = 10; y <= 27; y++) {
      const isRing = (y % 4 === 0 || y % 4 === 1);
      for (let dx = -3; dx <= 3; dx++) {
        let col;
        if (isRing) {
          col = dx <= -1 ? C.tr3 : dx <= 1 ? C.tr2 : C.tr0;
        } else {
          col = dx <= -1 ? C.tr2 : dx <= 1 ? C.tr1 : C.tr0;
        }
        tpx(cx + dx, y, col);
      }
    }
    // Rounded top rim opening of trachea
    for (let dx = -3; dx <= 3; dx++) {
      tpx(cx + dx, 9, C.tr3);
      if (Math.abs(dx) <= 2) tpx(cx + dx, 10, C.tr0);
    }
    flush(C.K);

    // Gentle clean airflow wisps rising in / exhaling softly at trachea top
    if (f < 22) {
      // Inhale soft breeze arrows/dots drifting DOWN toward top opening
      const dy = Math.floor((f / 22) * 5);
      if (4 + dy < 8) {
        buf[(4 + dy) * S + (cx - 1)] = C.air;
        buf[(4 + dy) * S + (cx + 2)] = C.W;
      }
    } else if (f >= 26 && f < 44) {
      // Exhale wisps floating gently UP from opening
      const dy = Math.floor(((f - 26) / 18) * 4);
      const y = 7 - dy;
      if (y > 3) {
        buf[y * S + (cx - 2)] = C.air;
        buf[y * S + (cx + 2)] = C.air;
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_lungs_breath_16bit;
},
function(){
const body_footprint_pair_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#2b1721");
  const W = c32("#ffffff");
  const GL = c32("#fff09e");

  // Warm cozy sandy-peach footprint ramp
  const REST = [c32("#8c443c"), c32("#ba6454"), c32("#de886f"), c32("#f7b294"), c32("#ffdcc4")];
  // Bright glowing coral-gold tint when actively stepping/bouncing!
  const LIT  = [c32("#a84d3b"), c32("#db7456"), c32("#f79f74"), c32("#ffd099"), c32("#fff2c9")];

  function tpx(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    tmp[y * S + x] = col;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) buf[idx] = edge;
      }
    }
    tmp.fill(0);
  }

  function smin(a, b, k) {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
  }

  function ellDist(x, y, cx, cy, rx, ry) {
    return (Math.hypot((x - cx) / rx, (y - cy) / ry) - 1.0) * Math.min(rx, ry);
  }

  // Draw one complete cute bare footprint centered at (ox, oy)
  // side = -1 for LEFT foot (big toe on RIGHT/inner), +1 for RIGHT foot (big toe on LEFT/inner)
  function drawFoot(ox, oy, side, glowAmt, scale) {
    const R = glowAmt > 0.35 ? LIT : REST;
    // Slight natural outward toe-splay tilt
    const ang = side * 0.14;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    tmp.fill(0);
    // Scan bounding area around foot
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const lx = (dx * ca + dy * sa) / scale;
        const ly = (-dx * sa + dy * ca) / scale;

        // Flip X so positive tx = OUTER (pinky) edge, negative tx = INNER (big toe) edge
        const tx = lx * side;

        // Sole pad: forefoot ball + gently curved mid-arch + plump rounded heel
        const ball = ellDist(tx, ly, 0.2, -3.5, 8.8, 7.6);
        const outerBridge = ellDist(tx, ly, 3.0, 6.2, 5.2, 7.8);
        const heel = ellDist(tx, ly, 0.5, 13.8, 6.6, 7.4);
        let d = smin(ball, outerBridge, 3.2);
        d = smin(d, heel, 3.5);
        // Sculpt soft curved inner arch cutout
        const archCut = ellDist(tx, ly, -7.2, 6.2, 5.2, 6.8);
        d = Math.max(d, -archCut);

        // Five cute plump graduated rounded toes along top arc!
        const toes = [
          [-5.0, -15.5, 3.7, 4.3], // Big toe
          [ 0.2, -16.8, 2.5, 3.1], // 2nd toe
          [ 4.2, -15.2, 2.3, 2.8], // 3rd toe
          [ 7.5, -12.6, 2.1, 2.5], // 4th toe
          [10.0,  -9.2, 1.9, 2.2]  // Pinky toe
        ];
        for (const [cx0, cy0, rx, ry] of toes) {
          const td = ellDist(tx, ly, cx0, cy0, rx, ry);
          if (td < d) d = td;
        }

        if (d > 0) continue;

        // Cushiony 3D sculpted pad lighting (upper-left bright, rim darkened)
        const inner = Math.min(1, -d / 2.8);
        const light = inner * 0.65 - (dx / 14) * 0.22 - (dy / 22) * 0.16 + glowAmt * 0.25;
        let col = R[2];
        if (d > -0.85 && (dx > 0 || dy > 0)) col = R[0];
        else if (light > 0.72) col = R[4];
        else if (light > 0.42) col = R[3];
        else if (light > 0.12) col = R[2];
        else col = R[1];

        // Cute tiny glossy top highlight dot on big toe & ball of foot
        if (Math.hypot(tx + 5.6, ly + 16.5) <= 1.2) col = glowAmt > 0.35 ? W : R[4];
        if (Math.hypot(tx + 1.8, ly + 5.5) <= 1.6 && inner > 0.45) col = R[4];

        tpx(ox + dx, oy + dy, col);
      }
    }
    flush(K);
  }

  function star(x, y, r, col) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    buf[y * S + x] = W;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : W;
      if (x - k > 2) buf[y * S + x - k] = c;
      if (x + k < S - 2) buf[y * S + x + k] = c;
      if (y - k > 2) buf[(y - k) * S + x] = c;
      if (y + k < S - 2) buf[(y + k) * S + x] = c;
    }
  }

  function patTicks(cx, cy, phase) {
    if (phase <= 0 || phase >= 1) return;
    const d = 2 + Math.round(phase * 3);
    const col = phase < 0.5 ? W : GL;
    if (cy - d > 3 && cx - 4 > 3) buf[(cy - d) * S + (cx - 4)] = col;
    if (cy - d - 1 > 3 && cx + 2 < S - 3) buf[(cy - d - 1) * S + (cx + 2)] = col;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Alternating playful pattering bounce:
    // Left bounces f=2..18, Right bounces f=26..42
    let lBounce = 0, rBounce = 0;
    let lGlow = 0, rGlow = 0;
    if (f >= 2 && f <= 18) {
      const t = (f - 2) / 16;
      lBounce = Math.sin(t * Math.PI);
      lGlow = lBounce;
    }
    if (f >= 26 && f <= 42) {
      const t = (f - 26) / 16;
      rBounce = Math.sin(t * Math.PI);
      rGlow = rBounce;
    }

    const lY = Math.round(30 - lBounce * 3.5);
    const rY = Math.round(39 - rBounce * 3.5);
    const lScale = 0.96 + lBounce * 0.08;
    const rScale = 0.96 + rBounce * 0.08;

    drawFoot(21, lY, -1, lGlow, lScale);
    drawFoot(46, rY,  1, rGlow, rScale);

    // Playful twinkle & step-pop accents alternating between feet!
    if (lGlow > 0.25) {
      const r = lGlow > 0.72 ? 3 : lGlow > 0.45 ? 2 : 1;
      star(12, lY - 14, r, GL);
      patTicks(21, lY - 19, lGlow);
    }
    if (rGlow > 0.25) {
      const r = rGlow > 0.72 ? 3 : rGlow > 0.45 ? 2 : 1;
      star(56, rY - 14, r, GL);
      patTicks(46, rY - 19, rGlow);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_footprint_pair_16bit;
},
function(){
const sci_test_tube_rack_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#261724"),
    w0: c32("#4d2817"),
    w1: c32("#784223"),
    w2: c32("#a66335"),
    w3: c32("#d18e54"),
    w4: c32("#f0ba7d"),
    gl0: c32("#7ca3bd"),
    gl1: c32("#b5d6eb"),
    gl2: c32("#dff3fc"),
    gl3: c32("#f5fcff"),
    W: c32("#ffffff"),
    // Liquids: [deep, mid, bright, top, bubble]
    red:   [c32("#7a1428"), c32("#c4253a"), c32("#f04d52"), c32("#ff8c80"), c32("#ffd1c7")],
    blue:  [c32("#123670"), c32("#2168bf"), c32("#47a4f0"), c32("#8cd4ff"), c32("#d4f2ff")],
    green: [c32("#0f5236"), c32("#1d8f56"), c32("#38c96e"), c32("#82eb98"), c32("#d1ffdb")]
  };

  function tpx(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    tmp[y * S + x] = col;
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const col = typeof fn === "function" ? fn(x + i, y + j, i, j) : fn;
        if (col) tpx(x + i, y + j, col);
      }
    }
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) buf[idx] = edge;
      }
    }
    tmp.fill(0);
  }

  function drawTube(cx, yTop, yBot, liqTop, ramp, f, phase) {
    const hw = 4.5;
    tmp.fill(0);

    // Cylindrical glass body with rounded U-bottom
    for (let y = yTop; y <= yBot; y++) {
      let half = hw;
      if (y > yBot - hw) {
        const dy = y - (yBot - hw);
        half = Math.sqrt(Math.max(0, hw * hw - dy * dy));
      }
      const wave = Math.sin(f * Math.PI * 2 / 24 + phase) * 0.7;

      for (let x = Math.ceil(cx - half); x <= Math.floor(cx + half); x++) {
        const nx = (x - cx) / (half || 1);
        const surfY = liqTop + Math.sin(nx * 2.5 + f * Math.PI * 2 / 24 + phase) * 0.65 + wave * 0.35;

        let col;
        if (y >= surfY) {
          // Inside vibrant colored liquid!
          if (y < surfY + 2.0) {
            // Glowing liquid meniscus ellipse
            col = Math.abs(nx) > 0.7 ? ramp[2] : ramp[3];
          } else {
            col = nx < -0.35 ? ramp[2] : nx < 0.35 ? ramp[1] : ramp[0];
            if (y > yBot - 2.0) col = ramp[0];
            // Soft bottom curved bounce highlight inside liquid
            if (y >= yBot - 4 && y <= yBot - 2 && nx < -0.1 && nx > -0.65) col = ramp[3];
          }
          // Vertical white glass specular gleam strip riding over liquid
          if (x === Math.round(cx - 2.2) && y < yBot - 2) col = ramp[4];
          if (x === Math.round(cx + 3.4) && y < yBot - 3) col = ramp[2];
        } else {
          // Empty upper transparent glass tube
          col = nx < -0.55 ? C.gl2 : nx < -0.2 ? C.gl3 : nx < 0.45 ? C.gl1 : C.gl0;
          if (x === Math.round(cx - 2.2)) col = C.W;
          if (x === Math.round(cx + 3.3)) col = C.gl2;
        }
        tpx(x, y, col);
      }
    }

    // Rising tiny bubbles inside the colored liquid
    for (let b = 0; b < 3; b++) {
      const cycle = ((f + phase * 5 + b * 16) % 48) / 48;
      const by = Math.round(yBot - 2 - cycle * (yBot - liqTop + 4));
      const bx = Math.round(cx + Math.sin(cycle * 6.28 + b * 2) * 1.8);
      if (by > liqTop + 1 && by < yBot - 1) {
        tpx(bx, by, ramp[4]);
        if (b === 0) tpx(bx - 1, by, C.W);
      } else if (by <= liqTop && by >= liqTop - 5) {
        // Tiny popping bubble right above meniscus!
        tpx(bx, by, b % 2 === 0 ? C.W : ramp[4]);
      }
    }

    // Flared top glass lip rim
    for (let x = cx - 6; x <= cx + 6; x++) {
      const nx = (x - cx) / 6;
      tpx(x, yTop, nx < 0.2 ? C.gl3 : C.gl1);
      tpx(x, yTop + 1, Math.abs(nx) < 0.7 ? C.gl0 : C.gl2);
    }
    tpx(cx - 4, yTop, C.W);
    tpx(cx - 3, yTop, C.W);

    flush(C.K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // 1. Back wall/pillars of wooden rack (drawn BEHIND tubes)
    tmp.fill(0);
    // Back upper rail
    rect(12, 23, 44, 5, (x, y) => y === 23 ? C.w2 : C.w0);
    // Left & right rear pillars
    rect(10, 17, 5, 39, (x, y) => x < 12 ? C.w2 : C.w0);
    rect(53, 17, 5, 39, (x, y) => x < 55 ? C.w1 : C.w0);
    // Bottom thick rack shelf deck (behind tube bottoms)
    rect(9, 51, 50, 7, (x, y) => {
      if (y === 51) return C.w3;
      if (y === 52) return C.w2;
      if (y >= 56) return C.w0;
      return ((x + Math.round(Math.sin(y * 0.4))) % 9 === 0) ? C.w0 : C.w1;
    });
    // Bottom rounded feet bevel
    rect(9, 57, 10, 3, (x, y) => y === 59 ? C.w0 : C.w1);
    rect(49, 57, 10, 3, (x, y) => y === 59 ? C.w0 : C.w1);
    flush(C.K);

    // 2. Three transparent glass test tubes holding red, blue, and green liquids!
    drawTube(20, 10, 50, 29, C.red,   f, 0.0);
    drawTube(34, 10, 50, 24, C.blue,  f, 2.1);
    drawTube(48, 10, 50, 31, C.green, f, 4.2);

    // 3. Front horizontal wooden crossbar clamping the middle of the test tubes!
    tmp.fill(0);
    // Left & right side post caps
    rect(8, 16, 6, 40, (x, y) => {
      if (y === 16) return C.w4;
      if (x <= 9) return C.w3;
      if (x <= 11) return C.w2;
      if (x === 12) return C.w1;
      return C.w0;
    });
    rect(54, 16, 6, 40, (x, y) => {
      if (y === 16) return C.w3;
      if (x <= 55) return C.w2;
      if (x <= 57) return C.w1;
      return C.w0;
    });

    // Front horizontal clamping rail (with subtle rounded cutouts wrapping around tubes)
    rect(12, 26, 44, 5, (x, y) => {
      if (y === 26) return C.w4;
      if (y === 27) return C.w3;
      if (y === 30) return C.w0;
      return ((x % 11) === 0) ? C.w1 : C.w2;
    });

    // Lower front plinth rail hiding extreme tube feet for grounded solidity
    rect(8, 52, 52, 6, (x, y) => {
      if (y === 52) return C.w4;
      if (y === 53) return C.w3;
      if (y >= 56) return C.w0;
      // Woodgrain horizontal lines
      if ((x + y * 2) % 13 === 0) return C.w1;
      return C.w2;
    });
    // Corner brass dowel pins holding wooden rack together
    for (const [px, py] of [[10, 28], [56, 28], [10, 54], [56, 54]]) {
      tpx(px, py, C.w4);
      tpx(px + 1, py, C.w3);
      tpx(px, py + 1, C.w0);
      tpx(px + 1, py + 1, C.w0);
    }

    flush(C.K);

    // Subtle crisp glass star twinkle popping above center blue tube
    if (f >= 14 && f <= 22) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0, 0][f - 14];
      if (r > 0) {
        buf[12 * S + 31] = C.W;
        for (let k = 1; k <= r; k++) {
          const c = k === r ? C.blue[4] : C.W;
          buf[12 * S + 31 - k] = c;
          buf[12 * S + 31 + k] = c;
          buf[(12 - k) * S + 31] = c;
          buf[(12 + k) * S + 31] = c;
        }
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_test_tube_rack_16bit;
},
function(){
const sci_glass_beaker_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#1a2033"),
    g0: c32("#6a91b5"),
    g1: c32("#9ec4e0"),
    g2: c32("#cbe6f7"),
    g3: c32("#eaf7ff"),
    W: c32("#ffffff"),
    b0: c32("#10306b"),
    b1: c32("#1a52ad"),
    b2: c32("#297ee0"),
    b3: c32("#54b3ff"),
    b4: c32("#9ce0ff"),
    b5: c32("#dcf7ff")
  };

  function tpx(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    tmp[y * S + x] = col;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) buf[idx] = edge;
      }
    }
    tmp.fill(0);
  }

  // Rising bubbles seeded cleanly inside the blue beaker
  const BUBBLES = [
    { x0: 25, phase: 0,  speed: 1.0, r: 2.0 },
    { x0: 36, phase: 16, speed: 1.0, r: 2.4 },
    { x0: 44, phase: 31, speed: 1.0, r: 1.6 },
    { x0: 30, phase: 22, speed: 2.0, r: 1.4 },
    { x0: 40, phase: 8,  speed: 2.0, r: 1.5 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    const cx = 35;
    const hw = 18.0; // wide chunky cylindrical beaker
    const yRim = 13;
    const yBot = 55;
    const liqBaseY = 27;

    tmp.fill(0);

    // 1. Main transparent glass beaker wall & vibrant blue liquid interior
    for (let y = yRim; y <= yBot + 4; y++) {
      // Slightly curve bottom base rim as an ellipse
      let curHW = hw;
      if (y > yBot - 2) {
        const dy = (y - (yBot - 2)) / 6.0;
        if (dy > 1.0) continue;
        curHW = hw * Math.sqrt(Math.max(0, 1.0 - dy * dy * 0.16));
      }

      for (let x = Math.ceil(cx - curHW); x <= Math.floor(cx + curHW); x++) {
        const nx = (x - cx) / (curHW || 1);
        const botCurve = (1 - nx * nx) * 2.4;
        const localBot = yBot + botCurve;
        if (y > localBot + 2.2) continue;

        // Sloshing liquid meniscus top surface wave
        const waveFront = Math.sin(nx * 2.8 + f * Math.PI * 2 / 24) * 1.4 + Math.cos(f * Math.PI * 2 / 48) * 0.6;
        const frontArcY = liqBaseY + Math.sqrt(Math.max(0, 1 - nx * nx * 0.85)) * 3.0 + waveFront;
        const backArcY  = liqBaseY - Math.sqrt(Math.max(0, 1 - nx * nx * 0.85)) * 2.5 - waveFront * 0.5;

        let col = C.g2;
        if (y >= localBot - 1.5) {
          // Thick refractive rounded glass base disk
          col = nx < -0.35 ? C.g3 : nx < 0.35 ? C.g1 : C.g0;
          if (y >= localBot + 0.5) col = C.g0;
        } else if (y >= frontArcY) {
          // Deep luminous cobalt-cyan liquid inside beaker!
          const depthFrac = (y - frontArcY) / (localBot - frontArcY || 1);
          if (Math.abs(nx) > 0.86) {
            // Glass side wall thickness framing liquid
            col = nx < 0 ? C.g3 : C.b0;
          } else if (depthFrac > 0.85) {
            col = C.b0;
          } else if (nx < -0.42) {
            col = depthFrac < 0.55 ? C.b3 : C.b2;
          } else if (nx < 0.25) {
            col = depthFrac < 0.35 ? C.b3 : depthFrac < 0.72 ? C.b2 : C.b1;
          } else {
            col = depthFrac < 0.5 ? C.b1 : C.b0;
          }
          // Bright liquid meniscus crest rim line
          if (y - frontArcY < 1.3 && Math.abs(nx) < 0.9) col = C.b5;
          // Curved bottom glass reflection bounce inside blue fluid
          if (depthFrac > 0.78 && depthFrac < 0.88 && nx > -0.55 && nx < 0.2) col = C.b3;
        } else if (y >= backArcY && Math.abs(nx) < 0.92) {
          // Shimmering top elliptical surface of the blue liquid!
          col = nx < -0.25 ? C.b5 : nx < 0.35 ? C.b4 : C.b3;
          if (y - backArcY < 1.1) col = C.b2;
        } else {
          // Upper clear hollow glass cylinder
          if (nx < -0.82) col = C.g3;
          else if (nx > 0.82) col = C.g0;
          else if (nx < -0.50) col = C.g3;
          else if (nx < 0.35) col = C.g2;
          else col = C.g1;
        }

        // Bold crisp vertical glass highlight reflection strip on left front!
        if (x >= cx - 12 && x <= cx - 9 && y >= yRim + 4 && y <= yBot - 2) {
          if (y >= frontArcY) {
            col = x === cx - 11 ? C.W : C.b4;
          } else {
            col = C.W;
          }
        }
        // Subtle crisp secondary cyan glint on right side glass
        if (x === cx + 14 && y >= yRim + 5 && y <= yBot - 4) {
          col = y >= frontArcY ? C.b3 : C.g3;
        }

        tpx(x, y, col);
      }
    }

    // 2. Flared upper rim ellipse & left pouring spout lip!
    for (let x = cx - hw - 6; x <= cx + hw + 2; x++) {
      const inSpout = x < cx - hw;
      const nx = (x - cx) / hw;
      if (inSpout) {
        const spT = (cx - hw - x) / 6.0; // 0..1 leftward spout taper
        const sy = yRim + 0.5 - spT * 0.8;
        tpx(x, sy - 1, C.g3);
        tpx(x, sy, C.W);
        tpx(x, sy + 1, C.g1);
        tpx(x, sy + 2, C.g0);
        continue;
      }
      if (Math.abs(nx) > 1.08) continue;
      const backY = yRim - Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx))) * 3.8;
      const frontY = yRim + Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx))) * 3.8;
      // Back rim lip
      tpx(x, backY - 1, C.g3);
      tpx(x, backY, C.g1);
      // Front thick rounded glass lip
      tpx(x, frontY - 1, C.g3);
      tpx(x, frontY, nx < 0.2 ? C.W : C.g2);
      tpx(x, frontY + 1, C.g0);
    }

    // 3. White graduation tick marks on front center-right (ZERO numbers or text!)
    for (let i = 0; i < 5; i++) {
      const ty = 22 + i * 7;
      const isMajor = (i & 1) === 0;
      const len = isMajor ? 9 : 5;
      const xStart = cx + 1;
      for (let k = 0; k < len; k++) {
        tpx(xStart + k, ty, k === 0 ? C.W : (ty >= liqBaseY + 2 ? C.b5 : C.W));
        if (isMajor && k < 7) {
          tpx(xStart + k, ty + 1, C.g0);
        }
      }
    }

    // 4. Rising bubbles inside the blue fluid & popping right at meniscus!
    for (const b of BUBBLES) {
      const t = (((f * b.speed) + b.phase) % 48) / 48;
      const by = Math.round(yBot - 2 - t * (yBot - liqBaseY + 6));
      const bx = Math.round(b.x0 + Math.sin(t * Math.PI * 2) * 1.4);
      if (by > liqBaseY + 1 && by < yBot - 1) {
        const r = b.r;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r) {
              tpx(bx + dx, by + dy, (dx < 0 && dy < 0) ? C.W : (d > r - 0.8 ? C.b4 : C.b3));
            }
          }
        }
      } else if (by <= liqBaseY + 1 && by >= liqBaseY - 4) {
        // Tiny effervescent burst bubble popping gently above surface
        tpx(bx, by, C.W);
        if (b.r >= 2.0 && by === liqBaseY - 2) {
          tpx(bx - 1, by, C.b5);
          tpx(bx + 1, by, C.b5);
        }
      }
    }

    flush(C.K);

    // Cute soft sparkle glint at spout & right meniscus edge
    if (f >= 18 && f <= 26) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0, 0][f - 18];
      if (r > 0) {
        buf[12 * S + 16] = C.W;
        for (let k = 1; k <= r; k++) {
          const c = k === r ? C.b4 : C.W;
          buf[12 * S + 16 - k] = c;
          buf[12 * S + 16 + k] = c;
          buf[(12 - k) * S + 16] = c;
          buf[(12 + k) * S + 16] = c;
        }
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_glass_beaker_16bit;
},
function(){
const sci_pipette_petri_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#1c1d30"),
    g0: c32("#688eb3"),
    g1: c32("#9ec4e0"),
    g2: c32("#cde6f7"),
    g3: c32("#ebf7ff"),
    W: c32("#ffffff"),
    b0: c32("#143c78"),
    b1: c32("#236dc4"),
    b2: c32("#45a4f0"),
    b3: c32("#87d4ff"),
    b4: c32("#ccf0ff"),
    r0: c32("#7a1b2d"),
    r1: c32("#ba2f42"),
    r2: c32("#e8545c"),
    r3: c32("#ff8f8c"),
    r4: c32("#ffcbc7")
  };

  function tpx(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    tmp[y * S + x] = col;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) buf[idx] = edge;
      }
    }
    tmp.fill(0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Cycle:
    // 0..11: rubber bulb gently squeezes, blue droplet grows at pipette tip
    // 12..23: droplet detaches and falls into Petri dish
    // 24..43: concentric ripples expand + tiny splash crown pops!
    // 44..47: ripples settle cleanly
    let squeeze = 0;
    if (f <= 11) squeeze = Math.sin(f / 11 * Math.PI * 0.5);
    else if (f <= 18) squeeze = Math.cos((f - 11) / 7 * Math.PI * 0.5);

    // 1. Wide 3/4 oval transparent glass Petri dish sitting at bottom
    const pcx = 34, pcy = 50;
    const prx = 24.5, pry = 8.8;
    const wallH = 6.5;

    tmp.fill(0);
    // Lower side glass wall of Petri dish
    for (let y = pcy; y <= pcy + pry + wallH; y++) {
      for (let x = Math.ceil(pcx - prx); x <= Math.floor(pcx + prx); x++) {
        const nx = (x - pcx) / prx;
        const ny = (y - (pcy + wallH)) / pry;
        const dBot = Math.hypot(nx, ny);
        const nyTop = (y - pcy) / pry;
        const dTop = Math.hypot(nx, nyTop);
        if (dBot > 1.0 && (y < pcy || y > pcy + wallH)) continue;
        if (y >= pcy && y <= pcy + wallH && Math.abs(nx) <= 1.0) {
          // Vertical curved outer dish wall showing blue liquid inside
          let col = nx < -0.5 ? C.b2 : nx < 0.35 ? C.b1 : C.b0;
          if (y >= pcy + wallH - 1) col = C.g0;
          if (dBot > 0.90) col = nx < 0 ? C.g2 : C.g0;
          tpx(x, y, col);
        } else if (dBot <= 1.0) {
          let col = nx < -0.35 ? C.b2 : nx < 0.45 ? C.b1 : C.b0;
          if (dBot > 0.88) col = C.g0;
          tpx(x, y, col);
        }
        void dTop;
      }
    }

    // Inner bright aqua blue surface inside Petri dish + animated concentric ripples!
    for (let y = Math.ceil(pcy - pry); y <= Math.floor(pcy + pry); y++) {
      for (let x = Math.ceil(pcx - prx); x <= Math.floor(pcx + prx); x++) {
        const nx = (x - pcx) / prx;
        const ny = (y - pcy) / pry;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;

        let col = C.b2;
        if (d > 0.88) {
          // Thick crisp oval glass upper rim highlight
          col = (ny < 0.2 && nx < 0.3) ? C.W : (ny < 0 ? C.g3 : C.g1);
        } else if (d > 0.78) {
          col = ny < 0 ? C.b1 : C.b3;
        } else {
          col = (nx < -0.2 && ny < 0.1) ? C.b3 : (nx > 0.35 && ny > 0.2) ? C.b1 : C.b2;
        }

        // Expanding concentric ripples triggered when droplet hits at f=23!
        if (f >= 23 && f <= 45) {
          const t1 = (f - 23) / 18;
          const r1 = t1 * 0.82;
          if (Math.abs(d - r1) < 0.085 && t1 < 1.0) {
            col = (ny > 0 || t1 < 0.4) ? C.W : C.b4;
          }
          if (f >= 29) {
            const t2 = (f - 29) / 16;
            const r2 = t2 * 0.74;
            if (Math.abs(d - r2) < 0.075 && t2 < 1.0) {
              col = C.b4;
            }
          }
        }
        tpx(x, y, col);
      }
    }

    // Glossy specular glass arc on front left wall
    for (let x = pcx - 17; x <= pcx - 9; x++) {
      const nx = (x - pcx) / prx;
      const y = Math.round(pcy + Math.sqrt(Math.max(0, 1 - nx * nx)) * pry + 3);
      tpx(x, y, C.W);
      tpx(x, y + 1, C.b3);
    }
    flush(C.K);

    // 2. Tiny splash crown ticks at impact moment (f=23..27)
    if (f >= 23 && f <= 27) {
      const sp = f - 23;
      const sCol = sp < 3 ? C.W : C.b3;
      const off = 2 + sp * 1.6;
      const h = Math.round(4 - sp * 0.8);
      if (pcx - off > 4) buf[(pcy - h) * S + Math.round(pcx - off)] = sCol;
      if (pcx + off < S - 4) buf[(pcy - h) * S + Math.round(pcx + off)] = sCol;
      if (sp <= 2) buf[(pcy - h - 2) * S + pcx] = C.W;
    }

    // 3. Glass Dropper Pipette hovering upright above Petri dish!
    // Vertical position with tiny playful recoil when squeezing
    const pipY = Math.round(squeeze * 1.0);
    tmp.fill(0);

    // Plump glossy red rubber squeeze bulb (y: 7..17)
    for (let y = 7 + pipY; y <= 18 + pipY; y++) {
      const t = (y - (7 + pipY)) / 11.0;
      const baseHalf = t < 0.55 ? 3.2 + Math.sin(t / 0.55 * Math.PI * 0.5) * 3.1 : 6.3 - (t - 0.55) * 5.2;
      const half = Math.max(2.2, baseHalf - squeeze * (1.2 - Math.abs(t - 0.45) * 1.5));
      for (let x = Math.ceil(pcx - half); x <= Math.floor(pcx + half); x++) {
        const nx = (x - pcx) / (half || 1);
        let col = C.r2;
        if (nx < -0.45) col = C.r3;
        else if (nx < 0.25) col = C.r2;
        else if (nx < 0.65) col = C.r1;
        else col = C.r0;
        if (y >= 16 + pipY) col = nx < 0 ? C.r1 : C.r0; // collared rubber flange
        // Cute specular oval shine on upper-left of bulb
        if (nx > -0.68 && nx < -0.22 && t > 0.16 && t < 0.48) col = C.r4;
        if (nx > -0.58 && nx < -0.35 && t > 0.22 && t < 0.36) col = C.W;
        tpx(x, y, col);
      }
    }
    // Slight thicker rubber collar ring holding pipette glass tube
    for (let x = pcx - 5; x <= pcx + 5; x++) {
      tpx(x, 18 + pipY, x < pcx ? C.r3 : C.r1);
      tpx(x, 19 + pipY, x < pcx ? C.r2 : C.r0);
    }

    // Clear glass pipette barrel tapering to narrow nozzle (y: 20..34)
    for (let y = 20 + pipY; y <= 34 + pipY; y++) {
      let half = 3.2;
      if (y > 26 + pipY) {
        half = 3.2 - ((y - (26 + pipY)) / 8.0) * 2.1;
      }
      const liquidLevel = 22 + pipY + (f >= 12 && f <= 30 ? 1.5 : 0);
      for (let x = Math.ceil(pcx - half); x <= Math.floor(pcx + half); x++) {
        const nx = (x - pcx) / (half || 1);
        let col;
        if (y >= liquidLevel) {
          col = nx < -0.35 ? C.b3 : nx < 0.3 ? C.b2 : C.b1;
        } else {
          col = nx < -0.35 ? C.g3 : nx < 0.4 ? C.g2 : C.g0;
        }
        if (x === Math.round(pcx - half + 0.8)) col = C.W;
        tpx(x, y, col);
      }
    }
    flush(C.K);

    // 4. Growing & falling blue droplet!
    if (f <= 22) {
      tmp.fill(0);
      let dropY = 36 + pipY;
      let rx = 2.0, ry = 2.4;
      if (f <= 11) {
        // Hanging plump droplet swelling right at glass tip
        const g = f / 11;
        rx = 1.1 + g * 1.4;
        ry = 1.3 + g * 1.9;
        dropY = 35 + pipY + g * 1.8;
      } else {
        // Falling cleanly with smooth gravity acceleration down to Petri surface (y=50)
        const t = (f - 11) / 11;
        dropY = 36.8 + t * t * 13.0;
        rx = 2.1;
        ry = 3.1 + t * 0.8;
      }
      for (let dy = -Math.ceil(ry + 1); dy <= Math.ceil(ry + 1); dy++) {
        for (let dx = -Math.ceil(rx + 1); dx <= Math.ceil(rx + 1); dx++) {
          // Teardrop pinch near top
          const taper = dy < 0 ? 1.0 + (dy / ry) * 0.55 : 1.0;
          const dist = Math.hypot(dx / (rx * Math.max(0.25, taper)), dy / ry);
          if (dist > 1.0) continue;
          let col = C.b2;
          if (dx < 0 && dy < 0.6 && dy > -1.0) col = C.W;
          else if (dy > 0.8) col = C.b3;
          else if (dx > 0.6) col = C.b0;
          tpx(pcx + dx, dropY + dy, col);
        }
      }
      flush(C.K);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_pipette_petri_16bit;
},
function(){
const sci_prism_rainbow_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#1e1a36"),
    g0: c32("#5b81b0"),
    g1: c32("#8ab9e0"),
    g2: c32("#bde2f7"),
    g3: c32("#e6f6ff"),
    W: c32("#ffffff"),
    beam0: c32("#99b9e6"),
    beam1: c32("#dcecff"),
    beam2: c32("#f7fcff"),
    gl: c32("#fff39e")
  };

  // Classic 7-color luminous rainbow spectrum!
  const RAINBOW = [
    c32("#f2384b"), // Red
    c32("#ff8026"), // Orange
    c32("#ffe033"), // Yellow
    c32("#38d166"), // Green
    c32("#2bbcff"), // Cyan
    c32("#3d68f5"), // Blue
    c32("#9d4be8")  // Violet
  ];
  const RAINBOW_HI = [
    c32("#ff949e"),
    c32("#ffc28f"),
    c32("#fff5a3"),
    c32("#a8ffba"),
    c32("#9ee6ff"),
    c32("#9cb8ff"),
    c32("#d8b0ff")
  ];

  function tpx(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    tmp[y * S + x] = col;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) buf[idx] = edge;
      }
    }
    tmp.fill(0);
  }

  function inTri(px, py, a, b, c) {
    function sgn(p1, p2, p3) {
      return (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1]);
    }
    const d1 = sgn([px, py], a, b);
    const d2 = sgn([px, py], b, c);
    const d3 = sgn([px, py], c, a);
    const hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
    const hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);
    return !(hasNeg && hasPos);
  }

  function star(x, y, r, col) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    buf[y * S + x] = C.W;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : C.W;
      if (x - k > 2) buf[y * S + x - k] = c;
      if (x + k < S - 2) buf[y * S + x + k] = c;
      if (y - k > 2) buf[(y - k) * S + x] = c;
      if (y + k < S - 2) buf[(y + k) * S + x] = c;
    }
  }

  // 3D triangular glass prism vertices (slightly shifted perspective)
  const A = [31, 13];  // Top apex front
  const B = [13, 51];  // Bottom-left front
  const D = [44, 53];  // Bottom-right front
  const E = [36, 15];  // Back-right top apex edge (3D crystal side facet)
  const F = [49, 49];  // Back-right bottom vertex

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    const pulsePos = (f / 48) * 28;
    const wavePhase = f * Math.PI * 2 / 24;

    // 1. Incoming white light beam from left slanting upward into prism left face!
    tmp.fill(0);
    for (let x = 5; x <= 25; x++) {
      const t = (x - 5) / 20.0;
      const cy = 44 - t * 13.0;
      const hw = 2.0 + (Math.sin(t * Math.PI) * 0.25);
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        const y = Math.round(cy + dy);
        const core = Math.abs(dy) <= 1;
        let col = core ? C.W : C.beam1;
        // Traveling crisp pulse highlight toward prism entry
        if (Math.abs((x - 5) - (pulsePos % 22)) < 2.2) col = C.W;
        tpx(x, y, col);
      }
    }
    // Delicate cool-blue halo around white beam so it reads beautifully on white backgrounds!
    for (let y = 24; y < 50; y++) {
      for (let x = 4; x < 26; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) {
          buf[idx] = C.beam0;
        }
      }
    }
    tmp.fill(0);

    // 2. Outgoing vivid 7-color rainbow fan emerging from right glass face (x: 37..62)!
    tmp.fill(0);
    for (let x = 35; x <= 62; x++) {
      const t = (x - 35) / 27.0; // 0 exiting glass -> 1 wide bright right fan
      // Top edge rises slightly; bottom edge dips downward for classic dispersion wedge
      const wave = Math.sin(t * 5.0 - wavePhase) * 0.9 * t;
      const yTop = 27.0 - t * 6.0 + wave;
      const yBot = 36.0 + t * 17.0 + wave;
      for (let y = Math.ceil(yTop); y <= Math.floor(yBot); y++) {
        const frac = (y - yTop) / (yBot - yTop || 1);
        const band = Math.min(6, Math.max(0, Math.floor(frac * 7)));
        // Shimmering wave travelling outward along the spectrum!
        const shimmer = Math.sin(t * 8.0 - wavePhase + band * 0.7);
        const col = shimmer > 0.72 ? RAINBOW_HI[band] : RAINBOW[band];
        tpx(x, y, col);
      }
    }
    // Crisp dark edge wrapping the top/bottom/tip of rainbow band (lightweight & bold)
    for (let y = 16; y < 59; y++) {
      for (let x = 34; x < 64; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - S] || tmp[idx + S]) {
          buf[idx] = C.K;
        }
      }
    }
    tmp.fill(0);

    // 3. 3D equilateral triangular crystal glass prism (drawn crisply over beam junctions!)
    tmp.fill(0);
    // Right crystal side facet (deeper cool sky-blue beveled glass)
    for (let y = 12; y <= 55; y++) {
      for (let x = 30; x <= 51; x++) {
        if (inTri(x, y, A, E, F) || inTri(x, y, A, F, D)) {
          let col = y < 28 ? C.g2 : y < 41 ? C.g1 : C.g0;
          // Show faint rainbow rays passing softly through side bevel!
          if (y >= 26 && y <= 38 && x >= 34 && x <= 44) {
            const band = Math.min(6, Math.max(0, Math.floor((y - 26) / 12 * 7)));
            col = RAINBOW_HI[band];
          }
          tpx(x, y, col);
        }
      }
    }

    // Front bright crystal glass triangular face
    for (let y = 12; y <= 55; y++) {
      for (let x = 12; x <= 46; x++) {
        if (!inTri(x, y, A, B, D)) continue;
        // Frosted crystalline diagonal shading + glowing edge reflections
        const u = (x - 13) / 31.0;
        const v = (y - 13) / 40.0;
        let col = C.g2;
        if (v < 0.36 && u < 0.58) col = C.g3;
        else if (v > 0.78) col = C.g0;
        else if (u > 0.65) col = C.g1;

        // Crisp translucent white dispersion triangle inside glass!
        if (x >= 21 && x <= 40 && y >= 27 && y <= 39) {
          const tIn = (x - 21) / 19.0;
          const yLo = 31 - tIn * 3.5;
          const yHi = 32 + tIn * 5.0;
          if (y >= yLo && y <= yHi) {
            if (x < 29) col = C.W;
            else {
              const frac = (y - yLo) / (yHi - yLo || 1);
              const band = Math.min(6, Math.max(0, Math.floor(frac * 7)));
              col = RAINBOW_HI[band];
            }
          }
        }

        // Sharp white specular diagonal streak down left crystal face
        if (Math.abs((y - 15) - (31 - x) * 2.05) < 1.3 && y < 44) {
          col = C.W;
        }
        // Subtle inner prism rim highlight near bottom-right corner
        if (y >= 49 && y <= 51 && x > 18 && x < 40) {
          col = C.g3;
        }
        tpx(x, y, col);
      }
    }

    // Crisp bright edge line dividing front face & 3D side facet
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      tpx(A[0] + (D[0] - A[0]) * t, A[1] + (D[1] - A[1]) * t, C.W);
    }

    flush(C.K);

    // 4. Sparkling twinkling stars dancing on prism apex & rainbow rays!
    if (f >= 4 && f <= 12) {
      const r = [0, 1, 2, 3, 2, 1, 1, 0, 0][f - 4];
      star(31, 12, r, C.W);
    }
    if (f >= 18 && f <= 26) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0, 0][f - 18];
      star(54, 27, r, C.gl);
    }
    if (f >= 32 && f <= 40) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0, 0][f - 32];
      star(57, 45, r, C.W);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_prism_rainbow_16bit;
},
function(){
const sci_dna_helix_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#1e162b");
  const W = c32("#ffffff");
  const GL = c32("#fff3a3");

  // Strand A: Sapphire Blue, Strand B: Coral Ruby-Red
  const BLUE = [c32("#112c66"), c32("#1d4fa8"), c32("#2f82e6"), c32("#6bc0ff"), c32("#ccf0ff")];
  const RED  = [c32("#691224"), c32("#ad1f36"), c32("#e63e49"), c32("#ff7d75"), c32("#ffc9c2")];
  // Base-pair rung colors: Yellow & Green alternating pairs
  const YEL  = [c32("#996210"), c32("#d99c21"), c32("#ffd447"), c32("#fff2a3")];
  const GRN  = [c32("#0f4d32"), c32("#1d8751"), c32("#38c76f"), c32("#94f2b0")];

  function stampDot(cx, cy, r, ramp, depthNorm) {
    // depthNorm in [-1..1]: -1 behind (darker), +1 front (bright glossy)
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.15) continue;
        const x = Math.round(cx + dx);
        const y = Math.round(cy + dy);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        const shade = (-0.42 * dx - 0.52 * dy) / (r || 1) + depthNorm * 0.42;
        let col = ramp[2];
        if (shade > 0.85) col = ramp[4] || ramp[3];
        else if (shade > 0.35) col = ramp[3];
        else if (shade > -0.15) col = ramp[2];
        else if (shade > -0.58) col = ramp[1];
        else col = ramp[0];
        tmp[y * S + x] = col;
      }
    }
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) buf[idx] = edge;
      }
    }
    tmp.fill(0);
  }

  function star(x, y, r, col) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    buf[y * S + x] = W;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : W;
      if (x - k > 2) buf[y * S + x - k] = c;
      if (x + k < S - 2) buf[y * S + x + k] = c;
      if (y - k > 2) buf[(y - k) * S + x] = c;
      if (y + k < S - 2) buf[(y + k) * S + x] = c;
    }
  }

  // Graceful dynamic diagonal tilt (-26 deg) so DNA fills square canvas vibrantly!
  const CX = 34, CY = 34;
  const TILT = 0.44;
  const CT = Math.cos(TILT), ST = Math.sin(TILT);
  const HALF_LEN = 21.8;
  const AMP = 12.6;

  function toScreen(u, v) {
    // u = perpendicular offset across helix width, v = along helix axis
    return [CX + u * CT - v * ST, CY + u * ST + v * CT];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);

    const rot = f * Math.PI * 2 / 36;
    // Collect drawable 3D primitives for clean painter Z-sorting!
    const items = [];

    // 1. Base-pair ladder rungs (9 crisp rungs spaced evenly along helix)
    const RUNG_COUNT = 9;
    for (let i = 0; i < RUNG_COUNT; i++) {
      const frac = i / (RUNG_COUNT - 1);
      const v = -HALF_LEN + 2.5 + frac * (HALF_LEN * 2 - 5.0);
      const ang = frac * Math.PI * 2.2 + rot;
      const uA = Math.sin(ang) * AMP;
      const zA = Math.cos(ang);
      const uB = -uA;
      const zB = -zA;

      const swapColors = (i & 1) === 1;
      const steps = 10;
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        const u = uA + (uB - uA) * t;
        const z = zA + (zB - zA) * t;
        const p = toScreen(u, v);
        // Split each rung cleanly into Yellow & Green halves with tiny bright center bond!
        let ramp;
        if (t < 0.46) ramp = swapColors ? GRN : YEL;
        else if (t > 0.54) ramp = swapColors ? YEL : GRN;
        else ramp = [c32("#8f9cb8"), c32("#c2d0eb"), c32("#edf2fc"), W];
        items.push({ z: z - 0.15, x: p[0], y: p[1], r: 2.0 + z * 0.25, ramp, d: z, kind: "rung" });
      }
    }

    // 2. Twin smooth helical backbone ribbons (Strand A blue, Strand B red)
    const STEPS = 44;
    for (let i = 0; i <= STEPS; i++) {
      const frac = i / STEPS;
      const v = -HALF_LEN + frac * (HALF_LEN * 2);
      const ang = frac * Math.PI * 2.2 + rot;

      const uA = Math.sin(ang) * AMP;
      const zA = Math.cos(ang);
      const pA = toScreen(uA, v);
      items.push({ z: zA, x: pA[0], y: pA[1], r: 3.15 + zA * 0.65, ramp: BLUE, d: zA, kind: "strand" });

      const uB = -uA;
      const zB = -zA;
      const pB = toScreen(uB, v);
      items.push({ z: zB, x: pB[0], y: pB[1], r: 3.15 + zB * 0.65, ramp: RED, d: zB, kind: "strand" });
    }

    // Sort back-to-front by Z coordinate!
    items.sort((a, b) => a.z - b.z);

    // Render into two depth bands so front strand cleanly overlaps back strand with crisp inner outline!
    tmp.fill(0);
    for (const it of items) {
      if (it.z <= 0) stampDot(it.x, it.y, it.r, it.ramp, it.d);
    }
    flush(K);

    tmp.fill(0);
    for (const it of items) {
      if (it.z > 0) stampDot(it.x, it.y, it.r, it.ramp, it.d);
    }
    flush(K);

    // Sparkling orbiting scientific motes
    if (f >= 4 && f <= 13) {
      const r = [0, 1, 2, 3, 2, 1, 1, 0, 0, 0][f - 4];
      star(16, 17, r, GL);
    }
    if (f >= 20 && f <= 29) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][f - 20];
      star(52, 48, r, W);
    }
    if (f >= 12 && f <= 19) {
      const r = [0, 1, 2, 1, 1, 0, 0, 0][f - 12];
      star(49, 16, r, BLUE[4]);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_dna_helix_16bit;
}
]);
