window.pixelBatch("7341-hi",[
function(){
const keyhole_mimic_locket_hi = (() => {
  // 小さな舌を出す黄金の錠前おばけ　12fps・26コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...a) => a.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, l, x, y, d = 0.34) {
    const i = Math.floor(clamp(l, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const PAL = {
    inkD: hex("#22151e"),
    inkM: hex("#422820"),
    inkL: hex("#6e4422"),
    gold: R("#4a260a", "#6e3c10", "#995a16", "#c47d1e", "#e3a42b", "#f7c948", "#ffe478", "#fff5b5", "#fffff0"),
    steel: R("#263042", "#3e4d66", "#5e718f", "#8498b5", "#aebfd6", "#d4e1f0", "#f2f7fc"),
    wing: R("#35455c", "#526680", "#768ba6", "#9fb2c9", "#c7d6e6", "#e8f0f7", "#ffffff"),
    hole: hex("#1a0f18"),
    eye: R("#4a1b0e", "#a84414", "#f08f1c", "#ffd64a", "#fffbd1"),
    tongue: R("#590f24", "#961a37", "#cf304d", "#f05c6f", "#ff99a1"),
  };

  function put(x, y, c, m = true) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    const i = y * N + x;
    work[i] = c;
    if (m) mask[i] = 1;
  }

  function outlinePart(pts, inkTop, inkBot, midY = 82) {
    const lm = new Uint8Array(N * N);
    for (let i = 0; i < pts.length; i += 3) {
      const x = pts[i], y = pts[i + 1];
      if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) lm[y * N + x] = 1;
    }
    for (let i = 0; i < pts.length; i += 3) {
      const x = pts[i], y = pts[i + 1];
      if (x < 5 || y < 5 || x > N - 6 || y > N - 6) continue;
      const idx = y * N + x;
      if (!lm[idx - 1] || !lm[idx + 1] || !lm[idx - N] || !lm[idx + N]) {
        work[idx] = y < midY ? inkTop : inkBot;
      } else {
        work[idx] = pts[i + 2];
      }
      mask[idx] = 1;
    }
  }

  function drawShackle(cx, baseY, lift) {
    const pts = [];
    const topY = baseY - 30 - lift;
    for (let y = Math.floor(topY - 12); y <= Math.ceil(baseY + 4); y++) {
      for (let x = Math.floor(cx - 32); x <= Math.ceil(cx + 32); x++) {
        // Thick U-arch SDF
        const ay = Math.max(topY + 12, Math.min(baseY, y));
        const dx = x - cx;
        let dist;
        if (y < topY + 12) {
          dist = Math.abs(Math.hypot(dx, y - (topY + 12)) - 22.5);
        } else {
          // Left leg slightly stays seated longer; right leg lifts visibly higher to look hinged open!
          const lDist = Math.abs(dx + 22.5);
          const rDist = y <= baseY - lift * 0.45 ? Math.abs(dx - 22.5) : 99;
          dist = Math.min(lDist, rDist);
        }
        if (dist <= 7.2) {
          // Brushed steel tube lighting
          const t = (dist / 7.2);
          let l = 0.25 + (1 - t) * 0.56 - ((y - (topY + 12)) / 40) * 0.14;
          if (dx < -4 && y < topY + 20) l += 0.22;
          if (dx > 8 && y > topY + 16) l -= 0.18;
          l += (hash(x, Math.floor(y / 2)) - 0.5) * 0.06;
          // Recessed notched clasp collar near right bottom
          if (dx > 14 && y > baseY - lift * 0.45 - 6 && y <= baseY - lift * 0.45) l = 0.18;
          pts.push(x, y, pick(PAL.steel, l, x, y, 0.3));
        }
      }
    }
    outlinePart(pts, PAL.inkD, PAL.inkD, 60);
  }

  function drawWing(cx, cy, side, flap) {
    // Three plump sculpted silver feathers sweeping outward
    const pts = [];
    const feathers = [
      { ang: -0.34 + flap * 0.42, len: 29, hw: 7.2, ox: 0, oy: -10 },
      { ang: 0.06 + flap * 0.28, len: 26, hw: 6.5, ox: -2, oy: 0 },
      { ang: 0.44 + flap * 0.14, len: 21, hw: 5.5, ox: -4, oy: 9 },
    ];
    for (let f = feathers.length - 1; f >= 0; f--) {
      const fe = feathers[f];
      const cs = Math.cos(fe.ang), sn = Math.sin(fe.ang);
      const bx = cx + fe.ox * side, by = cy + fe.oy;
      for (let d = 0; d <= fe.len; d += 0.8) {
        const t = d / fe.len;
        const w = fe.hw * Math.sin(Math.pow(t, 0.6) * Math.PI * 0.92 + 0.12);
        for (let k = -w; k <= w; k += 0.8) {
          const px = Math.round(bx + side * (d * cs - k * sn));
          const py = Math.round(by + (d * sn + k * cs));
          const v = k / Math.max(1, w);
          let l = 0.62 - v * 0.26 + t * 0.18 - f * 0.08;
          if (Math.abs(k) < 1.1) l += 0.16; // central feather quill glint
          if (v < -0.55) l += 0.12;
          pts.push(px, py, pick(PAL.wing, l, px, py, 0.3));
        }
      }
    }
    outlinePart(pts, PAL.inkM, PAL.inkD, 90);
  }

  function drawBody(cx, cy, tilt, tongueOut) {
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const pts = [];

    // Wide sturdy chamfered antique brass padlock body
    for (let ly = -37; ly <= 39; ly++) {
      for (let lx = -39; lx <= 39; lx++) {
        // Chamfered octagon / rounded cushion square SDF
        const qx = Math.max(0, Math.abs(lx) - 29);
        const qy = Math.max(0, Math.abs(ly) - 28);
        const chamfer = (Math.abs(lx) + Math.abs(ly)) - 66;
        const d = Math.max(Math.hypot(qx, qy) - 9.5, chamfer * 0.65);
        if (d <= 0) {
          const u = lx / 39, v = ly / 38;
          // Raised beveled gold frame rim around recessed center plate
          const rim = d > -5.5;
          let l = 0.56 - u * 0.26 - v * 0.28;
          if (rim) {
            l = 0.64 - u * 0.32 - v * 0.34;
            if (d > -2.0 && u < 0.2 && v < 0.2) l += 0.16;
            if (d > -2.2 && (u > 0.35 || v > 0.45)) l -= 0.20;
          } else if (d > -7.2) {
            l -= 0.24; // dark bevel seam groove
          }
          // Hammered antique gold dimples + warm patina specks
          const dimp = (hash(Math.floor((lx + 60) / 3), Math.floor((ly + 60) / 3)) - 0.5) * 0.12;
          l += dimp + (hash(lx + 100, ly + 100) - 0.5) * 0.05;
          // Extra top-left specular gleam band
          if (!rim && lx < -6 && ly < -10 && Math.abs(lx + ly + 30) < 10) l += 0.18;

          const rx = Math.round(cx + lx * cs - ly * sn);
          const ry = Math.round(cy + lx * sn + ly * cs);
          pts.push(rx, ry, pick(PAL.gold, l, rx, ry, 0.32));
        }
      }
    }
    outlinePart(pts, PAL.inkL, PAL.inkD, 78);

    // Helper for body-attached features rotated by tilt
    const bput = (lx, ly, c) => {
      put(cx + lx * cs - ly * sn, cy + lx * sn + ly * cs, c, true);
    };

    // Four tarnished brass corner rivets
    for (const [rx, ry] of [[-28, -26], [28, -26], [-28, 28], [28, 28]]) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd <= 2.9) {
            const l = 0.72 - dx * 0.14 - dy * 0.16;
            bput(rx + dx, ry + dy, dd > 2.2 ? PAL.gold[0] : pick(PAL.gold, l, rx + dx, ry + dy, 0.2));
          }
        }
      }
    }

    // Two mischievous fierce angled amber eyes
    for (const side of [-1, 1]) {
      const ex = side * 16, ey = -9;
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          // Sharp furrowed brow line sloping inward
          const browCut = -5.5 + (side * -dx) * 0.38;
          if (dy < browCut) continue;
          const d = Math.hypot(dx / 7.2, dy / 5.4);
          if (d <= 1.0) {
            if (d > 0.78 || dy < browCut + 1.5) bput(ex + dx, ey + dy, PAL.hole);
            else if (Math.hypot(dx - side * -1, dy) < 2.2) bput(ex + dx, ey + dy, PAL.hole); // dark pupil
            else {
              const el = 0.65 - dy * 0.08 + (d < 0.52 ? 0.25 : 0);
              bput(ex + dx, ey + dy, pick(PAL.eye, el, ex + dx, ey + dy, 0.2));
            }
          }
        }
      }
      // Bright yellow glint in each eye
      bput(ex - 2, ey - 1, PAL.eye[4]);
    }

    // Central keyhole mouth recess
    for (let dy = -2; dy <= 25; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const topCir = Math.hypot(dx, dy - 4) <= 7.8;
        const botSlot = dy >= 5 && dy <= 22 && Math.abs(dx) <= 4.4 + (dy - 5) * 0.16;
        if (topCir || botSlot) {
          const innerRim = Math.hypot(dx, dy - 4) > 6.5 && dy < 8;
          bput(dx, dy, innerRim ? PAL.gold[1] : PAL.hole);
        }
      }
    }

    // Cheeky curled crimson tongue poking straight out from keyhole mouth!
    const tLen = 10 + tongueOut * 6;
    const tPts = [];
    for (let dy = 8; dy <= Math.round(8 + tLen); dy++) {
      const vt = (dy - 8) / tLen;
      const hw = 6.2 * Math.sin(Math.pow(vt, 0.45) * Math.PI * 0.88 + 0.15);
      const wave = Math.sin(vt * 2.2) * (1.2 + tongueOut * 1.4);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / Math.max(1, hw);
        let l = 0.62 - u * 0.20 - vt * 0.22;
        if (Math.abs(dx) < 1.0 && vt < 0.65) l -= 0.28; // tongue center groove
        if (dx < -1 && vt > 0.25 && vt < 0.60) l += 0.22; // wet shine
        const rx = Math.round(cx + (dx + wave) * cs - dy * sn);
        const ry = Math.round(cy + (dx + wave) * sn + dy * cs);
        tPts.push(rx, ry, pick(PAL.tongue, l, rx, ry, 0.28));
      }
    }
    outlinePart(tPts, PAL.inkD, PAL.inkD, 95);
  }

  return function(frame = 0) {
    work.fill(0);
    mask.fill(0);
    const t = ((frame % 26) + 26) % 26;
    const p = t / 26;
    const tau = Math.PI * 2;

    const bob = Math.sin(p * tau) * 5.0;
    const tilt = Math.sin(p * tau) * 0.065;
    // Playful chomping shackle opening & closing twice slightly off-beat
    const shackleLift = Math.max(0, Math.sin(p * tau * 2)) * 11.5;
    const flap = Math.sin(p * tau * 2 + 0.4);
    const tongueOut = 0.5 + 0.5 * Math.sin(p * tau * 2 - 0.5);

    const cx = 82;
    const cy = 96 + bob;

    // 1. Back steel shackle arch
    drawShackle(cx, cy - 34, shackleLift);

    // 2. Fluttering little feathered silver wings flanking left & right
    drawWing(cx - 34, cy - 2, -1, flap);
    drawWing(cx + 34, cy - 2, 1, flap);

    // 3. Plump hammered antique gold padlock face + keyhole + curled red tongue
    drawBody(cx, cy, tilt, tongueOut);

    // Tiny golden mischief sparkles when shackle snaps widest open
    if (shackleLift > 7.5) {
      for (const [sx, sy] of [[cx + 30, cy - 58], [cx - 33, cy - 50]]) {
        put(sx, sy, PAL.gold[8], false);
        put(sx - 1, sy, PAL.gold[6], false);
        put(sx + 1, sy, PAL.gold[6], false);
        put(sx, sy - 1, PAL.gold[6], false);
        put(sx, sy + 1, PAL.gold[6], false);
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return keyhole_mimic_locket_hi;
},
function(){
const electric_lint_vacuum_dock_hi = (() => {
  // 充電台付きの電動糸くず吸引器　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...a) => a.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, l, x, y, d = 0.34) {
    const i = Math.floor(clamp(l, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const PAL = {
    inkD: hex("#15212b"),
    inkM: hex("#263c47"),
    inkL: hex("#3d6166"),
    mint: R("#1b5c54", "#288273", "#3ca891", "#5ccca8", "#84e0bc", "#b0f0d4", "#d9f9e9", "#f4fff9"),
    dock: R("#19222e", "#283547", "#3d4e66", "#586b85", "#7a8ea8", "#a4b6cc", "#d1dde8"),
    nozzle: R("#141a24", "#232c3b", "#384457", "#536278", "#78889e"),
    roller: R("#591224", "#941c32", "#cf3048", "#f2576b", "#ff99a4"),
    led: R("#127a57", "#23c486", "#6ff5b8", "#e3fff2"),
    wind: R("#308cc7", "#69c7ff", "#c4eeff", "#ffffff"),
    lint: [hex("#fff4b0"), hex("#c7e8ff"), hex("#ffd1dc"), hex("#ffffff")],
  };

  function writePart(pts, inkTop, inkBot, midY = 82) {
    const lm = new Uint8Array(N * N);
    for (let i = 0; i < pts.length; i += 3) {
      const x = pts[i], y = pts[i + 1];
      if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) lm[y * N + x] = 1;
    }
    for (let i = 0; i < pts.length; i += 3) {
      const x = pts[i], y = pts[i + 1];
      if (x < 5 || y < 5 || x > N - 6 || y > N - 6) continue;
      const idx = y * N + x;
      if (!lm[idx - 1] || !lm[idx + 1] || !lm[idx - N] || !lm[idx + N]) {
        work[idx] = y < midY ? inkTop : inkBot;
      } else {
        work[idx] = pts[i + 2];
      }
    }
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    work[y * N + x] = c;
  }

  function drawDock(ledGlow) {
    const pts = [];
    // Sleek dark slate charging dock cradle under rear right
    for (let y = 78; y <= 138; y++) {
      for (let x = 66; x <= 146; x++) {
        let hit = false;
        let l = 0.4;
        // Flat rounded charging foot base (116..138)
        if (y >= 116 && y <= 137) {
          const hw = y < 121 ? 37 : 40;
          if (Math.abs(x - 106) <= hw && !(y > 133 && Math.abs(x - 106) > 37)) {
            hit = true;
            const u = (x - 106) / 40, v = (y - 116) / 21;
            l = 0.56 - v * 0.34 - u * 0.16;
            if (y <= 120) l += 0.22; // chamfered glossy top deck
            if (y >= 134) l -= 0.18;
          }
        }
        // Angled vertical back-cradle support pillar behind handle (78..119)
        const pillarX = 123 - (y - 78) * 0.14;
        if (!hit && y >= 78 && y <= 119 && Math.abs(x - pillarX) <= 13) {
          hit = true;
          const u = (x - pillarX) / 13;
          l = 0.44 - u * 0.28 + Math.cos(u * 1.4) * 0.12;
          if (y < 83) l += 0.16;
        }
        if (hit) {
          l += (hash(x, y) - 0.5) * 0.04;
          pts.push(x, y, pick(PAL.dock, l, x, y, 0.3));
        }
      }
    }
    writePart(pts, PAL.inkM, PAL.inkD, 110);

    // Charging cradle slot shadow lip & subtle green-cyan glowing status LED strip
    for (let x = 82; x <= 118; x++) {
      const col = x >= 94 && x <= 108 ? pick(PAL.led, 0.35 + ledGlow * 0.65, x, 126, 0.2) : PAL.dock[0];
      put(x, 126, col);
      put(x, 127, x >= 94 && x <= 108 ? pick(PAL.led, 0.25 + ledGlow * 0.55, x, 127, 0.2) : PAL.dock[1]);
    }
    if (ledGlow > 0.4) {
      put(101, 125, PAL.led[3]);
      put(102, 125, PAL.led[3]);
    }
  }

  function drawVacuum(vibY, rollPhase) {
    // 1. Open sculpted mint top carry-handle arch loop clearly arcing above motor body
    const hPts = [];
    for (let y = 24; y <= 62; y++) {
      for (let x = 84; x <= 136; x++) {
        const dx = (x - 109) / 21.5;
        const dy = (y - 48) / 20.5;
        const d = Math.hypot(dx, dy);
        // Clean open D-handle loop so a crisp hollow opening gap shows above the rear housing!
        if (d >= 0.65 && d <= 1.02 && y <= 55 && x >= 88 && x <= 132) {
          let l = 0.68 - dy * 0.24 - dx * 0.16;
          if (d > 0.88 && dy < -0.15) l += 0.22;
          if (d < 0.74) l -= 0.20;
          hPts.push(x, Math.round(y + vibY), pick(PAL.mint, l, x, y, 0.28));
        }
      }
    }
    writePart(hPts, PAL.inkL, PAL.inkM, 52);

    // 2. Plump rounded matte mint-green vacuum body sweeping down-left toward nozzle
    const bPts = [];
    for (let y = 40; y <= 102; y++) {
      for (let x = 44; x <= 129; x++) {
        // Tapered ergonomic cone-body tilted slightly downward-left
        const t = clamp((x - 46) / 80, 0, 1);
        const cy = 77 - t * 14 + Math.sin(t * Math.PI) * -4;
        const ry = 17 + Math.pow(t, 0.65) * 14 * (t > 0.76 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.76) / 0.24, 2))) : 1);
        if (t > 0.98) continue;
        const v = (y - cy) / Math.max(1, ry);
        if (Math.abs(v) <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - v * v));
          // Satin matte plastic top-left studio lighting + crisp specular ridge
          let l = 0.26 + 0.66 * Math.max(0, -0.52 * v + 0.72 * z - (t - 0.35) * 0.18);
          if (v > -0.68 && v < -0.34 && t > 0.16 && t < 0.82) l += 0.18;
          if (v > 0.72) l += 0.08; // cool bounce rim bottom edge
          // Soft dustbin seam line splitting front chamber & motor body
          if (Math.abs(t - 0.38) < 0.018) l -= 0.32;
          // Recessed cooling vent grill louvres on motor rear
          if (t > 0.56 && t < 0.84 && v > -0.10 && v < 0.55) {
            const slot = ((x - 88) % 6);
            if (slot >= 0 && slot <= 1) l = 0.10;
            else if (slot === 2) l += 0.14;
          }
          l += (hash(x, y) - 0.5) * 0.04;
          bPts.push(x, Math.round(y + vibY), pick(PAL.mint, l, x, y, 0.32));
        }
      }
    }
    writePart(bPts, PAL.inkL, PAL.inkD, 68);

    // Glossy mint power button bump sitting along top slope
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx / 5, dy / 3) <= 1.0) {
          put(96 + dx, 44 + dy + vibY, dy < 0 ? PAL.mint[7] : PAL.mint[2]);
        }
      }
    }

    // 3. Flared dark charcoal nozzle housing at left end (x: 34..54)
    const nPts = [];
    for (let y = 55; y <= 104; y++) {
      for (let x = 35; x <= 55; x++) {
        const t = (x - 35) / 20;
        const cy = 79 - t * 2;
        const ry = 21 - t * 3.5;
        const v = (y - cy) / ry;
        if (Math.abs(v) <= 1.0) {
          let l = 0.44 - v * 0.30 + (1 - t) * 0.14;
          if (x < 40 && Math.abs(v) < 0.82) l = 0.08; // hollow intake mouth
          nPts.push(x, Math.round(y + vibY), pick(PAL.nozzle, l, x, y, 0.28));
        }
      }
    }
    writePart(nPts, PAL.inkM, PAL.inkD, 75);

    // 4. Spinning coral-red bristle lint roller inside intake mouth!
    const rPts = [];
    for (let y = 63; y <= 94; y++) {
      for (let x = 35; x <= 44; x++) {
        const u = (x - 39.5) / 4.5;
        const v = (y - 78.5) / 15.5;
        if (Math.abs(u) <= 1.0 && Math.abs(v) <= 1.0) {
          // Animated diagonal rolling brush bristle stripes!
          const stripe = Math.sin((y * 0.58) + rollPhase * Math.PI * 2 + u * 1.4);
          let l = 0.48 + stripe * 0.32 + Math.cos(u * 1.3) * 0.18;
          if (v > 0.72 || v < -0.72) l -= 0.20;
          rPts.push(x, Math.round(y + vibY), pick(PAL.roller, l, x, y, 0.25));
        }
      }
    }
    writePart(rPts, PAL.inkD, PAL.inkD, 80);
  }

  function drawWindStream(p, yOff, amp, speed, col) {
    const startX = 12;
    const endX = 35;
    for (let i = 0; i <= 14; i++) {
      const k = ((p * speed + i / 14) % 1);
      const x = Math.round(startX + k * (endX - startX));
      const y = Math.round(78 + yOff * (1 - k * 0.55) + Math.sin(k * 5.2 + yOff) * amp * (1 - k));
      if (k > 0.08 && k < 0.92 && (i % 3 !== 2)) {
        put(x, y, k > 0.65 ? PAL.wind[3] : col);
        if (k > 0.5) put(x + 1, y, col);
      }
    }
  }

  return function(frame = 0) {
    work.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;
    const ledGlow = 0.5 - 0.5 * Math.cos(p * Math.PI * 2);
    const vibY = (t % 4 < 2) ? 0 : 0.6;
    const rollPhase = (p * 6) % 1;

    // 1. Rear charging dock stand
    drawDock(ledGlow);

    // 2. Mint-green handheld vacuum body + nozzle + spinning brush
    drawVacuum(vibY, rollPhase);

    // 3. Swirling pale cyan suction airflow ribbons & lint fluff specks rushing into mouth
    drawWindStream(p, -14, 3.0, 2.0, PAL.wind[1]);
    drawWindStream(p + 0.33, 2, 2.2, 2.0, PAL.wind[2]);
    drawWindStream(p + 0.66, 15, 3.2, 2.0, PAL.wind[1]);

    // Tiny tumbling lint specks getting vacuumed up!
    const SPECKS = [
      { ph: 0.0, y0: -18, c: PAL.lint[0] },
      { ph: 0.25, y0: 14, c: PAL.lint[1] },
      { ph: 0.5, y0: -5, c: PAL.lint[2] },
      { ph: 0.75, y0: 7, c: PAL.lint[3] },
    ];
    for (const s of SPECKS) {
      const k = (p * 2 + s.ph) % 1;
      const sx = Math.round(14 + Math.pow(k, 1.35) * 23);
      const sy = Math.round(79 + s.y0 * (1 - k * 0.72) + Math.sin(k * 9 + s.ph * 8) * 3.0);
      put(sx, sy, s.c);
      put(sx + 1, sy, s.c);
      if (k < 0.75) {
        put(sx, sy + 1, PAL.wind[2]);
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_lint_vacuum_dock_hi;
},
function(){
const bookbinder_bone_folder_hi = (() => {
  // 紙に折り目をつける白い折りべら　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const work = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...a) => a.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, l, x, y, d = 0.34) {
    const i = Math.floor(clamp(l, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const PAL = {
    inkD: hex("#1a2433"),
    inkM: hex("#2d3e52"),
    inkL: hex("#575046"),
    cloth: R("#1d324a", "#2b4a69", "#3d658a", "#5282a8", "#70a0c4", "#98bedb"),
    pages: R("#7d736c", "#a3988e", "#c9beb2", "#e3d9cc", "#f2ebe0", "#fffcf5"),
    bone: R("#665645", "#8a755f", "#b09a80", "#cfbda2", "#e3d5be", "#f2e8d5", "#faf5eb", "#ffffff"),
    glint: hex("#ffffff"),
    crease: hex("#bfe3ff"),
  };

  // Isometric book block vertices: top face parallelogram
  // Left corner, Top-back corner, Right corner, Front-bottom corner
  const TL = { x: 22, y: 102 };
  const TT = { x: 84, y: 66 };
  const TR = { x: 140, y: 97 };
  const TB = { x: 78, y: 133 };
  const TH = 15; // thick stacked page block height

  function insideQuad(x, y, a, b, c, d) {
    const cross = (p, q) => (q.x - p.x) * (y - p.y) - (q.y - p.y) * (x - p.x);
    const s1 = cross(a, b), s2 = cross(b, c), s3 = cross(c, d), s4 = cross(d, a);
    return (s1 >= 0 && s2 >= 0 && s3 >= 0 && s4 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0 && s4 <= 0);
  }

  function setB(x, y, c) {
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    base[y * N + x] = c;
    occ[y * N + x] = 1;
  }

  function buildBook() {
    const TLb = { x: TL.x, y: TL.y + TH };
    const TBb = { x: TB.x, y: TB.y + TH };
    const TRb = { x: TR.x, y: TR.y + TH };

    // 1. Lower-left exposed spine / folded paper edge block
    for (let y = 96; y <= 151; y++) {
      for (let x = 20; x <= 143; x++) {
        // Left front paper edge face (TL -> TB -> TBb -> TLb)
        if (insideQuad(x, y, TL, TB, TBb, TLb)) {
          const u = clamp((x - TL.x) / (TB.x - TL.x), 0, 1);
          const topY = TL.y + u * (TB.y - TL.y);
          const v = (y - topY) / TH;
          // Crisp striated horizontal page stack lines + bottom board cover lip
          let l = 0.72 - u * 0.10 + Math.sin(v * Math.PI * 10) * 0.11;
          if (v < 0.16) l -= 0.25; // cast shadow under top cover overhang
          if (v > 0.84) {
            setB(x, y, pick(PAL.cloth, 0.28 + (1 - u) * 0.20, x, y, 0.26));
          } else {
            l += (hash(x, y) - 0.5) * 0.04;
            setB(x, y, pick(PAL.pages, l, x, y, 0.28));
          }
          continue;
        }
        // Right front paper edge face (TB -> TR -> TRb -> TBb)
        if (insideQuad(x, y, TB, TR, TRb, TBb)) {
          const u = clamp((x - TB.x) / (TR.x - TB.x), 0, 1);
          const topY = TB.y + u * (TR.y - TB.y);
          const v = (y - topY) / TH;
          let l = 0.48 - u * 0.14 + Math.sin(v * Math.PI * 10) * 0.11;
          if (v < 0.16) l -= 0.22;
          if (v > 0.84) {
            setB(x, y, pick(PAL.cloth, 0.15 + (1 - u) * 0.12, x, y, 0.26));
          } else {
            l += (hash(x, y) - 0.5) * 0.04;
            setB(x, y, pick(PAL.pages, l, x, y, 0.28));
          }
        }
      }
    }

    // 2. Top matte linen slate-blue hardcover face
    for (let y = 64; y <= 135; y++) {
      for (let x = 20; x <= 142; x++) {
        if (insideQuad(x, y, TL, TT, TR, TB)) {
          // Subtle linen crosshatch woven bookcloth grain
          const weave = (((x + y) & 1) === 0 ? 0.035 : -0.025) + (((x - y) & 3) === 0 ? 0.025 : 0);
          const u = (x - TL.x) / 118;
          const v = (y - TT.y) / 67;
          let l = 0.68 - u * 0.24 - v * 0.18 + weave;
          // Crisp chamfered spine crease groove along left-front side
          const edgeDist = Math.abs((y - TL.y) - (x - TL.x) * (TB.y - TL.y) / (TB.x - TL.x));
          if (edgeDist < 2.2) l += 0.18;
          // Fine indented binding hinge line running parallel to bottom-left
          const distHinge = Math.abs(((x - TL.x) * 0.55 - (y - TL.y) * 1.0) + 12);
          if (distHinge < 1.3 && y > 96) l -= 0.22;
          l += (hash(x, y) - 0.5) * 0.03;
          setB(x, y, pick(PAL.cloth, l, x, y, 0.3));
        }
      }
    }

    // Selective outline on static book block
    const tmp = new Uint32Array(N * N);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (occ[i]) { tmp[i] = base[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          tmp[i] = y < 90 ? PAL.inkM : PAL.inkD;
        }
      }
    }
    base.set(tmp);
  }
  buildBook();

  // Draw sleek rounded ivory bone folder tool sliding diagonally across book face
  function drawBoneFolder(slide) {
    // Center tip touches around (39..68, 95..78) angled up-right ~ -42 deg
    const ax = 44 + slide * 28;
    const ay = 104 - slide * 16;
    const ang = -0.68; // pointing upper-right
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const len = 84;

    // 1. Soft dark contact shadow dropped cleanly onto the blue bookcloth below tool
    for (let d = 0; d <= len - 8; d++) {
      const t = d / len;
      const w = 6 + Math.pow(t, 0.55) * 5.2;
      for (let k = -w; k <= w; k++) {
        const sx = Math.round(ax + d * cs - k * sn + 3);
        const sy = Math.round(ay + d * sn + k * cs + 9);
        if (sx >= 5 && sy >= 5 && sx < N - 5 && sy < N - 5) {
          const idx = sy * N + sx;
          if (occ[idx] && bayer(sx, sy) < 0.65 - t * 0.35) {
            work[idx] = PAL.cloth[0];
          }
        }
      }
    }

    // 2. Sculpted bone folder tool silhouette rasterized directly in destination space (ZERO pinholes!)
    const pts = [];
    const padX0 = Math.max(8, Math.floor(ax - 16));
    const padX1 = Math.min(N - 9, Math.ceil(ax + len * cs + 20));
    const padY0 = Math.max(8, Math.floor(ay + len * sn - 20));
    const padY1 = Math.min(N - 9, Math.ceil(ay + 18));

    for (let py = padY0; py <= padY1; py++) {
      for (let px = padX0; px <= padX1; px++) {
        const dx = px - ax, dy = py - ay;
        const d = dx * cs + dy * sn;
        const k = -dx * sn + dy * cs;
        if (d < -9 || d > len + 10) continue;
        const t = clamp(d / len, 0, 1);

        let hw = 10.5;
        if (d < 0) {
          if (Math.abs(d) > 7.2) continue;
          hw = Math.sqrt(Math.max(0, 1 - (d / 7.2) * (d / 7.2))) * 6.8;
        } else if (d > len) {
          if (d - len > 8.5) continue;
          hw = Math.sqrt(Math.max(0, 1 - ((d - len) / 8.5) * ((d - len) / 8.5))) * 10.2;
        } else {
          hw = 6.8 + Math.pow(t, 0.72) * 3.8;
        }
        if (Math.abs(k) > hw) continue;

        const u = k / Math.max(1, hw);
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        // Silky polished ivory cylinder-blade shading with beveled central crest!
        let l = 0.28 + 0.64 * Math.max(0, -0.46 * u + 0.76 * z) + t * 0.08;
        if (u > -0.58 && u < -0.18) l += 0.16;
        if (u > 0.62) l += 0.10; // subtle cool sky/book bounce underside
        // Soft natural bone sheen micro-grain (no harsh stipple dots!)
        l += Math.sin(k * 0.65 + Math.sin(d * 0.08) * 1.2) * 0.025 + (hash(px, py) - 0.5) * 0.02;

        // Animated gliding glossy highlight sweep traveling cleanly down the edge
        const sheenDist = Math.abs(t - (0.15 + slide * 0.75));
        if (sheenDist < 0.10 && u < 0.25) l += (0.10 - sheenDist) * 4.5;

        let col = pick(PAL.bone, l, px, py, 0.24);
        if (sheenDist < 0.045 && u > -0.65 && u < -0.05) col = PAL.glint;
        pts.push(px, py, col);
      }
    }

    // Individual crisp tool outline (warm taupe-brown on lit edge, deep slate near shadow)
    const tm = new Uint8Array(N * N);
    for (let i = 0; i < pts.length; i += 3) {
      const x = pts[i], y = pts[i + 1];
      if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) tm[y * N + x] = 1;
    }
    for (let i = 0; i < pts.length; i += 3) {
      const x = pts[i], y = pts[i + 1];
      if (x < 5 || y < 5 || x > N - 6 || y > N - 6) continue;
      const idx = y * N + x;
      if (!tm[idx - 1] || !tm[idx + 1] || !tm[idx - N] || !tm[idx + N]) {
        work[idx] = y < 86 ? PAL.inkL : PAL.inkD;
      } else {
        work[idx] = pts[i + 2];
      }
    }

    // Crisp subtle bright crease glint trailing cleanly behind the smoothing tip
    for (let s = 0; s < 18; s++) {
      const gx = Math.round(ax - 2 - s * 1.15);
      const gy = Math.round(ay + 1 + s * 0.66);
      if (gx > 26 && gy < 120 && bayer(gx, gy) < (1 - s / 18) * 0.85) {
        work[gy * N + gx] = s < 6 ? PAL.glint : PAL.crease;
      }
    }
  }

  return function(frame = 0) {
    work.set(base);
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;
    // Smooth back-and-forth ironing/creasing stroke along the book fold
    const slide = 0.5 - 0.5 * Math.cos(p * Math.PI * 2);

    drawBoneFolder(slide);

    // Subtle crisp sparkle right when bone folder reaches lower tip end
    if (slide < 0.22) {
      const sx = 35, sy = 104;
      const r = slide < 0.11 ? 4 : 2;
      for (let i = -r; i <= r; i++) {
        if (sx + i >= 5 && sx + i < N - 5) work[sy * N + (sx + i)] = PAL.glint;
        if (sy + i >= 5 && sy + i < N - 5) work[(sy + i) * N + sx] = PAL.glint;
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bookbinder_bone_folder_hi;
},
function(){
const thunder_drum_gauntlet_hi = (() => {
  // 雷紋を刻んだ赤銅の打撃籠手　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const work = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...a) => a.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, l, x, y, d = 0.34) {
    const i = Math.floor(clamp(l, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const PAL = {
    inkD: hex("#21121c"),
    inkM: hex("#40201f"),
    inkL: hex("#6e3927"),
    copper: R("#3b1718", "#5e241c", "#873620", "#b34d28", "#d66b36", "#ed914e", "#ffb875", "#ffdbab"),
    cuff: R("#1c152e", "#2d224a", "#453369", "#644b8f", "#8a6eb5"),
    gold: R("#66340a", "#a35b12", "#dba01f", "#ffd447", "#fff199", "#ffffff"),
    spark: R("#f59b14", "#ffe247", "#fffab8", "#ffffff"),
  };

  // Heroic larger scale (~82% occupancy) rotated diagonally bottom-left cuff -> top-right fist
  const CX = 82, CY = 92;
  const ANG = -0.68;
  const CS = Math.cos(ANG), SN = Math.sin(ANG);

  function toLocal(x, y) {
    const dx = x - CX, dy = y - CY;
    return [dx * CS + dy * SN, -dx * SN + dy * CS];
  }

  const SPIRAL_SEGS = [
    [-19, -18], [19, -18], [19, 18], [-19, 18],
    [-19, -9], [11, -9], [11, 9], [-9, 9], [-9, 0], [1, 0],
  ];
  const spiralSamples = [];
  for (let i = 1; i < SPIRAL_SEGS.length; i++) {
    const [x0, y0] = SPIRAL_SEGS[i - 1];
    const [x1, y1] = SPIRAL_SEGS[i];
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let s = 0; s <= steps; s++) {
      spiralSamples.push([x0 + (x1 - x0) * (s / steps), y0 + (y1 - y0) * (s / steps)]);
    }
  }

  function distToSpiral(u, v) {
    let best = 999;
    for (let i = 0; i < spiralSamples.length; i++) {
      const d = Math.abs(u - spiralSamples[i][0]) + Math.abs(v - spiralSamples[i][1]);
      if (d < best) best = d;
    }
    return best;
  }

  function setB(x, y, c) {
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    base[y * N + x] = c;
    occ[y * N + x] = 1;
  }

  function buildGauntlet() {
    for (let y = 24; y <= 152; y++) {
      for (let x = 14; x <= 148; x++) {
        const [u, v] = toLocal(x, y);

        // 1. Flared dark plum padded leather inner cuff sleeve
        if (u >= -56 && u <= -28 && Math.abs(v) <= 27 + (-u - 28) * 0.18) {
          const nv = v / 31;
          let l = 0.56 - nv * 0.34 + (u < -49 ? 0.16 : 0);
          if (Math.abs(u + 49) < 1.3) l -= 0.25;
          l += (hash(x, y) - 0.5) * 0.06;
          setB(x, y, pick(PAL.cuff, l, x, y, 0.32));
          continue;
        }

        // 2. Heavy armored flared copper wrist collar band
        if (u >= -33 && u <= -19 && Math.abs(v) <= 32) {
          const nv = v / 32;
          let l = 0.62 - nv * 0.38 + Math.cos(((u + 26) / 7) * 1.4) * 0.16;
          l += (hash(Math.floor(x / 3), Math.floor(y / 3)) - 0.5) * 0.10;
          setB(x, y, pick(PAL.copper, l, x, y, 0.30));
          continue;
        }

        // 3. Broad hammered red-copper main dorsal armor plate
        if (u >= -22 && u <= 32) {
          const hw = 31 + Math.sin(clamp((u + 22) / 54, 0, 1) * Math.PI) * 3.5;
          if (Math.abs(v) <= hw) {
            const nu = (u - 5) / 27;
            const nv = v / hw;
            let l = 0.56 - nv * 0.36 - nu * 0.05;
            const rim = Math.abs(u - 5) > 22.5 || Math.abs(v) > hw - 5.0;
            if (rim) {
              l += nv < 0 ? 0.16 : -0.18;
            } else if (Math.abs(u - 5) > 20.5 || Math.abs(v) > hw - 6.8) {
              l -= 0.24;
            }
            const dimp = (hash(Math.floor(x / 3), Math.floor(y / 3)) - 0.5) * 0.12;
            l += dimp + (hash(x, y) - 0.5) * 0.04;

            const sd = distToSpiral(u - 5, v);
            if (sd < 2.6) {
              setB(x, y, sd < 1.55 ? PAL.gold[3] : PAL.gold[1]);
            } else if (sd < 3.9) {
              setB(x, y, PAL.copper[0]);
            } else {
              setB(x, y, pick(PAL.copper, l, x, y, 0.32));
            }
            continue;
          }
        }

        // 4. Four bold muscular armored knuckle plates curling at top-right
        let hitK = false;
        const knucks = [
          { ku: 33, kv: -22, r: 11.2 },
          { ku: 37, kv: -7.5, r: 12.2 },
          { ku: 36, kv: 7.5, r: 11.8 },
          { ku: 30, kv: 22, r: 10.6 },
        ];
        for (const kn of knucks) {
          const d = Math.hypot((u - kn.ku) / kn.r, (v - kn.kv) / (kn.r * 0.90));
          if (d <= 1.0) {
            const z = Math.sqrt(Math.max(0, 1 - d * d));
            let l = 0.24 + 0.72 * Math.max(0, -0.35 * ((u - kn.ku) / kn.r) - 0.55 * ((v - kn.kv) / kn.r) + 0.68 * z);
            if (d > 0.84) l -= 0.24;
            l += (hash(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.06;
            setB(x, y, pick(PAL.copper, l, x, y, 0.3));
            hitK = true;
            break;
          }
        }
        // Compact armored thumb plate tucked naturally along lower-left flange
        if (!hitK) {
          const td = Math.hypot((u + 2) / 14, (v - 33) / 9.5);
          if (td <= 1.0) {
            const z = Math.sqrt(Math.max(0, 1 - td * td));
            const l = 0.36 + z * 0.44 - ((v - 33) / 9.5) * 0.22;
            setB(x, y, pick(PAL.copper, l, x, y, 0.3));
          }
        }
      }
    }

    // Gold cuff border rivets
    for (const rv of [-20, -7, 7, 20]) {
      const rx = Math.round(CX + (-26) * CS - rv * SN);
      const ry = Math.round(CY + (-26) * SN + rv * CS);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) <= 2.0) {
            setB(rx + dx, ry + dy, dx <= 0 && dy <= 0 ? PAL.gold[4] : PAL.gold[1]);
          }
        }
      }
    }

    // Crisp selective outline
    const tmp = new Uint32Array(N * N);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (occ[i]) { tmp[i] = base[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          tmp[i] = y < 60 ? PAL.inkL : y > 112 ? PAL.inkD : PAL.inkM;
        }
      }
    }
    base.set(tmp);
  }
  buildGauntlet();

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    work[y * N + x] = c;
  }

  function drawBolt(pts, colEdge, colCore) {
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let s = 0; s <= n; s++) {
        const x = Math.round(x0 + (x1 - x0) * (s / n));
        const y = Math.round(y0 + (y1 - y0) * (s / n));
        put(x - 1, y, colEdge);
        put(x + 1, y, colEdge);
        put(x, y - 1, colEdge);
        put(x, y + 1, colEdge);
        put(x, y, colCore);
      }
    }
  }

  return function(frame = 0) {
    work.set(base);
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;

    const total = spiralSamples.length;
    const head1 = (p * total * 2) % total;
    for (let k = 0; k < 32; k++) {
      const idx = Math.floor((head1 - k + total * 4) % total);
      const [lu, lv] = spiralSamples[idx];
      const wx = Math.round(CX + (lu + 5) * CS - lv * SN);
      const wy = Math.round(CY + (lu + 5) * SN + lv * CS);
      const col = k < 6 ? PAL.spark[3] : k < 16 ? PAL.spark[2] : PAL.spark[1];
      put(wx, wy, col);
      if (k < 12) {
        put(wx + 1, wy, k < 5 ? PAL.spark[2] : PAL.spark[0]);
        put(wx, wy - 1, k < 5 ? PAL.spark[2] : PAL.spark[0]);
      }
    }

    const coreX = Math.round(CX + 5 * CS);
    const coreY = Math.round(CY + 5 * SN);
    const pulse = 0.5 + 0.5 * Math.sin(p * Math.PI * 4);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.9) {
          put(coreX + dx, coreY + dy, d < 1.3 ? PAL.spark[3] : pulse > 0.4 ? PAL.spark[2] : PAL.gold[3]);
        }
      }
    }

    const boltCycle = (t % 16);
    if (boltCycle < 11) {
      const j = (boltCycle & 2) ? 4 : -3;
      const pts = [
        [94, 49],
        [100 + j, 36],
        [91 - j * 0.5, 28],
        [101 + j * 0.6, 16],
      ];
      drawBolt(pts, PAL.inkD, PAL.spark[0]);
      drawBolt(pts, PAL.spark[1], boltCycle < 5 ? PAL.spark[3] : PAL.spark[2]);
    }
    if (boltCycle > 4 && boltCycle < 14) {
      const pts2 = [[129, 73], [137, 65], [134, 57], [142, 51]];
      drawBolt(pts2, PAL.inkM, PAL.spark[0]);
      drawBolt(pts2, PAL.spark[1], PAL.spark[3]);
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return thunder_drum_gauntlet_hi;
},
function(){
const iced_grapefruit_tonic_hi = (() => {
  // 二層が綺麗なグレープフルーツ炭酸　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...a) => a.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, l, x, y, d = 0.34) {
    const i = Math.floor(clamp(l, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const PAL = {
    inkD: hex("#1b2538"),
    inkM: hex("#324563"),
    inkL: hex("#577194"),
    glass: R("#4a6485", "#7695b8", "#a4c4e0", "#d1e7f7", "#eff8ff", "#ffffff"),
    tonic: R("#79a9d4", "#a0ccf0", "#c4e4fa", "#e3f4ff", "#f7fcff"),
    juice: R("#8c1738", "#b8234a", "#de3f62", "#f56880", "#ff96a3", "#ffc7cc"),
    ice: R("#6da2cf", "#9cccf0", "#c7e9ff", "#e8f7ff", "#ffffff"),
    rind: R("#94282b", "#cf453a", "#f06d54", "#ff9e7d"),
    pith: R("#c9c0b8", "#e8e2d8", "#fffcf5"),
    pulp: R("#991933", "#cc2d4b", "#f0546b", "#ff8794", "#ffccd0"),
    strawR: R("#731528", "#b3243b", "#e34252", "#ff7d82"),
    strawW: R("#a8a6b3", "#d4d2db", "#f7f5f7", "#ffffff"),
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    work[y * N + x] = c;
  }

  // Rising bubbles seed list
  const BUBBLES = [];
  for (let i = 0; i < 24; i++) {
    BUBBLES.push({
      x: 52 + hash(i, 3) * 52,
      ph: hash(i, 7),
      spd: 0.45 + hash(i, 11) * 0.65,
      r: hash(i, 17) > 0.72 ? 2.2 : 1.2,
    });
  }

  function drawStraw() {
    // Angled red-white striped straw emerging out top-left
    const pts = [];
    for (let y = 14; y <= 130; y++) {
      const cx = 63 + (y - 14) * 0.14;
      for (let dx = -4.2; dx <= 4.2; dx += 0.8) {
        const u = dx / 4.2;
        const stripe = ((Math.floor((y + dx * 0.85) / 7)) & 1) === 0;
        const l = 0.56 - u * 0.34 + (u < -0.25 ? 0.18 : 0);
        const col = pick(stripe ? PAL.strawR : PAL.strawW, l, Math.round(cx + dx), y, 0.25);
        pts.push(Math.round(cx + dx), y, col);
      }
    }
    const m = new Uint8Array(N * N);
    for (let i = 0; i < pts.length; i += 3) m[pts[i + 1] * N + pts[i]] = 1;
    for (let i = 0; i < pts.length; i += 3) {
      const x = pts[i], y = pts[i + 1];
      if (y > 41) continue; // draw interior straw later tinted inside drink
      const idx = y * N + x;
      if (!m[idx - 1] || !m[idx + 1] || !m[idx - N] || !m[idx + N]) work[idx] = PAL.inkD;
      else work[idx] = pts[i + 2];
    }
  }

  function drawGrapefruitSlice(cx, cy) {
    // Plump half-wheel ruby grapefruit wedge perched on upper-right glass rim!
    const rOuter = 24;
    const pts = [];
    for (let y = cy - rOuter; y <= cy + rOuter; y++) {
      for (let x = cx - rOuter; x <= cx + rOuter; x++) {
        const dx = x - cx, dy = y - cy;
        // Angle sweeps right-hand 200-degree slice facing slightly forward-left
        const ang = Math.atan2(dy, dx);
        if (ang < -1.95 || ang > 1.35) continue;
        const d = Math.hypot(dx, dy);
        if (d > rOuter) continue;
        let col;
        if (d > rOuter - 3.6) {
          // Coral dimpled outer peel
          const l = 0.62 - (dx / rOuter) * 0.22 + (hash(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.16;
          col = pick(PAL.rind, l, x, y, 0.3);
        } else if (d > rOuter - 6.8) {
          col = pick(PAL.pith, 0.78 - (dy / rOuter) * 0.16, x, y, 0.22);
        } else {
          // Segmented translucent ruby citrus wedges!
          const segPhase = ((ang + 2.0) / 0.56);
          const sf = segPhase - Math.floor(segPhase);
          const isMembrane = sf < 0.11 || sf > 0.89 || d < 3.4;
          if (isMembrane) {
            col = pick(PAL.pith, 0.76, x, y, 0.22);
          } else {
            const vesicle = (hash(x, y) - 0.5) * 0.20 + Math.sin(d * 1.4 + sf * 5) * 0.12;
            const l = 0.56 + (1 - d / rOuter) * 0.20 + vesicle;
            col = pick(PAL.pulp, l, x, y, 0.3);
          }
        }
        pts.push(x, y, col);
      }
    }
    const m = new Uint8Array(N * N);
    for (let i = 0; i < pts.length; i += 3) m[pts[i + 1] * N + pts[i]] = 1;
    for (let i = 0; i < pts.length; i += 3) {
      const x = pts[i], y = pts[i + 1], idx = y * N + x;
      if (!m[idx - 1] || !m[idx + 1] || !m[idx - N] || !m[idx + N]) work[idx] = PAL.inkM;
      else work[idx] = pts[i + 2];
    }
  }

  function drawIceCube(cx, cy, sz, rot) {
    const cs = Math.cos(rot), sn = Math.sin(rot);
    for (let dy = -sz; dy <= sz; dy++) {
      for (let dx = -sz; dx <= sz; dx++) {
        const u = dx * cs + dy * sn;
        const v = -dx * sn + dy * cs;
        const q = Math.max(Math.abs(u), Math.abs(v));
        if (q <= sz * 0.74) {
          let l = 0.52 - u / sz * 0.26 - v / sz * 0.32;
          if (q > sz * 0.58) l += (u < 0 || v < 0) ? 0.32 : -0.18;
          if (u < -sz * 0.15 && v < -sz * 0.25 && Math.abs(u - v) < 3.5) l = 0.98;
          put(cx + dx, cy + dy, pick(PAL.ice, l, cx + dx, cy + dy, 0.25));
        }
      }
    }
  }

  return function(frame = 0) {
    work.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;
    const tau = Math.PI * 2;
    const bob = Math.sin(p * tau) * 1.8;

    // 1. Back part of angled straw
    drawStraw();

    // 2. Back half of grapefruit slice tucked behind rim
    drawGrapefruitSlice(106, 48);

    // 3. Tall clear highball glass interior layers (y: 42..149)
    const gTop = 41, gBot = 149;
    const glassPts = [];
    for (let y = gTop; y <= gBot; y++) {
      const vt = (y - gTop) / (gBot - gTop);
      const hw = 32 - vt * 3.0; // slight classic taper downward
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const u = (x - 78) / hw;
        const isWall = Math.abs(u) > 0.87;
        const isBase = y > 136;

        let col;
        if (isBase) {
          // Heavy clear weighted glass base catching rosy caustic bounce!
          let l = 0.45 + (1 - Math.abs(u)) * 0.22 - ((y - 136) / 13) * 0.24;
          if (y === 138 || y === 139) l += 0.25;
          if (Math.abs(u) < 0.55 && y < 143) {
            col = pick(PAL.juice, 0.55 - (y - 136) * 0.08, x, y, 0.35);
          } else {
            col = pick(PAL.glass, l, x, y, 0.32);
          }
        } else if (isWall) {
          let l = 0.65 - u * 0.20;
          if (u < -0.90) l = 0.88; // bright crisp left rim light
          col = pick(PAL.glass, l, x, y, 0.25);
        } else {
          // Gorgeous two-layer tonic / ruby grapefruit gradient with subtle wave boundary!
          const layerY = 93 + Math.sin(u * 3.5 + p * tau) * 1.4;
          const mix = clamp((y - layerY + 9) / 18, 0, 1);

          // Straw visible refracted inside clear tonic layer
          const strawX = 63 + (y - 14) * 0.14;
          const onStraw = Math.abs(x - strawX) < 3.6 && y < layerY + 6;

          if (y < 49) {
            // Crisp liquid meniscus surface shimmer at top
            col = pick(PAL.tonic, 0.80 - Math.abs(u) * 0.22 + (y === 47 ? 0.18 : 0), x, y, 0.28);
          } else if (onStraw) {
            const stripe = ((Math.floor((y + (x - strawX) * 0.85) / 7)) & 1) === 0;
            col = pick(stripe ? PAL.strawR : PAL.tonic, 0.68, x, y, 0.28);
          } else if (bayer(x, y) < mix) {
            // Rich bottom ruby grapefruit juice layer
            let l = 0.72 - ((y - 93) / 46) * 0.48 - Math.abs(u) * 0.18;
            if (Math.abs(y - layerY) < 6) l += 0.22; // sparkling coral-pink diffusion band!
            l += (hash(x, y) - 0.5) * 0.04;
            col = pick(PAL.juice, l, x, y, 0.36);
          } else {
            // Crisp cool sparkling transparent tonic water
            let l = 0.72 - Math.abs(u) * 0.24 - ((y - 48) / 50) * 0.14;
            col = pick(PAL.tonic, l, x, y, 0.32);
          }
        }
        glassPts.push(x, y, col);
      }
    }

    // Write glass outline then filled interior
    const gm = new Uint8Array(N * N);
    for (let i = 0; i < glassPts.length; i += 3) gm[glassPts[i + 1] * N + glassPts[i]] = 1;
    for (let i = 0; i < glassPts.length; i += 3) {
      const x = glassPts[i], y = glassPts[i + 1], idx = y * N + x;
      if (!gm[idx - 1] || !gm[idx + 1] || !gm[idx - N] || !gm[idx + N]) {
        work[idx] = y < 60 ? PAL.inkL : PAL.inkD;
      } else {
        work[idx] = glassPts[i + 2];
      }
    }

    // Crisp rim top lip oval
    for (let x = 46; x <= 110; x++) {
      const u = (x - 78) / 32;
      const topY = Math.round(41 - Math.sqrt(Math.max(0, 1 - u * u)) * 2);
      put(x, topY, PAL.inkM);
      put(x, topY + 1, PAL.glass[5]);
    }

    // 4. Floating translucent ice cubes gently bobbing inside tonic layer!
    drawIceCube(66, Math.round(62 + bob), 11, 0.32);
    drawIceCube(89, Math.round(58 - bob * 0.7), 10, -0.45);
    drawIceCube(77, Math.round(78 + bob * 0.8), 11.5, 0.18);

    // 5. Rising sparkling bubbles racing upward from ruby boundary to tonic meniscus!
    for (const b of BUBBLES) {
      const k = (p * b.spd * 2 + b.ph) % 1;
      const bx = Math.round(b.x + Math.sin(k * 9 + b.ph * 12) * 2.2);
      const by = Math.round(126 - k * 77);
      if (bx < 52 || bx > 103 || by < 49) continue;
      const col = by > 90 ? PAL.juice[5] : PAL.glass[5];
      put(bx, by, col);
      if (b.r > 1.8) {
        put(bx + 1, by, PAL.tonic[3]);
        put(bx, by + 1, PAL.tonic[2]);
      }
    }

    // 6. Crisp long vertical glass reflection ribbon along left & right walls
    for (let y = 47; y <= 134; y++) {
      const vt = (y - gTop) / (gBot - gTop);
      const hw = 32 - vt * 3.0;
      const lx = Math.round(78 - hw + 5);
      put(lx, y, PAL.glass[5]);
      put(lx + 1, y, y % 3 === 0 ? PAL.glass[4] : PAL.glass[5]);
      const rx = Math.round(78 + hw - 6);
      if (y % 4 !== 0) put(rx, y, PAL.glass[4]);
    }

    // Front rim accent of grapefruit slice overlap
    drawGrapefruitSlice(106, 48);

    // Crisp rim glint twinkle
    if (t % 16 < 6) {
      for (let i = -3; i <= 3; i++) {
        put(52 + i, 45, PAL.glass[5]);
        put(52, 45 + i, PAL.glass[5]);
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_grapefruit_tonic_hi;
},
function(){
const night_greenhouse_firefly_hi = (() => {
  // 蛍が舞う夜のガラス温室風景　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);
  const inside = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...a) => a.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, l, x, y, d = 0.36) {
    const i = Math.floor(clamp(l, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const PAL = {
    frame: R("#0c0f1f", "#18213d", "#2c3d63"),
    sky: R("#0c1129", "#141d3d", "#1d2b54", "#273b6e", "#35518a"),
    moon: R("#a6b8d6", "#e8e3bf", "#fff9d4", "#ffffff"),
    iron: R("#121926", "#1e2a3b", "#314259", "#4e6480"),
    glassGlow: R("#1b3d3b", "#2d6b52", "#4fa368", "#8bd47b", "#cfe88b", "#f5f5b3", "#ffffe0"),
    bush: R("#0d1c1e", "#142e28", "#1e4736", "#2c6642", "#438752", "#67ad64"),
    path: R("#1a2230", "#29354a", "#3d4d66", "#586b85", "#8a99a8"),
    pathGlow: R("#4a5c4f", "#7a9165", "#b8cc82", "#e8eda6"),
    firefly: R("#549e38", "#9be84d", "#e3ff7a", "#ffffff"),
    star: [hex("#9ec0f0"), hex("#e3f0ff"), hex("#fffad4")],
  };

  // Rounded vignette box mask matching the approved 16bit scene icon
  const X0 = 14, X1 = 150, Y0 = 14, Y1 = 150, RAD = 22;
  function inFrame(x, y) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return -1;
    const cx = clamp(x, X0 + RAD, X1 - RAD);
    const cy = clamp(y, Y0 + RAD, Y1 - RAD);
    const d = Math.hypot(x - cx, y - cy);
    if (d > RAD) return -1;
    if (d > RAD - 3.0 || x < X0 + 3 || x > X1 - 3 || y < Y0 + 3 || y > Y1 - 3) return 2; // outer border
    return 1;
  }

  function buildScene() {
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const f = inFrame(x, y);
        if (f < 0) continue;
        const idx = y * N + x;
        if (f === 2) {
          base[idx] = y < 50 ? PAL.frame[2] : y > 125 ? PAL.frame[0] : PAL.frame[1];
          continue;
        }
        inside[idx] = 1;

        // 1. Deep night indigo sky gradient with subtle horizon mist
        const sy = (y - Y0) / (Y1 - Y0);
        let skyL = clamp(sy * 1.15 - 0.08, 0, 1);
        // Distant soft hill treeline horizon behind conservatory
        const treeLine = 104 + Math.sin(x * 0.14) * 5 + Math.cos(x * 0.31) * 3;
        if (y > treeLine && y < 120) {
          base[idx] = pick(PAL.bush, 0.14 + (1 - (y - treeLine) / 20) * 0.10, x, y, 0.3);
          continue;
        }
        let col = pick(PAL.sky, skyL, x, y, 0.42);

        // 2. Crescent moon at upper-left
        const md = Math.hypot(x - 42, y - 40);
        const mc = Math.hypot(x - 48, y - 37);
        if (md < 14 && mc > 11.5) {
          col = pick(PAL.moon, 0.86 - md * 0.03, x, y, 0.25);
        } else if (md < 22 && bayer(x, y) < Math.max(0, 1 - md / 22) * 0.26) {
          col = PAL.sky[4];
        }

        // 3. Arched Victorian iron-frame glass greenhouse centered at (82, 92)
        const gx = x - 82;
        const archY = 74;
        const inDome = y <= archY && y >= 45 && (gx * gx) / (41 * 41) + ((y - archY) * (y - archY)) / (29 * 29) <= 1.0;
        const inBody = y > archY && y <= 118 && Math.abs(gx) <= 41;
        const inRoofPeak = Math.abs(gx) <= 5 && y >= 37 && y <= 46 && Math.abs(gx) <= (y - 37) * 0.65 + 1.5;

        if (inRoofPeak) {
          col = PAL.iron[y < 41 ? 3 : 1];
        } else if (inDome || inBody) {
          // Warm interior golden lantern illumination strongest near center doorway
          const dCenter = Math.hypot(gx / 38, (y - 98) / 42);
          let gl = clamp(1.05 - dCenter * 0.86, 0, 1);
          // Warm glowing doorway panel at bottom-center
          const inDoor = Math.abs(gx) <= 11 && y >= 87 && y <= 118;
          if (inDoor) gl = clamp(0.76 + (1 - Math.abs(gx) / 14) * 0.22 + (1 - (y - 87) / 35) * 0.14, 0, 1);

          // Layered lush tropical palm & monstera silhouettes growing inside behind glass!
          const frond1 = Math.sin((gx + 22) * 0.28 + Math.sin(y * 0.18) * 1.4) * 0.5 + 0.5;
          const frond2 = Math.sin((gx - 18) * 0.32 - Math.cos(y * 0.16) * 1.2) * 0.5 + 0.5;
          const leafMask = !inDoor && (
            (gx < -10 && y > 68 && frond1 > 0.34 && (y - 68) > (gx + 40) * 0.45) ||
            (gx > 10 && y > 66 && frond2 > 0.34 && (y - 66) > (40 - gx) * 0.42) ||
            (Math.abs(gx) < 26 && y > 58 && y < 86 && Math.sin(gx * 0.42 + y * 0.25) > 0.42)
          );
          if (leafMask) gl *= 0.46;

          col = pick(PAL.glassGlow, gl, x, y, 0.38);

          // Fine ornate Victorian cast-iron mullions & arched ribs
          const onRimDome = inDome && (gx * gx) / (38.5 * 38.5) + ((y - archY) * (y - archY)) / (26.5 * 26.5) >= 1.0;
          const onRimBody = inBody && (Math.abs(gx) >= 38.5 || y >= 115);
          const vRib = Math.abs(gx) === 12 || Math.abs(gx) === 25 || (Math.abs(gx) < 1 && y < 87);
          const hRib = y === 74 || y === 86 || (y === 101 && !inDoor);
          const archRib = inDome && Math.abs(Math.hypot(gx / 24, (y - archY) / 29) - 1.0) < 0.06;
          if (onRimDome || onRimBody || vRib || hRib || archRib) {
            col = y < 70 && Math.abs(gx) > 30 ? PAL.iron[3] : PAL.iron[1];
          }
          // Subtle iron door frame crossbars
          if (inDoor && (Math.abs(gx) < 1 || y === 102 || Math.abs(gx) >= 10)) {
            col = PAL.iron[0];
          }
        }

        // 4. Ground lawn & dark stone walkway leading out from doorway
        if (y >= 118) {
          const halfPath = 12 + (y - 118) * 0.48;
          if (Math.abs(gx) <= halfPath) {
            // Flagstone stepping path slabs catching warm golden lantern spill!
            const row = Math.floor((y - 118) / 7);
            const mortar = ((y - 118) % 7 === 0) || Math.abs(gx - ((row & 1) * 6 - 3)) < 1;
            const spill = Math.max(0, 1 - (y - 118) / 30) * (1 - Math.abs(gx) / (halfPath + 4));
            if (mortar) col = PAL.path[0];
            else if (spill > 0.25) col = pick(PAL.pathGlow, spill * 0.95, x, y, 0.36);
            else col = pick(PAL.path, 0.42 - (y - 118) / 60 + (hash(x, y) - 0.5) * 0.1, x, y, 0.32);
          } else {
            // Ground lawn moss
            const gShade = 0.22 + (1 - (y - 118) / 34) * 0.18 + (hash(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.08;
            col = pick(PAL.bush, gShade, x, y, 0.34);
          }
        }

        // 5. Lush layered garden shrubs & rounded bush clusters framing left & right foreground
        const BUSHES = [
          { cx: 28, cy: 122, r: 22 }, { cx: 46, cy: 132, r: 19 }, { cx: 26, cy: 139, r: 17 },
          { cx: 136, cy: 122, r: 22 }, { cx: 118, cy: 132, r: 19 }, { cx: 138, cy: 139, r: 17 },
        ];
        for (const b of BUSHES) {
          const d = Math.hypot(x - b.cx, y - b.cy);
          if (d <= b.r) {
            const leaf = Math.sin(x * 0.55 + y * 0.42) * 0.14 + (hash(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.12;
            const light = 0.24 + (1 - d / b.r) * 0.35 - ((y - b.cy) / b.r) * 0.22 + leaf;
            // Warm subtle rim on bush edges facing the glowing greenhouse!
            const faceCenter = (b.cx < 82 && x > b.cx + b.r * 0.45) || (b.cx > 82 && x < b.cx - b.r * 0.45);
            col = pick(PAL.bush, light + (faceCenter ? 0.26 : 0), x, y, 0.32);
          }
        }

        base[idx] = col;
      }
    }
  }
  buildScene();

  // Twinkling sky stars
  const STARS = [
    { x: 28, y: 28, ph: 0.0 }, { x: 64, y: 26, ph: 0.2 }, { x: 102, y: 24, ph: 0.45 },
    { x: 124, y: 31, ph: 0.7 }, { x: 136, y: 48, ph: 0.15 }, { x: 25, y: 61, ph: 0.55 },
    { x: 117, y: 44, ph: 0.85 }, { x: 76, y: 29, ph: 0.35 }, { x: 131, y: 66, ph: 0.6 },
    { x: 32, y: 80, ph: 0.4 },
  ];

  // Drifting glowing chartreuse-gold fireflies (inside & outside greenhouse!)
  const FLIES = [
    { x0: 45, y0: 98, ax: 9, ay: 6, ph: 0.0, sp: 1 },
    { x0: 122, y0: 94, ax: 10, ay: 7, ph: 0.22, sp: 1 },
    { x0: 76, y0: 84, ax: 7, ay: 5, ph: 0.45, sp: 1 },
    { x0: 92, y0: 102, ax: 8, ay: 6, ph: 0.68, sp: 1 },
    { x0: 36, y0: 118, ax: 7, ay: 5, ph: 0.12, sp: 1 },
    { x0: 128, y0: 116, ax: 8, ay: 5, ph: 0.35, sp: 1 },
    { x0: 60, y0: 68, ax: 6, ay: 4, ph: 0.55, sp: 1 },
    { x0: 106, y0: 72, ax: 7, ay: 5, ph: 0.80, sp: 1 },
    { x0: 66, y0: 126, ax: 6, ay: 4, ph: 0.90, sp: 1 },
    { x0: 98, y0: 130, ax: 7, ay: 4, ph: 0.28, sp: 1 },
  ];

  function putIn(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < X0 + 3 || x > X1 - 3 || y < Y0 + 3 || y > Y1 - 3) return;
    const idx = y * N + x;
    if (inside[idx]) work[idx] = c;
  }

  return function(frame = 0) {
    work.set(base);
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;
    const tau = Math.PI * 2;

    // 1. Twinkling crisp stars
    for (let i = 0; i < STARS.length; i++) {
      const s = STARS[i];
      const w = 0.5 + 0.5 * Math.sin((p + s.ph) * tau * 2);
      if (w < 0.25) continue;
      const c = w > 0.72 ? PAL.star[2] : PAL.star[i % 2];
      putIn(s.x, s.y, c);
      if (w > 0.80) {
        putIn(s.x - 1, s.y, PAL.star[0]);
        putIn(s.x + 1, s.y, PAL.star[0]);
        putIn(s.x, s.y - 1, PAL.star[0]);
        putIn(s.x, s.y + 1, PAL.star[0]);
      }
    }

    // 2. Soft warm doorway lantern glow flicker
    const flicker = 0.5 + 0.5 * Math.sin(p * tau * 3);
    if (flicker > 0.5) {
      for (let y = 94; y <= 114; y++) {
        for (let x = 76; x <= 88; x++) {
          if (Math.hypot(x - 82, y - 103) < 6 && bayer(x, y) < (flicker - 0.5) * 0.6) {
            putIn(x, y, PAL.glassGlow[6]);
          }
        }
      }
    }

    // 3. Drifting luminous fireflies with soft halo glow
    for (const f of FLIES) {
      const fx = f.x0 + Math.sin((p * f.sp + f.ph) * tau) * f.ax;
      const fy = f.y0 + Math.cos((p * f.sp + f.ph * 1.7) * tau * 1) * f.ay;
      const blink = 0.5 + 0.5 * Math.sin((p + f.ph * 1.3) * tau * 2);
      if (blink < 0.18) continue;

      if (blink > 0.55) {
        const rad = blink > 0.82 ? 3 : 2;
        for (let dy = -rad; dy <= rad; dy++) {
          for (let dx = -rad; dx <= rad; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > 1.2 && d <= rad + 0.2 && bayer(Math.round(fx + dx), Math.round(fy + dy)) < blink * 0.55) {
              putIn(fx + dx, fy + dy, d < 2.1 ? PAL.firefly[1] : PAL.firefly[0]);
            }
          }
        }
      }
      putIn(fx, fy, blink > 0.65 ? PAL.firefly[3] : PAL.firefly[2]);
      if (blink > 0.72) {
        putIn(fx + 1, fy, PAL.firefly[2]);
        putIn(fx, fy + 1, PAL.firefly[2]);
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return night_greenhouse_firefly_hi;
},
function(){
const ankle_ice_wrap_hi = (() => {
  // 足首を包む青白の保冷バンド　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const work = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...a) => a.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, l, x, y, d = 0.34) {
    const i = Math.floor(clamp(l, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const PAL = {
    inkD: hex("#132036"),
    inkM: hex("#1f3a61"),
    inkL: hex("#356191"),
    ice: R("#174985", "#1f68ad", "#2c8ed1", "#4db4eb", "#7ed4fa", "#b3e8ff", "#e0f7ff", "#ffffff"),
    strap: R("#0d1c38", "#18315c", "#294d85", "#4370b0", "#6c9ad6"),
    cuff: R("#122d54", "#1b4478", "#2d64a1", "#4d89c4"),
    flake: R("#79b8e6", "#bfe8ff", "#ffffff"),
  };

  // Sculpted plump L-shaped ankle ice wrap facing right
  function inWrap(x, y) {
    // Upper ankle vertical shaft (x: 42..96, y: 26..118)
    const shaft = x >= 44 && x <= 93 && y >= 27 && y <= 118;
    // Top rounded opening cap ellipse
    const topCap = Math.hypot((x - 68.5) / 24.5, (y - 31) / 8.5) <= 1.0;
    // Plump rounded heel bulb bottom-left
    const heel = Math.hypot((x - 60) / 23, (y - 122) / 21) <= 1.0;
    // Lower foot arch sweeping smoothly right (x: 60..136, y: 97..143)
    const foot = y >= 99 && y <= 143 && x >= 56 && x <= 130 &&
      (y >= 100 + (x - 78) * 0.16 || x < 84);
    // Rounded toe tip pocket
    const toe = Math.hypot((x - 118) / 18, (y - 123) / 19) <= 1.0;
    // Concave instep corner smoothly filled
    const instep = x >= 88 && x <= 104 && y >= 88 && y <= 110 && (y - 88) >= (x - 88) * 0.85;
    return shaft || topCap || heel || foot || toe || instep;
  }

  function buildWrap() {
    for (let y = 20; y <= 147; y++) {
      for (let x = 34; x <= 140; x++) {
        if (!inWrap(x, y)) continue;
        occ[y * N + x] = 1;

        // Top oval hollow ankle cuff collar opening!
        if (Math.hypot((x - 68.5) / 20, (y - 29) / 5.5) <= 1.0) {
          base[y * N + x] = pick(PAL.strap, 0.14 + (y - 24) * 0.03, x, y, 0.25);
          continue;
        }
        // Dark navy elastic ankle rim trim collar (y: 34..46)
        if (y >= 34 && y <= 46 && x >= 44 && x <= 93) {
          const u = (x - 68.5) / 25;
          let l = 0.56 - u * 0.26;
          if (y === 36 || y === 44) l += 0.22; // stitched white-blue rim thread
          base[y * N + x] = pick(PAL.cuff, l, x, y, 0.3);
          continue;
        }
        // Toe dark navy elastic band cuff edge near front right
        if (x >= 112 && y >= 104 && (x - 112) * 1.1 + (y - 122) * -0.45 > 7) {
          const u = (x - 120) / 16;
          base[y * N + x] = pick(PAL.strap, 0.42 - u * 0.28, x, y, 0.3);
          continue;
        }
        // Dark Velcro cross-strap band hugging diagonally over instep!
        const strapDist = Math.abs((x - 89) * 0.85 + (y - 115) * 0.52);
        if (strapDist < 7.5 && y >= 94 && x >= 76 && x <= 116) {
          let l = 0.48 - ((x - 95) / 20) * 0.24;
          if (Math.abs(strapDist - 6.0) < 1.1) l += 0.20;
          base[y * N + x] = pick(PAL.strap, l, x, y, 0.3);
          continue;
        }

        // Main quilted sky-blue cooling gel neoprene fabric!
        // Subtle diamond/pillow stitched seams
        const q1 = ((x + y) % 18);
        const q2 = ((x - y + 200) % 18);
        const seam = (q1 === 0 || q2 === 0);
        const puff = Math.sin(q1 / 18 * Math.PI) * Math.sin(q2 / 18 * Math.PI);

        const u = (x - 75) / 48;
        const v = (y - 84) / 56;
        let l = 0.58 - u * 0.24 - v * 0.22 + puff * 0.16;
        if (seam) l -= 0.18;
        // Bright frosty specular highlight along front shin curve
        if (x >= 49 && x <= 60 && y >= 50 && y <= 112) l += 0.16;
        // Fine woven fabric micro-grain
        l += (hash(x, y) - 0.5) * 0.045;
        // Bottom sole shadow
        if (y > 134) l -= (y - 134) * 0.035;
        base[y * N + x] = pick(PAL.ice, l, x, y, 0.34);
      }
    }

    // Stitched white embroidered 6-point snowflake emblem on ankle side panel!
    const fx = 69, fy = 73;
    for (let i = -9; i <= 9; i++) {
      base[fy * N + (fx + i)] = PAL.flake[2];
      base[(fy + i) * N + fx] = PAL.flake[2];
    }
    for (let i = -7; i <= 7; i++) {
      base[(fy + i) * N + (fx + i)] = PAL.flake[1];
      base[(fy + i) * N + (fx - i)] = PAL.flake[1];
    }
    for (const [bx, by] of [[fx - 6, fy - 2], [fx - 6, fy + 2], [fx + 6, fy - 2], [fx + 6, fy + 2], [fx - 2, fy - 6], [fx + 2, fy - 6], [fx - 2, fy + 6], [fx + 2, fy + 6]]) {
      base[by * N + bx] = PAL.flake[2];
    }

    // White Velcro tab stitching dashes on ankle cuff
    for (let x = 50; x <= 88; x += 4) {
      if (occ[40 * N + x]) base[40 * N + x] = PAL.ice[6];
    }

    // Crisp selective outline
    const tmp = new Uint32Array(N * N);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (occ[i]) { tmp[i] = base[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          tmp[i] = y < 52 ? PAL.inkL : y > 118 ? PAL.inkD : PAL.inkM;
        }
      }
    }
    base.set(tmp);
  }
  buildWrap();

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    work[y * N + x] = c;
  }

  function drawCrystal(cx, cy, r, colEdge, colCore) {
    if (r < 1.5) return;
    const n = Math.round(r);
    for (let i = -n; i <= n; i++) {
      put(cx + i, cy, Math.abs(i) < n * 0.5 ? colCore : colEdge);
      put(cx, cy + i, Math.abs(i) < n * 0.5 ? colCore : colEdge);
    }
    if (n >= 4) {
      for (let i = -Math.floor(n * 0.65); i <= Math.floor(n * 0.65); i++) {
        put(cx + i, cy + i, colEdge);
        put(cx + i, cy - i, colEdge);
      }
      put(cx - 1, cy - 1, colCore);
      put(cx + 1, cy - 1, colCore);
      put(cx - 1, cy + 1, colCore);
      put(cx + 1, cy + 1, colCore);
    }
  }

  const CRYSTALS = [
    { x: 112, y: 58, r: 6, ph: 0.0 },
    { x: 128, y: 78, r: 5, ph: 0.28 },
    { x: 105, y: 38, r: 4, ph: 0.55 },
    { x: 34, y: 66, r: 4.5, ph: 0.72 },
    { x: 31, y: 106, r: 3.5, ph: 0.40 },
    { x: 138, y: 98, r: 3.8, ph: 0.85 },
  ];

  return function(frame = 0) {
    work.set(base);
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;

    // 1. Subtle chilly frost sheen sweeping gently downward across the quilted wrap
    const sweepY = 48 + p * 86;
    for (let y = Math.max(47, Math.floor(sweepY - 7)); y <= Math.min(138, Math.ceil(sweepY + 7)); y++) {
      for (let x = 45; x <= 110; x++) {
        const i = y * N + x;
        if (!occ[i] || work[i] === PAL.strap[0] || work[i] === PAL.strap[1] || work[i] === PAL.strap[2]) continue;
        const dist = Math.abs((y - sweepY) + (x - 68) * 0.28);
        if (dist < 4.0 && bayer(x, y) < (1 - dist / 4.0) * 0.55) {
          work[i] = dist < 1.6 ? PAL.ice[7] : PAL.ice[6];
        }
      }
    }

    // 2. Crisp floating white-cyan snowflake crystals drifting gently upward
    for (const c of CRYSTALS) {
      const k = (p + c.ph) % 1;
      const cy = c.y - k * 14;
      const cx = c.x + Math.sin(k * Math.PI * 2) * 3.0;
      const twinkle = Math.sin(k * Math.PI);
      if (twinkle < 0.22) continue;
      const rr = Math.max(1.5, c.r * (0.55 + twinkle * 0.55));
      drawCrystal(cx, cy, rr, PAL.inkM, PAL.flake[2]);
      drawCrystal(cx, cy, rr - 0.5, PAL.flake[1], PAL.flake[2]);
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ankle_ice_wrap_hi;
},
function(){
const co_op_ping_beacon_ui_hi = (() => {
  // 仲間へ合図を送る光のビーコンUI　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...a) => a.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, l, x, y, d = 0.30) {
    const i = Math.floor(clamp(l, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const PAL = {
    inkD: hex("#111f3d"),
    inkM: hex("#1b3a6e"),
    beam: R("#1756a8", "#2486d9", "#46b8f5", "#8ee0ff", "#d4f6ff", "#ffffff"),
    gem: R("#1a4c99", "#2876cc", "#4baef2", "#8cdbff", "#cdf2ff", "#ffffff"),
    ring: R("#123975", "#1e6ec4", "#45bbf5", "#9be6ff", "#ffffff"),
  };

  const cx = 82;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    work[y * N + x] = c;
  }

  function drawGroundRing(cy, rx, ry, thick, colEdge, colMid, colCore, fade = 1.0) {
    for (let y = Math.floor(cy - ry - thick - 2); y <= Math.ceil(cy + ry + thick + 2); y++) {
      for (let x = Math.floor(cx - rx - thick - 2); x <= Math.ceil(cx + rx + thick + 2); x++) {
        if (fade < 1.0 && bayer(x, y) > fade) continue;
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d = Math.hypot(dx, dy);
        const rimDist = Math.abs(d - 1.0) * rx;
        if (rimDist <= thick) {
          put(x, y, rimDist < thick * 0.36 ? colCore : rimDist < thick * 0.72 ? colMid : colEdge);
        }
      }
    }
  }

  function drawDiamond(cy, rx, ry, flash) {
    const pts = [];
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const m = Math.abs(u) + Math.abs(v);
        if (m <= 1.0) {
          // Sharp UI 4-facet crystal shading (crisp bright top-left, cool cerulean lower-right)
          let l;
          if (u <= 0 && v <= 0) l = 0.88;
          else if (u > 0 && v <= 0) l = 0.62;
          else if (u <= 0 && v > 0) l = 0.42;
          else l = 0.16;
          // Facet center edge highlight ridge
          if (Math.abs(u) < 0.08 && v < 0) l = 1.0;
          if (Math.abs(v) < 0.07) l += 0.16;
          // Outer bright inner bezel rim
          if (m > 0.84 && v < 0.2) l += 0.18;
          l = clamp(l + flash * 0.22, 0, 1);
          pts.push(x, y, pick(PAL.gem, l, x, y, 0.22));
        }
      }
    }
    const m = new Uint8Array(N * N);
    for (let i = 0; i < pts.length; i += 3) m[pts[i + 1] * N + pts[i]] = 1;
    for (let i = 0; i < pts.length; i += 3) {
      const x = pts[i], y = pts[i + 1], idx = y * N + x;
      if (!m[idx - 1] || !m[idx + 1] || !m[idx - N] || !m[idx + N]) {
        work[idx] = y < cy ? PAL.inkM : PAL.inkD;
      } else {
        work[idx] = pts[i + 2];
      }
    }
  }

  return function(frame = 0) {
    work.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;
    const tau = Math.PI * 2;
    const ringY = 129;

    // 1. Expanding outer ground target ripple wave (perspective ellipse)
    for (let w = 0; w < 2; w++) {
      const k = (p + w * 0.5) % 1;
      const rx = 20 + k * 33;
      const ry = 7 + k * 12;
      const fade = k < 0.18 ? k / 0.18 : 1 - (k - 0.18) / 0.82;
      drawGroundRing(ringY, rx, ry, 3.0 - k * 1.2, PAL.inkD, PAL.ring[2], PAL.ring[3], fade);
    }
    // Primary crisp solid inner beacon anchor ring
    drawGroundRing(ringY, 27, 9.5, 4.2, PAL.inkD, PAL.ring[2], PAL.ring[4], 1.0);

    // 2. Vertical luminous beacon energy pillar rising cleanly up from center of ring
    const beamTop = 44;
    const beamBot = 128;
    for (let y = beamTop; y <= beamBot; y++) {
      const vt = (y - beamTop) / (beamBot - beamTop);
      const halfW = 10.5 + vt * 4.5;
      for (let x = Math.floor(cx - halfW - 1); x <= Math.ceil(cx + halfW + 1); x++) {
        const u = Math.abs(x - cx) / halfW;
        if (u > 1.0) {
          // Crisp dark blue outer UI silhouette rim along pillar edge
          if (Math.abs(x - cx) <= halfW + 1.1) put(x, y, PAL.inkM);
          continue;
        }
        // Bright white core fading smoothly out to cyan energy edge + rising pulse bands!
        const pulse = Math.sin((vt * 5.0 + p * 4.0) * Math.PI) * 0.16;
        let l = (1 - u * u) * 0.90 + 0.12 + pulse;
        if (y > 116) l += ((y - 116) / 12) * 0.25; // bright splash at ground anchor
        // Crisp binary outer edge shimmer
        if (u > 0.82 && bayer(x, y) < 0.28) continue;
        put(x, y, pick(PAL.beam, l, x, y, 0.30));
      }
    }
    // Bright white ground splash core oval right where beam touches floor
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const d = Math.hypot(dx / 15, dy / 4);
        if (d <= 1.0) put(cx + dx, ringY + dy, d < 0.58 ? PAL.beam[5] : PAL.beam[3]);
      }
    }

    // 3. Hovering faceted diamond crystal beacon marker at top!
    const bob = Math.sin(p * tau * 2) * 5.5;
    const flash = Math.max(0, Math.sin(p * tau * 2));
    drawDiamond(39 + bob, 20.5, 22.5, flash);

    // 4. Floating side energy spark specks drifting upward beside beam
    for (let i = 0; i < 6; i++) {
      const k = (p + i * 0.17) % 1;
      const side = (i & 1) ? 1 : -1;
      const sx = cx + side * (17 + (i % 3) * 4 + Math.sin(k * tau) * 3);
      const sy = 122 - k * 76;
      const c = k < 0.5 ? PAL.beam[5] : PAL.beam[3];
      put(sx, sy, PAL.inkM);
      put(sx, sy - 1, c);
      put(sx + 1, sy, c);
    }

    // Crisp glint cross on hovering diamond apex
    if (flash > 0.65) {
      const gy = Math.round(39 + bob - 13);
      for (let i = -4; i <= 4; i++) {
        put(cx + i, gy, PAL.beam[5]);
        put(cx, gy + i, PAL.beam[5]);
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return co_op_ping_beacon_ui_hi;
},
function(){
const shell_cameo_oval_brooch_hi = (() => {
  // 横顔が浮かぶ桃色貝のカメオ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const work = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...a) => a.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, l, x, y, d = 0.34) {
    const i = Math.floor(clamp(l, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const PAL = {
    inkD: hex("#2e1812"),
    inkM: hex("#542d1a"),
    inkL: hex("#854e24"),
    gold: R("#4a240b", "#733b11", "#a35c18", "#cf8425", "#ebae38", "#ffd45e", "#fff09e", "#ffffed"),
    shell: R("#8c383b", "#b84f4c", "#d96d62", "#ed917d", "#f7b59e", "#ffd4c2"),
    ivory: R("#a88b87", "#c9b0a9", "#e0cfc5", "#f0e6dc", "#faf4ed", "#ffffff"),
    rose: R("#a83b54", "#de6478", "#ff99a8", "#ffd1d9"),
  };

  const cx = 82, cy = 83;
  const rxFrame = 46, ryFrame = 56;
  const rxShell = 33, ryShell = 43;

  // Helper: smooth capsule distance for sculpting carved ivory profile relief
  function segDist(px, py, ax, ay, bx, by) {
    const pax = px - ax, pay = py - ay;
    const bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h);
  }

  // Delicately sculpted Victorian female cameo profile facing LEFT
  // Exact silhouette scanline bounds per row for crisp classic nose, dainty lips, swan neck & hair bun!
  const PROFILE_LEFT = [
    [-25, 2], [-22, -6], [-19, -10], [-16, -11.5], [-13, -12.0],
    [-10, -13.5], [-7, -16.8], [-5, -18.2], [-3, -15.5], [-1, -13.0],
    [1, -13.6], [3, -12.2], [5, -12.8], [7, -10.8], [10, -9.8],
    [12, -5.0], [14, -1.8], [17, -1.2], [21, -2.5], [25, -8.5],
    [29, -16.0], [33, -20.5], [38, -22.5],
  ];
  const PROFILE_RIGHT = [
    [-25, 8], [-22, 13], [-19, 17], [-16, 21.5], [-12, 23.0],
    [-8, 22.0], [-4, 17.5], [0, 13.5], [4, 11.2], [9, 10.2],
    [14, 10.5], [19, 12.2], [24, 16.5], [29, 20.5], [33, 22.5],
    [38, 23.0],
  ];

  function interp(tbl, v) {
    if (v < tbl[0][0] || v > tbl[tbl.length - 1][0]) return null;
    for (let i = 1; i < tbl.length; i++) {
      if (v <= tbl[i][0]) {
        const [y0, x0] = tbl[i - 1];
        const [y1, x1] = tbl[i];
        return x0 + (x1 - x0) * ((v - y0) / (y1 - y0));
      }
    }
    return tbl[tbl.length - 1][1];
  }

  function cameoHeight(x, y) {
    const lx = x - cx, ly = y - cy;
    const xL = interp(PROFILE_LEFT, ly);
    const xR = interp(PROFILE_RIGHT, ly);
    if (xL === null || xR === null || lx < xL || lx > xR) return -1;
    // Also soft rounded top/bottom clip inside the shell frame
    const edgeDist = Math.min(lx - xL, xR - lx, ly - (-25), 38 - ly);
    if (edgeDist < 0) return -1;
    // Classic smooth rounded bas-relief height
    return clamp(Math.sqrt(edgeDist / 9.5), 0, 1);
  }

  // Ornate gold frame bead positions around oval bezel
  const BEADS = [];
  const beadCount = 28;
  for (let i = 0; i < beadCount; i++) {
    const a = (i / beadCount) * Math.PI * 2;
    BEADS.push({
      x: cx + Math.cos(a) * 41.2,
      y: cy + Math.sin(a) * 51.0,
      a,
    });
  }

  function buildBrooch() {
    for (let y = 12; y <= 151; y++) {
      for (let x = 28; x <= 136; x++) {
        // 1. Top decorative gold crown scroll finial & bottom oval drop bead
        const topCrest = Math.hypot((x - cx) / 11, (y - 22) / 7.5) <= 1.0;
        const botDrop = Math.hypot((x - cx) / 7.2, (y - 144) / 6.5) <= 1.0;
        const dx = (x - cx) / rxFrame;
        const dy = (y - cy) / ryFrame;
        const df = Math.hypot(dx, dy);

        const sdx = (x - cx) / rxShell;
        const sdy = (y - cy) / ryShell;
        const ds = Math.hypot(sdx, sdy);

        if (ds <= 1.0) {
          occ[y * N + x] = 1;
          // Pearlescent coral-peach carved conch shell dome
          const sz = Math.sqrt(Math.max(0, 1 - ds * ds));
          let sl = 0.25 + 0.65 * Math.max(0, -0.45 * sdx - 0.50 * sdy + 0.68 * sz);
          if (ds > 0.90) sl -= 0.22; // warm gold bezel inner shadow ring!
          sl += (hash(x, y) - 0.5) * 0.035;

          const ch = cameoHeight(x, y);
          if (ch >= 0) {
            // Compute delicate bas-relief surface normal for ivory silhouette!
            const hx = (Math.max(0, cameoHeight(x + 1, y)) - Math.max(0, cameoHeight(x - 1, y)));
            const hy = (Math.max(0, cameoHeight(x, y + 1)) - Math.max(0, cameoHeight(x, y - 1)));
            let il = 0.56 + ch * 0.34 - hx * 0.42 - hy * 0.30;
            // Fine sweeping Victorian hair wave grooves across crown & back chignon bun
            const inHair = (x - cx > -2 && y - cy < 0) || (y - cy < -13 && x - cx > -8);
            if (inHair) {
              il += Math.sin((x - cx) * 0.58 - (y - cy) * 0.42) * 0.11;
            }
            // Delicate jawline contour shadow separating face from slender neck
            const jawLine = Math.abs((y - cy) - (11.5 - (x - cx) * 0.36));
            if (jawLine < 1.3 && x - cx > -10 && x - cx < 4) il -= 0.22;
            // Subtle neckline drape curve across bust
            const drape = Math.abs((y - cy) - (27 - Math.cos((x - cx) * 0.08) * 5));
            if (drape < 1.3) il -= 0.16;
            // Tiny dainty rosebud hair blossom nestled above ear!
            const rd = Math.hypot(x - (cx + 11), y - (cy - 12));
            if (rd < 4.5) {
              base[y * N + x] = pick(PAL.rose, 0.72 - rd * 0.13 - (y - (cy - 12)) * 0.07, x, y, 0.25);
            } else {
              if (ch < 0.22 && (x > cx - 2 || y > cy)) il -= 0.16;
              base[y * N + x] = pick(PAL.ivory, il, x, y, 0.26);
            }
          } else {
            // Delicate carved shell shadow halo strictly on bottom-right behind ivory head
            const sh = cameoHeight(x - 2, y - 2);
            if (sh >= 0) sl -= 0.26;
            base[y * N + x] = pick(PAL.shell, sl, x, y, 0.36);
          }
        } else if (df <= 1.0 || topCrest || botDrop) {
          occ[y * N + x] = 1;
          let gl = 0.50 - dx * 0.30 - dy * 0.30;
          if (df > 0.90) gl -= 0.18;
          if (df < 0.78) gl += 0.22; // bright inner bezel gold lip
          // Subtle filigreed channel groove running between inner shell and beaded rim
          if (Math.abs(df - 0.80) < 0.03) gl -= 0.24;
          gl += (hash(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.08;
          base[y * N + x] = pick(PAL.gold, gl, x, y, 0.32);
        }
      }
    }

    // Ornate spherical raised gold beads ringing the oval bezel
    for (const b of BEADS) {
      const bx = Math.round(b.x), by = Math.round(b.y);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 3.1) {
            occ[(by + dy) * N + (bx + dx)] = 1;
            const z = Math.sqrt(Math.max(0, 1 - (d / 3.1) * (d / 3.1)));
            const l = 0.18 + 0.78 * Math.max(0, -0.45 * (dx / 3.1) - 0.50 * (dy / 3.1) + 0.72 * z);
            base[(by + dy) * N + (bx + dx)] = d > 2.6 ? PAL.gold[0] : pick(PAL.gold, l, bx + dx, by + dy, 0.2);
          }
        }
      }
    }

    // Selective outline
    const tmp = new Uint32Array(N * N);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (occ[i]) { tmp[i] = base[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          tmp[i] = y < 50 ? PAL.inkL : y > 118 ? PAL.inkD : PAL.inkM;
        }
      }
    }
    base.set(tmp);
  }
  buildBrooch();

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    work[y * N + x] = c;
  }

  return function(frame = 0) {
    work.set(base);
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;
    const glintAng = p * Math.PI * 2 - Math.PI / 2;

    // Luminous traveling golden sheen orbiting all 28 gold milgrain beads around bezel!
    for (const b of BEADS) {
      let diff = Math.abs(b.a - glintAng);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      if (diff < 0.42) {
        const k = 1 - diff / 0.42;
        const bx = Math.round(b.x), by = Math.round(b.y);
        put(bx - 1, by - 1, k > 0.5 ? PAL.gold[7] : PAL.gold[6]);
        put(bx, by - 1, PAL.gold[6]);
        if (k > 0.72) {
          // Tiny cross glint twinkle!
          put(bx - 3, by, PAL.gold[7]);
          put(bx + 3, by, PAL.gold[7]);
          put(bx, by - 3, PAL.gold[7]);
          put(bx, by + 3, PAL.gold[7]);
        }
      }
    }

    // Secondary soft pearlescent sheen diagonal flash passing gently across ivory cameo face
    const sheenX = cx - 32 + p * 64;
    for (let y = 52; y <= 116; y++) {
      for (let x = Math.round(sheenX - 6); x <= Math.round(sheenX + 6); x++) {
        const sdx = (x - cx) / rxShell, sdy = (y - cy) / ryShell;
        if (Math.hypot(sdx, sdy) > 0.94) continue;
        const dist = Math.abs((x - sheenX) + (y - cy) * 0.35);
        if (dist < 3.0 && bayer(x, y) < (1 - dist / 3.0) * 0.35) {
          if (cameoHeight(x, y) >= 0.25) work[y * N + x] = PAL.ivory[5];
        }
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shell_cameo_oval_brooch_hi;
},
function(){
const audio_noise_cancel_ui_hi = (() => {
  // 雑音を消す青いヘッドホン波UI　12fps・33コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const work = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...a) => a.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, l, x, y, d = 0.34) {
    const i = Math.floor(clamp(l, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const PAL = {
    inkD: hex("#0e1326"),
    inkM: hex("#1e2d52"),
    inkL: hex("#3b528a"),
    navy: R("#121a36", "#1d2a54", "#2c4178", "#4161a3", "#5f85cc", "#8fb4ed", "#c7dfff"),
    cushion: R("#0d1224", "#18213d", "#263459", "#3c4f7d", "#5e76a6"),
    metal: R("#3d4c66", "#6a7d9c", "#9eb2cc", "#dce7f2"),
    noise: R("#6e0f25", "#b01c38", "#e3394f", "#ff6b78", "#ffb3ba"),
    quiet: R("#124899", "#2078d4", "#4eb5f5", "#9be0ff", "#e0f7ff", "#ffffff"),
  };

  const cx = 82;

  function buildHeadphones() {
    for (let y = 20; y <= 142; y++) {
      for (let x = 28; x <= 136; x++) {
        // 1. Thick curved padded over-ear headband arch!
        const hx = (x - cx) / 41;
        const hy = (y - 76) / 46;
        const hd = Math.hypot(hx, hy);
        const onBand = y <= 84 && hd >= 0.72 && hd <= 1.03;

        // 2. Metallic sliding adjustment forks entering earcups
        const onFork = y >= 72 && y <= 92 && (Math.abs(x - 42) <= 5 || Math.abs(x - 122) <= 5);

        // 3. Outer sculpted navy earcup shells (left & right)
        const cupL = Math.hypot((x - 45) / 14.5, (y - 109) / 24.5) <= 1.0;
        const cupR = Math.hypot((x - 119) / 14.5, (y - 109) / 24.5) <= 1.0;

        // 4. Soft plush inner leatherette ear cushions hugging inward
        const padL = Math.hypot((x - 58) / 9.5, (y - 109) / 21.0) <= 1.0;
        const padR = Math.hypot((x - 106) / 9.5, (y - 109) / 21.0) <= 1.0;

        if (padL || padR) {
          occ[y * N + x] = 1;
          const pcx = padL ? 58 : 106;
          const u = (x - pcx) / 9.5;
          const v = (y - 109) / 21.0;
          const z = Math.sqrt(Math.max(0, 1 - u * u * 0.7 - v * v * 0.7));
          let l = 0.25 + 0.62 * z - v * 0.16;
          l += (hash(x, y) - 0.5) * 0.08; // plush matte leatherette grain
          base[y * N + x] = pick(PAL.cushion, l, x, y, 0.34);
        } else if (cupL || cupR) {
          occ[y * N + x] = 1;
          const ccx = cupL ? 45 : 119;
          const u = (x - ccx) / 14.5;
          const v = (y - 109) / 24.5;
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.95, u * u + v * v)));
          let l = 0.24 + 0.70 * Math.max(0, -0.35 * u - 0.45 * v + 0.72 * z);
          if (Math.hypot(u, v) > 0.80) l -= 0.14;
          if (u < -0.22 && v < -0.10) l += 0.16;
          // Recessed brushed earcup ring bevel
          if (Math.abs(Math.hypot(u, v) - 0.55) < 0.06) l += 0.14;
          l += (hash(x, y) - 0.5) * 0.04;
          base[y * N + x] = pick(PAL.navy, l, x, y, 0.32);
        } else if (onFork) {
          occ[y * N + x] = 1;
          const fcx = x < cx ? 42 : 122;
          const u = (x - fcx) / 5;
          base[y * N + x] = pick(PAL.metal, 0.46 + Math.cos((u + 0.3) * 1.4) * 0.42, x, y, 0.25);
        } else if (onBand) {
          occ[y * N + x] = 1;
          const archThick = (hd - 0.72) / 0.31; // 0 inner pad -> 1 outer shell
          let l = 0.35 + Math.sin(archThick * Math.PI) * 0.44 - (hy + 1) * 0.16;
          if (archThick > 0.72 && hy < -0.2) l += 0.22; // sleek glossy headband ridge
          if (archThick < 0.20) l -= 0.26; // soft padded underside headband shadow
          l += (hash(x, y) - 0.5) * 0.04;
          base[y * N + x] = pick(PAL.navy, l, x, y, 0.32);
        }
      }
    }

    // Crisp selective outline
    const tmp = new Uint32Array(N * N);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (occ[i]) { tmp[i] = base[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          tmp[i] = y < 56 ? PAL.inkL : y > 110 ? PAL.inkD : PAL.inkM;
        }
      }
    }
    base.set(tmp);
  }
  buildHeadphones();

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    work[y * N + x] = c;
  }

  function drawZigzagWave(side, amp, fade, phase) {
    if (fade < 0.12) return;
    // Jagged crimson noise lines spiking vertically outside left & right earcups
    const bx = side < 0 ? 27 : 137;
    const pts = [];
    for (let i = 0; i <= 6; i++) {
      const y = 78 + i * 10.5;
      const zig = (i & 1 ? 1 : -1) * (6.5 + amp * 4.5) * side;
      pts.push([bx + zig + Math.sin(phase + i * 1.4) * 2.5 * side, y]);
    }
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let s = 0; s <= steps; s++) {
        const x = Math.round(x0 + (x1 - x0) * (s / steps));
        const y = Math.round(y0 + (y1 - y0) * (s / steps));
        if (fade < 1.0 && bayer(x, y) > fade) continue;
        // Bold dark-crimson outline around bright red noise bolt
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            if (Math.hypot(ox, oy) <= 2.1) {
              const col = Math.hypot(ox, oy) <= 1.05 ? PAL.noise[3] : PAL.noise[0];
              if (ox === 0 && oy === 0) put(x, y, PAL.noise[4]);
              else if (!work[(y + oy) * N + (x + ox)] || Math.hypot(ox, oy) <= 1.3) put(x + ox, y + oy, col);
            }
          }
        }
      }
    }
  }

  function drawSilenceCircle(cy, rad, thick, colOuter, colMid, colCore, fade = 1.0) {
    for (let y = Math.floor(cy - rad - thick - 2); y <= Math.ceil(cy + rad + thick + 2); y++) {
      for (let x = Math.floor(cx - rad - thick - 2); x <= Math.ceil(cx + rad + thick + 2); x++) {
        if (fade < 1.0 && bayer(x, y) > fade) continue;
        const d = Math.hypot(x - cx, y - cy);
        const rim = Math.abs(d - rad);
        if (rim <= thick) {
          put(x, y, rim < thick * 0.35 ? colCore : rim < thick * 0.72 ? colMid : colOuter);
        }
      }
    }
  }

  return function(frame = 0) {
    work.set(base);
    const t = ((frame % 33) + 33) % 33;
    const p = t / 33;
    const tau = Math.PI * 2;

    // ANC phase cycle:
    // 0.00..0.34: red noise loud & jagged outside earcups
    // 0.34..0.82: noise cleanly shrinks/fades away while central blue silence ring blooms serene!
    // 0.82..1.00: noise lightly re-enters to loop seamlessly
    let noiseFade = 1.0;
    let noiseAmp = 0.8;
    let quietPower = 0.25;

    if (p < 0.30) {
      const u = p / 0.30;
      noiseFade = 1.0;
      noiseAmp = 0.7 + 0.45 * Math.sin(u * Math.PI * 3);
      quietPower = 0.28 + 0.14 * Math.sin(u * Math.PI);
    } else if (p < 0.78) {
      const u = (p - 0.30) / 0.48;
      noiseFade = Math.max(0, 1 - u * 1.45);
      noiseAmp = 0.5 * (1 - u);
      quietPower = 0.38 + 0.62 * Math.sin(u * Math.PI);
    } else {
      const u = (p - 0.78) / 0.22;
      noiseFade = u;
      noiseAmp = 0.4 + u * 0.35;
      quietPower = 0.38 - u * 0.13;
    }

    // 1. Flanking crimson jagged noise lines cancelling out!
    drawZigzagWave(-1, noiseAmp, noiseFade, p * tau * 4);
    drawZigzagWave(1, noiseAmp, noiseFade, p * tau * 4 + 1.2);

    // 2. Central serene luminous blue silence ring glowing between the earcups!
    const cy = 109;
    // Soft expanding ripple wave when ANC peaks
    if (quietPower > 0.35) {
      const rk = clamp((p - 0.28) / 0.52, 0, 1);
      const rWave = 14 + rk * 12;
      drawSilenceCircle(cy, rWave, 1.8, PAL.inkM, PAL.quiet[2], PAL.quiet[4], (1 - rk * 0.7) * quietPower);
    }
    // Crisp glowing solid core ring emblem
    const mainR = 11.5 + quietPower * 2.2;
    drawSilenceCircle(cy, mainR, 3.6, PAL.inkD, PAL.quiet[2], PAL.quiet[5], 1.0);
    // Luminous center quiet dot / jewel core
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.6) {
          put(cx + dx, cy + dy, d < 2.2 && quietPower > 0.5 ? PAL.quiet[5] : pick(PAL.quiet, 0.55 + (1 - d / 5) * 0.42 * quietPower, cx + dx, cy + dy, 0.22));
        }
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return audio_noise_cancel_ui_hi;
}
]);
