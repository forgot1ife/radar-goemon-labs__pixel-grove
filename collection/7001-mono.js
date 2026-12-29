window.pixelBatch("7001-mono",[
function(){
const train_mirror_safety_panel_mono = (() => {
  // 駅ホームの安全確認ミラー柱　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) {
    return (BAYER[y & 3][x & 3] + 0.5) / 16;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 78;

  function roundRectDist(px, py, rx0, ry0, rx1, ry1, r) {
    const qx = Math.max(rx0 + r - px, px - (rx1 - r), 0);
    const qy = Math.max(ry0 + r - py, py - (ry1 - r), 0);
    const outside = Math.hypot(qx, qy) - r;
    const inside = Math.min(Math.max(rx0 - px, px - rx1), Math.max(ry0 - py, py - ry1));
    return outside > 0 ? outside : Math.max(outside, inside + (px > rx0 + r && px < rx1 - r ? 0 : 0));
  }

  // Precompute wide-angle black mirror panel, bracket collar, hazard-striped pillar & anchor flange base
  for (let y = 22; y < 143; y++) {
    for (let x = 14; x < 143; x++) {
      const dx = x - cx;
      const adx = Math.abs(dx);

      // Anchor flange base plate at bottom (y 127..139)
      if (y >= 127 && y <= 139 && adx <= 26) {
        const taper = y < 132 ? 20 + (y - 127) * 1.1 : 25.5;
        if (adx <= taper) {
          if (adx >= taper - 2.3 || y <= 128.5 || y >= 136.8) {
            base[y * N + x] = 2;
          } else if (y < 132.5) {
            // Bolt heads on top shelf of flange
            const bolt = Math.abs(adx - 16) < 2.2;
            base[y * N + x] = bolt ? 2 : (dx < 0 ? 1 : (bayer(x, y) < 0.36 ? 2 : 1));
          } else {
            base[y * N + x] = bayer(x, y) < (dx > 0 ? 0.72 : 0.44) ? 2 : 1;
          }
          continue;
        }
      }

      // Vertical hazard-striped cylindrical pole (y 77..128)
      if (y >= 77 && y <= 128 && adx <= 10.5) {
        if (adx >= 8.3) {
          base[y * N + x] = 2;
          continue;
        }
        // Subtle collar ring just under mirror bracket (y 77..85)
        if (y <= 84) {
          base[y * N + x] = (y === 84 || y === 78) ? 2 : (dx < -1 ? 1 : (bayer(x, y) < 0.65 ? 2 : 1));
          continue;
        }
        // Classic diagonal alternating black/yellow safety hazard stripes!
        const nx = dx / 8.5;
        const stripe = ((y * 0.75 + dx * 0.95) % 18 + 18) % 18;
        if (stripe < 8.5) {
          // Black stripe with slight curved specular streak on left
          base[y * N + x] = (nx > -0.62 && nx < -0.35) ? (bayer(x, y) < 0.68 ? 2 : 1) : 2;
        } else {
          // Bright yellow stripe rendered as crisp white with subtle right-side cylindrical shading
          base[y * N + x] = nx > 0.35 ? (bayer(x, y) < 0.42 ? 2 : 1) : (bayer(x, y) < 0.08 ? 2 : 1);
        }
        continue;
      }

      // Rear mounting bracket lip behind lower bezel
      if (y >= 74 && y <= 82 && adx <= 16) {
        base[y * N + x] = (adx >= 14 || y >= 80.5) ? 2 : (bayer(x, y) < 0.68 ? 2 : 1);
        continue;
      }

      // Outer rounded black wide-angle safety mirror housing (x 18..138, y 28..78)
      const dOut = roundRectDist(x, y, 18, 28, 138, 78, 9);
      const dGlass = roundRectDist(x, y, 25, 35, 131, 71, 5);
      if (dOut <= 0) {
        // Bold contour rim & housing casing
        if (dGlass > 0) {
          if (dOut > -2.4 || dGlass < 2.1) {
            base[y * N + x] = 2;
          } else if (y < 33 && x < 126) {
            // Crisp specular top housing bevel edge
            base[y * N + x] = (y < 30.5 && x > 26 && x < 118) ? 1 : (bayer(x, y) < 0.66 ? 2 : 1);
          } else if (x < 24 && y > 36 && y < 68) {
            base[y * N + x] = bayer(x, y) < 0.56 ? 2 : 1;
          } else {
            // Subtle side housing vent notches
            const vent = (x > 132 || x < 24) && (y % 6 === 0) && y > 38 && y < 68;
            base[y * N + x] = vent ? 1 : (bayer(x, y) < 0.84 ? 2 : 1);
          }
          continue;
        }

        // Inside convex wide-angle safety mirror glass: subtle reflected railway platform horizon!
        const u = (x - 78) / 53; // -1..1
        // Gentle barrel distortion bow for convex wide-angle mirror feel
        const curve = u * u * 3.8;
        const horizon = 53.5 - curve * 0.6;
        const tactileLine = 60.5 - curve * 0.4;
        if (y < horizon - 3) {
          // Bright airy station sky reflection at top with sparse cloud wisps
          const wisp = Math.sin(x * 0.14 + y * 0.25) > 0.72;
          base[y * N + x] = wisp ? 1 : (bayer(x, y) < 0.12 ? 2 : 1);
        } else if (y < horizon + 4) {
          // Distant train car / platform awning horizon band
          const pillar = (Math.abs(x - 42) < 2) || (Math.abs(x - 114) < 2);
          base[y * N + x] = pillar ? 2 : (bayer(x, y) < 0.56 ? 2 : 1);
        } else if (y < tactileLine) {
          // Platform concrete deck
          base[y * N + x] = bayer(x, y) < 0.34 ? 2 : 1;
        } else if (y < tactileLine + 3.2) {
          // Bright crisp yellow tactile warning line reflected along bottom edge!
          base[y * N + x] = (Math.abs(y - tactileLine) < 0.9) ? 2 : (bayer(x, y) < 0.08 ? 2 : 1);
        } else {
          // Lower near-platform track rim reflection
          base[y * N + x] = bayer(x, y) < 0.66 ? 2 : 1;
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi > 2 && xi < N - 3 && yi > 2 && yi < N - 3) out[yi * N + xi] = col;
  }

  function sparkle(sx, sy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(sx + i, sy - 1, K); plot(sx + i, sy + 1, K);
      plot(sx - 1, sy + i, K); plot(sx + 1, sy + i, K);
    }
    for (let i = -r; i <= r; i++) {
      plot(sx + i, sy, W);
      plot(sx, sy + i, W);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Crisp wide diagonal glossy sheen sweeping across the convex mirror face!
    const sweepPos = -20 + (t / 40) * 165;
    if (t < 42) {
      for (let y = 37; y <= 69; y++) {
        for (let x = 27; x <= 129; x++) {
          const diag = (x - 27) + (y - 37) * 0.95;
          const dist = Math.abs(diag - sweepPos);
          const dist2 = Math.abs(diag - (sweepPos - 18));
          if (dist < 7.5 || (dist2 < 2.6)) {
            plot(x, y, W);
          } else if (dist < 9.0 && bayer(x, y) < 0.3) {
            plot(x, y, W);
          }
        }
      }
    }

    // Corner glint star when sheen catches upper-right bezel
    if (t >= 20 && t <= 32) {
      const r = Math.round(Math.sin(((t - 20) / 12) * Math.PI) * 6);
      if (r >= 2) sparkle(124, 34, r);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return train_mirror_safety_panel_mono;
},
function(){
const plush_sheep_rattle_mono = (() => {
  // 鈴が鳴るもこもこ羊のぬいぐるみ　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const local = new Uint8Array(N * N); // precomputed upright sheep rattle centered at (78, 80)

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) {
    return (BAYER[y & 3][x & 3] + 0.5) / 16;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 78;

  // Scalloped cloud puff centers forming plush round sheep wool body silhouette
  const puffs = [
    [78, 84, 34],
    [48, 76, 18], [108, 76, 18],
    [44, 96, 19], [112, 96, 19],
    [54, 112, 17], [102, 112, 17],
    [78, 115, 19],
    [60, 66, 16], [96, 66, 16]
  ];
  const crownPuffs = [
    [78, 30, 11.5], [67, 34, 9.5], [89, 34, 9.5]
  ];

  // Precompute upright plush sheep body, hooves, dark face, ears, ribbon collar & puffy fleece lines
  for (let y = 16; y < 142; y++) {
    for (let x = 22; x < 134; x++) {
      const dx = x - cx;
      const adx = Math.abs(dx);

      // Stubby little rounded dark hooves at bottom (y 124..138)
      if (y >= 122 && y <= 138) {
        const dHL = Math.hypot((x - 59) / 8.5, (y - 131) / 8);
        const dHR = Math.hypot((x - 97) / 8.5, (y - 131) / 8);
        if (dHL <= 1.0 || dHR <= 1.0) {
          const dh = Math.min(dHL, dHR);
          if (dh >= 0.72) local[y * N + x] = 2;
          else local[y * N + x] = (x < (dHL < dHR ? 58 : 96) && y < 132) ? (bayer(x, y) < 0.44 ? 2 : 1) : (bayer(x, y) < 0.86 ? 2 : 1);
          continue;
        }
      }

      // Plush cloud-scalloped wool body!
      let maxD = Infinity;
      let innerCurve = false;
      for (let i = 0; i < puffs.length; i++) {
        const [px, py, pr] = puffs[i];
        const d = Math.hypot(x - px, y - py) - pr;
        if (d < maxD) maxD = d;
        // Soft curved fleece crescent marks on inner puffs
        if (i >= 1 && d < -1.5 && d > -3.4 && y > py + 2) innerCurve = true;
      }
      if (maxD <= 0) {
        if (maxD > -2.5) { local[y * N + x] = 2; continue; }
        // Shading volume on plush white wool: pure bright top-left, soft Bayer bottom-right
        const bodyU = dx / 48, bodyV = (y - 84) / 40;
        let dens = clamp((bodyU * 0.24 + bodyV * 0.34 - 0.12), 0, 0.48);
        // Shadow tuck directly beneath the collar & head
        if (y < 76 && adx < 28) dens += (76 - y) * 0.035;
        if (innerCurve && dens > 0.08 && (x + y) % 2 === 0) dens += 0.25;
        // Soft decorative fleece dimple arcs
        const curlA = Math.abs(Math.hypot(x - 62, y - 92) - 9) < 0.9 && y > 92;
        const curlB = Math.abs(Math.hypot(x - 94, y - 96) - 8) < 0.9 && y > 96;
        const curlC = Math.abs(Math.hypot(x - 76, y - 108) - 8) < 0.9 && y > 108;
        if (curlA || curlB || curlC) { local[y * N + x] = 2; continue; }

        local[y * N + x] = bayer(x, y) < clamp(dens, 0, 0.68) ? 2 : 1;
        continue;
      }
    }
  }

  // Red collar ribbon wrapping neck (y 62..72)
  for (let y = 60; y <= 72; y++) {
    for (let x = 52; x <= 104; x++) {
      const dx = x - cx;
      const curve = 64 + (dx * dx) * 0.0085;
      if (Math.abs(y - curve) <= 4.3 && Math.abs(dx) <= 23) {
        if (Math.abs(y - curve) >= 2.7 || Math.abs(dx) >= 21) local[y * N + x] = 2;
        else if (y < curve - 1) local[y * N + x] = 1; // crisp ribbon highlight edge
        else local[y * N + x] = bayer(x, y) < (dx > 0 ? 0.66 : 0.44) ? 2 : 1;
      }
    }
  }

  // Drooping dark rounded sheep ears sticking out left & right
  function paintEar(ex, ey, tilt) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let oy = -14; oy <= 14; oy++) {
      for (let ox = -14; ox <= 14; ox++) {
        const lx = ox * ca + oy * sa;
        const ly = -ox * sa + oy * ca;
        const d = Math.hypot(lx / 11.5, ly / 6.2);
        if (d <= 1.0) {
          const px = Math.round(ex + ox), py = Math.round(ey + oy);
          if (d >= 0.72) local[py * N + px] = 2;
          else if (ly < -1.2 && Math.abs(lx) < 7) local[py * N + px] = bayer(px, py) < 0.34 ? 2 : 1;
          else local[py * N + px] = bayer(px, py) < 0.84 ? 2 : 1;
        }
      }
    }
  }
  paintEar(51, 47, -0.58);
  paintEar(105, 47, 0.58);

  // Cute dark velvety oval face (cx=78, cy=48)
  for (let y = 30; y <= 67; y++) {
    for (let x = 56; x <= 100; x++) {
      const dx = x - cx, dy = y - 48.5;
      const d = Math.hypot(dx / 20.5, dy / 17.5);
      if (d <= 1.0) {
        if (d >= 0.84) local[y * N + x] = 2;
        else {
          // Soft sheen across dark brown sheep brow/cheeks
          let dens = 0.84;
          if (dx < -4 && dy < 2) dens = 0.62;
          if (Math.abs(dx) < 8 && dy > 2 && dy < 9) dens = 0.76;
          local[y * N + x] = bayer(x, y) < dens ? 2 : 1;
        }
      }
    }
  }

  // Expressive luminous white eyes + tiny catchlights + cute little smile snout!
  for (const ex of [68, 88]) {
    for (let oy = -4; oy <= 4; oy++) {
      for (let ox = -4; ox <= 4; ox++) {
        const d = Math.hypot(ox, oy);
        if (d <= 3.6) local[(47 + oy) * N + (ex + ox)] = 1;
      }
    }
    local[46 * N + (ex - 1)] = 2; local[46 * N + ex] = 2;
    local[47 * N + (ex - 1)] = 2; local[47 * N + ex] = 2;
    local[45 * N + (ex - 1)] = 1; // crisp glint dot
  }
  // Tiny white muzzle 'w' smile & nose heart
  for (let ox = -2; ox <= 2; ox++) local[52 * N + (cx + ox)] = 1;
  local[53 * N + cx] = 1;
  for (let ox = -4; ox <= 4; ox++) {
    const sy = 55 + (Math.abs(Math.abs(ox) - 2) < 1.2 ? 1 : 0);
    local[sy * N + (cx + ox)] = 1;
  }

  // Fluffy wool top head tuft crowning the forehead
  for (let y = 16; y <= 46; y++) {
    for (let x = 55; x <= 101; x++) {
      let md = Infinity;
      for (let i = 0; i < crownPuffs.length; i++) {
        const d = Math.hypot(x - crownPuffs[i][0], y - crownPuffs[i][1]) - crownPuffs[i][2];
        if (d < md) md = d;
      }
      if (md <= 0) {
        if (md > -2.2) local[y * N + x] = 2;
        else local[y * N + x] = bayer(x, y) < (y > 36 ? 0.24 : 0.04) ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi > 2 && xi < N - 3 && yi > 2 && yi < N - 3) out[yi * N + xi] = col;
  }

  function sparkle(sx, sy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(sx + i, sy - 1, K); plot(sx + i, sy + 1, K);
      plot(sx - 1, sy + i, K); plot(sx + 1, sy + i, K);
    }
    for (let i = -r; i <= r; i++) {
      plot(sx + i, sy, W); plot(sx, sy + i, W);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    out.fill(0);

    // Gentle roly-poly rocking pivot around base center (78, 134)
    const ang = Math.sin(ph * 2) * 0.11;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const px0 = 78, py0 = 134;

    for (let sy = 10; sy < 148; sy++) {
      const dy = sy - py0;
      for (let sx = 14; sx < 142; sx++) {
        const dx = sx - px0;
        const lx = Math.round(dx * ca + dy * sa + px0);
        const ly = Math.round(-dx * sa + dy * ca + py0);
        if (lx >= 0 && lx < N && ly >= 0 && ly < N) {
          const v = local[ly * N + lx];
          if (v) out[sy * N + sx] = v === 2 ? K : W;
        }
      }
    }

    // Swinging shiny golden neck bell slightly lagging sheep's tilt!
    const bellAng = Math.sin(ph * 2 - 0.5) * 0.24;
    const collarX = Math.round(px0 + (68 - py0) * (-sa));
    const collarY = Math.round(py0 + (68 - py0) * ca);
    const bx = Math.round(collarX + Math.sin(bellAng) * 10);
    const by = Math.round(collarY + Math.cos(bellAng) * 10);

    // Connecting ring loop
    for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) plot(collarX + ox, collarY + 2 + oy, K);
    // Shiny round bell body
    for (let oy = -9; oy <= 9; oy++) {
      for (let ox = -9; ox <= 9; ox++) {
        const d = Math.hypot(ox, oy);
        if (d <= 8.6) {
          if (d >= 6.4) plot(bx + ox, by + oy, K);
          else if (Math.abs(oy - 1.5) < 1.1) plot(bx + ox, by + oy, K); // equator ridge
          else if (Math.abs(ox) <= 1.2 && oy >= 2 && oy <= 6) plot(bx + ox, by + oy, K); // vertical clapper slit
          else if (Math.hypot(ox, oy - 6) < 2.2) plot(bx + ox, by + oy, K);
          else if (ox < -1 && oy < 1) plot(bx + ox, by + oy, W); // gleaming bell specular highlight!
          else plot(bx + ox, by + oy, bayer(bx + ox, by + oy) < 0.34 ? K : W);
        }
      }
    }

    // Cheerful musical chime ticks & sparkle near the peaks of rocking!
    const peak = Math.abs(Math.sin(ph * 2));
    if (peak > 0.7) {
      const dir = Math.sin(ph * 2) > 0 ? 1 : -1;
      const sx = bx + dir * 13;
      const sy = by - 2;
      plot(sx, sy - 4, K); plot(sx + dir * 2, sy - 2, K);
      plot(sx + dir * 3, sy, K);
      plot(sx + dir * 2, sy + 2, K); plot(sx, sy + 4, K);
      sparkle(bx + dir * 15, by - 9, 4);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plush_sheep_rattle_mono;
},
function(){
const botanical_seed_vault_mono = (() => {
  // 雪山に突き出る未来の種子保管庫　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) {
    return (BAYER[y & 3][x & 3] + 0.5) / 16;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 78;

  // Precompute steep swept snow mountain slopes flanking the wedge monolith
  for (let y = 70; y < 142; y++) {
    for (let x = 14; x < 143; x++) {
      const dx = x - cx;
      const adx = Math.abs(dx);
      // Curved snow ridge slope dropping from flanks (x 50 -> 18, y 78 -> 124)
      const ridgeY = 74 + Math.max(0, adx - 24) * 1.12 - Math.sin(adx * 0.08) * 3.5;
      const maxBot = 136 - Math.pow(adx / 66, 2.2) * 12;
      if (y < ridgeY || y > maxBot || adx > 61) continue;

      if (y <= ridgeY + 2.3 || y >= maxBot - 2.3 || adx >= 59) {
        base[y * N + x] = 2;
        continue;
      }

      // Swept snowbank lighting: crisp pure white left face, cool Bayer cast shadow on right slope
      let dens = 0.04;
      if (dx > 18) dens = 0.14 + (dx - 18) * 0.006;
      if (y > maxBot - 7) dens += 0.16;
      // Subtle cast shadow falling right beside the monolith
      if (dx > 27 && dx < 46 && y > 86) dens += 0.34 - (dx - 27) * 0.015;
      // Crisp swept wind-drift ridge lines
      const drift = Math.abs(y - (108 + Math.sin(x * 0.09) * 5));
      if (drift < 1.1 && adx > 26) dens = 0.58;
      base[y * N + x] = bayer(x, y) < clamp(dens, 0, 0.78) ? 2 : 1;
    }
  }

  // Precompute tall sleek Svalbard-style brushed concrete & steel wedge monolith jutting sharply upright
  for (let y = 19; y < 139; y++) {
    for (let x = 44; x < 113; x++) {
      const dx = x - cx;
      const adx = Math.abs(dx);
      const u = clamp((y - 20) / 114, 0, 1);
      // Slight architectural wedge flare from sleek top (hw=22) down to ground base (hw=30)
      const hw = 22.5 + u * 7.2;
      // Angled geometric roofline peeking cleanly back
      const topY = 20 + Math.pow(adx / 23, 2) * 2.5;
      if (y < topY || y > 136 || adx > hw) continue;

      // Stepped concrete entrance threshold stairs (y 124..136)
      if (y >= 125 && adx <= 24) {
        const stairEdge = (y === 125 || y === 129 || y === 133 || y >= 134.5 || adx >= 22);
        if (stairEdge) { base[y * N + x] = 2; continue; }
        base[y * N + x] = bayer(x, y) < (y < 129 ? 0.16 : 0.34) ? 2 : 1;
        continue;
      }

      // Bold outer monolith contour
      if (adx >= hw - 2.4 || y <= topY + 2.2 || y >= 133.8) {
        base[y * N + x] = 2;
        continue;
      }

      // Side angled bevel chamfers separating front facade from lit left/shaded right planes
      const bevelW = hw - 6.0;
      if (adx > bevelW) {
        if (Math.abs(adx - bevelW) < 1.1) { base[y * N + x] = 2; continue; }
        const leftLit = dx < 0;
        base[y * N + x] = bayer(x, y) < (leftLit ? 0.14 : 0.68) ? 2 : 1;
        continue;
      }

      // Deep dark recessed upper glowing beacon niche (y 28..56, |dx| <= 16)
      if (y >= 28 && y <= 56 && adx <= 16) {
        if (adx >= 14.3 || y <= 29.8 || y >= 54.2) { base[y * N + x] = 2; continue; }
        // Dark sculpted vault prism backing inside niche
        const prism = Math.abs(dx) + Math.abs(y - 42);
        if (prism < 15 && prism > 12) base[y * N + x] = 1;
        else base[y * N + x] = bayer(x, y) < (y < 36 ? 0.88 : 0.72) ? 2 : 1;
        continue;
      }

      // Heavy double vertical vault steel doors (y 73..125, |dx| <= 16.5)
      if (y >= 73 && y <= 125 && adx <= 16.5) {
        if (adx >= 14.8 || y <= 74.8 || adx <= 1.0) { base[y * N + x] = 2; continue; }
        // Subtle vertical recessed door handles
        if (y >= 98 && y <= 112 && Math.abs(adx - 4.2) < 1.2) { base[y * N + x] = 1; continue; }
        // Brushed vertical dark steel sheen
        const dens = dx < 0 ? 0.44 : 0.62;
        if (x % 5 === 0) base[y * N + x] = bayer(x, y) < dens + 0.12 ? 2 : 1;
        else base[y * N + x] = bayer(x, y) < dens ? 2 : 1;
        continue;
      }

      // Brushed metal horizontal seams & cool facade gradient
      const panelSeam = (y === 64) || (y === 72) || (Math.abs(adx - 10) < 0.7 && y > 56 && y < 72);
      if (panelSeam) { base[y * N + x] = 2; continue; }

      let dens = 0.28 + u * 0.16 + (dx > 0 ? 0.12 : -0.06);
      if (dx < -10 && y > 56 && y < 120) dens -= 0.12;
      // Subtle vertical concrete/brushed-metal grain lines
      if ((x % 4 === 0) && dens > 0.15) dens += 0.08;
      base[y * N + x] = bayer(x, y) < clamp(dens, 0.06, 0.72) ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi > 2 && xi < N - 3 && yi > 2 && yi < N - 3) out[yi * N + xi] = col;
  }

  // Drifting crisp snowflakes wrapping cleanly over 48 frames
  const flakes = [
    [22, 10, 0, 1], [38, 34, 14, 2], [124, 18, 28, 2],
    [134, 52, 8, 1], [28, 72, 36, 1], [118, 74, 20, 1],
    [52, 16, 40, 2], [102, 4, 4, 1]
  ];

  function drawFlake(fx, fy, big) {
    if (!big) {
      plot(fx, fy, K);
      plot(fx + 1, fy, W); plot(fx - 1, fy, W);
      plot(fx, fy + 1, W); plot(fx, fy - 1, W);
      return;
    }
    // Crisp 1-bit cross flake with black rim halo
    for (let i = -3; i <= 3; i++) {
      plot(fx + i, fy - 1, K); plot(fx + i, fy + 1, K);
      plot(fx - 1, fy + i, K); plot(fx + 1, fy + i, K);
    }
    for (let i = -2; i <= 2; i++) {
      plot(fx + i, fy, W); plot(fx, fy + i, W);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Softly breathing futuristic luminous diamond crest & horizontal light strip above vault doors!
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const diaR = 5.5 + pulse * 2.4;
    for (let oy = -10; oy <= 10; oy++) {
      for (let ox = -10; ox <= 10; ox++) {
        const manh = Math.abs(ox) + Math.abs(oy);
        if (manh <= diaR + 1.5 && manh >= diaR) plot(cx + ox, 42 + oy, K);
        else if (manh < diaR) plot(cx + ox, 42 + oy, W);
      }
    }
    // Crisp glowing horizontal light slit bar (y 66..69)
    const slitHW = Math.round(11 + pulse * 4);
    for (let ox = -slitHW - 1; ox <= slitHW + 1; ox++) {
      plot(cx + ox, 65, K);
      plot(cx + ox, 70, K);
      const isEdge = Math.abs(ox) >= slitHW;
      for (let sy = 66; sy <= 69; sy++) {
        plot(cx + ox, sy, isEdge ? K : W);
      }
    }

    // Twinkling crest micro-rays at pulse peak
    if (pulse > 0.65) {
      plot(cx - 10, 42, W); plot(cx + 10, 42, W);
      plot(cx, 32, W); plot(cx, 52, W);
    }

    // Gently drifting snowfall across mountain & vault
    for (let i = 0; i < flakes.length; i++) {
      const [sx, sy, lag, big] = flakes[i];
      const u = ((t + lag) % 48) / 48;
      const fx = Math.round(sx + Math.sin(u * Math.PI * 2 + i) * 4.5);
      const fy = Math.round(((sy + u * 124) % 124) + 12);
      if (fx > 12 && fx < 144 && fy > 12 && fy < 140) drawFlake(fx, fy, big > 1);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return botanical_seed_vault_mono;
},
function(){
const golf_tee_putting_cup_mono = (() => {
  // カップに沈むパターと白球　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) {
    return (BAYER[y & 3][x & 3] + 0.5) / 16;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const gx = 78, gy = 107;
  const cupX = 87, cupY = 105;

  // Precompute compact oval putting green turf disc, textured earth cross-section & dark putting cup
  for (let y = 78; y < 142; y++) {
    for (let x = 20; x < 137; x++) {
      const dx = x - gx, dy = y - gy;
      const dTop = Math.hypot(dx / 51, dy / 21);

      // Lower earth / soil pedestal edge below turf overhang
      const soilDrop = 14 + Math.cos(Math.min(1, Math.abs(dx) / 51) * Math.PI * 0.5) * 4;
      const dBot = Math.hypot(dx / 50, (y - (gy + 12)) / 21);
      if (Math.abs(dx) <= 50.5 && y >= gy + 3 && dTop > 0.96 && dBot <= 1.02 && y <= gy + 15 + soilDrop * 0.4) {
        if (dBot >= 0.90 || Math.abs(dx) >= 48.2) {
          base[y * N + x] = 2;
        } else {
          // Cross-hatched soil cliff with tiny white pebble specks
          const pebble = hash2(x >> 2, y >> 2) > 0.91 && (x % 3 !== 0);
          const hatch = ((x + y) % 4 === 0) || ((x - y) % 5 === 0);
          base[y * N + x] = pebble ? 1 : (hatch || bayer(x, y) < 0.72 ? 2 : 1);
        }
        continue;
      }

      if (dTop <= 1.02) {
        // Bold contour rim & overhanging grass turf lip
        if (dTop >= 0.93) { base[y * N + x] = 2; continue; }

        // Recessed dark oval putting cup hole (cx=87, cy=105)
        const dCup = Math.hypot((x - cupX) / 10.5, (y - cupY) / 5.2);
        if (dCup <= 1.08) {
          if (dCup >= 0.85) base[y * N + x] = 2;
          else if (dCup >= 0.65 && y > cupY) base[y * N + x] = 1; // crisp beveled front cup lip
          else base[y * N + x] = 2; // deep black cup pit
          continue;
        }

        // Crisp alternating mower-stripe grass turf shading!
        const stripe = ((Math.floor((x + y * 0.4) / 11)) & 1) === 0;
        let dens = stripe ? 0.14 : 0.28;
        if (y > gy + 10) dens += 0.14;
        if (dTop > 0.84 && y > gy) dens += 0.22; // front turf lip rounding
        // Sparse tiny grass blade ticks
        if (hash2(x >> 1, y >> 1) > 0.90) dens += 0.22;
        base[y * N + x] = bayer(x, y) < clamp(dens, 0.04, 0.76) ? 2 : 1;
      }
    }
  }

  // Tall vertical metallic flagstick rising from cup (87, 105) up to (87, 20)
  for (let y = 20; y <= 105; y++) {
    for (let x = cupX - 3; x <= cupX + 3; x++) {
      if (Math.abs(x - cupX) <= 2.3) {
        base[y * N + x] = (Math.abs(x - cupX) >= 1.3) ? 2 : (x === cupX - 1 ? 1 : (bayer(x, y) < 0.35 ? 2 : 1));
      }
    }
  }
  // Tiny finial knob atop flagstick
  for (let oy = -3; oy <= 3; oy++) for (let ox = -3; ox <= 3; ox++) {
    const d = Math.hypot(ox, oy);
    if (d <= 3.1) base[(19 + oy) * N + (cupX + ox)] = d >= 1.9 ? 2 : 1;
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi > 2 && xi < N - 3 && yi > 2 && yi < N - 3) out[yi * N + xi] = col;
  }

  function drawLine(x0, y0, x1, y1, r, col) {
    const len = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= len; i++) {
      const sx = x0 + (x1 - x0) * i / len;
      const sy = y0 + (y1 - y0) * i / len;
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if (Math.hypot(ox, oy) <= r) plot(Math.round(sx + ox), Math.round(sy + oy), col);
        }
      }
    }
  }

  function sparkle(sx, sy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(sx + i, sy - 1, K); plot(sx + i, sy + 1, K);
      plot(sx - 1, sy + i, K); plot(sx + 1, sy + i, K);
    }
    for (let i = -r; i <= r; i++) {
      plot(sx + i, sy, W); plot(sx, sy + i, W);
    }
  }

  // Draw billowing triangular pennant flag rippling rightward from pole (x 89..132, y 22..53)
  function drawPennant(ph) {
    for (let x = cupX + 2; x <= cupX + 43; x++) {
      const u = (x - (cupX + 2)) / 41;
      const wave = Math.sin(u * 5.2 - ph * 2) * (1.2 + u * 3.8);
      const topY = 23 + u * 13 + wave;
      const botY = 51 - u * 13 + wave;
      for (let y = Math.floor(topY - 1); y <= Math.ceil(botY + 1); y++) {
        if (y < topY || y > botY) continue;
        if (y <= topY + 2.0 || y >= botY - 2.0 || x >= cupX + 41) {
          plot(x, y, K);
        } else if (y < topY + 4.4) {
          plot(x, y, W); // crisp sunlit top fold edge
        } else {
          // Subtle waving cloth fold shadow
          const fold = Math.sin(u * 6.5 - ph * 2);
          plot(x, y, bayer(x, y) < (0.52 + fold * 0.16) ? K : W);
        }
      }
    }
  }

  // Draw swinging golf putter pivoting around grip hands (24, 34)
  function drawPutter(ang) {
    const px = 26, py = 34;
    const len = 72;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const hx = px + sa * len;
    const hy = py + ca * len;

    // Dark rubber grip handle (top 18px)
    const gx1 = px + sa * 19, gy1 = py + ca * 19;
    drawLine(px, py, hx, hy, 2.5, K);
    drawLine(px, py, gx1, gy1, 3.3, K);
    drawLine(px - 1, py, gx1 - 1, gy1, 1.0, W);
    // Crisp chrome highlight strip along shaft
    drawLine(gx1 - 0.5, gy1, hx - 0.5, hy, 0.9, W);

    // Classic flat putter blade head angled cleanly at foot
    const bx1 = hx + ca * 11, by1 = hy - sa * 11;
    drawLine(hx - ca * 2, hy + sa * 2, bx1, by1, 4.0, K);
    drawLine(hx, hy - 1, bx1, by1 - 1, 1.8, W);
  }

  // Dimpled white golf ball
  function drawBall(bx, by, r, clipBottom) {
    const ri = Math.ceil(r + 1);
    for (let oy = -ri; oy <= ri; oy++) {
      const py = Math.round(by + oy);
      if (clipBottom && py > cupY + 2) continue;
      for (let ox = -ri; ox <= ri; ox++) {
        const d = Math.hypot(ox, oy);
        if (d <= r) {
          const px = Math.round(bx + ox);
          if (d >= r - 1.5) plot(px, py, K);
          else if (ox > r * 0.2 && oy > r * 0.15) plot(px, py, bayer(px, py) < 0.34 ? K : W);
          else if ((ox === 1 && oy === -1) || (ox === -2 && oy === 1)) plot(px, py, bayer(px, py) < 0.5 ? K : W); // subtle dimple
          else plot(px, py, W);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    drawPennant(ph);

    // Putter swing back (t 0..10), crisp tap forward (t 10..13), settle back
    let pAng = 0.16;
    if (t < 10) pAng = 0.16 - Math.sin((t / 10) * Math.PI * 0.5) * 0.32;
    else if (t < 14) pAng = -0.16 + ((t - 10) / 4) * 0.42;
    else if (t < 24) pAng = 0.26 - ((t - 14) / 10) * 0.10;
    drawPutter(pAng);

    // Golf ball trajectory: wait -> roll right -> drop into cup -> celebration burst!
    if (t < 13) {
      drawBall(48, 102, 5.2, false);
    } else if (t < 25) {
      const u = (t - 13) / 12;
      const ease = 1 - Math.pow(1 - u, 1.5);
      const bx = 48 + ease * (cupX - 48);
      const by = 102 - Math.sin(u * Math.PI) * 1.5;
      // Subtle crisp speed lines trailing behind rolling ball
      if (u < 0.7) {
        plot(Math.round(bx - 8), 100, K); plot(Math.round(bx - 12), 100, K);
        plot(Math.round(bx - 9), 103, K);
      }
      drawBall(bx, by, 5.2, false);
    } else if (t < 30) {
      const u = (t - 25) / 5;
      drawBall(cupX, 102 + u * 8, 5.0, true);
    } else if (t >= 42) {
      // Fresh ball softly reappears on tee spot for seamless loop
      const r = 2 + ((t - 42) / 6) * 3.2;
      drawBall(48, 102, r, false);
    }

    // Joyful star burst popping out of cup when ball sinks!
    if (t >= 27 && t <= 39) {
      const u = (t - 27) / 12;
      const sr = Math.round(Math.sin(u * Math.PI) * 7);
      if (sr >= 2) {
        sparkle(cupX - 11, Math.round(92 - u * 16), Math.max(2, sr - 1));
        sparkle(cupX + 12, Math.round(89 - u * 14), sr);
        sparkle(cupX, Math.round(80 - u * 18), Math.max(2, sr - 2));
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return golf_tee_putting_cup_mono;
},
function(){
const accordion_busker_girl_mono = (() => {
  // 蛇腹を奏でる赤い帽子の楽士　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N); // 0 none, 1 white, 2 black

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) {
    return (BAYER[y & 3][x & 3] + 0.5) / 16;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function put(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi > 2 && xi < N - 3 && yi > 2 && yi < N - 3) buf[yi * N + xi] = v;
  }

  function drawCircle(cx, cy, rx, ry, fillFn) {
    const rxi = Math.ceil(rx + 2), ryi = Math.ceil(ry + 2);
    for (let oy = -ryi; oy <= ryi; oy++) {
      for (let ox = -rxi; ox <= rxi; ox++) {
        const d = Math.hypot(ox / rx, oy / ry);
        if (d <= 1.0) {
          const v = fillFn(ox, oy, d);
          if (v) put(Math.round(cx + ox), Math.round(cy + oy), v);
        }
      }
    }
  }

  // Cute crisp 1-bit musical note with bold white halo so it pops over light or dark!
  function drawNote(nx, ny, beamed, phase) {
    const x = Math.round(nx), y = Math.round(ny);
    // White halo behind notes
    const halo = (px, py) => {
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) put(px + ox, py + oy, 1);
    };
    const stampHead = (hx, hy) => {
      for (let oy = -3; oy <= 3; oy++) for (let ox = -4; ox <= 4; ox++) {
        if (Math.hypot(ox / 3.4, oy / 2.6) <= 1.0) halo(hx + ox, hy + oy);
      }
      for (let oy = -2; oy <= 2; oy++) for (let ox = -3; ox <= 3; ox++) {
        if (Math.hypot(ox / 3.2, oy / 2.4) <= 1.0) put(hx + ox, hy + oy, 2);
      }
    };
    const bob = Math.round(Math.sin(phase) * 1.5);
    if (!beamed) {
      // Single eighth note
      for (let j = -13; j <= 0; j++) halo(x + 3, y + j);
      for (let j = 0; j < 6; j++) halo(x + 3 + j, y - 13 + Math.round(j * 0.7));
      stampHead(x, y);
      for (let j = -13; j <= 0; j++) { put(x + 3, y + j, 2); put(x + 2, y + j, 2); }
      for (let j = 0; j < 6; j++) {
        put(x + 3 + j, y - 13 + Math.round(j * 0.7), 2);
        put(x + 3 + j, y - 12 + Math.round(j * 0.7), 2);
      }
    } else {
      // Beamed pair of eighth notes
      for (let j = -13; j <= 0; j++) { halo(x - 3, y + j); halo(x + 8, y + j - 2 + bob); }
      for (let i = -3; i <= 8; i++) halo(x + i, y - 13 + Math.round((i + 3) * (bob - 2) / 11));
      stampHead(x - 6, y);
      stampHead(x + 5, y - 2 + bob);
      for (let j = -13; j <= 0; j++) { put(x - 3, y + j, 2); put(x - 4, y + j, 2); }
      for (let j = -13; j <= 0; j++) { put(x + 8, y + j - 2 + bob, 2); put(x + 7, y + j - 2 + bob, 2); }
      for (let i = -4; i <= 8; i++) {
        const by = y - 13 + Math.round((i + 4) * (bob - 2) / 12);
        put(x + i, by, 2); put(x + i, by + 1, 2); put(x + i, by + 2, 2);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.fill(0);

    const cx = 78;
    // Cheerful rhythmic bounce & accordion bellows stretch twice per 48f loop!
    const stretch = Math.sin(ph * 2); // -1 compressed .. +1 expanded
    const bobY = Math.round(Math.abs(Math.sin(ph * 2)) * -2.8);
    const tilt = Math.round(Math.sin(ph) * 1.4);

    // Legs, white knee-socks & glossy black mary-jane shoes (stationary ground contact!)
    for (const side of [-1, 1]) {
      const lx = cx + side * 12;
      // Legs & white socks
      for (let y = 117; y <= 130; y++) {
        for (let ox = -5; ox <= 5; ox++) {
          const edge = Math.abs(ox) >= 3.6;
          if (edge) put(lx + ox, y, 2);
          else if (y === 121) put(lx + ox, y, 2); // sock cuff stripe
          else put(lx + ox, y, (y > 121 && ox > 1) ? (bayer(lx + ox, y) < 0.25 ? 2 : 1) : 1);
        }
      }
      // Glossy rounded mary-jane shoe
      drawCircle(lx + side * 2, 132, 8.2, 5.2, (ox, oy, d) => {
        if (d >= 0.72) return 2;
        if (oy < -1 && ox * side > -2 && ox * side < 4) return 1; // crisp toe shine!
        return bayer(lx + ox, 132 + oy) < 0.88 ? 2 : 1;
      });
    }

    // Wide flared pleated mid-tone blue skirt (y 96..119 + bobY)
    for (let y = 95; y <= 118; y++) {
      const sy = y + bobY;
      const v = (y - 95) / 23;
      const hw = 17 + v * 15.5;
      const hemWave = Math.cos(((y - 95) / 23) * 0) * 1.5;
      for (let dx = -Math.ceil(hw + 2); dx <= Math.ceil(hw + 2); dx++) {
        const adx = Math.abs(dx);
        if (adx > hw) continue;
        const skirtBot = 118 + bobY + Math.cos((dx / hw) * Math.PI * 3.5) * 1.6 + hemWave;
        if (sy > skirtBot) continue;
        if (adx >= hw - 2.3 || sy >= skirtBot - 2.2) {
          put(cx + dx, sy, 2);
          continue;
        }
        // Rich crisp pleated skirt lighting: white pleat crests vs dark valley lines!
        const pleat = Math.cos((dx / hw) * Math.PI * 3.5);
        if (Math.abs(pleat + 1) < 0.22) put(cx + dx, sy, 2);
        else {
          const dens = clamp(0.46 - pleat * 0.28 + (dx > 0 ? 0.14 : -0.06), 0.14, 0.84);
          put(cx + dx, sy, bayer(cx + dx, sy) < dens ? 2 : 1);
        }
      }
    }

    // White puff-sleeve blouse behind arms & shoulders (y 66..95 + bobY)
    const hy = bobY;
    for (let y = 66; y <= 96; y++) {
      const hw = 17 + Math.sin(((y - 66) / 30) * Math.PI) * 3;
      for (let dx = -Math.ceil(hw + 2); dx <= Math.ceil(hw + 2); dx++) {
        const adx = Math.abs(dx);
        if (adx > hw) continue;
        if (adx >= hw - 2.2 || y === 66) put(cx + dx, y + hy, 2);
        else put(cx + dx, y + hy, bayer(cx + dx, y + hy) < (dx > 6 ? 0.24 : 0.04) ? 2 : 1);
      }
    }
    // Cute rounded Peter-Pan blouse collar & tiny ribbon bow at throat
    drawCircle(cx - 7, 70 + hy, 7.5, 3.8, (ox, oy, d) => d >= 0.72 ? 2 : 1);
    drawCircle(cx + 7, 70 + hy, 7.5, 3.8, (ox, oy, d) => d >= 0.72 ? 2 : 1);
    drawCircle(cx, 71 + hy, 3.2, 2.5, (ox, oy, d) => d >= 0.65 ? 2 : (bayer(cx + ox, 71 + hy + oy) < 0.55 ? 2 : 1));

    // Back bobbed chestnut hair mass framing face
    drawCircle(cx + tilt * 0.5, 50 + hy, 27.5, 22.5, (ox, oy, d) => {
      if (d >= 0.88) return 2;
      if (oy > 16 && Math.abs(ox) < 16) return 2;
      const strand = Math.sin(ox * 0.48);
      if (strand > 0.78) return 2;
      return bayer(cx + ox, 50 + hy + oy) < (ox > 0 ? 0.82 : 0.66) ? 2 : 1;
    });

    // Sweet front-facing round face
    drawCircle(cx + tilt * 0.5, 52 + hy, 20.5, 17.5, (ox, oy, d) => {
      if (d >= 0.88) return 2;
      // Soft blush ovals on cheeks
      const bl = Math.min(Math.hypot((ox + 10.5) / 4.8, (oy - 4) / 2.8), Math.hypot((ox - 10.5) / 4.8, (oy - 4) / 2.8));
      let dens = bl < 1.0 ? (1 - bl) * 0.34 : 0.0;
      if (oy > 12) dens += 0.14;
      return bayer(cx + ox, 52 + hy + oy) < dens ? 2 : 1;
    });

    // Expressive bright eyes with dark iris & white catchlight!
    for (const side of [-1, 1]) {
      const ex = cx + tilt * 0.5 + side * 8;
      const ey = 52 + hy;
      drawCircle(ex, ey, 3.6, 4.3, (ox, oy, d) => 2);
      put(ex - 1, ey - 1, 1); put(ex, ey - 1, 1);
      put(ex - 1, ey, 1);
    }
    // Cheerful little open 'D' smile mouth
    for (let ox = -4; ox <= 4; ox++) {
      const my = 59 + hy + (Math.abs(ox) < 3 ? 1 : 0);
      put(cx + tilt * 0.5 + ox, my, 2);
      if (Math.abs(ox) <= 2) put(cx + tilt * 0.5 + ox, my + 1, 2);
    }

    // Lush bangs draping over forehead with curved manga hair-shine ribbon!
    for (let y = 34; y <= 50; y++) {
      for (let ox = -24; ox <= 24; ox++) {
        const px = cx + tilt * 0.5 + ox;
        const bangsBot = 46 - Math.cos(ox * 0.14) * 2.5 + (Math.abs(ox) > 15 ? (Math.abs(ox) - 15) * 0.9 : 0);
        if (Math.abs(ox) > 22 || y > bangsBot) continue;
        if (y >= bangsBot - 1.8) put(px, y + hy, 2);
        else if (y >= 40 && y <= 42 && Math.abs(ox) < 15 && (Math.abs(ox) % 5 !== 0)) put(px, y + hy, 1); // glossy hair highlight!
        else put(px, y + hy, bayer(px, y + hy) < (ox > 0 ? 0.84 : 0.68) ? 2 : 1);
      }
    }

    // Adorable tilted puffed red beret (y 18..41 + hy)
    const bx = cx - 2 + tilt;
    const by = 28 + hy;
    // Tiny top beret stem nub
    put(bx + 1, by - 12, 2); put(bx + 2, by - 12, 2);
    put(bx + 1, by - 11, 2); put(bx + 2, by - 11, 2);
    put(bx + 1, by - 10, 2);
    drawCircle(bx, by, 26.5, 11.2, (ox, oy, d) => {
      if (d >= 0.84) return 2;
      // Tilted soft brim crease along right-bottom
      if (oy > 6.5 && ox > -18) return 2;
      // Bold crisp white cloth highlight crescent on upper-left puff!
      if (ox < -2 && ox > -18 && oy < -1 && oy > -6.5) return 1;
      // Engraved diagonal wool beret hatching
      const weave = ((ox + oy) % 3 === 0);
      const dens = clamp(0.42 + oy * 0.035 + ox * 0.012 + (weave ? 0.14 : 0), 0.12, 0.86);
      return bayer(bx + ox, by + oy) < dens ? 2 : 1;
    });

    // Puff sleeves & hands tracking the accordion expand/compress smoothly!
    const accHalfW = 24 + Math.round(stretch * 6);
    const accY = 85 + hy;
    for (const side of [-1, 1]) {
      const sx = cx + side * (accHalfW + 3);
      drawCircle(sx, accY - 6, 8.5, 7.5, (ox, oy, d) => {
        if (d >= 0.78) return 2;
        return bayer(sx + ox, accY - 6 + oy) < (side > 0 ? 0.28 : 0.06) ? 2 : 1;
      });
    }

    // Center accordion! Pleated zig-zag black/white bellows expanding & compressing!
    const belW = Math.round(13 + stretch * 5.5);
    const topA = accY - 12, botA = accY + 12;
    for (let y = topA; y <= botA; y++) {
      for (let dx = -belW; dx <= belW; dx++) {
        if (y <= topA + 2 || y >= botA - 2) { put(cx + dx, y, 2); continue; }
        // Razor-sharp alternating pleated accordion folds!
        const foldSpacing = Math.max(2.6, (belW * 2) / 9);
        const fPos = ((dx + belW) / foldSpacing) % 1;
        put(cx + dx, y, fPos < 0.45 ? 2 : 1);
      }
    }

    // Left (buttons) & Right (white piano keys) curved wooden accordion casings!
    for (const side of [-1, 1]) {
      const casingX = cx + side * (belW + 7);
      for (let y = topA - 1; y <= botA + 1; y++) {
        for (let ox = -7; ox <= 7; ox++) {
          const px = casingX + ox;
          const adx = Math.abs(ox);
          if (adx >= 5.5 || y <= topA + 0.5 || y >= botA - 0.5) {
            put(px, y, 2);
            continue;
          }
          if (side === -1) {
            // Left bass button panel
            const btn = (Math.abs(ox + 1) <= 1.2 || Math.abs(ox - 2) <= 1.2) && ((y - topA) % 5 === 3);
            put(px, y, btn ? 1 : (bayer(px, y) < 0.62 ? 2 : 1));
          } else {
            // Right crisp white piano keyboard keys!
            const isKeyStrip = (ox >= -2 && ox <= 4);
            if (isKeyStrip) {
              const keyGap = ((y - topA) % 4 === 0);
              const blackKey = (ox <= 0) && (((y - topA) % 8 === 3) || ((y - topA) % 8 === 4));
              put(px, y, (keyGap || blackKey) ? 2 : 1);
            } else {
              put(px, y, bayer(px, y) < 0.68 ? 2 : 1);
            }
          }
        }
      }
      // Little grasping hands gripping the accordion outer edges
      const handX = casingX + side * 6.5;
      drawCircle(handX, accY + 2, 4.5, 5.2, (ox, oy, d) => d >= 0.68 ? 2 : 1);
    }

    // Joyful floating crisp 1-bit musical notes drifting upward on left and right!
    const n1u = (t % 48) / 48;
    const n2u = ((t + 24) % 48) / 48;
    const n3u = ((t + 12) % 48) / 48;
    if (n1u < 0.92) drawNote(28 + Math.sin(n1u * Math.PI * 2) * 5, 72 - n1u * 46, true, ph * 2);
    if (n2u < 0.92) drawNote(128 + Math.cos(n2u * Math.PI * 2) * 5, 68 - n2u * 44, false, ph * 2 + 1.5);
    if (n3u < 0.85) drawNote(132 + Math.sin(n3u * Math.PI * 2) * 3, 98 - n3u * 38, false, ph * 2 + 3.0);

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return accordion_busker_girl_mono;
},
function(){
const braided_copper_strap_mono = (() => {
  // 編み込み銅線の平たい金属帯　12fps・48コマ
  const N = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0=empty, 1=white, 2=black
  const strandPhase = new Float32Array(N * N); // >=0 on strap braid surface, else -1
  const strandCrest = new Uint8Array(N * N); // 1 when near ridge crest

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Diagonal S-curve centerline from lower-left lug to upper-right lug
  function spine(u) {
    const x = 31 + u * 94 + Math.sin(u * Math.PI * 2) * 3.5;
    const y = 123 - u * 90 - Math.sin(u * Math.PI * 2) * 4.5;
    return [x, y];
  }
  function spineTan(u) {
    const e = 0.002;
    const a = spine(clamp(u - e, 0, 1));
    const b = spine(clamp(u + e, 0, 1));
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    return [dx / l, dy / l];
  }

  // Precompute dense centerline samples for fast projection
  const SAMPLES = 220;
  const spX = new Float32Array(SAMPLES + 1);
  const spY = new Float32Array(SAMPLES + 1);
  const tnX = new Float32Array(SAMPLES + 1);
  const tnY = new Float32Array(SAMPLES + 1);
  for (let i = 0; i <= SAMPLES; i++) {
    const u = i / SAMPLES;
    const p = spine(u), t = spineTan(u);
    spX[i] = p[0]; spY[i] = p[1];
    tnX[i] = t[0]; tnY[i] = t[1];
  }

  function nearestU(px, py) {
    let bestD = Infinity, bestI = 0;
    for (let i = 0; i <= SAMPLES; i++) {
      const dx = px - spX[i], dy = py - spY[i];
      const d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; bestI = i; }
    }
    const i = bestI;
    const vx = px - spX[i], vy = py - spY[i];
    const nx = -tnY[i], ny = tnX[i];
    const side = vx * nx + vy * ny;
    return { u: i / SAMPLES, s: side, d: Math.sqrt(bestD) };
  }

  // Lug geometries (hammered brass terminal tabs at both ends)
  function evalLug(px, py, cx, cy, dir) {
    // dir = -1 lower-left, +1 upper-right
    const ux = 0.72 * dir, uy = -0.69 * dir;
    const nx = -uy, ny = ux;
    const rx = px - cx, ry = py - cy;
    const a = rx * ux + ry * uy;
    const b = rx * nx + ry * ny;
    // Rounded tab extending outward along a in [-6, 16], half-width tapering smoothly
    const holeX = cx + ux * 8.5, holeY = cy + uy * 8.5;
    const holeDist = Math.hypot(px - holeX, py - holeY);
    const bodyDist = Math.hypot(Math.max(0, Math.abs(a - 5) - 7), b * 0.92);
    const ferrule = a >= -12 && a <= -1 && Math.abs(b) <= 18.5;
    const inTab = bodyDist <= 13.5 && a >= -6;
    return { inTab, ferrule, holeDist, a, b, bodyDist };
  }

  const lug0 = spine(0.05);
  const lug1 = spine(0.95);

  const maskTop = new Uint8Array(N * N);
  const maskBot = new Uint8Array(N * N);
  strandPhase.fill(-1);

  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const idx = y * N + x;
      const g = nearestU(x, y);
      const l0 = evalLug(x, y, lug0[0], lug0[1], -1);
      const l1 = evalLug(x, y, lug1[0], lug1[1], 1);

      // Transparent bolt holes through lugs
      if ((l0.inTab && l0.holeDist < 4.5) || (l1.inTab && l1.holeDist < 4.5)) {
        continue;
      }

      // Main braided belt surface
      const onBelt = g.u >= 0.06 && g.u <= 0.94 && Math.abs(g.s) <= 18.5;
      // Slight 3D underside edge thickness shifted down-right
      const gOff = nearestU(x - 4.5, y - 5.5);
      const onEdge = gOff.u >= 0.06 && gOff.u <= 0.94 && Math.abs(gOff.s) <= 18.5;

      // Lug tabs shifted slightly for thickness
      const l0e = evalLug(x - 3.5, y - 4.0, lug0[0], lug0[1], -1);
      const l1e = evalLug(x - 3.5, y - 4.0, lug1[0], lug1[1], 1);
      const onLug = l0.inTab || l0.ferrule || l1.inTab || l1.ferrule;
      const onLugEdge = (l0e.inTab && l0e.holeDist >= 4.5) || l0e.ferrule ||
                        (l1e.inTab && l1e.holeDist >= 4.5) || l1e.ferrule;

      if (onBelt || onLug) maskTop[idx] = 1;
      else if (onEdge || onLugEdge) maskBot[idx] = 1;
    }
  }

  // Fill shading + crisp 2-3px ink contours
  function nearEmpty(mask, x, y, r) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy > r * r + 0.5) continue;
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= N || ny >= N || (!maskTop[ny * N + nx] && !maskBot[ny * N + nx])) {
          return true;
        }
      }
    }
    return false;
  }

  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const idx = y * N + x;
      if (!maskTop[idx] && !maskBot[idx]) continue;

      const g = nearestU(x, y);
      const l0 = evalLug(x, y, lug0[0], lug0[1], -1);
      const l1 = evalLug(x, y, lug1[0], lug1[1], 1);

      // Bold outer ink silhouette contour (2.5-3px)
      const isOuter = nearEmpty(maskTop, x, y, y > 82 ? 3 : 2);
      if (isOuter) {
        base[idx] = 2;
        continue;
      }

      // Underside thickness lip: heavy dark woodcut cross-hatching
      if (!maskTop[idx] && maskBot[idx]) {
        const hatch = ((x + y) % 3 === 0) || ((x - y) % 5 === 0);
        base[idx] = (hatch || bayer(x, y) < 0.72) ? 2 : 1;
        continue;
      }

      // Terminal lug rendering
      if (l0.inTab || l0.ferrule || l1.inTab || l1.ferrule) {
        const lug = (l0.inTab || l0.ferrule) ? l0 : l1;
        // Hole ink bezel ring
        if (lug.holeDist < 7.2) {
          base[idx] = lug.holeDist < 6.1 ? 2 : 1;
          continue;
        }
        // Crimp ferrule band separating lug from braided mesh
        if (lug.ferrule) {
          const edgeCol = lug.a > -2.5 || lug.a < -10.5;
          if (edgeCol) {
            base[idx] = 2;
          } else {
            const rib = Math.sin(lug.b * 0.85) > 0.25;
            const rivet = Math.abs(lug.a + 6.5) < 2.3 && Math.abs(Math.abs(lug.b) - 8) < 2.3;
            if (rivet) {
              base[idx] = (lug.a + 6.5 < -0.5 && lug.b < 0) ? 1 : 2;
            } else {
              const lit = 0.72 - lug.b * 0.025 + (rib ? 0.14 : -0.18);
              base[idx] = bayer(x, y) < lit ? 1 : 2;
            }
          }
          continue;
        }
        // Hammered flat lug tab: light upper-left, darker bevel lower-right
        const edgeRim = lug.bodyDist > 11.4;
        if (edgeRim) {
          base[idx] = 2;
        } else {
          const lit = 0.78 - lug.b * 0.025 - (lug.a - 5) * 0.015;
          // Crisp small specular glint slash
          const spec = Math.abs(lug.b + 4.5) < 2.0 && lug.a > 0 && lug.a < 10;
          base[idx] = spec ? 1 : (bayer(x, y) < clamp(lit, 0.18, 0.96) ? 1 : 2);
        }
        continue;
      }

      // Main braided copper mesh surface: interlocking diagonal herringbone strands!
      const u = g.u;
      const v = g.s / 18.5; // [-1, 1] across strap width
      // Outer seam dark edge piping
      if (Math.abs(v) > 0.90) {
        base[idx] = 2;
        continue;
      }
      // Two opposing diagonal ribbon families
      const p1 = u * 16.5 + v * 3.1;
      const p2 = u * 16.5 - v * 3.1;
      const f1 = p1 - Math.floor(p1);
      const f2 = p2 - Math.floor(p2);
      const c1 = Math.floor(p1);
      const c2 = Math.floor(p2);
      // Alternating over/under weave!
      const over1 = ((c1 + c2) & 1) === 0;
      const activeF = over1 ? f1 : f2;
      const crossF = over1 ? f2 : f1;

      // Dark engraved groove separating neighboring strands
      const distGroove = Math.min(activeF, 1 - activeF);
      const crossGroove = Math.min(crossF, 1 - crossF);
      if (distGroove < 0.095) {
        base[idx] = 2;
        continue;
      }
      // Subtle under-shadow where crossing ribbon dives underneath
      const diveShadow = crossGroove < 0.19 ? (0.19 - crossGroove) * 2.1 : 0;

      // Cylindrical rounded profile of each copper wire bundle
      const arch = Math.sin(activeF * Math.PI);
      // Overall lighting across flat strap: upper-left edge brighter, lower-right darker
      const globalLit = 0.56 - v * 0.25 + (over1 ? 0.08 : -0.05);
      // Fine parallel micro-wires along each braided bundle (3 thin strands!)
      const microWire = Math.sin(activeF * Math.PI * 6) * 0.10;
      const lum = clamp(globalLit * 0.55 + arch * 0.52 + microWire - diveShadow, 0.04, 0.98);

      base[idx] = bayer(x, y) < lum ? 1 : 2;
      strandPhase[idx] = u;
      if (arch > 0.72 && diveShadow < 0.08) strandCrest[idx] = 1;
    }
  }

  // Crisp 1-bit diamond sparkle star helper
  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) out[yi * N + xi] = col;
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    // Black halo for crisp contrast over both light & dark weaves
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK);
      plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK);
      plot(cx + 1, cy + i, BLACK);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE);
      plot(cx, cy + i, WHITE);
    }
    plot(cx, cy, WHITE);
    plot(cx - 1, cy, WHITE);
    plot(cx + 1, cy, WHITE);
    plot(cx, cy - 1, WHITE);
    plot(cx, cy + 1, WHITE);
  }
  function pulse(t, a, b, c, d) {
    const wrap = ((t % 48) + 48) % 48;
    return Math.max(0, Math.min(1, (wrap - a) / (b - a), (d - wrap) / (d - c)));
  }

  const stars = [
    [118, 36, 4],
    [94, 62, 16],
    [62, 92, 28],
    [35, 118, 38]
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    // Two overlapping bright shimmer waves traveling smoothly up the copper braid
    const wavePos = (t / 48) * 1.35 - 0.175;
    for (let i = 0; i < base.length; i++) {
      const b = base[i];
      if (!b) {
        out[i] = 0;
        continue;
      }
      if (strandCrest[i]) {
        const u = strandPhase[i];
        const d1 = Math.abs(u - wavePos);
        const d2 = Math.abs(u - (wavePos - 0.65));
        if (d1 < 0.085 || d2 < 0.065) {
          out[i] = WHITE;
          continue;
        }
      }
      out[i] = b === 2 ? BLACK : WHITE;
    }

    for (const [sx, sy, lag] of stars) {
      const p = pulse(t - lag, 0, 3, 5, 10);
      sparkle(sx, sy, Math.round(7 * p));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return braided_copper_strap_mono;
},
function(){
const garden_bulb_planter_mono = (() => {
  // 球根を植える円筒形の穴掘り器　12fps・48コマ
  const N = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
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
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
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
  function roundRect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i, 0, i - (w - 1 - r));
        const dy = Math.max(r - j, 0, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + 0.5) px(x + i, y + j, c);
      }
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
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
      else rect(Math.round(x - w / 2 + 0.5), Math.round(y - w / 2 + 0.5), w, w, c);
    }
  }
  function part(draw, edge = BLACK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(t, bx0 - t), xEnd = Math.min(N - 1 - t, bx1 + t);
    const yStart = Math.max(t, by0 - t), yEnd = Math.min(N - 1 - t, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6 && temp[(y + dy) * N + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy);
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, WHITE); px(cx, cy + i, WHITE); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, WHITE);
    }, BLACK, 1);
  }

  function render(t) {
    const ang = (t / 48) * Math.PI * 2;
    const bobY = Math.round(Math.sin(ang) * 4);
    const twist = Math.sin(ang * 2) * 0.22; // gentle twisting angle
    const cx = 78;
    const barrelTop = 58 + bobY;
    const barrelBot = 123 + bobY;
    const barrelHW = 29;

    // 1. Back rim of serrated steel cylinder (visible through tooth gaps)
    part(() => {
      oval(cx, barrelBot + 2, barrelHW, 9, (x, y) => {
        const u = (x - cx) / barrelHW;
        const hatch = ((x + y) % 3 === 0);
        return (hatch || bayer(x, y) < 0.78 - u * 0.12) ? BLACK : WHITE;
      });
    }, BLACK, 2);

    // 2. Dark curved side release lever / latch sticking out to the right
    part(() => {
      const lx = cx + barrelHW - 2;
      const ly = barrelTop + 6;
      roundRect(lx, ly + 4, 15, 16, 4, (x, y) => {
        const v = (y - (ly + 4)) / 16;
        const ridge = (y - ly) % 4 === 0 && x > lx + 4;
        return ridge ? BLACK : (bayer(x, y) < 0.28 - v * 0.15 ? WHITE : BLACK);
      });
      // Connecting hinge tab
      rect(lx - 4, ly + 8, 8, 8, BLACK);
    }, BLACK, 2);

    // 3. Top opening back crescent inside the steel barrel
    part(() => {
      oval(cx, barrelTop, barrelHW, 10, (x, y) => {
        const u = (x - cx) / barrelHW;
        const v = (y - barrelTop) / 10;
        if (v < -0.15) return bayer(x, y) < 0.35 + u * 0.2 ? BLACK : WHITE;
        return bayer(x, y) < 0.85 ? BLACK : WHITE;
      });
    }, BLACK, 2);

    // 4. Main vertical cylindrical silver steel barrel + serrated sawtooth bottom!
    part(() => {
      // Main body rectangle with curved top/bottom meniscus
      const left = cx - barrelHW;
      const right = cx + barrelHW;
      for (let y = barrelTop; y <= barrelBot + 12; y++) {
        for (let x = left; x <= right; x++) {
          const u = (x - cx) / barrelHW; // -1..1
          const topY = barrelTop + Math.sqrt(Math.max(0, 1 - u * u)) * 9;
          // Serrated saw teeth following elliptical bottom curve
          const phase = (Math.asin(clamp(u, -1, 1)) + Math.PI / 2) / Math.PI; // 0..1
          const toothCoord = (phase * 7.5 + twist) % 1;
          const tFrac = toothCoord < 0 ? toothCoord + 1 : toothCoord;
          const toothLen = (1 - Math.abs(tFrac * 2 - 1)) * 10.5;
          const baseBotY = barrelBot + Math.sqrt(Math.max(0, 1 - u * u)) * 7;
          if (y < topY || y > baseBotY + toothLen) continue;

          // Brushed chrome vertical tonal ramp with crisp specular & dark mirror stripe
          const specU = u + 0.38 - twist * 0.35;
          let lum;
          if (Math.abs(specU) < 0.14) lum = 0.98; // pure white specular ribbon
          else if (u > 0.12 && u < 0.36) lum = 0.18; // classic chrome dark reflection band
          else if (u >= 0.36) lum = 0.45 + (1 - u) * 0.22; // crisp reflected edge light
          else lum = 0.72 - Math.abs(u + 0.38) * 0.52;

          // Top lip collar shadow line
          if (y < topY + 3.2) lum = 0.95;
          else if (y < topY + 5.6) lum = 0.18;
          // Subtle engraved vertical split seam
          if (Math.abs(u - 0.62 - twist * 0.2) < 0.04) lum = 0.08;
          // Bevel contrast along triangular teeth
          if (y > baseBotY - 1.0) {
            const slope = tFrac < 0.5 ? 0.28 : -0.35;
            lum = clamp(lum + slope, 0.05, 0.98);
            if (y > baseBotY + toothLen - 1.8) lum = 0.05;
          }
          // Fine horizontal brushed metal streaks
          if ((y % 7 === 0) && u > -0.2 && u < 0.5) lum -= 0.12;
          // Slight vertical cylinder shading near bottom
          if (y > baseBotY - 9 && y <= baseBotY) lum -= 0.10;

          px(x, y, bayer(x, y) < clamp(lum, 0.03, 0.98) ? WHITE : BLACK);
        }
      }

      // Crisp engraved depth scale ticks & recessed ruler strip near front-center
      const scaleX = Math.round(cx + 3 + twist * 14);
      line(scaleX, barrelTop + 17, scaleX, barrelBot - 4, BLACK, 2);
      for (let i = 0; i < 6; i++) {
        const ty = barrelTop + 19 + i * 9;
        const len = i % 2 === 0 ? 10 : 6;
        line(scaleX - len, ty, scaleX, ty, BLACK, 2);
        // Tiny crisp white tick underline highlight
        line(scaleX - len, ty + 2, scaleX - 1, ty + 2, WHITE, 1);
      }

      // Animated traveling light sheen bar across chrome barrel
      const sheenU = ((t / 48) * 2.2 - 1.1);
      for (let y = barrelTop + 10; y < barrelBot; y++) {
        const sx = Math.round(cx + sheenU * barrelHW * 0.85);
        if (Math.abs(sx - cx) < barrelHW - 4 && (y % 2 === 0 || Math.abs(sheenU) < 0.6)) {
          px(sx, y, WHITE);
          px(sx + 1, y, WHITE);
        }
      }
    }, BLACK, 3);

    // 5. Chrome vertical neck shaft & arched steel collar connecting T-handle to barrel
    part(() => {
      // Curved mounting yoke arch gripping the rim
      oval(cx, barrelTop - 4, 15, 11, (x, y) => {
        const u = (x - cx) / 15;
        return bayer(x, y) < (u < -0.15 ? 0.92 : u < 0.45 ? 0.42 : 0.18) ? WHITE : BLACK;
      });
      // Center vertical neck post
      roundRect(cx - 8, 30 + bobY, 16, 26, 3, (x, y) => {
        const u = (x - cx) / 8;
        return bayer(x, y) < (u < -0.25 ? 0.95 : u < 0.25 ? 0.62 : 0.22) ? WHITE : BLACK;
      });
      // Collar rings
      rect(cx - 10, 48 + bobY, 20, 4, WHITE);
      rect(cx - 10, 52 + bobY, 20, 2, BLACK);
      // Center bolt/rivet head
      oval(cx, barrelTop - 2, 4, 4, WHITE);
      px(cx + 1, barrelTop - 1, BLACK);
    }, BLACK, 2);

    // 6. Wide ergonomic rounded green T-handle (rich stippled matte woodcut shade!)
    part(() => {
      const hy = 18 + bobY;
      const hw = 37;
      // Central socket bulb
      oval(cx, hy + 12, 12, 9, (x, y) => {
        const u = (x - cx) / 12;
        return bayer(x, y) < 0.52 - u * 0.32 ? WHITE : BLACK;
      });
      // Main rounded horizontal grip bar
      roundRect(cx - hw, hy, hw * 2, 17, 8, (x, y) => {
        const u = (x - cx) / hw;
        const v = (y - hy) / 17;
        // Upper white sunlit highlight crest + crisp matte stippled midtone body + dark belly
        let lum = 0.66 - v * 0.58 - Math.abs(u) * 0.14;
        if (v < 0.26 && Math.abs(u) < 0.85) lum = 0.94;
        if (v > 0.72) lum -= 0.22;
        // Molded ergonomic grip seam ribs near outer ends
        if (Math.abs(Math.abs(u) - 0.68) < 0.045 && v > 0.25 && v < 0.85) lum = 0.10;
        // Subtle horizontal mold line
        if (Math.abs(v - 0.50) < 0.06 && Math.abs(u) < 0.52) lum -= 0.18;
        return bayer(x, y) < clamp(lum, 0.06, 0.98) ? WHITE : BLACK;
      });
      // Crisp end cap highlights
      oval(cx - hw + 8, hy + 8, 3, 4, WHITE);
      oval(cx + hw - 8, hy + 8, 3, 4, (x, y) => bayer(x, y) < 0.35 ? WHITE : BLACK);
    }, BLACK, 3);

    // 7. Crisp falling soil specks flicked away from bottom teeth
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 16) % 48) / 48;
      if (p < 0.42) {
        const q = p / 0.42;
        const dir = i === 1 ? 1 : -1;
        const sx = cx + dir * (16 + q * 22);
        const sy = barrelBot + 6 + Math.sin(q * Math.PI) * -6 + q * 11;
        oval(sx, sy, 2, 2, BLACK);
        px(sx - 1, sy - 1, WHITE);
      }
    }

    // 8. Glinting chrome sparkle near upper barrel rim
    const spPhase = Math.max(0, 1 - Math.abs(((t + 6) % 48) - 12) / 6);
    if (spPhase > 0.25) sparkle(cx - 18, barrelTop + 20, Math.round(spPhase * 6));
  }

  return function(frame = 0) {
    main.fill(0);
    render(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return garden_bulb_planter_mono;
},
function(){
const dental_explorer_probe_mono = (() => {
  // 歯間を整える歯科用探針　12fps・48コマ
  const N = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    const qx = ax + dx * t, qy = ay + dy * t;
    return { d: Math.hypot(px - qx, py - qy), t, nx: (px - qx), ny: (py - qy) };
  }

  // Build centerline polyline of double-ended dental explorer in local coords
  // Handle runs along X axis centered at (0,0), total span ~148px along 45deg -> ~106..126px bbox!
  const hookLow = [
    [-34, 0], [-48, 0.5], [-59, 2.5], [-66, 7], [-68, 13], [-64, 19], [-57, 21.5], [-50, 19.5]
  ];
  const hookHigh = [
    [34, 0], [48, -0.5], [59, -2.5], [66, -7.5], [68, -14], [64, -20.5], [56.5, -22.5], [50, -20]
  ];
  const lowRad = [4.8, 3.6, 2.8, 2.3, 1.9, 1.5, 1.1, 0.55];
  const highRad = [4.8, 3.6, 2.8, 2.3, 1.9, 1.5, 1.1, 0.55];

  function evalProbe(lx, ly) {
    // Handle segment [-34, 34]
    if (lx >= -35 && lx <= 35) {
      const taper = Math.abs(lx) > 25 ? (Math.abs(lx) - 25) / 10 : 0;
      const hw = 7.4 - taper * 2.5;
      if (Math.abs(ly) <= hw) {
        return { part: 1, s: lx, v: ly / hw, hw };
      }
    }
    // Check lower curved explorer hook (only when near left end)
    let best = null;
    if (lx < -31) {
      for (let i = 0; i < hookLow.length - 1; i++) {
        const a = hookLow[i], b = hookLow[i + 1];
        const hit = distSeg(lx, ly, a[0], a[1], b[0], b[1]);
        const r = lowRad[i] + (lowRad[i + 1] - lowRad[i]) * hit.t;
        if (hit.d <= r) {
          const s = -34 - (i + hit.t) * 5.2;
          if (!best || hit.d < best.d) best = { part: 2, s, v: hit.ny / (r || 1), d: hit.d, r };
        }
      }
      return best;
    }
    // Check upper curved explorer hook (only when near right end)
    if (lx > 31) {
      for (let i = 0; i < hookHigh.length - 1; i++) {
        const a = hookHigh[i], b = hookHigh[i + 1];
        const hit = distSeg(lx, ly, a[0], a[1], b[0], b[1]);
        const r = highRad[i] + (highRad[i + 1] - highRad[i]) * hit.t;
        if (hit.d <= r) {
          const s = 34 + (i + hit.t) * 5.2;
          if (!best || hit.d < best.d) best = { part: 3, s, v: hit.ny / (r || 1), d: hit.d, r };
        }
      }
    }
    return best;
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < N - 2 && yi >= 2 && yi < N - 2) out[yi * N + xi] = col;
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK);
      plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK);
      plot(cx + 1, cy + i, BLACK);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE);
      plot(cx, cy + i, WHITE);
    }
    plot(cx, cy, WHITE);
    plot(cx - 1, cy, WHITE);
    plot(cx + 1, cy, WHITE);
    plot(cx, cy - 1, WHITE);
    plot(cx, cy + 1, WHITE);
  }

  const lumBuf = new Uint8Array(N * N);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    // Gentle clinical rocking tilt around center
    const angle = -Math.PI / 4 + Math.sin(phase) * 0.085;
    const cosA = Math.cos(angle), sinA = Math.sin(angle);
    const sheenPos = -76 + ((t / 48) * 158); // specular gleam sweeps along probe

    mask.fill(0);
    lumBuf.fill(0);

    // Fast pre-rotated scan: step only along probe's diagonal strip, zero wasted pixels!
    // (Wait: precompute bounding coords in 1px steps along local space? Even faster: tight x/y band!)
    for (let y = 12; y < N - 12; y++) {
      const dy = y - 78;
      // Rotate inverse bound: along -45deg diagonal, |x + y - 156| <= 36 covers the whole tool!
      const xMin = Math.max(12, Math.floor(156 - y - 42));
      const xMax = Math.min(N - 12, Math.ceil(156 - y + 42));
      const row = y * N;
      for (let x = xMin; x <= xMax; x++) {
        const dx = x - 78;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (Math.abs(lx) > 74 || Math.abs(ly) > 25) continue;

        const info = evalProbe(lx, ly);
        if (!info) continue;
        const idx = row + x;
        mask[idx] = 1;

        // Determine pure 1-bit tonal ink vs paper highlight
        const glint = Math.abs(info.s - sheenPos) < 9.5;
        if (info.part === 1) {
          // Octagonal stainless steel handle with dark central ribbed grip sleeve
          const s = info.s;
          const v = info.v; // -1 (top-left lit) .. +1 (bottom-right dark)
          if (Math.abs(s) < 10.5) {
            // Central silicone/teal grip band: rich cross-hatched dark midtone + end collar rings
            if (Math.abs(Math.abs(s) - 10.0) < 1.2) {
              lumBuf[idx] = v < 0 ? 1 : 2;
            } else {
              const knurl = ((Math.floor((s + ly) * 0.9) & 1) === 0);
              const lum = (0.34 - v * 0.25) + (knurl ? -0.10 : 0.14);
              lumBuf[idx] = bayer(x, y) < clamp(lum, 0.05, 0.9) ? 1 : 2;
            }
          } else {
            // Machined knurled steel flanks with sharp chrome facets!
            let lum;
            if (v < -0.30 && v > -0.78) lum = 0.96; // crisp bright chrome facet
            else if (v >= -0.30 && v < 0.22) lum = 0.62;
            else if (v >= 0.22 && v < 0.65) lum = 0.18; // dark steel reflection stripe
            else lum = 0.42; // underside rim bounce light

            // Raised collar rings near grip ends & taper shoulders
            if (Math.abs(Math.abs(s) - 13.5) < 1.2 || Math.abs(Math.abs(s) - 24.5) < 1.1) {
              lum = v < 0.1 ? 0.95 : 0.08;
            } else if (Math.abs(s) > 14 && Math.abs(s) < 24) {
              // Fine engraved cross-hatching knurl lines
              const hatch1 = Math.abs(((s * 0.72 + ly * 0.72) % 3.2)) < 0.85;
              const hatch2 = Math.abs(((s * 0.72 - ly * 0.72) % 3.2)) < 0.85;
              if (hatch1 || hatch2) lum -= 0.34;
            }
            if (glint && v < 0.45) lum = 0.99;
            lumBuf[idx] = bayer(x, y) < clamp(lum, 0.04, 0.98) ? 1 : 2;
          }
        } else {
          // Curved tapering stainless explorer shanks & fine curved hooks
          const v = info.v;
          let lum = v < 0.05 ? 0.95 : 0.22;
          if (glint) lum = 0.99;
          // Crisp ring joint where shank joins handle
          if (Math.abs(Math.abs(info.s) - 35) < 1.6) lum = 0.1;
          lumBuf[idx] = bayer(x, y) < lum ? 1 : 2;
        }
      }
    }

    // Fast contour pass: clear output, dilate 2px ink ONLY from boundary pixels of mask!
    out.fill(0);
    for (let y = 12; y < N - 12; y++) {
      const xMin = Math.max(12, Math.floor(156 - y - 42));
      const xMax = Math.min(N - 12, Math.ceil(156 - y + 42));
      const row = y * N;
      for (let x = xMin; x <= xMax; x++) {
        const idx = row + x;
        if (!mask[idx]) continue;
        out[idx] = lumBuf[idx] === 2 ? BLACK : WHITE;
        // Skip interior pixels surrounded by 4 mask neighbors
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - N] && mask[idx + N]) continue;
        for (let dy = -2; dy <= 2; dy++) {
          const er = (y + dy) * N;
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 5) {
              const ni = er + x + dx;
              if (!mask[ni]) out[ni] = BLACK;
            }
          }
        }
      }
    }

    // Clean crisp sparkle star near upper hooked tip and subtle secondary glint at lower hook
    const tipX = 78 + 58 * cosA - (-20) * sinA;
    const tipY = 78 + 58 * sinA + (-20) * cosA;
    const p1 = Math.max(0, Math.min(1, 1 - Math.abs(t - 18) / 8));
    if (p1 > 0.25) sparkle(tipX + 6, tipY - 2, Math.round(9 * p1));

    const lowX = 78 + (-56) * cosA - 18 * sinA;
    const lowY = 78 + (-56) * sinA + 18 * cosA;
    const p2 = Math.max(0, Math.min(1, 1 - Math.abs(((t + 24) % 48) - 18) / 7));
    if (p2 > 0.3) sparkle(lowX - 4, lowY + 3, Math.round(6 * p2));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dental_explorer_probe_mono;
},
function(){
const banksia_cone_blossom_mono = (() => {
  // 黄金のブラシ花咲くバンクシア　12fps・48コマ
  const N = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const coneMask = new Uint8Array(N * N);
  const coneY = new Uint8Array(N * N);
  const coneX = new Uint8Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - w / 2 + 0.5), Math.round(y - w / 2 + 0.5), w, w, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = BLACK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(t, bx0 - t), xEnd = Math.min(N - 1 - t, bx1 + t);
    const yStart = Math.max(t, by0 - t), yEnd = Math.min(N - 1 - t, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6 && temp[(y + dy) * N + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Serrated sawtooth banksia leaf builder with crisp central midrib and dark stippled woodcut shade
  function drawBanksiaLeaf(ox, oy, angleDeg, len, halfW, teeth, flipLight) {
    const a = (angleDeg * Math.PI) / 180;
    const ux = Math.cos(a), uy = Math.sin(a);
    const nx = -uy, ny = ux;
    const leftPts = [], rightPts = [];
    for (let i = 0; i <= teeth * 2; i++) {
      const f = i / (teeth * 2);
      const env = Math.sin(Math.pow(f, 0.72) * Math.PI);
      const isPeak = (i % 2 === 1) && i > 0 && i < teeth * 2;
      const w = halfW * env * (isPeak ? 1.24 : 0.74);
      const pL = [ox + ux * (f * len) + nx * w, oy + uy * (f * len) + ny * w];
      const pR = [ox + ux * (f * len) - nx * w, oy + uy * (f * len) - ny * w];
      leftPts.push(pL);
      rightPts.push(pR);
    }
    const outline = leftPts.concat(rightPts.slice().reverse());
    part(() => {
      poly(outline, (x, y) => {
        const rx = x - ox, ry = y - oy;
        const s = rx * ux + ry * uy;
        const d = rx * nx + ry * ny;
        const litSide = flipLight ? -d : d;
        // Rich dark woodcut banksia leaf tone with lighter sunlit upper flank
        let lum = 0.24 + (litSide > 0 ? 0.26 : -0.06) * (1 - s / len * 0.4);
        // Fine diagonal lateral vein grooves
        const vein = Math.abs(((s * 0.7 - Math.abs(d) * 0.9) % 7.5)) < 1.1;
        if (vein) lum += 0.26;
        // Crisp midrib shadow lip
        if (Math.abs(d) < 2.3) lum = 0.08;
        return bayer(x, y) < clamp(lum, 0.05, 0.85) ? WHITE : BLACK;
      });
      // Bold crisp white central midrib line running from stem to leaf tip
      line(ox + ux * 3, oy + uy * 3, ox + ux * (len - 5), oy + uy * (len - 5), WHITE, 2);
      // Darker midrib bottom ink shadow
      line(ox + ux * 4 + nx * -1.4, oy + uy * 4 + ny * -1.4,
           ox + ux * (len - 6) + nx * -1.4, oy + uy * (len - 6) + ny * -1.4, BLACK, 1);
    }, BLACK, 2);
  }

  // Build static base scene (leaves + woody stem + tufted golden bottlebrush cone)
  const cx = 78;

  // Back flanking sawtooth leaves
  drawBanksiaLeaf(cx - 8, 92, -162, 54, 10, 5, false);
  drawBanksiaLeaf(cx + 8, 92, -18, 54, 10, 5, true);

  // Thick central woody flower stalk
  part(() => {
    poly([[cx - 7, 88], [cx + 7, 88], [cx + 6, 134], [cx - 6, 134]], (x, y) => {
      const u = (x - cx) / 7;
      const bark = ((y + Math.floor(hash2(x, 0) * 3)) % 5 === 0);
      return (bark || bayer(x, y) < 0.26 + (u < -0.2 ? 0.34 : 0)) ? WHITE : BLACK;
    });
  }, BLACK, 2);

  // Main cylindrical golden bottlebrush cone blossom
  part(() => {
    const cyTop = 21, cyBot = 95, coneHW = 22;
    for (let y = 14; y <= 102; y++) {
      for (let x = 44; x <= 112; x++) {
        // Capsule-shaped floral core
        const capY = clamp(y, cyTop + 18, cyBot - 16);
        const rx = coneHW;
        const ry = y < cyTop + 18 ? 19 : (y > cyBot - 16 ? 17 : 19);
        const dx = (x - cx) / rx;
        const dy = (y - capY) / ry;
        const dist = Math.hypot(dx, dy);

        // Radiating spiky golden brush bristles poking smoothly around silhouette!
        const ang = Math.atan2(dy, dx);
        const spike = 0.24 * Math.pow(Math.abs(Math.sin(ang * 19 + y * 0.14)), 1.7) +
                      0.10 * hash2(Math.round(ang * 12), Math.floor(y / 3));
        if (dist > 1.0 + spike) continue;

        // Horizontal/curved cylindrical lighting (radiant golden top-left, airy stippled shadow right/bottom)
        const u = clamp(dx, -1, 1);
        const v = clamp((y - cyTop) / (cyBot - cyTop), 0, 1);
        let lum = 0.80 - u * 0.28 - v * 0.14;
        // Soft backlit white halo tips along outer sunlit left & top stamens
        if (dist > 0.90) {
          lum = (u < 0.35 || v < 0.35) ? 0.95 : 0.56;
          // Crisp dark hairline separator between radiating bristle tufts
          if (Math.sin(ang * 19 + y * 0.14) < -0.78) lum = 0.12;
        } else {
          // Spiral phyllotaxis lattice of tiny flower bracts & radiating stamen clusters!
          const sp1 = Math.sin((dx * 5.2 + v * 12.5) * Math.PI);
          const sp2 = Math.sin((-dx * 5.2 + v * 12.5) * Math.PI);
          const floret = sp1 * sp2;
          if (floret > 0.42) {
            lum += 0.22; // bright yellow stamen tip tuft
          } else if (floret < -0.45) {
            lum -= 0.26; // crisp inner bract dimple between florets
          }
          // Fine horizontal bristle strokes inside cone
          if (Math.abs((y % 4) - 1) === 0 && hash2(x, y) > 0.52) lum -= 0.14;
        }

        const isWhite = bayer(x, y) < clamp(lum, 0.04, 0.97);
        px(x, y, isWhite ? WHITE : BLACK);

        const idx = y * N + x;
        if (dist < 1.02 && lum > 0.45) {
          coneMask[idx] = 1;
          coneX[idx] = x;
          coneY[idx] = y;
        }
      }
    }
  }, BLACK, 3);

  // Foreground spreading sawtooth banksia leaves framing base
  drawBanksiaLeaf(cx - 5, 96, 146, 58, 12, 5, false);
  drawBanksiaLeaf(cx + 5, 96, 34, 58, 12, 5, true);
  drawBanksiaLeaf(cx - 2, 102, 118, 42, 10, 4, false);
  drawBanksiaLeaf(cx + 2, 102, 62, 42, 10, 4, true);

  // Crisp woodcut sparkle star
  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 1 && xi < N - 1 && yi >= 1 && yi < N - 1) out[yi * N + xi] = col;
  }
  function sparkle(sx, sy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(sx + i, sy - 1, BLACK);
      plot(sx + i, sy + 1, BLACK);
      plot(sx - 1, sy + i, BLACK);
      plot(sx + 1, sy + i, BLACK);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) plot(sx + dx, sy + dy, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(sx + i, sy, WHITE);
      plot(sx, sy + i, WHITE);
    }
    plot(sx, sy, WHITE);
    plot(sx - 1, sy, WHITE);
    plot(sx + 1, sy, WHITE);
    plot(sx, sy - 1, WHITE);
    plot(sx, sy + 1, WHITE);
  }
  function pulse(t, a, b, c, d) {
    const wrap = ((t % 48) + 48) % 48;
    return Math.max(0, Math.min(1, (wrap - a) / (b - a), (d - wrap) / (d - c)));
  }

  const twinkles = [
    [64, 34, 2],
    [90, 45, 13],
    [62, 66, 24],
    [87, 78, 35]
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    out.set(main);

    // Sequential sunlit shimmer wave sweeping upward across golden stamens!
    const waveY = 98 - (t / 48) * 90;
    for (let i = 0; i < coneMask.length; i++) {
      if (coneMask[i]) {
        const dy = Math.abs(coneY[i] - waveY);
        if (dy < 6.5 && ((coneX[i] + coneY[i]) & 1) === 0) {
          out[i] = WHITE;
        }
      }
    }

    for (const [sx, sy, lag] of twinkles) {
      const p = pulse(t - lag, 0, 3, 5, 10);
      sparkle(sx, sy, Math.round(7 * p));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return banksia_cone_blossom_mono;
},
function(){
const magnet_table_hockey_mono = (() => {
  // 磁石で弾く卓上ミニ対戦盤　12fps・48コマ
  const N = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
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
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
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
      else rect(Math.round(x - w / 2 + 0.5), Math.round(y - w / 2 + 0.5), w, w, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let prev = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const q = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(prev[0], prev[1], q[0], q[1], c, w);
      prev = q;
    }
  }
  function part(draw, edge = BLACK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(t, bx0 - t), xEnd = Math.min(N - 1 - t, bx1 + t);
    const yStart = Math.max(t, by0 - t), yEnd = Math.min(N - 1 - t, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6 && temp[(y + dy) * N + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Build static tabletop hockey cabinet & recessed rink surface in perspective
  function rinkBoundsAtY(y) {
    const f = clamp((y - 29) / (113 - 29), 0, 1);
    return [37 - f * 9, 119 + f * 9];
  }

  // 1. Cabinet outer frame + thick front wooden skirt
  part(() => {
    // Front cabinet skirt (dark cross-hatched blue wood rim)
    poly([[18, 120], [138, 120], [138, 134], [132, 137], [24, 137], [18, 134]], (x, y) => {
      const hatch = ((x + y) % 4 === 0) || (y % 5 === 0);
      return (hatch || bayer(x, y) < 0.72) ? BLACK : WHITE;
    });
    // Top cabinet deck rim
    poly([[26, 19], [130, 19], [138, 121], [133, 125], [23, 125], [18, 121]], (x, y) => {
      const v = (y - 19) / 106;
      const u = (x - 78) / 60;
      let lum = 0.42 - v * 0.14 - u * 0.08;
      // Crisp bright wood bevel edge along top and left rim
      if (y < 24 || x < 33 - v * 8) lum = 0.68;
      // Subtle horizontal wood grain streaks
      if ((y % 8 === 0) && Math.abs(x - 78) > 38) lum -= 0.18;
      return bayer(x, y) < clamp(lum, 0.08, 0.90) ? WHITE : BLACK;
    });
    // Crisp score counter windows / buttons on lower front skirt
    rect(31, 127, 6, 7, WHITE);
    rect(39, 127, 6, 7, WHITE);
    line(34, 129, 34, 132, BLACK, 1);
    line(42, 129, 42, 132, BLACK, 1);
    // Right power/return puck indicator button
    rect(114, 127, 9, 7, (x, y) => bayer(x, y) < 0.78 ? WHITE : BLACK);
    rect(116, 129, 5, 3, BLACK);
    // Crisp horizontal bevel highlight ridge above front skirt
    line(22, 123, 134, 123, WHITE, 2);
  }, BLACK, 3);

  // 2. Inner recessed cabinet walls + bright playing rink
  part(() => {
    const innerPoly = [[37, 29], [119, 29], [128, 113], [28, 113]];
    poly(innerPoly, (x, y) => {
      const [l, r] = rinkBoundsAtY(y);
      // Ambient shadow tucked immediately inside tall cabinet top & side walls
      let lum = 0.96;
      if (y < 36) lum = 0.58 + (y - 29) * 0.055;
      else if (x < l + 5) lum = 0.72 + (x - l) * 0.048;
      else if (x > r - 5) lum = 0.72 + (r - x) * 0.048;
      // Faint ice sheen diagonal streaks
      const sheen = Math.abs(((x * 0.6 + y * 0.8) % 34) - 16) < 2.2;
      if (sheen && y > 37 && x > l + 6 && x < r - 6) lum = 0.99;
      return bayer(x, y) < lum ? WHITE : BLACK;
    });
    // Crisp dark top & bottom wall lips
    line(36, 29, 120, 29, BLACK, 2);
    line(28, 113, 128, 113, BLACK, 2);
    line(36, 29, 28, 113, BLACK, 2);
    line(120, 29, 128, 113, BLACK, 2);
    // Dark recessed goal slots cut into top & bottom boards
    rect(66, 26, 24, 5, BLACK);
    rect(64, 112, 28, 5, BLACK);
    // Crisp thin goal creases
    arc(78, 30, 15, 11, 0, Math.PI, (x, y) => ((x + y) % 2 === 0 ? BLACK : WHITE), 1);
    arc(78, 112, 17, 12, Math.PI, Math.PI * 2, (x, y) => ((x + y) % 2 === 0 ? BLACK : WHITE), 1);
    // Center court dividing line & face-off circle
    line(33, 69, 123, 69, (x, y) => (x % 3 === 0 ? WHITE : BLACK), 1);
    arc(78, 69, 17, 12, 0, Math.PI * 2, BLACK, 2);
    oval(78, 69, 3, 2, BLACK);
  }, BLACK, 1);

  base.set(main);

  // Draw a round magnetic striker mallet with crisp woodcut shading
  function drawStriker(cx, cy, s) {
    // Contact shadow slightly down-right on the rink
    oval(cx + 3, cy + 4, Math.round(11 * s), Math.round(8 * s), (x, y) => bayer(x, y) < 0.65 ? BLACK : WHITE);
    part(() => {
      // Wide lower base ring
      oval(cx, cy, Math.round(11 * s), Math.round(8 * s), (x, y) => {
        const u = (x - cx) / (11 * s);
        const v = (y - cy) / (8 * s);
        let lum = 0.24 - u * 0.14 - v * 0.20;
        if (v < -0.45 && u < 0.35) lum = 0.56;
        return bayer(x, y) < clamp(lum, 0.05, 0.85) ? WHITE : BLACK;
      });
      // Center domed knob
      oval(cx, cy - 3.5 * s, Math.round(5.5 * s), Math.round(5 * s), (x, y) => {
        const u = (x - cx) / (5.5 * s);
        const v = (y - (cy - 3.5 * s)) / (5 * s);
        if (u < -0.1 && v < -0.1 && Math.hypot(u + 0.32, v + 0.32) < 0.42) return WHITE;
        return bayer(x, y) < 0.28 - u * 0.22 - v * 0.20 ? WHITE : BLACK;
      });
    }, BLACK, 2);
  }

  function drawPuck(cx, cy, s) {
    oval(cx + 2, cy + 3, Math.round(6 * s), Math.round(4.5 * s), (x, y) => bayer(x, y) < 0.55 ? BLACK : WHITE);
    part(() => {
      oval(cx, cy, Math.round(6 * s), Math.round(4.5 * s), (x, y) => {
        const v = (y - cy) / (4.5 * s);
        return v > 0.32 ? (bayer(x, y) < 0.35 ? WHITE : BLACK) : WHITE;
      });
    }, BLACK, 2);
  }

  // Smooth looping 48-frame rally: puck bounces between top & bottom strikers off side walls!
  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const p = ((t / 48) + 0.19) % 1;
    main.set(base);

    // Parametric periodic puck trajectory (clear mid-rally position on frame 0!)
    const cy = 70 + 27 * Math.cos(p * Math.PI * 2);
    const cx = 78 + 27 * Math.sin(p * Math.PI * 2 * 1.5);
    const fY = clamp((cy - 29) / 84, 0, 1);
    const puckScale = 0.88 + fY * 0.20;

    // Top striker tracks puck X when puck is near upper goal, eases toward center otherwise
    const topBlend = Math.pow(Math.max(0, -Math.cos(p * Math.PI * 2)), 0.7);
    const topX = 78 + (cx - 78) * (0.45 + topBlend * 0.55) + Math.sin(p * Math.PI * 4) * 5;
    const topY = 43 + Math.sin(p * Math.PI * 4 - 0.8) * 3 - (Math.abs(p - 0.5) < 0.08 ? 4 : 0);

    // Bottom striker slides swiftly left/right to slap the puck back!
    const botBlend = Math.pow(Math.max(0, Math.cos(p * Math.PI * 2)), 0.7);
    const botX = 78 + (cx - 78) * (0.45 + botBlend * 0.55) - Math.sin(p * Math.PI * 4) * 4;
    const botY = 98 + Math.sin(p * Math.PI * 4) * 3 + (p < 0.08 || p > 0.92 ? -4 : 0);

    // Draw back-to-front for crisp depth overlap
    drawStriker(topX, topY, 0.90);
    drawPuck(cx, cy, puckScale);
    drawStriker(botX, botY, 1.05);

    // Crisp radial impact sparks on puck strike frames!
    const hitBot = (p < 0.08 || p > 0.92);
    const hitTop = Math.abs(p - 0.5) < 0.08;
    if (hitBot || hitTop) {
      const sy = hitBot ? cy + 3 : cy - 4;
      for (const a of [-0.6, -2.5, 0.5, 2.6]) {
        const x1 = cx + Math.cos(a) * 10, y1 = sy + Math.sin(a) * 6;
        const x2 = cx + Math.cos(a) * 16, y2 = sy + Math.sin(a) * 9;
        line(x1, y1, x2, y2, BLACK, 2);
        line(x1, y1, x2, y2, WHITE, 1);
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magnet_table_hockey_mono;
}
]);
