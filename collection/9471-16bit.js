window.pixelBatch("9471-16bit",[
function(){
const equip_knight_armor_silver_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#1d192b"),
    S0: rgb("#384461"),
    S1: rgb("#586a8f"),
    S2: rgb("#8298bd"),
    S3: rgb("#b0c4de"),
    S4: rgb("#dce7f5"),
    SW: rgb("#ffffff"),
    B0: rgb("#17285e"),
    B1: rgb("#234294"),
    B2: rgb("#3462c9"),
    B3: rgb("#5c8ff0"),
    G0: rgb("#693f16"),
    G1: rgb("#b07421"),
    G2: rgb("#ebad31"),
    G3: rgb("#ffde6e"),
    V0: rgb("#12101f")
  };
  const SILVER = [C.S0, C.S1, C.S2, C.S3, C.S4, C.SW];

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function poly(pts, fn) {
    let minY = 999, maxY = -999;
    for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const x0 = pts[i][0], y0 = pts[i][1] - 0.01, x1 = pts[j][0], y1 = pts[j][1] - 0.01;
        if ((y0 > y) !== (y1 > y)) xs.push(x0 + (x1 - x0) * (y - y0) / (y1 - y0));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function render(t) {
    const a = (t / 48) * Math.PI * 2;
    const cx = 34;
    const sheenPos = -8 + ((t % 42) / 42) * 86;

    // Royal blue quilted waist tabard waving gently at bottom
    part(() => {
      for (let y = 39; y <= 59; y++) {
        const p = (y - 39) / 20;
        const sway = Math.sin(p * 3.2 - a * 2) * (p * 1.8);
        const hw = 10.5 + p * 3.8;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const xx = Math.round(cx + dx + sway);
          if (y === 59 && Math.abs(dx) > 6 && Math.abs(dx) < 9) continue;
          const fold = Math.sin(dx * 0.42);
          let c = fold > 0.35 ? C.B3 : fold > -0.2 ? C.B2 : fold > -0.65 ? C.B1 : C.B0;
          if (Math.abs(dx) > hw - 1.5 || y >= 57) c = dx < 0 ? C.G3 : C.G1;
          if (y === 58 && Math.abs(dx) <= hw - 1.5) c = C.G0;
          // Center royal gold diamond stripe motif
          if (Math.abs(dx) <= 1.2 && y > 43 && y < 56) c = (y % 4 === 0) ? C.G3 : C.G2;
          px(xx, y, c);
        }
      }
    }, C.K);

    // Side articulated hip tassets over waist cloth
    for (const s of [-1, 1]) {
      part(() => {
        poly([
          [cx + s * 6, 37], [cx + s * 17, 36],
          [cx + s * 20, 50], [cx + s * 7, 52]
        ], (x, y) => {
          const band = (y - 37) % 5 === 4;
          if (band) return C.S0;
          const sheen = Math.abs((x * 0.7 + y * 0.65) - sheenPos);
          if (sheen < 2.2) return C.SW;
          const l = s < 0 ? 0.72 - (y - 37) * 0.025 : 0.48 - (y - 37) * 0.025;
          let c = SILVER[Math.max(0, Math.min(5, Math.floor(l * 5.2)))];
          if (y > 49) c = s < 0 ? C.G2 : C.G1;
          return c;
        });
        px(cx + s * 12, 41, C.G2);
        px(cx + s * 13, 46, C.G2);
      }, C.K);
    }

    // Main polished white-silver knight cuirass (chestplate)
    part(() => {
      // Dark neck void
      ellipse(cx, 13, 8.8, 4.6, C.V0);

      poly([
        [cx - 17, 15], [cx + 17, 15],
        [cx + 18, 25], [cx + 12, 39],
        [cx - 12, 39], [cx - 18, 25]
      ], (x, y) => {
        const dx = x - cx;
        const sheen = Math.abs((x * 0.72 + y * 0.68) - sheenPos);
        if (sheen < 3.4) return sheen < 1.6 ? C.SW : C.S4;

        // Strong vertical ridge dividing bright left plane from cool shaded right plane
        const slope = Math.abs(dx) < 1.0 ? 0.85 : dx < 0 ? 0.82 - (-dx) * 0.022 : 0.56 - dx * 0.024;
        const vCurve = 1 - Math.pow((y - 23) / 22, 2) * 0.38;
        const l = slope * vCurve;
        let c = SILVER[Math.max(0, Math.min(5, Math.floor(l * 5.6)))];
        if (dx === 0 && y > 17 && y < 37) c = C.SW;
        if (dx === 1 && y > 17 && y < 37) c = C.S1;
        // Articulated lower waist lames
        if (y === 34 || y === 37) c = C.S0;
        if (y === 33 && dx < 6) c = C.S4;
        // Gold breastplate neckline V-trim
        if (y > 15 && y < 22 && Math.abs(Math.abs(dx) - (y - 14) * 1.45) < 1.2) {
          c = dx < 0 ? C.G3 : C.G1;
        }
        return c;
      });

      // Small royal blue & gold cross crest on chest center
      rect(cx - 1, 20, 2, 10, C.G2);
      rect(cx - 4, 23, 8, 2, C.G2);
      px(cx - 1, 23, C.G3); px(cx, 23, C.G3);
      px(cx - 1, 21, C.G3);
      px(cx, 24, C.B2);

      // Ornate gold & blue waist belt buckle
      rect(cx - 12, 37, 24, 4, C.G1);
      rect(cx - 11, 37, 22, 1, C.G3);
      rect(cx - 4, 36, 8, 6, C.G2);
      rect(cx - 2, 38, 4, 2, C.B2);
      px(cx - 2, 38, C.B3);
      px(cx - 3, 37, C.G3);
    }, C.K);

    // High protective silver gorget collar
    part(() => {
      for (let y = 9; y <= 17; y++) {
        const hw = y < 12 ? 9.5 + (y - 9) * 0.6 : 11.5 - (y - 12) * 0.2;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          if (y < 13 && Math.abs(dx) < 6.5) continue;
          let c = dx < -2 ? C.S4 : dx < 3 ? C.S3 : C.S1;
          if (y === 9 || y === 10) c = dx < 0 ? C.G3 : C.G1;
          if (y === 16) c = C.S0;
          px(cx + dx, y, c);
        }
      }
      // Subtle front gorget lip highlight
      rect(cx - 4, 13, 5, 1, C.SW);
    }, C.K);

    // Large layered rounded silver pauldrons (left & right shoulder guards)
    for (const s of [-1, 1]) {
      const px0 = cx + s * 18;
      // Lower layered plate
      part(() => {
        ellipse(px0 + s * 1, 26, 9.2, 7.2, (x, y, u, v) => {
          const sheen = Math.abs((x * 0.72 + y * 0.68) - sheenPos);
          if (sheen < 2.8) return C.SW;
          if (v > 0.65) return C.S0;
          const l = (s < 0 ? 0.76 : 0.56) - u * 0.3 - v * 0.35;
          return SILVER[Math.max(0, Math.min(5, Math.floor(l * 5.6)))];
        });
        // Gold bottom rim
        for (let dx = -7; dx <= 7; dx++) {
          px(px0 + s + dx, 30 + (Math.abs(dx) < 4 ? 1 : 0), dx < 0 ? C.G3 : C.G1);
        }
      }, C.K);

      // Upper main shoulder dome
      part(() => {
        ellipse(px0, 19, 10.5, 8.8, (x, y, u, v) => {
          const sheen = Math.abs((x * 0.72 + y * 0.68) - sheenPos);
          if (sheen < 3.0) return C.SW;
          const l = (s < 0 ? 0.85 : 0.65) - u * 0.38 - v * 0.45;
          return SILVER[Math.max(0, Math.min(5, Math.floor(l * 5.5)))];
        });
        // Specular glint patch
        ellipse(px0 - 3, 15, 2.8, 1.8, C.SW);
        // Ornate brass rivets & edge band
        for (let dx = -8; dx <= 8; dx++) {
          const ry = 23 + Math.round(Math.sqrt(Math.max(0, 64 - dx * dx)) * 0.16);
          px(px0 + dx, ry, dx < 0 ? C.G3 : C.G1);
        }
        px(px0 - 4, 21, C.G3); px(px0 + 4, 21, C.G2);
        // Collar ridge flange pointing up
        rect(px0 - s * 5 - 1, 10, 3, 6, s < 0 ? C.S4 : C.S2);
        px(px0 - s * 5, 10, C.G3);
      }, C.K);
    }

    // Crisp gleam twinkle on chest ridge synced with sheen
    if (t >= 16 && t <= 22) {
      const r = t === 19 ? 3 : 2;
      const gx = cx - 4, gy = 21;
      px(gx, gy, C.SW);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? C.S4 : C.SW;
        px(gx + k, gy, col); px(gx - k, gy, col);
        px(gx, gy + k, col); px(gx, gy - k, col);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_knight_armor_silver_16bit;
},
function(){
const equip_hooded_cloak_green_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#151c1b"),
    F0: rgb("#142b21"),
    F1: rgb("#1f4531"),
    F2: rgb("#2e6642"),
    F3: rgb("#448c53"),
    F4: rgb("#67b56b"),
    F5: rgb("#99db8a"),
    G0: rgb("#613b12"),
    G1: rgb("#a66f1f"),
    G2: rgb("#e6ad2e"),
    G3: rgb("#ffdf66"),
    GW: rgb("#fff8c7"),
    V0: rgb("#0b1713"),
    V1: rgb("#12241e"),
    L0: rgb("#5c4427"),
    L1: rgb("#8a683a")
  };
  const GREEN = [C.F0, C.F1, C.F2, C.F3, C.F4, C.F5];

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function render(t) {
    const a = (t / 48) * Math.PI * 2;
    const cx = 34;

    // Flowing lower forest-green cloak body rippling smoothly in the wind
    part(() => {
      for (let y = 26; y <= 59; y++) {
        const p = (y - 26) / 33;
        const wind = Math.sin(p * 3.8 - a * 2) * (p * 4.5) + p * 2.0;
        const hw = 13.0 + p * 11.5;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const u = dx / hw;
          // Scalloped waving bottom hem
          const hemCut = 55 + Math.sin(u * Math.PI * 2.5 - a * 2) * 2.6 + (1 - Math.abs(u)) * 1.8;
          if (y > hemCut) continue;

          // Deep flowing drapery fold shading
          const wave = Math.sin(u * 8.2 - Math.sin(p * 3.0 - a * 2) * 1.5);
          let l = 0.56 - u * 0.24 + wave * 0.24 - p * 0.14;
          let c = GREEN[Math.max(0, Math.min(5, Math.floor(l * 5.2)))];
          // Inner center opening shadow lining
          if (Math.abs(u) < 0.28 && y > 31) {
            c = Math.abs(u) < 0.16 ? C.V0 : C.F0;
          }
          // Lighter moss-gold stitched border hem along bottom & front edges
          if (y > hemCut - 2.3) c = wave > 0 ? C.F5 : C.F4;
          if (y > hemCut - 1.1) c = C.G1;
          if (Math.abs(Math.abs(u) - 0.28) < 0.08 && y > 30 && y <= hemCut - 1) {
            c = u < 0 ? C.F5 : C.F3;
          }
          px(Math.round(cx + dx + wind), y, c);
        }
      }
    }, C.K);

    // Layered thick shoulder capelet / mantle draped over upper torso
    part(() => {
      for (let y = 22; y <= 38; y++) {
        const p = (y - 22) / 16;
        const sway = Math.sin(p * 2.2 - a * 2) * (p * 1.5);
        const hw = 14.5 + p * 8.2;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const u = dx / hw;
          const hemY = 33.5 + (1 - u * u) * 3.6 + Math.cos(u * 6.0 - a * 2) * 1.1;
          if (y > hemY) continue;
          const fold = Math.sin(u * 6.5 - a * 0.5);
          let l = 0.68 - u * 0.22 + fold * 0.18 - p * 0.12;
          let c = GREEN[Math.max(0, Math.min(5, Math.floor(l * 5.5)))];
          // Stitched moss trim along mantle bottom
          if (y > hemY - 2.1) c = u < 0.2 ? C.F5 : C.F4;
          if (y > hemY - 1.0 && (Math.floor(dx + 30) % 3 !== 0)) c = C.G2;
          px(Math.round(cx + dx + sway), y, c);
        }
      }
    }, C.K);

    // Cozy rounded ranger hood with deep shadowed interior opening
    part(() => {
      // Back upper peak of hood trailing slightly left-up
      for (let y = 7; y <= 26; y++) {
        const p = (y - 7) / 19;
        const hx = cx - 4 * (1 - p) + Math.sin(a * 2) * (1 - p) * 0.9;
        const hw = 4.2 + Math.pow(p, 0.72) * 10.6;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const u = dx / hw;
          let l = 0.66 - u * 0.28 - p * 0.15;
          if (u < -0.55) l += 0.22;
          px(Math.round(hx + dx), y, GREEN[Math.max(0, Math.min(5, Math.floor(l * 5.5)))]);
        }
      }
      // Deep hooded front cowl rim framing the dark opening
      ellipse(cx, 18.5, 11.4, 9.6, (x, y, u, v) => {
        if (v < -0.4 && u < 0.3) return C.F5;
        const l = 0.68 - u * 0.3 - v * 0.28;
        return GREEN[Math.max(0, Math.min(5, Math.floor(l * 5.5)))];
      });
      // Stitched mossy highlight trim around hood arch
      for (let ang = Math.PI * 0.72; ang <= Math.PI * 2.28; ang += 0.08) {
        const rx = cx + Math.cos(ang) * 9.8;
        const ry = 19.2 + Math.sin(ang) * 8.1;
        px(Math.round(rx), Math.round(ry), Math.cos(ang) < 0.2 ? C.F5 : C.F4);
      }
      // Deep hollow shadow interior inside hood
      ellipse(cx, 20, 7.6, 6.8, (x, y, u, v) => (v < -0.1 ? C.V0 : C.V1));
      // Inner soft rim line
      ellipse(cx, 20.5, 5.2, 4.4, C.V0);
    }, C.K);

    // Ornate leather tie cords & golden leaf-shaped clasp brooch
    const bx = cx, by = 27;
    part(() => {
      // Short leather straps crossing collar
      px(bx - 5, by - 1, C.L0); px(bx - 4, by, C.L1); px(bx - 3, by, C.L0);
      px(bx + 5, by - 1, C.L0); px(bx + 4, by, C.L1); px(bx + 3, by, C.L0);
      // Leaf brooch body (angled charming oak/forest leaf)
      for (let dy = -3; dy <= 4; dy++) {
        const p = (dy + 3) / 7;
        const hw = Math.sin(p * Math.PI) * 4.4;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          let c;
          if (Math.abs(dx) < 0.6) c = dy < 1 ? C.GW : C.G3; // center leaf vein
          else if (dx < 0) c = dy < 0 ? C.G3 : C.G2;
          else c = dy > 1 ? C.G0 : C.G1;
          px(bx + dx, by + dy, c);
        }
      }
      // Tiny leaf stem & glint
      px(bx, by - 4, C.G2);
      const gl = t % 24;
      if (gl >= 6 && gl <= 10) {
        px(bx - 1, by - 1, C.GW);
        px(bx - 2, by - 1, C.G3);
        px(bx - 1, by - 2, C.G3);
      }
    }, C.K);

    // Drifting forest breeze leaf/pollen mote floating gently past cloak
    const p1 = (t / 48);
    const lx = Math.round(12 + p1 * 42 + Math.sin(p1 * Math.PI * 2) * 3);
    const ly = Math.round(20 + Math.sin(p1 * Math.PI * 4) * 4 + p1 * 18);
    if (lx > 6 && lx < 60 && ly > 6 && ly < 60) {
      px(lx, ly, C.F5);
      px(lx + 1, ly, C.F4);
      px(lx, ly + 1, C.F3);
    }
    const p2 = ((t + 24) % 48) / 48;
    const lx2 = Math.round(54 - p2 * 10);
    const ly2 = Math.round(14 + p2 * 36);
    if (t % 3 !== 0 && lx2 > 8 && lx2 < 60 && ly2 > 8 && ly2 < 56) {
      px(lx2, ly2, C.G3);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_hooded_cloak_green_16bit;
},
function(){
const equip_winged_boots_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#202138"),
    W0: rgb("#7d8cad"),
    W1: rgb("#a6b5d1"),
    W2: rgb("#ced9eb"),
    W3: rgb("#ecf2fa"),
    WW: rgb("#ffffff"),
    B0: rgb("#4278b5"),
    B1: rgb("#7ab5ed"),
    B2: rgb("#c2e4ff"),
    G0: rgb("#694014"),
    G1: rgb("#b07420"),
    G2: rgb("#ebb134"),
    G3: rgb("#ffdf73"),
    L0: rgb("#4a2d1b"),
    L1: rgb("#784c2e"),
    L2: rgb("#ab7348")
  };

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function drawWing(ax, ay, flap, scale, bright) {
    // 4 layered feathers fanning backward-left & upward, flapping with tip lag
    part(() => {
      const feathers = [
        [20, -14, 4.2, 0.0],
        [17, -6, 3.8, 0.25],
        [13, 1, 3.4, 0.45],
        [9, 7, 2.8, 0.65]
      ];
      for (let i = feathers.length - 1; i >= 0; i--) {
        const [dx, dy, r0, lag] = feathers[i];
        const fl = Math.sin(flap - lag) * 7.5 * scale;
        const ex = ax - dx * scale;
        const ey = ay + dy * scale + fl;
        for (let k = 0; k <= 14; k++) {
          const p = k / 14;
          const fx = ax + (ex - ax) * p;
          const fy = ay + (ey - ay) * p - Math.sin(p * Math.PI) * 2.2;
          const rr = r0 * scale * (0.95 - p * 0.48);
          ellipse(fx, fy, rr, rr * 0.78, (x, y, u, v) => {
            if (v > 0.35) return bright ? C.B1 : C.W0;
            if (v > 0.05) return bright ? C.W2 : C.W1;
            return bright ? C.WW : C.W3;
          });
        }
      }
      // Small gold anchor clasp where wing mounts to ankle cuff
      ellipse(ax, ay + 1, 2.6 * scale, 2.6 * scale, (x, y, u, v) => (u + v < 0 ? C.G3 : C.G1));
    }, C.K);
  }

  function drawBoot(bx, by, scale, dim) {
    const shade = (c) => {
      if (!dim) return c;
      if (c === C.WW) return C.W3;
      if (c === C.W3) return C.W2;
      if (c === C.W2) return C.W1;
      if (c === C.W1) return C.W0;
      return c;
    };
    part(() => {
      // Tall white leather shaft
      for (let y = 0; y <= 24 * scale; y++) {
        const p = y / (24 * scale);
        const w0 = -8 * scale - p * 0.5;
        const w1 = 7 * scale - p * 1.2;
        for (let x = Math.floor(w0); x <= Math.ceil(w1); x++) {
          const u = (x - (w0 + w1) / 2) / ((w1 - w0) / 2);
          let c = u < -0.35 ? C.WW : u < 0.1 ? C.W3 : u < 0.5 ? C.W2 : C.W1;
          if (u > 0.7) c = C.W0;
          // Lacing seam down front
          if (x > 2 * scale && x < 5.5 * scale && (y % Math.round(4 * scale) === 0)) c = C.G1;
          px(Math.round(bx + x), Math.round(by + y), shade(c));
        }
      }
      // Sculpted toe box extending right
      ellipse(bx + 10 * scale, by + 23 * scale, 12.2 * scale, 7.2 * scale, (x, y, u, v) => {
        if (v < -0.25 && u < 0.35) return shade(C.WW);
        if (v > 0.35) return shade(C.W0);
        if (u > 0.45) return shade(C.W1);
        return shade(v < 0 ? C.W3 : C.W2);
      });
      // Rounded heel bump
      ellipse(bx - 4.5 * scale, by + 24.5 * scale, 5.5 * scale, 5.0 * scale, (x, y, u, v) => (v > 0.3 ? shade(C.W0) : shade(C.W2)));

      // Warm leather & gold outsole/heel
      for (let x = Math.round(-10 * scale); x <= Math.round(21.5 * scale); x++) {
        const heel = x < 0 ? 1.5 : 0;
        const sy = Math.round(by + 27 * scale);
        for (let dy = 0; dy <= Math.round(3.2 * scale + heel); dy++) {
          px(Math.round(bx + x), sy + dy, dy === 0 ? C.G2 : dy === 1 ? C.L2 : C.L0);
        }
      }

      // Folded ankle cuff collar at top with gold trim & strap
      ellipse(bx, by + 1 * scale, 9.8 * scale, 4.4 * scale, (x, y, u, v) => {
        if (v < -0.3) return shade(C.W0);
        return shade(u < -0.2 ? C.WW : u > 0.4 ? C.W1 : C.W3);
      });
      for (let x = Math.round(-9 * scale); x <= Math.round(8 * scale); x++) {
        px(Math.round(bx + x), Math.round(by + 5 * scale), x < 0 ? C.G3 : C.G1);
        px(Math.round(bx + x), Math.round(by + 6 * scale), C.G0);
      }
      // Ankle buckle strap lower down
      for (let x = Math.round(-8 * scale); x <= Math.round(7 * scale); x++) {
        px(Math.round(bx + x), Math.round(by + 16 * scale), x < 0 ? C.G2 : C.G0);
      }
      px(Math.round(bx + 1 * scale), Math.round(by + 15 * scale), C.G3);
      px(Math.round(bx + 1 * scale), Math.round(by + 17 * scale), C.G3);
      // Dark top inner cavity
      ellipse(bx, by - 0.5 * scale, 6.8 * scale, 2.2 * scale, C.K);
    }, C.K);
  }

  function render(t) {
    const a = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(a * 2) * 2.2);
    const flap = a * 4;

    // Back boot (tucked upper-left slightly smaller for crisp 3/4 depth)
    drawWing(25, 22 + bob, flap + 0.5, 0.72, false);
    drawBoot(29, 13 + bob, 0.80, true);

    // Front hero boot
    drawBoot(36, 26 + bob, 0.96, false);
    drawWing(30, 36 + bob, flap, 0.96, true);

    // Crisp airy sky-blue wind sparkles drifting beneath boots
    const w1 = (t % 24) / 24;
    const wy = 57;
    if (w1 < 0.7) {
      for (let i = 0; i < 6; i++) {
        px(Math.round(28 - w1 * 12 + i), wy, i < 3 ? C.B2 : C.B1);
      }
    }
    const w2 = ((t + 12) % 24) / 24;
    if (w2 < 0.7) {
      for (let i = 0; i < 5; i++) {
        px(Math.round(46 - w2 * 10 + i), wy - 2, i < 2 ? C.B2 : C.B0);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_winged_boots_16bit;
},
function(){
const equip_ruby_amulet_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#29101c"),
    G0: rgb("#633310"),
    G1: rgb("#9e5c1b"),
    G2: rgb("#db9c27"),
    G3: rgb("#ffd452"),
    GW: rgb("#fff7bf"),
    R0: rgb("#4a0719"),
    R1: rgb("#7d0f2a"),
    R2: rgb("#bd1a3a"),
    R3: rgb("#ed344f"),
    R4: rgb("#ff7082"),
    R5: rgb("#ffb5be"),
    RW: rgb("#fff0f2")
  };

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function star4(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 : c1;
      px(x + k, y, col); px(x - k, y, col);
      px(x, y + k, col); px(x, y - k, col);
    }
  }

  function render(t) {
    const a = (t / 48) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);
    const sway = Math.round(Math.sin(a) * 1.3);
    const cx = 34;

    // Gleaming curved gold chain loop hanging naturally down to pendant bail
    part(() => {
      for (const s of [-1, 1]) {
        for (let i = 0; i <= 16; i++) {
          const p = i / 16;
          // Graceful pear-shaped necklace loop arching overhead
          const x = cx + sway * (1 - p) + s * Math.sin(p * Math.PI) * 16.2;
          const y = 26 - Math.pow(p, 0.92) * 18.0;
          const rr = (i % 2 === 0) ? 2.0 : 1.55;
          ellipse(x, y, rr, rr * 0.92, (px_, py_, u, v) => {
            if (u + v < -0.25) return (i % 2 === 0) ? C.GW : C.G3;
            if (u + v > 0.35) return C.G0;
            return C.G2;
          });
        }
      }
      // Small rounded top clasp jewel joining left & right chain loops
      ellipse(cx, 8.2, 2.8, 2.2, (px_, py_, u, v) => (v < 0 ? C.GW : C.G1));
    }, C.K);

    // Ornate swinging ruby pendant centered around (cx + sway, 41)
    const px0 = cx + sway;
    const py0 = 41;

    part(() => {
      // Gold bail ring connecting chain to pendant frame
      ellipse(px0, py0 - 15.5, 3.6, 3.8, (x, y, u, v) => (u + v < 0 ? C.G3 : C.G1));
      ellipse(px0, py0 - 15.5, 1.4, 1.6, C.K);

      // Decorative side filigree curls & top/bottom crest finials
      for (const s of [-1, 1]) {
        ellipse(px0 + s * 14.5, py0 - 1, 3.2, 4.2, (x, y, u, v) => (v < 0 ? C.G3 : C.G0));
        ellipse(px0 + s * 12.2, py0 - 8.5, 2.5, 2.5, C.G3);
        ellipse(px0 + s * 12.0, py0 + 8.0, 2.4, 2.4, C.G1);
      }
      // Bottom teardrop finial
      ellipse(px0, py0 + 16.5, 3.2, 4.0, (x, y, u, v) => (u < 0 ? C.G3 : C.G0));
      ellipse(px0, py0 + 16.0, 1.6, 2.0, C.R3);

      // Ornate scalloped antique gold oval bezel frame
      ellipse(px0, py0, 13.8, 15.2, (x, y, u, v) => {
        const ang = Math.atan2(v, u);
        const rim = 0.5 + 0.5 * Math.sin(ang * 12);
        const l = -0.45 * u - 0.55 * v + 0.55 + rim * 0.14;
        if (l > 0.85) return C.GW;
        if (l > 0.55) return C.G3;
        if (l > 0.25) return C.G2;
        if (l > 0.02) return C.G1;
        return C.G0;
      });
      // Inner bezel recessed outline
      ellipse(px0, py0, 10.6, 12.0, C.K);

      // Large richly faceted crimson ruby pulsing warmly from within
      ellipse(px0, py0, 9.6, 11.0, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        // Flat octagonal central table facet
        const table = (Math.abs(u) < 0.48 && Math.abs(v) < 0.48 && Math.abs(u) + Math.abs(v) < 0.78);
        if (table) {
          if (pulse > 0.65 && d < 0.36) return C.R5;
          if (pulse > 0.35 && u < 0.1 && v < 0.1) return C.R4;
          return u + v < -0.1 ? C.R3 : C.R2;
        }
        // Surrounding angled ruby crown facets
        const sector = Math.floor(((Math.atan2(v, u) + Math.PI) / (Math.PI * 2)) * 8);
        if (sector === 1 || sector === 2) return C.R4; // upper-left bright facet
        if (sector === 0 || sector === 3) return pulse > 0.5 ? C.R3 : C.R2;
        if (sector === 4 || sector === 7) return C.R1;
        return (d > 0.82) ? C.R0 : (pulse > 0.7 ? C.R2 : C.R1);
      });

      // Tiny gold mounting prongs clutching the ruby
      for (const [gx, gy] of [[-7, -8], [7, -8], [-7, 8], [7, 8]]) {
        px(px0 + gx, py0 + gy, C.G3);
        px(px0 + gx + (gx < 0 ? 1 : -1), py0 + gy, C.G1);
      }

      // Crisp specular highlight on upper-left table facet
      px(px0 - 4, py0 - 5, C.RW);
      px(px0 - 3, py0 - 5, C.RW);
      px(px0 - 4, py0 - 4, C.R5);
      px(px0 - 5, py0 - 2, C.R5);
      // Warm bottom inner glow bounce
      px(px0 + 2, py0 + 7, pulse > 0.4 ? C.R4 : C.R3);
      px(px0 + 3, py0 + 6, C.R3);
    }, C.K);

    // Subtle pulsing sparkles on ruby crown & gold chain
    const s1 = t % 24;
    if (s1 >= 4 && s1 <= 11) {
      star4(px0 - 4, py0 - 5, s1 < 6 || s1 > 9 ? 1 : s1 === 7 || s1 === 8 ? 3 : 2, C.RW, C.R4);
    }
    const s2 = (t + 14) % 24;
    if (s2 < 6) {
      star4(px0 + 11, py0 + 3, s2 < 3 ? 2 : 1, C.GW, C.G3);
    }
    const s3 = (t + 20) % 32;
    if (s3 < 5) {
      star4(23, 16, 1, C.GW, C.G3);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_ruby_amulet_16bit;
},
function(){
const equip_iron_helmet_horn_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#1f1924"),
    S0: rgb("#2c3447"),
    S1: rgb("#45516b"),
    S2: rgb("#677796"),
    S3: rgb("#92a4c2"),
    S4: rgb("#c4d3e8"),
    SW: rgb("#f5f8ff"),
    H0: rgb("#69513f"),
    H1: rgb("#997c60"),
    H2: rgb("#c7af8d"),
    H3: rgb("#ebdfc3"),
    HW: rgb("#fffbf0"),
    G0: rgb("#613a14"),
    G1: rgb("#a36921"),
    G2: rgb("#e0a631"),
    G3: rgb("#ffdc6e"),
    V0: rgb("#100c14"),
    V1: rgb("#1f1826")
  };
  const STEEL = [C.S0, C.S1, C.S2, C.S3, C.S4, C.SW];

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function drawHorn(side, cx, cy, sheenPos) {
    part(() => {
      for (let k = 0; k <= 36; k++) {
        const p = k / 36;
        // Dramatic outward-then-upward curved bull horn (kept cleanly inside 85% span)
        const hx = cx + side * (14.5 + Math.sin(p * Math.PI * 0.62) * 9.8 + (p > 0.65 ? -(p - 0.65) * 4.2 : 0));
        const hy = cy - 3.5 + Math.cos(p * Math.PI) * 4.8 - p * p * 16.5;
        const rr = 5.0 * (1 - p * 0.78) + 0.5;
        ellipse(hx, hy, rr, rr, (x, y, u, v) => {
          const sheen = Math.abs((x * 0.72 + y * 0.68) - sheenPos);
          if (p > 0.45 && sheen < 2.1) return C.HW;
          // Bone growth ridges near base
          if (p < 0.48 && (Math.floor(k) % 6 === 0) && v > -0.1) return C.H0;
          const lit = -0.35 * v - 0.25 * (side * u) + 0.58;
          if (lit > 0.72) return C.HW;
          if (lit > 0.48) return C.H3;
          if (lit > 0.24) return C.H2;
          if (lit > 0.02) return C.H1;
          return C.H0;
        });
      }
      // Brass collar socket mounting horn to steel helmet
      ellipse(cx + side * 15.2, cy + 0.5, 4.1, 5.4, (x, y, u, v) => {
        if (u * side < -0.2 || v < -0.25) return C.G3;
        if (v > 0.4) return C.G0;
        return C.G2;
      });
    }, C.K);
  }

  function render(t) {
    const a = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(a * 2) * 1.1);
    const cx = 34;
    const cy = 36 + bob;
    const sheenPos = -8 + ((t % 42) / 42) * 86;

    // Dramatic left & right curved ivory horns
    drawHorn(-1, cx, cy, sheenPos);
    drawHorn(1, cx, cy, sheenPos);

    // Dark hollow shadowed interior visible beneath brow rim
    part(() => {
      ellipse(cx, cy + 12, 16.5, 6.2, (x, y, u, v) => (v > 0.1 ? C.V1 : C.V0));
    }, C.K);

    // Heavy rounded iron dome helmet bowl
    part(() => {
      ellipse(cx, cy + 2, 16.2, 16.2, (x, y, u, v) => {
        if (y > cy + 12.5) return null;
        const sheen = Math.abs((x * 0.72 + y * 0.68) - sheenPos);
        if (sheen < 2.8 && sheenPos > 14) return sheen < 1.2 ? C.SW : C.S4;

        // Vertical central reinforcing steel ridge band
        if (Math.abs(u) < 0.15) {
          if (Math.abs(u) > 0.11) return C.S0;
          return u < 0 ? C.S4 : C.S2;
        }
        // Horizontal brow reinforcing rim band
        if (y > cy + 5 && y <= cy + 12) {
          if (y === cy + 5) return C.S0;
          if (y === cy + 6) return C.S4;
          if (y >= cy + 10) return C.S0;
          return dxTone(u);
        }
        const z = Math.sqrt(Math.max(0.02, 1 - Math.min(0.98, u * u + v * v)));
        const l = 0.25 + 0.75 * Math.max(0, -0.45 * u - 0.52 * v + 0.68 * z);
        return STEEL[Math.max(0, Math.min(5, Math.floor(l * 5.6)))];
      });

      function dxTone(u) { return u < -0.2 ? C.S3 : u < 0.3 ? C.S2 : C.S1; }

      // Specular metallic dome highlight upper-left
      ellipse(cx - 8.5, cy - 4.5, 3.0, 2.0, (x, y, u, v) => (u * u + v * v < 0.45 ? C.SW : C.S4));
      px(cx - 6, cy - 8, C.S4);
      px(cx - 7, cy - 8, C.SW);

      // Brass/gold riveted brow trim along bottom edge of steel helmet
      for (let dx = -16; dx <= 16; dx++) {
        const arc = Math.round((dx * dx) * 0.012);
        const by = cy + 9 + arc;
        if (by <= cy + 13) {
          px(cx + dx, by, dx < 2 ? C.G3 : C.G1);
          px(cx + dx, by + 1, C.G0);
        }
      }
      // Small brass rivets along brow & center band
      const rivets = [[-12, 9], [-6, 8], [6, 8], [12, 9], [0, -7], [0, 0]];
      for (const [rx, ry] of rivets) {
        px(cx + rx, cy + ry, C.G3);
        px(cx + rx + 1, cy + ry + 1, C.G0);
      }

      // Top finial spike stud on helmet crown
      ellipse(cx, cy - 15.5, 3.0, 2.2, (x, y, u) => (u < 0 ? C.S4 : C.S1));
      px(cx, cy - 17, C.SW);
    }, C.K);

    // Sturdy vertical steel nasal guard descending from brow
    part(() => {
      for (let y = cy + 7; y <= cy + 20; y++) {
        const p = (y - (cy + 7)) / 13;
        const hw = 2.6 + p * 0.9;
        for (let dx = -Math.floor(hw); dx <= Math.ceil(hw); dx++) {
          let c = dx < 0 ? C.S4 : dx === 0 ? C.S3 : C.S1;
          if (y === cy + 7 || y === cy + 8) c = dx < 0 ? C.G3 : C.G1;
          if (y === cy + 20) c = C.S0;
          px(cx + dx, y, c);
        }
      }
      px(cx - 1, cy + 11, C.SW);
      px(cx - 1, cy + 12, C.SW);
    }, C.K);

    // Side curved cheek-guard rivets peeking behind nasal guard
    for (const s of [-1, 1]) {
      part(() => {
        for (let y = cy + 10; y <= cy + 17; y++) {
          const p = (y - (cy + 10)) / 7;
          const x0 = cx + s * (13 + p * 1.5);
          for (let dx = -2; dx <= 2; dx++) {
            px(Math.round(x0 + dx), y, s < 0 ? (dx < 0 ? C.S3 : C.S1) : (dx < 0 ? C.S1 : C.S0));
          }
        }
      }, C.K);
    }

    // Crisp glint on left horn tip when sheen passes
    if (t >= 26 && t <= 31) {
      const gx = 9, gy = 14 + bob;
      px(gx, gy, C.HW);
      px(gx + 1, gy, C.H3); px(gx - 1, gy, C.H3);
      px(gx, gy + 1, C.H3); px(gx, gy - 1, C.H3);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_iron_helmet_horn_16bit;
},
function(){
const equip_ninja_scarf_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#240d18"),
    R0: rgb("#420a1a"),
    R1: rgb("#6e1125"),
    R2: rgb("#a61d31"),
    R3: rgb("#d9323e"),
    R4: rgb("#f56157"),
    R5: rgb("#ffa18c"),
    V0: rgb("#1c0710"),
    G0: rgb("#9e6c1e"),
    G1: rgb("#e6b338")
  };
  const RED = [C.R0, C.R1, C.R2, C.R3, C.R4, C.R5];

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function drawTail(sx, sy, len, w0, w1, yCurve, amp, phase, phaseOff, dim, notch) {
    part(() => {
      for (let i = 0; i <= len * 2.5; i++) {
        const p = i / (len * 2.5);
        const xx = sx + p * len;
        const wave = Math.sin(p * 6.5 - phase + phaseOff);
        const yy = sy + p * yCurve + wave * (1.2 + p * amp);
        const hw = w0 + (w1 - w0) * p;
        for (let dy = -hw; dy <= hw; dy += 0.45) {
          // Swallowtail notch at very end of scarf ribbon
          if (notch && p > 0.88 && Math.abs(dy) < hw * 0.45 * ((p - 0.88) / 0.12)) continue;
          const v = dy / (hw || 1);
          // Shading reacts dynamically to traveling cloth wave!
          const slope = Math.cos(p * 6.5 - phase + phaseOff);
          let l = 0.56 - v * 0.34 + slope * 0.24 - (dim ? 0.14 : 0);
          let c = RED[Math.max(0, Math.min(5, Math.floor(l * 5.2)))];
          // Woven dark crease line near bottom edge
          if (Math.abs(v - 0.65) < 0.12 && p < 0.92) c = C.R0;
          // Crisp highlight thread near top edge
          if (Math.abs(v + 0.65) < 0.14 && slope > -0.2 && !dim) c = C.R5;
          // Gold stitched shinobi border dashes along edge
          if (Math.abs(v) > 0.78 && Math.floor(p * 26) % 3 === 0) c = slope > 0 ? C.G1 : C.G0;
          px(Math.round(xx), Math.round(yy + dy), c);
        }
      }
    }, C.K);
  }

  function render(t) {
    const a = (t / 48) * Math.PI * 2;
    const phase = a * 2;

    // Secondary under-tail whipping lower-right
    drawTail(26, 33, 33, 4.0, 2.4, 11, 3.8, phase, 1.35, true, true);

    // Main dramatic hero scarf tail whipping briskly rightward in clean fabric waves
    drawTail(26, 28, 35, 5.4, 3.5, 0, 4.2, phase, 0.25, false, true);

    // Back dark collar loop behind neck opening
    part(() => {
      ellipse(20, 21, 11.8, 5.0, (x, y, u, v) => (v > 0 ? C.R0 : C.R1));
      ellipse(20, 22, 8.2, 2.8, C.V0);
    }, C.K);

    // Snug layered wrapped front coils of the ninja scarf
    const coils = [
      [20, 33, 11.8, 5.8, -0.05],
      [20, 28, 12.6, 5.4, 0.06],
      [20, 23.0, 11.5, 4.5, 0.0]
    ];
    for (let k = 0; k < coils.length; k++) {
      const [cx, cy, rx, ry] = coils[k];
      part(() => {
        ellipse(cx, cy, rx, ry, (x, y, u, v) => {
          if (k === 2 && v < -0.25 && Math.abs(u) < 0.72) return C.V0;
          const fold = Math.sin(u * 4.5 + k * 1.4);
          let l = 0.56 - v * 0.36 - u * 0.16 + fold * 0.12 - (k === 0 ? 0.1 : 0);
          let c = RED[Math.max(0, Math.min(5, Math.floor(l * 5.3)))];
          if (v < -0.45 && k < 2) c = C.R0;
          // Crisp cloth highlight along top curve of coil
          if (v < -0.35 && u < 0.25 && k < 2) c = C.R5;
          if (k === 0 && v > 0.65 && Math.abs(Math.floor(x) % 4) === 0) c = C.G1;
          return c;
        });
        // Deep diagonal cloth fold lines across wrapped scarf front
        if (k === 1) {
          for (let i = -8; i <= 6; i += 5) {
            px(cx + i, cy + 2, C.R0);
            px(cx + i + 1, cy + 1, C.R0);
            px(cx + i + 2, cy, C.R1);
          }
        }
        // Dark collar inner opening on topmost coil
        if (k === 2) {
          ellipse(cx, cy - 1.2, 8.6, 2.7, C.V0);
        }
      }, C.K);
    }

    // Thick gathered cloth knot at right side of neck where tails burst out
    part(() => {
      ellipse(29, 29, 4.8, 5.2, (x, y, u, v) => {
        if (u < -0.15 && v < -0.15) return C.R5;
        if (v > 0.35 || u > 0.35) return C.R0;
        return u < 0.1 ? C.R3 : C.R2;
      });
      px(28, 27, C.R4);
      px(29, 30, C.R0);
      px(30, 29, C.R0);
    }, C.K);

    // Subtle crisp red-white wind speed streaks around fluttering scarf tip
    const s1 = (t % 24) / 24;
    if (s1 < 0.65) {
      const sx = Math.round(44 + s1 * 14);
      for (let i = 0; i < 4; i++) px(sx + i, 18, i < 2 ? C.R5 : C.R4);
    }
    const s2 = ((t + 12) % 24) / 24;
    if (s2 < 0.65) {
      const sx = Math.round(42 + s2 * 15);
      for (let i = 0; i < 4; i++) px(sx + i, 44, i < 2 ? C.R4 : C.R2);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_ninja_scarf_16bit;
},
function(){
const tool_elixir_gold_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#211a2e"),
    C0: rgb("#593218"),
    C1: rgb("#8f5528"),
    C2: rgb("#bf7d3b"),
    C3: rgb("#e6a95e"),
    G0: rgb("#7d4010"),
    G1: rgb("#bd6e17"),
    G2: rgb("#eb9f1e"),
    G3: rgb("#ffd13b"),
    G4: rgb("#fff08a"),
    GW: rgb("#ffffed"),
    GL0: rgb("#425c85"),
    GL1: rgb("#7094bd"),
    GL2: rgb("#a8c9eb"),
    GL3: rgb("#d9ecff"),
    GLW: rgb("#ffffff"),
    F0: rgb("#8091b5"),
    F1: rgb("#bccae0"),
    F2: rgb("#e6eef7"),
    FW: rgb("#ffffff"),
    R0: rgb("#7d182d"),
    R1: rgb("#c93044"),
    R2: rgb("#f56975")
  };

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function bottleHalfWidth(y) {
    if (y < 14 || y > 58) return -1;
    if (y <= 18) return 7.4 - (y - 14) * 0.55; // flared rim
    if (y <= 25) return 5.2; // slender neck
    if (y <= 46) {
      const p = (y - 25) / 21;
      return 5.2 + Math.sin(p * Math.PI * 0.65) * 10.6; // graceful amphora swell
    }
    const p = (y - 46) / 12;
    return 14.8 * (1 - p * 0.28) * Math.sqrt(Math.max(0.08, 1 - Math.pow(p, 2.2) * 0.92));
  }

  function star4(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 : c1;
      px(x + k, y, col); px(x - k, y, col);
      px(x, y + k, col); px(x, y - k, col);
    }
  }

  function render(t) {
    const a = (t / 48) * Math.PI * 2;
    const cx = 34;

    // Small decorative white wing feathers flanking bottle neck (fluttering softly)
    for (const s of [-1, 1]) {
      const flutter = Math.sin(a * 2 + (s > 0 ? 0.4 : 0)) * 2.2;
      part(() => {
        const layers = [
          [17, -7, 3.0],
          [14, -1, 2.7],
          [10, 4, 2.3]
        ];
        for (let i = layers.length - 1; i >= 0; i--) {
          const [dx, dy, r0] = layers[i];
          const ex = cx + s * (6 + dx);
          const ey = 25 + dy + flutter * (0.4 + i * 0.25);
          for (let k = 0; k <= 12; k++) {
            const p = k / 12;
            const fx = cx + s * 6 + (ex - (cx + s * 6)) * p;
            const fy = 26 + (ey - 26) * p;
            const rr = r0 * (1 - p * 0.45);
            ellipse(fx, fy, rr, rr * 0.72, (x, y, u, v) => {
              if (v > 0.35) return C.F0;
              return v > 0.0 ? C.F1 : (p < 0.75 ? C.FW : C.F2);
            });
          }
        }
      }, C.K);
    }

    // Tapered cork stopper
    part(() => {
      for (let y = 7; y <= 15; y++) {
        const p = (y - 7) / 8;
        const hw = 5.4 - p * 1.1;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          let c = dx < -1 ? C.C3 : dx < 2 ? C.C2 : C.C0;
          if (y === 7) c = dx < 1 ? C.C3 : C.C1;
          if ((Math.floor(dx + y * 2) % 5 === 0) && dx > -3) c = C.C1;
          px(cx + dx, y, c);
        }
      }
    }, C.K);

    // Slender glass elixir bottle & radiant shimmering golden liquid inside
    const liqLevel = 33.5;
    part(() => {
      for (let y = 14; y <= 58; y++) {
        const hw = bottleHalfWidth(y);
        if (hw < 0) continue;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const x = cx + dx;
          const u = dx / (hw || 1);
          const edgeDist = hw - Math.abs(dx);
          const wave = Math.sin(dx * 0.28 + a * 2) * 1.15;
          const inLiquid = (y > liqLevel + wave) && y < 56.5 && edgeDist > 1.7;

          if (inLiquid) {
            // Radiant shimmering golden elixir
            const depth = (y - (liqLevel + wave)) / 24;
            let c;
            if (y < liqLevel + wave + 2.4) {
              c = Math.abs(u) < 0.65 ? C.GW : C.G4;
            } else {
              const l = 0.85 - depth * 0.35 - Math.abs(u) * 0.35 - (u > 0 ? 0.12 : 0);
              c = l > 0.66 ? C.G4 : l > 0.44 ? C.G3 : l > 0.22 ? C.G2 : C.G1;
              if (depth > 0.82 && Math.abs(u) > 0.3) c = C.G0;
            }
            // Internal floating bright shimmer bubbles inside elixir
            const b1y = 53 - ((t * 0.45) % 18);
            const b2y = 51 - (((t + 20) * 0.38) % 16);
            if (Math.hypot(dx + 4, y - b1y) < 1.5 || Math.hypot(dx - 5, y - b2y) < 1.2) {
              c = C.GW;
            }
            px(x, y, c);
          } else {
            // Translucent cool blue-white glass bottle wall & empty upper chamber
            let c;
            if (edgeDist < 1.6) {
              c = u < 0 ? C.GL3 : C.GL1;
              if (u > 0.78 && y > 28) c = C.GL0;
            } else if (y <= 17) {
              c = u < 0 ? C.GLW : C.GL2;
            } else if (y > 55.5) {
              c = C.GL1;
            } else {
              c = u < -0.25 ? C.GL2 : u < 0.35 ? C.GL1 : C.GL0;
            }
            px(x, y, c);
          }
        }
      }

      // Crisp curved double glass specular streak down left shoulder
      for (let y = 30; y <= 49; y++) {
        const hw = bottleHalfWidth(y);
        const sx = Math.round(cx - hw + 3.2);
        if (y === 41 || y === 42) continue;
        px(sx, y, C.GLW);
        if (y < 40) px(sx + 1, y, C.GL3);
      }
      // Neck highlight
      px(cx - 3, 19, C.GLW); px(cx - 3, 20, C.GLW); px(cx - 3, 21, C.GLW);
      // Warm rim reflection on right base
      for (let y = 45; y <= 52; y++) {
        const hw = bottleHalfWidth(y);
        px(Math.round(cx + hw - 2.5), y, C.G4);
      }
      // Ornate gold base ring foot
      for (let dx = -9; dx <= 9; dx++) {
        px(cx + dx, 57, dx < 2 ? C.G3 : C.G1);
        px(cx + dx, 58, C.G0);
      }
    }, C.K);

    // Crimson & gold knotted cord collar tying the white wings to the bottle neck
    part(() => {
      for (let dx = -6; dx <= 6; dx++) {
        px(cx + dx, 24, dx < 0 ? C.R2 : C.R1);
        px(cx + dx, 25, C.R0);
      }
      // Center gold emblem medallion holding the cord & wings
      ellipse(cx, 25, 2.8, 2.8, (x, y, u, v) => (u + v < 0 ? C.GW : C.G2));
      px(cx, 25, C.R2);
    }, C.K);

    // Rising golden star sparkles dancing upward out of the elixir
    const sparks = [
      [18, 42, 0], [50, 38, 12], [22, 14, 24], [46, 13, 36]
    ];
    for (let i = 0; i < sparks.length; i++) {
      const [sx, sy, off] = sparks[i];
      const ph = ((t + off) % 24) / 24;
      const yy = Math.round(sy - ph * 8);
      if (yy < 5) continue;
      const r = ph < 0.2 ? 1 : ph < 0.45 ? 2 : ph < 0.7 ? 1 : 0;
      if (r > 0) star4(sx, yy, r, C.GW, C.G3);
      else px(sx, yy, C.G4);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_elixir_gold_16bit;
},
function(){
const tool_mana_crystal_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#131838"),
    B0: rgb("#162c66"),
    B1: rgb("#1d499e"),
    B2: rgb("#286fd1"),
    B3: rgb("#3c9df0"),
    B4: rgb("#70ccff"),
    B5: rgb("#b8eeff"),
    BW: rgb("#f2fcff"),
    W: rgb("#ffffff")
  };

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, fn) {
    let minY = 999, maxY = -999;
    for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const x0 = pts[i][0], y0 = pts[i][1] - 0.01, x1 = pts[j][0], y1 = pts[j][1] - 0.01;
        if ((y0 > y) !== (y1 > y)) xs.push(x0 + (x1 - x0) * (y - y0) / (y1 - y0));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
    }
  }

  function star4(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 : c1;
      px(x + k, y, col); px(x - k, y, col);
      px(x, y + k, col); px(x, y - k, col);
    }
  }

  function drawShard(sx, sy, sz, pulse) {
    part(() => {
      poly([[sx, sy - sz * 1.4], [sx + sz, sy], [sx, sy + sz * 1.4], [sx - sz, sy]], (x, y) => {
        if (x < sx && y < sy) return pulse > 0.5 ? C.W : C.B5;
        if (x >= sx && y < sy) return C.B4;
        if (x < sx) return C.B3;
        return C.B1;
      });
    }, C.K);
  }

  function render(t) {
    const a = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(a) * 2.8);
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);
    const cx = 34;
    const cy = 34 + bob;

    // Tiny satellite mana shards orbiting slowly behind/beside main octahedron
    const s1y = cy - 11 + Math.round(Math.sin(a + 1.2) * 4.5);
    const s2y = cy + 12 + Math.round(Math.cos(a + 0.5) * 4.0);
    drawShard(14, s1y, 4.2, pulse);
    drawShard(54, s2y, 3.6, 1 - pulse);

    // Main dramatic octahedral blue mana crystal
    const top = [cx, cy - 23];
    const bot = [cx, cy + 23];
    const left = [cx - 16, cy];
    const right = [cx + 16, cy];
    const midL = [cx - 5, cy - 2];
    const midR = [cx + 6, cy + 2];

    part(() => {
      // Facet 1: Brightest upper-left face
      poly([top, midL, left], (x, y) => {
        const d = (y - top[1]) / 23;
        return d < 0.45 ? (pulse > 0.45 ? C.W : C.B5) : C.B4;
      });
      // Facet 2: Luminous center-upper facet
      poly([top, midR, midL], (x, y) => {
        const d = (y - top[1]) / 25;
        if (d < 0.28) return C.BW;
        return (pulse > 0.55 && d > 0.58) ? C.B5 : C.B3;
      });
      // Facet 3: Medium sky-blue upper-right face
      poly([top, right, midR], (x, y) => {
        const d = (y - top[1]) / 23;
        return d < 0.5 ? C.B3 : C.B2;
      });
      // Facet 4: Lower-left cobalt face
      poly([left, midL, bot], (x, y) => {
        const d = (bot[1] - y) / 25;
        return d > 0.65 ? C.B3 : d > 0.35 ? C.B2 : C.B1;
      });
      // Facet 5: Lower center face glowing from within
      poly([midL, midR, bot], (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d < 9 + pulse * 3) return pulse > 0.55 ? C.B5 : C.B4;
        return (y < cy + 12) ? C.B2 : C.B1;
      });
      // Facet 6: Deepest sapphire lower-right shadow face
      poly([midR, right, bot], (x, y) => {
        const d = (bot[1] - y) / 23;
        return d > 0.55 ? C.B1 : C.B0;
      });

      // Razor-crisp gleaming white facet edge ridges
      line(top[0], top[1], midL[0], midL[1], C.W);
      line(left[0], left[1], midL[0], midL[1], C.B5);
      line(midL[0], midL[1], midR[0], midR[1], pulse > 0.4 ? C.W : C.B5);
      line(top[0], top[1], midR[0], midR[1], C.B4);
      line(midL[0], midL[1], bot[0], bot[1], C.B4);
      line(midR[0], midR[1], bot[0], bot[1], C.B2);

      // Luminous pulsing core diamond glint inside center
      const coreR = pulse > 0.6 ? 3 : 2;
      star4(cx - 1, cy - 1, coreR, C.W, C.B5);

      // Subtle inner diagonal crystal refraction streaks
      line(cx - 11, cy - 4, cx - 7, cy - 9, C.BW);
      line(cx + 8, cy - 7, cx + 11, cy - 3, C.B4);
      line(cx - 6, cy + 11, cx - 2, cy + 16, C.B3);
    }, C.K);

    // Floating twinkling mana sparkles around apex & flanks
    const sp1 = t % 24;
    if (sp1 < 8) star4(cx + 2, cy - 23, sp1 < 2 ? 1 : sp1 < 5 ? 3 : 2, C.W, C.B5);
    const sp2 = (t + 10) % 24;
    if (sp2 < 7) star4(19, 44 + bob, sp2 < 3 ? 2 : 1, C.W, C.B4);
    const sp3 = (t + 18) % 24;
    if (sp3 < 6) star4(50, 21 + bob, sp3 < 3 ? 2 : 1, C.W, C.B5);
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_mana_crystal_16bit;
},
function(){
const tool_iron_key_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#1c1721"),
    I0: rgb("#2d2a33"),
    I1: rgb("#45424f"),
    I2: rgb("#636170"),
    I3: rgb("#898999"),
    I4: rgb("#b6b9c9"),
    IW: rgb("#e6eaf5"),
    R0: rgb("#4f2d1e"),
    R1: rgb("#7d4729"),
    R2: rgb("#a86538")
  };

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function render(t) {
    const a = (t / 48) * Math.PI * 2;
    // Subtle aged iron key sway / rocking tilt around center
    const ang = -Math.PI / 4 + Math.sin(a) * 0.06;
    const ux = Math.cos(ang), uy = Math.sin(ang); // along shaft toward teeth
    const vx = -uy, vy = ux;                     // perpendicular (positive = lower-right side for teeth)
    const cx = 34, cy = 34 + Math.round(Math.sin(a * 2) * 0.8);
    const sheenPos = -24 + ((t % 40) / 40) * 56;

    // Thick aged iron key drawn in rotated local (s, w) coords
    part(() => {
      for (let y = 5; y <= 62; y++) {
        for (let x = 5; x <= 62; x++) {
          const dx = x - cx, dy = y - cy;
          const s = dx * ux + dy * uy;
          const w = dx * vx + dy * vy;

          let hit = false;
          let zone = 0; // 1=bow, 2=collar, 3=shaft, 4=bit/teeth
          let rust = false;

          // Ornate trefoil / circular iron bow handle centered at s=-16
          const bs = s + 16;
          const bd = Math.hypot(bs, w);
          if (bd <= 12.2 && bd >= 6.4) { hit = true; zone = 1; }
          // Trefoil bump accents around bow ring
          if (Math.hypot(bs + 11.2, w) <= 3.6 && Math.hypot(bs + 11.2, w) >= 0.0) { hit = true; zone = 1; }
          if (Math.hypot(bs + 3.0, w - 11.0) <= 3.2) { hit = true; zone = 1; }
          if (Math.hypot(bs + 3.0, w + 11.0) <= 3.2) { hit = true; zone = 1; }
          // Inner ornate bar opening inside bow
          if (bd < 6.0) hit = false;
          if (bd < 7.2 && Math.abs(w) < 1.35 && bs > -7 && bs < 8) { hit = true; zone = 1; }

          // Decorative collar molding bands joining bow to shaft
          if (s >= -5.5 && s <= -1.0 && Math.abs(w) <= 5.0) { hit = true; zone = 2; }
          if (s >= -1.0 && s <= 2.0 && Math.abs(w) <= 3.8) { hit = true; zone = 2; }

          // Sturdy cylindrical iron shaft
          if (s >= -4 && s <= 27.5 && Math.abs(w) <= 2.9) { hit = true; zone = 3; }
          // Rounded tip knob at far end of key
          if (Math.hypot(s - 27.0, w) <= 3.4) { hit = true; zone = 3; }

          // Classic stepped notched dungeon key bit / teeth projecting down-right (w > 0)
          if (s >= 13.5 && s <= 25.0 && w >= 2.0 && w <= 13.5) {
            hit = true; zone = 4;
            // Carve authentic stepped key ward notches!
            if (s >= 17.5 && s <= 20.6 && w >= 7.8) hit = false;
            if (s >= 15.8 && s <= 17.6 && w >= 5.0 && w <= 7.8) hit = false;
            if (s >= 21.5 && s <= 23.2 && w >= 6.0 && w <= 9.2) hit = false;
          }

          if (!hit) continue;

          // Subtle antique oxidized rust patches in crevices
          const h = Math.sin(x * 0.9 + y * 0.7) * Math.cos(x * 0.4 - y * 1.1);
          if (zone === 1 && bd > 9.4 && h > 0.72) rust = true;
          if (zone === 4 && w > 6.5 && h > 0.68) rust = true;
          if (zone === 2 && s < -3.5 && h > 0.52) rust = true;

          // Dull metallic glint sweep along iron
          const ds = Math.abs(s - sheenPos - w * 0.25);
          if (ds < 2.2) {
            px(x, y, ds < 0.95 ? C.IW : C.I4);
            continue;
          }

          let c;
          if (rust) {
            c = (w < 0) ? C.R2 : (h > 0.78 ? C.R0 : C.R1);
          } else if (zone === 1) {
            const lum = -0.35 * (w / 12) - 0.3 * (bs / 12) + 0.55;
            c = lum > 0.65 ? C.I4 : lum > 0.42 ? C.I3 : lum > 0.2 ? C.I2 : lum > 0.0 ? C.I1 : C.I0;
          } else if (zone === 2) {
            c = (w < -1.0) ? C.I4 : (w < 1.2) ? C.I2 : C.I0;
            if (Math.abs(s + 3.2) < 0.7) c = C.I0;
          } else if (zone === 3) {
            c = (w < -1.1) ? C.I4 : (w < 0.1) ? C.I3 : (w < 1.4) ? C.I2 : C.I0;
          } else {
            c = (s < 15.2 || w > 11.8) ? C.I3 : (s > 23.0) ? C.I0 : (w < 6.0 ? C.I2 : C.I1);
            if (w > 11.5 && s < 17.5) c = C.I4;
          }
          px(x, y, c);
        }
      }
    }, C.K);

    // Subtle dull glint spark on key tip when sheen reaches bit
    if (sheenPos > 16 && sheenPos < 26) {
      const gx = 48, gy = 14;
      px(gx, gy, C.IW);
      px(gx + 1, gy, C.I4); px(gx - 1, gy, C.I4);
      px(gx, gy + 1, C.I4); px(gx, gy - 1, C.I4);
    }
    // Soft metallic dot glint on bow top-left
    if (t >= 6 && t <= 12) {
      px(14, 44, C.IW); px(13, 44, C.I4); px(14, 43, C.I4);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_iron_key_16bit;
},
function(){
const tool_treasure_map_roll_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#261717"),
    P0: rgb("#6e4426"),
    P1: rgb("#9c6639"),
    P2: rgb("#c99457"),
    P3: rgb("#e6be7c"),
    P4: rgb("#f7dfb0"),
    PW: rgb("#fff4d6"),
    R0: rgb("#4a0c1b"),
    R1: rgb("#7d162a"),
    R2: rgb("#bd283c"),
    R3: rgb("#eb4b55"),
    R4: rgb("#ff8f8c"),
    G0: rgb("#8a581c"),
    G1: rgb("#e6b84c"),
    W0: rgb("#407099")
  };

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function star4(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 : c1;
      px(x + k, y, col); px(x - k, y, col);
      px(x, y + k, col); px(x, y - k, col);
    }
  }

  function render(t) {
    const a = (t / 48) * Math.PI * 2;
    const cx = 34, cy = 34;
    const ang = -Math.PI / 4 + 0.08;
    const ux = Math.cos(ang), uy = Math.sin(ang); // along scroll length
    const vx = -uy, vy = ux;                     // perpendicular width
    const flutter = Math.sin(a * 2);
    const sheenPos = -24 + ((t % 40) / 40) * 52;

    // Peeking slightly unrolled treasure map corner flap curling out bottom-right!
    part(() => {
      for (let s = -18; s <= 10; s += 0.45) {
        const p = (s + 18) / 28;
        const flapLen = 13.5 * Math.sin(p * Math.PI * 0.92) + 3.0 + flutter * 0.55;
        for (let w = 8.0; w <= 8.0 + flapLen; w += 0.45) {
          const x = Math.round(cx + ux * s + vx * w);
          const y = Math.round(cy + uy * s + vy * w);
          let c = w < 10.5 ? C.P1 : w < 13.5 ? C.P2 : w > 8.0 + flapLen - 1.5 ? C.P4 : C.P3;
          // Miniature ocean wave line peeking out
          if (Math.abs(w - 13.0) < 0.7 && s > -13 && s < -4 && Math.floor(s) % 3 !== 0) c = C.W0;
          // Dashed red treasure trail
          if (Math.abs(w - (14.5 + Math.sin(s * 0.25) * 1.4)) < 0.7 && s > -8 && s < 3 && Math.floor(s) % 4 < 2) {
            c = C.R2;
          }
          // Tiny iconic red 'X' mark on peeking map flap!
          const xs = s - 4.0, xw = w - 15.0;
          if (Math.abs(xs) <= 2.3 && Math.abs(xw) <= 2.3 && (Math.abs(xs - xw) < 0.9 || Math.abs(xs + xw) < 0.9)) {
            c = C.R2;
          }
          px(x, y, c);
        }
      }
    }, C.K);

    // Cylindrical rolled brown aged parchment body
    part(() => {
      for (let y = 5; y <= 62; y++) {
        for (let x = 5; x <= 62; x++) {
          const dx = x - cx, dy = y - cy;
          const s = dx * ux + dy * uy;
          const w = dx * vx + dy * vy;
          if (s < -23.5 || s > 23.5 || Math.abs(w) > 10.2) continue;

          // Subtle weathered aged parchment texture
          const tex = Math.sin(s * 0.65 + w * 0.9) * Math.cos(s * 0.3 - w * 1.3);
          const ds = Math.abs(s - sheenPos + w * 0.4);
          let c;
          if (ds < 2.1 && Math.abs(s) > 4.5) {
            c = C.PW;
          } else {
            const lum = -0.58 * (w / 10.2) + 0.48;
            c = lum > 0.78 ? C.P4 : lum > 0.55 ? C.P3 : lum > 0.3 ? C.P2 : lum > 0.08 ? C.P1 : C.P0;
            if (tex > 0.65 && c === C.P3) c = C.P2;
            if (tex < -0.6 && c === C.P2) c = C.P3;
            // Darker aged rim along scroll edges
            if (Math.abs(s) > 21.8) c = w < 0 ? C.P1 : C.P0;
          }
          // Subtle notch tear on parchment corner
          if (s > -14 && s < -12 && w > 8.2) continue;
          px(x, y, c);
        }
      }

      // Curled spiral parchment openings visible at both ends of scroll!
      for (const endS of [-23.0, 23.0]) {
        const ex = cx + ux * endS;
        const ey = cy + uy * endS;
        ellipse(ex, ey, 5.4, 9.8, (x, y) => {
          const dx = x - ex, dy = y - ey;
          const ls = dx * ux + dy * uy;
          const lw = dx * vx + dy * vy;
          const d = Math.hypot(ls / 5.0, lw / 9.4);
          if (d > 1.0) return null;
          // Distinct concentric spiral dark rings inside scroll roll
          if (endS > 0) {
            const ang2 = Math.atan2(lw, ls * 1.6);
            const sp = (d * 2.8 + ang2 / (Math.PI * 2) + 4) % 1;
            if (sp < 0.22 && d > 0.14 && d < 0.9) return C.P0;
            return d < 0.22 ? C.K : lw < -1.5 ? C.PW : C.P3;
          }
          return lw < -1.5 ? C.P4 : C.P1;
        });
      }
    }, C.K);

    // Snug crimson silk ribbon wrapped around center of scroll (s from -4.2 to 4.2)
    part(() => {
      for (let y = 16; y <= 52; y++) {
        for (let x = 16; x <= 52; x++) {
          const dx = x - cx, dy = y - cy;
          const s = dx * ux + dy * uy;
          const w = dx * vx + dy * vy;
          if (Math.abs(s) > 4.2 || Math.abs(w) > 11.4) continue;
          let c = w < -4 ? C.R3 : w < 2 ? C.R2 : w < 7 ? C.R1 : C.R0;
          if (Math.abs(s) > 3.1) c = w < 0 ? C.G1 : C.G0;
          if (w < -6 && Math.abs(s) < 2) c = C.R4;
          px(x, y, c);
        }
      }
    }, C.K);

    // Charming crimson bow loops + two fluttering ribbon tails blowing gently
    const bx = cx + vx * -7.5, by = cy + vy * -7.5;
    part(() => {
      // Fluttering tail 1 (draping upward-left slightly)
      for (let k = 0; k <= 20; k++) {
        const p = k / 20;
        const tx = bx - 2 - p * 12 + Math.sin(p * 4.5 - a * 2) * (p * 3.2);
        const ty = by - 2 - p * 6 - p * 2 + Math.cos(p * 3.8 - a * 2) * (p * 2.2);
        const hw = 1.9 + p * 0.8;
        ellipse(tx, ty, hw, hw * 0.72, (x, y, u, v) => (v < 0 ? C.R3 : C.R1));
      }
      // Fluttering tail 2 (draping gently right-up)
      for (let k = 0; k <= 18; k++) {
        const p = k / 18;
        const tx = bx + 3 + p * 11 + Math.cos(p * 4.2 - a * 2) * (p * 2.6);
        const ty = by - 3 - p * 9 + Math.sin(p * 3.5 - a * 2) * (p * 2.0);
        const hw = 1.8 + p * 0.6;
        ellipse(tx, ty, hw, hw * 0.72, (x, y, u, v) => (v < 0 ? C.R3 : C.R0));
      }
      // Two plump silk bow loops
      ellipse(bx - 5.5, by - 2.5, 4.6, 3.0, (x, y, u, v) => {
        if (Math.hypot(u, v) < 0.35) return C.R0;
        return v < -0.1 ? C.R4 : v > 0.4 ? C.R1 : C.R3;
      });
      ellipse(bx + 5.5, by - 2.5, 4.6, 3.0, (x, y, u, v) => {
        if (Math.hypot(u, v) < 0.35) return C.R0;
        return v < -0.1 ? C.R4 : v > 0.4 ? C.R1 : C.R2;
      });
      // Center silk knot button
      ellipse(bx, by - 1.5, 2.8, 2.8, (x, y, u, v) => (u + v < -0.1 ? C.R4 : v > 0.35 ? C.R0 : C.R2));
      px(bx - 1, by - 2, C.R4);
    }, C.K);

    // Warm golden sparkle glints on parchment & X mark
    const sp1 = (t + 6) % 24;
    if (sp1 < 7) star4(44, 46, sp1 < 3 ? 2 : 1, C.PW, C.G1);
    const sp2 = (t + 16) % 24;
    if (sp2 < 6) star4(48, 17, sp2 < 3 ? 2 : 1, C.PW, C.P4);
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_treasure_map_roll_16bit;
}
]);
