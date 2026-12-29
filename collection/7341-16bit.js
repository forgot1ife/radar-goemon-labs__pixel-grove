window.pixelBatch("7341-16bit",[
function(){
const keyhole_mimic_locket_16bit = (() => {
  // 小さな舌を出す黄金の錠前おばけ 12fps・48コマ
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
    K: rgb("#231526"),
    // Antique gold padlock body ramp
    g0: rgb("#59300e"), g1: rgb("#945418"), g2: rgb("#cf8b25"), g3: rgb("#f5c749"), g4: rgb("#fff2a6"),
    // Aged patina teal speck on brass
    pt: rgb("#4f8a7f"),
    // Silver shackle & flapping wings ramp
    s0: rgb("#38435e"), s1: rgb("#667699"), s2: rgb("#a0b2cf"), s3: rgb("#dce7f5"), s4: rgb("#ffffff"),
    // Mischievous glowing amber/white eyes
    e0: rgb("#451822"), e1: rgb("#ffcf4d"), e2: rgb("#ffffff"),
    // Keyhole mouth & cheeky red tongue
    m0: rgb("#1a0c18"),
    t0: rgb("#7d142c"), t1: rgb("#d92b4c"), t2: rgb("#ff6e82"), t3: rgb("#ffc2cc"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawWing(side, cx, cy, flap) {
    // side = -1 left, +1 right; flap in [-1, 1]
    const lift = flap * 4.5;
    part(() => {
      // Three charming little layered feathers per silver wing
      const pts = [
        [0, 0, 7, -6 - lift],
        [1, 3, 6, -1 - lift * 0.65],
        [1, 6, 4.5, 4 - lift * 0.3],
      ];
      for (const [x0, y0, len, dyEnd] of pts) {
        for (let t = 0; t <= 12; t++) {
          const u = t / 12;
          const x = cx + side * (x0 + u * len * 1.45);
          const y = cy + y0 + u * dyEnd;
          const thick = Math.round(2.4 - u * 0.8);
          for (let h = -thick; h <= thick; h++) {
            const c = h < 0 ? (u > 0.45 ? C.s4 : C.s3) : h === 0 ? C.s2 : C.s1;
            px(x, y + h, c);
          }
        }
      }
      // Subtle lower wing shadow feather
      px(cx + side * 4, cy + 7 - lift * 0.25, C.s0);
      px(cx + side * 6, cy + 6 - lift * 0.3, C.s0);
    }, C.K);
  }

  function drawShackle(cx, bodyTop, openAmt) {
    // Hinged on left side; opens upward-left like a flapping mouth!
    const pivotX = cx - 9, pivotY = bodyTop + 1;
    const rot = -openAmt * 0.58; // open outward
    const ca = Math.cos(rot), sa = Math.sin(rot);
    part(() => {
      // U-arch thickness ~4px centered around arch radius 10
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.04) {
        const lx = Math.cos(a) * 9.5 + 9.5;
        const ly = Math.sin(a) * 10.5 - 3;
        for (let dr = -2; dr <= 2; dr++) {
          const pxL = Math.cos(a) * (9.5 + dr) + 9.5;
          const pyL = Math.sin(a) * (10.5 + dr) - 3;
          const rx = pivotX + pxL * ca - pyL * sa;
          const ry = pivotY + pxL * sa + pyL * ca;
          const c = dr <= -1 ? C.s3 : dr === 0 ? (a < 4.3 ? C.s4 : C.s2) : dr === 1 ? C.s1 : C.s0;
          px(rx, ry, c);
        }
      }
      // Left leg into hinge
      for (let ly = -3; ly <= 3; ly++) {
        for (let dx = -2; dx <= 2; dx++) {
          const rx = pivotX + dx * ca - ly * sa;
          const ry = pivotY + dx * sa + ly * ca;
          px(rx, ry, dx < 0 ? C.s3 : dx === 0 ? C.s2 : C.s0);
        }
      }
      // Right leg tip with notch catch
      for (let ly = -3; ly <= 2; ly++) {
        for (let dx = -2; dx <= 2; dx++) {
          const pxL = 19 + dx;
          const rx = pivotX + pxL * ca - ly * sa;
          const ry = pivotY + pxL * sa + ly * ca;
          px(rx, ry, dx < 0 ? C.s3 : dx === 0 ? C.s2 : C.s0);
        }
      }
    }, C.K);
  }

  function scene(f) {
    const t = f / 48 * Math.PI * 2;
    const bobY = Math.round(Math.sin(t * 2) * 2.5);
    const flap = Math.sin(t * 6); // crisp playful wingbeats!
    // Paka-paka shackle snapping twice per 48-frame loop
    const snap = Math.max(0, Math.sin(t * 2 - 0.5));
    const openAmt = snap * snap;
    const cx = 34, by = 39 + bobY;

    // 1. Pair of flapping silver wings behind the padlock body
    drawWing(-1, cx - 12, by - 2, flap);
    drawWing( 1, cx + 12, by - 2, flap);

    // 2. Hinged silver shackle hoop snapping playfully open/shut
    drawShackle(cx, by - 11, openAmt);

    // 3. Chubby rounded antique-gold padlock body
    part(() => {
      for (let dy = -12; dy <= 16; dy++) {
        const u = (dy + 12) / 28;
        let hw = 14.5;
        if (dy < -8) hw = 11.5 + (dy + 12) * 0.75;
        else if (dy > 5) hw = 14.5 - Math.pow((dy - 5) / 11, 1.8) * 5.0;
        const iHw = Math.round(hw);
        for (let dx = -iHw; dx <= iHw; dx++) {
          const nu = dx / (iHw || 1);
          let c = C.g2;
          // Raised antique bezel rim around outer edge
          if (Math.abs(nu) > 0.78 || dy < -9 || dy > 13) {
            c = nu + u * 0.6 < 0.25 ? C.g3 : C.g0;
            if (nu < -0.55 && dy < 0) c = C.g4;
          } else {
            // Convex brushed gold face
            const l = 0.28 + 0.72 * (-0.45 * nu - 0.35 * (u - 0.4) + 0.45);
            c = l > 0.85 ? C.g4 : l > 0.65 ? C.g3 : l > 0.40 ? C.g2 : C.g1;
          }
          // Subtle aged patina dots
          if ((dx === -8 && dy === 8) || (dx === 10 && dy === -4)) c = C.pt;
          px(cx + dx, by + dy, c);
        }
      }
      // Corner rivets for antique locket charm
      for (const [rx, ry] of [[-10, -8], [10, -8], [-8, 10], [8, 10]]) {
        px(cx + rx, by + ry, C.g0);
        px(cx + rx - 1, by + ry - 1, C.g4);
      }
      // Bright diagonal golden gleam across forehead
      px(cx - 8, by - 7, C.g4); px(cx - 7, by - 8, C.g4);
      px(cx - 6, by - 9, C.g4);

      // Sharp mischievous glowing RPG mimic eyes with bold angled brows!
      // Left eye socket
      rect(cx - 11, by - 4, 8, 5, C.m0);
      rect(cx - 10, by - 3, 6, 4, C.e1);
      rect(cx - 9, by - 2, 2, 2, C.e0); // sharp dark vertical slit pupil
      px(cx - 10, by - 3, C.e2); // bright mischief glint!
      px(cx - 4, by - 4, C.g2); // diagonal slant cutout
      px(cx - 4, by - 3, C.m0);
      // Right eye socket
      rect(cx + 3, by - 4, 8, 5, C.m0);
      rect(cx + 4, by - 3, 6, 4, C.e1);
      rect(cx + 7, by - 2, 2, 2, C.e0);
      px(cx + 4, by - 3, C.e2);
      px(cx + 3, by - 4, C.g2);
      px(cx + 3, by - 3, C.m0);
      // Thick cheeky slanted brow ridges above eyes
      px(cx - 11, by - 6, C.g0); px(cx - 10, by - 5, C.g0); px(cx - 8, by - 5, C.g0); px(cx - 6, by - 4, C.g0);
      px(cx + 10, by - 6, C.g0); px(cx + 9, by - 5, C.g0); px(cx + 7, by - 5, C.g0); px(cx + 5, by - 4, C.g0);

      // Dark keyhole mouth recess
      for (let dy = 2; dy <= 10; dy++) {
        const hw = dy <= 5 ? Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((dy - 3.5) / 2.6, 2))) * 3.6) : 2;
        for (let dx = -hw; dx <= hw; dx++) px(cx + dx, by + dy, C.m0);
      }
      // Subtle gold rim along keyhole bottom
      px(cx - 3, by + 11, C.g3); px(cx + 3, by + 11, C.g3);
    }, C.K);

    // 4. Cheeky little red tongue sticking out sideways & wiggling playfully!
    const wiggle = Math.round(Math.sin(t * 4) * 1.2);
    part(() => {
      const tx = cx + 2, ty = by + 7;
      rect(tx - 2, ty, 5, 4, C.t1);
      rect(tx - 1, ty + 3, 4, 2 + (openAmt > 0.35 ? 1 : 0), C.t1);
      rect(tx, ty + 1 + Math.max(0, wiggle > 0 ? 1 : 0), 3, 2, C.t2);
      px(tx + 1, ty + 1, C.t3);
      px(tx - 2, ty + 3, C.t0);
      px(tx + 2, ty + 4, C.t0);
      // Tiny cute center groove line on tongue
      px(tx, ty + 2, C.t0);
    }, C.K);

    // Subtle sparkle beside shackle click when snapping shut
    if (f === 28 || f === 29 || f === 4 || f === 5) {
      part(() => {
        px(cx + 15, by - 14, C.s4);
        px(cx + 14, by - 14, C.g4); px(cx + 16, by - 14, C.g4);
        px(cx + 15, by - 15, C.g4); px(cx + 15, by - 13, C.g4);
      }, C.K);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return keyhole_mimic_locket_16bit;
},
function(){
const electric_lint_vacuum_dock_16bit = (() => {
  // 充電台付きの電動糸くず吸引器 12fps・48コマ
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
    K: rgb("#1d2630"),
    // Pastel mint-green handheld body ramp
    m0: rgb("#1c524a"), m1: rgb("#2d8776"), m2: rgb("#52c2a7"), m3: rgb("#8de8cf"), m4: rgb("#d4fff1"),
    // Sleek cool-slate charging dock ramp
    d0: rgb("#243342"), d1: rgb("#42586e"), d2: rgb("#6d89a3"), d3: rgb("#b2c8db"), d4: rgb("#ecf3f8"),
    // Clear dust cup / chamber
    c0: rgb("#3b5266"), c1: rgb("#7ca2bd"), c2: rgb("#bfe1f2"), c3: rgb("#f0faff"),
    // Spinning nozzle brush roller stripes (coral-pink + cream)
    r0: rgb("#8a283f"), r1: rgb("#eb5e78"), r2: rgb("#ffbac7"),
    // Nozzle mouth interior
    nz: rgb("#1a202c"),
    // Suction wind streaks & glowing LED
    w0: rgb("#3cb8f0"), w1: rgb("#a6ecff"), w2: rgb("#ffffff"),
    // Tiny lint fluff bits
    f1: rgb("#f7d188"), f2: rgb("#ffe8f2"),
    led0: rgb("#1f7359"), led1: rgb("#45f0a8"), led2: rgb("#dcfff0"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(u, v, d, x, y) : fn);
      }
    }
  }

  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w / 2, w / 2, c);
    }
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function scene(f) {
    const t = f / 48 * Math.PI * 2;
    const ledLit = 0.5 + 0.5 * Math.sin(t * 2) > 0.3;

    // 1. Sleek charging dock stand at bottom-right/center
    part(() => {
      // Back upright cradle pillar
      for (let y = 37; y <= 55; y++) {
        for (let x = 40; x <= 57; x++) {
          const r = (x - 40) / 17;
          px(x, y, r < 0.25 ? C.d3 : r < 0.7 ? C.d2 : r < 0.88 ? C.d1 : C.d0);
        }
      }
      // Curved charging base platform
      oval(41, 55, 18.5, 5.2, (u, v) => v < -0.35 ? C.d3 : v < 0.25 ? C.d2 : C.d0);
      rect(24, 52, 34, 4, C.d1);
      rect(25, 51, 32, 2, C.d3);
      // Rubber bottom foot trim
      rect(26, 58, 30, 2, C.d0);
      // Glowing mint charging LED bar on front of dock
      rect(44, 53, 6, 2, ledLit ? C.led1 : C.led0);
      if (ledLit) px(45, 53, C.led2);
    }, C.K);

    // 2. Rounded mint-green handheld lint vacuum tilted smoothly toward bottom-left nozzle!
    part(() => {
      // Arched ergonomic top handle loop (drawn FIRST with clean transparent inner hole!)
      for (let a = -0.4; a <= 2.95; a += 0.06) {
        const x = 45 + Math.cos(a) * 10.5;
        const y = 22 - Math.sin(a) * 8.2;
        oval(x, y, 2.5, 2.5, (u, v) => v < -0.15 ? C.m3 : v > 0.4 ? C.m0 : C.m2);
      }
      // Rear plump mint motor body (sitting snugly into dock cradle)
      oval(42, 31, 13.2, 10.8, (u, v, d) => {
        if (v < -0.5 && u < 0.35) return C.m3;
        if (d > 0.76 && (u + v > 0.2)) return C.m0;
        return u < -0.25 && v < 0.1 ? C.m4 : v < 0.2 ? C.m2 : C.m1;
      });
      // Subtle cream power button on top slope of body
      rect(35, 19, 5, 3, C.d4);
      px(36, 19, C.w2);
      // Mid-body cool clear dust chamber connecting rear motor to front suction head
      for (let x = 23; x <= 35; x++) {
        const cy = 33 + (35 - x) * 0.42;
        const hh = 7.6 - (35 - x) * 0.08;
        for (let y = Math.round(cy - hh); y <= Math.round(cy + hh); y++) {
          const u = (y - cy) / hh;
          let c = C.c1;
          if (u < -0.45) c = C.c3;
          else if (u < 0.05) c = C.c2;
          else if (u > 0.55) c = C.c0;
          px(x, y, c);
        }
      }
      // Tiny swirling lint fluff particles visible inside clear chamber
      const l1 = (f * 0.5) % 12;
      px(32 - l1 * 0.4, 34 + Math.sin(t * 4) * 2.5, C.f1);
      px(28 + Math.cos(t * 4) * 2.5, 36 + Math.sin(t * 4 + 1.8) * 2.0, C.f2);

      // Cute bright diagonal mint gloss reflection on motor housing
      px(40, 24, C.m4); px(41, 24, C.m4); px(42, 25, C.m4); px(43, 25, C.m4);
    }, C.K);

    // 3. Wide dark suction nozzle head angled down-left facing the wind streaks
    part(() => {
      for (let x = 15; x <= 25; x++) {
        const cy = 38 + (25 - x) * 0.36;
        const hh = 8.2 + (25 - x) * 0.14;
        for (let y = Math.round(cy - hh); y <= Math.round(cy + hh); y++) {
          const u = (y - cy) / hh;
          if (x <= 18) {
            px(x, y, C.nz);
          } else {
            px(x, y, u < -0.45 ? C.m3 : u < 0.15 ? C.m2 : u < 0.6 ? C.m1 : C.m0);
          }
        }
      }
      // Spinning coral & cream brush roller inside the nozzle mouth!
      const scroll = Math.floor(f / 2);
      for (let y = 34; y <= 49; y++) {
        const stripe = (y + scroll) % 4;
        const col = stripe < 2 ? C.r1 : C.r2;
        px(16, y, stripe === 0 ? C.r0 : col);
        px(17, y, col);
        px(18, y, C.r0);
      }
    }, C.K);

    // 4. Sparkling animated suction wind streaks rushing into the nozzle mouth!
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48; // 0 = far left, 1 = inside nozzle
      const sx = 5 + p * 12;
      const sy = (i === 0 ? 35 : i === 1 ? 42 : 49) + Math.sin(p * Math.PI * 2 + i) * 1.4;
      part(() => {
        px(sx, sy, C.w0);
        px(sx + 1, sy, C.w1);
        px(sx + 2, sy, p > 0.4 ? C.w2 : C.w1);
        if (p > 0.25 && p < 0.78) px(sx + 3, sy - (i === 2 ? 1 : 0), C.w2);
      }, C.K);
    }
    // Floating lint specks pulled into the air stream
    const d1p = ((f + 8) % 24) / 24;
    part(() => {
      px(6 + d1p * 9, 44 - d1p * 2, C.f1);
      px(7 + ((f + 18) % 24) / 24 * 8, 39 + ((f + 18) % 24) / 24 * 2, C.f2);
    }, C.K);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_lint_vacuum_dock_16bit;
},
function(){
const bookbinder_bone_folder_16bit = (() => {
  // 紙に折り目をつける白い折りべら 12fps・48コマ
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
    // Rich warm umber-sepia outline so the ivory bone folder pops cleanly on light backdrops!
    K: rgb("#382622"),
    Kb: rgb("#202d3d"),
    // Folded slate-teal book signature paper underneath for crisp contrast
    p0: rgb("#264459"), p1: rgb("#3b6885"), p2: rgb("#5d93b5"), p3: rgb("#93c4de"), p4: rgb("#d6eef7"),
    // Crisp white inner pages peeking along the folded spine
    pg0: rgb("#b8ad9f"), pg1: rgb("#e6dfd3"), pg2: rgb("#fffcf5"),
    // Smooth ivory bone folder ramp
    b0: rgb("#8a745f"), b1: rgb("#bda891"), b2: rgb("#e3d4be"), b3: rgb("#f5ede0"), b4: rgb("#ffffff"),
    // Warm golden-white gliding gloss & tip sparkle
    gl: rgb("#fff6c4"), gw: rgb("#ffffff"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawFoldedPaper() {
    // Rich teal-slate folded sheet angled slightly in perspective across bottom half
    part(() => {
      // Back flap of folded paper peeking softly behind crease
      poly([[9, 44], [38, 30], [58, 39], [28, 55]], (x, y) => {
        const d = x + y * 0.5;
        return d < 50 ? C.p3 : C.p2;
      });
      // Cream inner folded book signature edge
      poly([[9, 46], [28, 56], [28, 59], [9, 49]], C.pg1);
      poly([[28, 56], [58, 41], [58, 44], [28, 59]], C.pg0);
      // Crisp bright crease edge line diagonally right under the bone folder!
      for (let i = 0; i <= 30; i++) {
        const pxX = 9 + i * 0.96, pxY = 44 + i * -0.46;
        px(pxX, pxY, C.p4);
        px(pxX, pxY + 1, C.p3);
      }
      // Subtle shading along lower front fold edge
      poly([[9, 44], [28, 55], [58, 39], [38, 30]], (x, y) => {
        // Soft shadow cast directly along the diagonal fold line
        const dist = Math.abs((y - 44) - (x - 9) * (-0.46 / 0.96));
        if (dist < 1.3 && x > 11 && x < 55) return C.p4;
        if (y > 49) return C.p1;
        if (y > 42 && x > 32) return C.p1;
        return C.p2;
      });
      // Upper-left crisp highlight corner
      px(10, 44, C.p4); px(11, 43, C.p4);
      // Crisp crease groove shadow
      for (let i = 0; i <= 26; i++) {
        px(11 + i, 45 - i * 0.45, C.p0);
      }
    }, C.Kb);
  }

  function scene(f) {
    const t = f / 48 * Math.PI * 2;
    // Smooth gliding stroke along paper crease + subtle diagonal gloss wave
    const glide = Math.sin(t);
    const gx = glide * 4.5;
    const gy = -glide * 2.1;
    const sheenPos = (f % 24) / 24; // 0..1 sweeping down blade

    // 1. Folded slate-blue signature sheet for vivid ivory contrast
    drawFoldedPaper();

    // 2. Crisp smooth ivory bone folder via exact pixel-space SDF scan (ZERO holes/speckles!)
    const ax = 20 + gx, ay = 42 + gy;   // tapered rounded tip
    const bx = 54 + gx, by = 18 + gy;   // broad smooth thumb tail
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;

    part(() => {
      for (let y = 10; y <= 50; y++) {
        for (let x = 12; x <= 62; x++) {
          const rx = x - ax, ry = y - ay;
          const proj = rx * ux + ry * uy;
          const u = proj / len;
          if (u < -0.10 || u > 1.15) continue;
          const perp = rx * nx + ry * ny;

          // Classic smooth bone-folder silhouette: gentle rounded narrow tip -> ergonomic wide rounded handle
          let halfW;
          if (u < 0.0) {
            const k = u / -0.075;
            halfW = k < 1 ? Math.sqrt(1 - k * k) * 2.8 : -1;
          } else if (u < 0.85) {
            halfW = 2.8 + Math.pow(u / 0.85, 0.8) * 3.1;
          } else {
            const k = (u - 0.85) / 0.14;
            halfW = k < 1 ? Math.sqrt(1 - k * k) * 5.9 : -1;
          }
          if (halfW <= 0 || Math.abs(perp) > halfW) continue;

          const nw = perp / (halfW || 1);
          let c = C.b2;
          // Silky ivory cylindrical bevel shading (top-left pure white, bottom-right warm taupe)
          if (nw < -0.50) c = C.b4;
          else if (nw < -0.05) c = C.b3;
          else if (nw > 0.62) c = C.b0;
          else if (nw > 0.25) c = C.b1;
          // Sculpted gentle thumb-grip dimple near tail
          if (u > 0.62 && u < 0.80 && Math.abs(nw) < 0.36) {
            c = nw < 0 ? C.b1 : C.b3;
          }
          // Smooth gliding golden-white specular sheen along blade!
          if (Math.abs(u - sheenPos) < 0.08 && nw < 0.35) {
            c = Math.abs(u - sheenPos) < 0.038 ? C.gw : C.gl;
          }
          px(x, y, c);
        }
      }
      // Crisp specular glint near tip
      px(Math.round(ax + ux * 4 - nx * 1.2), Math.round(ay + uy * 4 - ny * 1.2), C.b4);
    }, C.K);

    // 3. Cute soft tip sparkle gliding right where the bone folder creases the paper!
    const sp = Math.sin(t * 2);
    if (sp > 0.2) {
      const sx = Math.round(ax - 1), sy = Math.round(ay + 1);
      part(() => {
        px(sx, sy, C.gw);
        if (sp > 0.65) {
          px(sx - 2, sy, C.gl); px(sx + 2, sy, C.gl);
          px(sx, sy - 2, C.gl); px(sx, sy + 2, C.gl);
          px(sx - 1, sy, C.gw); px(sx + 1, sy, C.gw);
        }
      }, C.K);
    }
    // Second tiny tail gleam
    if (f >= 18 && f <= 26) {
      part(() => {
        px(bx - 4, by - 4, C.gw);
        px(bx - 3, by - 4, C.gl); px(bx - 5, by - 4, C.gl);
        px(bx - 4, by - 5, C.gl); px(bx - 4, by - 3, C.gl);
      }, C.K);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bookbinder_bone_folder_16bit;
},
function(){
const thunder_drum_gauntlet_16bit = (() => {
  // 雷紋を刻んだ赤銅の打撃籠手 12fps・48コマ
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
    K: rgb("#211119"),
    // Rich heavy red-copper (shakudo) armor ramp
    c0: rgb("#3d161b"), c1: rgb("#732924"), c2: rgb("#ab462e"), c3: rgb("#d96f41"), c4: rgb("#f5a571"), c5: rgb("#ffd1a3"),
    // Deep indigo padded leather cuff lining
    l0: rgb("#1d1a33"), l1: rgb("#322d54"), l2: rgb("#4f497a"),
    // Engraved golden thunder meander (raimon) ramp
    g0: rgb("#80440a"), g1: rgb("#cf8617"), g2: rgb("#ffcf3d"), g3: rgb("#fff7a8"),
    // Electric spark crackle ramp
    e0: rgb("#ffae1a"), e1: rgb("#fff04d"), e2: rgb("#ffffff"), eC: rgb("#8ceeff"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
    let lo = 999, hi = -999;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Ordered pixel coordinates forming a bold classic squared spiral raimon on the gauntlet backplate!
  const SPIRAL = [
    [29, 41], [28, 41], [27, 41], [26, 41], [25, 41], [24, 41],
    [24, 40], [24, 39], [24, 38], [24, 37], [24, 36], [24, 35], [24, 34], [24, 33], [24, 32],
    [25, 32], [26, 32], [27, 32], [28, 32], [29, 32], [30, 32], [31, 32], [32, 32], [33, 32], [34, 32], [35, 32], [36, 32], [37, 32], [38, 32],
    [38, 33], [38, 34], [38, 35], [38, 36], [38, 37], [38, 38], [38, 39], [38, 40],
    [37, 40], [36, 40], [35, 40], [34, 40], [33, 40], [32, 40],
    [32, 39], [32, 38], [32, 37], [32, 36],
    [33, 36], [34, 36], [35, 36],
  ];

  function scene(f) {
    const t = f / 48 * Math.PI * 2;
    const headIdx = (f * 2) % SPIRAL.length;

    // 1. Flared dark-indigo inner leather sleeve lining visible at wrist bottom-left
    part(() => {
      poly([[11, 56], [19, 44], [32, 54], [22, 62]], (x, y) => {
        return y < 52 ? C.l2 : x < 20 ? C.l1 : C.l0;
      });
    }, C.K);

    // 2. Heavy flared red-copper wrist bracer cuff
    part(() => {
      poly([[13, 47], [28, 35], [44, 49], [28, 60]], (x, y) => {
        const d = (x - 13) * 0.4 + (y - 35) * 0.6;
        if (d < 10) return C.c4;
        if (d < 16) return C.c3;
        if (d < 22) return C.c2;
        if (d < 27) return C.c1;
        return C.c0;
      });
      // Gold trim band along cuff edge
      for (let i = 0; i <= 15; i++) {
        px(14 + i, 47 + Math.round(i * 0.8), C.g2);
        px(15 + i, 46 + Math.round(i * 0.8), C.g3);
      }
      // Corner rivets on cuff
      for (const [rx, ry] of [[18, 49], [24, 54], [30, 56], [38, 50]]) {
        px(rx, ry, C.g3); px(rx + 1, ry + 1, C.g0);
      }
    }, C.K);

    // 3. Armored thumb plate tucking underneath bottom-right edge
    part(() => {
      poly([[37, 42], [49, 41], [54, 46], [51, 52], [40, 50]], (x, y) => {
        if (y < 43) return C.c3;
        if (y < 47) return C.c2;
        return C.c0;
      });
      // Articulated knuckle band on thumb
      rect(44, 42, 2, 8, C.c0);
      px(46, 43, C.c4);
    }, C.K);

    // 4. Chunky red-copper main fist backplate (tilted heroically upward-right!)
    part(() => {
      poly([[21, 32], [35, 19], [52, 28], [49, 45], [32, 48], [20, 42]], (x, y) => {
        const l = 0.2 + 0.85 * ((48 - x) * 0.015 + (46 - y) * 0.025);
        if (l > 0.90) return C.c5;
        if (l > 0.72) return C.c4;
        if (l > 0.54) return C.c3;
        if (l > 0.36) return C.c2;
        if (l > 0.20) return C.c1;
        return C.c0;
      });
      // Dark recess bevel framing the backplate
      for (let i = 0; i <= 15; i++) px(22 + i, 33 - Math.round(i * 0.8), C.c5);
      // Engraved squared thunder meander (raimon) inlaid boldly in gleaming gold!
      for (let i = 0; i < SPIRAL.length; i++) {
        const [sx, sy] = SPIRAL[i];
        rect(sx, sy, 2, 2, C.g2);
        px(sx, sy, C.g3);
      }
      // Center spiral glowing boss stud
      rect(34, 35, 3, 3, C.g3);
      px(35, 36, C.e2);
    }, C.K);

    // 5. Heavy armored smooth rounded knuckle plates & gold crest!
    part(() => {
      const knuckles = [
        [36, 17, 7, 9],
        [42, 20, 7, 9],
        [47, 23, 7, 9],
        [51, 28, 6, 9],
      ];
      for (let k = 0; k < knuckles.length; k++) {
        const [kx, ky, kw, kh] = knuckles[k];
        for (let dy = 0; dy < kh; dy++) {
          for (let dx = 0; dx < kw; dx++) {
            const round = (dx === 0 || dx === kw - 1) && (dy === 0 || dy === kh - 1);
            if (round) continue;
            const v = dy / kh;
            let c = C.c2;
            if (v < 0.25) c = C.c5;
            else if (v < 0.50) c = C.c4;
            else if (v < 0.78) c = C.c2;
            else c = C.c0;
            px(kx + dx, ky + dy, c);
          }
        }
        px(kx + 2, ky + 2, C.g3);
        px(kx + 3, ky + 2, C.g2);
      }
    }, C.K);

    // 6. Electric yellow-white sparks racing along the engraved golden thunder spiral!
    for (let k = 0; k < 5; k++) {
      const idx = (headIdx - k + SPIRAL.length) % SPIRAL.length;
      const [sx, sy] = SPIRAL[idx];
      const col = k === 0 ? C.e2 : k === 1 ? C.e1 : C.e0;
      part(() => {
        px(sx, sy, col);
        if (k === 0) {
          px(sx - 1, sy, C.e1); px(sx + 1, sy, C.e1);
          px(sx, sy - 1, C.e1); px(sx, sy + 1, C.e1);
        }
      }, C.K);
    }
    // Second opposing pulse spark
    const head2 = (headIdx + 25) % SPIRAL.length;
    part(() => {
      const [sx, sy] = SPIRAL[head2];
      px(sx, sy, C.e2);
      px(sx, sy - 1, C.eC);
    }, C.K);

    // 7. Crisp electric yellow-white crackling lightning arcs snapping off knuckles!
    const boltPhase = f % 16;
    if (boltPhase < 9) {
      part(() => {
        const pts = [[43, 16], [46, 13], [43, 11], [47, 7]];
        for (let i = 0; i < pts.length - 1; i++) {
          const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
          for (let s = 0; s <= 5; s++) {
            const x = x0 + (x1 - x0) * s / 5, y = y0 + (y1 - y0) * s / 5;
            px(x, y, boltPhase < 4 ? C.e2 : C.e1);
            px(x + 1, y, C.e1);
          }
        }
      }, C.K);
    }
    const bolt2 = (f + 8) % 16;
    if (bolt2 < 8) {
      part(() => {
        const pts = [[57, 29], [60, 27], [58, 24], [62, 21]];
        for (let i = 0; i < pts.length - 1; i++) {
          const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
          for (let s = 0; s <= 5; s++) {
            px(x0 + (x1 - x0) * s / 5, y0 + (y1 - y0) * s / 5, bolt2 < 4 ? C.e2 : C.e1);
          }
        }
      }, C.K);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return thunder_drum_gauntlet_16bit;
},
function(){
const iced_grapefruit_tonic_16bit = (() => {
  // 二層が綺麗なグレープフルーツ炭酸 12fps・48コマ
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
    K: rgb("#241b36"),
    // Clear crystal glass tumbler edges & thick bottom base
    gl0: rgb("#3c5c7a"), gl1: rgb("#7ca8c9"), gl2: rgb("#bfe3f5"), gl3: rgb("#ebf8ff"), W: rgb("#ffffff"),
    // Lower layer: vibrant ruby-pink grapefruit juice
    j0: rgb("#8c1b3e"), j1: rgb("#cc2d55"), j2: rgb("#f25777"), j3: rgb("#ff8da0"), j4: rgb("#ffc4cc"),
    // Interface gradient blend band (peachy-coral glow!)
    b0: rgb("#ffadb8"), b1: rgb("#ffd9dc"),
    // Upper layer: crisp clear sparkling tonic water
    t0: rgb("#9bd2e8"), t1: rgb("#cbeeff"), t2: rgb("#eaf9ff"), t3: rgb("#f7fdff"),
    // Translucent floating ice cubes
    i0: rgb("#6ba8cc"), i1: rgb("#a6daf2"), i2: rgb("#dbf5ff"), i3: rgb("#ffffff"),
    // Pink grapefruit rim slice garnish
    r0: rgb("#c96b24"), r1: rgb("#f5a649"), rp: rgb("#fff5eb"),
    f0: rgb("#d93c5e"), f1: rgb("#ff7d94"), f2: rgb("#ffcbd4"),
    // Cute coral-white striped cocktail straw
    st0: rgb("#cf3c5c"), st1: rgb("#ff7a92"), stW: rgb("#fffaf5"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawIceCube(cx, cy, s, bob) {
    const y0 = Math.round(cy + bob);
    for (let dy = -s; dy <= s; dy++) {
      for (let dx = -s; dx <= s; dx++) {
        const edge = Math.abs(dx) === s || Math.abs(dy) === s;
        let c = C.i1;
        if (edge) c = dx < 0 || dy < 0 ? C.i3 : C.i0;
        else if (dx + dy < -s * 0.4) c = C.i2;
        else if (dx + dy > s * 0.6) c = C.i0;
        // Crisp diagonal white facet highlight
        if (dx === -s + 1 && dy <= 0) c = C.i3;
        if (dy === -s + 1 && dx <= 0) c = C.i3;
        px(cx + dx, y0 + dy, c);
      }
    }
  }

  // Rising fizz bubbles cycling smoothly from two-layer interface (y=39) up to surface (y=21)
  const BUBBLES = [
    [25, 0, 1.0, 0.7],
    [29, 8, 1.4, 0.9],
    [33, 16, 1.0, 0.8],
    [38, 22, 1.3, 1.1],
    [41, 30, 1.0, 0.6],
    [27, 36, 1.1, 0.8],
    [35, 42, 1.2, 1.0],
    [31, 4, 0.8, 1.2],
    [40, 12, 0.9, 0.9],
    [26, 26, 0.8, 0.7],
    [37, 38, 0.8, 1.0],
  ];

  function scene(f) {
    const t = f / 48 * Math.PI * 2;
    const cx = 32;

    // 1. Pink grapefruit slice perched brightly on upper-right glass rim!
    part(() => {
      const gx = 46, gy = 19, R = 10;
      for (let dy = -R; dy <= R; dy++) {
        for (let dx = -R; dx <= R; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > R) continue;
          // Half-tilted wheel peeking prominently on rim
          if (dx + dy * 0.65 < -5.0) continue;
          let c;
          if (d > R - 1.4) c = dy > 2 ? C.r0 : C.r1;
          else if (d > R - 2.6) c = C.rp;
          else {
            const ang = Math.atan2(dy, dx);
            const segLine = Math.abs(Math.sin(ang * 3.5)) < 0.14;
            c = segLine ? C.rp : (d < 4.5 ? C.f2 : d < 6.8 ? C.f1 : C.f0);
          }
          px(gx + dx, gy + dy, c);
        }
      }
      // Juicy glint dots on grapefruit segments
      px(gx + 3, gy - 3, C.W); px(gx + 4, gy + 1, C.f2);
    }, C.K);

    // 2. Cute striped cocktail straw sticking up from top-left!
    part(() => {
      for (let s = 0; s <= 14; s++) {
        const sx = 24 - s * 0.16;
        const sy = 19 - s;
        const stripe = Math.floor(s / 3) % 2 === 0;
        px(sx, sy, stripe ? C.st1 : C.stW);
        px(sx + 1, sy, stripe ? C.st0 : C.gl2);
        px(sx + 2, sy, stripe ? C.st0 : C.gl1);
      }
    }, C.K);

    // 3. Tall slightly tapered clear glass tumbler containing crisp two-layer drink!
    part(() => {
      for (let y = 16; y <= 60; y++) {
        const u = (y - 16) / 44; // 0 = rim, 1 = bottom base
        const hw = 14.5 - u * 2.2;
        const iHw = Math.round(hw);
        for (let dx = -iHw; dx <= iHw; dx++) {
          const x = cx + dx;
          const nu = dx / hw;
          let c = C.t1;

          // Thick crystal base bottom
          if (y >= 55) {
            if (y === 55) c = C.j4;
            else if (y === 59) c = C.gl0;
            else c = Math.abs(nu) > 0.72 ? C.gl1 : (nu < -0.2 ? C.gl3 : C.gl2);
            px(x, y, c);
            continue;
          }

          // Top empty glass lip above liquid meniscus
          if (y < 21) {
            c = Math.abs(nu) > 0.84 ? C.gl2 : (y === 16 ? C.gl3 : C.t3);
            if (y >= 17 && y <= 19 && Math.abs(nu) < 0.78) c = C.gl2;
            px(x, y, c);
            continue;
          }

          // Inside the beverage: crisp two-layer separation at y = 39!
          const wave = Math.sin(dx * 0.25 + t * 2) * 0.55;
          const splitY = 39 + wave;
          if (y < splitY - 1.5) {
            // UPPER LAYER: crystal-clear sparkling tonic water
            c = Math.abs(nu) > 0.78 ? C.t0 : (nu < -0.1 ? C.t3 : C.t2);
          } else if (y < splitY + 0.5) {
            // Luminous peachy boundary line where bubbles spawn
            c = Math.abs(nu) > 0.82 ? C.b0 : C.b1;
          } else if (y < splitY + 2.5) {
            c = nu < -0.2 ? C.j4 : C.b0;
          } else {
            // LOWER LAYER: vibrant ruby-pink grapefruit juice
            const ju = (y - splitY) / (55 - splitY);
            if (nu < -0.58) c = C.j3;
            else if (ju > 0.72) c = nu > 0.3 ? C.j0 : C.j1;
            else if (ju > 0.35) c = nu > 0.45 ? C.j1 : C.j2;
            else c = nu < 0.2 ? C.j3 : C.j2;
          }

          // Left/right thick clear glass wall edges
          if (Math.abs(dx) === iHw) c = dx < 0 ? C.gl1 : C.gl0;
          else if (dx === -iHw + 1) c = y > splitY ? C.j4 : C.W;
          px(x, y, c);
        }
      }

      // Faint submerged straw visible inside clear upper tonic layer
      for (let s = 0; s <= 17; s++) {
        const sx = Math.round(24 + s * 0.14);
        const sy = 21 + s;
        const stripe = Math.floor(s / 3) % 2 === 0;
        px(sx, sy, stripe ? C.j3 : C.t3);
        px(sx + 1, sy, stripe ? C.j2 : C.t2);
      }

      // Floating translucent ice cubes gently bobbing inside the clear tonic layer!
      const bob1 = Math.sin(t * 2) * 0.8;
      const bob2 = Math.sin(t * 2 + 2.1) * 0.8;
      drawIceCube(cx - 5, 28, 4, bob1);
      drawIceCube(cx + 5, 31, 4, bob2);
      drawIceCube(cx + 1, 25, 3, -bob1 * 0.7);

      // Top elliptical liquid meniscus ring highlight
      for (let dx = -12; dx <= 12; dx++) {
        px(cx + dx, 21 + (Math.abs(dx) > 9 ? 1 : 0), dx < 2 ? C.W : C.t1);
      }
      // Glass rim bright front curve
      for (let dx = -13; dx <= 13; dx++) px(cx + dx, 16, dx < 4 ? C.W : C.gl2);

      // Tall crisp vertical specular glass highlight stripe down left side
      for (let y = 22; y <= 52; y++) {
        const x = Math.round(cx - 10 + (y - 22) * 0.05);
        if (y % 7 !== 6) px(x, y, C.W);
      }

      // Continuous animated fizzy bubbles rising from the two-layer boundary!
      for (let i = 0; i < BUBBLES.length; i++) {
        const [bx0, delay, size, wobble] = BUBBLES[i];
        const age = ((f + delay) % 48) / 48; // 0 = boundary, 1 = surface pop
        const by = 40 - age * 19;
        const bx = bx0 + Math.sin(age * Math.PI * 3 + i) * wobble;
        if (by > 21 && by < 40) {
          px(bx, by, C.W);
          if (size >= 1.2) {
            px(bx + 1, by, C.t0);
            px(bx, by - 1, C.t3);
          }
        }
        // Cute pop ring when bubble reaches top surface!
        if (age > 0.90) {
          px(bx - 1, 20, C.W);
          px(bx + 1, 20, C.W);
        }
      }
      // Tiny static bubbles nestled in lower pink juice layer too
      px(cx - 4, 44, C.j4); px(cx + 6, 47, C.j4); px(cx + 2, 50, C.W); px(cx - 7, 49, C.j4);
    }, C.K);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_grapefruit_tonic_16bit;
},
function(){
const night_greenhouse_firefly_16bit = (() => {
  // 蛍が舞う夜のガラス温室風景 12fps・48コマ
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

  const C = {
    K: rgb("#161124"),
    frame: rgb("#38315c"),
    frameHi: rgb("#5c528f"),
    // Deep indigo night sky gradient ramp
    s0: rgb("#0d1229"), s1: rgb("#141e42"), s2: rgb("#1e2d5e"), s3: rgb("#2c417d"), s4: rgb("#3f599c"),
    // Crescent moon & stars
    m0: rgb("#d4bd6e"), m1: rgb("#fff0a3"), m2: rgb("#ffffff"),
    // Rolling night garden hills & foliage
    g0: rgb("#0e1f24"), g1: rgb("#183630"), g2: rgb("#26523f"), g3: rgb("#3a754b"), g4: rgb("#5ea35c"),
    // Stepping stone path
    st0: rgb("#243045"), st1: rgb("#3d4f6b"), st2: rgb("#637a99"),
    // Wrought-iron greenhouse frame
    ir0: rgb("#121726"), ir1: rgb("#232d45"), ir2: rgb("#3f5070"), ir3: rgb("#697ea3"),
    // Warm amber-jade illuminated glass panes
    gl0: rgb("#214a44"), gl1: rgb("#367056"), gl2: rgb("#65a365"), gl3: rgb("#b8d97c"), gl4: rgb("#ffe885"), gl5: rgb("#fffbe0"),
    // Tropical leaves silhouetted & glowing inside greenhouse
    lf0: rgb("#113325"), lf1: rgb("#1f5936"), lf2: rgb("#378246"), lf3: rgb("#60b557"),
    // Fireflies (lime-yellow glowing dots)
    ff0: rgb("#42992c"), ff1: rgb("#9cf048"), ff2: rgb("#ecff99"), ff3: rgb("#ffffff"),
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  // Rounded vignette clip (5..62 = 58x58 = 85% occupancy, >=5px transparent border all around!)
  function inVignette(x, y) {
    const x0 = 5, y0 = 5, x1 = 62, y1 = 62, r = 9;
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const cx = Math.max(x0 + r, Math.min(x1 - r, x));
    const cy = Math.max(y0 + r, Math.min(y1 - r, y));
    return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 1.5;
  }

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!inVignette(x, y)) return;
    main[y * N + x] = c;
  }

  const STARS = [
    [13, 18, 0], [22, 11, 12], [35, 13, 24], [49, 11, 6], [56, 20, 30],
    [11, 29, 18], [55, 31, 36], [28, 17, 42], [44, 16, 15],
  ];

  const FIREFLIES = [
    // [baseX, baseY, rx, ry, freqX, freqY, phase, blinkPhase]
    [16, 43, 4.0, 2.5, 1, 2, 0.0, 10],
    [25, 38, 3.0, 2.2, 2, 1, 1.2, 12], // inside greenhouse left
    [35, 42, 3.5, 2.5, 1, 2, 2.5, 28], // inside greenhouse center
    [43, 36, 2.8, 2.0, 1, 1, 0.8, 14], // inside greenhouse right
    [51, 45, 3.8, 2.8, 2, 1, 3.6,  8],
    [19, 31, 3.0, 2.0, 1, 2, 4.4, 34],
    [50, 33, 3.2, 2.2, 1, 1, 5.1, 40],
    [34, 54, 4.2, 1.8, 2, 1, 2.0, 22],
  ];

  function scene(f) {
    const t = f / 48 * Math.PI * 2;
    const skyRamp = [C.s0, C.s1, C.s2, C.s3, C.s4];

    // 1. Deep indigo dithered night sky filling vignette
    for (let y = 5; y <= 62; y++) {
      for (let x = 5; x <= 62; x++) {
        if (!inVignette(x, y)) continue;
        const v = (y - 5) / 42;
        const idx = Math.floor(v * skyRamp.length + (bayer(x, y) - 0.5) * 0.85);
        main[y * N + x] = skyRamp[Math.max(0, Math.min(skyRamp.length - 1, idx))];
      }
    }

    // 2. Twinkling night stars
    for (const [sx, sy, ph] of STARS) {
      const b = Math.sin(((f + ph) % 48) / 48 * Math.PI * 2);
      setPx(sx, sy, b > 0.35 ? C.m2 : b > -0.3 ? C.m1 : C.s4);
      if (b > 0.78) {
        setPx(sx - 1, sy, C.s4); setPx(sx + 1, sy, C.s4);
        setPx(sx, sy - 1, C.s4); setPx(sx, sy + 1, C.s4);
      }
    }

    // 3. Cute glowing crescent moon in upper-left sky
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d1 = dx * dx + dy * dy;
        const d2 = (dx - 2.3) * (dx - 2.3) + (dy + 1.0) * (dy + 1.0);
        if (d1 <= 20 && d2 >= 16) {
          setPx(17 + dx, 15 + dy, dx < -1 ? C.m2 : dy < 2 ? C.m1 : C.m0);
        }
      }
    }

    // 4. Distant dark garden silhouettes & rolling turf hills
    for (let x = 5; x <= 62; x++) {
      const hillY = 42 + Math.round(Math.sin(x * 0.14) * 2.5);
      for (let y = hillY; y <= 62; y++) {
        setPx(x, y, y < hillY + 2 ? C.g1 : C.g0);
      }
      const lawnY = 48 + Math.round(Math.cos(x * 0.11 + 1.0) * 1.4);
      for (let y = lawnY; y <= 62; y++) {
        let col = C.g1;
        if (y === lawnY) col = C.g2;
        if (y > 56) col = C.g0;
        // Soft warm spill lighting on grass directly in front of glasshouse door!
        const dxG = Math.abs(x - 34);
        if (dxG < 11 && y >= 48 && y <= 55) {
          col = dxG < 5 && y < 52 ? C.g4 : C.g3;
        }
        setPx(x, y, col);
      }
    }

    // Curved stepping stone garden path leading to the arched doorway
    const STONES = [[34, 51, 4], [33, 54, 4], [36, 57, 5], [32, 60, 5]];
    for (const [sx, sy, rw] of STONES) {
      for (let dx = -rw; dx <= rw; dx++) {
        setPx(sx + dx, sy, Math.abs(dx) < rw - 1 ? C.st2 : C.st1);
        setPx(sx + dx, sy + 1, C.st0);
      }
    }

    // 5. Victorian wrought-iron domed glasshouse centerpiece!
    const lampPulse = 0.5 + 0.5 * Math.sin(t * 2);
    // Warm translucent glass fill behind ribs (dome + rectangular walls)
    for (let y = 21; y <= 49; y++) {
      let halfW = 16;
      if (y < 33) {
        const u = (33 - y) / 12;
        halfW = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 15.8);
      }
      for (let dx = -halfW; dx <= halfW; dx++) {
        const distLamp = Math.hypot(dx, y - 34);
        let c = C.gl1;
        if (distLamp < 4.5 + lampPulse * 1.2) c = C.gl5;
        else if (distLamp < 7.5 + lampPulse * 1.5) c = C.gl4;
        else if (distLamp < 11.5) c = C.gl3;
        else if (distLamp < 15.5) c = C.gl2;
        else if (y > 46 || Math.abs(dx) > halfW - 2) c = C.gl0;
        setPx(34 + dx, y, c);
      }
    }

    // Lush tropical leaves silhouetted & softly lit inside the glasshouse!
    const LEAVES = [
      [25, 44, -0.5, 9], [28, 40, -0.2, 10], [23, 39, -0.8, 7],
      [43, 44,  0.5, 9], [40, 39,  0.2, 10], [45, 38,  0.7, 7],
      [34, 46,  0.0, 6],
    ];
    for (const [lx, ly, ang, len] of LEAVES) {
      for (let s = 0; s <= len; s++) {
        const wx = lx + Math.sin(ang) * s;
        const wy = ly - Math.cos(ang) * s;
        const hw = Math.sin(s / len * Math.PI) * 2.5;
        for (let w = -Math.ceil(hw); w <= Math.ceil(hw); w++) {
          const pxX = wx + Math.cos(ang) * w;
          const pxY = wy + Math.sin(ang) * w;
          const lit = Math.hypot(pxX - 34, pxY - 34) < 10.5;
          setPx(pxX, pxY, lit ? C.lf3 : s > len * 0.5 ? C.lf2 : C.lf1);
        }
      }
    }
    // Warm hanging lantern glowing inside upper dome!
    setPx(34, 24, C.ir1); setPx(34, 25, C.ir1);
    setPx(33, 27, C.gl4); setPx(34, 27, C.gl5); setPx(35, 27, C.gl4);
    setPx(33, 28, C.gl4); setPx(34, 28, C.gl5); setPx(35, 28, C.gl4);

    // Crisp wrought-iron arches, roof ribs, panes & finial spire!
    // Vertical pillars & ribs
    for (const rx of [18, 24, 29, 39, 44, 50]) {
      for (let y = 33; y <= 49; y++) {
        setPx(rx, y, rx === 18 || rx === 50 ? C.ir0 : C.ir1);
        if (rx === 18) setPx(rx + 1, y, C.ir2);
      }
    }
    // Horizontal iron sash bars
    for (const ry of [33, 39, 45, 49]) {
      for (let x = 18; x <= 50; x++) setPx(x, ry, ry === 33 ? C.ir2 : C.ir1);
    }
    // Stone base curb under glasshouse
    for (let x = 17; x <= 51; x++) {
      setPx(x, 49, C.st1); setPx(x, 50, C.st0);
    }
    // Curved iron dome outline + vertical converging ribs
    for (let a = Math.PI; a <= Math.PI * 2; a += 0.04) {
      const dx = Math.cos(a) * 16, dy = Math.sin(a) * 12;
      setPx(34 + dx, 33 + dy, a < 4.4 ? C.ir3 : C.ir1);
      setPx(34 + Math.cos(a) * 9, 33 + dy, C.ir1);
      setPx(34 + Math.cos(a) * 4, 33 + dy, C.ir2);
    }
    // Ornate roof ridge finial spike at top of dome
    setPx(34, 17, C.ir3); setPx(34, 18, C.ir2); setPx(34, 19, C.ir2);
    setPx(33, 20, C.ir3); setPx(34, 20, C.ir2); setPx(35, 20, C.ir1);
    setPx(34, 21, C.ir1);

    // Arched central doorway with glowing open interior
    for (let y = 39; y <= 49; y++) {
      for (let x = 30; x <= 38; x++) {
        if (y === 39 && (x === 30 || x === 38)) continue;
        const border = x === 30 || x === 38 || y === 39 || x === 34;
        setPx(x, y, border ? C.ir0 : (y < 44 ? C.gl4 : C.gl3));
      }
    }

    // Lush foreground bushes framing left and right corners outside greenhouse
    const BUSHES = [[13, 50, 7], [9, 54, 6], [54, 51, 7], [58, 55, 6], [19, 52, 5], [48, 53, 5]];
    for (const [bx, by, r] of BUSHES) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const c = dy < -1 && dx < 2 ? C.g3 : dy < 2 ? C.g2 : C.g1;
            setPx(bx + dx, by + dy, c);
          }
        }
      }
    }

    // 6. Enchanting twinkling yellow-green fireflies drifting inside & outside!
    for (const [bx, by, rx, ry, fx, fy, ph, bph] of FIREFLIES) {
      const x = bx + Math.sin(t * fx + ph) * rx;
      const y = by + Math.cos(t * fy + ph * 1.3) * ry;
      const glow = 0.5 + 0.5 * Math.sin(((f + bph) % 48) / 48 * Math.PI * 2);
      if (glow > 0.25) {
        const ix = Math.round(x), iy = Math.round(y);
        if (glow > 0.65) {
          setPx(ix - 1, iy, C.ff0); setPx(ix + 1, iy, C.ff0);
          setPx(ix, iy - 1, C.ff0); setPx(ix, iy + 1, C.ff0);
          setPx(ix, iy, glow > 0.85 ? C.ff3 : C.ff2);
        } else {
          setPx(ix, iy, C.ff1);
        }
      }
    }

    // 7. Crisp double-tone dark rounded vignette frame border!
    for (let y = 4; y <= 63; y++) {
      for (let x = 4; x <= 63; x++) {
        const inside = inVignette(x, y);
        if (inside) {
          const edge = !inVignette(x - 1, y) || !inVignette(x + 1, y) || !inVignette(x, y - 1) || !inVignette(x, y + 1);
          if (edge) main[y * N + x] = (x + y < 60) ? C.frameHi : C.frame;
        } else {
          const outer = inVignette(x - 1, y) || inVignette(x + 1, y) || inVignette(x, y - 1) || inVignette(x, y + 1);
          if (outer) main[y * N + x] = C.K;
        }
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return night_greenhouse_firefly_16bit;
},
function(){
const ankle_ice_wrap_16bit = (() => {
  // 足首を包む青白の保冷バンド 12fps・48コマ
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
    K: rgb("#172642"),
    // Bright aqua-cyan quilted cooling gel wrap ramp
    b0: rgb("#184f82"), b1: rgb("#237ab8"), b2: rgb("#3ba8e6"), b3: rgb("#7ad3fa"), b4: rgb("#c4f0ff"), b5: rgb("#f0fbff"),
    // Deep navy elastic interior cavity & Velcro straps
    n0: rgb("#14213d"), n1: rgb("#223861"), n2: rgb("#38568a"), n3: rgb("#5b7db5"),
    // Frosty ice crystals & sheen
    W: rgb("#ffffff"), i1: rgb("#bdf0ff"), i2: rgb("#5cc4ff"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(u, v, d, x, y) : fn);
      }
    }
  }

  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function crystal(cx, cy, size, col) {
    cx = Math.round(cx); cy = Math.round(cy);
    part(() => {
      px(cx, cy, C.W);
      if (size >= 1) {
        px(cx - 1, cy, col); px(cx + 1, cy, col);
        px(cx, cy - 1, col); px(cx, cy + 1, col);
      }
      if (size >= 2) {
        px(cx - 2, cy, C.i1); px(cx + 2, cy, C.i1);
        px(cx, cy - 2, C.i1); px(cx, cy + 2, C.i1);
        px(cx - 1, cy - 1, C.W); px(cx + 1, cy - 1, C.i1);
        px(cx - 1, cy + 1, C.i1); px(cx + 1, cy + 1, C.i1);
      }
    }, C.K);
  }

  const FLAKES = [
    [13, 30, 0, 2],
    [17, 17, 12, 1],
    [46, 23, 20, 2],
    [57, 36, 32, 1],
    [35, 14, 40, 1],
    [15, 50, 8, 1],
  ];

  function scene(f) {
    const t = f / 48 * Math.PI * 2;
    const sheen = (f % 32) / 32 * 52;

    // 1. Hollow sculpted L-shaped ankle cooling wrap body
    part(() => {
      // Main curved L-boot silhouette wrapping heel, ankle cuff, and instep
      poly([
        [18, 15], [35, 15], [38, 36], [56, 44], [55, 56], [42, 58], [19, 57], [15, 48], [16, 34]
      ], (x, y) => {
        // Soft plump cylindrical shading
        let l = 0.35 + (35 - x) * 0.012 + (40 - y) * 0.014;
        // Quilted gel-pack pillow creases
        const seamV = Math.abs(x - 27) < 0.7 && y > 22 && y < 52;
        const seamH1 = Math.abs(y - 31) < 0.7 && x > 16 && x < 36;
        const seamH2 = Math.abs(y - 44) < 0.7 && x > 16 && x < 42;
        if (seamV || seamH1 || seamH2) return C.b1;
        // Diagonal gliding icy gloss stripe!
        if (Math.abs((x + y * 0.8) - (26 + sheen)) < 3.0) return C.b5;
        if (l > 0.78) return C.b4;
        if (l > 0.56) return C.b3;
        if (l > 0.34) return C.b2;
        if (l > 0.16) return C.b1;
        return C.b0;
      });
      // Soft padded curved heel cup highlight
      oval(21, 50, 5.5, 5.5, (u, v, d) => d > 0.65 ? C.b1 : u < 0 ? C.b3 : C.b2);
      // Soft cool-slate interior opening at TOP ankle cuff
      oval(26.5, 15.5, 8.2, 3.0, (u, v) => v > 0.2 ? C.n2 : C.n1);
      // Soft white trim edge around top cuff rim
      for (let x = 18; x <= 35; x++) {
        const y = 18 - Math.round(Math.abs(x - 26.5) * 0.14);
        px(x, y, x < 28 ? C.b5 : C.b3);
      }
      // Soft cool-slate interior opening at RIGHT foot cuff
      oval(55, 50, 3.2, 6.0, (u, v) => u < -0.2 ? C.n2 : C.n1);
      // Crisp bright trim along right cuff
      for (let y = 44; y <= 56; y++) px(52, y, y < 50 ? C.b4 : C.b2);
    }, C.K);

    // 2. Dark navy Velcro elastic straps wrapping shin & instep!
    part(() => {
      // Upper ankle strap
      poly([[15, 23], [37, 22], [38, 28], [15, 29]], (x, y) => {
        if (y === 23 || y === 22) return C.n2;
        if (y > 26) return C.n0;
        return x < 28 ? C.n1 : C.n0;
      });
      // Cute rounded Velcro tab badge
      poly([[29, 22], [36, 22], [37, 28], [29, 28]], (x, y) => y < 24 ? C.b4 : C.b2);
      px(34, 24, C.W); px(34, 25, C.W);

      // Diagonal forefoot / arch strap
      poly([[33, 39], [42, 41], [44, 57], [36, 58]], (x, y) => {
        if (x < 37) return C.n2;
        if (x > 41) return C.n0;
        return C.n1;
      });
      poly([[35, 46], [42, 47], [42, 52], [35, 52]], (x, y) => y < 48 ? C.b4 : C.b2);
    }, C.K);

    // 3. Cute embossed white snowflake emblem on side ankle gel chamber!
    const fx = 24, fy = 37;
    px(fx, fy, C.W);
    for (let k = 1; k <= 3; k++) {
      px(fx - k, fy, C.W); px(fx + k, fy, C.W);
      px(fx, fy - k, C.W); px(fx, fy + k, C.W);
    }
    px(fx - 2, fy - 2, C.b5); px(fx + 2, fy - 2, C.b5);
    px(fx - 2, fy + 2, C.b5); px(fx + 2, fy + 2, C.b5);

    // 4. Floating chilly white/ice-blue crystal particles drifting lazily upward!
    for (let i = 0; i < FLAKES.length; i++) {
      const [bx, by, ph, sz] = FLAKES[i];
      const p = ((f + ph) % 48) / 48;
      const sway = Math.sin(p * Math.PI * 2 + i) * 2.2;
      const cy = by - p * 9 + 4;
      if (cy >= 6 && cy <= 60) {
        const blink = Math.sin(p * Math.PI);
        if (blink > 0.15) crystal(bx + sway, cy, blink > 0.65 ? sz : 0, C.i1);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ankle_ice_wrap_16bit;
},
function(){
const co_op_ping_beacon_ui_16bit = (() => {
  // 仲間へ合図を送る光のビーコンUI 12fps・48コマ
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
    // Deep azure-indigo ink outline so white beam & diamond POP unmistakably on light backgrounds!
    K: rgb("#162c54"),
    b0: rgb("#1c58a8"), b1: rgb("#288ae6"), b2: rgb("#59c8ff"), b3: rgb("#a8ebff"), b4: rgb("#e6faff"), W: rgb("#ffffff"),
    // Subtle gold spark accents at diamond apex
    y1: rgb("#ffe054"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawRingOval(cx, cy, rx, ry, thick, col, innerCol, edge) {
    part(() => {
      for (let y = Math.floor(cy - ry - thick); y <= Math.ceil(cy + ry + thick); y++) {
        for (let x = Math.floor(cx - rx - thick); x <= Math.ceil(cx + rx + thick); x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          const d = Math.hypot(u, v);
          if (d >= 1 - thick / rx && d <= 1 + thick / rx) {
            px(x, y, v < 0 ? (innerCol || col) : col);
          }
        }
      }
    }, edge);
  }

  function drawDiamond(cx, cy, rx, ry) {
    cx = Math.round(cx); cy = Math.round(cy);
    part(() => {
      for (let dy = -ry; dy <= ry; dy++) {
        const hw = Math.round((1 - Math.abs(dy) / ry) * rx);
        for (let dx = -hw; dx <= hw; dx++) {
          let c;
          // Crisp 4-facet crystalline diamond shading
          if (dx <= 0 && dy <= 0) c = C.W;
          else if (dx > 0 && dy <= 0) c = C.b3;
          else if (dx <= 0 && dy > 0) c = C.b2;
          else c = C.b1;
          // Inner glowing diamond core
          if (Math.abs(dx) * ry + Math.abs(dy) * rx < rx * ry * 0.48) {
            c = dx <= 0 && dy <= 0 ? C.W : C.b4;
          }
          // Bright crisp bevel rim highlight
          if (Math.abs(dx) === hw && dy < 0 && dx < 0) c = C.W;
          px(cx + dx, cy + dy, c);
        }
      }
    }, C.K);
  }

  function scene(f) {
    const t = f / 48 * Math.PI * 2;
    const cx = 34, baseY = 52;

    // 1. Two staggered expanding ripple rings sweeping smoothly outward across the ground!
    for (let i = 0; i < 2; i++) {
      const p = ((f + i * 24) % 48) / 48; // 0 = center, 1 = wide rim
      const rx = 7 + p * 18.5;
      const ry = 2.6 + p * 6.5;
      const col = p < 0.45 ? C.b3 : p < 0.78 ? C.b2 : C.b1;
      const edge = p < 0.85 ? C.K : C.b0;
      drawRingOval(cx, baseY, rx, ry, p > 0.72 ? 1.1 : 1.8, col, p < 0.6 ? C.W : C.b3, edge);
    }

    // 2. Main grounded cyan target ring + crisp cardinal N/S/E/W chevron pips
    drawRingOval(cx, baseY, 14.5, 5.2, 2.0, C.b2, C.b4, C.K);
    // Cardinal diamond pips on main ground ring
    for (const [pxX, pxY] of [[cx - 17, baseY], [cx + 17, baseY], [cx, baseY + 6]]) {
      part(() => {
        px(pxX, pxY, C.W);
        px(pxX - 1, pxY, C.b2); px(pxX + 1, pxY, C.b2);
      }, C.K);
    }

    // 3. Straight radiant vertical light pillar anchored on ground center rising upward!
    const beamTop = 24;
    part(() => {
      for (let y = beamTop; y <= baseY; y++) {
        const u = (y - beamTop) / (baseY - beamTop); // 0 = top, 1 = ground base
        const hw = Math.round(3.5 + (u > 0.82 ? (u - 0.82) * 20 : 0) + (u < 0.1 ? 0.5 : 0));
        for (let dx = -hw; dx <= hw; dx++) {
          const adx = Math.abs(dx);
          let c = C.W;
          if (adx === hw) c = C.b1;
          else if (adx === hw - 1) c = C.b2;
          else if (adx === hw - 2 && hw >= 4) c = C.b3;
          else if (adx <= 1) c = C.W;
          else c = C.b4;
          px(cx + dx, y, c);
        }
      }
      // Subtle upward-scrolling energy chevrons inside beam!
      for (let k = 0; k < 3; k++) {
        const cy = baseY - 3 - ((f * 1.1 + k * 9) % 27);
        if (cy >= beamTop + 2 && cy <= baseY - 2) {
          px(cx, cy - 1, C.b2);
          px(cx - 1, cy, C.b1); px(cx + 1, cy, C.b1);
          px(cx - 2, cy + 1, C.b2); px(cx + 2, cy + 1, C.b2);
        }
      }
      // Bright flare star base contact disc right where pillar meets the ground!
      for (let dx = -6; dx <= 6; dx++) {
        px(cx + dx, baseY, Math.abs(dx) < 3 ? C.W : C.b3);
      }
    }, C.K);

    // 4. Bouncy faceted waypoint diamond floating cheerfully above the light column!
    const bounce = Math.sin(t * 2);
    const dy = Math.round(bounce * 2.5);
    const diaY = 17 + dy;
    drawDiamond(cx, diaY, 9, 8);

    // Crisp side ping sparkles popping at apex of bounce
    if (bounce < -0.25) {
      part(() => {
        px(cx - 12, diaY, C.W);
        px(cx - 13, diaY, C.y1); px(cx - 11, diaY, C.b3);
        px(cx - 12, diaY - 1, C.b3); px(cx - 12, diaY + 1, C.b3);
        px(cx + 12, diaY, C.W);
        px(cx + 13, diaY, C.y1); px(cx + 11, diaY, C.b3);
        px(cx + 12, diaY - 1, C.b3); px(cx + 12, diaY + 1, C.b3);
      }, C.K);
    }
    // Small rising sparkle motes beside beam
    for (let i = 0; i < 2; i++) {
      const p = ((f + i * 24) % 48) / 48;
      const my = 48 - p * 22;
      const mx = i === 0 ? cx - 9 : cx + 9;
      if (p < 0.85) {
        part(() => { px(mx, my, C.W); px(mx, my + 1, C.b2); }, C.K);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return co_op_ping_beacon_ui_16bit;
},
function(){
const shell_cameo_oval_brooch_16bit = (() => {
  // 横顔が浮かぶ桃色貝のカメオ 12fps・48コマ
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
    K: rgb("#381d22"),
    // Ornate antique-gold beaded bezel ramp
    g0: rgb("#5c310e"), g1: rgb("#9c5b1a"), g2: rgb("#d69529"), g3: rgb("#f7cb4f"), g4: rgb("#fff4ad"), W: rgb("#ffffff"),
    // Warm coral-peach carved shell background ramp
    c0: rgb("#8f3942"), c1: rgb("#bd5358"), c2: rgb("#e37b76"), c3: rgb("#f7a99f"), c4: rgb("#ffd1c7"),
    // Delicate carved ivory relief profile ramp
    i0: rgb("#cfa59c"), i1: rgb("#e8c8c0"), i2: rgb("#f7eae3"), i3: rgb("#fff9f5"),
    // Subtle rosy accent flower wreath in hair
    fl0: rgb("#e86c82"), fl1: rgb("#ffadbc"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Hand-sculpted classic left-facing cameo silhouette (clean sloped forehead, dainty nose, lips, chin, slender neck, high tucked chignon bun!)
  const PROFILE = [
    "          #####         ",
    "        ##HHHHH##       ",
    "       #HHH#HH#HH#      ",
    "       #H#F#HH#HHH##    ",
    "      #HH#FPF#HHHHH#    ",
    "      #HH##FFF#HHHH#    ",
    "      #HHH###H#HHH#     ",
    "     ##HHHH##HH#H##     ",
    "    #HHHHHH##HHH##      ",
    "     ###HHH##HHH#       ",
    "     ##HHH##HHH#        ",
    "      ####HHHH#         ",
    "        #HHHHH#         ",
    "        #HHHHH#         ",
    "        #HHHHHH#        ",
    "        #HHHHHHH#       ",
    "       #HHHHHHHH#       ",
    "      #HHHHHHHHH#       ",
    "     #HHHHHHHHHHH#      ",
    "    #HHHHHHHHHHHH#      ",
    "   #HHHH#HHHHHHHH#      ",
    "   #HHH# #HHHHHHH#      ",
    "    ###   #######       ",
  ];

  function scene(f) {
    const t = f / 48 * Math.PI * 2;
    const cx = 34, cy = 34;
    const lightAng = t - Math.PI * 0.5; // smoothly sweeps clockwise around golden beaded frame!

    // 1. Ornate top pendant bail loop & bottom teardrop pearl charm
    part(() => {
      // Top gold bail ring
      for (let dy = -3; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d >= 1.4 && d <= 3.1) px(cx + dx, 10 + dy, dy < 0 ? C.g3 : C.g1);
        }
      }
      // Bottom gold cradle + ivory teardrop pearl
      px(cx - 2, 56, C.g2); px(cx, 56, C.g3); px(cx + 2, 56, C.g1);
      for (let dy = 0; dy <= 3; dy++) {
        const hw = dy <= 1 ? 2 : 1;
        for (let dx = -hw; dx <= hw; dx++) {
          px(cx + dx, 57 + dy, dx < 0 && dy < 2 ? C.i3 : dy === 3 ? C.i0 : C.i2);
        }
      }
      px(cx - 1, 58, C.W);
    }, C.K);

    // 2. Main oval antique-gold brooch base frame
    part(() => {
      for (let y = 9; y <= 59; y++) {
        for (let x = 12; x <= 56; x++) {
          const u = (x - cx) / 19.5, v = (y - cy) / 23.0;
          const d = Math.hypot(u, v);
          if (d <= 1.02) {
            if (d > 0.78) {
              // Beveled gold frame rim
              const l = 0.35 + 0.65 * (-0.5 * u - 0.5 * v + 0.35);
              let c = l > 0.85 ? C.g4 : l > 0.62 ? C.g3 : l > 0.38 ? C.g2 : C.g1;
              if (d > 0.96 || (d < 0.82 && u + v < 0)) c = C.g0;
              // Crisp inner rim gold catchlight
              if (d >= 0.82 && d <= 0.87) c = u + v < 0.2 ? C.g4 : C.g1;
              px(x, y, c);
            } else {
              // Soft coral-peach carved oval shell background!
              const su = u / 0.78, sv = v / 0.78;
              const sd = Math.hypot(su, sv);
              const sheenPos = ((f % 48) / 48) * 2.8 - 1.4;
              let c = C.c2;
              if (sd > 0.85) c = C.c0;
              else if (sd > 0.66) c = C.c1;
              else if (su * 0.6 + sv * 0.5 < -0.15) c = C.c4;
              else if (su * 0.6 + sv * 0.5 < 0.25) c = C.c3;
              // Soft diagonal luster gliding across coral shell
              if (Math.abs((su + sv * 0.7) - sheenPos) < 0.16 && sd < 0.78) {
                c = C.c4;
              }
              px(x, y, c);
            }
          }
        }
      }

      // 3. Delicate sculpted ivory lady profile with hair bun & tiny blossom!
      const ox = cx - 10, oy = cy - 11;
      for (let r = 0; r < PROFILE.length; r++) {
        const row = PROFILE[r];
        for (let col = 0; col < row.length; col++) {
          const ch = row[col];
          if (ch === " ") continue;
          const x = ox + col, y = oy + r;
          // Soft carved drop-shadow cast onto coral shell slightly down-right
          if (col + 1 < row.length && row[col + 1] === " ") px(x + 1, y + 1, C.c0);
          if (ch === "#") px(x, y, C.i1);
          else if (ch === "H") px(x, y, col <= 11 && r >= 6 && r <= 12 ? C.i3 : C.i2);
          else if (ch === "F") px(x, y, C.fl0);
          else if (ch === "P") px(x, y, C.W);
        }
      }
      // Subtle delicate lash/brow accent & hair wave shadow
      px(ox + 7, oy + 7, C.i0); px(ox + 8, oy + 7, C.i0);
      px(ox + 14, oy + 4, C.i0); px(ox + 13, oy + 6, C.i0);
      // Graceful left-facing nose tip, chin & shoulder highlights
      px(ox + 5, oy + 8, C.W); px(ox + 6, oy + 8, C.W);
      px(ox + 6, oy + 11, C.W);
      px(ox + 9, oy + 18, C.W); px(ox + 10, oy + 19, C.W);
    }, C.K);

    // 4. Perimeter antique-gold pearl beads with a soft radiant traveling glint!
    const BEADS = 20;
    for (let i = 0; i < BEADS; i++) {
      const ang = (i / BEADS) * Math.PI * 2 - Math.PI * 0.5;
      const bx = cx + Math.cos(ang) * 19.0;
      const by = cy + Math.sin(ang) * 22.5;
      let diff = Math.abs(ang - lightAng);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      const lit = Math.max(0, 1 - diff / 0.72);
      part(() => {
        const ix = Math.round(bx), iy = Math.round(by);
        px(ix, iy, lit > 0.55 ? C.W : lit > 0.2 ? C.g4 : C.g3);
        px(ix + 1, iy, lit > 0.7 ? C.g4 : C.g2);
        px(ix, iy + 1, lit > 0.4 ? C.g3 : C.g1);
        px(ix + 1, iy + 1, lit > 0.65 ? C.g2 : C.g0);
      }, C.K);

      // Tiny traveling cross-star spark directly on brightest bead!
      if (lit > 0.86) {
        const sx = Math.round(bx), sy = Math.round(by);
        part(() => {
          px(sx, sy, C.W);
          px(sx - 2, sy, C.g4); px(sx + 2, sy, C.g4);
          px(sx, sy - 2, C.g4); px(sx, sy + 2, C.g4);
          px(sx - 1, sy, C.W); px(sx + 1, sy, C.W);
          px(sx, sy - 1, C.W); px(sx, sy + 1, C.W);
        }, C.K);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shell_cameo_oval_brooch_16bit;
},
function(){
const audio_noise_cancel_ui_16bit = (() => {
  // 雑音を消す青いヘッドホン波UI 12fps・48コマ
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
    K: rgb("#111729"),
    // Deep navy over-ear headphone frame ramp
    n0: rgb("#14203b"), n1: rgb("#213661"), n2: rgb("#35568f"), n3: rgb("#5780bf"), n4: rgb("#93b8eb"),
    // Plush dark slate ear cushions
    c0: rgb("#1c2233"), c1: rgb("#2e3852"), c2: rgb("#495778"),
    // Vibrant red jagged noise spikes
    r0: rgb("#7a1228"), r1: rgb("#d1243b"), r2: rgb("#ff5468"), r3: rgb("#ffc2c9"),
    // Serene clear sky-blue silence wave ring in center
    s0: rgb("#184d96"), s1: rgb("#2c8df2"), s2: rgb("#69d1ff"), s3: rgb("#ccf5ff"), W: rgb("#ffffff"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(u, v, d, x, y) : fn);
      }
    }
  }

  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawNoiseBolt(side, xOuter, yCenter, amp, jitter) {
    // amp in [0..1] controls spike width/height as red noise vanishes!
    if (amp < 0.08) return;
    part(() => {
      const pts = [];
      const h = 13 * amp;
      const spikes = 5;
      for (let i = 0; i <= spikes; i++) {
        const u = i / spikes;
        const y = yCenter - h + u * h * 2;
        const zig = (i % 2 === 0 ? -1 : 1) * (3.2 * amp + (i === 2 || i === 3 ? jitter : 0));
        pts.push([xOuter + side * zig, y]);
      }
      for (let i = 0; i < pts.length - 1; i++) {
        seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], amp > 0.6 ? C.r2 : C.r1, 2);
      }
      // Crisp hot-pink specular peaks on tips
      for (let i = 1; i < pts.length - 1; i += 2) px(pts[i][0], pts[i][1], C.r3);
    }, C.r0);
  }

  function drawSilenceRing(cx, cy, r, bright) {
    if (r < 2) return;
    part(() => {
      for (let a = 0; a < Math.PI * 2; a += 0.06) {
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        const col = Math.sin(a - 0.7) < -0.2 ? C.W : bright > 0.5 ? C.s3 : C.s2;
        px(x, y, col);
        px(cx + Math.cos(a) * (r - 1.1), cy + Math.sin(a) * (r - 1.1), C.s1);
      }
    }, C.s0);
  }

  function scene(f) {
    const t = f / 48 * Math.PI * 2;
    const cx = 34;

    // 48-frame story loop:
    // 0..14: red noise spikes jitter vigorously; serene blue ring steady
    // 14..26: red spikes shrink cleanly down & vanish; blue silence ring blooms & gleams!
    // 26..40: serene blue ring breathes softly before gentle noise returns
    let noiseAmp = 0;
    let calmAmp = 0;
    if (f < 14) {
      noiseAmp = 1.0 - (f / 14) * 0.1;
      calmAmp = 0.45 + (f / 14) * 0.15;
    } else if (f < 26) {
      const k = (f - 14) / 12;
      noiseAmp = Math.max(0, 0.9 * (1 - k * 1.1));
      calmAmp = 0.6 + k * 0.4;
    } else if (f < 40) {
      noiseAmp = 0;
      calmAmp = 1.0 - Math.abs(f - 33) * 0.025;
    } else {
      const k = (f - 40) / 8;
      noiseAmp = k * 0.95;
      calmAmp = 1.0 - k * 0.55;
    }

    // 1. Thick curved navy over-ear headphone headband arch
    part(() => {
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.025) {
        const padThick = Math.sin(a - Math.PI) > 0.45 ? 3.2 : 2.2;
        for (let dr = -padThick; dr <= padThick; dr++) {
          const x = cx + Math.cos(a) * (17.0 + dr);
          const y = 32 + Math.sin(a) * (16.5 + dr);
          let c = C.n1;
          if (dr >= 1.1) c = a < 4.4 ? C.n4 : C.n3;
          else if (dr >= -0.2) c = C.n2;
          else if (dr < -1.4) c = C.n0;
          px(x, y, c);
        }
      }
      // Subtle top cushion glossy stripe
      for (let dx = -5; dx <= 5; dx++) px(cx + dx, 14, dx < 1 ? C.n4 : C.n3);
      // Brushed metal swivel stems flush into earcups
      rect(cx - 19, 31, 4, 8, C.s2);
      rect(cx + 15, 31, 4, 8, C.s2);
      rect(cx - 18, 31, 2, 8, C.W);
      rect(cx + 16, 31, 2, 8, C.s3);
    }, C.K);

    // 2. Chunky navy earcups & soft plush inward cushions!
    for (const side of [-1, 1]) {
      const ex = cx + side * 14.5;
      const ey = 44;
      part(() => {
        // Outer rounded navy dome shell
        oval(ex + side * 1.5, ey, 5.6, 10.2, (u, v) => {
          if (side * u > 0.35 && v < 0.2) return C.n3;
          if (v < -0.55) return C.n4;
          if (v > 0.55 || side * u > 0.7) return C.n0;
          return C.n2;
        });
        // Inner dark slate memory-foam cushion facing inward
        oval(ex - side * 2.6, ey, 3.6, 10.8, (u, v) => {
          if (v < -0.45) return C.c2;
          if (v > 0.5) return C.c0;
          return C.c1;
        });
        // Tiny glowing blue active-ANC status LED pip on outer cup
        px(ex + side * 3, ey + 1, calmAmp > 0.5 ? C.s3 : C.s1);
        px(ex + side * 3, ey - 1, C.n4);
      }, C.K);
    }

    // 3. Serene sky-blue silence wave ring glowing in the center gap between earcups!
    const rOuter = Math.round(4.5 + calmAmp * 4.5);
    drawSilenceRing(cx, 44, rOuter, calmAmp);
    if (calmAmp > 0.55) {
      drawSilenceRing(cx, 44, Math.max(2, rOuter - 3), 1.0);
    }
    // Crisp calm center core dot & twinkle cross when fully quiet
    part(() => {
      px(cx, 44, C.W);
      if (calmAmp > 0.65) {
        px(cx - 1, 44, C.s3); px(cx + 1, 44, C.s3);
        px(cx, 43, C.s3); px(cx, 45, C.s3);
      }
    }, C.s0);

    // 4. Jagged red noise spikes outside left & right earcups shrinking cleanly away!
    const jit = Math.sin(t * 10) * 1.1;
    drawNoiseBolt(-1, 10, 44, noiseAmp, jit);
    drawNoiseBolt( 1, 57, 44, noiseAmp, -jit);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return audio_noise_cancel_ui_16bit;
}
]);
