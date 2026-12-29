window.pixelBatch("7451-16bit",[
function(){
const bird_feather_quill_16bit = (() => {
  // 羽枝が整う鳥の風切り羽 12fps・48コマ
  const N = 68;
  const PERIOD = 48;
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
    K: rgb("#16192e"),
    // Glossy deep navy-indigo flight feather vanes
    n0: rgb("#19264d"), n1: rgb("#233b73"), n2: rgb("#355ca3"), n3: rgb("#5b88cf"), n4: rgb("#9cc3f5"),
    // Crisp pure white vane bands & glossy curved rachis shaft
    w0: rgb("#a6b3c9"), w1: rgb("#d1dcf0"), w2: rgb("#ecf2fc"), W: rgb("#fffefd"),
    // Cool iridescent sheen sweep
    sh: rgb("#c2f0ff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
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

  function drawSparkle(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      px(x, y, C.W);
      for (let k = 1; k <= r; k++) {
        px(x - k, y, k === r ? C.sh : C.W);
        px(x + k, y, k === r ? C.sh : C.W);
        px(x, y - k, k === r ? C.sh : C.W);
        px(x, y + k, k === r ? C.sh : C.W);
      }
    }, C.n0);
  }

  function drawScene(t) {
    const ph = t / PERIOD * Math.PI * 2;
    const flex = Math.sin(ph) * 2.2;
    // Traveling silky gloss sheen sweeping smoothly from base (u=0) to tip (u=1)
    const sheenPos = -0.15 + ((t / PERIOD) * 1.35);

    // Parametric curved rachis (quill spine) from bottom-left (11,57) up-right to (56,11)
    const spine = (u) => {
      // Gentle S-arch flexing elastically toward tip
      const baseBend = Math.sin(u * Math.PI) * 5.2;
      const animFlex = u * u * flex;
      const x = 11 + u * 45 - baseBend * 0.52 + animFlex * 0.65;
      const y = 57 - u * 46 - baseBend * 0.72 - animFlex * 0.45;
      return [x, y];
    };

    const tangent = (u) => {
      const a = spine(Math.max(0, u - 0.01));
      const b = spine(Math.min(1, u + 0.01));
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const L = Math.hypot(dx, dy) || 1;
      return [dx / L, dy / L];
    };

    part(() => {
      // Structured feather barbs extending diagonally from rachis (u = 0.16..1.0)
      const steps = 185;
      for (let i = 0; i <= steps; i++) {
        const u = 0.16 + (i / steps) * 0.84;
        const [sx, sy] = spine(u);
        const [tx, ty] = tangent(u);
        // Upper-left leading normal (-ty, tx) -> narrower aerodynamic edge
        const nx = -ty, ny = tx;
        const vu = (u - 0.16) / 0.84;
        // Aerodynamic flight-feather width envelopes
        const leadW = Math.pow(Math.sin(vu * Math.PI), 0.78) * 6.8 * (1 - vu * 0.25);
        const trailW = Math.pow(Math.sin(vu * Math.PI), 0.68) * 14.5 * (0.95 - vu * 0.12);

        // Subtle crisp natural barb notch cutouts at 3 places on trailing vane
        let notch = 1.0;
        if (Math.abs(vu - 0.24) < 0.018 || Math.abs(vu - 0.50) < 0.018 || Math.abs(vu - 0.73) < 0.015) {
          notch = 0.80;
        }
        // Soft fluffy downy taper near base (vu < 0.14)
        const fluff = vu < 0.14 ? (0.8 + 0.25 * Math.sin(vu * 48)) : 1.0;

        // Draw barbs sweeping forward at sleek ~32° angle along feather shaft
        const drawSide = (dir, maxW, isTrailing) => {
          const w = maxW * (isTrailing ? notch : 1.0) * fluff;
          const bSteps = Math.ceil(w * 1.4);
          for (let j = 1; j <= bSteps; j++) {
            const frac = j / bSteps;
            const d = frac * w;
            // Barbs angle forward slightly toward the feather tip
            const pxX = sx + nx * dir * d + tx * (d * 0.42);
            const pxY = sy + ny * dir * d + ty * (d * 0.42);

            // Alternating crisp aligned barb shading ridge pattern
            const barbIdx = Math.floor(i / 4.2);
            const isGroove = (i % 4) === 0;
            // Glossy navy-and-white banded flight feather pattern!
            const whiteBase = vu < 0.26 - frac * 0.08;
            const whiteTipBand = (isTrailing && vu > 0.62 && vu < 0.74 && frac > 0.48) || (vu > 0.88 && frac > 0.55);
            const whiteEdge = isTrailing && frac > 0.82 && vu > 0.18 && vu < 0.85;
            const isWhite = whiteBase || whiteTipBand || whiteEdge;

            const glossDist = Math.abs((vu - frac * 0.15) - sheenPos);
            const inSheen = glossDist < 0.055 && frac > 0.12 && frac < 0.94;
            const inSoftSheen = glossDist < 0.10;

            let col;
            if (isWhite) {
              if (inSheen) col = C.W;
              else if (isGroove && frac > 0.2) col = C.w0;
              else if (frac < 0.45) col = C.W;
              else col = (barbIdx % 2 === 0 ? C.w2 : C.w1);
            } else {
              if (inSheen) col = C.sh;
              else if (inSoftSheen) col = C.n4;
              else if (isGroove) col = C.n0;
              else if (isTrailing) {
                if (frac < 0.25) col = C.n2;
                else if (frac < 0.65) col = (barbIdx % 2 === 0 ? C.n2 : C.n1);
                else col = C.n0;
              } else {
                // Narrower leading edge gleams slightly brighter
                col = frac < 0.45 ? C.n3 : C.n2;
              }
            }
            px(pxX, pxY, col);
          }
        };

        drawSide(1, leadW, false);
        drawSide(-1, trailW, true);
      }

      // Draw crisp curved pearl-white central rachis & bare hollow quill calamus (u = 0..1)
      for (let i = 0; i <= 140; i++) {
        const u = i / 140;
        const [sx, sy] = spine(u);
        const r = Math.max(0.45, 1.85 * (1 - u * 0.78));
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (Math.hypot(dx, dy) > r) continue;
            let col = C.W;
            if (u < 0.16) {
              // Translucent ivory bare quill barrel tip
              col = (dx + dy > 0.6) ? C.w0 : (dx < -0.3 ? C.W : C.w1);
            } else if (dx > 0.4 && dy > 0.4) {
              col = C.w1;
            }
            px(sx + dx, sy + dy, col);
          }
        }
      }
      // Subtle angled notch at hollow calamus base
      const [bx, by] = spine(0);
      px(bx, by, C.n0);
    });

    // Crisp traveling shimmer glint near upper tip edge as sheen exits
    const tipSpark = Math.sin(ph) * 0.5 + 0.5;
    if (tipSpark > 0.55) {
      const [tx, ty] = spine(0.95);
      drawSparkle(tx + 1, ty - 2, 1 + Math.round((tipSpark - 0.55) * 4));
    }
    const midGlint = Math.max(0, Math.sin(ph + 2.5));
    if (midGlint > 0.65) {
      const [mx, my] = spine(0.55);
      drawSparkle(mx - 6, my - 5, 1 + Math.round((midGlint - 0.65) * 4));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    drawScene(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bird_feather_quill_16bit;
},
function(){
const dental_amalgam_lamp_16bit = (() => {
  // 歯の詰め物を固める青色照射器 12fps・48コマ
  const N = 68;
  const PERIOD = 48;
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
    K: rgb("#1d243b"),
    // White ergonomic dental handpiece grip
    w0: rgb("#8998b0"), w1: rgb("#b8c6db"), w2: rgb("#dce5f2"), w3: rgb("#f5f8fc"), W: rgb("#fffefd"),
    // Subtle medical sky-grey rubber grips & chrome ring
    g0: rgb("#424f69"), g1: rgb("#6a7996"), g2: rgb("#9caac4"),
    // Curved optical glass light-guide rod
    gl0: rgb("#3b649c"), gl1: rgb("#7cb5e8"), gl2: rgb("#c2eaff"),
    // Vibrant pulsing blue LED curing cone!
    b0: rgb("#1342a8"), b1: rgb("#1d72eb"), b2: rgb("#3cb6ff"), b3: rgb("#8ce3ff"), b4: rgb("#d1f8ff"),
    // Power buttons & status dot
    bt: rgb("#2e7fd4"), btHi: rgb("#7bc3ff"),
    led: rgb("#6bf0a4")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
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

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2));
        const ex = x - (x0 + dx * t), ey = y - (y0 + dy * t);
        const r = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 <= r * r) {
          const d = Math.sqrt(d2) / (r || 1);
          px(x, y, fn(t, ex / (r || 1), ey / (r || 1), d, x, y));
        }
      }
    }
  }

  function poly(pts, fn) {
    let y0 = N, y1 = 0;
    for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function drawSparkle(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      px(x, y, C.W);
      for (let k = 1; k <= r; k++) {
        px(x - k, y, k === r ? C.b3 : C.W);
        px(x + k, y, k === r ? C.b3 : C.W);
        px(x, y - k, k === r ? C.b3 : C.W);
        px(x, y + k, k === r ? C.b3 : C.W);
      }
    }, C.b0);
  }

  function drawScene(t) {
    const ph = t / PERIOD * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // Vibrant blue curing light cone projecting down-left from bent glass rod tip!
    const tipX = 27, tipY = 27;
    const coneLen = 17 + pulse * 2.5;
    const dirX = -0.64, dirY = 0.77; // pointing down-left cleanly
    const perpX = -dirY, perpY = dirX;
    part(() => {
      for (let s = 0; s <= coneLen; s++) {
        const u = s / coneLen;
        const halfW = 2.8 + u * (8.5 + pulse * 1.4);
        const cx = tipX + dirX * s;
        const cy = tipY + dirY * s;
        for (let p = -Math.ceil(halfW); p <= Math.ceil(halfW); p++) {
          const v = Math.abs(p) / halfW;
          if (v > 1.0) continue;
          const x = cx + perpX * p;
          const y = cy + perpY * p;
          // Outward pulsing wave band along the light cone
          const wave = Math.sin(u * 11.0 - ph * 4.0) * 0.14;
          const energy = (1 - u * 0.68) * (1 - v * 0.78) + wave + (bayer(x, y) - 0.5) * 0.14;
          let col = C.b0;
          if (energy > 0.72) col = C.W;
          else if (energy > 0.52) col = C.b4;
          else if (energy > 0.34) col = C.b3;
          else if (energy > 0.18) col = C.b2;
          else if (energy > 0.04) col = C.b1;
          px(x, y, col);
        }
      }
      // Curved rounded bright base glow at cone tip
      for (let a = 0; a < 20; a++) {
        const ang = a / 19 * Math.PI * 2;
        px(tipX + Math.cos(ang) * 2.4, tipY + Math.sin(ang) * 2.4, C.W);
      }
    }, C.b0);

    // Subtle floating blue light sparkle particles inside/near the beam
    const sp1 = Math.sin(ph * 2 + 0.3) * 0.5 + 0.5;
    const sp2 = Math.sin(ph * 2 + 2.4) * 0.5 + 0.5;
    if (sp1 > 0.2) drawSparkle(15, 34 + Math.round(sp1 * 1.5), 1 + Math.round(sp1 * 1.6));
    if (sp2 > 0.2) drawSparkle(26, 45 - Math.round(sp2 * 1.5), 1 + Math.round(sp2 * 1.6));

    // Curved transparent optical glass light-guide rod exiting top-left of handpiece!
    part(() => {
      const steps = 30;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        // Smooth curved elbow from collar (42, 24) arching up then bending cleanly down-left to (27, 27)
        const x = (1 - u) * (1 - u) * 42 + 2 * (1 - u) * u * 33 + u * u * 27;
        const y = (1 - u) * (1 - u) * 24 + 2 * (1 - u) * u * 11 + u * u * 27;
        const r = 3.0 - u * 0.25;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            const d = Math.hypot(dx, dy) / r;
            if (d > 1.0) continue;
            // Blue internal light piping inside the clear curved glass rod!
            let col = C.gl1;
            if (dx < -0.6 && dy < -0.6) col = C.W;
            else if (u > 0.55 || (Math.abs(dx) < 1.2 && Math.abs(dy) < 1.2)) {
              col = pulse > 0.45 ? C.b4 : C.b3;
            } else if (dy > 1.0) col = C.gl0;
            else if (dx < 0) col = C.gl2;
            px(x + dx, y + dy, col);
          }
        }
      }
      // Glowing blue lens cap face at tip
      cap(26, 25, 29, 28, 1.3, 1.3, () => C.W);
    });

    // Dark brushed metal swivel ferrule collar linking glass rod to white handle
    part(() => {
      cap(42, 24, 44.5, 28, 4.1, 4.5, (t, ex, ey) => {
        if (ex < -0.25 && ey < -0.25) return C.w2;
        if (ex + ey < 0.1) return C.g2;
        return C.g0;
      });
      // Chrome accent trim ring
      cap(43.5, 27, 45, 29, 4.6, 4.6, (t, ex, ey) => (ex < 0 && ey < 0 ? C.W : C.w1));
    });

    // Slender ergonomic white cordless dental curing handpiece body (44.5,29 -> 55,51)
    part(() => {
      cap(44.5, 29, 55, 51, 4.4, 5.1, (u, ex, ey) => {
        const light = -0.65 * ex - 0.55 * ey;
        // Soft rubberized side grip ribs near tail
        if (u > 0.55 && u < 0.85 && ex > 0.15 && Math.sin(u * 40) > 0.35) return C.g1;
        if (light > 0.52) return C.W;
        if (light > 0.18) return C.w3;
        if (light > -0.18) return C.w2;
        if (light > -0.45) return C.w1;
        return C.w0;
      });
      // Rounded glossy chrome rear charging base cap
      cap(54, 50, 56, 53, 4.8, 4.2, (u, ex, ey) => (ex + ey < 0 ? C.g2 : C.g0));
      // Subtle molded blue power & mode buttons on upper grip face
      cap(46.5, 34, 48.0, 36.5, 1.4, 1.4, (u, ex, ey) => (ex + ey < 0 ? C.btHi : C.bt));
      px(50, 40, C.bt);
      px(51, 40, C.btHi);
      // Tiny glowing green status LED dot above button
      px(45, 31, pulse > 0.3 ? C.led : C.g1);
    });

    // Glossy edge highlight along upper white grip contour
    px(44, 30, C.W);
    px(46, 33, C.W);
    px(52, 44, C.w3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    drawScene(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dental_amalgam_lamp_16bit;
},
function(){
const go_stone_bowls_16bit = (() => {
  // 碁石が収まる木製の丸い碁笥一対 12fps・48コマ
  const N = 68;
  const PERIOD = 48;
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
    K: rgb("#241418"),
    // Glossy lacquered chestnut wood Go bowls (Goke)
    w0: rgb("#381812"), w1: rgb("#632d18"), w2: rgb("#8f4722"), w3: rgb("#bf6a32"), w4: rgb("#e3954f"), w5: rgb("#f7c483"),
    // Obsidian-black Go stones (Nachi-guro slate)
    b0: rgb("#161724"), b1: rgb("#2a2d42"), b2: rgb("#494f6e"), b3: rgb("#7d87ab"), b4: rgb("#c2cdeb"),
    // Pearl-white shell Go stones (Hamaguri-goishi)
    p0: rgb("#9fa9bf"), p1: rgb("#cbd4e6"), p2: rgb("#e6ecf5"), p3: rgb("#f7f9fc"), W: rgb("#fffefd"),
    // Warm subtle interior bowl rim
    in0: rgb("#2b120e"),
    glint: rgb("#fff4c9")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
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

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }

  function drawChestnutBowl(cx, cy, rx, ry, stoneType, shimmerX) {
    // Plump lathe-turned chestnut wood bowl body
    part(() => {
      for (let y = Math.floor(cy - 8); y <= Math.ceil(cy + ry); y++) {
        const v = (y - cy) / ry;
        if (v < -0.55 || v > 1.0) continue;
        // Rounded wooden belly curve tapering smoothly toward bottom foot
        const belly = Math.sqrt(Math.max(0.05, 1 - Math.pow((v - 0.1) / 0.92, 2)));
        const hw = rx * belly;
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const u = (x - cx) / (hw || 1);
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          // Flowing concentric turned chestnut wood grain rings
          const grain = Math.sin(v * 15 + u * u * 3.8 + Math.sin(u * 3) * 0.8) * 0.11;
          const light = -0.45 * u - 0.35 * v + 0.65 * z + grain;
          let col = C.w1;
          if (light > 0.72) col = C.w5;
          else if (light > 0.54) col = C.w4;
          else if (light > 0.32) col = C.w3;
          else if (light > 0.10) col = C.w2;
          else if (light < -0.16) col = C.w0;
          px(x, y, col);
        }
      }
      // Curved glossy vertical lacquer highlight streak along left shoulder
      for (let y = cy - 2; y <= cy + 6; y++) {
        px(cx - rx * 0.55, y, C.w5);
        px(cx - rx * 0.55 + 1, y, C.w4);
      }
      // Thick rounded wooden lip rim around opening
      ell(cx, cy - 6, rx * 0.86, 6.2, (u, v) => (u + v < -0.1 ? C.w4 : u + v > 0.5 ? C.w1 : C.w2));
      // Deep recessed rim hollow edge
      ell(cx, cy - 6, rx * 0.72, 4.9, C.in0);
    });

    // Packed mound of glossy Go stones overflowing snugly inside bowl opening!
    part(() => {
      const stones = [
        [-7, -1], [-2, -2], [3, -2], [7, -1],
        [-5, 1], [0, 0.5], [5, 1],
        [-8, -3], [-3, -4], [2, -4], [6, -3],
        [0, -2.5], [-4, -1.5], [4, -1.5],
        [-2, 2], [2, 2]
      ];
      for (const [ox, oy] of stones) {
        const sx = cx + ox * (rx / 14.5);
        const sy = cy - 6.2 + oy * 0.9;
        // Clip loosely inside rim mouth
        if (Math.hypot((sx - cx) / (rx * 0.68), (sy - (cy - 5.8)) / 4.8) > 1.05) continue;
        ell(sx, sy, 3.0, 2.0, (u, v, x, y) => {
          const isGlint = Math.abs(x - shimmerX) < 1.8 && stoneType === "white";
          if (stoneType === "black") {
            if (u < -0.2 && v < -0.2) return C.b4;
            if (u + v < 0.05) return C.b2;
            if (u + v > 0.6) return C.b0;
            return C.b1;
          } else {
            if (isGlint) return C.W;
            // Subtle shell-grain shimmer on white Hamaguri Go stones
            if (u < -0.15 && v < -0.15) return C.W;
            if (u + v < 0.15) return C.p3;
            if (v > 0.45) return C.p0;
            return (y % 2 === 0) ? C.p2 : C.p1;
          }
        });
        if (stoneType === "black") px(sx - 1, sy - 1, C.b4);
        else px(sx - 1, sy - 1, C.W);
      }
    }, stoneType === "black" ? C.K : C.p0);
  }

  function drawChestnutLid(cx, cy, rx, ry, tiltDeg) {
    const rad = tiltDeg * Math.PI / 180;
    const ca = Math.cos(rad), sa = Math.sin(rad);
    part(() => {
      for (let ly = -Math.ceil(ry + 3); ly <= Math.ceil(ry + 2); ly++) {
        for (let lx = -Math.ceil(rx); lx <= Math.ceil(rx); lx++) {
          const u = lx / rx;
          const v = ly / ry;
          // Dome top surface + underside skirt lip
          const inDome = (u * u + v * v <= 1.0);
          const inSkirt = (Math.abs(u) <= 0.92 && ly >= 0 && ly <= 3.2 - Math.abs(u) * 0.6);
          if (!inDome && !inSkirt) continue;
          const x = cx + lx * ca - ly * sa;
          const y = cy + lx * sa + ly * ca;
          if (!inDome) {
            px(x, y, u < 0 ? C.w1 : C.w0);
            continue;
          }
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const grain = Math.sin(u * 9 + v * 3) * 0.1;
          const light = -0.45 * u - 0.55 * v + 0.65 * z + grain;
          let col = C.w1;
          if (light > 0.72) col = C.w5;
          else if (light > 0.52) col = C.w4;
          else if (light > 0.28) col = C.w3;
          else if (light > 0.05) col = C.w2;
          else col = C.w0;
          px(x, y, col);
        }
      }
      // Glossy crescent highlight on lid crown
      for (let i = -4; i <= 0; i++) {
        const lx = -rx * 0.45 + i * 0.6;
        const ly = -ry * 0.35 + Math.abs(i) * 0.45;
        px(cx + lx * ca - ly * sa, cy + lx * sa + ly * ca, C.w5);
      }
    });
  }

  function drawSparkle(x, y, r, col) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      px(x, y, C.W);
      for (let k = 1; k <= r; k++) {
        px(x - k, y, k === r ? col : C.W);
        px(x + k, y, k === r ? col : C.W);
        px(x, y - k, k === r ? col : C.W);
        px(x, y + k, k === r ? col : C.W);
      }
    }, C.w1);
  }

  function drawScene(t) {
    const ph = t / PERIOD * Math.PI * 2;
    const lidLift = 5.0 + Math.sin(ph) * 2.8;
    const lidTilt = -8 - Math.sin(ph) * 4.5;
    const shimmerX = 32 + ((t / PERIOD) * 28);

    // Subtle soft tucked wooden lid resting gently behind-left of black stone bowl
    drawChestnutLid(13, 31, 9.2, 5.2, -55);

    // Left glossy chestnut Go bowl filled with obsidian black stones (slightly behind)
    drawChestnutBowl(23, 37, 14.5, 13.5, "black", -99);

    // Right glossy chestnut Go bowl filled with glowing pearl-white shell stones (foreground!)
    drawChestnutBowl(43, 44, 15.2, 13.8, "white", shimmerX);

    // Slightly levitating/lifted domed wooden lid hovering gracefully above right white-stone bowl!
    drawChestnutLid(45, 31 - lidLift, 14.0, 6.2, lidTilt);

    // Glossy shell glint sparkles dancing on the gleaming white Go stones
    const sp1 = Math.sin(ph * 2 + 0.5) * 0.5 + 0.5;
    const sp2 = Math.sin(ph * 2 + 3.0) * 0.5 + 0.5;
    if (sp1 > 0.35) drawSparkle(41, 36, 1 + Math.round(sp1 * 2.2), C.glint);
    if (sp2 > 0.45) drawSparkle(49, 39, 1 + Math.round((sp2 - 0.3) * 2.2), C.p3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    drawScene(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return go_stone_bowls_16bit;
},
function(){
const capsule_coffee_pod_machine_16bit = (() => {
  // 小カプセルを落とす濃縮珈琲抽出機 12fps・48コマ
  const N = 68;
  const PERIOD = 48;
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
    K: rgb("#24151e"),
    // Glossy enamel crimson-red curved machine body
    r0: rgb("#59101f"), r1: rgb("#941b2c"), r2: rgb("#cf2d38"), r3: rgb("#f25a52"), r4: rgb("#ff9c8a"), r5: rgb("#ffd1c7"),
    // Matte charcoal backing, drip grille & tank
    d0: rgb("#1d1e2b"), d1: rgb("#323447"), d2: rgb("#4c516b"), d3: rgb("#707794"),
    // Chrome silver lever & spout
    m0: rgb("#6d778f"), m1: rgb("#a4b0c7"), m2: rgb("#d8e2f0"), m3: rgb("#f5f9ff"),
    // Small white ceramic demitasse coffee cup
    c0: rgb("#9ea8bd"), c1: rgb("#cad3e3"), c2: rgb("#ebf0f7"), W: rgb("#fffefd"),
    // Rich dark espresso & warm golden crema
    cf0: rgb("#2b140c"), cf1: rgb("#542814"), cf2: rgb("#8c4820"), cf3: rgb("#cc7d3d"),
    // Copper-gold coffee pod capsule
    pd0: rgb("#6e3d14"), pd1: rgb("#b87228"), pd2: rgb("#ebad4b"), pd3: rgb("#ffe194"),
    // Soft white rising steam
    st0: rgb("#b5afc4"), st1: rgb("#e6e3f0"),
    led: rgb("#6ef0a4")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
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
    let y0 = N, y1 = 0;
    for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }

  function drawSteam(baseX, baseY, h, ph, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const u = k / h;
        const cyc = (u - ph + 10) % 1;
        if (cyc > 0.78) continue;
        const sx = baseX + Math.sin(u * 6.0 - ph * Math.PI * 2 + seed) * 1.9;
        const sy = baseY - k;
        const col = u < 0.45 ? C.W : C.st1;
        px(sx, sy, col);
        if (k < h - 4) px(sx + 1, sy, C.W);
      }
    }, C.st0);
  }

  function drawScene(t) {
    const ph = t / PERIOD;
    const wave = Math.sin(ph * Math.PI * 2);

    // Subtle rising lever & dropping mini coffee pod cycle
    const leverDip = wave * 1.2;

    // Translucent dark rear water reservoir block behind machine
    part(() => {
      poly([[37, 17], [51, 17], [53, 52], [38, 52]], (x, y) => {
        if (x < 40) return C.d3;
        if (y < 23) return C.d2;
        return x > 49 ? C.d0 : C.d1;
      });
      // Water level gleam line inside tank
      poly([[40, 26], [51, 26], [51, 28], [40, 28]], C.m1);
    });

    // Lower matte black drip tray base platform extending left under cup
    part(() => {
      poly([[11, 51], [52, 51], [54, 57], [13, 57]], (x, y) => {
        if (y === 51) return C.m2;
        if (y === 52) return C.m0;
        return y <= 54 ? C.d2 : C.d0;
      });
      // Silver slotted drip grille on top of tray under cup
      poly([[13, 51], [35, 51], [35, 53], [13, 53]], (x) => ((x % 3 === 0) ? C.d0 : C.m2));
    });

    // Glossy curved C-shaped crimson-red capsule machine chassis!
    part(() => {
      // Curved upright spine column
      poly([[31, 16], [42, 16], [45, 52], [30, 52]], (x, y) => {
        if (x < 34) return C.r4;
        if (x < 38) return C.r3;
        if (x > 42 || y > 48) return C.r0;
        return C.r2;
      });
      // Prominent overhanging rounded red brew head projecting left above cup!
      poly([[15, 16], [40, 16], [40, 29], [16, 29]], (x, y) => {
        if (y <= 18) return x < 30 ? C.r4 : C.r3;
        if (y >= 27) return C.r0;
        if (x < 19) return C.r4;
        if (x < 28) return C.r3;
        return C.r2;
      });
      // Smooth rounded crimson nose curve on front left
      ell(17, 22.5, 4.5, 6.4, (u, v) => {
        if (u < -0.25 && v < 0.0) return C.r5;
        if (u < 0.1 && v < 0.35) return C.r4;
        if (v > 0.5) return C.r0;
        return C.r3;
      });
      // Crisp curved enamel specular ribbon along side
      for (let y = 19; y <= 26; y++) px(16, y, C.r5);
      // Small glossy red pod-hatch bezel & brew LED button on side
      px(35, 22, C.led);
      px(36, 22, C.W);
      // Lower curved red base flare accent
      poly([[30, 44], [46, 44], [47, 52], [30, 52]], (x) => (x < 35 ? C.r3 : x > 43 ? C.r0 : C.r1));
    });

    // Chrome hinged pod loading lever & tiny golden pod slot peeking at top!
    part(() => {
      // Recessed dark capsule slot hatch
      poly([[22, 13], [33, 13], [34, 16], [21, 16]], C.d0);
      // Tiny copper-gold coffee pod capsule nestled/dropping gently in slot!
      const podY = 12 + Math.max(0, Math.sin(ph * Math.PI * 2)) * 2;
      poly([[24, podY], [31, podY], [32, podY + 4], [23, podY + 4]], (x) => (x < 27 ? C.pd3 : x < 30 ? C.pd2 : C.pd1));
      // Sleek curved silver hinged chrome lever arm on top
      poly([[23, 10 + leverDip], [37, 11 + leverDip * 0.5], [38, 13.5], [22, 12.5 + leverDip]], (x, y) => {
        if (y < 11.5 + leverDip * 0.6) return C.m3;
        return x < 32 ? C.m2 : C.m0;
      });
    });

    // Black front coffee spout nozzle beneath the red head
    part(() => {
      poly([[19, 29], [25, 29], [24, 34], [20, 34]], (x) => (x < 22 ? C.m2 : C.d1));
      px(21, 34, C.d0); px(22, 34, C.d0);
    });

    // Flowing dark rich espresso stream pouring cleanly into white cup!
    part(() => {
      for (let y = 34; y <= 41; y++) {
        const ripple = ((y + Math.floor(t * 0.8)) % 4 === 0);
        px(21, y, C.cf1);
        px(22, y, ripple ? C.cf3 : C.cf2);
        px(23, y, C.cf0);
      }
      // Animated tiny crema splatter bead where stream hits
      px(22 + Math.round(wave * 1.1), 40, C.cf3);
    }, C.cf0);

    // Small white ceramic espresso demitasse cup resting on drip tray
    part(() => {
      // Curved little handle on right side of cup
      for (let a = -1.3; a <= 1.3; a += 0.25) {
        px(28 + Math.cos(a) * 3.8, 45.5 + Math.sin(a) * 3.2, C.c2);
        px(28 + Math.cos(a) * 3.0, 45.5 + Math.sin(a) * 2.5, C.c0);
      }
      // Rounded white porcelain cup belly
      poly([[15, 41], [29, 41], [27, 51], [17, 51]], (x, y) => {
        if (x < 18) return C.W;
        if (x < 23) return C.c2;
        if (y > 49) return C.c0;
        return C.c1;
      });
      // Glossy rim oval & dark rich crema coffee surface inside!
      ell(22, 41, 7.0, 2.3, (u, v) => (v > 0.3 ? C.W : C.c1));
      ell(22, 41, 5.6, 1.7, (u, v) => {
        if (Math.hypot(u, v) < 0.45) return C.cf3;
        return v < 0 ? C.cf0 : C.cf2;
      });
    });

    // Cute spare metallic copper-gold espresso pod resting beside base on right!
    part(() => {
      poly([[47, 51], [54, 51], [55, 57], [46, 57]], (x, y) => {
        if (y === 51) return C.pd3;
        return x < 50 ? C.pd2 : x > 53 ? C.pd0 : C.pd1;
      });
      // Pod foil rim flange
      poly([[46, 56], [56, 56], [56, 57.5], [46, 57.5]], (x) => (x < 51 ? C.m2 : C.m0));
    });

    // Warm curling steam wisps drifting gently up from the espresso cup!
    drawSteam(18, 39, 13, ph, 0.2);
    drawSteam(26, 39, 14, (ph + 0.5) % 1, 1.8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    drawScene(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return capsule_coffee_pod_machine_16bit;
},
function(){
const calligraphy_ruling_pen_16bit = (() => {
  // 線の太さをネジで調える烏口製図ペン 12fps・48コマ
  const N = 68;
  const PERIOD = 48;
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
    K: rgb("#201724"),
    // Rich lacquered rosewood/walnut handle
    w0: rgb("#401d16"), w1: rgb("#6e3623"), w2: rgb("#a15532"), w3: rgb("#cf7e4a"), w4: rgb("#f0b07a"),
    // Precision silver spring-steel blades & ferrule collar
    m0: rgb("#4b566e"), m1: rgb("#7d8ca8"), m2: rgb("#b8c6de"), m3: rgb("#e6effa"), W: rgb("#fffefd"),
    // Small brass knurled adjustment thumbscrew
    b0: rgb("#6b4412"), b1: rgb("#ab7622"), b2: rgb("#e0b243"), b3: rgb("#ffe185"), b4: rgb("#fff5c2"),
    // Jewellike cobalt-blue ink droplet between blades
    i0: rgb("#133070"), i1: rgb("#2459bd"), i2: rgb("#4a95f5"), i3: rgb("#9cd6ff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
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

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2));
        const ex = x - (x0 + dx * t), ey = y - (y0 + dy * t);
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) {
          px(x, y, fn(t, ex / (r || 1), ey / (r || 1), x, y));
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }

  function drawSparkle(x, y, r, col) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      px(x, y, C.W);
      for (let k = 1; k <= r; k++) {
        px(x - k, y, k === r ? col : C.W);
        px(x + k, y, k === r ? col : C.W);
        px(x, y - k, k === r ? col : C.W);
        px(x, y + k, k === r ? col : C.W);
      }
    }, C.i0);
  }

  function drawScene(t) {
    const ph = t / PERIOD * Math.PI * 2;
    // Blades smoothly flex open and close slightly as the brass thumbscrew turns!
    const spread = 1.45 + Math.sin(ph) * 0.9;

    // Axis runs from upper-right wood tail (56, 11) down-left to ink nib (13, 54)
    const dirX = -0.7071, dirY = 0.7071;
    const nx = -dirY, ny = dirX; // perpendicular vector pointing down-right/up-left

    const posAt = (s, off = 0) => [56 + dirX * s + nx * off, 11 + dirY * s + ny * off];

    // 1. Slender tapered turned wooden handle (s = 0..32)
    part(() => {
      const [h0x, h0y] = posAt(0);
      const [h1x, h1y] = posAt(32);
      cap(h0x, h0y, h1x, h1y, 2.2, 3.6, (u, ex, ey) => {
        // Turned decorative wooden collar grooves near ferrule
        if (Math.abs(u - 0.80) < 0.04 || Math.abs(u - 0.89) < 0.035) return C.w0;
        const l = -0.6 * ex - 0.65 * ey + Math.sin(u * 14) * 0.05;
        if (l > 0.55) return C.w4;
        if (l > 0.22) return C.w3;
        if (l > -0.15) return C.w2;
        if (l > -0.45) return C.w1;
        return C.w0;
      });
      // Rounded glossy end cap highlight
      const [tx, ty] = posAt(0);
      ell(tx, ty, 2.4, 2.4, (u, v) => (u + v < 0 ? C.w4 : C.w1));
    });

    // 2. Knurled silver ferrule socket collar joining wooden handle to blades (s = 31..39)
    part(() => {
      const [f0x, f0y] = posAt(31);
      const [f1x, f1y] = posAt(39);
      cap(f0x, f0y, f1x, f1y, 3.8, 3.5, (u, ex, ey) => {
        const l = -0.6 * ex - 0.65 * ey;
        if (u > 0.2 && u < 0.5 && (Math.round(ex * 5) % 2 === 0)) return C.m0;
        if (l > 0.45) return C.W;
        if (l > 0.15) return C.m3;
        if (l > -0.25) return C.m2;
        return C.m1;
      });
    });

    // 3. Threaded brass shaft passing horizontally across blades (s = 46)
    const [scX, scY] = posAt(46);
    part(() => {
      const [t0x, t0y] = posAt(46, -5.8 - spread * 0.4);
      const [t1x, t1y] = posAt(46, 5.2 + spread * 0.4);
      cap(t0x, t0y, t1x, t1y, 1.3, 1.3, (u, ex, ey) => {
        // Fine helical thread stripes turning subtly!
        const thread = Math.sin(u * 26 + ph * 4) > 0;
        return thread ? C.b3 : C.b1;
      });
    });

    // 4. Upper & lower curved spring-steel silver ruling blades (s = 38..60)
    // Drawn separately with a clear hollow ink gap splitting them open!
    const drawBlade = (side) => {
      part(() => {
        for (let s = 38; s <= 60; s += 0.35) {
          const u = (s - 38) / 22;
          // Graceful leaf-shaped curved ruling blade profile bulging mid-length and meeting at nib!
          const bulge = Math.sin(u * Math.PI) * 2.1;
          const gap = (0.9 + u * (spread * 0.85)) * side;
          const off = side * bulge + gap;
          const [bx, by] = posAt(s, off);
          const thick = Math.max(0.55, 1.55 * (1 - u * 0.55));
          for (let dy = -Math.ceil(thick); dy <= Math.ceil(thick); dy++) {
            for (let dx = -Math.ceil(thick); dx <= Math.ceil(thick); dx++) {
              if (Math.hypot(dx, dy) > thick) continue;
              let col = C.m2;
              if (side < 0) {
                col = (dx + dy < -0.2) ? C.W : (u > 0.72 ? C.m1 : C.m3);
              } else {
                col = (dx + dy > 0.4) ? C.m0 : (u < 0.4 ? C.m2 : C.m1);
              }
              px(bx + dx, by + dy, col);
            }
          }
        }
      });
    };
    drawBlade(-1); // upper-left gleaming blade
    drawBlade(1);  // lower-right shadowed blade

    // 5. Luminous cobalt-blue ink jewel drop nestled right between the split steel blade tips!
    const [inkX, inkY] = posAt(58.5, 0);
    const inkR = 3.0 + (spread - 1.0) * 0.65;
    part(() => {
      ell(inkX, inkY, inkR, inkR * 1.05, (u, v) => {
        const d = Math.hypot(u, v);
        if (u < -0.2 && v < -0.2 && d < 0.65) return C.W;
        if (u + v < 0.05) return C.i3;
        if (d > 0.75 && u + v > 0.35) return C.i0;
        return u + v > 0.15 ? C.i1 : C.i2;
      });
      px(inkX - 1, inkY - 1, C.W);
      // Tiny ink reservoir sliver reaching slightly back up inside blade slot
      for (let s = 49; s <= 57; s += 0.7) {
        const [rx, ry] = posAt(s, 0);
        px(rx, ry, s > 53 ? C.i2 : C.i1);
      }
    }, C.i0);

    // 6. Prominent knurled round brass thumbscrew wheel head on the upper-left side of blades!
    const [knobX, knobY] = posAt(46, -6.5 - spread * 0.4);
    part(() => {
      ell(knobX, knobY, 4.2, 3.6, (u, v) => {
        const ang = Math.atan2(v, u);
        // Rotating knurled edge teeth showing screw adjustment spinning!
        const tooth = Math.sin(ang * 10 + ph * 4) > 0.2;
        if (Math.hypot(u, v) > 0.65) return tooth ? C.b4 : C.b0;
        if (u + v < -0.2) return C.b4;
        if (u + v < 0.25) return C.b3;
        return C.b2;
      });
      // Center brass cap pin
      px(knobX, knobY, C.b0);
    });
    // Tiny brass retaining nut dot on opposite lower-right blade flank
    const [nutX, nutY] = posAt(46, 5.4 + spread * 0.4);
    part(() => ell(nutX, nutY, 1.6, 1.6, (u, v) => (u + v < 0 ? C.b3 : C.b1)));

    // Crisp glints near the wet cobalt-blue ink drop and turning brass screw (clear of the nib!)
    const sp1 = Math.sin(ph * 2) * 0.5 + 0.5;
    if (sp1 > 0.35) drawSparkle(inkX - 6, inkY + 6, 1 + Math.round((sp1 - 0.2) * 1.6), C.i3);
    const sp2 = Math.sin(ph * 2 + 2.8) * 0.5 + 0.5;
    if (sp2 > 0.5) drawSparkle(knobX - 5, knobY - 4, 1 + Math.round((sp2 - 0.4) * 1.8), C.b4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    drawScene(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return calligraphy_ruling_pen_16bit;
},
function(){
const valet_suit_stand_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#231420"),
    W: c32("#fffdf6"),
    // Mahogany wood ramp (deep espresso to glossy cherry sheen)
    m0: c32("#361312"), m1: c32("#541e18"), m2: c32("#762c20"),
    m3: c32("#9c3e2a"), m4: c32("#c25838"), m5: c32("#de7e56"),
    m6: c32("#f2a880"),
    // Brass & gold ramp
    g0: c32("#5e3d10"), g1: c32("#966518"), g2: c32("#cc9428"),
    g3: c32("#f2c648"), g4: c32("#ffe780"), g5: c32("#fff8d0"),
    // Velvet tray liner (deep forest teal-green)
    v0: c32("#16302a"), v1: c32("#20493f"), v2: c32("#2e6656"), v3: c32("#428470"),
    // Tailored charcoal-navy trousers
    p0: c32("#1c2030"), p1: c32("#2a3146"), p2: c32("#3e4862"),
    p3: c32("#576482"), p4: c32("#7483a2"),
    // Watch dial & silk tie accent
    d0: c32("#c8c6d4"), d1: c32("#eceaf2"), d2: c32("#ffffff"),
    t0: c32("#5c1224"), t1: c32("#8f1e36"), t2: c32("#bd344c"), t3: c32("#df5c6e")
  };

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
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const val = typeof fn === "function" ? fn(x, y) : fn;
        if (val) px(x, y, val);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 99, hi = -99;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const val = typeof fn === "function" ? fn(x, y) : fn;
          if (val) px(x, y, val);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, col = C.W, rim = C.g3) {
    if (r <= 0) return;
    px(x, y, col);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? rim : col;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }
  function woodShade(x, y, sh) {
    const grain = ((Math.sin((x * 0.22) + (y * 0.08)) + 1) * 0.5) * 0.25;
    const gloss = Math.exp(-Math.pow((x + y * 0.55 - sh) / 5.5, 2));
    return { grain, gloss };
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const sh = 18 + 46 * (0.5 - 0.5 * Math.cos(ph));
    const sh2 = 24 + 42 * (0.5 + 0.5 * Math.sin(ph));

    // Pedestal rear foot
    part(() => {
      poly([[22, 57], [46, 57], [51, 61], [17, 61]], (x, y) => {
        if (y >= 60) return C.m0;
        if (x < 25) return C.m3;
        return x > 43 ? C.m1 : C.m2;
      });
    });

    // Arched mahogany front legs & plinth base
    part(() => {
      poly([[31, 47], [37, 47], [39, 55], [52, 59], [53, 62], [44, 62], [35, 57], [33, 57], [24, 62], [15, 62], [16, 59], [29, 55]], (x, y) => {
        const w = woodShade(x, y, sh);
        if (y >= 61) return C.m0;
        if (y <= 57 && x >= 31 && x <= 35) return w.gloss > 0.5 ? C.m5 : C.m3;
        const d = Math.abs(x - 34);
        if (d < 4 && y < 56) return x < 34 ? C.m3 : C.m1;
        if (y === 59 || (x < 30 && y === 58)) return C.m4;
        if (w.gloss > 0.65 && y < 60) return C.m5;
        return x < 34 ? C.m2 : C.m1;
      });
      // Brass leveling feet caps
      rect(15, 61, 4, 2, C.g2); px(16, 61, C.g4);
      rect(49, 61, 4, 2, C.g2); px(50, 61, C.g4);
      rect(28, 56, 12, 2, C.m1); rect(30, 56, 8, 1, C.m3);
    });

    // Central turned mahogany column
    part(() => {
      rect(31, 14, 6, 36, (x, y) => {
        const dx = x - 33.5;
        const { gloss } = woodShade(x, y, sh2);
        if (gloss > 0.72 && dx < 1) return C.m6;
        if (dx < -1.5) return C.m4;
        if (dx < -0.5) return C.m5;
        if (dx < 0.8) return C.m3;
        if (dx < 1.8) return C.m2;
        return C.m1;
      });
      // Lathe-turned collars
      for (const cy of [20, 32, 47]) {
        rect(29, cy, 10, 2, C.m3);
        rect(30, cy, 6, 1, C.m5);
        rect(29, cy + 2, 10, 1, C.m0);
      }
      // Brass decorative rings
      rect(30, 23, 8, 1, C.g3); px(31, 23, C.g5); px(36, 23, C.g1);
      rect(30, 49, 8, 1, C.g3); px(31, 49, C.g5); px(36, 49, C.g1);
    });

    // Lower trouser bar (brass-capped horizontal rail)
    part(() => {
      rect(17, 36, 34, 3, (x, y) => {
        if (y === 36) return x < 34 ? C.m5 : C.m4;
        if (y === 37) return x < 38 ? C.m3 : C.m2;
        return C.m1;
      });
      // Brass bar finials
      oval(16, 37, 2.2, 2.2, (x, y) => (x < 16 && y < 37) ? C.g5 : (y > 38 ? C.g0 : C.g2));
      oval(52, 37, 2.2, 2.2, (x, y) => (x < 52 && y < 37) ? C.g4 : (y > 38 ? C.g0 : C.g2));
    });

    // Tailored charcoal-navy trousers neatly draped over lower bar (sleeker tapered pleats)
    part(() => {
      poly([[22, 35], [43, 35], [43, 50], [40, 52], [35, 52], [32.5, 48], [30, 52], [25, 52], [22, 50]], (x, y) => {
        if (y === 35) return x < 34 ? C.p4 : C.p3;
        if (y === 36) return C.p3;
        if (y >= 49) return y === 51 ? C.p0 : C.p1;
        // Pressed trouser center creases & deep split shadow
        if (Math.abs(x - 27) < 0.7 || Math.abs(x - 38) < 0.7) return C.p4;
        if (x === 32 || x === 33) return C.p0;
        if (y === 41 || y === 45) return x < 32 ? C.p2 : C.p1;
        if (x < 24 || x > 41) return C.p1;
        return x < 32 ? C.p2 : C.p1;
      });
      // Neatly turned cuff hems
      rect(23, 49, 8, 2, C.p1); rect(24, 49, 6, 1, C.p3);
      rect(34, 49, 8, 2, C.p1); rect(35, 49, 6, 1, C.p3);
      seg(22, 35, 42, 35, C.p4);
    });

    // Subtle hanging burgundy silk necktie tucked on right side of trouser bar
    part(() => {
      poly([[46, 35], [48, 35], [49, 46], [47, 49], [45, 46]], (x, y) => {
        if (x === 46 && y < 45) return C.t3;
        if (x === 47) return (y % 4 === 0) ? C.g3 : C.t2;
        return y > 46 ? C.t0 : C.t1;
      });
    });

    // Small mahogany accessory tray (mid-level)
    part(() => {
      // Side brackets under tray
      poly([[22, 31], [31, 31], [31, 34]], C.m1);
      poly([[46, 31], [37, 31], [37, 34]], C.m0);
      // Outer wooden tray rim
      poly([[19, 25], [49, 25], [47, 31], [21, 31]], (x, y) => {
        const w = woodShade(x, y, sh);
        if (y === 30) return C.m0;
        if (y === 29) return w.gloss > 0.6 ? C.m4 : C.m2;
        if (y === 25) return w.gloss > 0.5 ? C.m6 : C.m5;
        return x < 34 ? C.m3 : C.m2;
      });
      // Recessed emerald velvet liner inside tray
      poly([[22, 26], [46, 26], [45, 28], [23, 28]], (x, y) => {
        return y === 26 ? C.v0 : ((x + y) % 3 === 0 ? C.v2 : C.v1);
      });
      // Specular gleam line across tray front rim
      const gx = Math.round(22 + 22 * (0.5 - 0.5 * Math.cos(ph)));
      rect(gx, 29, 3, 1, C.m6);
    });

    // Golden pocket watch resting proudly in the velvet tray + delicate chain
    part(() => {
      // Fine gold fob chain drooping over front rim of tray
      const chain = [[26, 28], [24, 30], [24, 33], [27, 35], [30, 33], [30, 29]];
      for (let i = 1; i < chain.length; i++) {
        seg(chain[i - 1][0], chain[i - 1][1], chain[i][0], chain[i][1], i % 2 ? C.g3 : C.g2);
      }
      px(27, 35, C.g4);
      // Pocket watch body leaning up against back wall of tray
      oval(28, 25, 4.4, 3.8, (x, y) => {
        const dx = x - 28, dy = y - 25;
        if (dx * dx + dy * dy > 15) return C.g1;
        return (dx < -1 && dy < -1) ? C.g5 : ((dy > 2) ? C.g1 : C.g3);
      });
      // Crown knob & bow loop
      rect(27, 20, 2, 2, C.g4);
      px(26, 20, C.g2); px(29, 20, C.g2);
      // Crisp white dial face with tiny clock hands
      oval(28, 25, 2.7, 2.3, (x, y) => (y < 25 ? C.d2 : C.d1));
      px(28, 25, C.K);
      px(28, 24, C.K);
      px(29, 25, C.K);
      // Gold glint shift on crystal
      const wg = Math.floor(f / 12) % 4;
      if (wg === 0 || wg === 1) px(26, 23, C.W);
      if (wg === 2) px(29, 23, C.W);
      // Tiny brass cufflinks on the right side of the tray
      oval(40, 26, 1.5, 1.2, C.g3); px(39, 25, C.g5);
      oval(43, 27, 1.3, 1.1, C.g2); px(42, 26, C.g4);
    });

    // Contoured glossy mahogany shoulder hanger bar at top
    part(() => {
      // Sculpted coat-hanger wing silhouette
      const wing = [
        [34, 7], [40, 8], [48, 12], [55, 17], [56, 20],
        [52, 21], [44, 17], [38, 15], [30, 15], [24, 17],
        [16, 21], [12, 20], [13, 17], [20, 12], [28, 8]
      ];
      poly(wing, (x, y) => {
        const w = woodShade(x, y, sh);
        // Bottom shadow bevel
        const topY = 7.5 + Math.pow(Math.abs(x - 34) / 21, 1.35) * 10.5;
        const rel = y - topY;
        if (rel < 1.3) return w.gloss > 0.45 ? C.m6 : C.m5;
        if (rel < 3.0) return w.gloss > 0.55 ? C.m5 : C.m4;
        if (rel < 4.6) return w.grain > 0.14 ? C.m3 : C.m2;
        return C.m1;
      });
      // Rounded polished wood shoulder caps
      oval(14, 19, 2.8, 2.2, (x, y) => (y < 19 && x < 15) ? C.m5 : (y > 20 ? C.m0 : C.m3));
      oval(54, 19, 2.8, 2.2, (x, y) => (y < 19 && x < 54) ? C.m4 : (y > 20 ? C.m0 : C.m2));
      // Top center brass coat knob & finial
      oval(34, 7, 2.5, 2.2, (x, y) => (x < 34 && y < 7) ? C.g5 : (y > 8 ? C.g0 : C.g3));
      rect(32, 9, 4, 2, C.g2); px(33, 9, C.g4);
      // Soft sweeping gloss ribbon along hanger arch
      const sx = Math.round(16 + 35 * (0.5 - 0.5 * Math.cos(ph)));
      const sy = Math.round(8.5 + Math.pow(Math.abs(sx - 34) / 21, 1.35) * 10.5);
      seg(Math.max(15, sx - 2), sy, Math.min(52, sx + 2), Math.round(8.5 + Math.pow(Math.abs(Math.min(52, sx + 2) - 34) / 21, 1.35) * 10.5), C.W);
    });

    // Subtle brass sparkle on pocket watch & mahogany hanger peak
    const s1 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((f + 4) % 48) / 6)];
    if (s1 > 0) star(25, 22, s1 - 1, C.W, C.g4);
    const s2 = [0, 1, 2, 2, 1, 0, 0, 0][Math.floor(((f + 26) % 48) / 6)];
    if (s2 > 0) star(36, 6, s2 - 1, C.W, C.g4);
    // Floor grounding line shadow under feet
    seg(19, 62, 48, 62, C.m0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return valet_suit_stand_16bit;
},
function(){
const photo_enlarger_darkroom_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#1e1624"),
    W: c32("#fffefd"),
    // Warm walnut wooden baseboard
    w0: c32("#3d2218"), w1: c32("#633822"), w2: c32("#8c5230"),
    w3: c32("#b57242"), w4: c32("#d49662"),
    // Matte dark steel column & head
    s0: c32("#1b1f2c"), s1: c32("#2a3142"), s2: c32("#404a62"),
    s3: c32("#5c6882"), s4: c32("#7e8ca6"),
    // Chrome knobs & rail
    c0: c32("#525d72"), c1: c32("#8d9ab2"), c2: c32("#c6d1e4"), c3: c32("#f0f5ff"),
    // Rubber bellows
    b0: c32("#14151e"), b1: c32("#282938"), b2: c32("#44465c"),
    // Red safelight ramp
    r0: c32("#681422"), r1: c32("#a81e2c"), r2: c32("#df3c3a"),
    r3: c32("#ff7056"), r4: c32("#ffb69c"),
    // Warm white exposure ramp
    e0: c32("#bfa05a"), e1: c32("#e4c878"), e2: c32("#ffea9e"),
    e3: c32("#fff6cf"), e4: c32("#ffffff"),
    // Easel photo print paper tones
    p0: c32("#8c8898"), p1: c32("#c6c4d0"), p2: c32("#eceaf2"),
    pr0: c32("#9c4448"), pr1: c32("#d97672"), pr2: c32("#ffbfb2"),
    pe0: c32("#b8a880"), pe1: c32("#efe6c4"), pe2: c32("#fffef0"),
    // Latent photo mountains on paper
    m0: c32("#686478"), m1: c32("#7c4048"), m2: c32("#9c8d70")
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return BAYER[((y & 3) << 2) | (x & 3)] / 16; }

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
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof c === "function" ? c(x + i, y + j) : c;
      if (v) px(x + i, y + j, v);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const val = typeof fn === "function" ? fn(x, y) : fn;
        if (val) px(x, y, val);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 99, hi = -99;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const val = typeof fn === "function" ? fn(x, y) : fn;
          if (val) px(x, y, val);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function scene(f) {
    // 48-frame cycle: 0..23 warm white exposure, 24..47 red safelight
    const wave = Math.sin((f / 48) * Math.PI * 2);
    const whitePhase = f < 24;
    const intensity = Math.abs(wave); // smooth glow pulsing
    const beamStrength = 0.25 + 0.75 * intensity;

    // 1. Thick wooden baseboard (3/4 perspective)
    part(() => {
      // Top surface
      poly([[15, 48], [55, 48], [59, 57], [9, 57]], (x, y) => {
        const grain = ((x + y * 5) % 9 === 0) ? 1 : 0;
        if (y === 48) return C.w4;
        if (y > 54) return grain ? C.w1 : C.w2;
        return grain ? C.w2 : C.w3;
      });
      // Front beveled edge
      poly([[9, 57], [59, 57], [59, 61], [9, 61]], (x, y) => {
        if (y === 57) return C.w3;
        if (y === 60) return C.w0;
        return ((x * 3 + y) % 11 === 0) ? C.w0 : C.w1;
      });
      // Rubber feet pads
      rect(11, 61, 5, 1, C.s0);
      rect(52, 61, 5, 1, C.s0);
    });

    // 2. Easel print paper & metal blades on baseboard
    part(() => {
      // Outer black easel frame
      poly([[17, 50], [41, 50], [43, 56], [14, 56]], C.s1);
      // Photo paper lit by exposure or red safelight
      poly([[19, 51], [39, 51], [41, 55], [16, 55]], (x, y) => {
        // Subtle mountain latent photo emerging in center
        const peak1 = y >= 53 - Math.max(0, 2 - Math.abs(x - 26) * 0.45);
        const peak2 = y >= 54 - Math.max(0, 1.5 - Math.abs(x - 32) * 0.4);
        const dist = Math.hypot((x - 28.5) * 0.65, (y - 53) * 1.8);
        if (whitePhase) {
          if (peak1 || peak2) return beamStrength > 0.5 ? C.m2 : C.m0;
          return dist < 4.5 + beamStrength * 3 ? C.pe2 : C.pe1;
        } else {
          if (peak1 || peak2) return C.m1;
          return dist < 4.0 + beamStrength * 2.5 ? C.pr2 : C.pr1;
        }
      });
      // Crisp silver masking blades
      seg(18, 50, 40, 50, C.c2);
      seg(16, 55, 41, 55, C.c1);
    });

    // 3. Diagonal steel column base flange + tilted vertical girder pillar
    part(() => {
      // Mounting flange bolted to wooden baseboard
      poly([[42, 47], [54, 47], [55, 53], [43, 53]], (x, y) => y === 47 ? C.s3 : (y >= 52 ? C.s0 : C.s1));
      px(45, 50, C.c2); px(52, 50, C.c2);
      // Main slanted upright girder column rising to top-right
      poly([[46, 7], [52, 7], [50, 49], [44, 49]], (x, y) => {
        const rx = x - (46 + (y - 7) * (-2 / 42));
        if (rx < 1.3) return C.s3;
        if (rx < 2.6) return C.s2;
        if (rx < 4.2) return C.s1;
        return C.s0;
      });
      // Silver rack-and-pinion gear teeth down left front side
      for (let y = 9; y <= 46; y += 3) {
        const gx = Math.round(45 + (y - 7) * (-2 / 42));
        px(gx, y, C.c2);
        px(gx + 1, y + 1, C.c0);
      }
      // Top column cap
      rect(45, 6, 8, 2, C.s2);
      rect(46, 6, 5, 1, C.s4);
    });

    // 4. Cantilevered arm & carriage clamp bracket
    part(() => {
      // Clamp sleeve gripping column
      rect(42, 16, 11, 8, (x, y) => y === 16 ? C.s4 : (x > 50 ? C.s0 : C.s2));
      // Angled twin structural support arms reaching left to head
      poly([[34, 16], [44, 17], [44, 21], [34, 20]], (x, y) => y <= 17 ? C.s3 : (y >= 20 ? C.s0 : C.s2));
      poly([[35, 22], [43, 21], [43, 24], [35, 25]], (x, y) => y === 22 ? C.s2 : C.s0);
      // Chrome height-locking crank knob on right
      oval(55, 20, 2.5, 2.5, (x, y) => (x < 55 && y < 20) ? C.c3 : (y > 21 ? C.c0 : C.c2));
      px(55, 20, C.s0);
      // Lower chrome focus knob
      oval(40, 27, 2.1, 2.1, (x, y) => (x < 40 && y < 27) ? C.c3 : (y > 28 ? C.c0 : C.c2));
      seg(36, 26, 38, 26, C.c2);
    });

    // 5. Enlarger light cone (crisp opaque retro 16bit dithered rays — NO alpha!)
    const coneTop = 31, coneBot = 52;
    for (let y = coneTop; y <= coneBot; y++) {
      const t = (y - coneTop) / (coneBot - coneTop);
      const halfW = 2.6 + t * 10.5;
      const cx = 28.5;
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
        const edgeDist = Math.abs(x - cx) / halfW;
        // Skip outside cone slightly with dynamic shimmer dither
        const b = bayer(x + (f & 1), y);
        const keep = edgeDist < 0.62 || (edgeDist < 0.98 && b < (1.0 - edgeDist) * 2.2 * (0.45 + beamStrength * 0.55));
        if (!keep) continue;
        // Leave photo easel center visible through dither lattice
        if (y >= 49 && b > 0.35 + beamStrength * 0.45) continue;
        const ray = Math.abs((x - cx) / (halfW + 0.5));
        if (whitePhase) {
          if (ray < 0.25 && beamStrength > 0.35) px(x, y, C.e4);
          else if (ray < 0.58) px(x, y, b < 0.45 ? C.e3 : C.e2);
          else px(x, y, b < 0.5 ? C.e1 : C.e0);
        } else {
          if (ray < 0.25 && beamStrength > 0.35) px(x, y, C.r4);
          else if (ray < 0.58) px(x, y, b < 0.45 ? C.r3 : C.r2);
          else px(x, y, b < 0.5 ? C.r1 : C.r0);
        }
      }
    }

    // 6. Enlarger Head: Domed lamp house, negative carrier, bellows, lens & red filter
    part(() => {
      // Top domed lamp house with cooling vents
      poly([[22, 11], [35, 11], [38, 17], [19, 17]], (x, y) => {
        if (x < 24) return C.s3;
        if (x < 29) return C.s2;
        if (x < 34) return C.s1;
        return C.s0;
      });
      oval(28.5, 11, 6.5, 3.8, (x, y) => {
        if (y < 9 && x < 29) return C.s4;
        if (x < 27) return C.s3;
        if (x > 32) return C.s0;
        return C.s2;
      });
      // Lamp house cooling louver slits (glowing faintly!)
      const slitCol = whitePhase ? (beamStrength > 0.45 ? C.e3 : C.e1) : (beamStrength > 0.45 ? C.r3 : C.r1);
      for (const vy of [12, 14, 16]) {
        rect(22, vy, 13, 1, slitCol);
      }
      // Lamp housing specular highlight
      seg(21, 13, 21, 16, C.c2);

      // Horizontal negative carrier stage with glowing film edge
      rect(18, 18, 21, 3, (x, y) => y === 18 ? C.c1 : (y === 20 ? C.s0 : C.s1));
      // Tiny film strip edge peeking out left
      rect(14, 19, 4, 2, C.s0);
      px(15, 19, C.w3); px(17, 19, C.w3);
      // Glowing slit right inside negative carrier
      rect(22, 19, 13, 1, whitePhase ? C.e4 : C.r3);

      // Ribbed accordion bellows (蛇腹)
      for (let i = 0; i < 4; i++) {
        const y = 21 + i * 2;
        const inset = i === 0 || i === 3 ? 0 : 1;
        rect(22 + inset, y, 13 - inset * 2, 1, i % 2 === 0 ? C.b2 : C.b1);
        rect(23 + inset, y + 1, 11 - inset * 2, 1, C.b0);
        // Highlight ridge on left pleats
        px(23 + inset, y, C.s3);
      }

      // Chrome enlarger lens barrel & glowing bottom glass element
      rect(25, 29, 7, 3, (x, y) => {
        if (x === 26) return C.c3;
        if (x <= 28) return C.c2;
        if (x <= 30) return C.c1;
        return C.c0;
      });
      // Bottom glowing lens face
      rect(26, 31, 5, 1, whitePhase ? C.e4 : C.r4);
    });

    // 7. Swing-out red safelight filter disc (swings under lens on red phase!)
    part(() => {
      const sw = whitePhase ? 0 : 1;
      const fx = sw ? 28.5 : 19;
      const fy = sw ? 32.5 : 29;
      // Thin swing arm connecting filter frame to lens housing
      seg(25, 29, fx - (sw ? 2 : 0), fy, C.c1);
      oval(fx, fy, sw ? 4.0 : 2.6, sw ? 1.6 : 2.6, (x, y) => {
        if (x < fx && y <= fy) return C.r4;
        if (y > fy) return C.r1;
        return C.r2;
      });
    }, C.r0);

    // Subtle sparkle on glowing white exposure peak
    if (whitePhase && intensity > 0.65) {
      px(28, 32, C.W); px(29, 32, C.W);
      px(22, 11, C.W);
    }
    // Red pulsing pilot dot on column base
    px(48, 49, whitePhase ? C.e3 : C.r3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return photo_enlarger_darkroom_16bit;
},
function(){
const doppler_wave_rings_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#181a30"),
    W: c32("#ffffff"),
    // Wave ring shades (deep sapphire rear -> electric cyan compressed front)
    b0: c32("#1c2b5c"),
    b1: c32("#264ea0"),
    b2: c32("#2e7ce0"),
    b3: c32("#4ec4ff"),
    b4: c32("#9ceeff"),
    b5: c32("#dffcff"),
    // Moving red emitter sphere
    r0: c32("#661224"),
    r1: c32("#a81e30"),
    r2: c32("#dc383c"),
    r3: c32("#ff745c"),
    r4: c32("#ffbe9a"),
    // Direction arrow & axis dots
    a0: c32("#6e1828"),
    a1: c32("#e84848"),
    a2: c32("#ffab8c"),
    d0: c32("#3b528c"),
    d1: c32("#6c8cd4")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    main[y * N + x] = c;
  }
  function putSafe(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    main[y * N + x] = c;
  }

  function drawRing(cx, cy, r, age) {
    // age in [0, 1]: 0 is newborn near source, 1 is widest fading outer ring
    if (r < 2.2) return;
    const steps = Math.max(28, Math.ceil(r * 7.8));
    const outerFade = age > 0.86;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      if (outerFade && (i % 2 === 1)) continue;
      // Front side (cos(a) > 0, bunched up ahead of moving ball) glows brighter cyan-white
      const front = ca * 0.5 + 0.5;
      let core;
      if (age < 0.25) {
        core = front > 0.52 ? C.b5 : C.b4;
      } else if (age < 0.58) {
        core = front > 0.62 ? C.b4 : (front > 0.28 ? C.b3 : C.b2);
      } else {
        core = front > 0.68 ? C.b3 : (front > 0.34 ? C.b2 : C.b1);
      }
      if (front > 0.88 && age < 0.5 && (i % 5 === 0)) core = C.W;

      const xMid = cx + ca * r;
      const yMid = cy + sa * r;
      putSafe(xMid, yMid, core);
      if (age < 0.7) {
        putSafe(xMid + ca * 0.65, yMid + sa * 0.65, front > 0.4 ? core : C.b2);
      }
    }
  }

  function outlineAll() {
    const src = main.slice();
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          const n = src[i - 1] || src[i + 1] || src[i - N] || src[i + N];
          main[i] = (n === C.r2 || n === C.r1 || n === C.r3 || n === C.a1 || n === C.a2) ? C.K : C.b0;
        }
      }
    }
  }

  function scene(f) {
    // 36-frame smooth loop: waves emit continuously with clean spacing & ~84% occ
    const numRings = 5;
    const cycle = (f % 36) / 36;
    const srcX = 46, srcY = 34;
    const driftSpeed = 16.2; // past emission centers drift left
    const maxR = 20.8;       // keeps total width neatly inside x=7..60 (occ ~ 82-85%)

    // Draw oldest (outermost) to newest (innermost) rings
    for (let k = numRings - 1; k >= 0; k--) {
      const age = ((k + (cycle * numRings) % 1) / numRings);
      // Adjust exact continuous ring shift: each ring moves left as it expands
      const r = 3.2 + age * maxR;
      const cx = srcX - age * driftSpeed;
      // Right edge = cx + r = 48 + 3.2 + age * 6.0 (strictly compressed!)
      // Left edge  = cx - r = 48 - 3.2 - age * 45.0 (widely spaced!)
      // Clamp max reach tightly at x=5..60
      if (cx - r >= 4.2 && cx + r <= 63.2 && srcY - r >= 4.2 && srcY + r <= 63.2) {
        drawRing(cx, srcY, r, age);
      } else {
        drawRing(Math.max(5 + r * 0.0, cx), srcY, r, age);
      }
    }

    // Subtle trail axis dots showing past emission positions behind the moving source
    for (let d = 1; d <= 5; d++) {
      const age = ((d - 1) + (cycle * numRings) % 1) / numRings;
      const tx = Math.round(srcX - age * driftSpeed);
      if (tx >= 9 && tx < srcX - 5) {
        px(tx, srcY, d % 2 ? C.d1 : C.d0);
        px(tx, srcY - 1, C.b0);
      }
    }

    // Crisp velocity arrow pointing right from the moving red emitter
    const arrowBob = Math.round(Math.sin((f / 36) * Math.PI * 2) * 1);
    const ax = 52 + (arrowBob > 0 ? 1 : 0);
    // Arrow shaft
    for (let x = 50; x <= ax + 2; x++) {
      px(x, srcY, C.a2);
      px(x, srcY - 1, C.a1);
      px(x, srcY + 1, C.a0);
    }
    // Arrowhead
    for (let dy = -3; dy <= 3; dy++) {
      const tipX = ax + 5 - Math.abs(dy);
      for (let x = ax + 2; x <= tipX; x++) {
        px(x, srcY + dy, dy < 0 ? C.a2 : (dy === 0 ? C.W : C.a1));
      }
    }

    // Small compressed-crest energy arcs hugging the tight leading side
    const pulse = (f % 18) < 9 ? 1 : 0;
    const fx = 50 + pulse;
    for (let dy = -4; dy <= 4; dy++) {
      if (Math.abs(dy) === 4 && !pulse) continue;
      px(fx + (Math.abs(dy) > 2 ? 0 : 1), srcY + dy, C.b5);
    }

    // Moving red emitting sphere (3D glossy shading + breathing pulse)
    const sr = 4.6 + 0.35 * Math.sin((f / 18) * Math.PI * 2);
    for (let y = Math.floor(srcY - sr - 1); y <= Math.ceil(srcY + sr + 1); y++) {
      for (let x = Math.floor(srcX - sr - 1); x <= Math.ceil(srcX + sr + 1); x++) {
        const dx = (x - srcX) / sr, dy = (y - srcY) / sr;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const nz = Math.sqrt(1 - d2);
        const lit = -0.45 * dx - 0.55 * dy + 0.7 * nz;
        let col = C.r0;
        if (lit > 0.85) col = C.W;
        else if (lit > 0.65) col = C.r4;
        else if (lit > 0.4) col = C.r3;
        else if (lit > 0.12) col = C.r2;
        else if (lit > -0.15) col = C.r1;
        px(x, y, col);
      }
    }

    outlineAll();
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return doppler_wave_rings_16bit;
},
function(){
const subway_ventilation_grate_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#201c2a"),
    W: c32("#ffffff"),
    // Sidewalk stone / granite curb ramp
    st0: c32("#3f4254"), st1: c32("#5b5f73"), st2: c32("#7a8096"),
    st3: c32("#9da4ba"), st4: c32("#c2c9dc"),
    // Cast-iron heavy grate ramp
    ir0: c32("#1e2230"), ir1: c32("#2f3548"), ir2: c32("#454d64"),
    ir3: c32("#626d88"), ir4: c32("#8b97b4"),
    // Dark subway shaft below
    ab0: c32("#0c0e18"), ab1: c32("#161b2c"), ab2: c32("#233048"),
    glow: c32("#3a5a78"), glow2: c32("#5c85a6"),
    // Updraft wind stream ribbons
    wi0: c32("#6c90b2"), wi1: c32("#b0dcf6"), wi2: c32("#e6f6ff"),
    // Single floating white leaf
    lf0: c32("#9096ad"), lf1: c32("#c2c8da"), lf2: c32("#e6eaf4"), lf3: c32("#ffffff"),
    // Subtle moss speck
    ms0: c32("#365938"), ms1: c32("#54854a")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = 99, hi = -99;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const val = typeof fn === "function" ? fn(x, y) : fn;
          if (val) px(x, y, val);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawWindRibbon(baseX, startY, height, phase, amp, col) {
    for (let k = 0; k < height; k++) {
      const t = k / height;
      const y = startY - k;
      if (y < 6) break;
      const progress = (t + phase) % 1;
      // Only show flowing dashes that move steadily upward
      if (progress < 0.12 || progress > 0.78) continue;
      const sway = Math.sin(k * 0.28 - phase * Math.PI * 2) * amp * (0.4 + 0.6 * t);
      const x = Math.round(baseX + sway);
      px(x, y, progress > 0.25 && progress < 0.65 ? C.W : col);
      px(x - 1, y, C.wi0);
      if (progress > 0.3 && progress < 0.58) px(x + 1, y, C.wi1);
    }
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. Thick isometric cobblestone sidewalk slab
    part(() => {
      // Top surface trapezoid
      poly([[15, 31], [53, 31], [61, 52], [7, 52]], (x, y) => {
        // Cobblestone tile grid in perspective
        const v = (y - 31) / 21;
        const row = Math.floor(v * 5);
        const shift = (row % 2) * 5;
        const u = ((x - 34) / (0.66 + v * 0.34)) + 34 + shift;
        const mortarH = ((y - 31) % 4 === 0);
        const mortarV = (Math.floor(u) % 10 === 0);
        const noise = ((x * 7 + y * 13) % 11 === 0);
        if (y === 31) return C.st4;
        if (y === 51) return C.st3;
        if (mortarH || mortarV) return C.st0;
        if (noise && y < 44) return C.st3;
        return ((x + row * 3) % 17 < 4) ? C.st1 : C.st2;
      });
      // Front vertical slab face (thick stone curb bevel)
      poly([[7, 52], [61, 52], [61, 59], [7, 59]], (x, y) => {
        if (y === 52) return C.st3;
        if (y === 58) return C.st0;
        if (x % 14 === 0) return C.st0;
        return ((x * 5 + y * 3) % 13 === 0) ? C.st2 : C.st1;
      });
      // Subtle moss specks in front stone joints
      px(14, 52, C.ms1); px(15, 52, C.ms0);
      px(52, 51, C.ms1); px(51, 52, C.ms0);
      // Lower shadow base
      poly([[8, 59], [60, 59], [59, 61], [9, 61]], C.ab1);
    });

    // 2. Heavy dark cast-iron ventilation grate recessed into sidewalk
    part(() => {
      // Heavy outer cast-iron collar frame
      poly([[18, 34], [50, 34], [56, 49], [12, 49]], (x, y) => {
        if (y === 34) return C.ir4;
        if (y === 48) return C.ir0;
        return ((x + y) % 5 === 0) ? C.ir2 : C.ir1;
      });
      // Dark underground shaft cavity + faint cool pulsing draft glow
      poly([[21, 36], [47, 36], [52, 47], [16, 47]], (x, y) => {
        if (y <= 37) return C.ab0;
        const glowBand = (y >= 41 && y <= 45) && Math.abs(x - 34) < (pulse > 0.45 ? 11 : 7);
        if (glowBand) return (x + f) % 4 === 0 ? C.glow2 : C.glow;
        return ((x + y) % 7 === 0) ? C.ab2 : C.ab1;
      });
      // Horizontal thick iron crossbars
      for (let i = 0; i < 3; i++) {
        const y = 39 + i * 3;
        const t = (y - 36) / 11;
        const xl = Math.round(21 - t * 5);
        const xr = Math.round(47 + t * 5);
        seg(xl, y, xr, y, C.ir3);
        seg(xl, y + 1, xr, y + 1, C.ir0);
      }
      // Vertical steel grating ribs (perspective fanning outward!)
      for (let s = 0; s <= 7; s++) {
        const tx = Math.round(22 + s * 3.45);
        const bx = Math.round(17 + s * 4.85);
        seg(tx, 36, bx, 47, C.ir2);
        seg(tx + 1, 36, bx + 1, 47, C.ir3);
      }
      // Heavy corner bolt rivets on iron frame
      const rivets = [[19, 35], [34, 35], [49, 35], [14, 48], [34, 48], [54, 48]];
      for (const [rx, ry] of rivets) {
        px(rx, ry, C.ir4);
        px(rx + 1, ry, C.ir0);
      }
    }, C.K);

    // 3. Updraft wind ribbons ascending from the grate slots (framed around the fluttering leaf)
    const p1 = (f / 48);
    drawWindRibbon(22, 42, 31, p1, 2.0, C.wi1);
    drawWindRibbon(34, 43, 18, (p1 + 0.33) % 1, 2.0, C.wi2);
    drawWindRibbon(45, 41, 29, (p1 + 0.66) % 1, 2.0, C.wi1);
    drawWindRibbon(28, 39, 17, (p1 + 0.5) % 1, 1.5, C.wi1);
    drawWindRibbon(40, 39, 18, (p1 + 0.17) % 1, 1.5, C.wi1);

    // 4. Tiny rising air-puff dots directly over grate slots
    for (let i = 0; i < 6; i++) {
      const k = ((f * 0.9 + i * 8) % 28);
      const px0 = 20 + ((i * 9) % 28) + Math.round(Math.sin(k * 0.4 + i) * 1.5);
      const py0 = Math.round(41 - k);
      if (py0 >= 9 && py0 <= 40) px(px0, py0, k < 14 ? C.wi2 : C.wi1);
    }

    // 5. Single white fallen leaf fluttering gracefully upward on the wind!
    const lcx = 34 + Math.sin(ph) * 6.0;
    const lcy = 18.0 + Math.cos(ph * 2) * 3.8;
    const tilt = -0.45 + Math.sin(ph) * 0.45;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);

    part(() => {
      // Unmistakable plump organic tilted white leaf silhouette with veins & curved stem
      for (let ly = -7; ly <= 7; ly++) {
        for (let lx = -6; lx <= 6; lx++) {
          const v = ly / 6.5;
          if (Math.abs(v) > 1.0) continue;
          const halfW = Math.sin(Math.pow((v + 1) * 0.5, 0.78) * Math.PI) * 5.2;
          if (Math.abs(lx) <= halfW) {
            const rx = lcx + lx * ca - ly * sa;
            const ry = lcy + lx * sa + ly * ca;
            let col = C.lf2;
            if (Math.abs(lx) < 0.55 && ly > -5) col = C.lf0; // crisp center midrib
            else if (lx < -0.5 && ly < 2) col = C.lf3;
            else if (lx > 0.52 * halfW || ly > 3.5) col = C.lf1;
            if ((ly === -2 || ly === 1 || ly === 3) && Math.abs(lx) < halfW * 0.68 && Math.abs(lx) > 0.7) col = C.lf1;
            px(rx, ry, col);
          }
        }
      }
      // Delicate curved petiole stem
      for (let s = 1; s <= 3; s++) {
        const lx = -s * 0.45, ly = 6.5 + s * 0.8;
        px(lcx + lx * ca - ly * sa, lcy + lx * sa + ly * ca, C.lf0);
      }
    }, C.K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return subway_ventilation_grate_16bit;
},
function(){
const glacier_blue_serac_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#18203c"),
    W: c32("#ffffff"),
    // Glacier ice crystal palette (deep abyssal blue -> bright icy white)
    i0: c32("#19305e"),
    i1: c32("#234a8a"),
    i2: c32("#2e6eb8"),
    i3: c32("#459ce0"),
    i4: c32("#76c8f4"),
    i5: c32("#b4ebff"),
    i6: c32("#e4f9ff"),
    // Compacted snow cap & deep crevasse shadow
    s0: c32("#a8ccee"), s1: c32("#d6efff"), s2: c32("#f4fcff"),
    cr: c32("#101e40")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = 99, hi = -99;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const val = typeof fn === "function" ? fn(x, y) : fn;
          if (val) px(x, y, val);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, col = C.W, rim = C.i5) {
    if (r <= 0) return;
    px(x, y, col);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? rim : col;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function spire(peakX, peakY, leftPts, rightPts, midPts, sheenBand, bright) {
    // Left sunlit crystal facet
    poly([[peakX, peakY], ...leftPts, ...midPts.slice().reverse()], (x, y) => {
      const band = Math.abs((x + y * 0.9) - sheenBand);
      if (band < 1.9) return C.W;
      if (band < 3.4) return C.i6;
      const t = (y - peakY) / 42;
      if (t < 0.28) return bright ? C.i6 : C.i5;
      if (t < 0.58) return bright ? C.i5 : C.i4;
      if (t < 0.82) return C.i3;
      return C.i2;
    });
    // Right shadowed translucent cobalt facet
    poly([[peakX, peakY], ...midPts, ...rightPts.slice().reverse()], (x, y) => {
      const band = Math.abs((x + y * 0.9) - sheenBand);
      if (band < 1.4 && y < 38) return C.i5;
      const t = (y - peakY) / 42;
      if (t < 0.24) return bright ? C.i4 : C.i3;
      if (t < 0.54) return C.i2;
      if (t < 0.82) return C.i1;
      return C.i0;
    });
    // Sharp sunlit ridge highlight down peak edge
    let prev = [peakX, peakY];
    for (const m of midPts) {
      seg(prev[0], prev[1], m[0], m[1], C.i6);
      prev = m;
    }
  }

  function scene(f) {
    // Sweeping cold sheen band traveling diagonally across the ice faces
    const ph = (f / 48);
    const sheen1 = 22 + ph * 86;
    const sheen2 = ((ph + 0.5) % 1) * 86 + 18;

    // 1. Rear jagged translucent glacier peaks
    part(() => {
      spire(22, 16, [[12, 46]], [[30, 44]], [[20, 45]], sheen2, false);
      spire(48, 18, [[38, 46]], [[57, 45]], [[45, 45]], sheen2 + 12, false);
    });

    // 2. Central towering hero serac tower
    part(() => {
      spire(31, 6, [[17, 49]], [[46, 48]], [[29, 25], [31, 49]], sheen1, true);
      // Secondary internal fracture facet line
      seg(29, 25, 21, 39, C.i5);
      seg(30, 26, 22, 40, C.i2);
      // Diagonal crystalline internal crack
      seg(32, 22, 39, 34, C.i3);
      seg(33, 22, 40, 34, C.cr);
    });

    // 3. Sharp flanking ice shards (left & right around crevasse)
    part(() => {
      spire(15, 26, [[9, 49]], [[24, 51]], [[16, 50]], sheen1 - 8, true);
      spire(45, 29, [[37, 50]], [[56, 49]], [[44, 50]], sheen2, true);
    });

    // 4. Small jagged foreground ice tooth splitting right of central crevasse
    part(() => {
      spire(25, 36, [[20, 52]], [[30, 52]], [[24, 52]], sheen1 + 4, true);
    });

    // 5. Isometric glacier terrain base block with deep blue crevasse!
    part(() => {
      // Top snow-crusted glacier shelf
      poly([[8, 47], [28, 44], [58, 46], [59, 51], [36, 56], [9, 52]], (x, y) => {
        if (Math.abs(x - 33) < 2.2 && y >= 47) return C.cr;
        if (y <= 47) return C.s2;
        if ((x * 3 + y * 7) % 13 === 0) return C.i4;
        return y < 50 ? C.s1 : C.s0;
      });
      // Left sunlit ice cliff face
      poly([[9, 52], [36, 56], [36, 62], [11, 57]], (x, y) => {
        const band = Math.abs((x + y * 0.8) - sheen1);
        if (band < 1.8) return C.i5;
        if (y === 52 || y === 53) return C.i4;
        return ((x - y) % 8 === 0) ? C.i1 : (y < 57 ? C.i3 : C.i2);
      });
      // Right deep stratified glacier shadow face
      poly([[36, 56], [59, 51], [57, 57], [36, 62]], (x, y) => {
        if (y === 56) return C.i2;
        if ((x + y * 2) % 9 === 0) return C.cr;
        return y < 57 ? C.i1 : C.i0;
      });
      // Deep central vertical fissure cut down the glacier slab
      poly([[32, 49], [36, 50], [37, 61], [34, 61], [33, 55]], C.cr);
      seg(32, 49, 34, 55, C.i4);
    });

    // Crisp cold sparkles winking near sharp spire tips
    const sp1 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((f + 2) % 48) / 6)];
    if (sp1 > 0) star(31, 9, sp1 - 1, C.W, C.i5);
    const sp2 = [0, 0, 1, 2, 1, 0, 0, 0][Math.floor(((f + 22) % 48) / 6)];
    if (sp2 > 0) star(45, 31, sp2 - 1, C.W, C.i5);
    const sp3 = [0, 1, 2, 1, 0, 0, 0, 0][Math.floor(((f + 36) % 48) / 6)];
    if (sp3 > 0) star(15, 29, sp3 - 1, C.W, C.i5);

    // Subtle drifting icy diamond-dust motes
    for (let i = 0; i < 4; i++) {
      const k = (f + i * 12) % 48;
      const mx = Math.round(12 + ((i * 15 + Math.sin(k * 0.2) * 3) % 46));
      const my = Math.round(11 + (k * 0.72));
      if (my < 45 && !main[my * N + mx]) px(mx, my, k % 2 ? C.i5 : C.W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glacier_blue_serac_16bit;
}
]);
