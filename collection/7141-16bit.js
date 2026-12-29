window.pixelBatch("7141-16bit",[
function(){
const waxed_linen_thread_cake_16bit = (() => {
  // 革縫い用の蝋引き麻糸巻き 12fps・48コマ
  const N = 68;
  const P = 48;
  const PAL = {
    K: "#251728",
    D0: "#472907",
    D1: "#6e420b",
    M0: "#9c6212",
    M1: "#cc881c",
    L0: "#ebb02d",
    L1: "#f7cc4a",
    H0: "#ffeb85",
    W: "#fffad1",
    C0: "#362115",
    C1: "#573725",
    C2: "#7d5239",
    T0: "#3b2209",
    S0: "#1e1222"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const RAMP = [C.D0, C.D1, C.M0, C.M1, C.L0, C.L1, C.H0, C.W];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = c;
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
      else rect(Math.round(x), Math.round(y), 2, 2, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    px(x, y, c2);
    for (let i = 1; i <= r; i++) {
      const col = i === r ? c1 : c2;
      px(x + i, y, col); px(x - i, y, col);
      px(x, y + i, col); px(x, y - i, col);
    }
  }

  function art(t) {
    const ph = t / P * Math.PI * 2;
    const cx = 33, cyTop = 24, h = 21;
    const rx = 24, ry = 11.5;
    const hrx = 9.5, hry = 4.6;
    const glossA = ph - 1.2;

    // Subtle ground contact shadow nestled cleanly beneath cylinder base
    part(() => {
      for (let y = 52; y <= 62; y++) {
        for (let x = 10; x <= 57; x++) {
          const u = (x - 33.5) / 22.8, v = (y - 56.5) / 4.8;
          if (u * u + v * v <= 1) px(x, y, C.S0);
        }
      }
    }, 0);

    // Main wound thread cylinder + top ring
    part(() => {
      // Side wall of thread cake (full curved front arc down to bottom rim!)
      for (let y = cyTop; y <= cyTop + h + ry; y++) {
        for (let x = cx - rx; x <= cx + rx; x++) {
          const u = (x - cx) / rx;
          if (Math.abs(u) > 1) continue;
          const dy = Math.sqrt(1 - u * u) * ry;
          if (y < cyTop + dy - 0.5 || y > cyTop + h + dy) continue;
          const v = (y - (cyTop + dy)) / h;
          const ang = Math.atan2(dy / ry, u);
          const wrap = Math.sin(ang * 14 + v * 11.5);
          const wrap2 = Math.sin(ang * 28 - v * 6.0);
          let l = 0.28 + 0.42 * (0.55 - 0.55 * u) - 0.16 * v;
          l += wrap * 0.14 + wrap2 * 0.05;
          // Soft bevel darken near bottom & top shoulder
          if (v > 0.86) l -= (v - 0.86) * 1.4;
          if (y - (cyTop + dy) < 2) l += 0.12;
          // Moving waxed gloss band around front arc
          let da = Math.abs(Math.atan2(Math.sin(ang - glossA), Math.cos(ang - glossA)));
          const band = Math.max(0, 1 - da / 0.52);
          l += band * band * 0.34;
          const idx = Math.floor(l * 7.2 + (bayer(x, y) - 0.5) * 0.65);
          px(x, y, RAMP[Math.max(0, Math.min(RAMP.length - 1, idx))]);
        }
      }

      // Subtle tactile horizontal cord crease lines on side windings
      for (let row = 0; row < 5; row++) {
        const ryOff = row * 4.2 + 2.2;
        for (let x = cx - rx + 1; x <= cx + rx - 1; x++) {
          const u = (x - cx) / rx;
          const dy = Math.sqrt(Math.max(0, 1 - u * u)) * ry;
          const yy = Math.round(cyTop + dy + ryOff);
          if (yy >= cyTop && yy <= cyTop + h + dy - 2) {
            const ang = Math.atan2(dy / ry, u);
            const da = Math.abs(Math.atan2(Math.sin(ang - glossA), Math.cos(ang - glossA)));
            if (da > 0.35 && ((x + row * 3) & 3) !== 0) px(x, yy, u > 0.3 ? C.D1 : C.M0);
            if (yy - 1 > cyTop + dy && da < 0.42) px(x, yy - 1, C.H0);
          }
        }
      }

      // Top rounded face of the thread cake
      for (let y = cyTop - ry; y <= cyTop + ry; y++) {
        for (let x = cx - rx; x <= cx + rx; x++) {
          const u = (x - cx) / rx, v = (y - cyTop) / ry;
          const r2 = u * u + v * v;
          if (r2 > 1) continue;
          const hu = (x - cx) / hrx, hv = (y - cyTop) / hry;
          const hr2 = hu * hu + hv * hv;
          if (hr2 < 1) continue;
          const rad = Math.sqrt(r2);
          const ang = Math.atan2(v, u);
          // Criss-cross diamond winding texture characteristic of waxed thread cakes
          const s1 = Math.sin(ang * 12 + rad * 15);
          const s2 = Math.sin(ang * 12 - rad * 15);
          const strand = Math.max(s1, s2);
          let l = 0.56 - 0.16 * u - 0.12 * v;
          // Slightly rounded shoulder highlight and outer/inner drop
          if (rad > 0.86) l -= (rad - 0.86) * 1.6;
          else if (rad < 0.52) l -= (0.52 - rad) * 1.4;
          else l += 0.08;
          l += strand * 0.16;
          if (strand < -0.55) l -= 0.12;
          // Sweeping waxed sheen orbiting around the cake
          const da = Math.abs(Math.atan2(Math.sin(ang - glossA), Math.cos(ang - glossA)));
          const gloss = Math.max(0, 1 - da / 0.48);
          l += gloss * gloss * 0.42;
          const idx = Math.floor(l * 7.1 + (bayer(x, y) - 0.5) * 0.55);
          px(x, y, RAMP[Math.max(0, Math.min(RAMP.length - 1, idx))]);
        }
      }

      // Inner hole depth wall (cardboard tube rim + shadowed inner coils)
      for (let y = cyTop - hry; y <= cyTop + hry; y++) {
        for (let x = cx - hrx; x <= cx + hrx; x++) {
          const hu = (x - cx) / hrx, hv = (y - cyTop) / hry;
          const hr2 = hu * hu + hv * hv;
          if (hr2 >= 1) continue;
          // Upper inner rim faces viewer (warm brown shadow)
          const depth = Math.sqrt(Math.max(0, 1 - hu * hu));
          if (hv < -0.15 + (1 - depth) * 0.3) {
            const stripe = ((y + Math.round(hu * 2)) % 3 === 0) ? C.C2 : C.C1;
            px(x, y, hu < 0 ? C.C1 : stripe);
          } else {
            px(x, y, hv > 0.42 ? C.C0 : C.K);
          }
        }
      }
      // Subtle top hole rim highlight line
      for (let i = 0; i <= 24; i++) {
        const a = Math.PI * (0.05 + i / 24 * 0.9);
        const rxp = cx + Math.cos(a) * (hrx + 0.5);
        const ryp = cyTop + Math.sin(a) * (hry + 0.5);
        px(rxp, ryp, C.H0);
      }
    }, C.K, 1);

    // Loose waxed thread tail curving out bottom-right with gentle sway
    const sway = Math.sin(ph) * 1.4;
    part(() => {
      const pts = [
        [49, 44],
        [53, 47 + sway * 0.3],
        [57, 50 + sway * 0.6],
        [59, 54 + sway * 0.8],
        [55, 58 + sway * 0.4],
        [48, 59]
      ];
      for (let i = 1; i < pts.length; i++) {
        const x0 = pts[i - 1][0], y0 = pts[i - 1][1];
        const x1 = pts[i][0], y1 = pts[i][1];
        const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
        for (let k = 0; k <= n; k++) {
          const sx = x0 + (x1 - x0) * k / n;
          const sy = y0 + (y1 - y0) * k / n;
          px(sx, sy + 1, C.D1);
          px(sx, sy, i < 4 ? C.L1 : C.M1);
          px(sx, sy - 1, i < 3 ? C.H0 : C.L0);
        }
      }
      // Cut end tip sheen
      px(47, 59, C.H0);
      px(48, 58, C.W);
    }, C.K, 1);

    // Travelling wax highlight glints along the orbiting sheen
    const s1x = cx + Math.cos(glossA) * 17.5;
    const s1y = cyTop + Math.sin(glossA) * 9.3;
    const p1 = Math.sin(ph * 2);
    if (p1 > 0.15) star(s1x, s1y, Math.round(p1 * 3), C.H0, C.W);

    const s2a = glossA + Math.PI * 0.15;
    const s2x = cx + Math.cos(s2a) * 18.5;
    const s2y = cyTop + Math.sin(s2a) * 9.8 + 10;
    if (Math.sin(s2a) > 0.15) {
      const p2 = Math.sin(ph * 2 + 1.4);
      if (p2 > 0.25) star(s2x, s2y, Math.round(p2 * 2.5), C.L1, C.W);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return waxed_linen_thread_cake_16bit;
},
function(){
const wrist_splint_brace_16bit = (() => {
  // 手首を固定する紺色サポーター 12fps・48コマ
  const N = 68;
  const P = 48;
  const PAL = {
    K: "#251728",
    IN0: "#0c1224",
    IN1: "#182442",
    N0: "#172545",
    N1: "#243a69",
    N2: "#35538f",
    N3: "#4d71b3",
    N4: "#7296d4",
    N5: "#a6c2eb",
    V0: "#1a2236",
    V1: "#2d3a59",
    V2: "#445780",
    V3: "#687fab",
    B0: "#39445c",
    B1: "#647494",
    B2: "#9eb0cf",
    B3: "#e1ecfc",
    T0: "#7892bd",
    T1: "#c9dcf7",
    Y: "#ffe985",
    W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const NAVY = [C.N0, C.N1, C.N2, C.N3, C.N4];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    px(x, y, c2);
    for (let i = 1; i <= r; i++) {
      const col = i === r ? c1 : c2;
      px(x + i, y, col); px(x - i, y, col);
      px(x, y + i, col); px(x, y - i, col);
    }
  }
  function smoothPulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, P - d);
    if (d > width) return 0;
    return 0.5 + 0.5 * Math.cos(d / width * Math.PI);
  }

  function art(t) {
    const squeeze1 = smoothPulse(t, 12, 9);
    const squeeze2 = smoothPulse(t, 28, 9);
    const cinch = Math.max(squeeze1, squeeze2);
    const shiftX = -0.35;
    const cx = 34;

    function cuffHalfW(y) {
      // Narrow waist at wrist (y~28), flare softly toward palm (y~12) and forearm (y~55)
      const u = (y - 33) / 23; // -0.9 at top, +1 at bottom
      let w = 14.5 + 5.2 * (u * u) - (y < 24 ? 0.6 : 0);
      // Distinct inward pinch where the two Velcro straps cinch
      const s1 = Math.exp(-Math.pow((y - 30) / 4.2, 2)) * squeeze1 * 2.1;
      const s2 = Math.exp(-Math.pow((y - 45) / 4.5, 2)) * squeeze2 * 2.1;
      return w - s1 - s2;
    }

    // Back inner sleeve wall visible at top opening & subtle thumb saddle seam
    part(() => {
      // Top palm opening ellipse
      for (let y = 7; y <= 17; y++) {
        for (let x = 16; x <= 52; x++) {
          const u = (x - (cx + 1)) / 18.0, v = (y - 11.5) / 4.6;
          if (u * u + v * v <= 1) px(x, y, v < -0.15 ? C.IN1 : C.IN0);
        }
      }
      // Subtle contoured thumb cutout inner lining flush against upper-right contour
      for (let y = 15; y <= 24; y++) {
        for (let x = 44; x <= 54; x++) {
          const u = (x - 49.0) / 4.2, v = (y - 19.5) / 4.0;
          if (u * u + v * v <= 1) px(x, y, C.IN0);
        }
      }
    }, C.K, 1);

    // Main breathable navy neoprene wrist cuff body
    part(() => {
      for (let y = 12; y <= 56; y++) {
        const half = cuffHalfW(y);
        const curveY = (y < 22 ? 0.8 : 2.3) * (1 - (y - 12) / 44 * 0.15);
        for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
          const u = (x - cx) / half;
          if (Math.abs(u) > 1) continue;
          const arcDrop = Math.sqrt(Math.max(0, 1 - u * u)) * curveY;
          if (y < 11.5 + arcDrop * 0.9) continue;
          if (y > 54.0 + arcDrop * 0.95) continue;
          // Exclude neat thumb cutout hole on upper-right edge
          const tu = (x - 48.2) / 4.0, tv = (y - 19.2) / 3.9;
          if (tu * tu + tv * tv < 0.9) continue;

          // Cylindrical shading with top-left light
          let l = 0.50 - 0.52 * u + 0.16 * (1 - (y - 12) / 44);
          // Tension dimples when straps cinch tight
          const d1 = Math.exp(-Math.pow((y - 30) / 4.5, 2)) * squeeze1;
          const d2 = Math.exp(-Math.pow((y - 45) / 4.5, 2)) * squeeze2;
          l -= (d1 + d2) * 0.14;
          // Raised internal palmar stay rib center-left
          if (Math.abs(u + 0.22) < 0.14 && y > 16 && y < 52) l += 0.16;

          const idx = Math.floor(l * 5.0 + (bayer(x, y) - 0.5) * 0.55);
          let col = NAVY[Math.max(0, Math.min(NAVY.length - 1, idx))];

          // Crisp breathable air-vent perforation holes in offset rows
          const row = Math.floor((y - 15) / 4);
          const ryIn = (y - 15) % 4;
          const offX = (row & 1) ? 2 : 0;
          const rxIn = (Math.abs(x - 10 + offX)) % 4;
          const inVentZone = ((y >= 17 && y <= 24) || (y >= 36 && y <= 40)) && Math.abs(u) < 0.78 && !(tu * tu + tv * tv < 1.6);
          if (inVentZone && rxIn === 1 && ryIn === 1) col = C.N0;
          else if (inVentZone && rxIn === 1 && ryIn === 2 && u < 0.35) col = C.N3;

          // Top and bottom soft blue-gray piping trim seam
          if (y <= 13 + arcDrop * 0.9 || y >= 52.8 + arcDrop * 0.95) {
            col = u < 0.15 ? C.T1 : C.T0;
          }
          // Vertical stitched seam lines flanking central stay
          if (Math.abs(x - 29) === 0 || Math.abs(x - 35) === 0) {
            if (y > 16 && y < 52 && (y % 3 !== 0)) col = u < 0 ? C.N4 : C.N0;
          }
          px(x, y, col);
        }
      }
      // Bright piping highlight ring around thumb opening
      for (let i = 0; i < 20; i++) {
        const a = i / 20 * Math.PI * 2;
        px(48.2 + Math.cos(a) * 4.2, 19.2 + Math.sin(a) * 4.0, Math.sin(a) < 0 ? C.T1 : C.T0);
      }
    }, C.K, 1);

    // Subtle helper to draw one angled Velcro fastening strap with buckle loop
    function drawStrap(yMid, sq, buckleLeft) {
      const half = cuffHalfW(yMid) + 1.1;
      const pull = Math.round(sq * 2.0);
      part(() => {
        for (let dy = -3; dy <= 3; dy++) {
          const y = yMid + dy;
          for (let x = Math.floor(cx - half - 0.5); x <= Math.ceil(cx + half + 0.5); x++) {
            const u = (x - cx) / (half + 0.5);
            if (Math.abs(u) > 1) continue;
            const curve = Math.sqrt(Math.max(0, 1 - u * u)) * 2.1;
            const yy = Math.round(y + curve);
            // Velcro fuzzy texture band on the right or left overlapping tail
            const onTab = buckleLeft ? (u > -0.25 && u < 0.65) : (u < 0.25 && u > -0.65);
            let l = 0.52 - 0.45 * u - (dy === 3 ? 0.28 : dy === -3 ? -0.20 : 0);
            if (sq > 0.2 && dy === 0) l += sq * 0.16;
            let col = l > 0.65 ? C.V3 : l > 0.42 ? C.V2 : l > 0.22 ? C.V1 : C.V0;
            // Stitch dashes along top/bottom borders of strap
            if (Math.abs(dy) === 2 && ((x + (buckleLeft ? 0 : 1)) & 1) === 0) col = C.T0;
            // Grippy Velcro patch stipple
            if (onTab && Math.abs(dy) <= 1 && ((x + yy) & 1) === 0 && sq < 0.7) col = C.V0;
            px(x, yy, col);
          }
        }
        // Highlighted overlapping tongue tip sliding tight during pulse
        const tx = buckleLeft ? (cx + 10 - pull) : (cx - 10 + pull);
        for (let dy = -2; dy <= 2; dy++) {
          const u = (tx - cx) / (half + 0.5);
          const curve = Math.sqrt(Math.max(0, 1 - u * u)) * 2.1;
          px(tx, yMid + dy + curve, C.N5);
          px(tx + (buckleLeft ? 1 : -1), yMid + dy + curve, C.V0);
        }
      }, C.K, 1);

      // Sturdy metallic D-ring buckle on anchoring edge with subtle travelling sheen
      const bx = Math.round(buckleLeft ? (cx - half + 1.5) : (cx + half - 2.5));
      const bu = (bx - cx) / (half + 0.5);
      const bCurve = Math.sqrt(Math.max(0, 1 - bu * bu)) * 2.1;
      const by = Math.round(yMid + bCurve);
      const sheenY = Math.round(Math.sin(t / P * Math.PI * 2 + (buckleLeft ? 0 : Math.PI)) * 3.2);
      part(() => {
        for (let j = -4; j <= 4; j++) {
          for (let i = -2; i <= 2; i++) {
            if (Math.abs(i) === 2 || Math.abs(j) === 4 || i === 0) {
              const hit = Math.abs(j - sheenY) <= 1;
              const col = hit ? C.B3 : (j < -1 ? C.B3 : (sq > 0.45 && i === (buckleLeft ? -2 : 2) ? C.B3 : (i < 0 ? C.B2 : C.B1)));
              px(bx + i, by + j, col);
            }
          }
        }
      }, C.K, 1);
    }

    drawStrap(29, squeeze1, true);
    drawStrap(44, squeeze2, false);

    // Subtle crisp lock-in gleam stars when straps tighten fully
    if (squeeze1 > 0.55) {
      const r = squeeze1 > 0.85 ? 3 : 2;
      star(19, 29, r, C.B2, C.W);
    }
    if (squeeze2 > 0.55) {
      const r = squeeze2 > 0.85 ? 3 : 2;
      star(49, 44, r, C.B2, C.W);
    }
    if (cinch > 0.72) {
      star(32, 18, 2, C.N5, C.W);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wrist_splint_brace_16bit;
},
function(){
const roll_top_wooden_desk_16bit = (() => {
  // 蛇腹ふたが閉まる書斎デスク 12fps・48コマ
  const N = 72;
  const P = 48;
  const PAL = {
    K: "#251728",
    W0: "#2e160a",
    W1: "#4d2712",
    W2: "#733c1b",
    W3: "#995427",
    W4: "#bd7239",
    W5: "#db9453",
    W6: "#f2ba79",
    CAV0: "#1a0c08",
    CAV1: "#30160d",
    B0: "#7a5214",
    B1: "#c48d24",
    B2: "#f5cc4f",
    B3: "#fff3ab",
    P0: "#c9baa0",
    P1: "#ede3cc",
    P2: "#fffaf0",
    BK0: "#1e5942",
    BK1: "#348a63",
    IK0: "#26365e",
    IK1: "#5872a8",
    S0: "#1e1222"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function hLine(x0, x1, y, c) {
    for (let x = x0; x <= x1; x++) px(x, y, c);
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function art(t) {
    // Smooth open -> rattle down -> pause -> rattle up loop
    let closeAmt = 0;
    if (t >= 8 && t < 20) {
      const u = (t - 8) / 12;
      closeAmt = 0.5 - 0.5 * Math.cos(u * Math.PI);
    } else if (t >= 20 && t < 29) {
      closeAmt = 1;
    } else if (t >= 29 && t < 41) {
      const u = (t - 29) / 12;
      closeAmt = 0.5 + 0.5 * Math.cos(u * Math.PI);
    }
    // Tiny stepped slat rattle feel while moving
    const moving = (t >= 8 && t < 20) || (t >= 29 && t < 41);
    const rattle = moving ? ((t & 1) ? 0.5 : -0.3) : 0;
    const shutterBottom = Math.round(23 + closeAmt * 11 + rattle);

    // Subtle desk contact floor shadow
    part(() => {
      rect(8, 60, 56, 3, C.S0);
      rect(11, 59, 50, 1, C.S0);
    }, 0);

    // Back wall of knee-hole modesty panel
    part(() => {
      rect(24, 41, 24, 17, C.CAV1);
      for (let x = 26; x <= 46; x += 6) rect(x, 42, 1, 15, C.CAV0);
    }, C.K, 1);

    // Top roll-top cabinet shell & side cheek walls
    part(() => {
      // Main crown top with softly rounded antique shoulders
      rect(12, 10, 48, 4, C.W4);
      hLine(13, 58, 10, C.W6);
      hLine(12, 59, 11, C.W5);
      hLine(11, 60, 12, C.W4);
      hLine(11, 60, 13, C.W2);
      rect(14, 9, 44, 1, C.W5);

      // Left side cheek wall (curved front profile)
      for (let y = 14; y <= 36; y++) {
        const curve = y < 26 ? Math.round((y - 14) / 12 * 3) : 3;
        rect(11, y, 4, 1, C.W3);
        px(11, y, C.W5);
        px(12, y, C.W4);
        px(14, y, C.W2);
        // Right side cheek wall
        rect(57, y, 4, 1, C.W2);
        px(57, y, C.W3);
        px(60, y, C.W1);
        if (curve > 0 && y < 28) {
          px(15, y, C.W1);
          px(56, y, C.W1);
        }
      }

      // Recessed dark interior cavity behind tambour & pigeonholes
      rect(15, 14, 42, 22, C.CAV0);

      // Cute interior pigeonhole cubbies visible when shutter is open
      rect(16, 22, 40, 2, C.W2);
      hLine(16, 55, 22, C.W4);
      rect(16, 29, 40, 1, C.W3);
      for (const vx of [25, 36, 46]) {
        rect(vx, 23, 2, 13, C.W2);
        px(vx, 23, C.W4);
      }
      // Small props inside the desk alcove
      // Left: tiny green leather book & upright stack
      rect(18, 25, 2, 4, C.BK0); px(18, 25, C.BK1);
      rect(21, 24, 3, 5, C.B0); px(21, 24, C.B1);
      // Center-left: rolled cream parchment letter
      rect(28, 26, 6, 3, C.P1); hLine(28, 33, 26, C.P2); px(33, 27, C.P0);
      // Center-right: miniature inkwell
      rect(40, 26, 3, 3, C.IK0); px(40, 26, C.IK1); px(41, 25, C.B2);
      // Right: neat envelope stack
      rect(49, 26, 6, 3, C.P1); hLine(49, 54, 26, C.P2); hLine(50, 53, 27, C.P0);
      // Lower desk writing surface pad (green leather blotter!)
      rect(19, 32, 34, 4, C.BK0);
      hLine(20, 51, 33, C.BK1);
      px(21, 33, C.P2); px(22, 33, C.P2); // small note sheet
    }, C.K, 1);

    // Animated wooden slatted tambour (roll-top shutter)
    part(() => {
      for (let y = 14; y <= shutterBottom; y++) {
        // Horizontal convex wooden slats every 2px
        const isSeam = (y % 3 === 0);
        const isHi = (y % 3 === 1);
        const baseLight = y < 19 ? 1 : (y < 26 ? 0 : -1);
        for (let x = 15; x <= 56; x++) {
          const edgeDark = (x < 17 || x > 54);
          let col;
          if (isSeam) col = C.W1;
          else if (isHi) col = edgeDark ? C.W3 : (baseLight > 0 ? C.W6 : baseLight === 0 ? C.W5 : C.W4);
          else col = edgeDark ? C.W2 : (baseLight > 0 ? C.W4 : baseLight === 0 ? C.W3 : C.W2);
          // Subtle wood grain flicker per slat
          if (!isSeam && ((x * 5 + y * 13) % 19 === 0)) col = C.W2;
          px(x, y, col);
        }
      }
      // Heavy bottom handle rail of the tambour shutter
      rect(15, shutterBottom - 1, 42, 3, C.W3);
      hLine(15, 56, shutterBottom - 1, C.W5);
      hLine(15, 56, shutterBottom + 1, C.W1);
      // Gleaming central brass lock & lift pull
      rect(33, shutterBottom - 1, 6, 3, C.B1);
      hLine(34, 37, shutterBottom - 1, C.B2);
      px(34, shutterBottom - 1, (moving || (t > 22 && t < 27)) ? C.B3 : C.B2);
      px(35, shutterBottom, C.W0);
      px(36, shutterBottom, C.W0);
    }, C.K, 1);

    // Wide sturdy writing tabletop ledge
    part(() => {
      rect(7, 36, 58, 4, C.W4);
      hLine(8, 63, 36, C.W6);
      hLine(7, 64, 37, C.W5);
      hLine(7, 64, 39, C.W1);
      px(7, 36, C.W4); px(64, 36, C.W3);
    }, C.K, 1);

    // Left & right pedestal drawer cabinets
    function drawPedestal(x0, sideLight) {
      part(() => {
        rect(x0, 40, 17, 19, sideLight ? C.W3 : C.W2);
        // Beveled vertical outer framing
        rect(x0, 40, 2, 19, sideLight ? C.W4 : C.W3);
        rect(x0 + 15, 40, 2, 19, C.W1);
        // 3 stacked drawers with brass cup handles
        for (let d = 0; d < 3; d++) {
          const dy = 41 + d * 6;
          rect(x0 + 2, dy, 13, 5, sideLight ? C.W4 : C.W3);
          hLine(x0 + 2, x0 + 14, dy, sideLight ? C.W5 : C.W4);
          hLine(x0 + 2, x0 + 14, dy + 4, C.W1);
          // Slight wood grain dash
          if (bayer(x0 + 4, dy + 2) > 0.4) px(x0 + 4, dy + 2, C.W2);
          if (bayer(x0 + 12, dy + 3) > 0.5) px(x0 + 12, dy + 3, C.W2);
          // Brass pull cup
          rect(x0 + 6, dy + 2, 5, 2, C.B0);
          hLine(x0 + 7, x0 + 9, dy + 2, C.B2);
          if (d === 0 && sideLight) px(x0 + 7, dy + 2, C.B3);
        }
        // Bottom sturdy plinth feet
        rect(x0 - 1, 59, 19, 2, C.W2);
        hLine(x0 - 1, x0 + 17, 59, C.W4);
        hLine(x0 - 1, x0 + 17, 60, C.W0);
      }, C.K, 1);
    }

    drawPedestal(9, true);
    drawPedestal(46, false);

    // Central narrow under-desktop drawer above knee-hole
    part(() => {
      rect(26, 40, 20, 5, C.W3);
      hLine(26, 45, 40, C.W5);
      hLine(26, 45, 44, C.W1);
      rect(34, 42, 4, 2, C.B1);
      px(35, 42, C.B3);
    }, C.K, 1);

    // Subtle traveling gleam across drawer brass pulls + shutter handle
    const glintX = 14 + (t % 48);
    if (t < 8 || t >= 41) {
      px(33 + ((t % 6) < 3 ? 1 : 2), shutterBottom - 1, C.B3);
    }
    if (t >= 21 && t <= 26) {
      px(34, shutterBottom - 2, C.B3);
      px(33, shutterBottom - 1, C.B2);
      px(35, shutterBottom - 1, C.B3);
    }
    if (glintX >= 17 && glintX <= 20) px(glintX, 43, C.B3);
    if (glintX >= 53 && glintX <= 56) px(glintX, 49, C.B3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return roll_top_wooden_desk_16bit;
},
function(){
const electric_candle_warmer_16bit = (() => {
  // 香りを溶かすキャンドル照明器 12fps・48コマ
  const N = 68;
  const P = 48;
  const PAL = {
    K: "#251728",
    M0: "#191724",
    M1: "#2a273b",
    M2: "#403c59",
    M3: "#5c577d",
    M4: "#8782ad",
    WD0: "#362018",
    WD1: "#593424",
    WD2: "#824e35",
    G0: "#8c5718",
    G1: "#d18c26",
    G2: "#f5bd3d",
    G3: "#ffe275",
    G4: "#fff7c2",
    W: "#ffffff",
    GL0: "#7888a6",
    GL1: "#a9bdd9",
    GL2: "#d8e6f7",
    WX0: "#c9895b",
    WX1: "#e8b382",
    WX2: "#fad6ae",
    WX3: "#fff0db",
    AR0: "#9e8bb8",
    AR1: "#fff2d9",
    LB0: "#853830",
    LB1: "#e8dec8"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = c;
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
      else rect(Math.round(x), Math.round(y), Math.round(w), Math.round(w), c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    px(x, y, c2);
    for (let i = 1; i <= r; i++) {
      const col = i === r ? c1 : c2;
      px(x + i, y, col); px(x - i, y, col);
      px(x, y + i, col); px(x, y - i, col);
    }
  }

  function art(t) {
    const ph = t / P * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);

    // Weighted dark round tabletop base
    part(() => {
      for (let y = 51; y <= 61; y++) {
        for (let x = 13; x <= 57; x++) {
          const u = (x - 35) / 21.5, v = (y - 54.5) / 4.2;
          if (u * u + v * v <= 1 && y <= 56.5) {
            // Warm glow pool reflected underneath the candle jar
            const dist = Math.hypot((x - 38) / 11, (y - 54) / 3);
            let col = u < -0.25 ? C.M2 : C.M1;
            if (dist < 0.95 + glow * 0.15) col = dist < 0.55 ? C.G1 : C.WD2;
            px(x, y, col);
          } else if (y > 54.5 && y <= 59.5 && Math.abs(u) <= 1) {
            const botDrop = Math.sqrt(Math.max(0, 1 - u * u)) * 3.8;
            if (y <= 55.6 + botDrop) px(x, y, u < -0.35 ? C.WD1 : C.M0);
          }
        }
      }
      // Subtle small brass dimmer knob on front-left of base
      rect(18, 53, 4, 3, C.G0);
      px(19, 53, C.G2);
      px(20, 53, C.G3);
    }, C.K, 1);

    // Sleek black arched lamp stem rising on left and bending over candle
    part(() => {
      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        let sx, sy;
        if (s < 0.45) {
          const u = s / 0.45;
          sx = 18 - Math.sin(u * Math.PI * 0.5) * 1.2;
          sy = 52 - u * 27;
        } else {
          const u = (s - 0.45) / 0.55;
          const ang = Math.PI + u * Math.PI * 0.96;
          sx = 27.5 + Math.cos(ang) * 10.6;
          sy = 23 + Math.sin(ang) * 12.2;
        }
        rect(Math.round(sx - 1), Math.round(sy - 1), 4, 4, C.M1);
        px(Math.round(sx - 1), Math.round(sy - 1), C.M3);
        px(Math.round(sx), Math.round(sy - 1), C.M2);
        px(Math.round(sx + 2), Math.round(sy + 2), C.M0);
      }
      // Brass collar mounting nut near base
      rect(16, 48, 6, 3, C.G1);
      px(17, 48, C.G3); px(18, 48, C.G2);
    }, C.K, 1);

    // Glass jar candle sitting on the base underneath the lamp
    part(() => {
      // Wax fill & glass body (rounded thick tumbler jar)
      for (let y = 39; y <= 54; y++) {
        for (let x = 29; x <= 48; x++) {
          const inLeft = x === 29 || x === 30;
          const inRight = x === 47 || x === 48;
          if (y >= 52 && (x === 29 || x === 48)) continue;
          if (y >= 53 && (x === 30 || x === 47)) continue;
          if (y >= 42 && y <= 51) {
            let l = 0.5 - (x - 38.5) / 22 - (y - 42) / 26;
            if (glow > 0.35 && y <= 46) l += glow * 0.25;
            let col = l > 0.65 ? C.WX2 : l > 0.38 ? C.WX1 : C.WX0;
            // Decorative minimalist coral-cream paper label band
            if (y >= 45 && y <= 50 && x >= 33 && x <= 44) {
              col = (y === 45 || y === 50) ? C.LB0 : C.LB1;
              if (y === 47 && x >= 36 && x <= 41) col = C.LB0;
            }
            if (inLeft) col = C.GL2;
            else if (inRight) col = C.GL0;
            px(x, y, col);
          } else if (y > 51) {
            px(x, y, (x < 36 || x === 46) ? C.GL1 : C.GL0);
          } else {
            // Clear upper glass rim above wax
            px(x, y, inLeft || inRight ? C.GL2 : C.GL1);
          }
        }
      }
      // Melted glossy top wax pool surface
      for (let y = 37; y <= 42; y++) {
        for (let x = 29; x <= 48; x++) {
          const u = (x - 38.5) / 9.2, v = (y - 39.5) / 2.2;
          if (u * u + v * v <= 1) {
            const dist = Math.hypot(u, v);
            let col = dist < 0.45 ? C.G4 : dist < 0.72 ? C.WX3 : C.WX2;
            if (glow < 0.35 && dist > 0.55) col = C.WX1;
            px(x, y, col);
          }
        }
      }
      // Crisp tiny glass rim lip highlight + wick
      for (let x = 31; x <= 46; x++) px(x, 38, x < 40 ? C.W : C.GL2);
      px(38, 38, C.M1); px(38, 39, C.M0);
      // Tall glossy specular glass highlight stripe
      for (let y = 41; y <= 50; y++) px(32, y, C.W);
    }, C.K, 1);

    // Subtle crisp warm aroma ribbons drifting upward from melted wax
    function aromaRibbon(bx, seed, phaseOff) {
      for (let k = 0; k < 16; k++) {
        const life = (k - Math.floor(t / 3) + seed * 5 + 160) % 16;
        if (life >= 10) continue;
        const sx = Math.round(bx + Math.sin(k * 0.65 - ph * 2 + phaseOff) * 2.1);
        const sy = Math.round(36 - k);
        if (sy <= 23) continue;
        const col = (life < 3 || life > 7) ? C.AR0 : C.AR1;
        px(sx, sy, col);
        if (k < 12 && life >= 2 && life <= 7) px(sx + 1, sy, C.W);
      }
    }
    part(() => {
      aromaRibbon(34, 0, 0);
      aromaRibbon(43, 1, 2.2);
    }, 0);

    // Black bell-shaped warmer lampshade overhanging directly above the candle
    part(() => {
      // Top rounded lamp neck cap
      rect(35, 10, 7, 3, C.M2);
      rect(36, 9, 5, 1, C.M3);
      px(37, 10, C.M4);
      // Flared dome shade
      for (let y = 13; y <= 25; y++) {
        const u = (y - 13) / 12;
        const half = 4.2 + Math.pow(u, 0.78) * 10.0;
        for (let x = Math.floor(38.5 - half); x <= Math.ceil(38.5 + half); x++) {
          const nu = (x - 38.5) / half;
          let col = nu < -0.42 ? C.M3 : nu < -0.05 ? C.M2 : nu < 0.45 ? C.M1 : C.M0;
          if (nu < -0.5 && nu > -0.78 && y > 14 && y < 23) col = C.M4;
          if (y === 25) col = C.M0;
          px(x, y, col);
        }
      }
      // Warm glowing elliptical inside underside of shade
      for (let y = 23; y <= 27; y++) {
        for (let x = 25; x <= 52; x++) {
          const u = (x - 38.5) / 13.0, v = (y - 25) / 2.2;
          if (u * u + v * v <= 1) {
            const d = Math.hypot(u, v);
            let col = d < 0.35 ? C.W : d < 0.65 ? C.G4 : d < 0.85 ? (glow > 0.4 ? C.G3 : C.G2) : C.G1;
            px(x, y, col);
          }
        }
      }
      // Warm glowing bulb dome peeking slightly below the rim
      for (let y = 25; y <= 29; y++) {
        for (let x = 35; x <= 42; x++) {
          const u = (x - 38.5) / 3.2, v = (y - 26.2) / 2.7;
          if (u * u + v * v <= 1) {
            px(x, y, (u * u + v * v < 0.45 || glow > 0.5) ? C.W : C.G4);
          }
        }
      }
    }, C.K, 1);

    // Subtle floating golden warm light-beam sparkle pixels beneath the bulb
    const r = glow > 0.6 ? 2 : 1;
    if (glow > 0.2) {
      star(30, 32, r, C.G2, C.G4);
      star(47, 31, r, C.G2, C.G4);
    }
    const yDot = 30 + (t % 12 < 6 ? 1 : 0);
    px(38, yDot + 1, bayer(t, yDot) > 0.35 ? C.G4 : C.G3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_candle_warmer_16bit;
},
function(){
const moonstone_moth_grub_16bit = (() => {
  // 月光を纏う真珠色の小さな星芋虫 12fps・48コマ
  const N = 68;
  const P = 48;
  const PAL = {
    K: "#251728",
    S0: "#1e1630",
    P0: "#475285",
    P1: "#6a7ab8",
    P2: "#95ace0",
    P3: "#c2d4f7",
    P4: "#e6f0ff",
    W: "#ffffff",
    M0: "#9ce3db",
    L0: "#cbb3f2",
    F0: "#546394",
    F1: "#8aa0d4",
    CK: "#f2a5c8",
    E0: "#201730",
    Y0: "#d69e24",
    Y1: "#ffd952",
    Y2: "#fff5b5"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const PEARL = [C.P0, C.P1, C.P2, C.P3, C.P4, C.W];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pearlBall(cx, cy, rx, ry, tint) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        const l = 0.20 + 0.80 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z);
        let col = PEARL[Math.max(0, Math.min(5, Math.floor(l * 5.6 + (bayer(x, y) - 0.5) * 0.45)))];
        // Opalescent pearl mint/lilac crescent bounce near lower-right belly
        if (v > 0.35 && u > -0.25 && z > 0.2 && tint) col = tint;
        if (u < -0.25 && v < -0.28 && d2 < 0.55) col = C.W;
        px(x, y, col);
      }
    }
  }
  function star(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    px(x, y, c2);
    for (let i = 1; i <= r; i++) {
      const col = i === r ? c1 : c2;
      px(x + i, y, col); px(x - i, y, col);
      px(x, y + i, col); px(x, y - i, col);
    }
  }

  function art(t) {
    const ph = t / P * Math.PI * 2;
    // Inchworm arch cycle: 0 = stretched long, 1 = humped high like a cute measuring worm
    const arch = 0.5 + 0.5 * Math.sin(ph);
    const groundY = 49;

    // 6 pearlescent segments from tail (0) to plump head (5)
    const segs = [
      { x: 11 + arch * 5.0, y: 45 - arch * 0.8, rx: 5.0, ry: 4.5, tint: C.L0 },
      { x: 19 + arch * 4.5, y: 43 - arch * 5.0, rx: 6.2, ry: 5.8, tint: C.M0 },
      { x: 27 + arch * 2.5, y: 42 - arch * 10.5, rx: 7.2, ry: 6.8, tint: C.L0 },
      { x: 36 + arch * 0.0, y: 42 - arch * 9.5, rx: 7.4, ry: 7.0, tint: C.M0 },
      { x: 45 - arch * 2.2, y: 43 - arch * 3.8, rx: 6.8, ry: 6.4, tint: C.L0 },
      { x: 52 - arch * 4.2, y: 39 - arch * 2.2, rx: 8.2, ry: 7.6, tint: C.M0 }
    ];

    // Subtle dark-violet ground shadow contracting with the worm
    part(() => {
      const sx0 = Math.round(segs[0].x - 2);
      const sx1 = Math.round(segs[5].x + 3);
      for (let y = groundY + 1; y <= groundY + 5; y++) {
        for (let x = sx0; x <= sx1; x++) {
          const u = (x - (sx0 + sx1) / 2) / ((sx1 - sx0) / 2);
          const v = (y - (groundY + 3)) / 2.2;
          if (u * u + v * v <= 1) px(x, y, C.S0);
        }
      }
    }, 0);

    // Cute tiny stubby prolegs under tail and front thorax
    part(() => {
      const footPts = [
        [segs[0].x + 1, segs[0].y + 3.5],
        [segs[1].x, segs[1].y + 4.8],
        [segs[4].x - 1, segs[4].y + 5.2],
        [segs[5].x - 3, segs[5].y + 6.2]
      ];
      for (const [fx, fy] of footPts) {
        rect(Math.round(fx - 1), Math.round(fy), 3, 3, C.F0);
        px(Math.round(fx - 1), Math.round(fy), C.F1);
      }
    }, C.K, 1);

    // Draw overlapping pearl segments back-to-front (tail to head)
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      part(() => {
        pearlBall(s.x, s.y, s.rx, s.ry, s.tint);
        // Cute tiny pointed glowing tail bud on segment 0
        if (i === 0) {
          px(s.x - 5, s.y - 1, C.Y1);
          px(s.x - 6, s.y - 2, C.Y2);
          px(s.x - 5, s.y - 2, C.W);
        }
        // Cute crescent moon-antennae and big sparkling eye on the head!
        if (i === 5) {
          const hx = Math.round(s.x), hy = Math.round(s.y);
          // Rosy-lilac soft cheek
          rect(hx + 2, hy + 2, 3, 2, C.CK);
          // Expressive cute glossy dark eye (blinks gently near frame 38-41)
          const blink = t >= 38 && t <= 40;
          if (blink) {
            rect(hx + 2, hy - 1, 4, 1, C.E0);
          } else {
            rect(hx + 3, hy - 3, 3, 4, C.E0);
            rect(hx + 2, hy - 2, 5, 2, C.E0);
            px(hx + 3, hy - 2, C.W);
          }
          // Tiny happy mouth smile
          px(hx + 6, hy + 1, C.P0);
          px(hx + 7, hy, C.P0);
        }
      }, C.K, 1);

      // Travelling twinkle star crest on top of segments 1..4
      if (i >= 1 && i <= 4) {
        const wave = Math.sin(ph * 2 - i * 1.15);
        const sx = Math.round(s.x - 0.5);
        const sy = Math.round(s.y - s.ry - 1.5);
        part(() => {
          px(sx, sy + 1, C.Y0);
          px(sx, sy, wave > 0.25 ? C.W : C.Y1);
          if (wave > 0.55) {
            px(sx - 1, sy, C.Y2); px(sx + 1, sy, C.Y2);
            px(sx, sy - 1, C.Y2);
          }
        }, 0);
      }
    }

    // Paired curled glowing golden-tipped moonstone antennae on head
    const h = segs[5];
    const antSway = Math.sin(ph + 0.6) * 1.3;
    part(() => {
      const a1 = [
        [h.x - 1, h.y - 7], [h.x - 1, h.y - 11],
        [h.x + 1 + antSway, h.y - 14], [h.x + 3 + antSway, h.y - 13]
      ];
      const a2 = [
        [h.x + 3, h.y - 6], [h.x + 5, h.y - 10],
        [h.x + 7 + antSway, h.y - 12]
      ];
      for (const pts of [a1, a2]) {
        for (let i = 1; i < pts.length; i++) {
          const x0 = pts[i - 1][0], y0 = pts[i - 1][1];
          const x1 = pts[i][0], y1 = pts[i][1];
          const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
          for (let k = 0; k <= n; k++) {
            px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, C.P3);
          }
        }
        const tip = pts[pts.length - 1];
        rect(Math.round(tip[0] - 1), Math.round(tip[1] - 1), 2, 2, C.Y1);
        px(Math.round(tip[0] - 1), Math.round(tip[1] - 1), C.W);
      }
    }, C.K, 1);

    // Floating moon-dust sparkles drifting gently above its arched back
    const sp1 = Math.sin(ph * 2);
    if (sp1 > 0.15) star(22, 19 - Math.round(arch * 3), sp1 > 0.65 ? 3 : 2, C.Y1, C.W);
    const sp2 = Math.sin(ph * 2 + 2.1);
    if (sp2 > 0.2) star(41, 15 - Math.round((1 - arch) * 2), sp2 > 0.7 ? 2 : 1, C.M0, C.W);
    const sp3 = Math.sin(ph * 2 + 4.2);
    if (sp3 > 0.25) star(14, 29, 2, C.L0, C.W);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return moonstone_moth_grub_16bit;
},
function(){
const solar_eclipse_model_16bit = (() => {
  // 影が重なる日食の軌道実験 12fps・48コマ
  const N = 72;
  const P = 48;
  const PAL = {
    K: "#251728",
    WD0: "#2e1912",
    WD1: "#4f2b1b",
    WD2: "#754128",
    WD3: "#9e5e38",
    BR0: "#6e4b16",
    BR1: "#ab7722",
    BR2: "#e0a938",
    BR3: "#fae078",
    S0: "#d4550d",
    S1: "#f5881b",
    S2: "#ffc130",
    S3: "#ffe875",
    S4: "#fffbe0",
    W: "#ffffff",
    M0: "#282c3d",
    M1: "#474f69",
    M2: "#727d9c",
    M3: "#a8b3cf",
    M4: "#dce3f2",
    E0: "#122652",
    E1: "#1d4587",
    E2: "#2e6ec2",
    E3: "#58a4eb",
    E4: "#9ed6ff",
    G0: "#1f6134",
    G1: "#399649",
    G2: "#6cd162",
    SH0: "#0c0d1f",
    SH1: "#162040"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function art(t) {
    const ph = t / P * Math.PI * 2;
    const baseY = 53;
    // Moon crosses cleanly back-and-forth along the rail between Sun & Earth
    const sweep = Math.sin(ph); // -1 (far) .. 0 (eclipse aligned center!) .. +1 (near)
    const moonX = 36 + sweep * 2.2;
    const moonY = 30 + sweep * 3.8;
    const aligned = Math.abs(sweep); // 0 = total eclipse!
    const shadowOn = Math.max(0, 1 - aligned / 0.52);

    // Horizontal sturdy wooden apparatus stand & brass rail track (tucked cleanly inside margins)
    part(() => {
      rect(9, baseY, 54, 5, C.WD2);
      rect(9, baseY, 54, 1, C.WD3);
      rect(9, baseY + 3, 54, 2, C.WD1);
      rect(9, baseY + 5, 54, 2, C.WD0);
      // Corner rounded brass end-caps
      rect(8, baseY + 1, 3, 5, C.BR1); px(9, baseY + 1, C.BR3);
      rect(61, baseY + 1, 3, 5, C.BR1); px(62, baseY + 1, C.BR3);
      // Recessed central grooved track slot showing moon slides along it
      rect(27, baseY + 1, 18, 2, C.WD0);
      rect(28, baseY + 1, 16, 1, C.BR0);
      // Small brass plaque stud accents
      rect(15, baseY + 2, 2, 2, C.BR2);
      rect(55, baseY + 2, 2, 2, C.BR2);
    }, C.K, 1);

    // Brass vertical support rods for Sun (left) and Earth (right)
    part(() => {
      // Sun stand & bulb socket collar
      rect(16, 39, 3, 14, C.BR1);
      rect(16, 39, 1, 14, C.BR3);
      rect(13, 51, 9, 2, C.BR2); px(14, 51, C.BR3);
      rect(14, 38, 7, 3, C.BR1); rect(15, 38, 3, 1, C.BR3);
      // Earth stand & slightly tilted brass fork arc
      rect(52, 41, 3, 12, C.BR1);
      rect(52, 41, 1, 12, C.BR3);
      rect(49, 51, 9, 2, C.BR2); px(50, 51, C.BR3);
      // Small curved brass meridian arc cradling Earth
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI * (0.28 + i / 14 * 0.48);
        px(53.0 + Math.cos(a) * 12.2, 30 + Math.sin(a) * 12.2, i % 3 === 0 ? C.BR3 : C.BR1);
      }
    }, C.K, 1);

    // Subtle crisp dotted solar light rays fanning toward Moon & Earth
    const rayPulse = (t % 12) / 12;
    part(() => {
      for (let i = -1; i <= 1; i++) {
        const y0 = 30 + i * 3;
        const y1 = 30 + i * 4.5;
        const maxX = shadowOn > 0.3 && i === 0 ? moonX - 5 : 44;
        for (let x = 26; x <= maxX; x += 3) {
          if (((x - Math.floor(rayPulse * 6)) & 3) < 2) {
            px(x, y0 + (y1 - y0) * (x - 26) / 22, C.S3);
          }
        }
      }
    }, 0);

    // Left: Bright glowing Sun lamp sphere + pulsing flare tips
    const sr = 9.0;
    const scx = 17.5, scy = 30;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    part(() => {
      for (let y = scy - sr - 1; y <= scy + sr + 1; y++) {
        for (let x = scx - sr - 1; x <= scx + sr + 1; x++) {
          const u = (x - scx) / sr, v = (y - scy) / sr;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          const d = Math.sqrt(d2);
          // Brighter toward right side facing Earth + crisp hot core
          let l = 1.0 - d * 0.72 + u * 0.14 - v * 0.10 + pulse * 0.06;
          let col = l > 0.85 ? C.W : l > 0.68 ? C.S4 : l > 0.48 ? C.S3 : l > 0.28 ? C.S2 : l > 0.14 ? C.S1 : C.S0;
          px(x, y, col);
        }
      }
    }, C.S0, 1);
    // Crisp radial solar glare spikes
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + ph * 0.25;
      const len = 11.2 + ((i & 1) ? 0.5 : 2.0) + Math.sin(ph * 2 + i) * 0.8;
      const x1 = scx + Math.cos(a) * len, y1 = scy + Math.sin(a) * len;
      const x0 = scx + Math.cos(a) * 9.8, y0 = scy + Math.sin(a) * 9.8;
      line(x0, y0, x1, y1, (i & 1) ? C.S2 : C.S4);
    }

    // Right: Blue Earth globe with continents, clouds, sunlit left & moving Moon umbra shadow!
    const ecx = 53.0, ecy = 30, er = 10.6;
    const shadowY = 30 + sweep * 8.5;
    const shadowR = 4.6 + shadowOn * 0.8;
    part(() => {
      for (let y = Math.floor(ecy - er); y <= Math.ceil(ecy + er); y++) {
        for (let x = Math.floor(ecx - er); x <= Math.ceil(ecx + er); x++) {
          const u = (x - ecx) / er, v = (y - ecy) / er;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          const z = Math.sqrt(1 - d2);
          // Lit strongly from left Sun lamp!
          let l = -0.82 * u + 0.52 * z - 0.10 * v;
          // Landmass continent blobs
          const land1 = Math.hypot(u + 0.15, v + 0.18) < 0.42 && Math.sin(u * 9 + v * 5) > -0.35;
          const land2 = Math.hypot(u - 0.28, v - 0.25) < 0.36 && Math.cos(u * 7 - v * 6) > -0.3;
          const polar = v < -0.78 || v > 0.82;
          let col;
          if (polar) {
            col = l > 0.15 ? C.W : C.E4;
          } else if (land1 || land2) {
            col = l > 0.52 ? C.G2 : l > 0.15 ? C.G1 : C.G0;
          } else {
            col = l > 0.62 ? C.E4 : l > 0.36 ? C.E3 : l > 0.08 ? C.E2 : l > -0.18 ? C.E1 : C.E0;
          }
          // Subtle cloud streak
          if (!polar && v > -0.52 && v < -0.35 && u > -0.55 && u < 0.28 && ((x + y) & 1) === 0 && l > 0.15) col = C.W;
          // Crisp Moon eclipse umbra & penumbra shadow sliding across sunlit face of Earth!
          if (shadowOn > 0.02) {
            const su = (x - (ecx - 3.6)) / (shadowR * (0.4 + 0.6 * shadowOn));
            const sv = (y - shadowY) / (shadowR * 0.88);
            const sd = su * su + sv * sv;
            if (sd < 0.68 && l > -0.15) col = C.SH0;
            else if (sd < 1.18 && l > -0.15) {
              col = bayer(x, y) > 0.32 ? C.SH1 : col;
            }
          }
          px(x, y, col);
        }
      }
    }, C.K, 1);

    // Center: Small gray cratered Moon sphere on sliding brass carriage
    // Draw rod first (moves smoothly along track)
    part(() => {
      const mx = Math.round(moonX);
      const my = Math.round(moonY);
      rect(mx - 1, my + 4, 2, baseY + 1 - (my + 4), C.BR1);
      px(mx - 1, my + 4, C.BR3);
      rect(mx - 3, baseY, 6, 3, C.BR2);
      px(mx - 2, baseY, C.BR3);
    }, C.K, 1);

    const mr = 5.4;
    part(() => {
      for (let y = Math.floor(moonY - mr); y <= Math.ceil(moonY + mr); y++) {
        for (let x = Math.floor(moonX - mr); x <= Math.ceil(moonX + mr); x++) {
          const u = (x - moonX) / mr, v = (y - moonY) / mr;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          const z = Math.sqrt(1 - d2);
          // Strongly rim-lit from left Sun lamp, deep slate shadow right
          let l = -0.82 * u + 0.44 * z - 0.12 * v;
          // Cute tiny moon craters
          const c1 = Math.hypot(u - 0.12, v + 0.25) < 0.22;
          const c2 = Math.hypot(u + 0.25, v - 0.30) < 0.18;
          if (c1 || c2) l -= 0.22;
          let col = l > 0.72 ? C.S4 : l > 0.48 ? C.M3 : l > 0.22 ? C.M2 : l > -0.08 ? C.M1 : C.M0;
          if (u < -0.78 && z > 0.15) col = C.S3;
          px(x, y, col);
        }
      }
    }, C.K, 1);

    // Subtle gleaming indicator glint atop Earth when total eclipse peaks!
    if (shadowOn > 0.78) {
      px(ecx - 10, ecy - 1, C.W);
      px(ecx - 11, ecy - 1, C.S3);
      px(ecx - 10, ecy - 2, C.S3);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return solar_eclipse_model_16bit;
},
function(){
const obsidian_eclipse_buckler_16bit = (() => {
  // 日食の輪が輝く黒曜の小円盾 12fps・48コマ
  const N = 68;
  const P = 48;
  const PAL = {
    K: "#251728",
    O0: "#0c0a14",
    O1: "#181326",
    O2: "#292040",
    O3: "#413361",
    O4: "#66528f",
    O5: "#9e8ec7",
    G0: "#6e3b08",
    G1: "#a8610e",
    G2: "#db8f18",
    G3: "#f7bc31",
    G4: "#ffe26b",
    G5: "#fff7ba",
    W: "#ffffff",
    S0: "#191224"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const GOLD = [C.G0, C.G1, C.G2, C.G3, C.G4, C.G5, C.W];
  const OBS = [C.O0, C.O1, C.O2, C.O3, C.O4, C.O5];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    px(x, y, c2);
    for (let i = 1; i <= r; i++) {
      const col = i === r ? c1 : c2;
      px(x + i, y, col); px(x - i, y, col);
      px(x, y + i, col); px(x, y - i, col);
    }
  }

  function art(t) {
    const ph = t / P * Math.PI * 2;
    const cx = 34, cy = 34;
    const rx = 20.5, ry = 21.8; // Heroic slightly tilted buckler oval with full unclipped flares!
    const flashA = ph - Math.PI * 0.5;

    // Thick right-bottom bevel rim giving 3D forged metal depth
    part(() => {
      for (let y = 7; y <= 62; y++) {
        for (let x = 9; x <= 60; x++) {
          const u = (x - (cx + 2.2)) / (rx + 1.0);
          const v = (y - (cy + 2.0)) / (ry + 0.6);
          if (u * u + v * v <= 1) {
            px(x, y, (u > 0.35 || v > 0.45) ? C.G0 : C.G1);
          }
        }
      }
    }, C.K, 1);

    // Sculpted outer golden eclipse corona ring + delicate flame notches
    part(() => {
      for (let y = 5; y <= 63; y++) {
        for (let x = 5; x <= 63; x++) {
          const dx = x - cx, dy = y - cy;
          const u = dx / rx, v = dy / ry;
          const r = Math.sqrt(u * u + v * v);
          const ang = Math.atan2(v, u);
          // 12 subtle solar flare teeth around outer edge
          const flare = Math.pow(Math.max(0, Math.cos(ang * 6)), 4) * 0.14;
          const outerLim = 1.02 + flare;
          if (r > outerLim || r < 0.72) continue;

          // Blazing flash comet racing 360° around the golden eclipse ring!
          const da = Math.abs(Math.atan2(Math.sin(ang - flashA), Math.cos(ang - flashA)));
          const comet = Math.max(0, 1 - da / 0.62);
          const trailA = Math.atan2(Math.sin(flashA - ang), Math.cos(flashA - ang));
          const trail = (trailA > 0 && trailA < 1.25) ? (1 - trailA / 1.25) * 0.52 : 0;

          let l = 0.42 - 0.25 * u - 0.28 * v;
          // Raised bevel ridge mid-ring
          if (r > 0.80 && r < 0.94) l += 0.20;
          else if (r <= 0.80) l -= 0.16;
          l += comet * comet * 0.65 + trail * 0.50;
          // Extra glow on flame teeth when comet passes
          if (r > 1.0 && comet > 0.2) l += 0.25;

          const idx = Math.floor(l * 6.5 + (bayer(x, y) - 0.5) * 0.4);
          px(x, y, GOLD[Math.max(0, Math.min(GOLD.length - 1, idx))]);
        }
      }
      // 4 cardinal small eclipse diamond rivets along the ring
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI * 0.5;
        const rxp = Math.round(cx + Math.cos(a) * rx * 0.88);
        const ryp = Math.round(cy + Math.sin(a) * ry * 0.88);
        px(rxp, ryp, C.G5);
        px(rxp + 1, ryp, C.G1);
      }
    }, C.K, 1);

    // Glossy obsidian volcanic-glass face disc
    part(() => {
      for (let y = 12; y <= 56; y++) {
        for (let x = 13; x <= 55; x++) {
          const u = (x - cx) / (rx * 0.77);
          const v = (y - cy) / (ry * 0.77);
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          const r = Math.sqrt(d2);
          const z = Math.sqrt(1 - d2);
          const ang = Math.atan2(v, u);

          // Slightly concave/faceted obsidian base shading
          let l = 0.20 + 0.34 * Math.max(0, -0.45 * u - 0.55 * v + 0.55 * z);
          // Sharp conchoidal obsidian facet bevels
          const facet = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 8);
          if (r > 0.42 && r < 0.94) {
            l += ((facet & 1) ? 0.08 : -0.06);
          }
          // Diagonal sweeping glass reflection band gliding slightly with the flash
          const diag = u * 0.72 + v * 0.69 - Math.sin(ph) * 0.14;
          if (Math.abs(diag + 0.28) < 0.14) l += 0.32;
          else if (Math.abs(diag - 0.32) < 0.07) l += 0.18;
          // Reflected warm golden eclipse rim light near flash comet side!
          const da = Math.abs(Math.atan2(Math.sin(ang - flashA), Math.cos(ang - flashA)));
          const rimHit = r > 0.78 && da < 0.75;

          if (rimHit) {
            px(x, y, da < 0.32 ? C.G4 : C.G2);
          } else {
            const idx = Math.floor(l * 5.2 + (bayer(x, y) - 0.5) * 0.4);
            px(x, y, OBS[Math.max(0, Math.min(OBS.length - 1, idx))]);
          }
        }
      }
      // Subtle golden eclipse inner hairline ring
      for (let i = 0; i < 48; i++) {
        const a = i / 48 * Math.PI * 2;
        const da = Math.abs(Math.atan2(Math.sin(a - flashA), Math.cos(a - flashA)));
        const col = da < 0.45 ? C.G5 : da < 0.95 ? C.G3 : C.G1;
        px(cx + Math.cos(a) * rx * 0.73, cy + Math.sin(a) * ry * 0.73, col);
      }
    }, C.K, 1);

    // Raised dark-obsidian eclipse boss dome in the center with golden crescent halo
    part(() => {
      const brx = 7.4, bry = 7.9;
      for (let y = cy - 9; y <= cy + 9; y++) {
        for (let x = cx - 9; x <= cx + 9; x++) {
          const u = (x - cx) / brx, v = (y - cy) / bry;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          const z = Math.sqrt(1 - d2);
          const ang = Math.atan2(v, u);
          const da = Math.abs(Math.atan2(Math.sin(ang - flashA), Math.cos(ang - flashA)));
          if (d2 > 0.72) {
            // Golden eclipse halo wrapping the central black moon boss!
            px(x, y, da < 0.5 ? C.W : da < 1.15 ? C.G4 : C.G2);
          } else {
            let l = -0.45 * u - 0.55 * v + 0.65 * z;
            px(x, y, l > 0.65 ? C.O4 : l > 0.35 ? C.O2 : l > 0.05 ? C.O1 : C.O0);
          }
        }
      }
      px(cx - 2, cy - 3, C.O5);
      px(cx - 3, cy - 2, C.O4);
    }, C.K, 1);

    // Crisp travelling blazing flash star orbiting right on the outer corona rim!
    const fx = cx + Math.cos(flashA) * rx * 0.92;
    const fy = cy + Math.sin(flashA) * ry * 0.92;
    star(fx, fy, 4, C.G4, C.W);
    // Secondary trailing diamond sparkle
    const ta = flashA - 0.55;
    star(cx + Math.cos(ta) * rx * 0.92, cy + Math.sin(ta) * ry * 0.92, 2, C.G3, C.G5);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return obsidian_eclipse_buckler_16bit;
},
function(){
const akashi_egg_dumplings_16bit = (() => {
  // 斜め下駄に並ぶ出汁の明石焼き 12fps・48コマ
  const N = 68;
  const P = 48;
  const PAL = {
    K: "#251728",
    S0: "#1e1222",
    RD0: "#591014",
    RD1: "#851b1d",
    RD2: "#b82a23",
    RD3: "#de4933",
    RD4: "#f57653",
    E0: "#8f4e0a",
    E1: "#c77d14",
    E2: "#edae24",
    E3: "#ffd44f",
    E4: "#ffeb8f",
    E5: "#fffbe0",
    BL0: "#1c243b",
    BL1: "#2f3d61",
    BL2: "#4b608f",
    BL3: "#758dc2",
    DS0: "#9e6b1d",
    DS1: "#cc9635",
    DS2: "#f0c259",
    NG0: "#246b2f",
    NG1: "#58bd53",
    ST0: "#9a90b8",
    ST1: "#f5f7ff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const EGG = [C.E0, C.E1, C.E2, C.E3, C.E4, C.E5];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function art(t) {
    const ph = t / P * Math.PI * 2;
    const mist = [];

    // Ground contact shadow beneath tilted geta board & dipping bowl
    part(() => {
      rect(8, 56, 38, 4, C.S0);
      rect(44, 57, 17, 4, C.S0);
    }, 0);

    // Classic slanted vermilion-red wooden geta serving board (left side, taller back legs)
    part(() => {
      // Taller back leg creating classic Akashiyaki slant
      rect(10, 41, 6, 15, C.RD0);
      rect(10, 41, 2, 15, C.RD2);
      // Shorter front leg
      rect(37, 48, 6, 9, C.RD0);
      rect(37, 48, 2, 9, C.RD1);
      // Slanted top wooden plank surface
      poly([[7, 29], [36, 20], [50, 35], [16, 48]], (x, y) => {
        const u = (x - 7) / 43;
        const grain = ((x + y * 2) % 7 === 0) ? -1 : 0;
        if (y < 24 || (x < 14 && y < 34)) return C.RD4;
        return (u < 0.45 && grain === 0) ? C.RD3 : C.RD2;
      });
      // Front thick beveled side edge of board
      poly([[7, 29], [16, 48], [16, 52], [7, 34]], C.RD1);
      poly([[16, 48], [50, 35], [50, 39], [16, 52]], (x, y) => y % 2 === 0 ? C.RD1 : C.RD0);
      // Crisp bright lacquer bevel edge stripe
      for (let i = 0; i <= 34; i++) {
        px(16 + i, 48 - i * 13 / 34, C.RD4);
      }
    }, C.K, 1);

    // 6 fluffy golden-yellow Akashiyaki egg balls (2 neat rows x 3 on slanted board)
    const balls = [
      // Back row (higher up on the tilt)
      { x: 18, y: 27, s: 0.0 },
      { x: 27, y: 24, s: 0.9 },
      { x: 36, y: 22, s: 1.8 },
      // Front row (lower down)
      { x: 23, y: 36, s: 2.6 },
      { x: 32, y: 33, s: 3.5 },
      { x: 41, y: 30, s: 4.4 }
    ];
    for (const b of balls) {
      const wob = Math.sin(ph * 2 + b.s);
      const rx = 5.4 + wob * 0.45;
      const ry = 4.7 - wob * 0.45;
      const cy = b.y + wob * 0.45;
      part(() => {
        for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
          for (let x = Math.floor(b.x - rx - 1); x <= Math.ceil(b.x + rx + 1); x++) {
            const u = (x - b.x) / rx, v = (y - cy) / ry;
            const d2 = u * u + v * v;
            if (d2 > 1) continue;
            const z = Math.sqrt(1 - d2);
            let l = 0.24 + 0.76 * Math.max(0, -0.45 * u - 0.58 * v + 0.65 * z);
            // Soft golden-brown toasted rim underside
            if (v > 0.52) l -= 0.16;
            const idx = Math.floor(l * 5.6 + (bayer(x, y) - 0.5) * 0.35);
            let col = EGG[Math.max(0, Math.min(EGG.length - 1, idx))];
            // Tiny fluffy highlight dot shifting slightly as it jiggles
            if (Math.hypot(u + 0.32 - wob * 0.08, v + 0.34) < 0.24) col = C.E5;
            px(x, y, col);
          }
        }
      }, C.K, 1);
    }

    // Small indigo ceramic dashi broth bowl (front-right)
    part(() => {
      const bx = 50, by = 45;
      // Bowl lower curved ceramic wall
      for (let y = by; y <= by + 13; y++) {
        const v = (y - by) / 13;
        const half = 11.2 - Math.pow(v, 1.45) * 4.2;
        for (let x = Math.floor(bx - half); x <= Math.ceil(bx + half); x++) {
          const u = (x - bx) / half;
          let col = u < -0.35 ? C.BL3 : u < 0.1 ? C.BL2 : u < 0.55 ? C.BL1 : C.BL0;
          // Crisp light band rim accent near foot
          if (y === by + 10 || y === by + 11) col = u < 0 ? C.BL2 : C.BL0;
          px(x, y, col);
        }
      }
      // Foot ring
      rect(bx - 5, by + 13, 10, 2, C.BL0);
      // Warm amber dashi broth elliptical surface inside bowl
      for (let y = by - 5; y <= by + 4; y++) {
        for (let x = bx - 11; x <= bx + 11; x++) {
          const u = (x - bx) / 10.6, v = (y - by) / 4.2;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          if (d2 > 0.72) {
            // Ceramic bowl rim lip
            px(x, y, v < 0 ? C.BL1 : C.BL3);
          } else {
            // Subtle broth shimmer ripple moving gently
            const rip = Math.sin(u * 6 + ph * 2);
            let col = rip > 0.45 ? C.DS2 : (v < 0 ? C.DS0 : C.DS1);
            px(x, y, col);
          }
        }
      }
      // Floating crisp green chopped negi rings in dashi broth!
      const bob = Math.sin(ph) * 0.6;
      const negi = [[bx - 3, by + bob], [bx + 2, by - 0.5 - bob * 0.6], [bx + 5, by + 0.5 + bob * 0.4]];
      for (const [nx, ny] of negi) {
        rect(Math.round(nx), Math.round(ny), 2, 2, C.NG0);
        px(Math.round(nx), Math.round(ny), C.NG1);
      }
    }, C.K, 1);

    // Rising crisp white steam ribbons from dumplings and hot dashi bowl
    function steamColumn(x, yBase, h, seed) {
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + seed * 4 + 48) % 10 >= 6) continue;
        const sx = Math.round(x + Math.sin(k * 0.55 - ph * 2 + seed) * 1.6);
        const sy = Math.round(yBase - k);
        mist.push([sx, sy]);
        if (k < h - 3) mist.push([sx + 1, sy]);
      }
    }
    steamColumn(21, 18, 13, 0);
    steamColumn(34, 15, 11, 1);
    steamColumn(50, 38, 14, 2);

    // Outline steam softly in lilac-gray so it reads brightly on any backdrop
    for (const [mx, my] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = mx + dx, ny = my + dy;
        if (nx >= 3 && ny >= 3 && nx <= N - 4 && ny <= N - 4 && !main[ny * N + nx]) {
          main[ny * N + nx] = C.ST0;
        }
      }
    }
    for (const [mx, my] of mist) px(mx, my, C.ST1);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return akashi_egg_dumplings_16bit;
},
function(){
const linen_drawstring_bread_bag_16bit = (() => {
  // 口紐をキュッと絞るリネン保存袋 12fps・48コマ
  const N = 68;
  const P = 48;
  const PAL = {
    K: "#251728",
    S0: "#1e1222",
    L0: "#786248",
    L1: "#9e8564",
    L2: "#c2ab88",
    L3: "#e0cfaf",
    L4: "#f2e7d0",
    L5: "#fcf6e8",
    C0: "#3b2110",
    C1: "#61381d",
    C2: "#8c5630",
    C3: "#ba7a4c",
    W0: "#996518",
    W1: "#d19326",
    W2: "#f5c74c",
    W3: "#fff09e",
    IN0: "#473726",
    IN1: "#69543c"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const LINEN = [C.L0, C.L1, C.L2, C.L3, C.L4, C.L5];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function art(t) {
    const ph = t / P * Math.PI * 2;
    // Smooth cinch pull cycle: 0 = relaxed wide, 1 = tightly cinched!
    const cinch = 0.5 - 0.5 * Math.cos(ph);
    const sway = Math.sin(ph) * 1.4;
    const cx = 34;
    const neckY = 23;
    const neckHalf = 11.5 - cinch * 2.8;

    // Ground contact shadow
    part(() => {
      for (let y = 57; y <= 62; y++) {
        for (let x = 14; x <= 54; x++) {
          const u = (x - cx) / 19.5, v = (y - 59.5) / 2.6;
          if (u * u + v * v <= 1) px(x, y, C.S0);
        }
      }
    }, 0);

    // Back ruffled mouth opening inside shadow
    part(() => {
      for (let y = 9; y <= neckY; y++) {
        const v = (y - 9) / (neckY - 9);
        const half = (neckHalf + 7.2 * (1 - v)) + Math.sin(v * 3.1) * 1.2;
        for (let x = Math.floor(cx - half + sway * (1 - v)); x <= Math.ceil(cx + half + sway * (1 - v)); x++) {
          const u = (x - (cx + sway * (1 - v))) / half;
          if (v < 0.35 + 0.12 * Math.sin(u * 10)) continue;
          px(x, y, v < 0.65 ? C.IN1 : C.IN0);
        }
      }
    }, C.K, 1);

    // Main plump unbleached linen bread bag body + front blooming ruffle collar
    part(() => {
      // Plump lower pouch body (y = neckY..58)
      for (let y = neckY; y <= 58; y++) {
        const v = (y - neckY) / (58 - neckY);
        // Classic soft pear-shaped bulge filled with cozy artisan bread
        let half;
        if (v < 0.25) half = neckHalf + (v / 0.25) * (18.8 - neckHalf);
        else if (v < 0.80) half = 18.8 + Math.sin((v - 0.25) / 0.55 * Math.PI) * (1.8 + cinch * 0.9);
        else half = 18.8 - Math.pow((v - 0.80) / 0.20, 1.5) * 4.2;

        for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
          const u = (x - cx) / half;
          if (Math.abs(u) > 1) continue;
          const z = Math.sqrt(1 - u * u);
          // Rounded curved bottom hem
          if (v > 0.90 && y > 55 + z * 3.2) continue;

          // Warm top-left lighting with subtle linen gather pleats below drawstring!
          let l = 0.24 + 0.62 * Math.max(0, -0.45 * u + 0.65 * z - 0.22 * v);
          if (v < 0.45) {
            const pleat = Math.sin(u * 11.5) * (1 - v / 0.45) * (0.14 + cinch * 0.12);
            l += pleat;
          }
          // Subtle rustic crosshatch canvas weave
          const weave = (((x + y) & 1) === 0 ? 0.03 : -0.03);
          const idx = Math.floor((l + weave) * 5.2 + (bayer(x, y) - 0.5) * 0.45);
          let col = LINEN[Math.max(0, Math.min(LINEN.length - 1, idx))];
          // Vertical stitched side seams
          if (Math.abs(u) > 0.88 && (y % 3 === 0)) col = C.L0;
          px(x, y, col);
        }
      }

      // Blooming pleated ruffle collar above drawstring neck!
      for (let y = 9; y <= neckY + 1; y++) {
        const v = (y - 9) / (neckY + 1 - 9);
        const flare = (1 - v) * (8.5 + cinch * 1.4);
        const half = neckHalf + flare;
        const offX = sway * (1 - v);
        for (let x = Math.floor(cx - half + offX); x <= Math.ceil(cx + half + offX); x++) {
          const u = (x - (cx + offX)) / half;
          // Scalloped soft waving top ruffle rim
          const waveTop = Math.sin(u * 10 + ph * 0.5) * 1.4 + Math.cos(u * 5) * 0.8;
          if (y < 11.5 + waveTop) continue;
          const pleat = Math.sin(u * 11.0);
          let l = 0.58 - 0.26 * u + pleat * 0.22 - v * 0.14;
          const idx = Math.floor(l * 5.4 + (bayer(x, y) - 0.5) * 0.35);
          px(x, y, LINEN[Math.max(0, Math.min(LINEN.length - 1, idx))]);
        }
      }
    }, C.K, 1);

    // Charming golden-ochre embroidered wheat ear motif centered on belly!
    const wy = 42 + Math.round(cinch * 0.6);
    part(() => {
      // Gently curved stalk
      line(31, wy + 7, 36, wy - 7, C.W0);
      line(32, wy + 6, 36, wy - 6, C.W1);
      // Paired plump wheat kernels angled along stalk
      for (let i = 0; i < 4; i++) {
        const kx = 32.5 + i * 1.0;
        const ky = wy + 3.5 - i * 2.8;
        // Left grain
        rect(Math.round(kx - 3), Math.round(ky - 1), 2, 2, C.W2);
        px(Math.round(kx - 3), Math.round(ky - 1), C.W3);
        px(Math.round(kx - 2), Math.round(ky + 1), C.W0);
        // Right grain
        rect(Math.round(kx + 1), Math.round(ky - 2), 2, 2, C.W1);
        px(Math.round(kx + 2), Math.round(ky - 2), C.W2);
      }
      // Top awn tip kernels
      px(36, wy - 8, C.W2);
      px(37, wy - 9, C.W3);
      px(34, wy - 8, C.W1);
    }, 0);

    // Braided brown cotton drawstring cords + knotted hanging side loops!
    const pullX = Math.round(cinch * 2.6);
    part(() => {
      // Cord collar band cinching across the bag neck
      for (let x = Math.floor(cx - neckHalf - 0.5); x <= Math.ceil(cx + neckHalf + 0.5); x++) {
        const u = (x - cx) / (neckHalf + 0.5);
        const curve = Math.sqrt(Math.max(0, 1 - u * u)) * 2.0;
        const yy = Math.round(neckY + curve);
        const braid = ((x + Math.round(cinch * 2)) & 1) ? C.C2 : C.C1;
        px(x, yy - 1, C.C3);
        px(x, yy, braid);
        px(x, yy + 1, C.C0);
      }
      // Center knot bun
      rect(cx - 2, neckY + 1, 5, 3, C.C1);
      rect(cx - 1, neckY + 1, 3, 2, C.C2);
      px(cx - 1, neckY + 1, C.C3);

      // Left cord loop & swaying tail pulling outward as it tightens!
      const lxEnd = Math.round(cx - neckHalf - 4 - pullX);
      const lyEnd = Math.round(neckY + 8 + cinch * 2 + sway * 0.6);
      line(cx - neckHalf, neckY, lxEnd, neckY + 3, C.C2);
      line(cx - neckHalf, neckY + 1, lxEnd, neckY + 4, C.C0);
      line(lxEnd, neckY + 3, lxEnd + 2, lyEnd, C.C2);
      rect(lxEnd + 1, lyEnd, 2, 2, C.C3);

      // Right cord loop & swaying tail pulling outward as it tightens!
      const rxEnd = Math.round(cx + neckHalf + 4 + pullX);
      const ryEnd = Math.round(neckY + 8 + cinch * 2 - sway * 0.6);
      line(cx + neckHalf, neckY, rxEnd, neckY + 3, C.C2);
      line(cx + neckHalf, neckY + 1, rxEnd, neckY + 4, C.C0);
      line(rxEnd, neckY + 3, rxEnd - 2, ryEnd, C.C1);
      rect(rxEnd - 3, ryEnd, 2, 2, C.C2);

      // Center delicate bow-knot ends dangling gently
      line(cx - 1, neckY + 4, cx - 3 + sway * 0.5, neckY + 11, C.C2);
      line(cx + 1, neckY + 4, cx + 3 + sway * 0.5, neckY + 10, C.C1);
      px(Math.round(cx - 3 + sway * 0.5), neckY + 11, C.C3);
      px(Math.round(cx + 3 + sway * 0.5), neckY + 10, C.C2);
    }, C.K, 1);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return linen_drawstring_bread_bag_16bit;
},
function(){
const weather_season_wheel_ui_16bit = (() => {
  // 四季が巡る丸い季節ダイヤルUI 12fps・48コマ
  const N = 68;
  const P = 48;
  const PAL = {
    K: "#251728",
    BZ0: "#472f10",
    BZ1: "#7a5219",
    BZ2: "#b57d24",
    BZ3: "#e8b33c",
    BZ4: "#ffe275",
    BZ5: "#fff7c2",
    W: "#ffffff",
    // Spring (sakura pink)
    SP0: "#8c3b5b",
    SP1: "#c75d85",
    SP2: "#f593b6",
    SP3: "#ffd1e2",
    // Summer (vibrant warm sky-amber / bright solar orange-gold for crisp sun icon contrast)
    SU0: "#854b0e",
    SU1: "#c47412",
    SU2: "#f59d1a",
    SU3: "#ffd452",
    // Autumn (maple crimson orange)
    AU0: "#6e2119",
    AU1: "#b03d22",
    AU2: "#f0682e",
    AU3: "#ffba75",
    // Winter (crisp ice blue)
    WI0: "#264873",
    WI1: "#3c74b0",
    WI2: "#6bb4f5",
    WI3: "#ccebff",
    S0: "#1e1222"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); }
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    px(x, y, c2);
    for (let i = 1; i <= r; i++) {
      const col = i === r ? c1 : c2;
      px(x + i, y, col); px(x - i, y, col);
      px(x, y + i, col); px(x, y - i, col);
    }
  }

  // Smooth step-and-settle dial rotation: 4 seasons x 12 frames = 48 frames
  function pointerAngle(t) {
    const q = Math.floor(t / 12);
    const local = t % 12;
    let frac = 0;
    if (local >= 7) {
      const u = (local - 7) / 5;
      // Smooth ease-out with tiny crisp snap overshoot
      frac = u < 0.8 ? (0.5 - 0.5 * Math.cos(u / 0.8 * Math.PI)) * 1.07 : 1.07 - (u - 0.8) / 0.2 * 0.07;
    }
    // Quadrants centered at: TL (Spring, -135°), TR (Summer, -45°), BR (Autumn, +45°), BL (Winter, +135°)
    return (-Math.PI * 0.75) + (q + frac) * (Math.PI * 0.5);
  }

  function art(t) {
    const cx = 34, cy = 34;
    const outerR = 25.4, innerR = 20.6;
    const activeQ = Math.floor(((t + 2) % P) / 12); // flips nicely as needle arrives
    const pAng = pointerAngle(t);

    // Subtle soft UI drop shadow underneath rim
    part(() => {
      for (let y = 10; y <= 62; y++) {
        for (let x = 10; x <= 60; x++) {
          const d = Math.hypot(x - cx, y - (cy + 2.2));
          if (d <= outerR + 0.6) px(x, y, C.S0);
        }
      }
    }, 0);

    // Ornate thick golden-bronze bezel frame
    part(() => {
      for (let y = 7; y <= 61; y++) {
        for (let x = 7; x <= 61; x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d > outerR || d < innerR - 0.2) continue;
          const u = dx / outerR, v = dy / outerR;
          let l = 0.45 - 0.35 * u - 0.38 * v;
          if (d > innerR + 1.4 && d < outerR - 1.3) l += 0.24;
          else if (d <= innerR + 1.2) l -= 0.16;
          const col = l > 0.76 ? C.BZ5 : l > 0.56 ? C.BZ4 : l > 0.36 ? C.BZ3 : l > 0.18 ? C.BZ2 : C.BZ1;
          px(x, y, col);
        }
      }
      // 4 cardinal jewel rivet studs
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI * 0.5;
        const sx = Math.round(cx + Math.cos(a) * 23.0);
        const sy = Math.round(cy + Math.sin(a) * 23.0);
        px(sx, sy, C.W); px(sx + 1, sy, C.BZ3); px(sx, sy + 1, C.BZ1);
      }
    }, C.K, 1);

    // Four vibrant season quadrant sectors (inactive slightly dimmed, active glowing bright!)
    const palettes = [
      [C.SP0, C.SP1, C.SP2, C.SP3], // 0: TL Spring
      [C.SU0, C.SU1, C.SU2, C.SU3], // 1: TR Summer
      [C.AU0, C.AU1, C.AU2, C.AU3], // 2: BR Autumn
      [C.WI0, C.WI1, C.WI2, C.WI3]  // 3: BL Winter
    ];
    for (let y = cy - 21; y <= cy + 21; y++) {
      for (let x = cx - 21; x <= cx + 21; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d >= innerR) continue;
        // Crisp bronze cross divider bars separating seasons
        if (Math.abs(dx) <= 1 || Math.abs(dy) <= 1) {
          main[y * N + x] = (dx === 0 || dy === 0) ? C.BZ3 : C.K;
          continue;
        }
        const q = dx < 0 ? (dy < 0 ? 0 : 3) : (dy < 0 ? 1 : 2);
        const pal = palettes[q];
        const isLit = q === activeQ;
        const edgeGlow = isLit && d > innerR - 2.3;
        let col;
        if (edgeGlow) col = C.W;
        else if (isLit) {
          col = (d < innerR * 0.72 || bayer(x, y) > 0.35) ? pal[3] : pal[2];
        } else {
          col = (d < innerR * 0.78 && bayer(x, y) > 0.25) ? pal[1] : pal[0];
        }
        main[y * N + x] = col;
      }
    }

    // Crisp miniature seasonal emblems centered cleanly in each quadrant:
    // TL Spring: 5-petal sakura blossom
    const spX = 24, spY = 24;
    const spLit = activeQ === 0;
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5 - Math.PI * 0.5;
      const px0 = Math.round(spX + Math.cos(a) * 3.1);
      const py0 = Math.round(spY + Math.sin(a) * 3.1);
      main[py0 * N + px0] = spLit ? C.W : C.SP3;
      main[py0 * N + px0 + 1] = spLit ? C.W : C.SP2;
    }
    main[spY * N + spX] = C.BZ4;

    // TR Summer: glowing golden sun disc with 8 short rays
    const suX = 44, suY = 24;
    const suLit = activeQ === 1;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) main[(suY + dy) * N + (suX + dx)] = suLit ? C.W : C.SU3;
    }
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      main[Math.round(suY + Math.sin(a) * 4.4) * N + Math.round(suX + Math.cos(a) * 4.4)] = suLit ? C.BZ5 : C.SU2;
    }

    // BR Autumn: crisp crimson/gold maple leaf
    const auX = 44, auY = 44;
    const auLit = activeQ === 2;
    const leafCol = auLit ? C.W : C.AU3;
    for (const [ox, oy] of [[0,-4],[0,-3],[-1,-2],[0,-2],[1,-2],[-4,-1],[-3,-1],[-2,-1],[-1,-1],[0,-1],[1,-1],[2,-1],[3,-1],[4,-1],[-3,0],[-2,0],[-1,0],[0,0],[1,0],[2,0],[3,0],[-2,1],[-1,1],[0,1],[1,1],[2,1],[0,2],[0,3],[0,4]]) {
      main[(auY + oy) * N + (auX + ox)] = (oy > 1) ? C.BZ1 : leafCol;
    }

    // BL Winter: crisp symmetrical 6-branch snow crystal
    const wiX = 24, wiY = 44;
    const wiLit = activeQ === 3;
    const snCol = wiLit ? C.W : C.WI3;
    for (let r = -4; r <= 4; r++) {
      main[wiY * N + (wiX + r)] = snCol;
      main[(wiY + r) * N + wiX] = snCol;
      if (Math.abs(r) <= 3) {
        main[(wiY + r) * N + (wiX + r)] = snCol;
        main[(wiY - r) * N + (wiX + r)] = snCol;
      }
    }

    // Golden rotating pointer needle + central sculpted hub boss
    part(() => {
      const tipX = cx + Math.cos(pAng) * 16.5;
      const tipY = cy + Math.sin(pAng) * 16.5;
      const sideX = -Math.sin(pAng) * 3.0;
      const sideY = Math.cos(pAng) * 3.0;
      line(cx + sideX, cy + sideY, tipX, tipY, C.BZ4, 2);
      line(cx - sideX, cy - sideY, tipX, tipY, C.BZ2, 2);
      line(cx, cy, tipX, tipY, C.BZ5, 1);
      px(Math.round(tipX), Math.round(tipY), C.W);
      // Center ornate gold boss cap
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 4.7) {
            px(cx + dx, cy + dy, d < 1.8 ? C.W : (dx + dy < 0 ? C.BZ4 : C.BZ2));
          }
        }
      }
    }, C.K, 1);

    // Subtle sparkle popping on active season emblem
    const sparkLoc = [[20, 19], [48, 19], [48, 49], [20, 49]][activeQ];
    const localT = (t + 2) % 12;
    if (localT < 7) {
      star(sparkLoc[0], sparkLoc[1], localT < 3 ? 2 : 1, C.BZ4, C.W);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return weather_season_wheel_ui_16bit;
}
]);
