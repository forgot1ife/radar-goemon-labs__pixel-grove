window.pixelBatch("7021-mono",[
function(){
const braille_refresh_display_mono = (() => {
  // 点が上下する点字ディスプレイ　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S); // 0 clear, 1 W, 2 K

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) { return (BAYER[y & 3][x & 3] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function setB(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) base[yi * S + xi] = v;
  }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) out[yi * S + xi] = c;
  }
  function distSeg(px0, py0, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px0 - ax) * dx + (py0 - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px0 - (ax + dx * t), py0 - (ay + dy * t));
  }
  function ptInPoly(px0, py0, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py0) !== (yj > py0)) && (px0 < (xj - xi) * (py0 - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polyDist(px0, py0, pts) {
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px0, py0, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return ptInPoly(px0, py0, pts) ? d : -d;
  }

  // Rear braided USB cable loop curving behind the device
  const cablePts = [
    [48, 49], [43, 39], [45, 31], [54, 27], [65, 29],
    [76, 33], [88, 29], [99, 25], [108, 30], [110, 41], [106, 49]
  ];
  for (let y = 20; y < 56; y++) {
    for (let x = 35; x < 120; x++) {
      let minD = 1e9, segU = 0;
      for (let i = 0; i < cablePts.length - 1; i++) {
        const ax = cablePts[i][0], ay = cablePts[i][1];
        const bx = cablePts[i + 1][0], by = cablePts[i + 1][1];
        const d = distSeg(x, y, ax, ay, bx, by);
        if (d < minD) {
          minD = d;
          segU = i + clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1);
        }
      }
      if (minD <= 5.2) {
        if (minD >= 3.0) setB(x, y, 2);
        else {
          const stripe = ((segU * 5 + (x + y) * 0.25) | 0) & 1;
          const hl = minD < 1.5 && y < 38;
          setB(x, y, hl ? 1 : (stripe && bayer(x, y) < 0.72 ? 2 : (bayer(x, y) < 0.42 ? 2 : 1)));
        }
      }
    }
  }

  // Rubber feet protruding slightly under bottom corners
  for (const fx of [28, 128]) {
    for (let y = 114; y <= 128; y++) {
      for (let x = fx - 12; x <= fx + 12; x++) {
        const dx = Math.abs(x - fx);
        const w = 11 - (y - 114) * 0.2;
        if (dx <= w && y <= 126) {
          const edge = dx > w - 2.3 || y >= 124;
          setB(x, y, edge ? 2 : (bayer(x, y) < (y > 120 ? 0.85 : 0.65) ? 2 : 1));
        }
      }
    }
  }

  // Main chassis outer silhouette (angled ergonomic braille terminal)
  const outer = [
    [22, 48], [134, 48], [141, 66], [143, 102],
    [138, 117], [18, 117], [13, 102], [15, 66]
  ];
  const deck = [
    [24, 52], [132, 52], [137, 94], [19, 94]
  ];
  const pinWell = [
    [24, 72], [132, 72], [134, 89], [22, 89]
  ];
  const bezel = [
    [17, 96], [139, 96], [137, 113], [19, 113]
  ];

  for (let y = 44; y <= 122; y++) {
    for (let x = 10; x <= 146; x++) {
      const dO = polyDist(x, y, outer);
      if (dO < 0) continue;

      // Grounded ink rim with extra weight underneath
      if (dO < (y > 106 ? 3.4 : 2.6)) {
        setB(x, y, 2);
        continue;
      }

      const dD = polyDist(x, y, deck);
      const dB = polyDist(x, y, bezel);
      const dW = polyDist(x, y, pinWell);

      if (dD >= 0) {
        // Upper angled dark slate deck with specular top rim
        const v = (y - 52) / 42;
        const grain = hash(x >> 1, y >> 1) * 0.08;
        if (y < 55) {
          setB(x, y, (x > 28 && x < 126 && ((x + y) & 15) > 2) ? 1 : 2);
        } else if (y < 57) {
          setB(x, y, 2);
        } else if (dW >= 0) {
          // Recessed dark pin well
          const wellEdge = dW < 2.2;
          const wellShade = 0.72 + (y - 72) * 0.012 + grain;
          setB(x, y, wellEdge ? 2 : (y < 75 && bayer(x, y) < 0.88 ? 2 : (bayer(x, y) < wellShade ? 2 : 1)));
        } else {
          // Surrounding angled deck with cross-hatch shadow flanks
          const sideDark = (x < 34 || x > 122) ? 0.22 : 0;
          const hatch = ((x - y) % 5 === 0) && sideDark > 0;
          const dens = 0.36 + v * 0.26 + sideDark + grain;
          setB(x, y, hatch || bayer(x, y) < dens ? 2 : 1);
        }
      } else if (dB >= 0) {
        // Front vertical bezel face
        const v = (y - 96) / 17;
        const topLip = y < 98.5;
        const hlBand = y >= 99 && y < 101 && x > 24 && x < 132;
        if (topLip) setB(x, y, 2);
        else if (hlBand) setB(x, y, bayer(x, y) < 0.22 ? 2 : 1);
        else {
          const hatch = ((x + y) % 6 === 0) && y > 106;
          setB(x, y, hatch || bayer(x, y) < 0.56 + v * 0.32 ? 2 : 1);
        }
      } else {
        // Chamfered side rails separating deck & bezel
        const rib = (y >= 94 && y < 96);
        setB(x, y, rib ? 1 : 2);
      }
    }
  }

  // Static upper Perkins-style braille input keys (row y=59..68)
  function drawKey(x0, y0, w, h, lightTop) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const edge = x === x0 || y === y0 || x === x0 + w - 1 || y === y0 + h - 1;
        if (edge) setB(x, y, 2);
        else if (y === y0 + 1) setB(x, y, 1);
        else if (y === y0 + h - 2) setB(x, y, 2);
        else {
          const d = lightTop ? 0.22 : 0.44;
          setB(x, y, bayer(x, y) < d + (y - y0) * 0.04 ? 2 : 1);
        }
      }
    }
  }
  const topKeys = [28, 39, 50, 61, 86, 97, 108, 119];
  for (const kx of topKeys) drawKey(kx, 59, 9, 9, true);
  // Center menu rocker cap
  drawKey(72, 60, 12, 8, false);

  // Subtle etched routing ticks on top edge of pin well
  for (let i = 0; i < 12; i++) {
    const rx = 28 + i * 8.6;
    for (let dy = 0; dy < 3; dy++) setB(Math.round(rx), 70 + dy, 1);
  }

  // Front thumb navigation bars & bezel screws
  for (const tx of [24, 42, 60, 82, 100, 118]) {
    drawKey(tx, 102, 14, 7, false);
  }
  // Tiny central LED recess housing
  for (let y = 103; y <= 109; y++) {
    for (let x = 75; x <= 81; x++) {
      setB(x, y, (x === 75 || x === 81 || y === 103 || y === 109) ? 2 : 1);
    }
  }

  // Small cast contact shadow oval beneath the device
  for (let y = 123; y <= 132; y++) {
    for (let x = 18; x <= 138; x++) {
      const u = (x - 78) / 58, v = (y - 127.5) / 4.2;
      const r = u * u + v * v;
      if (r < 1 && base[y * S + x] === 0) {
        if (bayer(x, y) < (1 - r) * 0.68) setB(x, y, 2);
      }
    }
  }

  // Build 12 braille cells x 2 cols x 3 rows = 72 crisp movable pins!
  const cols = [];
  for (let c = 0; c < 12; c++) {
    const cx = 27 + c * 8.8;
    cols.push(cx);
    cols.push(cx + 3.6);
  }

  function drawPin(cx, cy, lift) {
    const x = Math.round(cx), y = Math.round(cy - lift);
    const h = 3 + Math.round(lift * 0.65);
    // Cast dark shadow collar under raised pin
    for (let sy = 0; sy < 2; sy++) {
      for (let sx = -1; sx <= 1; sx++) {
        px(x + sx, Math.round(cy) + sy + 1, K);
      }
    }
    // Pin black contour frame
    for (let py = y - 1; py <= y + h; py++) {
      for (let px0 = x - 2; px0 <= x + 2; px0++) {
        const corner = (px0 === x - 2 || px0 === x + 2) && (py === y - 1 || py === y + h);
        if (corner) continue;
        const rim = px0 === x - 2 || px0 === x + 2 || py === y - 1 || py === y + h;
        if (rim) px(px0, py, K);
        else if (py <= y + 1) px(px0, py, W);
        else px(px0, py, (px0 === x + 1 || py === y + h - 1) ? K : W);
      }
    }
  }

  function drawSpark(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(cx + i, cy - 1, K); px(cx + i, cy + 1, K);
      px(cx - 1, cy + i, K); px(cx + 1, cy + i, K);
    }
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, W); px(cx, cy + i, W);
    }
    px(cx - 1, cy, W); px(cx + 1, cy, W);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Traveling left-to-right braille pin wave with staggered row ripples
    for (let ci = 0; ci < cols.length; ci++) {
      const u = ci / (cols.length - 1);
      for (let ri = 0; ri < 3; ri++) {
        const cellPattern = ((ci * 7 + ri * 5) % 4) !== 0;
        const baseWave = Math.sin(phase - u * Math.PI * 4 - ri * 0.75);
        const raw = Math.max(0, baseWave);
        const lift = cellPattern ? Math.round(raw * 4.2) : Math.round(raw * 2.2);
        const px0 = cols[ci] + (ri - 1) * 0.0;
        const py0 = 76 + ri * 4.5;
        if (lift > 0 || cellPattern) {
          drawPin(px0, py0, lift);
        } else {
          // Flat recessed socket dimple
          px(Math.round(px0), Math.round(py0), K);
          px(Math.round(px0) + 1, Math.round(py0), K);
        }
      }
    }

    // Specular sheen gliding along the upper chassis rim
    const sx = 28 + Math.round(((t / 48) * 102));
    for (let i = -6; i <= 6; i++) {
      const x = sx + i;
      if (x > 26 && x < 130) {
        px(x, 53, W);
        if (Math.abs(i) < 4) px(x, 54, W);
      }
    }

    // Rhythmic indicator LED pulse + crisp glint
    const ledOn = Math.sin(phase * 2) > -0.1;
    if (ledOn) {
      for (let y = 104; y <= 108; y++) for (let x = 76; x <= 80; x++) px(x, y, W);
      if (Math.sin(phase * 2) > 0.65) drawSpark(78, 106, 5);
    } else {
      for (let y = 104; y <= 108; y++) for (let x = 76; x <= 80; x++) px(x, y, bayer(x, y) < 0.7 ? K : W);
    }

    // Traveling peak glint right above active wave crest
    const crestX = 28 + Math.round(((t % 24) / 24) * 100);
    const spR = Math.round(4.5 * Math.sin(((t % 24) / 24) * Math.PI));
    if (spR >= 2) drawSpark(crestX, 68, spR);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return braille_refresh_display_mono;
},
function(){
const monk_strap_dress_shoe_mono = (() => {
  // 銀のバックル付き革モンク靴　12fps・42コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S);

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) { return (BAYER[y & 3][x & 3] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setB(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) base[yi * S + xi] = v;
  }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) out[yi * S + xi] = c;
  }
  function distSeg(px0, py0, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px0 - ax) * dx + (py0 - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px0 - (ax + dx * t), py0 - (ay + dy * t));
  }
  function ptInPoly(px0, py0, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py0) !== (yj > py0)) && (px0 < (xj - xi) * (py0 - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polyDist(px0, py0, pts) {
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px0, py0, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return ptInPoly(px0, py0, pts) ? d : -d;
  }

  // Shoe outer silhouette facing RIGHT
  const shoePoly = [
    [22, 48], [32, 42], [44, 44], [55, 51], [67, 57],
    [82, 65], [96, 75], [114, 80], [129, 85], [137, 92],
    [139, 102], [136, 111], [125, 115], [94, 116], [76, 114],
    [60, 111], [48, 115], [23, 115], [17, 108], [16, 86], [18, 62]
  ];
  const collarOpening = [
    [25, 45], [37, 46], [52, 53], [63, 60], [50, 62], [35, 56], [24, 51]
  ];
  const strapPoly = [
    [40, 65], [76, 56], [85, 70], [45, 81]
  ];
  const bucklePoly = [
    [61, 61], [78, 57], [83, 73], [65, 78]
  ];
  const toeCapPoly = [
    [95, 77], [116, 81], [132, 87], [137, 98], [133, 107], [93, 107], [88, 92]
  ];

  // Build static mask of the shoe for crisp glint clipping
  const shineMask = new Uint8Array(S * S);

  for (let y = 38; y <= 125; y++) {
    for (let x = 12; x <= 144; x++) {
      const d = polyDist(x, y, shoePoly);
      if (d < 0) continue;

      // Grounded ink rim
      if (d < (y > 105 ? 3.5 : 2.8)) {
        setB(x, y, 2);
        continue;
      }

      // Sole & sculpted wooden heel region
      const soleLine = x < 54 ? 105 : (x < 75 ? 105 - (x - 54) * 0.14 : 102 + Math.min(4, (x - 75) * 0.06));
      if (y >= soleLine) {
        if (y < soleLine + 2.4) {
          // Stitched welt highlight seam
          setB(x, y, ((x & 3) === 0) ? 2 : 1);
        } else if (y < soleLine + 4.4) {
          setB(x, y, 2);
        } else {
          // Dark stacked leather heel / sole edge with horizontal woodcut grooves
          const stackLine = (y - Math.round(soleLine)) % 3 === 0;
          const heelFront = x > 47 && x < 53 && y > 105;
          setB(x, y, heelFront || stackLine ? 2 : (bayer(x, y) < 0.78 ? 2 : 1));
        }
        continue;
      }

      // Dark collar lining inside shoe opening
      const dCol = polyDist(x, y, collarOpening);
      if (dCol >= 0) {
        const edgeRim = dCol < 1.8;
        const hatch = ((x + y) % 3 === 0);
        setB(x, y, edgeRim ? 2 : (hatch || bayer(x, y) < 0.8 ? 2 : 1));
        continue;
      }

      // Record leather upper mask for dynamic mirror polish sheen
      shineMask[y * S + x] = 1;

      // Curved leather body form shading (light from upper-left/top)
      const u = clamp((x - 18) / 120, 0, 1);
      const v = clamp((y - 45) / 62, 0, 1);
      // Curved contour lines imitating rich calfskin polish & creases
      let dens = 0.28 + v * 0.44 + (1 - u) * 0.16;

      // Heel counter seam curve
      const dHeelSeam = Math.hypot((x - 16) * 0.8, y - 92);
      if (Math.abs(dHeelSeam - 34) < 1.3 && y > 62) {
        setB(x, y, 2); continue;
      }
      if (Math.abs(dHeelSeam - 31) < 1.0 && y > 66 && ((x + y) % 4 < 2)) {
        setB(x, y, 1); continue;
      }

      // Toe cap mirror finish: high contrast glossy top highlight + deep dark belly curve
      const dToe = polyDist(x, y, toeCapPoly);
      if (dToe >= 0) {
        const tu = (x - 90) / 47, tv = (y - 78) / 29;
        // High-contrast woodcut mirror shine reflection!
        const specBand = Math.exp(-Math.pow((tu - 0.52 + (tv - 0.28) * 0.65) * 4.2, 2));
        dens = 0.22 + tv * 0.64 - specBand * 0.72;
        if (tv < 0.24 && tu > 0.15 && tu < 0.75) dens = 0.04;
        if (tv > 0.78) dens += 0.22;
      } else {
        // Curved vamp specular ridge & subtle diagonal woodcut engraving
        const vampRidge = Math.exp(-Math.pow(((y - 70) - (x - 62) * 0.36) / 6.5, 2));
        if (x > 62 && x < 105) dens -= vampRidge * 0.35;
        // Quarter leather contour hatching
        const hatch = x < 54 && y > 66 && ((Math.floor(x * 0.6 + y * 0.8) % 5) === 0);
        if (hatch) dens += 0.26;
      }

      // Broad curved highlight reflection across rounded heel back
      if (x < 34 && y > 56 && y < 86 && d > 4 && d < 9) dens -= 0.3;

      // Monk strap crossing over vamp
      const dStrap = polyDist(x, y, strapPoly);
      if (dStrap >= 0) {
        const strapEdge = dStrap < 2.1;
        if (strapEdge) { setB(x, y, 2); continue; }
        // Slight crisp top edge bevel highlight on strap
        const topEdge = distSeg(x, y, 40, 65, 76, 56) < 3.6;
        // Fine stitching dots along strap borders
        const stitchBot = Math.abs(distSeg(x, y, 45, 81, 85, 70) - 4.0) < 0.9 && ((x % 4) === 0);
        const stitchTop = Math.abs(distSeg(x, y, 40, 65, 76, 56) - 4.5) < 0.9 && ((x % 4) === 0);
        if (topEdge) setB(x, y, 1);
        else if (stitchBot || stitchTop) setB(x, y, 1);
        else setB(x, y, bayer(x, y) < 0.70 ? 2 : 1);
        // Subtle leather keeper loop right behind buckle
        if (x > 46 && x < 54 && y > 61 && y < 78) {
          if (x === 47 || x === 53) setB(x, y, 2);
          else if (x === 48) setB(x, y, 1);
        }
        continue;
      }

      // Crisp dark shadow directly beneath strap
      const underStrap = distSeg(x, y, 45, 82, 85, 71);
      if (underStrap < 4.5 && y > 71) dens += (4.5 - underStrap) * 0.14;

      // Subtle vertical stitching seams near arch
      if (Math.abs(distSeg(x, y, 52, 62, 66, 102)) < 1.1) { setB(x, y, 2); continue; }

      setB(x, y, bayer(x, y) < clamp(dens, 0.04, 0.94) ? 2 : 1);
    }
  }

  // Crisp silver rectangular buckle with beveled white frame & center prong pin
  for (let y = 55; y <= 82; y++) {
    for (let x = 58; x <= 86; x++) {
      const d = polyDist(x, y, bucklePoly);
      if (d < 0) continue;
      shineMask[y * S + x] = 0; // keep crisp silver buckle frame clear of leather polish sweep!
      if (d < 2.1) { setB(x, y, 2); continue; }
      // Hollow inner cutout opening
      const inner = [[66, 65], [75, 62.5], [78.5, 70], [69.5, 73]];
      const dIn = polyDist(x, y, inner);
      if (dIn >= 0) {
        // Horizontal metal prong bar bisecting buckle
        if (Math.abs(distSeg(x, y, 63, 69, 77, 65.5)) < 1.4) {
          setB(x, y, 1);
        } else if (Math.abs(distSeg(x, y, 63, 70.5, 77, 67)) < 1.2) {
          setB(x, y, 2);
        } else if (dIn < 1.6) {
          setB(x, y, 2);
        } else {
          setB(x, y, bayer(x, y) < 0.78 ? 2 : 1);
        }
      } else {
        // Gleaming bright silver frame
        const shade = (y > 70 && x > 72) ? 0.36 : 0.05;
        setB(x, y, bayer(x, y) < shade ? 2 : 1);
      }
    }
  }

  // Soft cast shadow ellipse under shoe sole & heel
  for (let y = 113; y <= 125; y++) {
    for (let x = 16; x <= 140; x++) {
      const u = (x - 77) / 60, v = (y - 118.5) / 5.2;
      const r = u * u + v * v;
      if (r < 1 && base[y * S + x] === 0 && bayer(x, y) < (1 - r) * 0.62) {
        setB(x, y, 2);
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(cx + i, cy - 1, K); px(cx + i, cy + 1, K);
      px(cx - 1, cy + i, K); px(cx + 1, cy + i, K);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(cx + i, cy + j, K);
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, W); px(cx, cy + i, W);
    }
    px(cx - 1, cy, W); px(cx + 1, cy, W); px(cx, cy - 1, W); px(cx, cy + 1, W);
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = ((frame % 42) + 42) % 42;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Sweeping crisp diagonal mirror-polish sheen sliding from vamp across toe cap
    const sPos = 55 + (t / 30) * 95;
    if (t < 32) {
      for (let y = 62; y <= 106; y++) {
        for (let x = 50; x <= 138; x++) {
          if (!shineMask[y * S + x]) continue;
          const dist = Math.abs((x + (y - 80) * 0.55) - sPos);
          if (dist < 4.5 && base[y * S + x] !== 0) {
            px(x, y, W);
          } else if (dist < 7.2 && ((x + y) & 1) === 0 && x > 86) {
            px(x, y, W);
          }
        }
      }
    }

    // Twinkling sharp star highlights on buckle & polished toe cap
    const rToe = Math.round(8.5 * pulse(t, 12, 18, 22, 29));
    if (rToe >= 2) sparkle(116, 86, rToe);
    const rBuckle = Math.round(7.0 * pulse(t, 2, 7, 11, 18));
    if (rBuckle >= 2) sparkle(70, 62, rBuckle);
    const rHeel = Math.round(5.0 * pulse(t, 28, 32, 35, 40));
    if (rHeel >= 2) sparkle(30, 66, rHeel);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return monk_strap_dress_shoe_mono;
},
function(){
const shamisen_bachi_plectrum_mono = (() => {
  // 銀杏型の白い三味線ばち　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S);

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) { return (BAYER[y & 3][x & 3] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px0, py0, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px0 - ax) * dx + (py0 - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px0 - (ax + dx * t), py0 - (ay + dy * t));
  }
  function ptInPoly(px0, py0, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py0) !== (yj > py0)) && (px0 < (xj - xi) * (py0 - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }

  // Precompute crisp upright ginkgo bachi into a compact reusable buffer once at init!
  const bachiPoly = [
    [-46, -42], [-30, -49], [0, -53], [30, -49], [46, -42],
    [34, -20], [22, 6], [15, 28], [16, 48], [14, 54],
    [-14, 54], [-16, 48], [-15, 28], [-22, 6], [-34, -20]
  ];
  const BW = 104, BH = 118; // local center at (52, 59)
  const bCx = 52, bCy = 59;
  const bachiBuf = new Uint8Array(BW * BH); // 0 clear, 1 W, 2 K
  const nEdges = bachiPoly.length;

  for (let by = 0; by < BH; by++) {
    const ly = by - bCy;
    for (let bx = 0; bx < BW; bx++) {
      const lx = bx - bCx;
      if (!ptInPoly(lx, ly, bachiPoly)) continue;
      let minD = 99;
      for (let i = 0, j = nEdges - 1; i < nEdges; j = i++) {
        const d = distSeg(lx, ly, bachiPoly[j][0], bachiPoly[j][1], bachiPoly[i][0], bachiPoly[i][1]);
        if (d < minD) minD = d;
      }
      if (minD < 3.1) { bachiBuf[by * BW + bx] = 2; continue; }

      const vn = (ly + 53) / 107;
      // Red braided decorative cord wrapped near handle base (ly: 25..42)
      if (ly >= 25 && ly <= 42) {
        if (ly < 27.2 || ly > 39.8) { bachiBuf[by * BW + bx] = 2; continue; }
        const cu = (lx + 15.5) / 31;
        const twist = ((Math.round(lx * 0.65 + ly * 1.15) % 4) + 4) % 4;
        const spec = Math.exp(-Math.pow((cu - 0.30) * 4.5, 2));
        if (twist === 0 && spec < 0.45) { bachiBuf[by * BW + bx] = 2; continue; }
        const d = 0.72 - spec * 0.50 + (cu - 0.4) * 0.25;
        bachiBuf[by * BW + bx] = bayer(bx, by) < clamp(d, 0.14, 0.94) ? 2 : 1;
        continue;
      }
      // Hollow dark butt cutout underneath cord
      if (ly > 42) {
        if (ly > 46 && Math.abs(lx) < 9.5) bachiBuf[by * BW + bx] = 2;
        else bachiBuf[by * BW + bx] = bayer(bx, by) < 0.28 + (lx > 0 ? 0.28 : 0) + (ly - 42) * 0.04 ? 2 : 1;
        continue;
      }
      // Gleaming ivory ginkgo blade body with crisp bevel lip & delicate fan grain
      if (vn < 0.085) {
        bachiBuf[by * BW + bx] = (vn > 0.064 && lx > -26 && lx < 36) ? (bayer(bx, by) < 0.38 ? 2 : 1) : 1;
        continue;
      }
      let dens = 0.03 + Math.pow(clamp((lx + 16) / 56, 0, 1), 1.35) * 0.56;
      const fan = lx / Math.max(14, 15 + (1 - vn) * 32);
      const stria = Math.abs(((fan * 8 + 10) % 1) - 0.5);
      if (stria < 0.06 && lx > -18 && vn > 0.12 && vn < 0.68) dens += 0.18;
      if (ly > 18) dens += (ly - 18) * 0.075;
      bachiBuf[by * BW + bx] = bayer(bx, by) < clamp(dens, 0.0, 0.88) ? 2 : 1;
    }
  }

  // Subtle resting cast shadow beneath handle butt
  for (let y = 128; y <= 141; y++) {
    for (let x = 58; x <= 132; x++) {
      const r = Math.hypot((x - 95) / 33, (y - 134.5) / 5.2);
      if (r < 1 && bayer(x, y) < (1 - r) * 0.58) base[y * S + x] = 2;
    }
  }

  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) out[yi * S + xi] = c;
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(cx + i, cy - 1, K); px(cx + i, cy + 1, K);
      px(cx - 1, cy + i, K); px(cx + 1, cy + i, K);
    }
    for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
    px(cx - 1, cy, W); px(cx + 1, cy, W);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    for (let i = 0; i < base.length; i++) out[i] = base[i] === 2 ? K : 0;

    // Gentle wrist-flick tilt oscillation (-0.54 rad leaning top-left!)
    const angle = -0.54 + Math.sin(phase) * 0.13;
    const bobY = Math.round(Math.sin(phase * 2) * 1.8);
    const ca = Math.cos(-angle), sa = Math.sin(-angle);
    const pivX = 80, pivY = 82 + bobY;
    const glintPos = t < 26 ? (t / 26) * 110 - 15 : -99;

    // Fast inverse-rotation blit of precomputed upright bachi (<0.4ms!)
    for (let y = 12; y <= 144; y++) {
      const dy = y - pivY;
      const dstRow = y * S;
      for (let x = 14; x <= 140; x++) {
        const dx = x - pivX;
        const bx = Math.round(dx * ca - dy * sa + bCx);
        const by = Math.round(dx * sa + dy * ca + bCy);
        if (bx < 0 || bx >= BW || by < 0 || by >= BH) continue;
        const v = bachiBuf[by * BW + bx];
        if (!v) continue;
        // Subtle gleaming highlight sweep gliding over ivory upper blade
        if (v === 2 && by < 82 && by > 16 && bx > 8 && bx < BW - 8 &&
            glintPos > -20 && Math.abs((bx + by * 0.45) - glintPos) < 5) {
          out[dstRow + x] = W;
        } else {
          out[dstRow + x] = v === 2 ? K : W;
        }
      }
    }

    // Dangling braided knot cord tail swinging gently off handle base
    const sway = Math.sin(phase - 0.6) * 3;
    for (let i = 0; i <= 14; i++) {
      const tx = Math.round(104 + i * 0.9 + sway * (i / 14));
      const ty = Math.round(115 + bobY + i * 0.55);
      for (let dy = -2; dy <= 2; dy++) {
        px(tx, ty + dy, (Math.abs(dy) === 2 || i === 14) ? K : (i % 3 === 0 ? K : W));
      }
    }

    // Crisp glinting stars on the flared wide blade corners
    const r1 = Math.round(8.5 * Math.pow(Math.max(0, Math.sin(phase - 0.3)), 2.2));
    if (r1 >= 2) sparkle(30 + Math.round(Math.sin(phase) * 4), 48 - Math.round(Math.sin(phase) * 4), r1);
    const r2 = Math.round(6.5 * Math.pow(Math.max(0, Math.sin(phase + 2.2)), 2.4));
    if (r2 >= 2) sparkle(82 + Math.round(Math.sin(phase) * 3), 24 + Math.round(Math.sin(phase) * 4), r2);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shamisen_bachi_plectrum_mono;
},
function(){
const volcanic_pumice_raft_mono = (() => {
  // 海面に漂う軽石の浮き床　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) { return (BAYER[y & 3][x & 3] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Build crisp porous volcanic pumice stone sprites once during init
  function buildStone(rx, ry, seed, poreCount) {
    const w = rx * 2 + 8, h = ry * 2 + 8;
    const buf = new Uint8Array(w * h);
    const cx = w / 2, cy = h / 2;

    // Generate deterministic pitted pores
    const pores = [];
    for (let i = 0; i < poreCount; i++) {
      const a = hash(seed + i, 11) * Math.PI * 2;
      const rr = Math.sqrt(hash(seed + i, 23)) * 0.78;
      pores.push([
        cx + Math.cos(a) * rx * rr,
        cy + Math.sin(a) * ry * rr,
        1.4 + hash(seed + i, 37) * 2.4
      ]);
    }

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const ang = Math.atan2(y - cy, x - cx);
        // Subtle rocky organic edge bumps
        const wobble = 0.06 * Math.sin(ang * 5 + seed) + 0.04 * Math.cos(ang * 8 - seed * 1.7);
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const r = Math.hypot(u, v) + wobble;
        if (r > 1) continue;

        if (r > 1 - 2.6 / Math.min(rx, ry)) {
          buf[y * w + x] = 2; // bold ink contour
          continue;
        }

        // Light from upper-left across pumice dome
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = clamp(-0.48 * u - 0.58 * v + 0.65 * z, 0, 1);
        let dens = 0.68 - lit * 0.72;
        if (v > 0.35) dens += (v - 0.35) * 0.55;

        // Cross-hatching on shadowed lower right flank
        const hatch = (lit < 0.32 && ((x - y) % 4 === 0));
        // Subtle volcanic micro-grain
        const gn = (hash(x + seed * 7, y + seed * 13) - 0.5) * 0.14;

        let val = (hatch || bayer(x, y) < clamp(dens + gn, 0.02, 0.90)) ? 2 : 1;

        // Carve crisp dark crater pores with tiny white lower specular lips!
        for (const [px0, py0, pr] of pores) {
          const d = Math.hypot(x - px0, y - py0);
          if (d < pr) {
            // Inside crater pit (upper curve deeply dark)
            val = (y - py0 < pr * 0.35) ? 2 : (bayer(x, y) < 0.45 ? 2 : 1);
          } else if (d < pr + 1.25 && y - py0 > 0.25 && x - px0 > -0.5) {
            val = 1; // crisp lower crater lip highlight
          }
        }
        buf[y * w + x] = val;
      }
    }
    return { buf, w, h, cx, cy, rx, ry };
  }

  // Cluster matching volcanic raft composition: back stones -> main dome -> front floaters
  const stones = [
    { x: 49, y: 66, s: buildStone(17, 13, 1, 8), ph: 0.9, amp: 2.0 },
    { x: 109, y: 68, s: buildStone(18, 14, 2, 8), ph: 2.2, amp: 2.1 },
    { x: 78, y: 65, s: buildStone(29, 25, 3, 16), ph: 0.0, amp: 2.6 },
    { x: 35, y: 86, s: buildStone(18, 14, 4, 7), ph: 1.5, amp: 2.4 },
    { x: 120, y: 85, s: buildStone(17, 13, 5, 7), ph: 3.1, amp: 2.2 },
    { x: 58, y: 97, s: buildStone(11, 8.5, 6, 4), ph: 4.0, amp: 2.6 },
    { x: 98, y: 100, s: buildStone(11, 9, 7, 4), ph: 5.1, amp: 2.5 }
  ];

  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) out[yi * S + xi] = c;
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    out.fill(0);

    // 1. Ocean puddle oval surface with woodcut wave striations & foam lip
    const seaCx = 78, seaCy = 98;
    const seaRx = 62 + Math.sin(phase) * 1.4;
    const seaRy = 22 + Math.cos(phase) * 0.8;
    for (let y = 72; y <= 126; y++) {
      for (let x = 12; x <= 144; x++) {
        const u = (x - seaCx) / seaRx;
        const v = (y - seaCy) / seaRy;
        const edgeWob = 0.03 * Math.sin(u * 9 + phase) + 0.025 * Math.cos(u * 14 - phase * 2);
        const r = Math.hypot(u, v) + edgeWob;
        if (r > 1) continue;

        if (r > 0.91) {
          px(x, y, K); // crisp ink water boundary
          continue;
        }
        if (r > 0.84) {
          // Bright crisp foam rim line hugging water edge
          px(x, y, ((Math.floor(x / 6) + Math.floor(t / 12)) % 3 !== 0) ? W : K);
          continue;
        }
        // Rich oscillating water wave bands (dark troughs, crisp white crest arcs)
        const wave = Math.sin(y * 0.68 + Math.sin(x * 0.14 + phase) * 1.8 - phase);
        const depth = clamp(0.46 + v * 0.25 - wave * 0.28, 0.18, 0.90);
        if (wave > 0.72) px(x, y, W);
        else px(x, y, bayer(x, y) < depth ? K : W);
      }
    }

    // 2. Draw floating volcanic pumice stones with bobbing phase & water foam collars
    for (const item of stones) {
      const oy = Math.round(Math.sin(phase + item.ph) * item.amp);
      const sx = item.x;
      const sy = item.y + oy;
      const st = item.s;

      // White foam ripple collar under each stone hugging water plane
      const foamY = sy + st.ry - 2;
      if (foamY > 75 && foamY < 120) {
        for (let dx = -st.rx - 4; dx <= st.rx + 4; dx++) {
          const d = Math.abs(dx) / (st.rx + 4);
          if (d < 1) {
            const fy = Math.round(foamY + (1 - d * d) * 3.5);
            if (((dx + t) & 3) !== 0) px(sx + dx, fy, W);
            px(sx + dx, fy + 1, K);
          }
        }
      }

      const x0 = Math.round(sx - st.cx), y0 = Math.round(sy - st.cy);
      for (let j = 0; j < st.h; j++) {
        for (let i = 0; i < st.w; i++) {
          const v = st.buf[j * st.w + i];
          if (v) px(x0 + i, y0 + j, v === 2 ? K : W);
        }
      }
    }

    // 3. Tiny front water splash sparkles along lapping foreground waves
    for (let i = 0; i < 3; i++) {
      const ang = (phase + i * 2.1) % (Math.PI * 2);
      const rx = 44 + i * 32 + Math.round(Math.cos(ang) * 5);
      const ry = 109 + Math.round(Math.sin(ang * 2) * 2);
      const s = Math.sin(ang * 2);
      if (s > 0.3) {
        px(rx - 1, ry, K); px(rx + 1, ry, K); px(rx, ry - 1, K); px(rx, ry + 1, K);
        px(rx, ry, W);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return volcanic_pumice_raft_mono;
},
function(){
const historic_horse_trough_mono = (() => {
  // 石造りのレトロな馬の水飲み槽　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S);

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) { return (BAYER[y & 3][x & 3] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function setB(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) base[yi * S + xi] = v;
  }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) out[yi * S + xi] = c;
  }
  function drawStoneRect(x0, y0, x1, y1, tone, border, bevelTop, hatchSide) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const edge = x < x0 + border || x > x1 - border || y < y0 + border || y > y1 - border;
        if (edge) { setB(x, y, 2); continue; }
        if (bevelTop && y < y0 + border + 2.2) { setB(x, y, 1); continue; }
        if (y > y1 - border - 1.8) { setB(x, y, bayer(x, y) < 0.78 ? 2 : 1); continue; }
        const n = (hash(x >> 1, y >> 1) - 0.5) * 0.14;
        const hatch = hatchSide && ((x + y) % 5 === 0) && x > x1 - 14;
        const speck = hash(x, y) > 0.96;
        setB(x, y, (hatch || speck || bayer(x, y) < clamp(tone + n, 0.05, 0.92)) ? 2 : 1);
      }
    }
  }

  // 1. Rear stone pedestal column supporting brass spout (upper left)
  drawStoneRect(21, 30, 48, 56, 0.34, 2.4, true, true);
  for (let y = 18; y <= 32; y++) {
    for (let x = 23; x <= 46; x++) {
      const u = (x - 34.5) / 10.5, v = (y - 31) / 11;
      const r = u * u + v * v;
      if (r <= 1) {
        if (r > 0.72) setB(x, y, 2);
        else setB(x, y, bayer(x, y) < 0.18 + u * 0.32 ? 2 : 1);
      }
    }
  }

  // 2. Back rim wall of rectangular stone trough
  drawStoneRect(16, 49, 140, 62, 0.22, 2.4, true, true);
  drawStoneRect(23, 55, 133, 73, 0.55, 2.0, false, false);

  // 3. Thick front stone basin coping rim
  drawStoneRect(14, 70, 142, 82, 0.14, 2.6, true, true);
  for (let y = 82; y <= 85; y++) for (let x = 16; x <= 140; x++) setB(x, y, 2);

  // 4. Carved main front masonry face
  drawStoneRect(18, 84, 138, 121, 0.36, 2.8, false, true);
  drawStoneRect(29, 91, 127, 114, 0.48, 2.2, false, true);
  for (let x = 31; x <= 125; x++) { setB(x, 93, 2); setB(x, 112, 1); }
  for (const bx of [21, 131]) drawStoneRect(bx, 89, bx + 5, 116, 0.24, 1.5, true, false);
  for (let y = 94; y <= 111; y++) {
    for (let x = 67; x <= 89; x++) {
      const u = (x - 78) / 9.2, v = (y - 102.5) / 7.5;
      const r = Math.hypot(u, v);
      if (r <= 1.05 && r >= 0.48) {
        if (r > 0.90 || r < 0.62) setB(x, y, 2);
        else setB(x, y, bayer(x, y) < (u + v > 0.2 ? 0.55 : 0.12) ? 2 : 1);
      } else if (r < 0.48) {
        setB(x, y, r < 0.28 ? 2 : (bayer(x, y) < 0.35 ? 2 : 1));
      }
    }
  }
  const cracks = [[45, 85, 48, 92], [112, 108, 116, 117], [96, 86, 99, 91], [54, 113, 56, 119]];
  for (const [ax, ay, bx, by] of cracks) {
    for (let i = 0; i <= 10; i++) {
      const x = Math.round(ax + (bx - ax) * (i / 10) + Math.sin(i * 2.1) * 0.6);
      const y = Math.round(ay + (by - ay) * (i / 10));
      setB(x, y, 2);
    }
  }

  // 5. Stepped wide stone plinth base + contact shadow
  drawStoneRect(12, 120, 144, 130, 0.48, 2.8, true, true);
  for (let y = 130; y <= 136; y++) {
    for (let x = 14; x <= 142; x++) {
      if (bayer(x, y) < 0.72 - (y - 130) * 0.12) setB(x, y, 2);
    }
  }

  // 6. Raised crisp brass faucet & curved spout arching clearly ABOVE basin wall!
  // Clear vertical stem collar rising from stone rim at x=34..43, y=38..52
  drawStoneRect(33, 35, 45, 51, 0.50, 2.0, true, false);
  // T-handle valve knob on top of faucet
  drawStoneRect(29, 31, 49, 36, 0.18, 1.8, true, false);
  // Sweeping horizontal pipe + curved downward spout nozzle overhanging water clearly!
  for (let y = 37; y <= 55; y++) {
    for (let x = 42; x <= 63; x++) {
      const onPipe = (y >= 39 && y <= 47 && x <= 57);
      const dBend = Math.hypot(x - 55, y - 47);
      const onBend = dBend <= 8.0 && x >= 53 && y >= 39;
      const onNozzle = (x >= 55 && x <= 62 && y >= 47 && y <= 53);
      if (onPipe || onBend || onNozzle) {
        const outer = (y <= 40.2 && x <= 57) || (y >= 45.8 && x <= 53) || x >= 61 || y >= 52 || (onBend && dBend > 6.4);
        if (outer) setB(x, y, 2);
        else if (y <= 42.5) setB(x, y, 1); // crisp gleaming brass highlight ridge!
        else setB(x, y, bayer(x, y) < 0.58 ? 2 : 1);
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
    px(cx - 1, cy - 1, K); px(cx + 1, cy + 1, K);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Rippling trough water surface inside basin opening (x:26..130, y:58..69)
    for (let y = 58; y <= 69; y++) {
      for (let x = 26; x <= 130; x++) {
        const dSpout = Math.hypot((x - 59) * 0.7, (y - 64) * 2.1);
        const ring = Math.sin(dSpout * 0.85 - phase * 2);
        const breeze = Math.sin(x * 0.25 + y * 0.6 + phase);
        let val = bayer(x, y) < 0.36 + (y - 58) * 0.025 ? K : W;
        if (ring > 0.78 && dSpout < 28) val = W;
        else if (breeze > 0.80 && x > 72) val = W;
        else if (y < 60 && bayer(x, y) < 0.78) val = K;
        px(x, y, val);
      }
    }

    // Clear falling water droplets streaming from nozzle (x=59, y=53->65)
    for (let i = 0; i < 3; i++) {
      const p = ((t / 16) + i / 3) % 1;
      const dy = 53 + Math.round(p * 12);
      const dw = p > 0.78 ? 2 : 1;
      for (let x = 59 - dw; x <= 59 + dw; x++) px(x, dy, Math.abs(x - 59) === dw ? K : W);
      px(59, dy + 1, K);
    }
    const spl = Math.sin(phase * 3);
    if (spl > -0.2) {
      px(56, 62, W); px(62, 62, W); px(56, 61, K); px(62, 61, K); px(59, 61, W);
    }
    if (Math.sin(phase - 0.5) > 0.65) sparkle(98, 63, 4);
    if (Math.sin(phase + 2.1) > 0.72) sparkle(118, 65, 3);
    if (Math.sin(phase * 2) > 0.55) sparkle(50, 41, 3);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return historic_horse_trough_mono;
},
function(){
const violet_mirror_shatter_fx_mono = (() => {
  // 紫水晶の鏡面が砕ける空間光　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) { return (BAYER[y & 3][x & 3] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px0, py0, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px0 - ax) * dx + (py0 - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px0 - (ax + dx * t), py0 - (ay + dy * t));
  }
  function ptInPoly(px0, py0, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py0) !== (yj > py0)) && (px0 < (xj - xi) * (py0 - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polyDist(px0, py0, pts) {
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px0, py0, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return ptInPoly(px0, py0, pts) ? d : -d;
  }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) out[yi * S + xi] = c;
  }
  function drawLine(x0, y0, x1, y1, c, thick) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
      px(x, y, c);
      if (thick > 1) { px(x + 1, y, c); px(x, y + 1, c); }
    }
  }

  // Precompute 7 dramatic crystal mirror shards as reusable Uint8Array tiles (ultra fast!)
  const shardSpecs = [
    { a: -1.52, r0: 15, pts: [[-10, 0], [-20, -24], [-2, -38], [16, -24], [11, 1]], split: 0.15 },
    { a: -0.58, r0: 14, pts: [[-12, 0], [-18, -26], [3, -37], [17, -18], [9, 2]], split: -0.25 },
    { a: 0.25,  r0: 14, pts: [[-10, -2], [-15, -24], [6, -35], [18, -16], [11, 3]], split: 0.22 },
    { a: 1.05,  r0: 15, pts: [[-12, 1], [-18, -22], [1, -37], [15, -22], [10, 2]], split: -0.18 },
    { a: 1.98,  r0: 14, pts: [[-11, -1], [-19, -24], [-3, -38], [15, -23], [11, 2]], split: 0.10 },
    { a: 2.86,  r0: 14, pts: [[-12, 1], [-16, -25], [2, -36], [17, -20], [9, 3]], split: -0.20 },
    { a: -2.42, r0: 15, pts: [[-11, 0], [-17, -24], [4, -37], [16, -19], [10, 2]], split: 0.28 }
  ];

  const shardTiles = shardSpecs.map((sh) => {
    const ang = sh.a + Math.PI / 2;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = sh.pts.map(([lx, ly]) => [lx * ca - ly * sa, lx * sa + ly * ca]);
    let minX = 999, minY = 999, maxX = -999, maxY = -999;
    for (const [qx, qy] of rot) {
      if (qx < minX) minX = qx; if (qx > maxX) maxX = qx;
      if (qy < minY) minY = qy; if (qy > maxY) maxY = qy;
    }
    const ox = Math.floor(minX) - 2, oy = Math.floor(minY) - 2;
    const w = Math.ceil(maxX - ox) + 3, h = Math.ceil(maxY - oy) + 3;
    const localPts = rot.map(([qx, qy]) => [qx - ox, qy - oy]);
    const ridgeA = [(localPts[0][0] + localPts[4][0]) * 0.5, (localPts[0][1] + localPts[4][1]) * 0.5];
    const ridgeB = localPts[2];
    const rx = ridgeB[0] - ridgeA[0], ry = ridgeB[1] - ridgeA[1];

    const buf = new Uint8Array(w * h);
    const glintBuf = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const d = polyDist(x, y, localPts);
        if (d < 0) continue;
        if (d < 2.3) { buf[y * w + x] = glintBuf[y * w + x] = 2; continue; }
        const side = (x - ridgeA[0]) * ry - (y - ridgeA[1]) * rx;
        const dRidge = distSeg(x, y, ridgeA[0], ridgeA[1], ridgeB[0], ridgeB[1]);
        if (dRidge < 1.2) { buf[y * w + x] = glintBuf[y * w + x] = 1; continue; }
        // Inner white bevel rim facing center
        if (d < 4.1 && Math.hypot(x + ox, y + oy) < 12) {
          buf[y * w + x] = glintBuf[y * w + x] = 1; continue;
        }
        const isBright = side * (sh.split > 0 ? 1 : -1) > 0;
        if (isBright) {
          const diag = ((x + y) % 8 === 0) && d > 6;
          buf[y * w + x] = (diag || bayer(x, y) < 0.16) ? 2 : 1;
          glintBuf[y * w + x] = 1;
        } else {
          // Rich deep violet woodcut shadow facet with crisp cross-hatching!
          const hatch1 = ((x - y) % 4 === 0);
          const hatch2 = ((x + y) % 5 === 0) && d > 5;
          buf[y * w + x] = (hatch1 || hatch2 || bayer(x, y) < 0.68) ? 2 : 1;
          glintBuf[y * w + x] = (hatch1 || bayer(x, y) < 0.44) ? 2 : 1;
        }
      }
    }
    return { a: sh.a, r0: sh.r0, ox, oy, w, h, buf, glintBuf };
  });

  // Precompute starburst core sprites (3 crisp radii for smooth fast pulsing!)
  function buildStar(scale) {
    const rad = Math.ceil(28 * scale) + 2;
    const sz = rad * 2 + 1;
    const buf = new Uint8Array(sz * sz);
    const coreR = 11.5 * scale;
    for (let y = 0; y < sz; y++) {
      for (let x = 0; x < sz; x++) {
        const dx = x - rad, dy = y - rad;
        const r = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        const sp = Math.pow(Math.abs(Math.cos(a * 4)), 5.0) * (15 * scale) +
                   Math.pow(Math.abs(Math.cos(a * 4 - 0.39)), 6.5) * (9 * scale);
        const lim = coreR * 0.62 + sp;
        if (r <= lim) {
          if (r > lim - 2.1) buf[y * sz + x] = 2;
          else buf[y * sz + x] = (r < coreR * 0.56 || bayer(x, y) > 0.22) ? 1 : 2;
        }
      }
    }
    return { buf, sz, rad };
  }
  const stars = [buildStar(0.86), buildStar(1.0), buildStar(1.16), buildStar(1.02)];

  const splinters = [
    { a: -1.08, r: 53, ph: 0.3 }, { a: -0.15, r: 55, ph: 1.4 },
    { a: 0.68,  r: 54, ph: 2.5 }, { a: 1.50,  r: 52, ph: 3.3 },
    { a: 2.42,  r: 55, ph: 4.1 }, { a: -2.85, r: 52, ph: 5.2 },
    { a: -1.96, r: 54, ph: 0.8 }
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    out.fill(0);

    const expand = 5.5 + Math.sin(phase) * 4.2;

    // 1. Crisp radial anime speed-lines shooting between shards
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + phase * 0.25;
      const len = 34 + (i % 3) * 14 + Math.round(Math.sin(phase * 2 + i) * 5);
      drawLine(78 + Math.cos(a) * 11, 78 + Math.sin(a) * 11,
               78 + Math.cos(a) * len, 78 + Math.sin(a) * len, K, i % 3 === 0 ? 2 : 1);
    }

    // 2. Blit precomputed shard tiles radially outward (ultra fast!)
    for (const sh of shardTiles) {
      const rad = sh.r0 + expand;
      const tx = Math.round(78 + Math.cos(sh.a) * rad + sh.ox);
      const ty = Math.round(78 + Math.sin(sh.a) * rad + sh.oy);
      const src = Math.sin(phase * 2 + sh.a * 2) > 0.55 ? sh.glintBuf : sh.buf;
      for (let j = 0; j < sh.h; j++) {
        const dy = ty + j;
        if (dy < 4 || dy >= S - 4) continue;
        const row = j * sh.w;
        const dstRow = dy * S;
        for (let i = 0; i < sh.w; i++) {
          const v = src[row + i];
          if (v) {
            const dx = tx + i;
            if (dx >= 4 && dx < S - 4) out[dstRow + dx] = v === 2 ? K : W;
          }
        }
      }
    }

    // 3. Blit pulsing central fracture starburst core
    const st = stars[Math.floor((t / 48) * 4) % 4];
    const sx0 = 78 - st.rad, sy0 = 78 - st.rad;
    for (let j = 0; j < st.sz; j++) {
      const row = j * st.sz;
      const dst = (sy0 + j) * S + sx0;
      for (let i = 0; i < st.sz; i++) {
        const v = st.buf[row + i];
        if (v) out[dst + i] = v === 2 ? K : W;
      }
    }

    // 4. Orbiting crisp micro-splinters
    for (const sp of splinters) {
      const rr = sp.r + Math.sin(phase + sp.ph) * 4.5;
      const mx = Math.round(78 + Math.cos(sp.a) * rr);
      const my = Math.round(78 + Math.sin(sp.a) * rr);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const md = Math.abs(dx) + Math.abs(dy);
          if (md <= 3) px(mx + dx, my + dy, md >= 2 ? K : W);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return violet_mirror_shatter_fx_mono;
},
function(){
const wooden_ball_drop_tree_mono = (() => {
  // 葉っぱを玉が転がる木製ツリー　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S);

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) { return (BAYER[y & 3][x & 3] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setB(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) base[yi * S + xi] = v;
  }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) out[yi * S + xi] = c;
  }

  // 1. Round wooden catching tray base
  for (let y = 112; y <= 137; y++) {
    for (let x = 22; x <= 134; x++) {
      const u = (x - 78) / 53, v = (y - 121.5) / 10.5;
      const rTop = Math.hypot(u, v);
      const rSide = Math.hypot(u, (y - 127) / 10.5);
      // Contact shadow underneath tray
      if (y >= 127 && Math.hypot(u, (y - 130.5) / 6.2) < 1.0 && base[y * S + x] === 0) {
        if (bayer(x, y) < (1 - Math.abs(u) * 0.7) * 0.55) setB(x, y, 2);
      }
      // Outer wooden side wall
      if (y >= 121 && rSide <= 1.0 && rTop > 0.90) {
        const edge = rSide > 0.93 || y >= 134;
        setB(x, y, edge ? 2 : (bayer(x, y) < 0.52 + u * 0.28 + (y - 121) * 0.03 ? 2 : 1));
        continue;
      }
      // Tray rim & recessed concave floor
      if (rTop <= 1.0) {
        if (rTop > 0.92) setB(x, y, 2);
        else if (rTop > 0.80) {
          // Crisp light wood rim lip
          setB(x, y, y > 125 ? (bayer(x, y) < 0.35 ? 2 : 1) : 1);
        } else {
          // Inner concave tray bowl with woodcut grain rings
          const ring = Math.abs(Math.sin(rTop * 14)) < 0.22;
          const shade = 0.44 + (1 - rTop) * 0.14 - (y > 123 ? 0.12 : -0.14);
          setB(x, y, (ring || bayer(x, y) < clamp(shade, 0.2, 0.82)) ? 2 : 1);
        }
      }
    }
  }

  // 2. Central vertical wooden trunk pole with fine vertical woodgrain striations
  for (let y = 16; y <= 122; y++) {
    for (let x = 72; x <= 84; x++) {
      const dx = x - 78;
      if (Math.abs(dx) > 5.5) continue;
      if (Math.abs(dx) >= 4.2 || y === 16) { setB(x, y, 2); continue; }
      const u = (dx + 4.5) / 9;
      const grain = (dx === -1 && (y % 7 < 4)) || (dx === 2 && ((y + 3) % 9 < 5));
      setB(x, y, (grain || bayer(x, y) < 0.14 + u * 0.52) ? 2 : 1);
    }
  }
  // Small round finial peg cap on top of trunk
  for (let y = 13; y <= 24; y++) {
    for (let x = 72; x <= 84; x++) {
      const r = Math.hypot((x - 78) / 5.5, (y - 18.5) / 4.8);
      if (r <= 1.0) setB(x, y, r > 0.72 ? 2 : (x < 78 && y < 19 ? 1 : (bayer(x, y) < 0.55 ? 2 : 1)));
    }
  }

  // 3. Alternating rainbow-inspired spiral leaf paddles (distinct 1-bit tonal patterns!)
  // [dir(-1 left, +1 right), attachY, length, height, droop, toneMode]
  const leaves = [
    { dir: 1,  y0: 30, len: 31, h: 12, droop: 6,  tone: 0.12, hatch: 0 }, // bright top leaf
    { dir: -1, y0: 42, len: 36, h: 13, droop: 7,  tone: 0.52, hatch: 1 }, // diagonal-hatched mid-dark
    { dir: 1,  y0: 55, len: 40, h: 13, droop: 8,  tone: 0.28, hatch: 2 }, // crisp airy stipple
    { dir: -1, y0: 69, len: 43, h: 14, droop: 9,  tone: 0.68, hatch: 3 }, // deep cross-hatch leaf
    { dir: 1,  y0: 83, len: 45, h: 14, droop: 9,  tone: 0.42, hatch: 1 }, // medium hatched leaf
    { dir: -1, y0: 97, len: 48, h: 15, droop: 10, tone: 0.18, hatch: 0 }, // bright light leaf
    { dir: 1,  y0: 104,len: 44, h: 14, droop: 8,  tone: 0.60, hatch: 2 }  // rich lower leaf
  ];

  function drawLeaf(lf) {
    const xStart = 78 + lf.dir * 3;
    const xEnd = xStart + lf.dir * lf.len;
    const minX = Math.min(xStart, xEnd) - 2;
    const maxX = Math.max(xStart, xEnd) + 2;

    for (let x = minX; x <= maxX; x++) {
      const u = clamp((x - xStart) / (lf.dir * lf.len), 0, 1);
      // Leaf gracefully bulges then tapers sharply to pointed curved tip
      const halfThick = Math.sin(Math.pow(u, 0.72) * Math.PI) * lf.h * 0.65;
      if (halfThick < 0.7) continue;
      const midY = lf.y0 + u * lf.droop + Math.sin(u * Math.PI) * -2.2;
      const topY = midY - halfThick;
      const botY = midY + halfThick;

      for (let y = Math.floor(topY) - 1; y <= Math.ceil(botY) + 1; y++) {
        if (y < topY || y > botY) continue;
        // Bold ink border + thicker shadow edge underneath
        if (y - topY < 1.9 || botY - y < 2.6 || u > 0.94 || u < 0.03) {
          setB(x, y, 2);
          continue;
        }
        // Bright top rolling lip highlight
        if (y - topY < 3.6) {
          setB(x, y, 1);
          continue;
        }
        // Engraved central leaf rib vein
        if (Math.abs(y - midY) < 0.7 && u > 0.08 && u < 0.85) {
          setB(x, y, lf.tone > 0.45 ? 1 : 2);
          continue;
        }
        // Patterned tonal fill distinguishing each leaf color in 1-bit!
        const v = (y - topY) / Math.max(1, botY - topY);
        let d = lf.tone + v * 0.24;
        if (lf.hatch === 1 && ((x + y * lf.dir) % 5 === 0)) d += 0.28;
        if (lf.hatch === 2 && ((x - y * lf.dir) % 4 === 0)) d += 0.18;
        if (lf.hatch === 3 && (((x + y) % 5 === 0) || ((x - y) % 7 === 0))) d += 0.28;
        setB(x, y, bayer(x, y) < clamp(d, 0.05, 0.94) ? 2 : 1);
      }
    }
    // Small shadow collar wrapping trunk beneath each leaf attachment
    for (let y = lf.y0 + 3; y <= lf.y0 + 9; y++) {
      for (let x = 73; x <= 83; x++) {
        if (base[y * S + x] !== 0 && bayer(x, y) < 0.75) setB(x, y, 2);
      }
    }
  }
  for (const lf of leaves) drawLeaf(lf);

  // Two static wooden balls resting inside lower catching tray
  function stampBall(cx, cy, r, target) {
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let y = y0 - r - 1; y <= y0 + r + 1; y++) {
      for (let x = x0 - r - 1; x <= x0 + r + 1; x++) {
        const u = (x - cx) / r, v = (y - cy) / r;
        const rr = Math.hypot(u, v);
        if (rr > 1.0) continue;
        let col = W;
        if (rr > 0.72) col = K;
        else {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const lit = clamp(-0.5 * u - 0.58 * v + 0.65 * z, 0, 1);
          col = (u < -0.15 && v < -0.15 && rr < 0.55) ? W : (bayer(x, y) < (0.76 - lit * 0.72) ? K : W);
        }
        if (target === 0) setB(x, y, col === K ? 2 : 1);
        else px(x, y, col);
      }
    }
  }
  stampBall(49, 121, 5.2, 0);
  stampBall(106, 120, 5.2, 0);

  // Rolling keyframe waypoints down alternating leaves into tray (smooth hops!)
  const pathPts = [
    [88, 22], [107, 30],   // leaf 0 roll right
    [66, 37], [41, 44],    // drop left onto leaf 1
    [90, 50], [116, 58],   // bounce right onto leaf 2
    [62, 64], [34, 73],    // leaf 3
    [96, 78], [122, 87],   // leaf 4
    [54, 92], [30, 102],   // leaf 5
    [94, 99], [119, 107],  // leaf 6
    [96, 118], [76, 122]   // plop into wooden tray
  ];

  function ballPos(p) {
    const segs = pathPts.length - 1;
    const f = p * segs;
    const i = Math.min(segs - 1, Math.floor(f));
    const u = f - i;
    const a = pathPts[i], b = pathPts[i + 1];
    // Add crisp parabolic bounce hop on cross-trunk jumps
    const isJump = (i % 2 === 1);
    const arc = isJump ? -Math.sin(u * Math.PI) * 7 : -Math.sin(u * Math.PI) * 1.5;
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + arc];
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Two rolling wooden marbles offset by half cycle for lively continuous motion
    for (const off of [0, 0.5]) {
      const p = ((t / 48) + off) % 1;
      const [bx, by] = ballPos(p);
      stampBall(bx, by, 5.5, 1);

      // Tiny motion sparkle trail directly behind descending ball
      const [pxPrev, pyPrev] = ballPos((p - 0.025 + 1) % 1);
      px(Math.round((bx + pxPrev) * 0.5), Math.round((by + pyPrev) * 0.5 - 6), K);
      px(Math.round((bx + pxPrev) * 0.5) - 1, Math.round((by + pyPrev) * 0.5 - 5), W);
    }

    // Crisp little clack-sparkle on tray impact frames
    const hitA = (t % 24);
    if (hitA >= 20 && hitA <= 23) {
      const r = 4 - (hitA - 20);
      for (let i = -r; i <= r; i++) { px(76 + i, 114, W); px(76, 114 + i, W); }
      px(76, 114, K);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_ball_drop_tree_mono;
},
function(){
const compass_needle_imp_mono = (() => {
  // 方位盤を抱えた真鍮の小鬼　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) { return (BAYER[y & 3][x & 3] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px0, py0, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px0 - ax) * dx + (py0 - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px0 - (ax + dx * t), py0 - (ay + dy * t));
  }
  function ptInPoly(px0, py0, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py0) !== (yj > py0)) && (px0 < (xj - xi) * (py0 - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polyDist(px0, py0, pts) {
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px0, py0, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return ptInPoly(px0, py0, pts) ? d : -d;
  }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) out[yi * S + xi] = c;
  }

  // Helper writing into reusable static impUint8 buffer once during init!
  const impStatic = new Uint8Array(S * S); // 0 clear, 1 W, 2 K
  function setI(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) impStatic[yi * S + xi] = v;
  }
  function ovalI(cx, cy, rx, ry, fn, edgeW = 2.4) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const r = Math.hypot(u, v);
        if (r > 1.0) continue;
        if (r > 1 - edgeW / Math.min(rx, ry)) setI(x, y, 2);
        else setI(x, y, fn(x, y, u, v, r));
      }
    }
  }
  function polyI(pts, fn, edgeW = 2.3) {
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (const [qx, qy] of pts) {
      if (qx < minX) minX = qx; if (qx > maxX) maxX = qx;
      if (qy < minY) minY = qy; if (qy > maxY) maxY = qy;
    }
    for (let y = Math.floor(minY) - 1; y <= Math.ceil(maxY) + 1; y++) {
      for (let x = Math.floor(minX) - 1; x <= Math.ceil(maxX) + 1; x++) {
        const d = polyDist(x, y, pts);
        if (d < 0) continue;
        if (d < edgeW) setI(x, y, 2);
        else setI(x, y, fn(x, y));
      }
    }
  }
  function skinI(cx, cy, rx, ry) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const lit = clamp(-0.45 * u - 0.55 * v + 0.65 * z, 0, 1);
      return bayer(x, y) < 0.68 - lit * 0.44 ? 2 : 1;
    };
  }

  // Build static charming imp body, ears, head, horns, eyes, dial & hands into impStatic!
  ovalI(59, 125, 11, 7, skinI(59, 125, 11, 7), 2.3);
  ovalI(97, 125, 11, 7, skinI(97, 125, 11, 7), 2.3);
  for (const fx of [54, 59, 97, 102]) { setI(fx, 130, 1); setI(fx + 1, 130, 1); setI(fx, 131, 2); }
  ovalI(78, 98, 27, 25, skinI(78, 98, 27, 25), 2.5);
  // Bat ears
  polyI([[52, 47], [26, 39], [37, 60], [54, 61]], skinI(42, 52, 20, 14), 2.4);
  polyI([[104, 47], [130, 39], [119, 60], [102, 61]], skinI(114, 52, 20, 14), 2.4);
  polyI([[46, 50], [33, 45], [39, 56]], (x, y) => bayer(x, y) < 0.78 ? 2 : 1, 1.2);
  polyI([[110, 50], [123, 45], [117, 56]], (x, y) => bayer(x, y) < 0.78 ? 2 : 1, 1.2);
  // Head & curved ivory horns
  ovalI(78, 53, 28, 22, skinI(78, 53, 28, 22), 2.6);
  polyI([[63, 36], [53, 19], [67, 24], [72, 35]], (x, y) => (y % 4 === 0 && x > 56) ? 2 : (bayer(x, y) < 0.14 ? 2 : 1), 2.3);
  polyI([[93, 36], [103, 19], [89, 24], [84, 35]], (x, y) => (y % 4 === 0 && x < 98) ? 2 : (bayer(x, y) < 0.22 ? 2 : 1), 2.3);
  // Wide staring eyes & cheeky grin
  for (const ex of [66, 90]) {
    ovalI(ex, 53, 7.8, 8.5, () => 1, 2.0);
    ovalI(ex, 54, 3.2, 4.0, () => 2, 0);
    setI(ex - 1, 52, 1);
  }
  for (let i = -7; i <= 7; i++) {
    const sy = 65 + Math.round((1 - Math.abs(i) / 7) * 2);
    setI(78 + i, sy, 2); setI(78 + i, sy + 1, 2);
  }
  setI(73, 66, 1); setI(83, 66, 1);

  // Brass compass crown ring
  ovalI(78, 63, 5.2, 4.2, () => 1, 1.8);
  setI(78, 63, 2);

  // Large ornate brass compass dial centered at (78, 95)
  const dcx = 78, dcy = 95, DIAL_R = 32;
  for (let y = dcy - DIAL_R - 2; y <= dcy + DIAL_R + 2; y++) {
    for (let x = dcx - DIAL_R - 2; x <= dcx + DIAL_R + 2; x++) {
      const dx = x - dcx, dy = y - dcy;
      const r = Math.hypot(dx, dy);
      if (r > DIAL_R) continue;
      if (r > DIAL_R - 2.6) { setI(x, y, 2); continue; }
      if (r > DIAL_R - 8.2) {
        const ang = Math.atan2(dy, dx);
        const bevel = Math.abs(r - (DIAL_R - 4.2)) < 1.1 && (dx + dy < 0);
        if (r < DIAL_R - 6.8) setI(x, y, 2);
        else if (bevel) setI(x, y, 1);
        else {
          const hatch = ((Math.round(ang * 12) & 1) === 0) && r > DIAL_R - 6.5 && dx > 0;
          setI(x, y, (hatch || bayer(x, y) < clamp(0.34 + (dx + dy) * 0.012, 0.14, 0.85)) ? 2 : 1);
        }
        continue;
      }
      const ang = Math.atan2(dy, dx);
      let v = (dy < -9 && r > DIAL_R - 11.5 && bayer(x, y) < 0.35) ? 2 : 1;
      if (Math.abs(r - 12.5) < 0.65 && bayer(x, y) < 0.6) v = 2;
      for (let k = 0; k < 16; k++) {
        const ka = (k / 16) * Math.PI * 2;
        const da = Math.abs(Math.atan2(Math.sin(ang - ka), Math.cos(ang - ka)));
        const card = (k % 4 === 0);
        const tLen = card ? 6.0 : ((k % 2 === 0) ? 4.0 : 2.5);
        if (r >= DIAL_R - 8.2 - tLen && r <= DIAL_R - 8.6 && da < (card ? 0.08 : 0.045)) v = 2;
      }
      for (let k = 0; k < 4; k++) {
        const ka = k * Math.PI * 0.5;
        const mx = Math.cos(ka) * 17.5, my = Math.sin(ka) * 17.5;
        if (Math.abs(dx - mx) + Math.abs(dy - my) <= 2.3) v = (k === 3 ? 2 : (Math.abs(dx - mx) + Math.abs(dy - my) <= 1.1 ? 1 : 2));
      }
      setI(x, y, v);
    }
  }
  for (let k = 0; k < 8; k++) {
    const ka = (k / 8) * Math.PI * 2 + 0.39;
    const rx = Math.round(dcx + Math.cos(ka) * (DIAL_R - 5.3));
    const ry = Math.round(dcy + Math.sin(ka) * (DIAL_R - 5.3));
    setI(rx, ry, 1); setI(rx + 1, ry + 1, 2);
  }
  // Gripping hands hugging compass rim
  ovalI(46, 95, 7.5, 6.2, skinI(46, 95, 7.5, 6.2), 2.1);
  ovalI(110, 95, 7.5, 6.2, skinI(110, 95, 7.5, 6.2), 2.1);

  // Fast scanline triangle fill for dynamic needle, wings & tail!
  function fillTri(a, b, c, col) {
    const minY = Math.max(4, Math.floor(Math.min(a[1], b[1], c[1])));
    const maxY = Math.min(S - 5, Math.ceil(Math.max(a[1], b[1], c[1])));
    const minX = Math.max(4, Math.floor(Math.min(a[0], b[0], c[0])));
    const maxX = Math.min(S - 5, Math.ceil(Math.max(a[0], b[0], c[0])));
    const ax = b[0] - a[0], ay = b[1] - a[1];
    const bx = c[0] - b[0], by = c[1] - b[1];
    const cx = a[0] - c[0], cy = a[1] - c[1];
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s1 = (x - a[0]) * ay - (y - a[1]) * ax;
        const s2 = (x - b[0]) * by - (y - b[1]) * bx;
        const s3 = (x - c[0]) * cy - (y - c[1]) * cx;
        if ((s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0)) {
          out[y * S + x] = col;
        }
      }
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * (i / n), y = ay + (by - ay) * (i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); }
    }
  }
  function drawPolyFast(pts, fillCol, borderW) {
    let minY = S, maxY = 0;
    for (const q of pts) { if (q[1] < minY) minY = q[1]; if (q[1] > maxY) maxY = q[1]; }
    const n = pts.length;
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(S - 5, Math.ceil(maxY)); y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[j][0] + (y - yj) * (pts[i][0] - pts[j][0]) / (yi - yj));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(4, Math.floor(xs[k])), x1 = Math.min(S - 5, Math.ceil(xs[k + 1]));
        for (let x = x0; x <= x1; x++) out[y * S + x] = fillCol(x, y);
      }
    }
    for (let i = 0; i < n; i++) line(pts[i][0], pts[i][1], pts[(i + 1) % n][0], pts[(i + 1) % n][1], K, borderW);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    out.fill(0);

    const hop = Math.round(Math.abs(Math.sin(phase * 2)) * 8);
    const by = -hop;
    const flap = Math.round(Math.sin(phase * 4) * 5);
    const wag = Math.round(Math.sin(phase * 2 - 0.5) * 4);

    // Ground contact shadow oval
    const shR = 30 - hop * 1.1;
    for (let y = 129; y <= 140; y++) {
      for (let x = Math.floor(78 - shR); x <= Math.ceil(78 + shR); x++) {
        const r = Math.hypot((x - 78) / shR, (y - 134.5) / 5.0);
        if (r < 1.0 && bayer(x, y) < (1 - r) * 0.65) px(x, y, K);
      }
    }

    // 1. Dynamic tail & flapping bat wings drawn cleanly behind static body!
    const tailPts = [[92, 112 + by], [116, 118 + by], [129, 101 + by + wag], [122, 95 + by + wag], [111, 108 + by], [92, 104 + by]];
    drawPolyFast(tailPts, (x, y) => bayer(x, y) < 0.62 ? K : W, 2);
    drawPolyFast([[124, 100 + by + wag], [134, 87 + by + wag], [136, 101 + by + wag], [129, 96 + by + wag]], () => K, 2);
    const lWing = [[54, 76 + by], [21, 60 + by - flap], [18, 80 + by - flap * 0.5], [29, 81 + by], [36, 90 + by], [49, 88 + by]];
    const rWing = [[102, 76 + by], [135, 60 + by - flap], [138, 80 + by - flap * 0.5], [127, 81 + by], [120, 90 + by], [107, 88 + by]];
    drawPolyFast(lWing, (x, y) => (((x + y) % 4 === 0) || bayer(x, y) < 0.68) ? K : W, 2);
    drawPolyFast(rWing, (x, y) => (((x - y) % 4 === 0) || bayer(x, y) < 0.72) ? K : W, 2);
    line(48, 79 + by, 23, 65 + by - flap, W, 1);
    line(108, 79 + by, 133, 65 + by - flap, W, 1);

    // 2. Blit precomputed static imp + ornate brass compass dial shifted by hop!
    for (let y = 14; y <= 136; y++) {
      const dstY = y + by;
      if (dstY < 4 || dstY >= S - 4) continue;
      const srcRow = y * S, dstRow = dstY * S;
      for (let x = 20; x <= 136; x++) {
        const v = impStatic[srcRow + x];
        if (v) out[dstRow + x] = v === 2 ? K : W;
      }
    }

    // Eye blink frame overlay
    if (t >= 20 && t <= 22) {
      for (const ex of [66, 90]) {
        for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
          if (Math.hypot(dx, dy) <= 6.2) px(ex + dx, 53 + by + dy, W);
        }
        line(ex - 6, 53 + by, ex + 6, 53 + by, K, 2);
      }
    }

    // 3. Fast spinning bold diamond compass needle!
    const nCy = dcy + by;
    const nAng = phase * 2 + Math.sin(phase * 3) * 0.85 - Math.PI / 2;
    const ca = Math.cos(nAng), sa = Math.sin(nAng);
    const tipN = [dcx + ca * 19, nCy + sa * 19];
    const tipS = [dcx - ca * 19, nCy - sa * 19];
    const sideL = [dcx - sa * 5.6, nCy + ca * 5.6];
    const sideR = [dcx + sa * 5.6, nCy - ca * 5.6];
    fillTri(tipN, sideL, sideR, K);
    fillTri(tipS, sideL, sideR, W);
    line(tipS[0], tipS[1], sideL[0], sideL[1], K, 1);
    line(tipS[0], tipS[1], sideR[0], sideR[1], K, 1);
    // Center brass pin
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 10) px(dcx + dx, nCy + dy, (dx < 0 && dy < 0) ? W : K);
    }

    // Sparkling glint near bezel
    const sp = Math.round(6 * Math.pow(Math.max(0, Math.sin(phase * 2 + 0.5)), 2.5));
    if (sp >= 2) {
      const sx = 104, sy = 68 + by;
      for (let i = -sp; i <= sp; i++) {
        px(sx + i, sy - 1, K); px(sx + i, sy + 1, K);
        px(sx - 1, sy + i, K); px(sx + 1, sy + i, K);
      }
      for (let i = -sp + 1; i <= sp - 1; i++) { px(sx + i, sy, W); px(sx, sy + i, W); }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return compass_needle_imp_mono;
},
function(){
const biohazard_specimen_bag_mono = (() => {
  // 検体を運ぶ密封ジッパー袋　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S);

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) { return (BAYER[y & 3][x & 3] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setB(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) base[yi * S + xi] = v;
  }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) out[yi * S + xi] = c;
  }

  // Static pouch dimensions (tucked inside 156x156 so gentle sway never hits edge!)
  const X0 = 36, X1 = 120, Y0 = 18, Y1 = 136;

  // Build crisp clear zippered specimen pouch into base buffer
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      // Gently rounded upper/lower corner cuts
      const cornerR = (y < Y0 + 9 || y > Y1 - 9) ? 8 : 0;
      const dxC = x < X0 + cornerR ? X0 + cornerR - x : (x > X1 - cornerR ? x - (X1 - cornerR) : 0);
      const dyC = y < Y0 + cornerR ? Y0 + cornerR - y : (y > Y1 - cornerR ? y - (Y1 - cornerR) : 0);
      if (cornerR > 0 && Math.hypot(dxC, dyC) > cornerR) continue;

      // Top hang-slot oval cutout in header
      const inHole = y >= Y0 + 5 && y <= Y0 + 10 && x >= 70 && x <= 86;
      if (inHole) continue;
      if (y >= Y0 + 4 && y <= Y0 + 11 && x >= 69 && x <= 87 &&
          (x === 69 || x === 87 || y === Y0 + 4 || y === Y0 + 11)) {
        setB(x, y, 2); continue;
      }

      const outerEdge = (x < X0 + 3 || x > X1 - 3 || y < Y0 + 3 || y > Y1 - 3) ||
                        (cornerR > 0 && Math.hypot(dxC, dyC) > cornerR - 2.6);
      if (outerEdge) { setB(x, y, 2); continue; }

      // Double-sealed crimped heat-weld side margins
      const inSeam = x < X0 + 8 || x > X1 - 8 || y > Y1 - 8;
      if (inSeam) {
        const crimp = ((x + y) % 4 === 0);
        setB(x, y, crimp || bayer(x, y) < 0.28 ? 2 : 1);
        continue;
      }

      // Bold horizontal zipper closure bar (dark ribbed seal band)
      if (y >= 40 && y <= 46) {
        if (y === 40 || y === 46) setB(x, y, 2);
        else if (y === 42) setB(x, y, 1); // gleaming track ridge
        else setB(x, y, bayer(x, y) < 0.72 ? 2 : 1);
        continue;
      }
      // Subtle cast shadow line directly beneath zipper
      if (y === 47 || y === 48) {
        setB(x, y, bayer(x, y) < 0.42 ? 2 : 1);
        continue;
      }

      // Clear plastic pouch background with subtle vertical crinkled sheen folds
      const u = (x - X0) / (X1 - X0);
      const fold = Math.sin(u * 14 + y * 0.04) * 0.08 + (u > 0.72 ? 0.16 : 0);
      const header = y < 40 ? 0.10 : 0;
      setB(x, y, bayer(x, y) < clamp(0.06 + fold + header, 0.02, 0.36) ? 2 : 1);
    }
  }

  // Subtle folded specimen slip document edge on left side inside bag
  for (let y = 52; y <= 122; y++) {
    for (let x = 44; x <= 51; x++) {
      if (x === 44 || x === 51 || y === 52 || y === 122) setB(x, y, 2);
      else if (y % 6 === 0 && x > 45 && x < 50) setB(x, y, 2);
      else setB(x, y, 1);
    }
  }

  // Tilted glass test tube inside clear pouch (axis angled ~16 deg right)
  const tubeCx = 71, tubeCy = 91;
  const ang = 0.24;
  const ca = Math.cos(-ang), sa = Math.sin(-ang);
  for (let y = 50; y <= 126; y++) {
    for (let x = 47; x <= 98; x++) {
      const dx = x - tubeCx, dy = y - tubeCy;
      const lx = dx * ca - dy * sa;
      const ly = dx * sa + dy * ca;

      // Ribbed dark screw cap atop tube (ly in -38..-24)
      if (ly >= -38 && ly <= -23 && Math.abs(lx) <= 13.5) {
        const edge = Math.abs(lx) > 11.4 || ly < -36 || ly > -25;
        if (edge) { setB(x, y, 2); continue; }
        const rib = (Math.abs(Math.round(lx)) % 3 === 0);
        const capLit = lx < -3;
        setB(x, y, capLit ? (rib ? 2 : 1) : (rib || bayer(x, y) < 0.72 ? 2 : 1));
        continue;
      }

      // Glass tube barrel with rounded bottom hemisphere (ly in -23..28)
      const inBody = ly >= -23 && ly <= 17 && Math.abs(lx) <= 11.2;
      const inBulb = ly > 17 && Math.hypot(lx, ly - 17) <= 11.2;
      if (!inBody && !inBulb) continue;

      const edgeDist = inBulb ? (11.2 - Math.hypot(lx, ly - 17)) : (11.2 - Math.abs(lx));
      if (edgeDist < 2.2) { setB(x, y, 2); continue; }

      // Specular glass highlight stripe along left rim of tube
      const isGlassSpec = lx > -8.2 && lx < -4.4 && ly > -19 && ly < 22;

      // Tilted liquid level inside tube (stays horizontal in world space!)
      const inLiquid = (y > 88) && (y < 124);
      if (inLiquid) {
        if (y <= 90) { setB(x, y, 1); continue; } // curved white meniscus lip
        if (isGlassSpec) { setB(x, y, 1); continue; }
        const liqDens = 0.56 + (y - 88) * 0.008 + (lx > 2 ? 0.16 : 0);
        const hatch = ((x + y) % 5 === 0) && lx > 1;
        setB(x, y, (hatch || bayer(x, y) < clamp(liqDens, 0.3, 0.90)) ? 2 : 1);
      } else {
        // Upper empty glass tube with crisp white label band & etched ticks
        if (ly >= -14 && ly <= -4) {
          setB(x, y, (ly < -12.5 || ly > -5.5) ? 2 : (Math.abs(Math.round(lx)) % 4 === 0 && ly > -9 ? 2 : 1));
        } else if (isGlassSpec) {
          setB(x, y, 1);
        } else {
          // Etched graduation ticks on right glass edge
          const tick = lx > 4 && lx < 8.5 && (Math.round(ly + 20) % 5 === 0);
          setB(x, y, tick ? 2 : (bayer(x, y) < 0.14 + (lx > 3 ? 0.25 : 0) ? 2 : 1));
        }
      }
    }
  }

  // Lower-right specimen warning tag card with crisp geometric biohazard trefoil icon
  const TX0 = 84, TX1 = 109, TY0 = 101, TY1 = 126;
  for (let y = TY0; y <= TY1; y++) {
    for (let x = TX0; x <= TX1; x++) {
      const edge = x < TX0 + 2 || x > TX1 - 2 || y < TY0 + 2 || y > TY1 - 2;
      if (edge) { setB(x, y, 2); continue; }
      // Light stippled yellow-equivalent tone so tag stands out cleanly
      let v = bayer(x, y) < 0.22 ? 2 : 1;
      // Crisp geometric 3-lobe warning trefoil
      const cx = (TX0 + TX1) / 2, cy = (TY0 + TY1) / 2 + 0.5;
      let hit = false;
      for (let k = 0; k < 3; k++) {
        const ka = -Math.PI / 2 + (k * Math.PI * 2) / 3;
        const lx = cx + Math.cos(ka) * 4.4, ly = cy + Math.sin(ka) * 4.4;
        const dl = Math.hypot(x - lx, y - ly);
        if (dl <= 3.7 && dl >= 1.5) hit = true;
      }
      if (Math.hypot(x - cx, y - cy) < 1.8) hit = false;
      if (hit) v = 2;
      setB(x, y, v);
    }
  }

  // Crisp parallel diagonal plastic gloss streaks crossing over pouch & test tube!
  const glossMask = new Uint8Array(S * S);
  for (let y = 50; y <= 128; y++) {
    for (let x = X0 + 9; x <= X1 - 9; x++) {
      const d = (x + y * 0.68) % 38;
      if ((d > 8 && d < 12) || (d > 15 && d < 17)) {
        if (base[y * S + x] !== 0) glossMask[y * S + x] = 1;
      }
    }
  }

  // Record crisp bottom shadow baseline separately
  const shadow = new Uint8Array(S * S);
  for (let y = 135; y <= 143; y++) {
    for (let x = 42; x <= 114; x++) {
      const r = Math.hypot((x - 78) / 34, (y - 139) / 3.8);
      if (r < 1 && bayer(x, y) < (1 - r) * 0.58) shadow[y * S + x] = 2;
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, K); px(cx + i, cy + 1, K);
      px(cx - 1, cy + i, K); px(cx + 1, cy + i, K);
    }
    for (let i = -r + 1; i <= r - 1; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
    px(cx, cy, W);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    out.fill(0);

    // Subtle grounded contact shadow
    for (let i = 0; i < shadow.length; i++) if (shadow[i] === 2) out[i] = K;

    // Gentle delicate vertical sway & tiny pendulum shift (keeps pixel edges razor sharp!)
    const swayY = Math.round(Math.sin(phase) * 2.0);
    const swayX = Math.round(Math.cos(phase) * 1.0);
    for (let y = Y0; y <= Y1; y++) {
      const shear = Math.round(((y - Y0) / (Y1 - Y0)) * Math.sin(phase) * 1.8);
      const dy = y + swayY;
      for (let x = X0; x <= X1; x++) {
        const v = base[y * S + x];
        if (v) px(x + swayX + shear, dy, glossMask[y * S + x] && y > 52 && y < 118 && x < 102 ? W : (v === 2 ? K : W));
      }
    }

    // Gliding bright specular highlight across dark zipper line
    const zipX = X0 + 10 + Math.round(((t / 48) * 64));
    for (let i = -4; i <= 4; i++) {
      const zx = zipX + i + swayX;
      if (zx > X0 + 8 && zx < X1 - 8) {
        px(zx, 42 + swayY, W);
        px(zx, 43 + swayY, W);
        if (Math.abs(i) < 2) px(zx, 44 + swayY, W);
      }
    }

    // Rising white bubbles suspended inside test tube liquid
    for (let i = 0; i < 3; i++) {
      const bp = ((t / 48) + i / 3) % 1;
      const by = 117 - Math.round(bp * 25) + swayY;
      const bx = 70 + Math.round((by - 91) * -0.24 + (i - 1) * 3.5 + Math.sin(bp * 6 + i) * 1.2) + swayX + 1;
      if (by > 91 && by < 120) {
        px(bx, by, W); px(bx + 1, by, W); px(bx, by + 1, W); px(bx + 1, by + 1, K);
      }
    }

    // Crisp zipper glint star & plastic corner sheen sparkle
    const r1 = Math.round(5.5 * Math.pow(Math.max(0, Math.sin(phase)), 2));
    if (r1 >= 2) sparkle(zipX + swayX, 42 + swayY, r1);
    const r2 = Math.round(4.5 * Math.pow(Math.max(0, Math.sin(phase + 2.6)), 2.2));
    if (r2 >= 2) sparkle(98 + swayX, 62 + swayY, r2);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return biohazard_specimen_bag_mono;
},
function(){
const boxing_speed_bag_mono = (() => {
  // 軽快に弾む革のスピードバッグ　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S);

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) { return (BAYER[y & 3][x & 3] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setB(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) base[yi * S + xi] = v;
  }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) out[yi * S + xi] = c;
  }

  // 1. Overhead circular wooden rebound platform board (static in base buffer)
  for (let y = 16; y <= 58; y++) {
    for (let x = 14; x <= 142; x++) {
      const u = (x - 78) / 59;
      const vSide = (y - 38) / 16;
      const rTop = Math.hypot(u, (y - 32.5) / 15.5);
      const rBot = Math.hypot(u, (y - 39.5) / 15.5);

      // Thick dark underside rim thickness
      if (y >= 33 && rBot <= 1.0 && rTop > 0.90) {
        const edge = rBot > 0.93;
        const hatch = ((x + y) % 4 === 0);
        setB(x, y, (edge || hatch || bayer(x, y) < 0.72) ? 2 : 1);
        continue;
      }
      // Upper wood surface with concentric woodcut rings & mounting rivets
      if (rTop <= 1.0) {
        if (rTop > 0.92) { setB(x, y, 2); continue; }
        const grain = Math.abs(Math.sin(rTop * 15 + u * 2.2)) < 0.22;
        const tone = 0.22 + (u > 0 ? u * 0.24 : 0) + (y > 32 ? 0.16 : 0);
        setB(x, y, (grain || bayer(x, y) < clamp(tone, 0.08, 0.78)) ? 2 : 1);
      }
    }
  }
  // Small mounting bolts around wooden platform face
  for (const [bx, by] of [[38, 30], [118, 30], [54, 41], [102, 41], [78, 22]]) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.1) {
          setB(bx + dx, by + dy, Math.hypot(dx, dy) > 1.2 ? 2 : 1);
        }
      }
    }
  }

  // Metal swivel plate hub underneath center of board
  for (let y = 39; y <= 55; y++) {
    for (let x = 67; x <= 89; x++) {
      const r = Math.hypot((x - 78) / 10, (y - 45) / 5.5);
      if (r <= 1.0) {
        setB(x, y, r > 0.72 ? 2 : (x < 77 && y < 45 ? 1 : (bayer(x, y) < 0.65 ? 2 : 1)));
      }
    }
  }
  // Short rigid swivel drop stem
  for (let y = 47; y <= 58; y++) {
    for (let x = 74; x <= 82; x++) {
      const edge = x === 74 || x === 82 || y === 58;
      setB(x, y, edge ? 2 : (x === 76 ? 1 : 2));
    }
  }

  // Pear-shaped leather speed bag SDF evaluated locally around pivot (78, 56)
  function drawBag(angle, squashX, squashY, speedBlur) {
    const pivX = 78, pivY = 56;
    const ca = Math.cos(-angle), sa = Math.sin(-angle);
    for (let y = 48; y <= 144; y++) {
      const dy = y - pivY;
      for (let x = 22; x <= 134; x++) {
        const dx = x - pivX;
        const lx = (dx * ca - dy * sa) / squashX;
        const ly = (dx * sa + dy * ca) / squashY;

        // Collar neck & pear belly (ly in 0..85)
        if (ly < 0 || ly > 85) continue;
        // Swivel hanging ring loop right at top neck
        if (ly < 7) {
          if (Math.abs(lx) <= 5.5) {
            px(x, y, (Math.abs(lx) >= 3.2 || ly < 2) ? K : (lx < 0 ? W : K));
          }
          continue;
        }
        // Leather laced neck collar
        if (ly < 15) {
          if (Math.abs(lx) <= 7.2 + (ly - 7) * 0.45) {
            const w = 7.2 + (ly - 7) * 0.45;
            const rim = Math.abs(lx) > w - 2.1 || ly < 8.6 || ly > 13.5;
            px(x, y, rim ? K : (Math.abs(lx) < 2.2 && ((Math.round(ly) & 1) === 0) ? W : (bayer(x, y) < 0.72 ? K : W)));
          }
          continue;
        }

        // Smooth plump pear profile (ly: 15..83) -> fuller punchy silhouette!
        if (ly > 83) continue;
        const v = (ly - 15) / 68;
        const halfW = 35 * Math.sin(Math.pow(v, 0.72) * Math.PI) * (0.48 + v * 0.80);
        const ax = Math.abs(lx);
        if (ax > halfW) continue;

        // Bold crisp ink contour
        if (ax > halfW - 3.0 || v > 0.96) { px(x, y, K); continue; }

        const u = lx / Math.max(1, halfW); // -1 left .. +1 right
        // Curved vertical leather panel seams (center seam + 2 flank seams)
        const seamDist = Math.min(Math.abs(u), Math.abs(u - 0.56), Math.abs(u + 0.56));
        if (seamDist < 0.06 && v > 0.04 && v < 0.94) {
          px(x, y, seamDist < 0.025 ? K : (u < 0 ? W : K));
          continue;
        }

        // Rich woodcut deep leather tone: bold specular slash -> saturated red-leather stipple & hatch
        const lit = clamp(-0.50 * u - 0.42 * (v - 0.52) + 0.45, 0, 1);
        let dens = 0.88 - lit * 0.68;
        if (v > 0.68) dens += (v - 0.68) * 0.72;

        // Bold gleaming glossy white specular crescent on upper-left leather curve
        const spec = (u > -0.68 && u < -0.26 && v > 0.18 && v < 0.64 && Math.abs(u + 0.45) < 0.14);
        if (spec) { px(x, y, W); continue; }

        const hatch = (dens > 0.48 && ((x - y) % 4 === 0)) || (dens > 0.70 && ((x + y) % 5 === 0));
        px(x, y, (hatch || bayer(x, y) < clamp(dens, 0.14, 0.95)) ? K : W);
      }
    }

    // Comic impact speed arcs flanking fast-swinging bag!
    if (Math.abs(speedBlur) > 0.35) {
      const side = speedBlur > 0 ? -1 : 1;
      for (let i = 0; i < 3; i++) {
        const arcR = 38 + i * 5;
        const aMid = angle + side * 0.58 + Math.PI / 2;
        for (let s = -4; s <= 4; s++) {
          const a = aMid + s * 0.055;
          px(Math.round(78 + Math.cos(a) * arcR), Math.round(74 + Math.sin(a) * arcR), K);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Fast energetic boxing double-rebound loop (2 crisp swings per 48 frames!)
    const cyc = (t % 24) / 24;
    const swing = Math.sin(cyc * Math.PI * 2);
    const angle = swing * 0.48;
    const vel = Math.cos(cyc * Math.PI * 2);
    // Squash horizontally on platform slap extremes (cyc near 0.25 and 0.75)
    const impact = Math.pow(Math.abs(swing), 5);
    const sqX = 1 + impact * 0.14;
    const sqY = 1 - impact * 0.08;

    drawBag(angle, sqX, sqY, vel);

    // Punchy woodcut shock sparks right under wooden board when bag slaps it!
    if (impact > 0.55) {
      const sx = swing > 0 ? 50 : 106;
      const sy = 49;
      for (let i = -1; i <= 1; i++) {
        const a = Math.PI * 0.5 + i * 0.65;
        for (let d = 2; d <= 9; d++) {
          px(Math.round(sx + Math.cos(a) * d * (swing > 0 ? -1 : 1)), Math.round(sy + Math.sin(a) * d), d % 2 === 0 ? K : W);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return boxing_speed_bag_mono;
}
]);
