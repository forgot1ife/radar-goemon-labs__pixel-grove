window.pixelBatch("6961-16bit",[
function(){
const brush_pen_water_cup_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const GLASS = [rgb("#45799e"), rgb("#73b0d4"), rgb("#a8d9f0"), rgb("#d8f3fc"), rgb("#ffffff")];
  const SKY = [rgb("#3b92bd"), rgb("#63bce0"), rgb("#9adbf2"), rgb("#d2f4ff"), rgb("#ffffff")];
  const DEEP = [rgb("#1b4682"), rgb("#2966b0"), rgb("#458cd6"), rgb("#80c4f5"), rgb("#e3f7ff")];
  const RIM = [rgb("#8a9cb0"), rgb("#c6d6e6"), rgb("#edf5fc"), rgb("#ffffff")];
  const WOOD = [rgb("#472617"), rgb("#6e3e23"), rgb("#9c5c32"), rgb("#c9834b"), rgb("#ebad73")];
  const METAL = [rgb("#4d5669"), rgb("#8291ab"), rgb("#c2d0e3"), rgb("#ffffff")];
  const BRISTLE = [rgb("#162340"), rgb("#274175"), rgb("#3d66ab"), rgb("#729cd9")];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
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
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R - 1); y <= Math.ceil(Math.max(y0, y1) + R + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R - 1); x <= Math.ceil(Math.max(x0, x1) + R + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) {
          const l = (-0.5 * ex - 0.72 * ey) / (w || 1);
          const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.85) / 1.7 * ramp.length)));
          px(x, y, ramp[idx]);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function part(draw, edge = K) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
  }

  function drawScene(f) {
    const ph = (f / 36) * Math.PI * 2;
    const swayX = Math.sin(ph) * 2.6;
    const swayY = Math.cos(ph * 2) * 0.9;

    // Brush tip anchor inside right cobalt chamber
    const tipX = 43.5 + swayX;
    const tipY = 44.5 + swayY;
    const ferX = 46.5 + swayX * 0.55;
    const ferY = 30.5;
    const endX = 54.0 + swayX * 0.25;
    const endY = 9.0 + Math.sin(ph) * 0.8;

    // Cup back interior cavity walls (top lip & two chambers)
    part(() => {
      // Back outer face & base tray shadow
      poly([[11, 29], [56, 29], [56, 56], [53, 59], [14, 59], [11, 56]], (x, y) => {
        if (y >= 55) return GLASS[0];
        return x < 34 ? SKY[1] : DEEP[1];
      });
      // Left sky-blue chamber water top surface
      poly([[13, 33], [32, 33], [32, 41], [13, 41]], (x, y) => {
        const dist = Math.hypot(x - 22.5, (y - 37) * 2.1);
        const r = Math.sin(dist * 1.15 - ph) * 0.5 + 0.5;
        return r > 0.72 ? SKY[3] : (y < 36 ? SKY[2] : SKY[1]);
      });
      // Right cobalt-blue chamber water top surface with spreading ripples around brush!
      poly([[35, 33], [54, 33], [54, 41], [35, 41]], (x, y) => {
        const d1 = Math.hypot(x - (44.5 + swayX * 0.7), (y - 37) * 2.0);
        const wave = Math.sin(d1 * 1.25 - ph * 2.0);
        if (wave > 0.65 && d1 < 9.5) return DEEP[4];
        if (wave > 0.30 && d1 < 10) return DEEP[3];
        return y < 35 ? DEEP[2] : DEEP[1];
      });
      // Back upper rim border (crisp cool slate-blue rim so it pops clearly against pale background!)
      poly([[9, 28], [58, 28], [56, 33], [11, 33]], (x, y) => y === 28 ? RIM[2] : y === 29 ? RIM[1] : RIM[0]);
      // Side walls of rim
      poly([[9, 28], [13, 33], [13, 41], [11, 41]], GLASS[0]);
      poly([[58, 28], [54, 33], [54, 41], [56, 41]], RIM[0]);
      // Center divider wall
      poly([[32, 28], [35, 28], [35, 58], [32, 58]], (x, y) => y < 31 ? RIM[2] : (x === 32 ? RIM[1] : GLASS[0]));
    }, K);

    // Paint brush dipping down into right chamber (upper half drawn over water!)
    // First draw submerged bristle tip softly tinted blue inside the glass
    part(() => {
      cap(ferX, ferY, tipX, tipY, 2.3, 0.8, BRISTLE);
      cap(endX, endY, ferX, ferY, 1.3, 2.1, WOOD);
      cap(ferX + 1.5, ferY - 6, ferX, ferY, 1.9, 2.1, METAL);
      seg(endX - 1, endY + 2, ferX - 1, ferY - 7, WOOD[4]);
      // Red/indigo paint tip band on brush end
      cap(endX, endY, endX - 0.8, endY + 3.2, 1.3, 1.4, BRISTLE);
    }, K);

    // Translucent front acrylic cup walls overlaid (pixel-alpha friendly solid highlights!)
    // Draw left sky-blue chamber water front wall + right cobalt chamber water front wall
    part(() => {
      // Left front water glass
      poly([[11, 40], [32, 40], [32, 58], [14, 58], [11, 55]], (x, y) => {
        if (y === 40 || y === 41) return SKY[3];
        if (x === 14 || x === 15) return GLASS[4];
        if (x === 16 || x === 17) return GLASS[3];
        if (y >= 54) return GLASS[0];
        if (y > 49) return SKY[0];
        return SKY[1];
      });
      // Right front water glass (showing subtle blurred bristle silhouette inside!)
      poly([[35, 40], [56, 40], [56, 55], [53, 58], [35, 58]], (x, y) => {
        if (y === 40 || y === 41) return DEEP[3];
        const insideTip = Math.abs(x - (43.5 + swayX * 0.85)) < 2.2 && y > 40 && y < 48;
        if (insideTip) return BRISTLE[0];
        if (x === 38 || x === 39) return GLASS[3];
        if (x === 52 || x === 53) return DEEP[0];
        if (y >= 54) return DEEP[0];
        // Swirling translucent paint cloud wisp trailing brush
        const swirl = Math.sin((x - 42) * 0.5 + ph * 2) * 2.5 + 47;
        if (Math.abs(y - swirl) < 2.2 && x > 38 && x < 51) return DEEP[2];
        return y > 48 ? DEEP[0] : DEEP[1];
      });
      // Crisp bright front-edge divider strip
      poly([[32, 39], [35, 39], [35, 58], [32, 58]], (x) => x === 32 ? RIM[3] : x === 33 ? RIM[2] : RIM[0]);
      // Thick bottom glass rim base
      poly([[11, 55], [56, 55], [53, 59], [14, 59]], (x, y) => y === 55 ? RIM[2] : y === 58 ? GLASS[0] : GLASS[1]);
      // Subtle water surface meniscus line
      seg(12, 39, 32, 39, SKY[4]);
      seg(35, 39, 55, 39, DEEP[4]);
      // Side rim lip front bar
      seg(10, 41, 32, 41, GLASS[1]);
      seg(35, 41, 57, 41, DEEP[2]);
    }, K);

    // Expanding front-surface ripple rings drawn crisp over the water top!
    cur = main;
    for (let ring = 0; ring < 2; ring++) {
      const rp = ((f + ring * 18) % 36) / 36;
      const rx = 2.0 + rp * 7.2;
      const ry = 0.8 + rp * 2.6;
      const cx = 44.5 + swayX * 0.65;
      const cy = 37.5;
      for (let a = 0; a < 20; a++) {
        const ang = (a / 20) * Math.PI * 2;
        const pxX = Math.round(cx + Math.cos(ang) * rx);
        const pxY = Math.round(cy + Math.sin(ang) * ry);
        if (pxX >= 36 && pxX <= 53 && pxY >= 34 && pxY <= 39) {
          main[pxY * N + pxX] = rp < 0.55 ? DEEP[4] : DEEP[3];
        }
      }
    }

    // Tiny water sparkle droplet leaping near brush rim
    const dropT = (f % 18) / 18;
    if (dropT < 0.5) {
      const dx = Math.round(48 + dropT * 6);
      const dy = Math.round(33 - Math.sin(dropT * Math.PI * 2) * 3.5);
      px(dx, dy, DEEP[4]);
    }
    // Diagonal crisp glass reflections
    for (let i = 0; i < 6; i++) {
      px(17 + i, 44 + i * 1.6, i < 2 ? GLASS[4] : GLASS[3]);
      px(48, 43 + i, GLASS[3]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brush_pen_water_cup_16bit;
},
function(){
const brass_oil_wick_trimmer_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const BRASS = [rgb("#4a290f"), rgb("#784814"), rgb("#b0741f"), rgb("#e0aa3a"), rgb("#ffdc6e"), rgb("#fff8c4")];
  const STEEL = [rgb("#424754"), rgb("#6f778a"), rgb("#a7b1c4"), rgb("#e4ebf5")];
  const WICK = [rgb("#1f1621"), rgb("#3d2d3b"), rgb("#634958")];
  const GOLD = rgb("#ffe97d");
  const WHT = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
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
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R - 1); y <= Math.ceil(Math.max(y0, y1) + R + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R - 1); x <= Math.ceil(Math.max(x0, x1) + R + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) {
          const l = (-0.5 * ex - 0.72 * ey) / (w || 1);
          const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.9) / 1.8 * ramp.length)));
          px(x, y, ramp[idx]);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, ramp) {
    const n = 44;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      cap(x, y, x, y, thick, thick, ramp);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function part(draw, edge = K) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function spark(x, y, r) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, WHT);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? GOLD : WHT;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }
  function rot(pxX, pxY, cx, cy, ang) {
    const dx = pxX - cx, dy = pxY - cy;
    return [cx + dx * Math.cos(ang) - dy * Math.sin(ang), cy + dx * Math.sin(ang) + dy * Math.cos(ang)];
  }

  function drawScene(f) {
    // 0..10 open hold -> 10..17 crisp snip shut -> 17..26 closed hold catching wick -> 26..36 open back smoothly
    let close = 0;
    if (f < 9) close = 0;
    else if (f < 16) close = Math.pow((f - 9) / 7, 1.3);
    else if (f < 26) close = 1;
    else close = 1 - (f - 26) / 10;

    // Pivot sits nicely centered at (37, 36)
    const pvX = 37, pvY = 36;
    const jawAng = (1 - close) * 0.30; // radians opening

    // Lower handle + curved crescent catch-tray blade (relatively stable)
    const lowAng = 0.06 * (1 - close);
    const lLoop = rot(14, 51, pvX, pvY, lowAng);
    const lShank = rot(34, 38, pvX, pvY, lowAng);
    const trayA = rot(39, 36, pvX, pvY, lowAng);
    const trayB = rot(56, 26, pvX, pvY, lowAng);
    const trayC = rot(59, 34, pvX, pvY, lowAng);
    const trayD = rot(44, 43, pvX, pvY, lowAng);
    const trayMid = rot(49.5, 34.5, pvX, pvY, lowAng);

    // Upper handle + flat cutting blade (pivots down to meet the tray!)
    const upAng = -jawAng;
    const uLoop = rot(16, 27, pvX, pvY, upAng);
    const uShank = rot(34, 34, pvX, pvY, upAng);
    const b1 = rot(37, 33, pvX, pvY, upAng);
    const b2 = rot(55, 22, pvX, pvY, upAng);
    const b3 = rot(58, 25, pvX, pvY, upAng);
    const b4 = rot(39, 36, pvX, pvY, upAng);

    // Little antique brass finger rings & lower shank + catch-tray
    part(() => {
      // Lower finger ring
      ring(lLoop[0], lLoop[1], 6.4, 5.2, 2.0, BRASS);
      // Lower handle bar with graceful antique brass bulge
      cap(lLoop[0] + 5, lLoop[1] - 2, lShank[0], lShank[1], 2.0, 2.2, BRASS);
      // Brass catch-tray curved box wall on right blade
      poly([trayA, trayB, trayC, trayD], (x, y) => {
        if (y < trayMid[1]) return BRASS[2];
        return x > 51 ? BRASS[1] : BRASS[3];
      });
      // Outer bright brass rim of tray & dark hollow recess interior
      oval(trayMid[0], trayMid[1] + 0.5, 6.2, 4.0, (u, v) => {
        if (u * u + v * v < 0.68) return BRASS[0];
        return (v < 0 ? BRASS[4] : BRASS[3]);
      });
      // Sharp steel inner blade lip along top of tray
      cap(trayA[0], trayA[1] - 1, trayB[0], trayB[1] - 1, 1.3, 1.0, STEEL);
      px(trayB[0] - 1, trayB[1] + 3, BRASS[5]);
      px(lLoop[0] - 4, lLoop[1] - 3, BRASS[5]);
    }, K);

    // Tiny charred wick nub: sits neatly on blade tip before snip, hops cleanly into catch tray!
    let wx = 53, wy = 24;
    if (f < 14) {
      wx = 52.5; wy = 24.5;
    } else if (f < 21) {
      const t = (f - 14) / 7;
      wx = 52.5 - t * 3.5;
      wy = 24.5 + t * 9.5 - Math.sin(t * Math.PI) * 4.2;
    } else if (f < 29) {
      wx = 49.0; wy = 34.0;
    } else {
      wx = 52.5; wy = 24.5;
    }

    // Upper blade + handle pivoting cleanly to snip
    part(() => {
      ring(uLoop[0], uLoop[1], 6.4, 5.2, 2.0, BRASS);
      cap(uLoop[0] + 5, uLoop[1] + 1, uShank[0], uShank[1], 2.0, 2.2, BRASS);
      // Cutting blade sweeping over tray
      poly([b1, b2, b3, b4], (x, y) => {
        if (y < b1[1] - 3 && x < b2[0] - 2) return BRASS[4];
        return (x + y) % 2 === 0 ? BRASS[3] : BRASS[2];
      });
      // Beveled gleaming cutting edge facing downward
      cap(b4[0], b4[1], b3[0], b3[1], 1.1, 0.9, STEEL);
      // Upper loop specular glint
      px(uLoop[0] - 4, uLoop[1] - 3, BRASS[5]);
    }, K);

    // Brass central decorative pivot screw
    part(() => {
      oval(pvX, pvY, 3.2, 3.2, (u, v) => {
        const l = -0.5 * u - 0.6 * v + 0.6;
        return BRASS[Math.max(0, Math.min(5, Math.floor((l + 0.1) * 5)))];
      });
      px(pvX - 1, pvY - 1, WHT);
      px(pvX, pvY + 1, BRASS[0]);
      px(pvX + 1, pvY, BRASS[0]);
    }, K);

    // Draw the cut black wick piece cleanly over tray recess (or right above blade before snip)
    part(() => {
      oval(wx, wy, 2.4, 1.5, (u, v) => v < 0 ? WICK[2] : WICK[0]);
      px(wx - 1, wy, WICK[1]);
    }, K);

    // Snip spark right when blades close!
    cur = main;
    if (f >= 15 && f <= 20) {
      const r = [1, 3, 3, 2, 1, 0][f - 15];
      spark(53, 25, r);
    }
    // Gentle tray shimmer glint
    const tg = (f - 24 + 36) % 36;
    if (tg < 6) spark(48, 38, [0, 1, 2, 1, 1, 0][tg]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_oil_wick_trimmer_16bit;
},
function(){
const archimedes_screw_lab_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const WOOD = [rgb("#3d2219"), rgb("#5e3623"), rgb("#875232"), rgb("#b57649"), rgb("#d99d6a")];
  const GLASS = [rgb("#45799e"), rgb("#73b0d4"), rgb("#a8dbf5"), rgb("#dcf5ff"), rgb("#ffffff")];
  const SCREW = [rgb("#1a3875"), rgb("#285ab0"), rgb("#4582de"), rgb("#7fb5f7")];
  const WATER = [rgb("#1b6c9e"), rgb("#2ea1db"), rgb("#6cd2f7"), rgb("#c2f3ff"), rgb("#ffffff")];
  const BRASS = [rgb("#593312"), rgb("#8f591a"), rgb("#c48828"), rgb("#ebba4a"), rgb("#fff09e")];
  const RED = [rgb("#6e1824"), rgb("#a82936"), rgb("#db444b"), rgb("#ff857d")];
  const STEEL = [rgb("#3d4557"), rgb("#6c7891"), rgb("#a9b6cf"), rgb("#eef4fc")];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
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
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R - 1); y <= Math.ceil(Math.max(y0, y1) + R + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R - 1); x <= Math.ceil(Math.max(x0, x1) + R + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) {
          const l = (-0.45 * ex - 0.72 * ey) / (w || 1);
          const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.9) / 1.8 * ramp.length)));
          px(x, y, ramp[idx]);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function part(draw, edge = K) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
  }

  function drawScene(f) {
    const ph = (f / 24) * Math.PI * 2;
    const xA = 16, yA = 44; // lower left mouth center
    const xB = 47, yB = 19; // upper right mouth center
    const dx = xB - xA, dy = yB - yA;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len; // along tube up-right
    const nx = -uy, ny = ux;            // perpendicular upward-left
    const halfR = 8.4;

    // Wooden laboratory base plank & angled rear support struts
    part(() => {
      // Base oak board
      poly([[7, 54], [60, 54], [60, 59], [7, 59]], (x, y) => y === 54 ? WOOD[4] : y === 58 ? WOOD[0] : (x % 7 === 0 ? WOOD[1] : WOOD[2]));
      // Tall right wooden A-frame cradle holding upper tube
      cap(43, 54, 46, 22, 2.2, 1.9, WOOD);
      cap(52, 54, 46, 23, 2.0, 1.8, WOOD);
      // Shorter left support post
      cap(22, 54, 22, 41, 2.0, 1.8, WOOD);
    }, K);

    // Lower intake water basin on left base
    part(() => {
      poly([[8, 43], [27, 43], [26, 54], [9, 54]], (x, y) => {
        if (y === 44 || y === 45) return WATER[3];
        if (y > 50) return GLASS[0];
        const wave = Math.sin(x * 0.6 + ph) * 0.7;
        return y < 46 + wave ? WATER[2] : WATER[1];
      });
      oval(17.5, 43.8, 8.8, 2.2, (u) => Math.sin(u * 6 - ph) > 0.35 ? WATER[3] : WATER[2]);
    }, K);

    // Upper collection beaker sitting below discharge lip on right base
    part(() => {
      poly([[46, 37], [58, 37], [57, 54], [47, 54]], (x, y) => {
        if (y < 43) return (x === 49 ? GLASS[4] : GLASS[2]);
        if (y === 43 || y === 44) return WATER[3];
        return x === 49 ? WATER[3] : WATER[1];
      });
      oval(52, 37, 6.0, 1.5, GLASS[3]);
    }, K);

    // Main angled transparent cylinder housing the animated blue Archimedes screw + climbing water slugs!
    part(() => {
      const p1 = [xA + nx * halfR, yA + ny * halfR];
      const p2 = [xB + nx * halfR, yB + ny * halfR];
      const p3 = [xB - nx * halfR, yB - ny * halfR];
      const p4 = [xA - nx * halfR, yA - ny * halfR];
      // Clear tube back tint
      poly([p1, p2, p3, p4], (x, y) => {
        const s = (x - xA) * ux + (y - yA) * uy;
        const r = (x - xA) * nx + (y - yA) * ny;
        if (r > halfR - 2.3) return GLASS[3];
        if (r < -halfR + 1.8) return GLASS[0];
        return (s % 12 < 1) ? GLASS[2] : GLASS[1];
      });

      // Back half of helical blue screw blades
      for (let i = 0; i <= 54; i++) {
        const t = i / 54;
        const s = t * len;
        const ang = t * Math.PI * 7.2 - ph;
        if (Math.sin(ang) < 0) {
          const r = Math.cos(ang) * (halfR - 1.5);
          const cx = xA + ux * s + nx * r;
          const cy = yA + uy * s + ny * r;
          oval(cx, cy, 2.2, 2.2, SCREW[0]);
        }
      }

      // Climbing bright aqua water pockets sitting snugly in the lower troughs of each turn!
      for (let k = -1; k < 5; k++) {
        const t = (k + (f / 24)) / 3.6;
        if (t < -0.05 || t > 1.02) continue;
        const s = Math.max(2, Math.min(len - 2, t * len));
        const wx = xA + ux * s - nx * (halfR * 0.44);
        const wy = yA + uy * s - ny * (halfR * 0.44);
        oval(wx, wy, 4.1, 3.0, (u, v) => {
          if (v < -0.25 && u < 0.25) return WATER[3];
          return v > 0.35 ? WATER[0] : WATER[2];
        });
        px(wx - 1.5, wy - 1.2, WATER[4]);
      }

      // Central steel axle shaft running cleanly through cylinder
      cap(xA - ux * 2, yA - uy * 2, xB + ux * 5, yB + uy * 5, 1.5, 1.5, STEEL);

      // Front half of helical blue screw vanes (continuous bold spiral ribbon advancing smoothly!)
      let prevX = null, prevY = null;
      for (let i = 0; i <= 96; i++) {
        const t = i / 96;
        const s = t * len;
        const ang = t * Math.PI * 7.2 - ph;
        const sn = Math.sin(ang);
        if (sn >= -0.05) {
          const r = Math.cos(ang) * (halfR - 1.1);
          const cx = xA + ux * s + nx * r;
          const cy = yA + uy * s + ny * r;
          if (prevX !== null && Math.hypot(cx - prevX, cy - prevY) < 6) {
            cap(prevX, prevY, cx, cy, 1.75, 1.75, SCREW);
          } else {
            oval(cx, cy, 1.75, 1.75, sn > 0.6 ? SCREW[3] : sn > 0.2 ? SCREW[2] : SCREW[1]);
          }
          prevX = cx; prevY = cy;
        } else {
          prevX = prevY = null;
        }
      }

      // Crisp diagonal glass specular streak along upper wall of cylinder
      cap(xA + nx * (halfR - 2.3) + ux * 3, yA + ny * (halfR - 2.3) + uy * 3,
          xB + nx * (halfR - 2.3) - ux * 3, yB + ny * (halfR - 2.3) - uy * 3,
          0.9, 0.9, [GLASS[4], GLASS[4]]);

      // Brass collar end rings gripping both ends of the transparent tube
      cap(xA + nx * (halfR + 0.5), yA + ny * (halfR + 0.5), xA - nx * (halfR + 0.5), yA - ny * (halfR + 0.5), 1.9, 1.9, BRASS);
      cap(xB + nx * (halfR + 0.5), yB + ny * (halfR + 0.5), xB - nx * (halfR + 0.5), yB - ny * (halfR + 0.5), 1.9, 1.9, BRASS);
    }, K);

    // Pouring water stream cascading down from upper brass spout into the beaker
    cur = main;
    for (let j = 0; j < 18; j++) {
      const sy = 25 + j;
      const sx = 50 + Math.round(Math.sin(j * 0.45 + ph * 2) * 0.7) + (j > 8 ? 1 : 0);
      px(sx, sy, (j + f) % 3 === 0 ? WATER[4] : WATER[2]);
      px(sx + 1, sy, WATER[1]);
    }
    // Splash droplets in beaker top
    const sp = (f % 12) / 12;
    px(51 + Math.round(sp * 3), 41 - Math.round(Math.sin(sp * Math.PI) * 3), WATER[4]);
    px(53 - Math.round(sp * 2), 41 - Math.round(Math.sin(sp * Math.PI) * 2), WATER[3]);

    // Spinning brass crank arm + red turned wooden grip handle at top-right axle
    part(() => {
      const ax = xB + ux * 5.2, ay = yB + uy * 5.2;
      const armLen = 8.2;
      const hx = ax + Math.cos(ph) * armLen * 0.65;
      const hy = ay + Math.sin(ph) * armLen;
      cap(ax, ay, hx, hy, 1.4, 1.3, BRASS);
      oval(ax, ay, 2.2, 2.2, BRASS[3]);
      // Turned red wood handle knob
      cap(hx, hy, hx + 4.5, hy - 1.5, 1.8, 2.1, RED);
      px(hx + 2, hy - 2, RED[3]);
    }, K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    main.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return archimedes_screw_lab_16bit;
},
function(){
const kite_maker_artisan_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const SKIN = [rgb("#d48f74"), rgb("#f0b599"), rgb("#ffd4ba"), rgb("#ffe9d8")];
  const CHEEK = rgb("#f58d94");
  const HAIR = [rgb("#1f1a29"), rgb("#362e45"), rgb("#564a69")];
  const INDIGO = [rgb("#141e38"), rgb("#21345c"), rgb("#335085"), rgb("#4f74b0"), rgb("#7ba3d9")];
  const SASH = [rgb("#6e5e50"), rgb("#a69580"), rgb("#d9cab4"), rgb("#fff5e6")];
  const KITE_PAPER = [rgb("#bfb8aa"), rgb("#e8e1d5"), rgb("#faf5eb"), rgb("#ffffff")];
  const KITE_RED = [rgb("#7d1822"), rgb("#ba272c"), rgb("#e8463e"), rgb("#ff8573")];
  const KITE_GOLD = [rgb("#a87012"), rgb("#e8b02c"), rgb("#ffe66d")];
  const BAMBOO = [rgb("#593a1a"), rgb("#8f622c"), rgb("#c9984c"), rgb("#f0cb7d")];
  const GETA = [rgb("#4f3322"), rgb("#825536"), rgb("#b88254")];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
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
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R - 1); y <= Math.ceil(Math.max(y0, y1) + R + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R - 1); x <= Math.ceil(Math.max(x0, x1) + R + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) {
          const l = (-0.5 * ex - 0.72 * ey) / (w || 1);
          const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.85) / 1.7 * ramp.length)));
          px(x, y, ramp[idx]);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function part(draw, edge = K) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy;
    return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
  }

  function drawScene(f) {
    const ph = (f / 36) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 0.9);
    const kiteSway = Math.sin(ph) * 0.10;
    const kiteBob = Math.round(Math.sin(ph - 0.4) * 1.6);
    const blink = (f >= 24 && f <= 26);

    // Subtle ground contact shadow
    cur = main;
    oval(26, 59, 13, 3, rgb("#9ba8bd"));

    // Geta sandals & white tabi socks (artisan stands on left-center!)
    part(() => {
      rect(18, 55, 7, 4, (x, y) => y >= 57 ? GETA[0] : GETA[1]);
      rect(19, 53, 5, 3, KITE_PAPER[2]);
      rect(27, 55, 7, 4, (x, y) => y >= 57 ? GETA[0] : GETA[1]);
      rect(28, 53, 5, 3, KITE_PAPER[2]);
    }, K);

    // Baggy indigo samue trousers
    part(() => {
      poly([[16, 42 + bob], [35, 42 + bob], [36, 54], [27, 54], [26, 48 + bob], [24, 54], [16, 54]], (x, y) => {
        if (x === 21 || x === 31) return INDIGO[3];
        if (x > 32) return INDIGO[0];
        return y < 46 + bob ? INDIGO[2] : INDIGO[1];
      });
    }, K);

    // Samue jacket torso + wrapped collar + pale sash belt
    part(() => {
      poly([[15, 29 + bob], [35, 29 + bob], [37, 43 + bob], [14, 43 + bob]], (x, y) => {
        if (x > 32) return INDIGO[0];
        if (y < 33 + bob && x < 24) return INDIGO[3];
        return INDIGO[2];
      });
      // Overlapping white under-juban & V collar
      seg(21, 29 + bob, 26, 36 + bob, KITE_PAPER[2]);
      seg(29, 29 + bob, 24, 36 + bob, INDIGO[0]);
      seg(22, 29 + bob, 25, 35 + bob, KITE_PAPER[3]);
      // Pale cotton obi sash
      rect(15, 39 + bob, 21, 4, (x, y) => y === 39 + bob ? SASH[3] : y === 42 + bob ? SASH[0] : SASH[2]);
      rect(23, 40 + bob, 4, 4, SASH[1]);
      seg(25, 42 + bob, 27, 46 + bob, SASH[2]);
      seg(23, 42 + bob, 21, 45 + bob, SASH[1]);
    }, K);

    // Left arm (holding thin curved bamboo kite rib stick)
    part(() => {
      cap(16, 32 + bob, 11, 39 + bob, 3.6, 2.8, INDIGO);
      oval(10.5, 40 + bob, 2.4, 2.2, SKIN[2]);
      // Thin curved bamboo rib splint held across front
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const bx = 7 + t * 14;
        const by = 45 + bob - Math.sin(t * Math.PI) * 7.5;
        px(bx, by, t < 0.35 ? BAMBOO[3] : BAMBOO[2]);
        px(bx, by + 1, BAMBOO[0]);
      }
    }, K);

    // Artisan cute round head, warm smile, rosy cheeks & tied white hachimaki headband!
    part(() => {
      const hy = 20 + bob;
      // Hair back & rounded ears
      oval(15, hy + 1, 2.4, 2.8, SKIN[1]);
      oval(35, hy + 1, 2.4, 2.8, SKIN[1]);
      // Chibi rounded face
      oval(25, hy + 1, 9.5, 8.6, (u, v) => {
        if (v > 0.55) return SKIN[0];
        if (u < -0.3 && v < 0) return SKIN[3];
        return SKIN[2];
      });
      // Short dark top hair & side bangs
      oval(25, hy - 5.2, 10.2, 5.2, (u, v) => v < -0.35 ? HAIR[2] : u > 0.4 ? HAIR[0] : HAIR[1]);
      poly([[15, hy - 5], [20, hy - 2], [22, hy - 6], [28, hy - 5], [31, hy - 2], [35, hy - 5], [33, hy - 9], [17, hy - 9]], (x, y) => y < hy - 7 ? HAIR[2] : HAIR[1]);
      // Crisp white hachimaki artisan headband with cute knot bow at right!
      rect(15.5, hy - 5.2, 19, 3, (x, y) => y === hy - 5 ? KITE_PAPER[3] : y === hy - 3 ? KITE_PAPER[0] : KITE_PAPER[2]);
      oval(35.5, hy - 5.5, 2.4, 1.8, KITE_PAPER[3]);
      seg(36, hy - 4, 39, hy - 2, KITE_PAPER[2]);
      seg(36, hy - 5, 40, hy - 6, KITE_PAPER[1]);
      // Cheerful rosy cheeks
      oval(19.5, hy + 3.2, 2.0, 1.3, CHEEK);
      oval(30.5, hy + 3.2, 2.0, 1.3, CHEEK);
      // Expressive smiling eyes (blinks sweetly!)
      if (blink) {
        seg(19.5, hy + 1, 22.5, hy + 1, K);
        seg(27.5, hy + 1, 30.5, hy + 1, K);
      } else {
        rect(20, hy - 0.5, 2.2, 3.0, K); px(20, hy, KITE_PAPER[3]);
        rect(28, hy - 0.5, 2.2, 3.0, K); px(28, hy, KITE_PAPER[3]);
      }
      // Big proud toothy smile
      poly([[22.5, hy + 3.5], [27.5, hy + 3.5], [26.8, hy + 6.0], [23.2, hy + 6.0]], KITE_RED[0]);
      seg(23, hy + 4, 27, hy + 4, KITE_PAPER[3]);
      px(25, hy + 5.3, KITE_RED[3]);
    }, K);

    // Traditional Edo-dako rectangular Japanese kite held aloft on right side!
    const kcx = 47.5, kcy = 22.5 + kiteBob;
    const kr = (x, y) => rot(x, y, 42, 33 + bob, kiteSway);

    // Twin flowing red-and-cream paper tail streamers fluttering smoothly from bottom corners of kite!
    for (let side = 0; side < 2; side++) {
      const rootLocalX = side === 0 ? 41 : 54;
      const root = kr(rootLocalX, 34 + kiteBob);
      part(() => {
        for (let k = 0; k < 20; k++) {
          const t = k / 19;
          const sx = root[0] + Math.sin(t * 4.5 - ph + side * 1.4) * (1.8 + t * 2.5) + (side === 1 ? 1 : -1) * t * 2.5;
          const sy = root[1] + k;
          const stripe = (Math.floor((k + Math.floor(f / 4)) / 4) % 2 === 0);
          const col = stripe ? KITE_RED[2] : KITE_PAPER[2];
          px(sx, sy, col);
          px(sx + 1, sy, stripe ? KITE_RED[1] : KITE_PAPER[1]);
        }
      }, K);
    }

    // Raised right arm holding kite corner
    part(() => {
      cap(34, 32 + bob, 40, 29 + bob, 3.4, 2.7, INDIGO);
      oval(40.5, 29 + bob, 2.4, 2.2, SKIN[2]);
    }, K);

    // Rectangular Japanese kite frame with bold vermilion sun & bamboo cross-spars
    part(() => {
      const p1 = kr(kcx - 10, kcy - 12);
      const p2 = kr(kcx + 10, kcy - 12);
      const p3 = kr(kcx + 10, kcy + 12);
      const p4 = kr(kcx - 10, kcy + 12);
      poly([p1, p2, p3, p4], (x, y) => {
        // Inverse-rotate into kite local coords for crisp painting!
        const lp = rot(x, y, 42, 33 + bob, -kiteSway);
        const u = lp[0] - kcx, v = lp[1] - kcy;
        // Bold red top & side traditional border bands
        if (Math.abs(u) > 7.8 || Math.abs(v) > 9.8) return (v < -8 ? KITE_RED[3] : KITE_RED[2]);
        // Center vivid crimson rising-sun medallion & gold inner ring
        const d = Math.hypot(u, v + 1);
        if (d < 4.5) return (u < -1 && v < -1 ? KITE_RED[3] : KITE_RED[2]);
        if (d < 6.0 && d >= 4.9) return KITE_GOLD[1];
        // Diagonal red rays peeking behind sun
        if (Math.abs(Math.abs(u) - Math.abs(v + 1)) < 1.3 && d > 5.8 && Math.abs(v) < 8) return KITE_RED[1];
        // Bamboo rib lines faint through washi paper
        if (Math.abs(u) < 0.7 || Math.abs(v) < 0.7) return BAMBOO[2];
        if (Math.abs(u - v * 0.8) < 0.65 || Math.abs(u + v * 0.8) < 0.65) return BAMBOO[1];
        return (u < -2 && v < -2 ? KITE_PAPER[3] : KITE_PAPER[2]);
      });
      // Golden top bamboo bow crossbar tips
      const tL = kr(kcx - 11, kcy - 11), tR = kr(kcx + 11, kcy - 11);
      oval(tL[0], tL[1], 1.2, 1.2, BAMBOO[3]);
      oval(tR[0], tR[1], 1.2, 1.2, BAMBOO[3]);
    }, K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kite_maker_artisan_16bit;
},
function(){
const canola_train_embankment_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const FRAME_HI = rgb("#52495c");
  const SKY = [rgb("#2e85d1"), rgb("#4ba6e8"), rgb("#7ec6f5"), rgb("#b8e4fc"), rgb("#e8f7ff")];
  const CLOUD = [rgb("#c9e4f5"), rgb("#eaf5fc"), rgb("#ffffff")];
  const HILL = [rgb("#3d7552"), rgb("#599968"), rgb("#7ab87b")];
  const GREEN = [rgb("#2b5e2e"), rgb("#408238"), rgb("#5fa845"), rgb("#87cc56")];
  const CANOLA = [rgb("#c7850a"), rgb("#e6ad15"), rgb("#f7cf2d"), rgb("#ffe959"), rgb("#fff89e")];
  const GRAVEL = [rgb("#5c5661"), rgb("#7a727f"), rgb("#9c93a1"), rgb("#bfb6c4")];
  const TIE = [rgb("#3b261d"), rgb("#5c3d2d"), rgb("#7d543c")];
  const RAIL = [rgb("#4f5869"), rgb("#8f9cb5"), rgb("#d9e4f5"), rgb("#ffffff")];
  const POLE = [rgb("#403c4a"), rgb("#e8e4ec"), rgb("#d63638")];

  function insideRoundedRect(x, y, x0, y0, x1, y1, r) {
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  }

  function drawScene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const x0 = 6, y0 = 7, x1 = 61, y1 = 60, rad = 5.5;
    const gleamPos = ((f * 1.4) % 40) + 24;

    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const inside = insideRoundedRect(x, y, x0, y0, x1, y1, rad);
        if (!inside) {
          if (insideRoundedRect(x, y, x0 - 1, y0 - 1, x1 + 1, y1 + 1, rad + 1)) {
            main[y * N + x] = K;
          }
          continue;
        }
        // Subtle crisp bevel inside frame
        const inner = insideRoundedRect(x, y, x0 + 1, y0 + 1, x1 - 1, y1 - 1, rad - 1);
        if (!inner) {
          main[y * N + x] = (x + y < 68) ? FRAME_HI : K;
          continue;
        }

        const horizon = 28;
        let col = SKY[0];

        if (y < horizon) {
          // Spring bright cerulean-to-cream sky gradient
          const t = (y - y0) / (horizon - y0);
          col = SKY[Math.min(4, Math.floor(t * 4.5))];
          // Two drifting fluffy spring cumulus clouds
          const c1x = ((x - 16 - f * 0.25 + 56) % 56) - 28;
          const c2x = ((x - 45 - f * 0.18 + 56) % 56) - 28;
          const cloud1 = Math.hypot(c1x * 0.72, y - 16.5) < 5.2 || Math.hypot((c1x - 5.5) * 0.85, y - 18) < 4.0 || Math.hypot((c1x + 5) * 0.85, y - 18.2) < 3.6;
          const cloud2 = Math.hypot(c2x * 0.7, y - 13.5) < 4.2 || Math.hypot((c2x - 4) * 0.9, y - 15) < 3.1;
          if (cloud1 || cloud2) {
            const cyRef = cloud1 ? 18 : 15;
            col = y >= cyRef + 1 ? CLOUD[0] : (y >= cyRef - 2 ? CLOUD[1] : CLOUD[2]);
          }
          // Soft rolling distant spring hills along horizon
          const hillH = 24 + Math.sin(x * 0.13 + 0.6) * 2.6 + Math.cos(x * 0.24) * 1.4;
          if (y >= hillH) {
            col = y > hillH + 2.5 ? HILL[0] : (y > hillH + 1.0 ? HILL[1] : HILL[2]);
          }
          // Cute tiny red-and-white railway warning post near track horizon edge
          if (x === 41 && y >= 21 && y <= 28) col = (y % 2 === 0 ? POLE[1] : POLE[2]);
          if (x === 42 && y === 21) col = POLE[2];
          if (x === 40 && y === 21) col = POLE[0];
        } else {
          // Ground perspective coordinates: track converges toward vanishing point (34, 26)
          const depth = (y - horizon + 2) / (y1 - horizon + 2); // 0.06..1.0
          const centerX = 34 + (depth - 0.1) * 1.0;
          const ballastHalf = 2.0 + depth * 11.5;
          const dx = x - centerX;
          const adx = Math.abs(dx);

          if (adx <= ballastHalf) {
            // Crushed gravel embankment bed
            const n = ((x * 37 + y * 17) ^ (x * 13)) & 15;
            col = GRAVEL[n < 3 ? 0 : n < 9 ? 1 : n < 13 ? 2 : 3];
            // Perspective wooden sleepers
            const z = 1 / (depth + 0.08);
            const sleeperPhase = (z * 1.8) % 1.0;
            const railHalf = ballastHalf * 0.56;
            if (sleeperPhase < 0.34 && adx <= railHalf + 1.8) {
              col = (sleeperPhase < 0.12) ? TIE[2] : (sleeperPhase < 0.24 ? TIE[1] : TIE[0]);
            }
            // Gleaming twin steel rails converging cleanly to the horizon
            const railWidth = 0.65 + depth * 0.9;
            if (Math.abs(adx - railHalf) <= railWidth) {
              const isGleam = Math.abs(y - gleamPos) < 2.2;
              col = isGleam ? RAIL[3] : (adx < railHalf ? RAIL[2] : RAIL[0]);
            }
            // Soft outer grassy embankment rim blending into yellow canola
            if (adx > ballastHalf - 1.3 && depth > 0.25) {
              col = ((x + y) % 2 === 0) ? GREEN[1] : GREEN[2];
            }
          } else {
            // Rolling golden-yellow canola blossom slopes swaying in spring breeze!
            const wavePhase = Math.sin(x * 0.22 - y * 0.16 - ph) + Math.cos(x * 0.11 + y * 0.12 - ph * 1.0) * 0.6;
            const flowerBand = wavePhase + ((Math.sin(x * 1.9 + y * 2.3 + Math.sin(ph + x * 0.1) * 1.4)) * 0.45);
            const tuft = ((x * 19 + y * 31) % 7);
            // Deeper grassy shadow near embankment shoulder & foreground leaf clusters
            const stemZone = adx < ballastHalf + 2.2 && y > 35 && tuft < 3;
            const leafGap = (depth > 0.42 && flowerBand < -0.78 && tuft < 4) || stemZone;

            if (leafGap) {
              col = (tuft === 0 ? GREEN[0] : (flowerBand < -1.1 ? GREEN[1] : GREEN[2]));
            } else if (flowerBand > 0.85) {
              col = CANOLA[4];
            } else if (flowerBand > 0.35) {
              col = CANOLA[3];
            } else if (flowerBand > -0.15) {
              col = CANOLA[2];
            } else if (flowerBand > -0.6) {
              col = CANOLA[1];
            } else {
              col = CANOLA[0];
            }

            // Crisp bobbing foreground canola blossom clumps for lush depth
            if (y > 46 && adx > ballastHalf + 2.5) {
              const swayX = Math.round(Math.sin(ph + x * 0.2) * 1.2);
              const bx = x + swayX;
              if ((bx % 5 === 0) && (y % 4 === 1)) col = CANOLA[4];
              else if ((bx % 5 === 2) && (y % 4 === 3)) col = GREEN[3];
            }
          }
        }

        main[y * N + x] = col;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return canola_train_embankment_16bit;
},
function(){
const brass_pendulum_wall_sun_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const BRASS = [rgb("#522c10"), rgb("#874f14"), rgb("#c28020"), rgb("#ebba3d"), rgb("#ffe575"), rgb("#fff8c7")];
  const AMBER = [rgb("#733410"), rgb("#a85216"), rgb("#de7c22"), rgb("#ffae42")];
  const DIAL = [rgb("#c9c0ad"), rgb("#ebe3d3"), rgb("#faf5eb"), rgb("#ffffff")];
  const HAND = rgb("#2c1e30");
  const WHT = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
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
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R - 1); y <= Math.ceil(Math.max(y0, y1) + R + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R - 1); x <= Math.ceil(Math.max(x0, x1) + R + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) {
          const l = (-0.5 * ex - 0.72 * ey) / (w || 1);
          const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.85) / 1.7 * ramp.length)));
          px(x, y, ramp[idx]);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = K) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function spark(x, y, r) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, WHT);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? BRASS[4] : WHT;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function drawScene(f) {
    const ph = (f / 36) * Math.PI * 2;
    const cx = 34, cy = 26;

    // Swinging pendulum rod & round brass bob underneath the sun clock
    const swingAng = Math.sin(ph) * 0.34;
    const bobDist = 29.5;
    const bobX = cx + Math.sin(swingAng) * bobDist;
    const bobY = cy + Math.cos(swingAng) * bobDist;

    part(() => {
      cap(cx, cy + 8, bobX, bobY, 1.3, 1.2, BRASS);
      oval(bobX, bobY, 5.4, 5.4, (u, v) => {
        const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // Shifting specular reflection as pendulum sweeps under upper-left light
        const shine = Math.abs(u + 0.28 + Math.sin(ph) * 0.25) < 0.25 && v < 0.1;
        if (shine) return BRASS[5];
        return BRASS[Math.max(0, Math.min(4, Math.floor((l + 0.12) * 4.5)))];
      });
      // Beveled rim ring around pendulum bob
      oval(bobX, bobY, 3.0, 3.0, (u, v) => (u + v < -0.3 ? BRASS[4] : BRASS[2]));
      px(bobX - 2, bobY - 2, WHT);
    }, K);

    // Ornate sunburst rays (12 alternating long pointed & short curved brass rays!)
    const shimmerIdx = Math.floor((f / 36) * 12);
    part(() => {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const longRay = (i % 2 === 0);
        const rOut = longRay ? 19.5 : 16.5;
        const halfSpread = longRay ? 0.23 : 0.21;
        const pTip = [cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut];
        const pL = [cx + Math.cos(a - halfSpread) * 10.5, cy + Math.sin(a - halfSpread) * 10.5];
        const pR = [cx + Math.cos(a + halfSpread) * 10.5, cy + Math.sin(a + halfSpread) * 10.5];
        const lit = (i === shimmerIdx || i === (shimmerIdx + 1) % 12);
        poly([pTip, pL, [cx, cy], pR], (x, y) => {
          const rx = x - cx, ry = y - cy;
          const side = rx * -Math.sin(a) + ry * Math.cos(a);
          const d = Math.hypot(rx, ry);
          if (lit && d > 12) return BRASS[5];
          if (longRay) {
            return side < 0 ? (d > 14 ? BRASS[4] : BRASS[3]) : (d > 15 ? BRASS[2] : BRASS[1]);
          }
          return side < 0 ? AMBER[3] : AMBER[1];
        });
      }
      // Circular brass bezel ring framing the clock dial
      oval(cx, cy, 12.2, 12.2, (u, v) => {
        const l = -0.45 * u - 0.62 * v + 0.55;
        return BRASS[Math.max(0, Math.min(4, Math.floor(l * 4.4)))];
      });
      oval(cx, cy, 10.2, 10.2, (u, v) => {
        const l = 0.4 * u + 0.5 * v + 0.25;
        return BRASS[Math.max(0, Math.min(3, Math.floor(l * 3.0)))];
      });
      // Ivory clock face dial
      oval(cx, cy, 9.0, 9.0, (u, v) => {
        const l = -0.35 * u - 0.5 * v + 0.65;
        return DIAL[Math.max(0, Math.min(3, Math.floor(l * 3.6)))];
      });
      // Crisp 12 / 3 / 6 / 9 cardinal hour markers + subtle ticks
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const dist = 7.0;
        const tx = cx + Math.cos(a) * dist, ty = cy + Math.sin(a) * dist;
        px(tx, ty, i % 3 === 0 ? HAND : BRASS[1]);
      }
      // Clock hands (10:10 crisp bold smile pose with gentle second-hand tick!)
      cap(cx, cy, cx - 4.4, cy - 3.4, 0.9, 0.7, [HAND, HAND]);
      cap(cx, cy, cx + 5.2, cy - 4.6, 0.85, 0.65, [HAND, HAND]);
      const secAng = ((Math.floor(f / 6) * 1.047) - Math.PI / 2);
      seg(cx, cy, cx + Math.cos(secAng) * 6.0, cy + Math.sin(secAng) * 6.0, AMBER[1]);
      // Center gold rivet pin
      oval(cx, cy, 1.3, 1.3, BRASS[4]);
      px(cx - 4, cy - 4, WHT);
    }, K);

    // Gentle sunlit sparkle hopping across upper brass rays
    cur = main;
    const spPts = [[34, 7, 3], [51, 16, 15], [17, 16, 27]];
    for (const [sx, sy, at] of spPts) {
      const t = (f - at + 36) % 36;
      if (t < 6) spark(sx, sy, [0, 1, 2, 1, 1, 0][t]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_pendulum_wall_sun_16bit;
},
function(){
const persimmon_autumn_twig_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const BARK = [rgb("#2e1d1c"), rgb("#4a2f28"), rgb("#6e4738"), rgb("#96634b")];
  const PERSIM = [rgb("#7d210d"), rgb("#b83912"), rgb("#e8621c"), rgb("#ff902b"), rgb("#ffbe54"), rgb("#ffea9e")];
  const CALYX = [rgb("#29331c"), rgb("#48592b"), rgb("#73853c"), rgb("#9cb054")];
  const LEAF = [rgb("#6e141c"), rgb("#ab2722"), rgb("#de4c26"), rgb("#ff853d"), rgb("#ffbc66")];
  const WHT = rgb("#fff8db");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R - 1); y <= Math.ceil(Math.max(y0, y1) + R + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R - 1); x <= Math.ceil(Math.max(x0, x1) + R + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) {
          const l = (-0.5 * ex - 0.72 * ey) / (w || 1);
          const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.85) / 1.7 * ramp.length)));
          px(x, y, ramp[idx]);
        }
      }
    }
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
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
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function part(draw, edge = K) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy;
    return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
  }

  function drawPersimmon(pivotX, pivotY, dropLen, rx, ry, ang, highlightShift) {
    const cx = pivotX + Math.sin(ang) * dropLen;
    const cy = pivotY + Math.cos(ang) * dropLen;
    part(() => {
      // Short thick woody hanging stem
      cap(pivotX, pivotY, cx - Math.sin(ang) * (ry - 1), cy - Math.cos(ang) * (ry - 1), 1.4, 1.3, BARK);
      // Plump squarish-round persimmon fruit with 4 subtle vertical lobes
      for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
          const lp = rot(x, y, cx, cy, -ang);
          const u = (lp[0] - cx) / rx, v = (lp[1] - cy) / ry;
          // Squircle-like plump persimmon silhouette (wider slightly above middle!)
          const wScale = 1.0 - 0.08 * v;
          const sq = Math.pow(Math.abs(u / wScale), 2.3) + Math.pow(Math.abs(v), 2.3);
          if (sq <= 1.0) {
            const z = Math.sqrt(Math.max(0, 1 - sq));
            const lobe = Math.sin(u * 3.8) * 0.06;
            const lit = -0.45 * u - 0.55 * v + 0.68 * z + lobe + highlightShift;
            if (u > -0.58 && u < -0.22 && v > -0.52 && v < -0.18) px(x, y, WHT);
            else px(x, y, PERSIM[Math.max(0, Math.min(5, Math.floor((lit + 0.12) * 5.0)))]);
          }
        }
      }
      // Four-lobed olive-brown autumn calyx cap (heta) nestled tightly on top!
      const capPt = rot(cx, cy - ry + 1.5, cx, cy, ang);
      for (let side of [-1, -0.35, 0.35, 1]) {
        const lobeX = capPt[0] + side * (rx * 0.62);
        const lobeY = capPt[1] + Math.abs(side) * 2.2;
        oval(lobeX, lobeY, 3.0, 2.0, (u, v) => (v < -0.2 ? CALYX[3] : side > 0 ? CALYX[0] : CALYX[2]));
      }
      oval(capPt[0], capPt[1] - 0.6, 2.6, 1.8, CALYX[1]);
    }, K);
  }

  function drawScene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const sway1 = Math.sin(ph) * 0.095;
    const sway2 = Math.sin(ph - 0.85) * 0.075;
    const leafFlutter = Math.sin(ph * 2 + 0.3) * 0.22;

    // Gnarled bare autumn dark-brown main branch arching diagonally across upper canvas
    part(() => {
      cap(8, 22, 24, 15, 2.9, 2.4, BARK);
      cap(24, 15, 42, 13, 2.4, 2.0, BARK);
      cap(42, 13, 58, 17, 2.0, 1.2, BARK);
      // Small woody knot bumps & bare upper spur twigs
      cap(18, 17, 14, 9, 1.3, 0.7, BARK);
      cap(33, 14, 37, 7, 1.4, 0.7, BARK);
      cap(47, 14, 52, 8, 1.2, 0.7, BARK);
      oval(28, 14.5, 2.8, 2.4, BARK[1]);
      px(23, 13, BARK[3]); px(38, 11, BARK[3]);
    }, K);

    // Back higher-right ripe persimmon
    drawPersimmon(43, 14, 19.5, 11.4, 10.6, sway2, -0.02);

    // Front lower-left ripe persimmon
    drawPersimmon(24, 16, 27.5, 12.2, 11.2, sway1, 0.03);

    // Single crisp crimson autumn leaf clinging & fluttering near right branch tip
    const lpx = 54, lpy = 16;
    const lrt = (x, y) => rot(x, y, lpx, lpy, 0.35 + leafFlutter);
    part(() => {
      seg(lpx, lpy, lrt(lpx + 4, lpy + 4)[0], lrt(lpx + 4, lpy + 4)[1], BARK[1]);
      const p1 = lrt(lpx + 2, lpy + 2);
      const p2 = lrt(lpx + 8, lpy + 1);
      const p3 = lrt(lpx + 10, lpy + 8);
      const p4 = lrt(lpx + 8, lpy + 16);
      const p5 = lrt(lpx + 2, lpy + 12);
      const p6 = lrt(lpx + 0, lpy + 6);
      poly([p1, p2, p3, p4, p5, p6], (x, y) => {
        const lp = rot(x, y, lpx, lpy, -(0.35 + leafFlutter));
        const t = (lp[1] - lpy) / 16;
        if (Math.abs(lp[0] - (lpx + 4.5)) < 0.7) return LEAF[4];
        return LEAF[Math.max(0, Math.min(4, Math.floor((1 - t) * 3.8)))];
      });
    }, K);

    // Tiny golden dry leaf speck drifting softly on breeze occasionally
    if (f >= 8 && f <= 36) {
      const dt = (f - 8) / 28;
      const dx = Math.round(12 + dt * 44);
      const dy = Math.round(48 + Math.sin(dt * Math.PI * 3) * 3.5);
      cur = main;
      if (!main[dy * N + dx]) { px(dx, dy, LEAF[3]); px(dx + 1, dy, LEAF[2]); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return persimmon_autumn_twig_16bit;
},
function(){
const argyle_knit_vest_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const NAVY = [rgb("#121c33"), rgb("#1d2e52"), rgb("#2e487a"), rgb("#4567a6")];
  const BURG = [rgb("#4f1320"), rgb("#7d1d30"), rgb("#b02e44"), rgb("#d95264")];
  const CREAM = [rgb("#aba398"), rgb("#d9d0c3"), rgb("#f7f1e6"), rgb("#ffffff")];
  const TRIM = [rgb("#12192b"), rgb("#23314f"), rgb("#3a4f7a"), rgb("#5972a6")];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
  }

  function drawScene(f) {
    const ph = (f / 36) * Math.PI * 2;
    // Cozy warm breathing expansion/contraction of knitted chest!
    const breath = Math.sin(ph) * 0.5 + 0.5;
    const puff = breath * 1.15;
    const liftY = Math.round(breath * -0.8);

    part(() => {
      const yTop = 9 + liftY;
      const yBot = 59;
      for (let y = yTop; y <= yBot; y++) {
        const vNorm = (y - yTop) / (yBot - yTop);
        // Sculpted outer vest silhouette with natural armholes
        let halfW = 19.5;
        if (y < 14 + liftY) {
          // Shoulders slope subtly downward outward
          halfW = 17.5 + (y - yTop) * 0.25;
        } else if (y < 29 + liftY) {
          // Concave sleeveless armhole sweep!
          const at = (y - (14 + liftY)) / 15;
          halfW = 15.5 + at * at * 6.5;
        } else if (y < 52) {
          // Plush cozy torso with gentle breathing puff!
          const bt = (y - (29 + liftY)) / 23;
          halfW = 21.8 + Math.sin(bt * Math.PI) * (0.6 + puff) - bt * 1.4;
        } else {
          // Slightly snugger ribbed waist hem band
          halfW = 20.0 - (y - 52) * 0.14;
        }

        // V-neck collar opening (deep crisp classic preppy V!)
        let neckHalf = 0;
        if (y < 28 + liftY) {
          neckHalf = Math.max(0, 9.2 * (1 - (y - yTop) / 19.0));
          // Slight curved inner shoulder seam cut near very top
          if (y < 12 + liftY) {
            const shoulderSlope = 10 + (y - yTop) * 2.5;
            if (halfW > shoulderSlope) { /* keep shoulders flat */ }
          }
        }
        // Subtle inward curved collar shadow for back inner neckband
        const backNeckY = 14 + liftY;

        for (let x = Math.floor(34 - halfW); x <= Math.ceil(34 + halfW); x++) {
          const dx = x - 34;
          const adx = Math.abs(dx);
          // Drop outer top corners softly
          if (y < 11 + liftY && adx > 16.5 - (11 + liftY - y)) continue;
          // Inside V-neck cutout! Show dark interior back neck strip at the very top
          if (adx < neckHalf) {
            if (y >= 11 + liftY && y <= backNeckY && adx < 9.5) {
              px(x, y, y === backNeckY ? NAVY[0] : (x % 2 === 0 ? BURG[0] : NAVY[1]));
            }
            continue;
          }

          // Cozy knit shading ramp from rounded torso volume + breath highlight
          const u = dx / halfW;
          const volume = 0.62 - u * u * 0.34 - u * 0.22 - (vNorm > 0.72 ? (vNorm - 0.72) * 0.55 : 0) + breath * 0.08 * (1 - Math.abs(u));
          const shadeIdx = Math.max(0, Math.min(3, Math.floor(volume * 3.8)));
          const knitRib = ((x + (y & 1)) & 1) === 0;

          // Ribbed waist hem band
          if (y >= 53) {
            const stripe = y === 55 ? BURG[Math.min(3, shadeIdx)] : y === 57 ? CREAM[Math.max(1, shadeIdx)] : TRIM[shadeIdx];
            px(x, y, (x & 1) === 0 ? stripe : TRIM[Math.max(0, shadeIdx - 1)]);
            continue;
          }

          // Ribbed V-neck collar trim band
          if (y < 31 + liftY && adx >= neckHalf && adx < neckHalf + 3.0) {
            const dNeck = adx - neckHalf;
            const c = (dNeck >= 1.2 && dNeck < 2.0) ? BURG[Math.min(3, shadeIdx)] : TRIM[Math.min(3, shadeIdx + (dx < 0 ? 1 : 0))];
            px(x, y, ((x + y) & 1) === 0 ? c : TRIM[Math.max(0, shadeIdx - 1)]);
            continue;
          }

          // Ribbed armhole edging bands
          if (y >= 12 + liftY && y < 31 + liftY && adx > halfW - 2.6) {
            px(x, y, (y & 1) === 0 ? TRIM[shadeIdx] : TRIM[Math.max(0, shadeIdx - 1)]);
            continue;
          }

          // Traditional Argyle diamond pattern across chest!
          // Period 14px horizontally, 16px vertically; cozy subtle breathing shift
          const ay = y - (24 + liftY) + breath * (y < 36 ? -0.4 : 0.4);
          const ax = dx;
          const pX = 14, pY = 16;
          // Diamond centers grid
          const m1 = Math.abs((((ax + pX * 4) % pX) + pX) % pX - pX / 2) / (pX / 2);
          const m2 = Math.abs((((ay + pY * 4) % pY) + pY) % pY - pY / 2) / (pY / 2);
          const dist = m1 + m2;

          // Intersecting dashed cream stitch lines (argyle overcheck!)
          const dA = Math.abs(((ax / 7 + ay / 8) % 2 + 2) % 2 - 1);
          const dB = Math.abs(((ax / 7 - ay / 8) % 2 + 2) % 2 - 1);
          const isOvercheck = (dA < 0.085 || dB < 0.085) && ((x + y) % 3 !== 0);

          if (isOvercheck) {
            px(x, y, CREAM[Math.max(0, Math.min(3, shadeIdx + (breath > 0.6 && Math.abs(u) < 0.5 ? 1 : 0)))]);
          } else if (dist < 0.96) {
            // Alternate rich burgundy and deep classic navy diamonds!
            const cellX = Math.floor((ax + pX * 4) / pX);
            const cellY = Math.floor((ay + pY * 4) / pY);
            const isBurg = ((cellX + cellY) & 1) === 0;
            const ramp = isBurg ? BURG : NAVY;
            px(x, y, ramp[knitRib ? shadeIdx : Math.max(0, shadeIdx - 1)]);
          } else {
            // Alternating secondary diamond background field
            px(x, y, CREAM[Math.max(0, Math.min(2, shadeIdx))]);
          }
        }
      }

      // Soft warm highlight crease near left chest as vest breathes in
      if (breath > 0.45) {
        for (let i = 0; i < 6; i++) px(25 + i * 0.5, 34 + i + liftY, CREAM[3]);
      }
    }, K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return argyle_knit_vest_16bit;
},
function(){
const smart_egg_incubator_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const CREAM = [rgb("#7d6e62"), rgb("#b5a594"), rgb("#dfd2be"), rgb("#f5ede0"), rgb("#fffaf2")];
  const DOME = [rgb("#5d84a6"), rgb("#8cb8d9"), rgb("#bce2f7"), rgb("#e3f5ff"), rgb("#ffffff")];
  const TRAY = [rgb("#5c4433"), rgb("#8a664a"), rgb("#b88d65"), rgb("#deb887")];
  const EGG = [rgb("#998880"), rgb("#c9bab0"), rgb("#ebe3db"), rgb("#faf5f0"), rgb("#ffdac4")];
  const LAMP = [rgb("#7a141c"), rgb("#c42525"), rgb("#f5523b"), rgb("#ff8a5c"), rgb("#ffd494")];
  const LCD_BG = rgb("#1f262e");
  const LED = [rgb("#ff6e3b"), rgb("#ffb84d")];
  const BTN = [rgb("#4f5d73"), rgb("#8497b0")];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }
  function part(draw, edge = K) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy;
    return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
  }

  function drawEgg(cx, cy, tilt, warmAmt) {
    for (let y = Math.floor(cy - 8); y <= Math.ceil(cy + 8); y++) {
      for (let x = Math.floor(cx - 6); x <= Math.ceil(cx + 6); x++) {
        const lp = rot(x, y, cx, cy, -tilt);
        const v = (lp[1] - cy) / 7.0;
        const wScale = 1.0 - v * 0.22; // classic egg taper narrower at top!
        const u = (lp[0] - cx) / (4.9 * wScale);
        const d = u * u + v * v;
        if (d <= 1.0) {
          const lit = -0.45 * u - 0.55 * v + 0.65 * Math.sqrt(Math.max(0, 1 - d));
          if (v < -0.25 && warmAmt > 0.48 && Math.abs(u) < 0.72) {
            px(x, y, EGG[4]); // cozy warm coral reflection from red heater lamp!
          } else {
            px(x, y, EGG[Math.max(0, Math.min(3, Math.floor((lit + 0.1) * 3.6)))]);
          }
          // Subtle speckled grain dots
          if (((x * 17 + y * 29) & 15) === 0 && v > -0.2) px(x, y, EGG[0]);
        }
      }
    }
  }

  function drawScene(f) {
    const ph = (f / 36) * Math.PI * 2;
    const warm = Math.sin(ph) * 0.5 + 0.5;
    // Cute excited little wobble on middle egg!
    let wobble = 0;
    if (f >= 14 && f <= 26) {
      wobble = Math.sin(((f - 14) / 12) * Math.PI * 4) * 0.14;
    }

    // Soft grounded shadow pad underneath incubator base
    cur = main;
    oval(34, 57, 25, 4.5, rgb("#a8b4c9"));

    // Lower rounded cream-ivory plastic incubator body
    part(() => {
      // Base cylinder walls
      for (let y = 39; y <= 55; y++) {
        const hw = 24.5 - (y > 51 ? (y - 51) * 0.8 : 0);
        for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
          const u = (x - 34) / hw;
          const lit = 0.66 - u * 0.38 - (y > 51 ? 0.25 : 0);
          px(x, y, CREAM[Math.max(0, Math.min(4, Math.floor(lit * 4.4)))]);
        }
      }
      // Curved bottom rim shadow arc
      oval(34, 54.5, 21.5, 4.0, (u, v) => v > 0.25 ? CREAM[0] : CREAM[1]);
      // Side recessed air vents
      for (let vx of [13, 16, 51, 54]) {
        rect(vx, 45, 2, 6, CREAM[0]);
      }
      // Top recessed nest bed rim
      oval(34, 39, 24.5, 7.6, (u, v) => {
        if (u * u + v * v < 0.72) return TRAY[1];
        return v > 0 ? CREAM[3] : CREAM[2];
      });
      // Warm straw/cradle slots inside tray
      oval(34, 39.2, 18.8, 5.4, (u, v) => {
        if (warm > 0.5 && u * u + v * v < 0.55) return TRAY[3];
        return (Math.floor((u * 10 + 10)) % 2 === 0) ? TRAY[2] : TRAY[0];
      });
      // Front digital control screen panel
      rect(24, 44, 18, 8, K);
      rect(25, 45, 16, 6, LCD_BG);
      // Glowing amber LED temperature readout bars (symbolic crisp pixel digits!)
      rect(27, 46, 3, 4, LED[1]); px(28, 47, LCD_BG); px(28, 49, LCD_BG);
      rect(31, 46, 3, 4, LED[1]); px(32, 48, LCD_BG);
      px(35, 49, warm > 0.35 ? LED[0] : LED[1]);
      rect(37, 46, 2, 4, warm > 0.55 ? LED[0] : LED[1]);
      // Two tiny round control buttons beside display
      oval(45, 47, 1.8, 1.8, BTN[1]);
      oval(45, 51, 1.4, 1.4, warm > 0.5 ? LAMP[3] : LAMP[1]);
    }, K);

    // Three plump speckled white eggs nestled inside dome!
    part(() => {
      drawEgg(22.5, 34, -0.09, warm);
      drawEgg(45.5, 34, 0.09, warm);
      drawEgg(34.0, 32.5, wobble, warm + 0.15);
    }, K);

    // Clear arched transparent dome lid + glowing red overhead warming heater bulb!
    part(() => {
      const cx = 34, cy = 37.5, rx = 23.0, ry = 24.5;
      for (let y = Math.floor(cy - ry); y <= Math.floor(cy + 1); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          const d = u * u + v * v;
          if (d <= 1.0 && d >= 0.84) {
            // Crisp curved glass shell thickness
            px(x, y, v < -0.5 ? DOME[4] : u > 0.45 ? DOME[0] : DOME[2]);
          } else if (d < 0.78 && d >= 0.60 && u < -0.25 && v < -0.28 && v > -0.82) {
            // Sleek curved specular crescent hugging the upper-left glass dome contour!
            px(x, y, d > 0.66 && v < -0.45 ? DOME[4] : DOME[3]);
          } else if (d < 0.76 && d >= 0.68 && u > 0.45 && v < -0.35 && v > -0.72) {
            px(x, y, DOME[3]);
          }
        }
      }
      // Subtle translucent red warmth halo glowing gently above the eggs
      if (warm > 0.30) {
        oval(34, 17.5, 4.2 + warm * 2.2, 2.2 + warm * 1.1, (u, v) => {
          const r = u * u + v * v;
          return r < 0.35 ? LAMP[4] : LAMP[3];
        });
      }
      // Top red-orange warming heater lamp fixture & glowing bulb core seated cleanly high!
      oval(34, 13.8, 7.6, 3.0, (u, v) => v < 0 ? CREAM[4] : CREAM[1]);
      oval(34, 16.4, 4.3, 2.4, (u, v) => {
        const d = u * u + v * v;
        if (warm > 0.62 && d < 0.34) return LAMP[4];
        if (warm > 0.32 && d < 0.66) return LAMP[3];
        return d < 0.74 ? LAMP[2] : LAMP[0];
      });
      // Solid cream dome rim collar sealing tightly to base
      for (let x = 11; x <= 57; x++) {
        const u = (x - 34) / 23.0;
        const rimY = Math.round(37.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.0);
        px(x, rimY, u < -0.2 ? CREAM[4] : CREAM[2]);
        px(x, rimY + 1, CREAM[0]);
      }
    }, K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smart_egg_incubator_16bit;
},
function(){
const analog_light_meter_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const BODY = [rgb("#1f1d29"), rgb("#302e3d"), rgb("#454357"), rgb("#636178"), rgb("#87869e")];
  const METAL = [rgb("#454e5e"), rgb("#737f96"), rgb("#aeb8cc"), rgb("#e1e8f5"), rgb("#ffffff")];
  const DOME = [rgb("#6e7a94"), rgb("#9ca9c4"), rgb("#cdd6e8"), rgb("#edf2fc"), rgb("#ffffff")];
  const FACE = [rgb("#c9c0ad"), rgb("#e8e0cf"), rgb("#faf5eb"), rgb("#ffffff")];
  const RED = [rgb("#801924"), rgb("#c92f32"), rgb("#f25a4d"), rgb("#ff9982")];
  const GREEN = [rgb("#1d733d"), rgb("#49c46c")];
  const CORD = [rgb("#3b2323"), rgb("#6e3e36"), rgb("#9c5d4e")];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R - 1); y <= Math.ceil(Math.max(y0, y1) + R + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R - 1); x <= Math.ceil(Math.max(x0, x1) + R + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) {
          const l = (-0.5 * ex - 0.72 * ey) / (w || 1);
          const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.85) / 1.7 * ramp.length)));
          px(x, y, ramp[idx]);
        }
      }
    }
  }
  function roundBox(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
        const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
        if (dx * dx + dy * dy <= r * r) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function part(draw, edge = K) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
  }

  function drawScene(f) {
    const ph = (f / 36) * Math.PI * 2;
    // Needle sweeps smoothly, pauses briefly right on the green sweet-spot mark!
    const sweep = Math.sin(ph) * 0.72 + Math.sin(ph * 2) * 0.16;
    const locked = Math.abs(sweep) < 0.16;
    const swayCord = Math.sin(ph - 0.5) * 1.1;

    // Braided leather wrist strap looping gracefully from right side lug
    part(() => {
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        const a = t * Math.PI * 1.48 - 0.6;
        const cx = 46.5 + Math.cos(a) * 8.5 + swayCord * (0.4 + Math.sin(t * Math.PI) * 0.6);
        const cy = 48.0 + Math.sin(a) * 11.2;
        cap(cx, cy, cx, cy, 1.35, 1.35, CORD);
      }
      // Small brass strap lug on right lower corner of meter body
      rect(44, 49, 4, 4, METAL[2]);
      px(45, 50, METAL[4]);
    }, K);

    // Side red-orange shutter/measure button & ribbed thumb dial
    part(() => {
      roundBox(14, 30, 19, 37, 1.5, (x, y) => y < 32 ? RED[3] : y > 35 ? RED[0] : RED[2]);
      roundBox(43, 27, 47, 36, 1.0, (x, y) => (y % 2 === 0 ? METAL[3] : METAL[1]));
    }, K);

    // Frosted pure-white hemispherical incident light dome (lumisphere!) on top
    part(() => {
      const sheenX = -0.35 + Math.sin(ph) * 0.28;
      // Dome base collar ring
      rect(21, 18, 20, 4, (x, y) => y === 18 ? METAL[4] : x > 35 ? METAL[0] : METAL[2]);
      // Hemisphere top sensor
      oval(31, 17.5, 9.2, 9.2, (u, v) => {
        if (v > 0.16) return DOME[0];
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = -0.45 * u - 0.55 * v + 0.7 * z;
        // Soft glossy highlight drifting across frosted white sensor dome!
        if (Math.hypot(u - sheenX, v + 0.42) < 0.24) return DOME[4];
        return DOME[Math.max(0, Math.min(4, Math.floor((lit + 0.05) * 4.2)))];
      });
      // Crisp bright top specular crescent
      px(27, 12, DOME[4]); px(28, 11, DOME[4]); px(26, 13, DOME[3]);
    }, K);

    // Charcoal-black palm-sized textured leatherette meter body
    part(() => {
      roundBox(17, 21, 45, 59, 4.0, (x, y) => {
        if (x === 18 || y === 22) return BODY[3];
        if (x >= 43 || y >= 57) return BODY[0];
        // Textured camera leatherette grain on lower grip
        if (y > 41) {
          const grain = ((x * 7 + y * 13) & 3) === 0;
          return grain ? BODY[1] : BODY[2];
        }
        return BODY[2];
      });
      // Chrome metallic top nameplate bezel
      rect(19, 23, 24, 3, (x, y) => y === 23 ? METAL[4] : METAL[1]);
      // Red lock indicator jewel dot on upper right bezel
      oval(40, 24.5, 1.3, 1.3, locked ? GREEN[1] : RED[2]);
      if (locked) px(40, 24, DOME[4]);

      // Recessed cream-ivory analog meter gauge dial face (upper-middle!)
      roundBox(20, 27, 42, 39, 2.0, (x, y) => {
        if (x === 20 || y === 27) return METAL[0];
        if (x === 42 || y === 39) return METAL[3];
        return y < 30 ? FACE[1] : FACE[2];
      });
      // Scale arc tick marks across dial
      for (let i = -4; i <= 4; i++) {
        const a = -Math.PI / 2 + i * 0.21;
        const x1 = 31 + Math.cos(a) * 8.2, y1 = 38 + Math.sin(a) * 8.2;
        const x2 = 31 + Math.cos(a) * 9.8, y2 = 38 + Math.sin(a) * 9.8;
        const c = i === 0 ? GREEN[0] : Math.abs(i) >= 3 ? RED[1] : BODY[0];
        seg(x1, y1, x2, y2, c);
      }
      // Curved animated analog needle sweeping smoothly!
      const nAng = -Math.PI / 2 + sweep * 0.90;
      seg(31, 38.5, 31 + Math.cos(nAng) * 9.5, 38.5 + Math.sin(nAng) * 9.5, RED[1]);
      px(31, 38.5, BODY[0]);
      // Subtle glass reflection diagonal glint across meter face
      seg(22, 30, 26, 28, FACE[3]);
      seg(24, 31, 27, 29, FACE[3]);

      // Classic lower rotating exposure EV dial ring
      oval(31, 49.5, 7.8, 7.8, (u, v) => {
        const d = u * u + v * v;
        if (d > 0.72) return (u + v < 0 ? METAL[3] : METAL[0]);
        if (d > 0.28) return (Math.abs(Math.atan2(v, u) % 0.8) < 0.2 ? FACE[2] : BODY[1]);
        return METAL[2];
      });
      // Crisp tiny EV index arrow mark
      px(31, 41, RED[2]);
      px(30, 48, METAL[4]);
    }, K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return analog_light_meter_16bit;
}
]);
