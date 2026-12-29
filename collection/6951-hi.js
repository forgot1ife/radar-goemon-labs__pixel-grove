window.pixelBatch("6951-hi",[
function(){
const porcelain_bell_wisp_hi = (() => {
  // 鈴を鳴らして浮く白磁の鈴おばけ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = l * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const OUT_BLUE = hex("#222d4d");
  const OUT_GOLD = hex("#593412");
  const porcelain = R("#8e9cb8", "#aebbd4", "#cbd5e8", "#dfe7f5", "#eff3fa", "#f8faff", "#ffffff");
  const cobalt = R("#22427a", "#3260ad", "#4a82d4", "#72a7eb", "#a4cdf7");
  const gold = R("#5e3610", "#91571a", "#c48024", "#eba934", "#ffd55c", "#fff19e", "#fffbe0");
  const cloth = R("#8494bd", "#a9b8db", "#ccd6ed", "#e4eaf7", "#f5f8fd", "#ffffff");
  const blush = R("#eba0b0", "#f7bcc8", "#ffd6df");
  const darkEye = hex("#182036");

  // Bake porcelain bell dome (with painted cobalt floral vine scrollwork!) into local buffer for smooth tilting!
  const BELL_W = 128, BELL_H = 128;
  const bellCol = new Uint32Array(BELL_W * BELL_H);
  const bellOcc = new Uint8Array(BELL_W * BELL_H);
  const bcx = 64, bcy = 68;

  function bpx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > BELL_W - 3 || y > BELL_H - 3 || !c) return;
    bellCol[y * BELL_W + x] = c;
    bellOcc[y * BELL_W + x] = 1;
  }

  // Sculpted gold top bail loop & crown ring
  for (let y = 14; y <= 34; y++) {
    for (let dx = -12; dx <= 12; dx++) {
      const u = dx / 11, v = (y - 23) / 10;
      const d = u * u + v * v;
      if (d <= 1.0 && (y > 28 || d >= 0.30)) {
        const l = clamp(0.45 - u * 0.28 - v * 0.26 + (d < 0.5 ? 0.14 : 0), 0, 1);
        bpx(bcx + dx, y, pick(gold, l, bcx + dx, y, 0.35));
      }
    }
  }
  // Small golden collar cap beneath loop
  for (let y = 30; y <= 36; y++) {
    const rx = 10 + (y - 30) * 1.4;
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
      const u = dx / rx;
      const l = clamp(0.28 + 0.64 * Math.cos((u + 0.35) * 1.4), 0, 1);
      bpx(bcx + dx, y, pick(gold, l, bcx + dx, y, 0.35));
    }
  }

  // Glazed white porcelain rounded bell body (y=34..101)
  for (let y = 34; y <= 101; y++) {
    const t = (y - 34) / 67; // 0 crown, 1 flared lip
    // Classic graceful porcelain hand-bell curve
    let rx;
    if (t < 0.45) rx = 10 + Math.pow(t / 0.45, 0.56) * 26;
    else rx = 36 + Math.pow((t - 0.45) / 0.55, 1.35) * 18;
    const archRy = 3.5 + t * 8.5;
    const maxDx = Math.ceil(rx);
    for (let dx = -maxDx; dx <= maxDx; dx++) {
      const u = dx / rx;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const py = Math.round(y + z * archRy * 0.42);
      if (py > 106) continue;
      let l = clamp(0.18 + 0.64 * z - 0.25 * u + (1 - t) * 0.20, 0, 1);
      // Glossy ceramic glaze curve highlight on upper left shoulder
      if (u > -0.62 && u < -0.26 && t > 0.12 && t < 0.78) l = clamp(l + 0.25, 0, 1);

      // Gold rim bands along lower flared lip & upper shoulder collar!
      if (t > 0.90 || (t > 0.08 && t < 0.14)) {
        const gl = clamp(l * 0.95 + (Math.abs(u + 0.36) < 0.1 ? 0.26 : 0), 0, 1);
        bpx(bcx + dx, py, pick(gold, gl, bcx + dx, py, 0.4));
        continue;
      }

      // Delicate painted cobalt blue floral & petal motifs flanking the cheeks and crown!
      let isFloral = false;
      const flowerCenters = [[-0.64, 0.58], [0.64, 0.58], [-0.45, 0.28], [0.45, 0.28]];
      for (const [fu, fv] of flowerCenters) {
        const du = (u - fu) * 8.5, dv = (t - fv) * 10.5;
        const dist = Math.hypot(du, dv);
        const ang = Math.atan2(dv, du);
        // 5-petal blossom silhouette
        if (dist < 1.05 + Math.cos(ang * 5) * 0.45) {
          bpx(bcx + dx, py, pick(cobalt, dist < 0.38 ? 0.9 : clamp(l + 0.1, 0, 1), bcx + dx, py, 0.35));
          isFloral = true;
          break;
        }
      }
      // Thin cobalt vine wave border right above gold lower rim!
      if (!isFloral && t > 0.77 && t < 0.87) {
        const wave = Math.sin(u * 12.0) * 0.025 + 0.82;
        if (Math.abs(t - wave) < 0.02) {
          bpx(bcx + dx, py, pick(cobalt, clamp(l, 0, 1), bcx + dx, py, 0.3));
          isFloral = true;
        }
      }
      if (!isFloral) {
        bpx(bcx + dx, py, pick(porcelain, l, bcx + dx, py, 0.45));
      }
    }
  }

  // Cute sweet spirit face painted gracefully on center porcelain belly!
  for (const side of [-1, 1]) {
    const ex = bcx + side * 12, ey = 74;
    // Glossy dark oval eyes
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if ((dx / 3.8) ** 2 + (dy / 4.8) ** 2 <= 1) {
          bpx(ex + dx, ey + dy, darkEye);
        }
      }
    }
    // Starlight catchlights
    bpx(ex - 1, ey - 2, hex("#ffffff"));
    bpx(ex, ey - 2, hex("#ffffff"));
    bpx(ex - 1, ey - 1, hex("#d4e6ff"));
    bpx(ex + 1, ey + 2, hex("#9eb8f0"));
    // Rosy soft blush cheek ovals
    for (let dy = -2.5; dy <= 2.5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if ((dx / 4.8) ** 2 + (dy / 2.4) ** 2 <= 1) {
          bpx(bcx + side * 20 + dx, 80 + dy, pick(blush, 0.55 - dy * 0.12, bcx + side * 20 + dx, 80 + dy, 0.3));
        }
      }
    }
  }
  // Cute tiny smiling cat-mouth curve
  for (let dx = -5; dx <= 5; dx++) {
    const my = 79 + Math.abs(Math.sin(dx * 0.6)) * 2.2;
    bpx(bcx + dx, my, OUT_BLUE);
  }

  // Dark hollow underside rim shadow behind bell skirt
  const bakedBell = new Uint32Array(BELL_W * BELL_H);
  const bakedBellOcc = new Uint8Array(BELL_W * BELL_H);
  for (let y = 1; y < BELL_H - 1; y++) {
    for (let x = 1; x < BELL_W - 1; x++) {
      const i = y * BELL_W + x;
      if (bellOcc[i]) {
        bakedBell[i] = bellCol[i];
        bakedBellOcc[i] = 1;
      } else if (bellOcc[i - 1] || bellOcc[i + 1] || bellOcc[i - BELL_W] || bellOcc[i + BELL_W]) {
        bakedBell[i] = y < 34 ? OUT_GOLD : OUT_BLUE;
        bakedBellOcc[i] = 1;
      }
    }
  }

  function pxOut(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    out[y * N + x] = c;
  }

  // Draw flowing white ghost-cloth tail billowing softly underneath bell!
  const tailCol = new Uint32Array(N * N);
  const tailOcc = new Uint8Array(N * N);
  function drawTail(cxT, yTop, sway, ph) {
    tailOcc.fill(0); tailCol.fill(0);
    for (let y = Math.round(yTop); y <= Math.round(yTop + 44); y++) {
      const f = (y - yTop) / 44; // 0 rim -> 1 wispy tip
      const center = cxT + Math.sin(f * 3.8 - ph * 2) * (6 + f * 9) + sway * f * 12;
      const hw = (1 - Math.pow(f, 1.35)) * 24 + Math.sin(f * 7) * 2.5;
      if (hw < 1.0) continue;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / hw;
        const x = Math.round(center + dx);
        if (x < 8 || x > N - 9 || y < 10 || y > N - 8) continue;
        // Soft folded translucent-looking cloth shading!
        const fold = Math.sin(u * 4.2 + f * 3) * 0.14;
        const l = clamp(0.68 - Math.abs(u) * 0.25 - f * 0.26 + fold, 0, 1);
        tailCol[y * N + x] = pick(cloth, l, x, y, 0.45);
        tailOcc[y * N + x] = 1;
      }
    }
    for (let y = Math.round(yTop); y <= Math.round(yTop + 45); y++) {
      for (let x = 8; x < N - 8; x++) {
        const i = y * N + x;
        if (tailOcc[i]) {
          out[i] = tailCol[i];
        } else if (tailOcc[i - 1] || tailOcc[i + 1] || tailOcc[i - N] || tailOcc[i + N]) {
          out[i] = OUT_BLUE;
        }
      }
    }
  }

  function drawChimeNote(nx, ny, size, alpha) {
    if (alpha <= 0.1 || size < 1) return;
    const r = Math.round(size);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          pxOut(nx + dx, ny + dy, d < r * 0.45 ? gold[6] : d < r * 0.8 ? gold[4] : OUT_GOLD);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    out.fill(0);

    // Gentle floating bob + ringing pendulum sway!
    const bobY = Math.sin(ph * 2) * 5.2;
    const tilt = Math.sin(ph * 2) * 0.14;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const pivotX = 82, pivotY = 34 + bobY;

    // 1. Billowing soft white spirit cloth tail beneath bell
    drawTail(82 + Math.sin(tilt) * 32, 92 + bobY, -Math.sin(ph * 2), ph);

    // 2. Swinging golden clapper ball peeking beneath bell lip!
    const clX = 82 + Math.sin(ph * 2 - 0.8) * 14;
    const clY = 104 + bobY;
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 7.8) {
          pxOut(clX + dx, clY + dy, d > 6.6 ? OUT_GOLD : pick(gold, clamp(0.68 - dx * 0.08 - dy * 0.08, 0, 1), clX + dx, clY + dy, 0.3));
        }
      }
    }

    // 3. Tilted baked porcelain bell body using clean inverse rotation (pivot at top bail ring!)
    for (let sy = 14; sy <= 128; sy++) {
      for (let sx = 18; sx <= 146; sx++) {
        const gx = sx - pivotX;
        const gy = sy - (pivotY + 6);
        const lx = Math.round(bcx + gx * ca + gy * sa);
        const ly = Math.round(34 + (-gx * sa + gy * ca));
        if (lx < 0 || ly < 0 || lx >= BELL_W || ly >= BELL_H) continue;
        const i = ly * BELL_W + lx;
        if (bakedBellOcc[i]) {
          out[sy * N + sx] = bakedBell[i];
        }
      }
    }

    // 4. Sparkling golden chime-ring note beads & crisp star motes bursting on each sway peak!
    const chimes = [
      { dir: -1, yBase: 86, trig: 0.0 },
      { dir: 1, yBase: 88, trig: 0.25 },
      { dir: -1, yBase: 72, trig: 0.5 },
      { dir: 1, yBase: 70, trig: 0.75 }
    ];
    for (const ch of chimes) {
      const age = ((t / 48) - ch.trig + 1) % 1;
      if (age < 0.42) {
        const k = age / 0.42;
        const nx = 82 + ch.dir * (48 + k * 24);
        const ny = ch.yBase + bobY - Math.sin(k * Math.PI) * 14 - k * 8;
        drawChimeNote(nx, ny, (1 - k * 0.65) * 4.4, 1 - k);
        // Tiny golden chime ring twinkle rays
        if (k < 0.6) {
          pxOut(nx + ch.dir * 6, ny - 4, gold[6]);
          pxOut(nx + ch.dir * 4, ny + 5, gold[5]);
        }
      }
    }

    // Crisp subtle porcelain chime arc pulsing at widest bell ring moments
    const ringPulse = Math.max(0, Math.abs(Math.sin(ph * 2)) - 0.55) / 0.45;
    if (ringPulse > 0.1) {
      const side = Math.sin(ph * 2) > 0 ? 1 : -1;
      for (let a = -0.7; a <= 0.7; a += 0.1) {
        const rx = 82 + side * (50 + ringPulse * 14 + Math.cos(a) * 6);
        const ry = 88 + bobY + Math.sin(a) * 14;
        pxOut(rx, ry, gold[6]);
        pxOut(rx + side, ry, gold[4]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return porcelain_bell_wisp_hi;
},
function(){
const fingernail_crescent_hi = (() => {
  // 白い半月が光る指先　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = l * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT_SKIN = hex("#4d252b");
  const skinRamp = R("#8f4b48", "#b3665d", "#cf8174", "#e39c8d", "#f0b8a8", "#f7d0c3", "#fce4db");
  const nailRamp = R("#b85d78", "#d47992", "#e898ae", "#f5b8c8", "#fbd4df", "#ffe8ee", "#fff5f7");
  const lunulaRamp = R("#d4b4bf", "#e8cfd8", "#f5e6ec", "#fcf5f8", "#ffffff");
  const freeEdgeRamp = R("#c9a9a8", "#e3ccc8", "#f2e3df", "#fcf5f2", "#fffefa");

  const bakedCol = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const nailMask = new Uint8Array(N * N); // 1 = nail plate (glossy reflection sweeps across!)
  const cx = 82;

  // 1. Plump sculpted vertical thumb / fingertip silhouette (y=18..148)
  for (let y = 18; y <= 148; y++) {
    const t = (y - 18) / 130;
    // Graceful thumb silhouette: rounded dome top -> slight taper -> plump lower knuckle pad!
    let hw;
    if (t < 0.28) {
      const k = (0.28 - t) / 0.28;
      hw = 38.5 * Math.sqrt(Math.max(0, 1 - k * k * 0.96));
    } else if (t < 0.65) {
      hw = 38.5 + Math.sin(((t - 0.28) / 0.37) * Math.PI) * 2.5;
    } else {
      hw = 40.5 + (t - 0.65) * 14.5;
    }
    const maxDx = Math.ceil(hw);
    for (let dx = -maxDx; dx <= maxDx; dx++) {
      const x = cx + dx;
      const u = dx / (hw || 1);
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      // Soft directional skin lighting + warm subsurface peach glow on lit side!
      const grain = (hash2(x, y) - 0.5) * 0.04;
      let l = clamp(0.14 + 0.64 * z - 0.24 * u - (t - 0.3) * 0.14 + grain, 0, 1);

      // Subtle curved horizontal skin crease / knuckle folds below nail!
      if (y >= 112 && y <= 142) {
        const fold1 = Math.exp(-Math.pow((y - (121 + u * u * 3.5)) / 2.2, 2));
        const fold2 = Math.exp(-Math.pow((y - (132 + u * u * 3.0)) / 2.4, 2));
        l -= (fold1 * 0.22 + fold2 * 0.18) * (1 - u * u * 0.65);
        // Bright puff highlight sitting immediately above each crease
        const ridge = Math.exp(-Math.pow((y - (117 + u * u * 3.5)) / 2.5, 2));
        l += ridge * 0.10 * (1 - u * u * 0.5);
      }
      // Subtle vertical epidermal lines flanking lower skin folds
      if (y > 95 && Math.abs(u) > 0.65) {
        l -= 0.06 * Math.sin(y * 0.55);
      }

      // Soft bottom rounded edge fade on base wrist/finger cut-off
      if (y > 144) l -= (y - 144) * 0.06;

      bakedCol[y * N + x] = pick(skinRamp, clamp(l, 0, 1), x, y, 0.48);
      occ[y * N + x] = 1;
    }
  }

  // 2. Sculpted lateral nail fold AO shadow & crisp cuticle rim cradling the nail!
  const nailCx = cx, nailCy = 66, nailRx = 29.5, nailRy = 38.5;
  for (let y = 24; y <= 108; y++) {
    for (let x = 48; x <= 116; x++) {
      const dx = x - nailCx, dy = y - nailCy;
      // Slightly squircle rounded-oval manicured thumb nail shape!
      const nx = dx / nailRx;
      const ny = dy / nailRy;
      const taper = ny < 0 ? 1.0 - (-ny) * 0.08 : 1.0 - ny * 0.14;
      const ux = nx / taper;
      const dPow = Math.pow(Math.abs(ux), 2.35) + Math.pow(Math.abs(ny), 2.35);

      if (dPow > 1.0 && dPow <= 1.24) {
        // Skin fold AO shadow hugging nail perimeter
        const i = y * N + x;
        if (occ[i]) {
          const ao = 1 - (dPow - 1.0) / 0.24;
          bakedCol[i] = pick(skinRamp, clamp(0.18 + (1 - ao) * 0.35 - nx * 0.14, 0, 1), x, y, 0.4);
          // Delicate crisp cuticle ridge line along bottom curve
          if (ny > 0.45 && dPow < 1.09) bakedCol[i] = hex("#995252");
        }
      } else if (dPow <= 1.0) {
        const i = y * N + x;
        const z = Math.sqrt(Math.max(0, 1 - nx * nx * 0.85));
        const baseLight = clamp(0.24 + 0.62 * z - 0.24 * nx - 0.18 * ny, 0, 1);

        // Cream-white free edge manicured tip across top arch (ny < -0.72)
        const freeEdgeLine = -0.68 + nx * nx * 0.22;
        // Pearly white half-moon (lunula) blooming cleanly from base cuticle!
        const lunulaD = Math.hypot(nx / 0.72, (ny - 0.94) / 0.50);

        // Subtle delicate vertical nail striations
        const streak = Math.sin(dx * 0.95) * 0.018;

        if (ny < freeEdgeLine) {
          // Polished ivory-white manicured nail tip!
          const tl = clamp(baseLight * 0.85 + 0.14, 0, 1);
          bakedCol[i] = pick(freeEdgeRamp, tl, x, y, 0.38);
          // Crisp dark hairline right at tip arch separating nail bed & free edge
          if (Math.abs(ny - freeEdgeLine) < 0.045) bakedCol[i] = nailRamp[2];
        } else if (lunulaD <= 1.0) {
          // Clean pearly white crescent half-moon at base!
          const blend = clamp((1 - lunulaD) * 4.5, 0, 1);
          const ml = clamp(baseLight * 0.75 + 0.22, 0, 1);
          if (blend < 0.35 && bayer(x, y) > blend * 2.5) {
            bakedCol[i] = pick(nailRamp, clamp(ml - 0.06, 0, 1), x, y, 0.4);
          } else {
            bakedCol[i] = pick(lunulaRamp, ml, x, y, 0.35);
          }
        } else {
          // Healthy translucent rose-pink nail bed!
          const pl = clamp(baseLight + streak, 0, 1);
          bakedCol[i] = pick(nailRamp, pl, x, y, 0.42);
        }
        nailMask[i] = 1;
        occ[i] = 1;
      }
    }
  }

  // Selective warm plum-rose dark outline framing the entire fingertip
  const baked = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (occ[i]) {
        baked[i] = bakedCol[i];
      } else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baked[i] = OUT_SKIN;
      }
    }
  }

  // Static subtle inner curved glossy sheen on far-left curve of nail
  for (let y = 36; y <= 92; y++) {
    const u = (y - 64) / 28;
    const lx = Math.round(62 + u * u * 3.5);
    if (nailMask[y * N + lx]) baked[y * N + lx] = hex("#fff0f5");
  }

  function addNailSheen(i, bonus) {
    const c = out[i];
    const r = Math.min(255, (c & 255) + bonus);
    const g = Math.min(255, ((c >> 8) & 255) + bonus);
    const b = Math.min(255, ((c >> 16) & 255) + bonus);
    out[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    out.set(baked);

    // Smooth straight bright white glossy highlight gliding across the pink nail surface!
    const progress = t / 48;
    // Glides from left (52) -> right (112) cleanly during 0..0.72, rests briefly 0.72..1.0
    if (progress < 0.76) {
      const gx = 44 + (progress / 0.76) * 76;
      for (let y = 26; y <= 104; y++) {
        // Straight crisp vertical-slanted glossy band!
        const cxLine = gx + (y - 66) * 0.08;
        for (let dx = -7; dx <= 7; dx++) {
          const x = Math.round(cxLine + dx);
          if (x < 48 || x > 116) continue;
          const i = y * N + x;
          if (!nailMask[i]) continue;
          const d = Math.abs(dx);
          if (d < 2.2) out[i] = hex("#fffefe");
          else if (d < 4.0) addNailSheen(i, 78);
          else if (d < 6.0 && bayer(x, y) < 0.65) addNailSheen(i, 36);
        }
      }
    }

    // Delicate crisp white sparkle popping at upper-left nail corner as sheen crests!
    const spPhase = Math.max(0, Math.sin((progress - 0.14) * Math.PI * 2.5));
    if (progress > 0.16 && progress < 0.56 && spPhase > 0.45) {
      const r = Math.round((spPhase - 0.45) * 11.5);
      const sx = 68, sy = 44;
      for (let i = -r; i <= r; i++) {
        out[sy * N + sx + i] = hex("#ffffff");
        out[(sy + i) * N + sx] = hex("#ffffff");
      }
      if (r >= 3) {
        out[(sy - 1) * N + sx - 1] = hex("#fff5fa");
        out[(sy + 1) * N + sx + 1] = hex("#fff5fa");
      }
    }

    // Tiny secondary twinkle over white lunula crest!
    if (progress > 0.42 && progress < 0.72) {
      const k = Math.sin(((progress - 0.42) / 0.30) * Math.PI);
      const r = Math.round(k * 3.8);
      if (r >= 1) {
        for (let i = -r; i <= r; i++) {
          out[88 * N + 82 + i] = hex("#ffffff");
          out[(88 + i) * N + 82] = hex("#ffffff");
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fingernail_crescent_hi;
},
function(){
const clockwork_monocle_visor_hi = (() => {
  // 二重レンズが回る歯車片眼鏡　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.45) {
    const v = l * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const OUT_DARK = hex("#241918");
  const OUT_STEEL = hex("#1f263b");
  const brass = R("#4d2911", "#784419", "#a66622", "#cf8c2e", "#edb545", "#ffda6b", "#fff2a8", "#fffbe0");
  const bronzeDark = R("#381f0f", "#5e361a", "#8a5328", "#b5763a");
  const steel = R("#333d57", "#4f5c7d", "#7483a6", "#9faec9", "#cbd6eb", "#eef3fc", "#ffffff");
  const lensBlue = R("#143c70", "#1f5da3", "#2e84d4", "#54b0f0", "#8dd4fc", "#c9eeff", "#f2fbff");
  const lensAqua = R("#125069", "#1d7e9e", "#36b4cc", "#72dce8", "#c2f8ff", "#ffffff");

  const baseCol = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);
  const lensMask = new Uint8Array(N * N);

  function setPx(x, y, c, m = 0) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    const i = y * N + x;
    baseCol[i] = c; baseOcc[i] = 1;
    if (m) lensMask[i] = m;
  }

  // Main monocle centered slightly left/down to balance top-right gear & lower-right chain!
  const mcx = 76, mcy = 83;

  // 1. Graceful draped brass link chain hanging from right lug of main ring (118,92 -> 136,142)
  function drawChain() {
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const lx = 117 + Math.sin(t * 2.2) * 14 + t * 14;
      const ly = 90 + t * 52;
      const rx = i % 2 === 0 ? 4.2 : 2.6;
      const ry = i % 2 === 0 ? 3.2 : 4.2;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = (dx / rx) ** 2 + (dy / ry) ** 2;
          if (d <= 1.0 && d >= 0.25) {
            const l = clamp(0.45 - dx * 0.08 - dy * 0.1 + (d < 0.55 ? 0.18 : 0), 0, 1);
            setPx(lx + dx, ly + dy, pick(brass, l, lx + dx, ly + dy, 0.35));
          }
        }
      }
    }
    // Small brass tassel anchor ring at chain end
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.5 && d >= 1.5) setPx(134 + dx, 144 + dy, pick(brass, clamp(0.55 - dx * 0.1 - dy * 0.1, 0, 1), 134 + dx, 144 + dy, 0.3));
      }
    }
  }

  // 2. Riveted thick antique-brass main bezel ring + beveled azure sapphire lens!
  function drawMainMonocle() {
    const rOuter = 44.5, rInner = 33.5;
    // Lower mounting bracket lug for chain
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if (dx * dx + dy * dy <= 38) {
          setPx(119 + dx, 90 + dy, pick(brass, clamp(0.45 - dx * 0.06 - dy * 0.08, 0, 1), 119 + dx, 90 + dy, 0.35));
        }
      }
    }
    // Outer brass bezel frame
    for (let y = mcy - 47; y <= mcy + 47; y++) {
      for (let x = mcx - 47; x <= mcx + 47; x++) {
        const dx = x - mcx, dy = y - mcy;
        const d = Math.hypot(dx, dy);
        if (d <= rOuter && d > rInner) {
          const ringT = (d - rInner) / (rOuter - rInner);
          const ang = Math.atan2(dy, dx);
          // Rich brushed metallic highlight opposite key light + inner stepped groove
          const bevel = Math.sin(ringT * Math.PI);
          const l = clamp(0.22 + bevel * 0.42 - Math.cos(ang + 0.85) * 0.28 + (ringT < 0.18 ? -0.25 : 0), 0, 1);
          setPx(x, y, pick(brass, l, x, y, 0.4));
        } else if (d <= rInner) {
          // Layered translucent azure sapphire main glass lens!
          const u = dx / rInner, v = dy / rInner;
          const dome = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          let l = clamp(0.30 + dome * 0.25 - u * 0.28 - v * 0.30, 0, 1);
          // Curved bright optical caustic reflection band across upper-left glass!
          const refl = Math.hypot((u + 0.35) / 0.36, (v + 0.38) / 0.20);
          if (refl < 1.0) l = clamp(l + 0.28, 0, 1);
          // Subtle inner concentric optical refraction rings
          if (Math.abs(d - rInner + 3.5) < 1.2) l = clamp(l - 0.18, 0, 1);
          setPx(x, y, pick(lensBlue, l, x, y, 0.45), 1);
        }
      }
    }
    // Raised brass rivets spaced around main bezel
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.3;
      const rx = mcx + Math.cos(a) * 39;
      const ry = mcy + Math.sin(a) * 39;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.2) {
            setPx(rx + dx, ry + dy, pick(brass, clamp(0.68 - dx * 0.18 - dy * 0.18, 0, 1), rx + dx, ry + dy, 0.3));
          }
        }
      }
    }
    // Hinged small antique brass connector arm reaching to upper-right gear axle
    for (let s = 0; s <= 18; s++) {
      const t = s / 18;
      const ax = 98 + t * 18, ay = 55 - t * 13;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 9.5) {
            setPx(ax + dx, ay + dy, pick(bronzeDark, clamp(0.55 - dy * 0.1, 0, 1), ax + dx, ay + dy, 0.3));
          }
        }
      }
    }
  }

  drawChain();
  drawMainMonocle();

  // Bake base static monocle outline once!
  const baked = new Uint32Array(N * N);
  const bakedOcc = new Uint8Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (baseOcc[i]) {
        baked[i] = baseCol[i];
        bakedOcc[i] = 1;
      } else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - N] || baseOcc[i + N]) {
        baked[i] = OUT_DARK;
        bakedOcc[i] = 1;
      }
    }
  }

  function pxOut(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    out[y * N + x] = c;
  }

  // Crisp rotating machined involute-style gear helper!
  function drawGear(gx, gy, rInner, rOuter, teeth, rot, ramp, outCol) {
    const tmpOcc = new Uint8Array(48 * 48);
    const tmpCol = new Uint32Array(48 * 48);
    const mid = 24;
    const radMax = Math.ceil(rOuter + 2);
    for (let dy = -radMax; dy <= radMax; dy++) {
      for (let dx = -radMax; dx <= radMax; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rOuter || d < 3.6) continue; // open axle bore
        const ang = Math.atan2(dy, dx) + rot;
        // Crisp trapezoidal cog profile
        const toothWave = Math.cos(ang * teeth);
        const rEdge = toothWave > 0.25 ? rOuter : rInner;
        if (d <= rEdge) {
          // Cut 4 decorative clockwork spokes inside larger gears
          if (rInner > 10 && d > 6.5 && d < rInner - 3.2) {
            const spoke = Math.abs(Math.sin(ang * 2.5));
            if (spoke > 0.56) continue;
          }
          const l = clamp(0.45 - (dx / rOuter) * 0.35 - (dy / rOuter) * 0.35 + (d > rInner ? 0.16 : 0), 0, 1);
          const lx = mid + dx, ly = mid + dy;
          if (lx >= 1 && ly >= 1 && lx < 47 && ly < 47) {
            tmpCol[ly * 48 + lx] = pick(ramp, l, gx + dx, gy + dy, 0.35);
            tmpOcc[ly * 48 + lx] = 1;
          }
        }
      }
    }
    // Stamp with crisp hue-shifted dark outline
    for (let ly = 1; ly < 47; ly++) {
      for (let lx = 1; lx < 47; lx++) {
        const i = ly * 48 + lx;
        const sx = Math.round(gx + lx - mid), sy = Math.round(gy + ly - mid);
        if (tmpOcc[i]) pxOut(sx, sy, tmpCol[i]);
        else if (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - 48] || tmpOcc[i + 48]) pxOut(sx, sy, outCol);
      }
    }
    // Bright brass center axle pin
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.2) pxOut(gx + dx, gy + dy, ramp[ramp.length - 2]);
      }
    }
  }

  // Secondary smaller swinging magnifying monocle lens (pivots subtly in front of lower-left rim!)
  function drawSmallLens(scx, scy, glintPos) {
    const rO = 20.5, rI = 14.5;
    const tmpOcc = new Uint8Array(48 * 48);
    const tmpCol = new Uint32Array(48 * 48);
    const mid = 24;
    for (let dy = -22; dy <= 22; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rO) continue;
        const lx = mid + dx, ly = mid + dy;
        if (d > rI) {
          const ang = Math.atan2(dy, dx);
          const l = clamp(0.32 + Math.sin(((d - rI) / (rO - rI)) * Math.PI) * 0.42 - Math.cos(ang + 0.8) * 0.25, 0, 1);
          tmpCol[ly * 48 + lx] = pick(brass, l, scx + dx, scy + dy, 0.35);
        } else {
          // Brighter magnified aqua-cerulean glass lens refraction!
          const u = dx / rI, v = dy / rI;
          let l = clamp(0.46 - u * 0.28 - v * 0.30, 0, 1);
          if (Math.abs((dx + dy) - glintPos * 0.6) < 2.8) l = clamp(l + 0.42, 0, 1);
          tmpCol[ly * 48 + lx] = pick(lensAqua, l, scx + dx, scy + dy, 0.38);
        }
        tmpOcc[ly * 48 + lx] = 1;
      }
    }
    for (let ly = 1; ly < 47; ly++) {
      for (let lx = 1; lx < 47; lx++) {
        const i = ly * 48 + lx;
        const sx = Math.round(scx + lx - mid), sy = Math.round(scy + ly - mid);
        if (tmpOcc[i]) pxOut(sx, sy, tmpCol[i]);
        else if (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - 48] || tmpOcc[i + 48]) pxOut(sx, sy, OUT_DARK);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    out.set(baked);

    // 1. Interlocking rotating steampunk gears!
    // Large brass clockwork gear at upper-right
    drawGear(118, 43, 14.5, 20.0, 9, ph, brass, OUT_DARK);
    // Counter-rotating machined steel gear at lower-left
    drawGear(36, 108, 10.0, 15.0, 7, -ph * (9 / 7), steel, OUT_STEEL);
    // Tiny accent brass idler cog peeking top-left
    drawGear(46, 48, 7.5, 11.2, 6, -ph * 1.5, brass, OUT_DARK);

    // 2. Smooth diagonal sky-white optical glint gliding across main azure glass lens!
    const gShift = -48 + (t / 48) * 104;
    for (let y = mcy - 34; y <= mcy + 34; y++) {
      for (let x = mcx - 34; x <= mcx + 34; x++) {
        const i = y * N + x;
        if (!lensMask[i]) continue;
        const d = Math.abs((x - mcx) + (y - mcy) - gShift);
        if (d < 3.2) out[i] = lensBlue[6];
        else if (d < 6.5) out[i] = lensBlue[5];
      }
    }

    // 3. Hinged secondary magnifying monocle gently oscillating over lower-left edge!
    const swing = Math.sin(ph) * 0.08;
    const scx = 64 + Math.sin(swing) * 16;
    const scy = 95 + (1 - Math.cos(swing)) * 8;
    drawSmallLens(scx, scy, gShift);

    // Crisp twinkle star on upper-left main blue lens rim
    const sp = Math.max(0, Math.sin(ph * 2 - 0.5)) * 5.0;
    if (sp > 1.2) {
      const r = Math.round(sp);
      for (let i = -r; i <= r; i++) {
        pxOut(58 + i, 64, hex("#ffffff"));
        pxOut(58, 64 + i, hex("#ffffff"));
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockwork_monocle_visor_hi;
},
function(){
const mount_whistle_call_ui_hi = (() => {
  // 乗り物を呼び出す角笛ボタンUI　12fps・48コマ（文字なし）
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.45) {
    const v = l * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const OUT_DARK = hex("#18211b");
  const OUT_WAVE = hex("#163059");
  const goldFrame = R("#4d2a0d", "#7a4614", "#ad6c1d", "#d69429", "#f2bc3f", "#ffe06b", "#fff5a8", "#fffce0");
  const emerald = R("#0e3824", "#175c38", "#23854f", "#38b36a", "#65db8d", "#a6f5b9", "#e3ffea");
  const hornGold = R("#54300e", "#875018", "#bd7924", "#e3a134", "#facc52", "#ffea8c", "#fffbe0");
  const tasselRed = R("#521024", "#8a1e38", "#c4354e", "#eb6373", "#ff9ea8");
  const waveRamp = R("#2864b8", "#4292e3", "#70c4fc", "#b5e6ff", "#f0fbff");

  // Bake static circular emblem + golden hunting horn into local 144×144 buffer!
  // During frame render we apply a juicy elastic bounce scale & emit crisp blue soundwaves!
  const BASE = 144;
  const bcx = 72, bcy = 72;
  const bCol = new Uint32Array(BASE * BASE);
  const bOcc = new Uint8Array(BASE * BASE);

  function bpx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > BASE - 3 || y > BASE - 3 || !c) return;
    bCol[y * BASE + x] = c;
    bOcc[y * BASE + x] = 1;
  }

  // 1. Thick beveled antique-gold circular medallion bezel + glossy emerald enamel disc
  const rOuter = 59.5, rInner = 47.0;
  for (let y = 0; y < BASE; y++) {
    for (let x = 0; x < BASE; x++) {
      const dx = x - bcx, dy = y - bcy;
      const d = Math.hypot(dx, dy);
      if (d > rOuter) continue;

      const u = dx / rOuter, v = dy / rOuter;
      const ang = Math.atan2(dy, dx);

      if (d > rInner) {
        // Ornate carved circular gold rim with inner stepped lip & raised cardinal bosses
        const rt = (d - rInner) / (rOuter - rInner);
        const ridge = Math.sin(rt * Math.PI);
        const l = clamp(0.18 + ridge * 0.44 - u * 0.28 - v * 0.30 + (rt < 0.14 ? -0.26 : 0), 0, 1);
        bpx(x, y, pick(goldFrame, l, x, y, 0.4));
      } else {
        // Glossy domed emerald-jade crest enamel interior!
        const eu = dx / rInner, ev = dy / rInner;
        const rNorm = Math.hypot(eu, ev);
        const dome = Math.sqrt(Math.max(0, 1 - rNorm * rNorm));
        let l = clamp(0.24 + dome * 0.36 - eu * 0.22 - ev * 0.26, 0, 1);
        // Subtle recessed inner rim shadow hugging the gold bezel
        if (rNorm > 0.86) l = clamp(l - (rNorm - 0.86) * 2.2, 0, 1);
        // Crisp curved upper-left glass enamel reflection crescent!
        const refl = Math.hypot((eu + 0.30) / 0.48, (ev + 0.36) / 0.30);
        if (refl < 1.0 && rNorm < 0.84) l = clamp(l + 0.24, 0, 1);
        // Subtle radial crest sunburst shimmer behind horn
        const rays = Math.pow(Math.abs(Math.cos(ang * 4)), 4) * 0.08 * (1 - rNorm);
        l = clamp(l + rays, 0, 1);
        bpx(x, y, pick(emerald, l, x, y, 0.45));
      }
    }
  }

  // 4 cardinal raised gold compass studs / rivets around bezel ring
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const rx = bcx + Math.cos(a) * 53.2;
    const ry = bcy + Math.sin(a) * 53.2;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.6) {
          const z = Math.sqrt(Math.max(0, 1 - (d / 4.6) ** 2));
          const l = clamp(0.24 + z * 0.65 - dx * 0.06 - dy * 0.06, 0, 1);
          bpx(rx + dx, ry + dy, pick(goldFrame, l, rx + dx, ry + dy, 0.35));
        }
      }
    }
  }

  // Subtle dark green drop shadow cast by horn onto emerald disc
  function stampHorn(shadowOnly) {
    const hornCol = (l, x, y) => shadowOnly ? emerald[0] : pick(hornGold, l, x, y, 0.4);
    const sx = shadowOnly ? 3 : 0, sy = shadowOnly ? 5 : 0;

    // Hanging crimson silk cord & tassel tied underneath the horn!
    if (!shadowOnly) {
      for (let s = 0; s <= 12; s++) {
        const tx = bcx + 2 + Math.sin(s * 0.25) * 2;
        const ty = bcy + 8 + s * 1.4;
        bpx(tx, ty, tasselRed[2]);
        bpx(tx - 1, ty, tasselRed[1]);
        bpx(tx + 1, ty, tasselRed[3]);
      }
      // Flared crimson tassel tuft
      for (let dy = 0; dy <= 10; dy++) {
        const hw = 2.0 + dy * 0.36;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const l = clamp(0.55 - dx * 0.08 - dy * 0.05 + (Math.abs(dx) % 2 ? 0.1 : -0.05), 0, 1);
          bpx(bcx + 4 + dx, bcy + 24 + dy, pick(tasselRed, l, bcx + 4 + dx, bcy + 24 + dy, 0.35));
        }
      }
    }

    // Sweeping diagonal hunting horn / whistle body from lower-left mouthpiece -> upper-right bell!
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      // Slight graceful organic curve
      const hx = 43 + t * 54 + sx;
      const hy = 98 - t * 48 + Math.sin(t * Math.PI) * 5 + sy;
      // Taper smoothly from slender mouthpiece (2.8) into flared bell (14.5)
      const rad = t < 0.08 ? 4.2 : 3.2 + Math.pow(t, 2.35) * 12.2;
      const ir = Math.ceil(rad + 1);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= rad) {
            if (shadowOnly) {
              bpx(hx + dx, hy + dy, emerald[0]);
            } else {
              // Key highlight facing upper-left along diagonal horn axis
              const l = clamp(0.28 + (1 - d / rad) * 0.35 - (dx + dy) / (rad * 2.2) * 0.45, 0, 1);
              // Raised decorative collar rings at t=0.22, 0.56, 0.90
              const isRing = Math.abs(t - 0.24) < 0.025 || Math.abs(t - 0.56) < 0.025 || Math.abs(t - 0.89) < 0.025;
              bpx(hx + dx, hy + dy, hornCol(isRing ? clamp(l + 0.25, 0, 1) : l, hx + dx, hy + dy));
            }
          }
        }
      }
    }
    // Deep recessed dark bronze horn bell interior facing upper-right!
    if (!shadowOnly) {
      const bx = 98, by = 49;
      for (let dy = -12; dy <= 12; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          const lx = (dx * 0.72 + dy * 0.69) / 11.2;
          const ly = (-dx * 0.69 + dy * 0.72) / 5.4;
          if (lx * lx + ly * ly <= 1.0) {
            bpx(bx + dx, by + dy, pick(R("#26120a", "#452310", "#693818"), 0.2 + lx * 0.3, bx + dx, by + dy, 0.3));
          }
        }
      }
    }
  }
  stampHorn(true);
  stampHorn(false);

  // Add dark outline around horn inside disc (subtle local contrast!)
  const bakedMedallion = new Uint32Array(BASE * BASE);
  const bakedOcc = new Uint8Array(BASE * BASE);
  for (let y = 1; y < BASE - 1; y++) {
    for (let x = 1; x < BASE - 1; x++) {
      const i = y * BASE + x;
      if (bOcc[i]) {
        bakedMedallion[i] = bCol[i];
        bakedOcc[i] = 1;
      } else if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - BASE] || bOcc[i + BASE]) {
        bakedMedallion[i] = OUT_DARK;
        bakedOcc[i] = 1;
      }
    }
  }

  function pxOut(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    out[y * N + x] = c;
  }

  // Crisp cyan/sky-blue soundwave arcs radiating out from golden horn bell upper-right!
  function drawWaveArc(age, ox, oy) {
    const r = 8 + age * 34;
    const thick = age < 0.7 ? 3.2 - age * 1.1 : Math.max(1.0, (1 - age) * 4.5);
    const aMid = -0.68; // pointing upper-right out of horn bell
    const span = 0.65 + age * 0.25;
    const steps = Math.ceil(span * 2 * r * 2);
    const colIdx = age < 0.25 ? 4 : age < 0.55 ? 3 : age < 0.8 ? 2 : 1;
    const cMain = waveRamp[colIdx];
    const cHi = waveRamp[Math.min(4, colIdx + 1)];

    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const taper = Math.sin(f * Math.PI);
      if (taper < 0.16) continue;
      const ang = aMid - span + f * span * 2;
      const px = ox + Math.cos(ang) * r;
      const py = oy + Math.sin(ang) * r;
      const wHere = thick * taper;
      const ir = Math.ceil(wHere + 1.1);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= wHere + 0.9 && d > wHere) {
            if (!out[Math.round(py + dy) * N + Math.round(px + dx)]) {
              pxOut(px + dx, py + dy, OUT_WAVE);
            }
          }
        }
      }
      for (let dy = -Math.ceil(wHere); dy <= Math.ceil(wHere); dy++) {
        for (let dx = -Math.ceil(wHere); dx <= Math.ceil(wHere); dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= wHere) {
            pxOut(px + dx, py + dy, d < wHere * 0.45 ? cHi : cMain);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    out.fill(0);

    // Lively energetic bounce! Slightly squishes & pops cleanly twice per loop!
    const bounce = Math.sin(ph * 2);
    const scaleX = 1.0 + bounce * 0.055; // range ~0.945..1.055 -> ~115..129px medallion!
    const scaleY = 1.0 - bounce * 0.045;
    const dyOff = -Math.abs(Math.sin(ph * 2)) * 2.5;
    const destCx = 72, destCy = 88 + dyOff;

    // Inverse blit scaled medallion cleanly with zero holes
    const halfW = Math.ceil(64 * scaleX);
    const halfH = Math.ceil(64 * scaleY);
    for (let dy = -halfH; dy <= halfH; dy++) {
      const sy = Math.round(bcy + dy / scaleY);
      if (sy < 0 || sy >= BASE) continue;
      const gy = Math.round(destCy + dy);
      if (gy < 4 || gy > N - 5) continue;
      for (let dx = -halfW; dx <= halfW; dx++) {
        const sx = Math.round(bcx + dx / scaleX);
        if (sx < 0 || sx >= BASE) continue;
        const gx = Math.round(destCx + dx);
        if (gx < 4 || gx > N - 5) continue;
        const i = sy * BASE + sx;
        if (bakedOcc[i]) out[gy * N + gx] = bakedMedallion[i];
      }
    }

    // Emit crisp sky-blue sonic call waves bursting clearly outside the upper-right rim!
    const bellX = destCx + 36 * scaleX;
    const bellY = destCy - 32 * scaleY;
    for (let k = 0; k < 2; k++) {
      const age = ((t / 48) * 2 + k * 0.5) % 1;
      if (age < 0.90) drawWaveArc(age / 0.90, bellX, bellY);
    }

    // Crisp single-cycle shimmer star sweeping around golden crest rim for lively 48-frame variation!
    const sp = Math.max(0, Math.sin(ph * 2 + 0.4)) * 5.0;
    if (sp > 1.2) {
      const r = Math.round(sp);
      const sx = Math.round(destCx + 22 * scaleX), sy = Math.round(destCy - 30 * scaleY);
      for (let i = -r; i <= r; i++) {
        pxOut(sx + i, sy, hex("#fffee8"));
        pxOut(sx, sy + i, hex("#fffee8"));
      }
    }
    const rimAng = ph - 1.2;
    const rsx = Math.round(destCx + Math.cos(rimAng) * 53 * scaleX);
    const rsy = Math.round(destCy + Math.sin(rimAng) * 53 * scaleY);
    pxOut(rsx, rsy, hex("#fffee8"));
    pxOut(rsx + 1, rsy, hex("#ffe994"));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mount_whistle_call_ui_hi;
},
function(){
const sonic_boom_ring_burst_hi = (() => {
  // 連続で広がる蒼白い衝撃音輪　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.42) {
    const v = l * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const OUT_NAVY = hex("#0e1d4a");
  const OUT_VIOLET = hex("#1b215c");
  // Richer electric-cyan -> azure -> indigo-blue -> ice-white painterly sonic shockwave ramps!
  const sonicRamp = R("#142f78", "#1a4ba6", "#266ed4", "#3d9cf0", "#6ec8ff", "#ace6ff", "#e0f7ff", "#ffffff");
  const innerRamp = R("#293496", "#3a5ec9", "#5c99f5", "#99d6ff", "#dcf5ff", "#ffffff");
  const coreRamp = R("#2256b8", "#4caef7", "#a8e6ff", "#e8fbff", "#ffffff");

  // Precompute ONLY circular ROI pixels (r <= 64) for blazing <1ms per-frame performance!
  const cx = 82, cy = 82;
  const roiIdx = [];
  const roiX = [];
  const roiY = [];
  const roiR = [];
  const roiAng = [];
  const roiBay = [];
  for (let y = 16; y < N - 16; y++) {
    for (let x = 16; x < N - 16; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r <= 64.5) {
        roiIdx.push(y * N + x);
        roiX.push(x);
        roiY.push(y);
        roiR.push(r);
        roiAng.push(Math.atan2(dy, dx));
        roiBay.push(bayer(x, y));
      }
    }
  }
  const roiLen = roiIdx.length;
  const roiIdxArr = new Int32Array(roiIdx);
  const roiRArr = new Float32Array(roiR);
  const roiAngArr = new Float32Array(roiAng);
  const roiBayArr = new Float32Array(roiBay);

  const colBuf = new Uint32Array(N * N);
  const occBuf = new Uint8Array(N * N);

  function setBuf(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const i = y * N + x;
    colBuf[i] = c;
    occBuf[i] = 1;
  }

  // Parametric radial wind-streak needle drawn only over its own pixels!
  function drawWindNeedle(ang, r0, r1, maxHalfW, rampIdxStart) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const steps = Math.ceil((r1 - r0) * 1.4);
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const r = r0 + (r1 - r0) * f;
      const hw = maxHalfW * (1 - f * 0.88) * Math.sin(clamp(f * 3.5, 0, Math.PI * 0.5));
      const px = cx + ca * r, py = cy + sa * r;
      const ihw = Math.ceil(hw);
      for (let w = -ihw; w <= ihw; w++) {
        const edge = 1 - Math.abs(w) / (hw + 0.5);
        const l = clamp(rampIdxStart * (1 - f * 0.35) + edge * 0.42, 0, 1);
        setBuf(px + nx * w, py + ny * w, sonicRamp[clamp(Math.round(l * 7), 0, 7)]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const prog = t / 48;
    const ph = prog * Math.PI * 2;

    colBuf.fill(0);
    occBuf.fill(0);
    out.fill(0);

    // Three distinct concentric scalloped shockwave rings expanding smoothly outward!
    const a0 = prog, a1 = (prog + 1 / 3) % 1, a2 = (prog + 2 / 3) % 1;
    const r0 = 12 + a0 * 44, r1 = 12 + a1 * 44, r2 = 12 + a2 * 44;
    const t0 = 6.8 - a0 * 2.5, t1 = 6.8 - a1 * 2.5, t2 = 6.8 - a2 * 2.5;
    const sp0 = ph * 2, sp1 = -ph * 2, sp2 = ph * 2;
    const f0 = a0 > 0.85 ? (1 - a0) / 0.15 : 1.0;
    const f1 = a1 > 0.85 ? (1 - a1) / 0.15 : 1.0;
    const f2 = a2 > 0.85 ? (1 - a2) / 0.15 : 1.0;
    const corePulse = 9.5 + Math.sin(ph * 3) * 1.8;

    // 1. Evaluate core + 3 layered sonic shock rings over compact circle ROI (~13k px!)
    for (let k = 0; k < roiLen; k++) {
      const r = roiRArr[k];
      const ang = roiAngArr[k];
      let maxE = 0;
      let useInner = false;
      let isCore = false;

      // Central blazing 4-point star sonic core
      if (r < 17) {
        const cAng = Math.cos(ang * 2 - ph * 0.5);
        const starR = corePulse + cAng * cAng * cAng * cAng * cAng * cAng * 5.8;
        if (r <= starR) {
          maxE = 0.62 + (1 - r / (starR + 0.01)) * 0.38;
          isCore = true;
        }
      }

      // Ring 0 (10 scallops)
      const w0 = Math.sin(ang * 10 + sp0) * (2.0 + a0 * 2.1);
      const d0 = r - (r0 + w0);
      if (d0 >= -t0 * 1.2 && d0 <= t0 * 0.65) {
        const c = d0 >= 0 ? 1 - d0 / (t0 * 0.65) : 1 + d0 / (t0 * 1.2);
        const e = c * (d0 > -1.0 ? 1.0 : 0.78) * (0.48 + 0.52 * f0);
        if (e > maxE) { maxE = e; useInner = false; isCore = false; }
      }

      // Ring 1 (8 scallops, cool violet-blue inner tint for depth contrast!)
      const w1 = Math.sin(ang * 8 + sp1) * (2.0 + a1 * 2.1);
      const d1 = r - (r1 + w1);
      if (d1 >= -t1 * 1.2 && d1 <= t1 * 0.65) {
        const c = d1 >= 0 ? 1 - d1 / (t1 * 0.65) : 1 + d1 / (t1 * 1.2);
        const e = c * (d1 > -1.0 ? 1.0 : 0.76) * (0.48 + 0.52 * f1);
        if (e > maxE) { maxE = e; useInner = true; isCore = false; }
      }

      // Ring 2 (12 scallops)
      const w2 = Math.sin(ang * 12 + sp2) * (1.8 + a2 * 2.0);
      const d2 = r - (r2 + w2);
      if (d2 >= -t2 * 1.2 && d2 <= t2 * 0.65) {
        const c = d2 >= 0 ? 1 - d2 / (t2 * 0.65) : 1 + d2 / (t2 * 1.2);
        const e = c * (d2 > -1.0 ? 1.0 : 0.76) * (0.48 + 0.52 * f2);
        if (e > maxE) { maxE = e; useInner = false; isCore = false; }
      }

      if (maxE > 0.22) {
        const idx = roiIdxArr[k];
        const b = (roiBayArr[k] - 0.5) * 0.42;
        occBuf[idx] = 1;
        if (isCore) {
          colBuf[idx] = coreRamp[clamp(Math.round((maxE - 0.42) * 6.8 + b), 0, 4)];
        } else if (useInner) {
          colBuf[idx] = innerRamp[clamp(Math.round((maxE - 0.16) * 6.2 + b), 0, 5)];
        } else {
          colBuf[idx] = sonicRamp[clamp(Math.round((maxE - 0.18) * 8.6 + b), 0, 7)];
        }
      }
    }

    // 2. Parametric crisp radial wind-streak needles shooting cleanly out to r~68 (zero wrap bugs!)
    const numStreaks = 10;
    for (let s = 0; s < numStreaks; s++) {
      const sAng = (s / numStreaks) * Math.PI * 2 + (s & 1 ? 0.12 : -0.10) + ph * 0.25;
      const sAge = (prog * 2 + s * 0.17) % 1;
      const sr0 = 28 + sAge * 19;
      const sr1 = Math.min(68, sr0 + 13 + (1 - sAge) * 9);
      drawWindNeedle(sAng, sr0, sr1, 2.2 + (1 - sAge) * 1.2, 0.56);
    }

    // 3. Selective deep navy/indigo outline framing the entire shockwave burst!
    for (let y = 10; y < N - 10; y++) {
      const row = y * N;
      for (let x = 10; x < N - 10; x++) {
        const i = row + x;
        if (occBuf[i]) {
          out[i] = colBuf[i];
        } else if (occBuf[i - 1] || occBuf[i + 1] || occBuf[i - N] || occBuf[i + N]) {
          out[i] = (x + y) & 1 ? OUT_NAVY : OUT_VIOLET;
        }
      }
    }

    // 4. Crisp outer wind-chip sparkles shooting off crests
    for (let d = 0; d < 8; d++) {
      const dAge = (prog * 2 + d * 0.125) % 1;
      const dAng = d * 0.7854 + 0.35 + ph * 0.25;
      const dr = 42 + dAge * 25;
      const dx = Math.round(cx + Math.cos(dAng) * dr);
      const dy = Math.round(cy + Math.sin(dAng) * dr);
      if (dx >= 9 && dx <= N - 10 && dy >= 9 && dy <= N - 10 && dAge < 0.85) {
        out[dy * N + dx] = sonicRamp[7];
        out[dy * N + dx + 1] = sonicRamp[5];
        out[(dy - 1) * N + dx] = OUT_NAVY;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sonic_boom_ring_burst_hi;
},
function(){
const nine_tile_magic_square_hi = (() => {
  // 木枠の九マス色合わせパズル　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.45) {
    const v = l * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT_WOOD = hex("#261510");
  const woodRamp = R("#381d12", "#57301b", "#784426", "#9c5c34", "#bf7a48", "#db9960", "#f0ba84");
  const slotDark = R("#1a100e", "#2b1b16", "#3d271f");
  const brassPin = R("#5e3914", "#9e6722", "#d99b34", "#ffdb6b", "#fff6bd");

  // Glossy beveled lacquered enamel tile palettes: red (0), blue (1), yellow (2)
  const tilePals = [
    R("#5e1022", "#8f1b32", "#c42e44", "#e34e5b", "#f77e84", "#ffbcc0", "#fff0f2"), // Ruby red
    R("#10295c", "#1c4594", "#2c67c9", "#4b8ef0", "#7fbdf7", "#bce0ff", "#eff8ff"), // Sapphire blue
    R("#73450b", "#a86c14", "#d9961f", "#f5be33", "#ffde5c", "#fff09e", "#fffce0")  // Golden amber
  ];

  // Bake richly varnished mitered walnut wood tray frame! (18..146, 18..146 -> 128px square ~78%!)
  const bakedCol = new Uint32Array(N * N);
  const bakedOcc = new Uint8Array(N * N);

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    const i = y * N + x;
    bakedCol[i] = c; bakedOcc[i] = 1;
  }

  const x0 = 18, y0 = 18, x1 = 146, y1 = 146, rCorner = 9;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dxC = Math.max(x0 + rCorner - x, 0, x - (x1 - rCorner));
      const dyC = Math.max(y0 + rCorner - y, 0, y - (y1 - rCorner));
      if (Math.hypot(dxC, dyC) > rCorner) continue;

      // Inner recessed square tray bed (30..134)
      const inRecess = x >= 31 && x <= 133 && y >= 31 && y <= 133;
      if (inRecess) {
        const edgeShadow = Math.min(x - 31, y - 31) < 3 ? 0.15 : 0.45;
        setPx(x, y, pick(slotDark, edgeShadow, x, y, 0.35));
        continue;
      }

      // Mitered diagonal wood frame seams!
      const lx = x - 82, ly = y - 82;
      const isHorizBar = Math.abs(ly) > Math.abs(lx);
      const isMiter = Math.abs(Math.abs(lx) - Math.abs(ly)) < 1.0 && (Math.abs(lx) > 50);

      // Authentic flowing varnished walnut wood grain along bar length!
      const grainCoord = isHorizBar
        ? Math.sin(y * 0.55 + Math.sin(x * 0.08) * 2.2) * 0.10
        : Math.sin(x * 0.55 + Math.sin(y * 0.08) * 2.2) * 0.10;
      const fine = (hash2(x >> 1, y >> 1) - 0.5) * 0.05;

      // Beveled wood molding directional lighting!
      const dOuter = Math.min(x - x0, x1 - x, y - y0, y1 - y);
      const dInner = Math.min(Math.abs(x - 31), Math.abs(133 - x), Math.abs(y - 31), Math.abs(133 - y));
      let l = 0.56 - (lx + ly) / 220 + grainCoord + fine;
      if (dOuter < 3) l += (x < 34 || y < 34) ? 0.16 : -0.22;
      if (dInner < 3 && (x <= 32 || x >= 132 || y <= 32 || y >= 132)) l += (x > 130 || y > 130) ? 0.12 : -0.22;
      if (isMiter) l -= 0.24;

      setPx(x, y, pick(woodRamp, clamp(l, 0, 1), x, y, 0.45));
    }
  }
  // Tiny gleaming brass corner pins hammered into mitered frame corners
  for (const [px, py] of [[24, 24], [140, 24], [24, 140], [140, 140]]) {
    for (let dy = -2.6; dy <= 2.6; dy++) {
      for (let dx = -2.6; dx <= 2.6; dx++) {
        if (dx * dx + dy * dy <= 7.0) {
          setPx(px + dx, py + dy, pick(brassPin, clamp(0.68 - dx * 0.15 - dy * 0.15, 0, 1), px + dx, py + dy, 0.3));
        }
      }
    }
  }

  // Selective warm mahogany outline framing the square tray
  const baked = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (bakedOcc[i]) {
        baked[i] = bakedCol[i];
      } else if (bakedOcc[i - 1] || bakedOcc[i + 1] || bakedOcc[i - N] || bakedOcc[i + N]) {
        baked[i] = OUT_WOOD;
      }
    }
  }
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (!baked[i] && y > 138 && bakedOcc[i - N]) baked[i] = OUT_WOOD;
    }
  }

  // 3 harmonious symmetric magic-square color layouts!
  // 0 = Ruby Red, 1 = Sapphire Blue, 2 = Golden Amber
  const patterns = [
    [ // Pattern A: Cross (+) of Red & Gold center, Blue corners
      1, 0, 1,
      0, 2, 0,
      1, 0, 1
    ],
    [ // Pattern B: Diagonal X of Gold, Red center, Blue edges
      2, 1, 2,
      1, 0, 1,
      2, 1, 2
    ],
    [ // Pattern C: Diamond of Blue, Gold edges, Red corners -> balanced magic square
      0, 2, 0,
      2, 1, 2,
      0, 2, 0
    ]
  ];

  function drawTile(cx, cy, halfW, halfH, palIdx, glintBoost = 0) {
    if (halfW < 1.5) return;
    const ramp = tilePals[palIdx];
    const hw = Math.round(halfW), hh = Math.round(halfH);
    const r = 3.2;

    // Tiny beveled tile outline + lacquered face
    for (let dy = -hh - 1; dy <= hh + 1; dy++) {
      for (let dx = -hw - 1; dx <= hw + 1; dx++) {
        const ax = Math.max(Math.abs(dx) - (hw - r), 0);
        const ay = Math.max(Math.abs(dy) - (hh - r), 0);
        const d = Math.hypot(ax, ay);
        const gx = Math.round(cx + dx), gy = Math.round(cy + dy);
        if (d > r + 0.9) continue;
        if (d > r) {
          out[gy * N + gx] = ramp[0];
          continue;
        }
        const u = dx / (hw || 1), v = dy / (hh || 1);
        const onBevelEdge = Math.abs(u) > 0.72 || Math.abs(v) > 0.72;
        let l = 0.56 - u * 0.16 - v * 0.22 + glintBoost;
        if (onBevelEdge) {
          // Sculpted bright top/left bevel & deep bottom/right edge!
          if (u < -0.68 || v < -0.68) l += 0.24;
          else l -= 0.26;
        } else {
          // Delicate carved diamond jewel relief in center of each lacquered tile!
          const diam = Math.abs(u) * 1.45 + Math.abs(v) * 1.45;
          if (diam < 0.42) l += 0.22;
          else if (diam < 0.56) l -= 0.14;
        }
        // Crisp glossy diagonal highlight streak across upper-left corner
        if (Math.abs((dx + dy) + hh * 0.6) < 2.1 && dx < 2 && dy < 2 && !onBevelEdge) {
          l += 0.34;
        }
        out[gy * N + gx] = pick(ramp, clamp(l, 0, 1), gx, gy, 0.38);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    out.set(baked);

    // 48 frames split into 3 smooth symmetric puzzle transitions (16 frames each!)
    const seg = Math.floor(t / 16);        // 0, 1, 2
    const local = t % 16;                  // 0..15
    const nextSeg = (seg + 1) % 3;
    const patA = patterns[seg];
    const patB = patterns[nextSeg];

    // Smooth flip transition during local frames 8..15!
    const flipping = local >= 8;
    const flipP = flipping ? (local - 8) / 8 : 0; // 0..1

    const tileCenters = [49, 82, 115]; // 3x3 spaced neatly inside 31..133 tray bed!
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const idx = r * 3 + c;
        const cx = tileCenters[c], cy = tileCenters[r];
        const isCenter = idx === 4;

        // Center tile spins dramatically on Y axis first; outer symmetric tiles ripple-flip in harmony!
        const delay = isCenter ? 0 : (Math.abs(r - 1) + Math.abs(c - 1)) * 0.16;
        const fLocal = flipping ? clamp((flipP - delay) / (1 - delay), 0, 1) : 0;
        const angle = fLocal * Math.PI;
        const scaleX = Math.max(0.14, Math.abs(Math.cos(angle)));
        const palNow = fLocal < 0.5 ? patA[idx] : patB[idx];
        // Crisp glossy sheen burst right as tile locks back into symmetric alignment!
        const glint = fLocal > 0.45 && fLocal < 0.60 ? 0.30 : (local === 0 || local === 1 ? 0.16 : 0);

        // Center tile does an extra lively spin feel with tiny vertical pop!
        const popY = isCenter && flipping ? -Math.sin(fLocal * Math.PI) * 3.0 : 0;
        drawTile(cx, cy + popY, 14.5 * scaleX, 14.5, palNow, glint);
      }
    }

    // Crisp gold alignment sparkle popping at frame 0..5 of each completed pattern!
    if (local >= 0 && local <= 4) {
      const sp = Math.round(Math.sin((local / 4) * Math.PI) * 5.0);
      if (sp >= 1) {
        for (const [sx, sy] of [[82, 82], [49, 49], [115, 115]]) {
          for (let i = -sp; i <= sp; i++) {
            out[sy * N + sx + i] = hex("#fffce0");
            out[(sy + i) * N + sx] = hex("#fffce0");
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nine_tile_magic_square_hi;
},
function(){
const tuning_fork_neuro_hi = (() => {
  // 聴力検査用の医療音叉　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.45) {
    const v = l * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const OUT_STEEL = hex("#1d263d");
  const OUT_WAVE = hex("#163d63");
  const steel = R("#2f3b57", "#48587a", "#697da1", "#8ea3c4", "#b5c7e0", "#d8e4f5", "#f2f7ff", "#ffffff");
  const knurl = R("#2a344c", "#425070", "#617396", "#889bbd", "#b8cae3");
  const brass = R("#613b14", "#9c6320", "#d69834", "#f7cc58", "#fff09c");
  const waveRamp = R("#2268a8", "#3ea0e0", "#7ad1fa", "#c2f0ff", "#f5fdff");

  // Bake static handle stem, flared base knob & lower U-shoulder!
  const cx = 82;
  const stemCol = new Uint32Array(N * N);
  const stemOcc = new Uint8Array(N * N);

  function spx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    stemCol[y * N + x] = c; stemOcc[y * N + x] = 1;
  }

  // 1. Turned medical base foot knob & slender cylindrical stainless stem (y=98..148)
  for (let y = 96; y <= 148; y++) {
    let hw;
    if (y < 103) hw = 10.5 - (y - 96) * 0.65;
    else if (y < 136) hw = 5.8;
    else if (y < 141) hw = 5.8 + (y - 136) * 1.1;
    else {
      const v = (y - 142) / 6.2;
      hw = 11.4 * Math.sqrt(Math.max(0.05, 1 - v * v));
    }
    const maxDx = Math.ceil(hw);
    for (let dx = -maxDx; dx <= maxDx; dx++) {
      const u = dx / (hw || 1);
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      let l = clamp(0.18 + 0.68 * Math.cos((u + 0.36) * 1.48), 0, 1);
      // Fine knurled grip bands along middle shaft
      if (y > 116 && y < 133 && ((y + dx) & 1) === 0) l -= 0.06;
      // Subtle specular reflection stripe down brushed stainless stem
      if (Math.abs(u + 0.34) < 0.14) l = clamp(l + 0.25, 0, 1);
      spx(cx + dx, y, pick(steel, l, cx + dx, y, 0.38));
    }
  }

  // 2. Sculpted U-bend fork shoulder (smooth semi-circular cradle connecting both prongs at y=74..102)
  const uRad = 22.0, uTube = 5.8, uCy = 76;
  for (let y = 74; y <= 104; y++) {
    for (let x = 50; x <= 114; x++) {
      const dx = x - cx, dy = y - uCy;
      if (dy < 0) continue;
      const d = Math.hypot(dx, dy);
      const distTube = Math.abs(d - uRad);
      if (distTube <= uTube) {
        const u = (d - uRad) / uTube; // -1 inner -> +1 outer
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        let l = clamp(0.18 + 0.64 * z - (dx / 30) * 0.25 - (dy / 30) * 0.20, 0, 1);
        if (Math.abs(u + 0.28) < 0.16) l = clamp(l + 0.26, 0, 1);
        spx(x, y, pick(steel, l, x, y, 0.38));
      }
    }
  }

  // Bake static handle/U-bend outline once!
  const bakedStem = new Uint32Array(N * N);
  const bakedStemOcc = new Uint8Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (stemOcc[i]) {
        bakedStem[i] = stemCol[i];
        bakedStemOcc[i] = 1;
      } else if (stemOcc[i - 1] || stemOcc[i + 1] || stemOcc[i - N] || stemOcc[i + N]) {
        bakedStem[i] = OUT_STEEL;
        bakedStemOcc[i] = 1;
      }
    }
  }

  function pxOut(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    out[y * N + x] = c;
  }

  // Dynamic vibrating prong + knurled damping weight renderer!
  const tmpCol = new Uint32Array(N * N);
  const tmpOcc = new Uint8Array(N * N);

  function drawProngs(vibAmp) {
    tmpOcc.fill(0); tmpCol.fill(0);
    // Two slender upper prongs flexing symmetrically in counter-phase! (y=18..76)
    for (const side of [-1, 1]) {
      for (let y = 18; y <= 76; y++) {
        // Flex tapers quadratically from 0 at U-bend (y=76) to full amplitude at tips (y=18)!
        const flexFrac = Math.pow((76 - y) / 58, 1.85);
        const pxCenter = cx + side * (22.0 + vibAmp * flexFrac);
        const hw = y < 22 ? 5.6 * Math.sqrt(Math.max(0.1, 1 - ((22 - y) / 4.5) ** 2)) : 5.6;
        const maxDx = Math.ceil(hw);
        for (let dx = -maxDx; dx <= maxDx; dx++) {
          const x = Math.round(pxCenter + dx);
          const u = dx / (hw || 1);
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          let l = clamp(0.22 + 0.68 * Math.cos((u + 0.34) * 1.48), 0, 1);
          if (Math.abs(u + 0.30) < 0.16) l = clamp(l + 0.28, 0, 1);
          // Brushed stainless steel top cap gleam
          if (y < 23) l = clamp(l + 0.20, 0, 1);
          tmpCol[y * N + x] = pick(steel, l, x, y, 0.35);
          tmpOcc[y * N + x] = 1;
        }
      }

      // Iconic Rydel-Seiffer knurled damping weight block clamped near each upper prong! (y=26..44)
      const wFrac = Math.pow((76 - 35) / 58, 1.85);
      const wxCenter = cx + side * (22.0 + vibAmp * wFrac);
      for (let y = 26; y <= 44; y++) {
        const isBevel = y <= 28 || y >= 42;
        const hw = isBevel ? 9.5 : 10.6;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const x = Math.round(wxCenter + dx);
          const u = dx / hw;
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          // Cross-hatched machined knurling texture on medical damper weights!
          const knurlPat = ((dx + y) & 1) === 0 ? 0.08 : -0.07;
          let l = clamp(0.22 + 0.64 * z - 0.22 * u + (isBevel ? 0.14 : knurlPat), 0, 1);
          tmpCol[y * N + x] = pick(knurl, l, x, y, 0.35);
          tmpOcc[y * N + x] = 1;
        }
      }
      // Small gleaming brass thumbscrew projecting outward from weight block!
      const sx = Math.round(wxCenter + side * 12);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -2.5; dx <= 2.5; dx++) {
          if (Math.abs(dx) <= 2.5 && Math.abs(dy) <= 3.0) {
            const x = Math.round(sx + dx), y = 35 + dy;
            const l = clamp(0.62 - dy * 0.12 - dx * 0.08 * side, 0, 1);
            tmpCol[y * N + x] = pick(brass, l, x, y, 0.3);
            tmpOcc[y * N + x] = 1;
          }
        }
      }
    }

    // Stamp vibrating prongs & weights with crisp cool steel-navy outline
    for (let y = 14; y <= 78; y++) {
      for (let x = 34; x <= 130; x++) {
        const i = y * N + x;
        if (tmpOcc[i]) {
          out[i] = tmpCol[i];
        } else if (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - N] || tmpOcc[i + N]) {
          out[i] = OUT_STEEL;
        }
      }
    }
  }

  // Crisp sky-cyan harmonic soundwave arcs radiating horizontally out from both vibrating tips!
  function drawHarmonicArc(side, age) {
    const r = 7 + age * 25;
    const thick = age < 0.72 ? 2.6 - age * 0.8 : Math.max(0.8, (1 - age) * 3.8);
    const ox = cx + side * 33;
    const oy = 35;
    const aMid = side > 0 ? 0 : Math.PI;
    const span = 0.62 + age * 0.24;
    const steps = Math.ceil(span * 2 * r * 2.2);
    const cMain = waveRamp[age < 0.3 ? 4 : age < 0.6 ? 3 : age < 0.85 ? 2 : 1];
    const cHi = waveRamp[Math.min(4, age < 0.5 ? 4 : 3)];

    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const taper = Math.sin(f * Math.PI);
      if (taper < 0.15) continue;
      const ang = aMid - span + f * span * 2;
      const px = ox + Math.cos(ang) * r;
      const py = oy + Math.sin(ang) * r * 1.15;
      const wHere = thick * taper;
      const ir = Math.ceil(wHere + 1.0);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= wHere + 0.85 && d > wHere) {
            if (!out[Math.round(py + dy) * N + Math.round(px + dx)]) {
              pxOut(px + dx, py + dy, OUT_WAVE);
            }
          }
        }
      }
      for (let dy = -Math.ceil(wHere); dy <= Math.ceil(wHere); dy++) {
        for (let dx = -Math.ceil(wHere); dx <= Math.ceil(wHere); dx++) {
          if (Math.hypot(dx, dy) <= wHere) {
            pxOut(px + dx, py + dy, Math.hypot(dx, dy) < wHere * 0.45 ? cHi : cMain);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    out.set(bakedStem);

    // High-frequency crisp symmetric counter-phase prong vibration!
    const vibAmp = Math.sin(ph * 8) * 3.0;
    drawProngs(vibAmp);

    // Expanding clear sky-cyan harmonic sound waves on both left and right sides!
    for (let k = 0; k < 3; k++) {
      const age = ((t / 48) * 2 + k / 3) % 1;
      if (age < 0.90) {
        drawHarmonicArc(-1, age / 0.90);
        drawHarmonicArc(1, age / 0.90);
      }
    }

    // Subtle crisp metallic glint traveling smoothly along left steel prong
    const glintY = 24 + ((t / 48) * 52);
    const gx = Math.round(cx - 22 - vibAmp * Math.pow((76 - glintY) / 58, 1.85) - 2);
    if (glintY > 45 || glintY < 26) {
      pxOut(gx, glintY, steel[7]);
      pxOut(gx, glintY + 1, steel[6]);
      pxOut(gx + 1, glintY, steel[6]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tuning_fork_neuro_hi;
},
function(){
const antique_hat_stand_mirror_hi = (() => {
  // 鏡付きのアンティーク帽子掛け　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseMat = new Uint8Array(N * N); // 0=empty,1=wood,2=brass,3=mirror
  const frameBuf = new Uint32Array(N * N);
  const tmpBuf = new Uint32Array(N * N);
  const tmpMat = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }
  const walnut = R("#28131d", "#3c1c1e", "#562820", "#733926", "#914e2e", "#b0693c", "#cc8852", "#e0a972", "#f0cb98");
  const brass = R("#382019", "#59331a", "#7f4f1d", "#aa7126", "#d09835", "#eabf4c", "#f7dc72", "#fff0a6", "#fffbe0");
  const mirror = R("#314461", "#476285", "#5f83a8", "#7ea7c9", "#a3c9e3", "#c8e3f2", "#e4f3fc", "#f5fbff", "#ffffff");
  const woodOutD = hex("#200f18"), woodOutL = hex("#4e291f");
  const brassOutD = hex("#2e1812"), brassOutL = hex("#6c481c");
  const mirrorBevelD = hex("#26334a"), mirrorBevelL = hex("#d8eef9");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, d = 0.42) {
    const i = clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setTmp(x, y, c, m) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > N - 6 || iy > N - 6) return;
    const i = iy * N + ix;
    tmpBuf[i] = c;
    tmpMat[i] = m;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function commitPart(matId, outD, outL, thickBottom = true) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), y0 = Math.max(4, by0 - 1);
    const x1 = Math.min(N - 5, bx1 + 1), y1 = Math.min(N - 5, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmpBuf[i]) {
          baseBuf[i] = tmpBuf[i];
          baseMat[i] = tmpMat[i] || matId;
          continue;
        }
        const nL = tmpBuf[i - 1], nR = tmpBuf[i + 1], nU = tmpBuf[i - N], nD = tmpBuf[i + N];
        if (nL || nR || nU || nD || (thickBottom && tmpBuf[i - N * 2] && y > 110)) {
          if (!baseBuf[i]) {
            const topEdge = nD && !nU && !nL && !nR;
            baseBuf[i] = topEdge ? outL : outD;
            baseMat[i] = 0;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      tmpBuf.fill(0, y * N + bx0, y * N + bx1 + 1);
      tmpMat.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  function woodGrain(x, y) {
    const warp = snoise(x * 0.08, y * 0.04) * 1.8;
    const fine = Math.sin((x * 0.62 + warp) * 1.7) * 0.5 + 0.5;
    const pore = snoise(x * 0.32, y * 0.09);
    return fine * 0.65 + pore * 0.35;
  }

  function drawTubeSeg(x0, y0, x1, y1, r0, r1, ramp, matId, isBrass) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2.2));
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + dx * t, cy = y0 + dy * t;
      const r = r0 + (r1 - r0) * t;
      const rr = Math.ceil(r + 1);
      for (let oy = -rr; oy <= rr; oy++) {
        for (let ox = -rr; ox <= rr; ox++) {
          const d = Math.hypot(ox, oy);
          if (d > r + 0.35) continue;
          const px = Math.round(cx + ox), py = Math.round(cy + oy);
          const side = (ox * nx + oy * ny) / (r + 0.01);
          const z = Math.sqrt(Math.max(0, 1 - Math.min(1, d / (r + 0.35)) ** 2));
          let lit = 0.44 + 0.38 * z - 0.30 * side;
          if (ny > 0) lit -= 0.05;
          if (isBrass) {
            lit = 0.14 + 0.72 * Math.pow(clamp(0.68 - side * 0.52 + z * 0.34, 0, 1), 1.35);
            if (Math.abs(side + 0.36) < 0.22) lit += 0.20;
            setTmp(px, py, pick(ramp, lit, px, py, 0.36), matId);
          } else {
            const g = woodGrain(px, py);
            lit = clamp(lit + (g - 0.5) * 0.18 - 0.08 * t * (cy > 110 ? 0.8 : 0.2), 0.04, 0.96);
            setTmp(px, py, pick(ramp, lit, px, py, 0.42), matId);
          }
        }
      }
    }
  }

  function drawKnob(cx, cy, rx, ry, ramp, matId) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        const z = Math.sqrt(Math.max(0, 1 - rr));
        let l = 0.14 + 0.78 * clamp(-0.48 * u - 0.55 * v + 0.68 * z, 0, 1);
        if (rr > 0.72 && u > 0.2 && v > 0.1) l += 0.14;
        if (u < -0.18 && u > -0.58 && v < -0.12 && v > -0.55) l += 0.22;
        setTmp(x, y, pick(ramp, clamp(l, 0, 1), x, y, 0.32), matId);
      }
    }
  }

  // Subtle ambient ground shadow under splayed feet (very soft dithered low-contrast ellipse? No, keep bg clean!)
  // 1. Rear tripod leg slightly darker for 3D depth
  drawTubeSeg(82, 108, 82, 128, 6.2, 5.2, walnut, 1, false);
  drawKnob(82, 130, 5.5, 4.2, walnut, 1);
  commitPart(1, woodOutD, woodOutL, false);

  // 2. Left & right lower cabriole splayed legs
  const drawCabriole = (dir) => {
    const pts = [
      [82 + dir * 4, 107, 6.6],
      [82 + dir * 13, 114, 5.8],
      [82 + dir * 24, 124, 5.0],
      [82 + dir * 32, 134, 4.3],
      [82 + dir * 37, 140, 4.1]
    ];
    for (let i = 0; i < pts.length - 1; i++) {
      drawTubeSeg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], pts[i + 1][2], walnut, 1, false);
    }
    commitPart(1, woodOutD, woodOutL, true);
    // Brass claw/ball foot cap
    drawKnob(82 + dir * 38, 141, 4.8, 3.8, brass, 2);
    commitPart(2, brassOutD, brassOutL, true);
  };
  drawCabriole(-1);
  drawCabriole(1);

  // 3. Turned central walnut column (y=80..124) with brass collar rings
  for (let y = 76; y <= 125; y++) {
    const t = (y - 76) / 49;
    let hw = 6.2 + Math.sin(t * Math.PI * 2.2) * 1.4;
    if (y > 96 && y < 114) hw = 7.4 + Math.sin((y - 96) / 18 * Math.PI) * 3.8; // turned urn bulge
    if (y > 114) hw = 6.2 + (y - 114) * 0.14;
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const g = woodGrain(x, y);
      let l = 0.24 + 0.56 * z - 0.26 * u + (g - 0.5) * 0.16;
      // Flute vertical grooves on urn
      if (y > 98 && y < 112) {
        const flute = Math.sin(u * Math.PI * 3.5);
        l += flute * 0.08;
      }
      if (y === 96 || y === 114) l -= 0.16;
      setTmp(x, y, pick(walnut, clamp(l, 0.03, 0.94), x, y, 0.36), 1);
    }
  }
  commitPart(1, woodOutD, woodOutL, true);

  // Brass collar rings around column
  for (const cy of [85, 95, 114]) {
    const rw = cy === 85 ? 8.2 : cy === 95 ? 8.6 : 8.4;
    drawTubeSeg(82 - rw, cy, 82 + rw, cy, 2.5, 2.5, brass, 2, true);
    commitPart(2, brassOutD, brassOutL, false);
  }

  // Lower brass finial drop
  drawKnob(82, 126, 4.8, 3.8, brass, 2);
  commitPart(2, brassOutD, brassOutL, false);

  // 4. Four scrolled antique brass hat hooks (upper & lower symmetrical tiers)
  const hookCoords = [
    // Upper wide pair curving gracefully outward and upward
    { pts: [[82, 68], [62, 72], [47, 67], [40, 56], [39, 46]], r: 3.1, tip: [39, 45] },
    { pts: [[82, 68], [102, 72], [117, 67], [124, 56], [125, 46]], r: 3.1, tip: [125, 45] },
    // Lower sweeping pair curving outward and upward
    { pts: [[82, 87], [60, 91], [45, 86], [38, 76], [38, 69]], r: 2.9, tip: [38, 68] },
    { pts: [[82, 87], [104, 91], [119, 86], [126, 76], [126, 69]], r: 2.9, tip: [126, 68] }
  ];
  for (const hk of hookCoords) {
    for (let i = 0; i < hk.pts.length - 1; i++) {
      const a = hk.pts[i], b = hk.pts[i + 1];
      drawTubeSeg(a[0], a[1], b[0], b[1], hk.r - i * 0.15, hk.r - (i + 1) * 0.15, brass, 2, true);
    }
    drawKnob(hk.tip[0], hk.tip[1], 3.8, 3.5, brass, 2);
    // Decorative small walnut/brass collar near center
    commitPart(2, brassOutD, brassOutL, false);
  }
  // Central brass mounting rosette ring over hook junction
  drawKnob(82, 86, 6.2, 4.4, brass, 2);
  commitPart(2, brassOutD, brassOutL, false);

  // Small scroll braces connecting hooks nicely underneath mirror
  for (const dir of [-1, 1]) {
    drawTubeSeg(82 + dir * 6, 86, 82 + dir * 18, 95, 2.2, 1.8, brass, 2, true);
    drawKnob(82 + dir * 19, 95, 2.6, 2.6, brass, 2);
    commitPart(2, brassOutD, brassOutL, false);
  }

  // 5. Carved dark-walnut oval mirror frame + gilded inner bead + beveled silver mirror
  const mcx = 82, mcy = 55;
  const rxOut = 27.5, ryOut = 35.5;
  const rxGold = 21.8, ryGold = 29.6;
  const rxGlass = 19.6, ryGlass = 27.2;

  // Frame outer wood body with carved ogee molding
  for (let y = Math.floor(mcy - ryOut - 2); y <= Math.ceil(mcy + ryOut + 2); y++) {
    for (let x = Math.floor(mcx - rxOut - 2); x <= Math.ceil(mcx + rxOut + 2); x++) {
      const u = (x - mcx) / rxOut, v = (y - mcy) / ryOut;
      const d = Math.hypot(u, v);
      if (d > 1.0) continue;
      // Molded crest slight crown at top
      const dg = Math.hypot((x - mcx) / rxGold, (y - mcy) / ryGold);
      if (dg < 0.96) continue;
      const ring = (d - 0.78) / 0.22; // 0 inner..1 outer
      const profile = Math.sin(clamp(ring, 0, 1) * Math.PI);
      const ang = Math.atan2(v, u);
      const carv = Math.sin(ang * 24) * 0.04;
      const g = woodGrain(x, y);
      let l = 0.22 + profile * 0.44 - 0.22 * u - 0.24 * v + (g - 0.5) * 0.16 + carv;
      // Deeper carved bead groove midway
      if (ring > 0.24 && ring < 0.38) l -= 0.18;
      if (ring > 0.58 && ring < 0.72) l += 0.14;
      setTmp(x, y, pick(walnut, clamp(l, 0.03, 0.95), x, y, 0.38), 1);
    }
  }
  // Crest carved shell crown at top of mirror frame
  for (let y = 16; y <= 25; y++) {
    for (let x = 70; x <= 94; x++) {
      const u = (x - 82) / 11.5, v = (y - 24) / 7.5;
      if (v > 0.2 || u * u + v * v > 1.0) continue;
      const lobe = Math.cos(Math.atan2(v, u) * 5) * 0.10;
      const l = 0.34 + 0.40 * (1 - Math.hypot(u, v)) - 0.18 * u + lobe;
      setTmp(x, y, pick(walnut, clamp(l, 0.08, 0.92), x, y, 0.35), 1);
    }
  }
  commitPart(1, woodOutD, woodOutL, false);

  // Inner antique brass oval bezel ring
  for (let y = Math.floor(mcy - ryGold - 1); y <= Math.ceil(mcy + ryGold + 1); y++) {
    for (let x = Math.floor(mcx - rxGold - 1); x <= Math.ceil(mcx + rxGold + 1); x++) {
      const dg = Math.hypot((x - mcx) / rxGold, (y - mcy) / ryGold);
      const di = Math.hypot((x - mcx) / rxGlass, (y - mcy) / ryGlass);
      if (dg > 1.0 || di < 1.0) continue;
      const u = (x - mcx) / rxGold, v = (y - mcy) / ryGold;
      let l = 0.35 - 0.35 * u - 0.32 * v + 0.30 * Math.sin(((dg - 0.88) / 0.12) * Math.PI);
      setTmp(x, y, pick(brass, clamp(l, 0.08, 0.98), x, y, 0.32), 2);
    }
  }
  commitPart(2, brassOutD, brassOutL, false);

  // 6. Beveled glass mirror surface (bake static base gradient & record mirror pixels)
  const mirrorCoords = [];
  for (let y = Math.floor(mcy - ryGlass); y <= Math.ceil(mcy + ryGlass); y++) {
    for (let x = Math.floor(mcx - rxGlass); x <= Math.ceil(mcx + rxGlass); x++) {
      const u = (x - mcx) / rxGlass, v = (y - mcy) / ryGlass;
      const d = Math.hypot(u, v);
      if (d > 1.0) continue;
      const i = y * N + x;
      // Interior sky-to-pale-cream vertical gradient with subtle beveled glass edge
      let l = 0.38 - 0.24 * v - 0.16 * u + snoise(x * 0.08, y * 0.08) * 0.06;
      if (d > 0.88) {
        l = u + v < -0.15 ? 0.82 : 0.12; // crisp optical bevel rim
      }
      if (d > 0.95) {
        baseBuf[i] = u + v < 0 ? mirrorBevelL : mirrorBevelD;
      } else {
        baseBuf[i] = pick(mirror, clamp(l, 0.06, 0.95), x, y, 0.42);
      }
      baseMat[i] = 3;
      mirrorCoords.push(x, y, d);
    }
  }

  // 7. Top turned brass finial orb & spire on mirror crown (y=10..21)
  drawKnob(82, 16, 4.4, 4.4, brass, 2);
  drawTubeSeg(82, 10, 82, 14, 1.3, 2.2, brass, 2, true);
  drawTubeSeg(82, 19, 82, 22, 3.0, 4.6, brass, 2, true);
  commitPart(2, brassOutD, brassOutL, false);

  // Subtle top-left highlight dots on bottom walnut scroll base
  const sparkleSpots = [
    [39, 44, 0.0],
    [125, 44, 0.28],
    [38, 67, 0.56],
    [126, 67, 0.80],
    [82, 13, 0.42],
    [45, 140, 0.14],
    [119, 140, 0.68]
  ];

  function drawStar(cx, cy, r, coreCol, edgeCol) {
    if (r < 1) return;
    const ri = Math.round(r);
    for (let i = -ri; i <= ri; i++) {
      if (cx + i >= 4 && cx + i < N - 4) {
        frameBuf[cy * N + (cx + i)] = Math.abs(i) === ri ? edgeCol : coreCol;
      }
      if (cy + i >= 4 && cy + i < N - 4) {
        frameBuf[(cy + i) * N + cx] = Math.abs(i) === ri ? edgeCol : coreCol;
      }
    }
    if (ri >= 3) {
      const d = 1;
      for (let oy = -d; oy <= d; oy++) {
        for (let ox = -d; ox <= d; ox++) {
          frameBuf[(cy + oy) * N + (cx + ox)] = coreCol;
        }
      }
      frameBuf[(cy - 1) * N + (cx - 1)] = edgeCol;
      frameBuf[(cy - 1) * N + (cx + 1)] = edgeCol;
      frameBuf[(cy + 1) * N + (cx - 1)] = edgeCol;
      frameBuf[(cy + 1) * N + (cx + 1)] = edgeCol;
      frameBuf[cy * N + cx] = hex("#ffffff");
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    frameBuf.set(baseBuf);

    // Animated diagonal sheen gliding cleanly across oval mirror
    const sweep = -1.6 + ((phase * 1.15 + 0.18) % 1.0) * 3.2;
    const bandCenter = sweep * 46;
    const secondary = bandCenter - 16;
    for (let k = 0; k < mirrorCoords.length; k += 3) {
      const x = mirrorCoords[k], y = mirrorCoords[k + 1], d = mirrorCoords[k + 2];
      if (d > 0.90) continue;
      const proj = (x - mcx) * 0.72 + (y - mcy) * 0.69;
      const d1 = Math.abs(proj - bandCenter);
      const d2 = Math.abs(proj - secondary);
      const idx = y * N + x;
      if (d1 < 6.5) {
        const str = 1 - d1 / 6.5;
        if (str > 0.45 || bayer(x, y) < str * 1.4) {
          frameBuf[idx] = str > 0.72 ? mirror[8] : str > 0.42 ? mirror[7] : mirror[6];
        }
      } else if (d2 < 3.0) {
        const str = 1 - d2 / 3.0;
        if (str > 0.5 || bayer(x, y) < str) {
          frameBuf[idx] = str > 0.65 ? mirror[7] : mirror[5];
        }
      } else if (Math.abs((x - mcx) * 0.6 - (y - mcy) * 0.5 + 11) < 2.2) {
        // Constant soft sky reflection arc
        if (bayer(x, y) < 0.75) frameBuf[idx] = mirror[6];
      }
    }

    // Subtle brass hook highlight pulse
    const glow = 0.5 + 0.5 * Math.sin(phase * Math.PI * 2);
    for (const [sx, sy, off] of sparkleSpots) {
      const p = (phase + off) % 1.0;
      if (p < 0.24) {
        const tri = 1 - Math.abs(p - 0.12) / 0.12;
        const r = Math.round(tri * (sx === 82 ? 5.2 : 4.2));
        if (r >= 2) drawStar(sx, sy, r, brass[8], brass[4]);
      } else if (glow > 0.7 && Math.abs(sx - 82) > 30) {
        frameBuf[sy * N + sx] = brass[8];
      }
    }

    screen.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return antique_hat_stand_mirror_hi;
},
function(){
const roasted_corn_tea_cup_hi = (() => {
  // 香ばしいとうもろこし茶の湯呑み　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const frameBuf = new Uint32Array(N * N);
  const tmpBuf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }

  const clay = R("#2f1a1f", "#472924", "#633b2d", "#805039", "#9e6848", "#ba835a", "#d29f70", "#e5bd8c", "#f2d6ad", "#fcf0d4");
  const tea = R("#5e2b0d", "#884310", "#b26313", "#d9861a", "#f2aa28", "#ffc73e", "#ffdf6a", "#fff0a0", "#fffbe0");
  const saucer = R("#1e121b", "#311e25", "#482c2c", "#643e36", "#845542", "#a66f51", "#c68f68", "#dfb28a");
  const gold = R("#7a4412", "#bd761b", "#eab130", "#ffda62", "#fff5b8");
  const steam = R("#8d9ab3", "#b8c4d9", "#dce4f0", "#f4f7fc", "#ffffff");
  const cupOutD = hex("#26141a"), cupOutL = hex("#58352a");
  const saucerOutD = hex("#180d15"), saucerOutL = hex("#452b2a");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, d = 0.42) {
    const i = clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setTmp(x, y, c) {
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    tmpBuf[i] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function commit(outD, outL, extraBottom = false) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), y0 = Math.max(4, by0 - 1);
    const x1 = Math.min(N - 5, bx1 + 1), y1 = Math.min(N - 5, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmpBuf[i]) { baseBuf[i] = tmpBuf[i]; continue; }
        const nL = tmpBuf[i - 1], nR = tmpBuf[i + 1], nU = tmpBuf[i - N], nD = tmpBuf[i + N];
        if (nL || nR || nU || nD || (extraBottom && tmpBuf[i - N * 2] && y > 125)) {
          if (!baseBuf[i]) baseBuf[i] = nD && !nU && !nL && !nR ? outL : outD;
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmpBuf.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // 1. Dark-wood coaster saucer (cx=82, cy=129, rx=52, ry=16)
  const scx = 82, scy = 128;
  for (let y = 112; y <= 146; y++) {
    for (let x = 28; x <= 136; x++) {
      const u = (x - scx) / 52, v = (y - scy) / 14.5;
      const dTop = u * u + v * v;
      const vLow = (y - (scy + 5)) / 14.5;
      const dLow = u * u + vLow * vLow;
      if (dTop <= 1.0 && y <= scy + 12) {
        const r = Math.sqrt(dTop);
        const wood = snoise(x * 0.08, y * 0.35);
        // Concave well darkening near center where cup sits
        let l = 0.44 - 0.16 * u - 0.12 * v + (wood - 0.5) * 0.12;
        if (r < 0.72) l -= 0.24; // contact AO shadow under cup
        else if (r > 0.80 && r < 0.94) l += 0.26 - 0.14 * Math.max(0, v); // raised lacquered rim sheen
        else if (r >= 0.94) l -= 0.10;
        setTmp(x, y, pick(saucer, clamp(l, 0.04, 0.95), x, y, 0.38));
      } else if (dLow <= 1.0 && y > scy) {
        // Curved outer rim lip side
        const wood = snoise(x * 0.12, y * 0.30);
        let l = 0.18 + 0.18 * (1 - Math.abs(u)) - 0.12 * u + (wood - 0.5) * 0.08;
        if (y > scy + 13) l -= 0.08;
        setTmp(x, y, pick(saucer, clamp(l, 0.02, 0.7), x, y, 0.34));
      }
    }
  }
  commit(saucerOutD, saucerOutL, true);

  // Two tiny brass/gold decorative star inlays on left & right saucer rim
  for (const [gx, gy] of [[42, 134], [122, 134]]) {
    for (let oy = -4; oy <= 4; oy++) {
      for (let ox = -4; ox <= 4; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= 3 || (Math.abs(ox) <= 1 && Math.abs(oy) <= 1)) {
          const l = ox + oy < 0 ? 0.92 : ox + oy === 0 ? 0.65 : 0.32;
          baseBuf[(gy + oy) * N + (gx + ox)] = pick(gold, l, gx + ox, gy + oy, 0.2);
        }
      }
    }
    baseBuf[(gy - 1) * N + gx] = gold[4];
    baseBuf[gy * N + (gx - 1)] = gold[4];
    baseBuf[(gy + 3) * N + gx] = gold[0];
  }

  // 2. Rustic stoneware yunomi teacup body (cx=82, y=56..132)
  function cupHalfW(y) {
    // Tapered belly flaring softly toward top rim, tucked foot ring at bottom
    const t = clamp((y - 62) / 68, 0, 1);
    if (y > 125) return 26.5 + (132 - y) * 0.45;
    return 36.2 + Math.sin(t * Math.PI * 0.85) * 4.2 - t * 9.8;
  }

  const cupTop = 62, cupBot = 132;
  for (let y = cupTop - 2; y <= cupBot; y++) {
    const hw = cupHalfW(y);
    const ry = y < 105 ? 12.2 : 10.5 * (hw / 35);
    const sag = Math.round(ry * (y > 122 ? 0.72 : 0.92));
    for (let x = Math.floor(82 - hw - 1); x <= Math.ceil(82 + hw + 1); x++) {
      const u = (x - 82) / hw;
      if (Math.abs(u) > 1.0) continue;
      const curveY = y + Math.sqrt(Math.max(0, 1 - u * u)) * sag;
      const drawY = Math.round(curveY);
      if (drawY < 58 || drawY > 136) continue;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      // Horizontal wheel-thrown clay rings + iron oxide speckles
      const wheelRing = Math.sin(y * 0.95 + snoise(x * 0.08, y * 0.14) * 1.4) * 0.075;
      const grain = snoise(x * 0.35, y * 0.25);
      const speck = hash2(x * 3 + 7, y * 5 + 3);
      let l = 0.20 + 0.64 * z - 0.30 * u + wheelRing + (grain - 0.5) * 0.12;
      // Subtle vertical drip glaze warmth near upper rim
      const glazeReach = 12 + snoise(x * 0.16, 4.2) * 16;
      if (y - cupTop < glazeReach) {
        l += 0.14;
        if (Math.abs((y - cupTop) - glazeReach) < 1.8) l -= 0.12;
      }
      // Foot ring shadow tuck at bottom
      if (y > 122) l = (l * 0.58) - 0.06;
      if (y === 123) l -= 0.18;
      // Soft matte specular streak left of center
      if (u > -0.58 && u < -0.22 && y > 68 && y < 112) {
        l += 0.14 * (1 - Math.abs(u + 0.40) / 0.18);
      }
      // Tiny iron speckles in rustic stoneware
      if (speck > 0.968) l -= 0.32;
      else if (speck < 0.018 && u < 0.25) l += 0.18;
      setTmp(x, drawY, pick(clay, clamp(l, 0.02, 0.96), x, drawY, 0.45));
    }
  }

  // Thick stoneware top rim lip (cx=82, cy=64, rx=37.2, ry=13.4)
  const rcx = 82, rcy = 65;
  for (let y = 50; y <= 81; y++) {
    for (let x = 43; x <= 121; x++) {
      const uOut = (x - rcx) / 37.8, vOut = (y - rcy) / 13.6;
      const dOut = uOut * uOut + vOut * vOut;
      const uIn = (x - rcx) / 31.8, vIn = (y - rcy) / 9.8;
      const dIn = uIn * uIn + vIn * vIn;
      if (dOut <= 1.0 && dIn >= 0.92) {
        const l = 0.50 - 0.26 * uOut - 0.24 * vOut + 0.18 * (dOut > 0.85 ? -0.4 : 0.6);
        setTmp(x, y, pick(clay, clamp(l, 0.14, 0.96), x, y, 0.32));
      }
    }
  }
  commit(cupOutD, cupOutL, false);

  // Subtle recessed inner cup wall peeking behind the tea surface
  for (let y = 55; y <= 67; y++) {
    for (let x = 50; x <= 114; x++) {
      const uIn = (x - rcx) / 31.8, vIn = (y - rcy) / 9.8;
      if (uIn * uIn + vIn * vIn < 0.98 && y < rcy + 1) {
        const l = 0.22 + 0.18 * uIn + (y - 55) * 0.02;
        baseBuf[y * N + x] = pick(clay, clamp(l, 0.06, 0.45), x, y, 0.32);
      }
    }
  }

  // Record tea liquid ellipse coordinates for fast animated surface rendering
  const teaCoords = [];
  for (let y = 56; y <= 76; y++) {
    for (let x = 50; x <= 114; x++) {
      const u = (x - rcx) / 31.4, v = (y - (rcy + 1.4)) / 8.8;
      const d = Math.hypot(u, v);
      if (d <= 1.0) teaCoords.push(x, y, u, v, d);
    }
  }

  // Steam wisps rendered with strictly binary alpha (dithered soft fade, 100% opaque core pixels)
  function drawSteam(phase) {
    const plumes = [
      { bx: 68, amp: 5.5, freq: 1.0, off: 0.0, topY: 16, w: 3.4 },
      { bx: 84, amp: 6.2, freq: 1.0, off: 0.35, topY: 11, w: 4.1 },
      { bx: 98, amp: 4.8, freq: 1.0, off: 0.72, topY: 20, w: 3.0 }
    ];
    for (const p of plumes) {
      for (let y = p.topY; y <= 58; y++) {
        const hNorm = (58 - y) / (58 - p.topY); // 0 at cup..1 at top
        const wave = Math.sin(hNorm * Math.PI * 2.5 - phase * Math.PI * 2 + p.off * 6.283);
        const cx = p.bx + wave * p.amp * (0.25 + hNorm * 0.9);
        const width = p.w * (0.65 + 0.55 * Math.sin(hNorm * Math.PI));
        const density = Math.sin(clamp(hNorm, 0, 1) * Math.PI) * 0.92 + 0.14 * (1 - hNorm);
        // Subtle break-up drift so curls breathe
        const puff = 0.65 + 0.35 * Math.sin(hNorm * 7.5 - phase * Math.PI * 2 + p.off * 5.0);
        const strength = density * puff;
        const x0 = Math.floor(cx - width - 2), x1 = Math.ceil(cx + width + 2);
        for (let x = x0; x <= x1; x++) {
          if (x < 6 || x > N - 7 || y < 6) continue;
          const dist = Math.abs(x - cx) / Math.max(0.5, width);
          if (dist > 1.0) continue;
          const cov = (1 - dist * dist) * strength;
          const b = bayer(x, y);
          if (cov > 0.28 + b * 0.50) {
            const idx = y * N + x;
            // Warm cream highlight on left side of steam curl, cool lavender shadow on right
            const tone = clamp(0.45 - (x - cx) / (width + 1) * 0.28 + hNorm * 0.20 + (cov - 0.3) * 0.35, 0.12, 0.98);
            frameBuf[idx] = pick(steam, tone, x, y, 0.28);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    frameBuf.set(baseBuf);

    // Animated golden roasted-corn tea ripples & liquid shimmer
    for (let k = 0; k < teaCoords.length; k += 5) {
      const x = teaCoords[k], y = teaCoords[k + 1];
      const u = teaCoords[k + 2], v = teaCoords[k + 3], d = teaCoords[k + 4];
      const idx = y * N + x;
      const ring = Math.sin(d * 11.5 - phase * Math.PI * 2) * 0.10;
      const sway = Math.sin(u * 4.2 + phase * Math.PI * 2) * 0.05;
      // Rich dark-amber meniscus edge fading into radiant honey gold center
      let l = 0.62 - d * 0.36 - 0.12 * v + ring + sway;
      if (d > 0.88) l = 0.16 + (v > 0 ? 0.10 : -0.06); // toasted meniscus ring
      // Floating glossy curved highlight arc on upper-left surface
      const arcDist = Math.abs(Math.hypot(u + 0.14, (v + 0.18) * 1.1) - 0.44);
      if (arcDist < 0.10 && u < 0.22 && v < 0.12) {
        l += 0.34 * (1 - arcDist / 0.10);
      }
      // Animated bright golden glint darting gently across liquid surface
      const gx = -0.35 + 0.22 * Math.sin(phase * Math.PI * 2);
      const gy = -0.10 + 0.08 * Math.cos(phase * Math.PI * 2);
      const gd = Math.hypot((u - gx) * 1.0, (v - gy) * 1.8);
      if (gd < 0.22) l += 0.30 * (1 - gd / 0.22);

      // Faint floating roasted corn oil/fleck highlights
      if (Math.hypot(u - 0.38, v - 0.06) < 0.08) l = 0.96;
      frameBuf[idx] = pick(tea, clamp(l, 0.04, 0.98), x, y, 0.38);
    }

    drawSteam(phase);
    screen.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roasted_corn_tea_cup_hi;
},
function(){
const paper_mill_drying_barn_hi = (() => {
  // 和紙を干す板壁の紙漉き小屋　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const frameBuf = new Uint32Array(N * N);
  const tmpBuf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }

  const plaster = R("#8e8e9d", "#aaaab6", "#c6c5ce", "#dedcd8", "#ede8df", "#f7f3eb", "#fffcf5");
  const cedar = R("#1e161d", "#2f2123", "#463029", "#604133", "#7d5640", "#9c6f52", "#bd8e6c");
  const roof = R("#1b2136", "#27304a", "#354263", "#475980", "#5d739e", "#7991bd", "#9eb4d9", "#c7d8ee");
  const stone = R("#383645", "#514f5e", "#6d6b78", "#8d8a93", "#ada9ae", "#cdc9cb", "#e6e2e0");
  const grass = R("#1f3d28", "#2d5932", "#417a3b", "#5e9e42", "#83bf4d", "#afd964", "#d9f08a");
  const earth = R("#2d1f21", "#462f2a", "#634334", "#825b42", "#a27756", "#c29770");
  const washi = R("#9ea4b8", "#c2c7d6", "#dce0e8", "#eceff2", "#f6f7f7", "#ffffff");
  const glow = R("#5e361c", "#8f5622", "#c4802a", "#e8b042", "#ffda74", "#fff4b8");
  const tubWater = R("#2b4d6e", "#3d6e96", "#5893bd", "#80bcdf", "#b2e0f5", "#e6f7ff");
  const outDark = hex("#1b1724"), outWarm = hex("#362624"), outGrass = hex("#1c3224");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, d = 0.42) {
    const i = clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setTmp(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > N - 6 || iy > N - 6) return;
    tmpBuf[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function commit(outC = outDark) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), y0 = Math.max(4, by0 - 1);
    const x1 = Math.min(N - 5, bx1 + 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmpBuf[i]) { baseBuf[i] = tmpBuf[i]; continue; }
        if (!baseBuf[i] && (tmpBuf[i - 1] || tmpBuf[i + 1] || tmpBuf[i - N] || tmpBuf[i + N])) {
          baseBuf[i] = outC;
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmpBuf.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  function polyFill(pts, shadeFn) {
    let lo = N, hi = 0;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          setTmp(x, y, shadeFn(x, y));
        }
      }
    }
  }

  // 1. Scalloped yard grass & packed earth apron (y=110..146, x=14..150)
  for (let y = 108; y <= 146; y++) {
    for (let x = 14; x <= 150; x++) {
      const u = (x - 82) / 66, v = (y - 127) / 18;
      const d = u * u + v * v + (snoise(x * 0.14, y * 0.22) - 0.5) * 0.16;
      if (d > 1.0) continue;
      // Front yard dirt path curving toward right drying board
      const pathDist = Math.abs(y - 134 + (x - 84) * 0.10);
      const isEarth = (x > 46 && x < 126 && pathDist < 6 + (snoise(x * 0.18, y * 0.18) - 0.5) * 3.5);
      const n = snoise(x * 0.25, y * 0.28);
      if (isEarth) {
        let l = 0.45 + (n - 0.5) * 0.30 - (y > 138 ? 0.18 : 0);
        setTmp(x, y, pick(earth, clamp(l, 0.08, 0.92), x, y, 0.42));
      } else {
        let l = 0.42 + (n - 0.5) * 0.34 - (x > 92 ? 0.14 : 0) + (y < 122 ? 0.12 : 0);
        // Subtle house cast shadow
        if (x > 34 && x < 104 && y > 116 && y < 129) l -= 0.20;
        if (x > 88 && x < 136 && y > 120 && y < 138) l -= 0.22;
        setTmp(x, y, pick(grass, clamp(l, 0.06, 0.96), x, y, 0.42));
      }
    }
  }
  commit(outGrass);

  // Foundation stone base along front-left & right-side walls
  polyFill([[31, 117], [83, 126], [83, 134], [31, 125]], (x, y) => {
    const seam = Math.abs((x + (y % 6 > 3 ? 4 : 0)) % 9);
    const n = snoise(x * 0.25, y * 0.35);
    let l = 0.58 + (n - 0.5) * 0.24 - (seam < 1 ? 0.34 : 0) - (y > 128 ? 0.14 : 0);
    return pick(stone, clamp(l, 0.08, 0.95), x, y, 0.38);
  });
  polyFill([[83, 126], [122, 117], [122, 124], [83, 134]], (x, y) => {
    const seam = Math.abs((x + 3) % 8);
    let l = 0.34 + (snoise(x * 0.25, y * 0.3) - 0.5) * 0.20 - (seam < 1 ? 0.22 : 0);
    return pick(stone, clamp(l, 0.05, 0.72), x, y, 0.36);
  });
  commit(outDark);

  // 2. Front-left gable wall (shikkui white plaster upper + dark cedar yakisugi wainscot)
  const gableFront = [[31, 70], [61, 30], [86, 75], [86, 126], [31, 117]];
  polyFill(gableFront, (x, y) => {
    const wainscotY = 85 + (x - 31) * 0.15;
    if (y >= wainscotY) {
      // Dark cedar vertical charred yakisugi planks
      const plank = (x - 31) % 6;
      const g = snoise(x * 0.38, y * 0.09);
      let l = 0.44 + (g - 0.5) * 0.26;
      if (plank === 0) l -= 0.30;
      else if (plank === 1) l += 0.10;
      if (y < wainscotY + 3) l -= 0.18; // rain sill shadow
      return pick(cedar, clamp(l, 0.06, 0.90), x, y, 0.40);
    } else {
      // Troweled white lime plaster
      const n = snoise(x * 0.16, y * 0.16);
      const roofDist = Math.abs((y - 30) - (x < 61 ? (61 - x) * 1.33 : (x - 61) * 1.80));
      let l = 0.80 + (n - 0.5) * 0.18 - (x > 64 ? 0.12 : 0);
      if (roofDist < 7) l -= 0.32 * (1 - roofDist / 7); // eaves AO shadow
      return pick(plaster, clamp(l, 0.15, 0.98), x, y, 0.34);
    }
  });

  // Right-side receding dark wood wall (in cool shade behind drying board)
  polyFill([[86, 75], [122, 68], [122, 117], [86, 126]], (x, y) => {
    const plank = (x - 86) % 5;
    const g = snoise(x * 0.35, y * 0.12);
    let l = 0.24 + (g - 0.5) * 0.16;
    if (plank === 0) l -= 0.16;
    if (y < 82) l -= 0.12; // eaves shadow
    return pick(cedar, clamp(l, 0.02, 0.58), x, y, 0.36);
  });
  commit(outDark);

  // Structural dark timber framing beams on front plaster gable
  const drawBeam = (x0, y0, x1, y1, w = 2) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n);
      const y = Math.round(y0 + (y1 - y0) * i / n);
      for (let oy = 0; oy < w; oy++) {
        for (let ox = 0; ox < w; ox++) {
          const px = x + ox, py = y + oy;
          if (px > 4 && py > 4 && px < N - 5 && py < N - 5) {
            baseBuf[py * N + px] = ox + oy === 0 ? cedar[3] : cedar[1];
          }
        }
      }
    }
  };
  drawBeam(31, 69, 31, 116, 3);
  drawBeam(84, 74, 84, 125, 3);
  drawBeam(31, 70, 84, 78, 3);
  drawBeam(31, 84, 84, 92, 3);
  drawBeam(60, 32, 60, 74, 2);

  // Warm shoji lattice front door & upper gable opening
  polyFill([[50, 96], [68, 99], [68, 122], [50, 119]], (x, y) => {
    const rx = (x - 50), ry = (y - 96);
    if (rx === 0 || rx === 17 || ry === 0 || rx % 6 === 0 || ry % 6 === 0) return cedar[1];
    return pick(glow, 0.44 + (22 - ry) * 0.015 + (snoise(x * 0.2, y * 0.2) - 0.5) * 0.14, x, y, 0.25);
  });
  // Gable attic vent opening (dark warm interior with vertical cedar bars)
  polyFill([[51, 52], [69, 55], [69, 69], [51, 66]], (x, y) => {
    if (x === 51 || x === 69 || y === 52 || y === 68) return cedar[1];
    if ((x - 51) % 4 === 0 || y === 60) return cedar[2];
    return pick(glow, 0.18 + (x > 58 ? 0.12 : 0), x, y, 0.20);
  });
  commit(outWarm);

  // 3. Dark slate-blue kawara ceramic tile gable roof!
  // Right roof slope visible in 3/4 view
  polyFill([[61, 22], [99, 17], [134, 65], [88, 76]], (x, y) => {
    // Project along roof slope to draw authentic curved kawara tile ribs
    const u = ((x - 61) - (y - 22) * 0.58) / 38;
    const v = (y - 22) / 54;
    const tileCol = ((u * 8.5) % 1 + 1) % 1;
    const tileRow = ((v * 7.2) % 1 + 1) % 1;
    const ridgeBump = Math.sin(tileCol * Math.PI);
    const n = snoise(x * 0.18, y * 0.22);
    let l = 0.28 + ridgeBump * 0.34 - tileRow * 0.14 + (n - 0.5) * 0.14 + (1 - v) * 0.18;
    if (tileRow > 0.86) l -= 0.22; // tile course overlap shadow
    if (tileCol < 0.10 || tileCol > 0.90) l -= 0.14;
    return pick(roof, clamp(l, 0.04, 0.96), x, y, 0.36);
  });
  // Left overhanging gable bargeboard roof lip
  polyFill([[22, 68], [61, 22], [65, 25], [27, 73]], (x, y) => {
    const step = (x + y) % 5 === 0 ? -0.14 : 0.10;
    return pick(roof, clamp(0.68 + step - (y - 22) * 0.005, 0.18, 0.98), x, y, 0.28);
  });
  polyFill([[61, 22], [66, 25], [90, 77], [84, 79]], (x, y) => {
    return pick(roof, clamp(0.56 - (y - 22) * 0.004, 0.14, 0.92), x, y, 0.28);
  });
  // Ceramic ridge beam cap with end tile finial
  polyFill([[58, 19], [100, 15], [102, 20], [59, 25]], (x, y) => {
    const seg = (x % 7 === 0) ? -0.20 : 0.12;
    return pick(roof, clamp(0.64 + seg + (20 - y) * 0.06, 0.2, 0.98), x, y, 0.24);
  });
  commit(outDark);

  // 4. Small wooden kozo soaking tub on far-left yard (x=18..36, y=106..126)
  for (let y = 110; y <= 126; y++) {
    for (let x = 20; x <= 38; x++) {
      const u = (x - 29) / 8.5;
      if (Math.abs(u) > 1.0) continue;
      const stave = (x - 20) % 4 === 0 ? -0.22 : 0.06;
      const hoop = (y === 115 || y === 122) ? -0.35 : 0;
      const l = 0.42 + (1 - Math.abs(u)) * 0.28 - u * 0.16 + stave + hoop;
      setTmp(x, y, pick(cedar, clamp(l, 0.06, 0.88), x, y, 0.30));
    }
  }
  for (let y = 105; y <= 114; y++) {
    for (let x = 19; x <= 39; x++) {
      const u = (x - 29) / 9.2, v = (y - 110) / 3.8;
      if (u * u + v * v <= 1.0 && u * u + v * v >= 0.62) {
        setTmp(x, y, pick(cedar, 0.56 - u * 0.22, x, y, 0.25));
      } else if (u * u + v * v < 0.62) {
        setTmp(x, y, pick(tubWater, 0.55 - v * 0.28 - u * 0.15, x, y, 0.25));
      }
    }
  }
  commit(outDark);

  // 5. Leaning wooden drying easel frame (behind animated fluttering washi sheet)
  // Support posts
  polyFill([[97, 74], [103, 73], [98, 134], [92, 134]], (x, y) => pick(cedar, 0.42 + (x === 97 ? 0.16 : 0), x, y, 0.26));
  polyFill([[130, 79], [135, 80], [129, 138], [124, 137]], (x, y) => pick(cedar, 0.36, x, y, 0.26));
  polyFill([[95, 76], [136, 82], [135, 86], [94, 80]], (x, y) => pick(cedar, 0.54, x, y, 0.26));
  polyFill([[91, 128], [132, 133], [131, 137], [90, 132]], (x, y) => pick(cedar, 0.32, x, y, 0.26));
  // Diagonal rear brace prop
  polyFill([[128, 92], [132, 92], [142, 126], [138, 127]], (x, y) => pick(cedar, 0.28, x, y, 0.24));
  commit(outDark);

  // Subtle decorative yard stones near front corner
  for (const [cx, cy, rx, ry] of [[42, 131, 4, 2.5], [136, 133, 5, 3], [107, 138, 3.5, 2]]) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          baseBuf[y * N + x] = pick(stone, clamp(0.60 - u * 0.22 - v * 0.28, 0.14, 0.94), x, y, 0.30);
        }
      }
    }
  }

  // Animated fibrous white washi paper sheet + swaying breeze ripple & tiny tub water shimmer
  function drawWashi(phase) {
    const breeze = Math.sin(phase * Math.PI * 2);
    const gust = Math.sin(phase * Math.PI * 2 * 2 + 0.8);
    // Sheet quadrilateral: top nailed along slanted drying board, lower edge flutters outward!
    for (let ty = 0; ty <= 44; ty++) {
      const v = ty / 44; // 0 top..1 bottom
      const flutter = v * v * (breeze * 4.2 + gust * 1.4);
      const lift = Math.abs(flutter) * 0.28;
      const xL = 97 - v * 7 + flutter * 0.38;
      const xR = 128 - v * 5 + flutter * 1.05;
      const yL = 82 + v * 46 - lift * 0.4;
      const yR = 86 + v * 46 - lift;
      const span = Math.max(1, Math.round(xR - xL));
      for (let tx = 0; tx <= span; tx++) {
        const u = tx / span;
        const x = Math.round(xL + (xR - xL) * u);
        const y = Math.round(yL + (yR - yL) * u + Math.sin(u * Math.PI * 2.1 + phase * Math.PI * 2) * v * 1.4);
        if (x < 5 || y < 5 || x >= N - 5 || y >= N - 5) continue;
        // Organic deckle fiber noise & shimmering sunlit fold wave
        const fiber = snoise(x * 0.6, y * 0.22) * 0.08 + snoise(x * 0.2, y * 0.55) * 0.06;
        const waveShade = Math.sin(u * 4.0 + v * 2.5 - phase * Math.PI * 2) * 0.14 * v;
        let l = 0.78 - 0.14 * u + 0.10 * (1 - v) + waveShade + fiber;
        // Diagonal sunlit glint sweep passing across washi surface
        const sheen = Math.abs(((u + v * 0.55) - ((phase * 1.4 + 0.2) % 1.8 - 0.2)));
        if (sheen < 0.18) l += 0.22 * (1 - sheen / 0.18);
        // Subtle crisp outline on outer paper edges
        const isEdge = tx === 0 || tx === span || ty === 0 || ty === 44;
        const idx = y * N + x;
        if (isEdge) {
          frameBuf[idx] = ty === 0 ? cedar[2] : (tx === span || ty === 44) ? washi[0] : washi[1];
        } else {
          frameBuf[idx] = pick(washi, clamp(l, 0.22, 0.99), x, y, 0.28);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    frameBuf.set(baseBuf);

    // Subtle water shimmer inside soaking tub
    const rcx = 29, rcy = 110;
    const rShift = Math.sin(phase * Math.PI * 2) * 2.2;
    for (let x = 23; x <= 35; x++) {
      const y = 109 + Math.round(Math.sin((x + rShift) * 0.7) * 0.5);
      if (Math.abs(x - rcx) < 5) frameBuf[y * N + x] = (x + t) % 5 === 0 ? tubWater[5] : tubWater[4];
    }

    // Gentle swaying grass blades along yard edge
    const sway = Math.round(Math.sin(phase * Math.PI * 2) * 2);
    for (const [gx, gy] of [[24, 134], [36, 136], [116, 140], [142, 128]]) {
      frameBuf[(gy - 3) * N + (gx + sway)] = grass[6];
      frameBuf[(gy - 2) * N + (gx + Math.round(sway * 0.5))] = grass[5];
      frameBuf[(gy - 1) * N + gx] = grass[4];
    }

    drawWashi(phase);

    screen.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paper_mill_drying_barn_hi;
}
]);
