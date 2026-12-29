window.pixelBatch("7251-16bit",[
function(){
const sumo_kesho_mawashi_16bit = (() => {
  // 金刺繍の華やかな化粧まわし 12fps・48コマ
  const N = 72;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    const v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[h] = v;
    return v;
  }

  const INK = rgb(K);
  const NAVY_DD = rgb("#10173d");
  const NAVY_D = rgb("#18255c");
  const NAVY_M = rgb("#243b85");
  const NAVY_L = rgb("#3454b0");
  const NAVY_H = rgb("#4e73d6");
  const GOLD_DD = rgb("#6b400b");
  const GOLD_D = rgb("#a66b14");
  const GOLD_M = rgb("#dfa126");
  const GOLD_L = rgb("#ffd14a");
  const GOLD_H = rgb("#fff099");
  const WHT = rgb("#fffdf0");
  const CRIM_D = rgb("#731526");
  const CRIM_M = rgb("#b82538");
  const CRIM_L = rgb("#e64552");
  const SILK_D = rgb("#151f4d");
  const SILK_L = rgb("#2d4794");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function sparkle(x, y, r, col) {
    if (r <= 0) return;
    px(x, y, WHT);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : GOLD_H;
      px(x - k, y, c); px(x + k, y, c);
      px(x, y - k, c); px(x, y + k, c);
    }
  }

  function drawEmbroidery(f) {
    // Center rising sun at (36, 29) inside panel (x: 19..52, y: 17..45)
    const cx = 36, cy = 28;
    const gleamX = (f % 48) * 1.4 - 6;

    // Alternating golden sun rays radiating behind rising sun
    for (let y = 17; y <= 37; y++) {
      for (let x = 20; x <= 51; x++) {
        const dx = x - cx, dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < 6.5 || dist > 16.5) continue;
        if (dy > 5) continue;
        const ang = Math.atan2(dy, dx);
        const ray = Math.floor(((ang + Math.PI) / Math.PI) * 11);
        if ((ray & 1) === 0 && dist < 14.5 - (ray % 3) * 0.4) {
          let c = dist < 10 ? GOLD_L : GOLD_M;
          if (Math.abs(dx - (gleamX - 18)) < 2.2) c = GOLD_H;
          px(x, y, c);
        }
      }
    }

    // Main golden sun disc (plump embroidered medallion)
    for (let y = cy - 7; y <= cy + 7; y++) {
      for (let x = cx - 7; x <= cx + 7; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > 6.6) continue;
        let c = GOLD_M;
        if (d > 5.5) c = GOLD_D;
        else if (dx + dy < -2) c = GOLD_H;
        else if (dx + dy < 2.5) c = GOLD_L;
        if (Math.abs((x - 19) + (y - 17) - gleamX) < 2.0) c = WHT;
        px(x, y, c);
      }
    }

    // Decorative stylized golden crest waves sweeping across lower half (y:33..45)
    for (let x = 19; x <= 52; x++) {
      // Back wave ridge
      const w1 = 36 + Math.round(Math.sin((x - 18) * 0.36) * 2.4);
      for (let y = w1; y <= 45; y++) {
        let c = NAVY_D;
        if (y === w1) c = GOLD_H;
        else if (y === w1 + 1) c = GOLD_L;
        else if (y === w1 + 2) c = GOLD_M;
        else if (y === w1 + 3) c = GOLD_D;
        px(x, y, c);
      }
      // Mid overlapping scalloped wave
      const w2 = 40 + Math.round(Math.sin((x - 12) * 0.42 + 1.2) * 2.1);
      for (let y = w2; y <= 45; y++) {
        let c = GOLD_D;
        if (y === w2) c = GOLD_H;
        else if (y === w2 + 1) c = GOLD_L;
        else if (y === w2 + 2) c = GOLD_M;
        else if (y === w2 + 3 && ((x & 1) === 0)) c = NAVY_M;
        px(x, y, c);
      }
    }

    // Curling foam wave crests & stylized claw curls on left and right
    const curlL = [[23, 33], [24, 32], [26, 32], [27, 33], [25, 34]];
    for (const [qx, qy] of curlL) px(qx, qy, GOLD_H);
    const curlR = [[48, 33], [47, 32], [45, 32], [44, 33], [46, 34]];
    for (const [qx, qy] of curlR) px(qx, qy, GOLD_H);
    // Tiny embroidered spray dots
    px(22, 31, WHT); px(29, 32, GOLD_H); px(42, 32, GOLD_H); px(49, 31, WHT);
  }

  function render(f) {
    main.fill(0);
    const ang = f * Math.PI * 2 / 48;

    // 1. Thick curved ceremonial waistband / sash wraps around upper hips
    part(() => {
      for (let x = 9; x <= 62; x++) {
        const curve = Math.round(Math.abs(x - 35.5) * -0.05);
        const y0 = 11 + curve;
        const y1 = 18 + curve;
        for (let y = y0; y <= y1; y++) {
          let c = NAVY_M;
          if (y === y0) c = NAVY_H;
          else if (y === y0 + 1) c = NAVY_L;
          else if (y >= y1 - 1) c = NAVY_DD;
          else if (y === y1 - 2) c = NAVY_D;
          // Diagonal silk sash twist seams on left & right wings
          if ((x < 22 || x > 49) && ((x + y) % 5 === 0)) c = NAVY_D;
          px(x, y, c);
        }
      }
      // Rounded gold-embroidered waist trim band right above apron
      rect(15, 16, 42, 2, GOLD_M);
      rect(15, 16, 42, 1, GOLD_L);
      rect(15, 18, 42, 1, CRIM_M);
    }, INK);

    // 2. Main hanging apron panel (slightly billowing royal ultramarine velvet)
    part(() => {
      const swayPanel = Math.sin(ang) * 0.6;
      for (let y = 17; y <= 49; y++) {
        const t = (y - 17) / 32;
        const halfW = 19 + t * 2.5;
        const cx = 36 + swayPanel * t;
        const lx = Math.round(cx - halfW);
        const rx = Math.round(cx + halfW);
        for (let x = lx; x <= rx; x++) {
          const edgeL = x - lx;
          const edgeR = rx - x;
          const edgeB = 49 - y;
          const isOuterGold = (edgeL <= 2 || edgeR <= 2 || edgeB <= 2);
          const isCrimsonPipe = (edgeL === 3 || edgeR === 3 || edgeB === 3);

          if (isOuterGold) {
            let c = GOLD_M;
            if (edgeL === 0 || (edgeB === 2 && x < 48)) c = GOLD_H;
            else if (edgeR === 0 || edgeB === 0) c = GOLD_DD;
            else if (edgeR === 1 || edgeB === 1) c = GOLD_D;
            else if (edgeL === 1) c = GOLD_L;
            // Subtle brocade bead pattern along gold frame
            if ((edgeL === 1 || edgeR === 1) && (y % 4 === 0)) c = GOLD_DD;
            if (edgeB === 1 && (x % 4 === 0)) c = GOLD_H;
            px(x, y, c);
          } else if (isCrimsonPipe) {
            px(x, y, edgeR === 3 || edgeB === 3 ? CRIM_D : CRIM_L);
          } else {
            // Deep lustrous ultramarine silk body with subtle vertical folds
            const fold = Math.sin((x - 19) * 0.42);
            let c = NAVY_M;
            if (fold > 0.55) c = NAVY_L;
            else if (fold < -0.55) c = NAVY_D;
            if (edgeR <= 5 || edgeB <= 5) c = NAVY_D;
            if (x >= 20 && x <= 23 && y <= 30) c = NAVY_H;
            px(x, y, c);
          }
        }
      }

      // Draw rich golden rising sun & stylized wave embroidery inside panel!
      drawEmbroidery(f);

      // Tiny braided crimson tie cord hanging from top-left and top-right corners
      for (const side of [-1, 1]) {
        const kx = 36 + side * 19;
        px(kx, 18, CRIM_L); px(kx + side, 19, CRIM_M); px(kx + side, 20, CRIM_D);
      }
    }, INK);

    // 3. Long majestic swaying golden fringe tassels (`sagari`) below the hem!
    const count = 13;
    for (let i = 0; i < count; i++) {
      const bx = 18 + i * 3;
      const by = 49;
      // Traveling majestic wave sway along tassel curtain
      const phase = ang - i * 0.24;
      const tipSway = Math.sin(phase) * 2.8 + Math.sin(ang * 2 - i * 0.4) * 0.6;
      const len = 12 + (i % 2 === 0 ? 1 : 0);

      part(() => {
        // Small knotted collar bead where each tassel joins hem
        px(bx, by, GOLD_H);
        px(bx + 1, by, GOLD_D);
        // Hanging thick silk gold strand bending gracefully!
        for (let k = 1; k <= len; k++) {
          const t = k / len;
          const dx = Math.round(tipSway * t * t);
          const x = bx + dx;
          const y = by + k;
          const glint = Math.abs(Math.sin(ang - i * 0.5 + t * 2)) > 0.94;
          let cL = GOLD_L, cR = GOLD_D;
          if (k === 1) { cL = CRIM_L; cR = CRIM_D; } // red silk binding wrap
          else if (glint) { cL = WHT; cR = GOLD_H; }
          else if (k === len) { cL = GOLD_M; cR = GOLD_DD; }
          else if (k >= len - 3) { cL = GOLD_H; cR = GOLD_M; }
          px(x, y, cL);
          px(x + 1, y, cR);
        }
      }, INK);
    }

    // Diagonal decorative shimmer star glints across embroidered sun & gold tassels
    const t1 = f % 48;
    if (t1 >= 6 && t1 <= 13) sparkle(32, 23, [0, 1, 2, 3, 2, 1, 0, 0][t1 - 6], GOLD_H);
    if (t1 >= 22 && t1 <= 29) sparkle(44, 38, [0, 1, 2, 2, 1, 1, 0, 0][t1 - 22], GOLD_H);
    if (t1 >= 34 && t1 <= 41) sparkle(24 + Math.round(Math.sin(ang) * 2), 57, [0, 1, 2, 2, 1, 0, 0, 0][t1 - 34], GOLD_L);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sumo_kesho_mawashi_16bit;
},
function(){
const bent_plywood_sheet_16bit = (() => {
  // 美しく曲がる積層合板の波板 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    const v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[h] = v;
    return v;
  }

  const INK = rgb(K);
  // Warm light birch plywood top/back face ramp (silky pale wood!)
  const FACE_DD = rgb("#a3703f");
  const FACE_D = rgb("#c9935a");
  const FACE_M = rgb("#e3b67c");
  const FACE_L = rgb("#f2d4a0");
  const FACE_H = rgb("#fae6bf");
  const FACE_HI = rgb("#fff8e6");
  const FACE_R = [FACE_DD, FACE_D, FACE_M, FACE_L, FACE_H, FACE_HI];
  // Crisp laminated edge veneer plies (7 alternating dark/light wood strata!)
  const PLIES = [
    rgb("#fae4bc"), // outer light birch
    rgb("#8c532a"), // dark glue/grain ply
    rgb("#eed09c"), // pale maple core
    rgb("#754222"), // rich dark center ply
    rgb("#f2d8aa"), // pale maple core
    rgb("#995c30"), // dark inner ply
    rgb("#fff0cf")  // bottom bright birch
  ];
  const GRAIN_D = rgb("#c4905a");
  const GRAIN_L = rgb("#fff2d4");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    main.fill(0);
    const a = f * Math.PI * 2 / 48;
    // Gentle elastic flex bending the S-curve slightly!
    const amp = 10.5 + Math.sin(a) * 1.9;
    const tilt = Math.sin(a - 0.5) * 1.4;
    // Smooth glossy sheen gliding along the wood curve
    const sheenU = ((f % 48) / 48) * 1.5 - 0.25;

    // 3/4 ribbon depth projection vector: back edge shifts (+dxB, -dyB)
    const dxB = 13;
    const dyB = 16;
    const thick = 8; // crisp thick laminated edge showing 7 clear wood plies!

    // Parametric S-wave height along normalized u in [0..1]
    function waveY(u) {
      // Smooth S-curve: left arches UP, right sweeps DOWN
      return 39 - Math.cos(u * Math.PI * 1.65 - 0.15) * amp * 0.5 - Math.sin(u * Math.PI * 2) * amp * 0.72 + (u - 0.5) * tilt;
    }

    function waveSlope(u) {
      return (waveY(u + 0.01) - waveY(u - 0.01)) / 0.02;
    }

    // 1. Wide curved upper/back birch wood surface (painter's order: draw back-to-front!)
    part(() => {
      const stepsX = 120;
      const stepsV = 26;
      for (let iv = stepsV; iv >= 0; iv--) {
        const v = iv / stepsV; // 1 = far back edge, 0 = front cut edge
        for (let ix = 0; ix <= stepsX; ix++) {
          const u = ix / stepsX;
          const x = 6 + u * 41 + v * dxB;
          const yTop = waveY(u) - v * dyB;
          const slope = waveSlope(u);
          // Normal brightness: crests & left-facing slopes catch warm sunlight, troughs darken
          let lit = 0.62 - slope * 0.014 - v * 0.18 + Math.sin(u * Math.PI * 2 + 0.8) * 0.15;
          // Soft sheen sweep gliding smoothly across grain!
          const sheenDist = Math.abs(u - sheenU + v * 0.18);
          if (sheenDist < 0.075) lit += 0.34;
          else if (sheenDist < 0.13) lit += 0.16;

          let idx = Math.max(0, Math.min(FACE_R.length - 1, Math.floor(lit * FACE_R.length)));
          let col = FACE_R[idx];

          // Smooth curved birch wood grain lines running longitudinally across S-sheet
          const gWave = v * 9 + Math.sin(u * 8.0 + v * 1.8) * 0.65;
          const gFrac = gWave - Math.floor(gWave);
          if (gFrac < 0.09) col = sheenDist < 0.09 ? GRAIN_L : GRAIN_D;
          // Crisp far edge subtle highlight line
          if (iv === stepsV) col = FACE_H;
          if (ix === stepsX) col = FACE_D;

          px(x, yTop, col);
          px(x, yTop + 1, col);
        }
      }
    }, INK);

    // 2. Underside shadow lip visible along the far-right curving downward turn
    part(() => {
      for (let ix = 0; ix <= 100; ix++) {
        const u = ix / 100;
        const x = 6 + u * 41;
        const y0 = waveY(u);
        const slope = waveSlope(u);
        // Right back edge drop when visible on the sweeping arch
        if (u > 0.62) {
          const rx = x + dxB * (u - 0.62) / 0.38;
          const ry = y0 - dyB * (u - 0.62) / 0.38;
          for (let j = 0; j < thick; j++) {
            px(rx, ry + j, j % 2 === 0 ? FACE_D : FACE_DD);
          }
        }
        // Dark crisp inner underside lip under high arch
        if (slope < -15) {
          px(x + 1, y0 + thick + 1, FACE_DD);
        }
      }
    }, INK);

    // 3. Thick front laminated cross-section edge (HERO detail: crisp alternating wood plies!)
    part(() => {
      for (let ix = 0; ix <= 160; ix++) {
        const u = ix / 160;
        const x = 6 + u * 41;
        const yTop = waveY(u);
        const slope = waveSlope(u);
        // Darken front cut face slightly on downward-facing slopes
        const darkSide = slope > 22;
        for (let k = 0; k < thick; k++) {
          const plyIdx = Math.min(PLIES.length - 1, Math.floor((k / thick) * PLIES.length));
          let col = PLIES[plyIdx];
          if (darkSide && (plyIdx === 0 || plyIdx === 2 || plyIdx === 4)) {
            col = FACE_M;
          }
          // Specular gleam traveling across the cut edge!
          if (Math.abs(u - sheenU) < 0.05 && (plyIdx % 2 === 0)) {
            col = FACE_HI;
          }
          px(x, yTop + k, col);
        }
      }
    }, INK);

    // Tiny crisp highlight glint where sheen hits the wave crest
    const gIdx = Math.round(sheenU * 100);
    if (gIdx >= 14 && gIdx <= 84) {
      const gu = gIdx / 100;
      const gx = Math.round(6 + gu * 41 + 6);
      const gy = Math.round(waveY(gu) - 7);
      px(gx, gy, FACE_HI);
      px(gx - 1, gy, FACE_HI); px(gx + 1, gy, FACE_HI);
      px(gx, gy - 1, FACE_HI); px(gx, gy + 1, FACE_HI);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bent_plywood_sheet_16bit;
},
function(){
const rotifer_wheel_microbe_16bit = (() => {
  // 頭頂の輪が回るワムシ微生物 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    const v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[h] = v;
    return v;
  }

  const INK = rgb("#1f2338");
  const MEM_D = rgb("#3a7c9e");
  const MEM_M = rgb("#64b5d1");
  const MEM_L = rgb("#9ce0f0");
  const MEM_H = rgb("#d4f7ff");
  const WHT = rgb("#f7fdff");
  const CILIA_D = rgb("#4c98b5");
  const CILIA_L = rgb("#c2f3ff");
  const EYE_D = rgb("#9e1c3a");
  const EYE_L = rgb("#ff4d6d");
  const GUT_D = rgb("#3d7857");
  const GUT_M = rgb("#69b578");
  const GUT_L = rgb("#aae098");
  const JAW_D = rgb("#8c6c9e");
  const JAW_L = rgb("#dec7ed");
  const PART_A = rgb("#8ee4fa");
  const PART_B = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }

  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawCoronaWheel(cx, cy, rx, ry, spin, dir) {
    part(() => {
      // Disc rim base
      oval(cx, cy, rx, ry, (x, y, u, v, d) => {
        if (d > 0.65) return u + v < 0 ? MEM_H : MEM_D;
        if (d > 0.3) return MEM_M;
        return MEM_L;
      });
      // Spinning radiating cilia bristles around the wheel edge!
      const blades = 10;
      for (let i = 0; i < blades; i++) {
        const ang = (i / blades) * Math.PI * 2 + spin * dir;
        const bx = cx + Math.cos(ang) * (rx - 0.5);
        const by = cy + Math.sin(ang) * (ry - 0.5);
        // Trailing curved whip tip showing rotation motion clearly
        const tang = ang + dir * 0.55;
        const mx = bx + Math.cos(ang) * 2.2;
        const my = by + Math.sin(ang) * 1.9;
        const tx = mx + Math.cos(tang) * 1.8;
        const ty = my + Math.sin(tang) * 1.4;
        const lit = Math.sin(ang) < 0 ? WHT : CILIA_L;
        px(mx, my, (i & 1) ? lit : CILIA_D);
        px(tx, ty, (i & 1) ? CILIA_L : WHT);
        // Inner spoke line pulsing as wheel turns
        if ((i & 1) === 0) {
          px(cx + Math.cos(ang) * (rx * 0.48), cy + Math.sin(ang) * (ry * 0.48), WHT);
        }
      }
      // Center hub dimple
      px(cx, cy, MEM_D);
      px(cx - 1, cy - 1, WHT);
    }, INK);
  }

  function render(f) {
    main.fill(0);
    const a = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(a * 2) * 1.1);
    const breathe = Math.sin(a * 2) * 0.8;
    const spin = a * 2; // two crisp full rotations per 48-frame loop!
    const cx = 34;

    // 1. Telescoping segmented foot & twin forked toes at bottom!
    part(() => {
      // Lower tail foot segments
      oval(cx, 49 + bob, 4.5, 3.8, (x, y, u) => u < -0.3 ? MEM_H : (u > 0.4 ? MEM_D : MEM_M));
      oval(cx + Math.round(Math.sin(a) * 0.7), 54 + bob, 3.2, 2.8, (x, y, u) => u < -0.3 ? MEM_H : MEM_M);
      // Forked toes
      const tx = Math.round(Math.sin(a) * 1.0);
      for (let k = 0; k < 4; k++) {
        px(cx - 2 + tx - Math.floor(k * 0.5), 56 + bob + k, k < 2 ? MEM_L : MEM_D);
        px(cx + 2 + tx + Math.floor(k * 0.5), 56 + bob + k, k < 2 ? MEM_L : MEM_D);
      }
      // Segment ring line
      px(cx - 3, 52 + bob, MEM_D); px(cx + 3, 52 + bob, MEM_D);
      px(cx - 1, 51 + bob, WHT);
    }, INK);

    // 2. Main translucent elongated pale-aqua rotifer lorica body!
    part(() => {
      for (let y = 21 + bob; y <= 49 + bob; y++) {
        const t = (y - (21 + bob)) / 28; // 0 = neck, 1 = tail base
        // Graceful amphora/teardrop silhouette tapering at waist & neck
        let hw;
        if (t < 0.22) hw = 7.2 + (t / 0.22) * 3.8;
        else if (t < 0.65) hw = 11.0 + Math.sin((t - 0.22) / 0.43 * Math.PI) * (2.2 + breathe * 0.5);
        else hw = 11.0 * (1 - ((t - 0.65) / 0.35) * 0.62);

        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          const ad = Math.abs(u);
          let col = MEM_L;
          // Translucent glass-like aqua edge Fresnel shading
          if (ad > 0.84) col = u < 0 ? MEM_H : MEM_D;
          else if (ad > 0.64) col = u < 0 ? MEM_H : MEM_M;
          else if (ad < 0.42) col = MEM_H;
          if (t > 0.82 && u > 0) col = MEM_D;
          px(x, y, col);
        }
      }

      // Crisp curved inner lorica membrane highlight ribs (glassy sheen!)
      for (let y = 25 + bob; y <= 42 + bob; y++) {
        const t = (y - (25 + bob)) / 17;
        const hx = Math.round(cx - 7 - Math.sin(t * Math.PI) * 2.5);
        px(hx, y, WHT);
        if (y > 27 + bob && y < 39 + bob) px(hx + 1, y, MEM_H);
      }

      // Internal pulsing mastax jaw organ (lilac heart-like grinder)
      const jawPulse = Math.sin(a * 4) > 0 ? 1 : 0;
      oval(cx, 28 + bob, 3.0 + jawPulse * 0.5, 2.5, (x, y, u, v) => u + v < 0 ? JAW_L : JAW_D);
      px(cx, 28 + bob, WHT);

      // Internal translucent amber-mint digestive stomach sac!
      oval(cx + 1, 38 + bob, 5.2, 5.8, (x, y, u, v, d) => {
        if (d > 0.72) return GUT_D;
        if (u + v < -0.2) return GUT_L;
        return GUT_M;
      });
      px(cx - 1, 36 + bob, WHT);
      // Tiny suspended internal bubbles/vacuoles
      oval(cx - 5, 34 + bob, 1.6, 1.6, WHT);
      px(cx + 5, 32 + bob, WHT);
      px(cx - 4, 43 + bob, MEM_H);
      px(cx + 2, 44 + bob, MEM_H);

      // Cute bright ruby eyespot (ocellus) near neck!
      px(cx - 4, 24 + bob, EYE_L);
      px(cx - 3, 24 + bob, EYE_D);
      px(cx - 4, 23 + bob, WHT);
    }, INK);

    // 3. Neck funnel curving up to twin spinning ciliary wheel organs
    part(() => {
      for (let y = 17 + bob; y <= 23 + bob; y++) {
        const t = (23 + bob - y) / 6;
        const hw = Math.round(7.5 + t * 5.0);
        for (let x = cx - hw; x <= cx + hw; x++) {
          const u = (x - cx) / hw;
          let col = MEM_L;
          if (u < -0.5) col = MEM_H;
          else if (u > 0.5) col = MEM_D;
          else if (Math.abs(u) < 0.25 && y < 21 + bob) col = MEM_D; // dark funnel mouth!
          px(x, y, col);
        }
      }
    }, INK);

    // 4. Twin prominent spinning crown cilia wheels (corona)!
    drawCoronaWheel(cx - 9, 15 + bob, 7.2, 4.8, spin, -1);
    drawCoronaWheel(cx + 9, 15 + bob, 7.2, 4.8, spin, 1);

    // 5. Suction water-current particles swirling INTO the twin wheels!
    for (let i = 0; i < 6; i++) {
      const side = (i & 1) ? 1 : -1;
      const p = ((f / 48) + (i / 6)) % 1;
      // Spiral/arc smoothly from outer upper corner down into mouth gap
      const startX = cx + side * (21 + (i % 3) * 2);
      const startY = 8 + (i % 3) * 3;
      const endX = cx + side * 2;
      const endY = 17 + bob;
      const px0 = Math.round(startX + (endX - startX) * p * p);
      const py0 = Math.round(startY + (endY - startY) * p - Math.sin(p * Math.PI) * 2.5);
      // Avoid touching margins and keep occ nicely inside 80-84%
      if (px0 >= 8 && px0 <= N - 9 && py0 >= 7 && py0 <= N - 9) {
        const col = p > 0.65 ? PART_B : PART_A;
        px(px0, py0, col);
        if (p < 0.72) {
          // Tiny curved motion streak tail
          px(px0 + side, py0 - (p < 0.4 ? 1 : 0), PART_A);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rotifer_wheel_microbe_16bit;
},
function(){
const ceramic_tea_bag_dish_16bit = (() => {
  // 急須形の小さなティーバッグ受け皿 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    const v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[h] = v;
    return v;
  }

  const INK = rgb(K);
  const POR_DD = rgb("#8c9eb5");
  const POR_D = rgb("#b8c8db");
  const POR_M = rgb("#dde6f2");
  const POR_L = rgb("#f2f6fc");
  const POR_H = rgb("#ffffff");
  const TRIM_D = rgb("#326296");
  const TRIM_L = rgb("#6ea3d4");
  const TEA_D = rgb("#5e2b14");
  const TEA_M = rgb("#994b1e");
  const TEA_L = rgb("#d1782e");
  const BAG_D = rgb("#8f623d");
  const BAG_M = rgb("#bfa07c");
  const BAG_L = rgb("#e3cfa8");
  const BAG_H = rgb("#f5ebd2");
  const STR_D = rgb("#a38e73");
  const STR_L = rgb("#fff8e6");
  const TAG_D = rgb("#2e6b4e");
  const TAG_M = rgb("#4da374");
  const TAG_L = rgb("#9be0b5");
  const GOLD = rgb("#f0bf3d");
  const STEAM_O = rgb("#9da8bf");
  const STEAM_I = rgb("#f5f9ff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }

  function seg(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
    }
  }

  function poly(pts, c) {
    let y0 = 999, y1 = -999;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }

  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    main.fill(0);
    const a = f * Math.PI * 2 / 48;

    // 1. White porcelain teapot-shaped mini dish (raised rim, spout left, ear-handle right, lid knob top!)
    part(() => {
      // Subtle grounded underside base skirt giving 3/4 ceramic thickness
      oval(33, 41, 18.5, 11.8, (x, y, u, v) => v > 0.35 ? POR_DD : POR_D);

      // Cute teapot lid finial knob tab on top edge
      oval(33, 21.5, 4.8, 3.0, (x, y, u, v) => v < 0 ? POR_H : POR_M);
      oval(33, 24.5, 9.5, 3.2, (x, y, u, v) => v < -0.1 ? POR_L : POR_D);

      // Dainty curved pouring spout extending LEFT
      poly([[16, 36], [10, 32], [7, 29], [10, 28], [13, 30], [19, 32]], POR_L);
      poly([[16, 38], [10, 34], [8, 31], [11, 31], [16, 35]], POR_D);
      seg(9, 29, 14, 32, POR_H);

      // Cute teapot ear-loop handle extending RIGHT (thick rounded ceramic ring)
      oval(51.5, 35, 6.2, 6.8, (x, y, u, v) => {
        if (u * u + v * v < 0.25) return 0; // cutout hole handled after? Wait px(0) is skipped! Handle below
        return v < 0 ? POR_L : POR_D;
      });
      // Main rounded dish outer body
      oval(33, 36, 18.5, 12.2, (x, y, u, v, d) => {
        if (d > 0.80) return v < -0.15 ? POR_H : POR_D;
        if (d > 0.65) return u + v < 0 ? POR_H : POR_L;
        // Concave glossy well inside dish
        return u + v < -0.2 ? POR_M : POR_L;
      });

      // Delicate blue sometsuke rim trim ring on porcelain teapot dish
      for (let i = 0; i < 64; i++) {
        const t = (i / 64) * Math.PI * 2;
        const rx = 33 + Math.cos(t) * 15.6;
        const ry = 36 + Math.sin(t) * 9.8;
        px(rx, ry, Math.sin(t) < 0 ? TRIM_L : TRIM_D);
      }

      // Glossy rim specular highlights
      seg(21, 28, 28, 26, POR_H);
      seg(25, 45, 35, 47, POR_H);
    }, INK);

    // Punch clean hollow center inside the ear-handle loop with outline!
    for (let y = 32; y <= 38; y++) {
      for (let x = 50; x <= 54; x++) {
        const u = (x - 52) / 2.6, v = (y - 35) / 3.0;
        const d = u * u + v * v;
        if (d < 0.9) main[y * N + x] = 0;
        else if (d < 1.55) main[y * N + x] = INK;
      }
    }

    // 2. Warm steeped amber tea pool glossy meniscus inside dish well
    part(() => {
      oval(32, 37, 10.5, 6.2, (x, y, u, v, d) => {
        if (d > 0.82) return TEA_D;
        if (u + v < -0.3) return TEA_L;
        return TEA_M;
      });
      // Glint on glossy tea puddle
      const gShift = Math.sin(a) > 0.2 ? 1 : 0;
      px(25 + gShift, 34, POR_H);
      px(26 + gShift, 34, POR_H);
    }, INK);

    // 3. Plump damp steeped paper tea bag pillow resting diagonally in dish
    part(() => {
      const pts = [[23, 33], [35, 29], [42, 35], [31, 41], [22, 37]];
      poly(pts, BAG_L);
      // Shaded wet tea-stained underside / right side
      poly([[22, 37], [31, 41], [42, 35], [39, 34], [30, 38], [24, 35]], BAG_M);
      poly([[24, 37], [31, 40], [39, 36], [35, 36], [29, 38]], BAG_D);
      // Upper crinkled mesh highlight & folded gusset seam
      seg(25, 32, 34, 30, BAG_H);
      seg(28, 31, 37, 36, BAG_M);
      // Dark tea leaf dots peeking gently through wet paper mesh
      px(30, 34, BAG_D); px(33, 33, BAG_D); px(28, 35, TEA_D); px(35, 35, TEA_D);
      px(32, 36, BAG_D); px(26, 34, BAG_M);
      // Folded triangular staple corner top-right
      poly([[34, 29], [37, 29], [39, 32], [35, 32]], BAG_H);
      px(36, 30, POR_D);
    }, INK);

    // 4. Gently fluttering cotton string & cute green-and-gold paper tea-bag tag!
    const sway = Math.sin(a) * 2.6;
    const tagLift = Math.round(Math.sin(a * 2) * 0.8);
    const sx = 37, sy = 30;
    const tx = Math.round(48 + sway);
    const ty = Math.round(49 + tagLift);

    // Subtle soft catenary string draped gracefully down over dish rim
    part(() => {
      const steps = 28;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = sx + (tx - sx) * t + Math.sin(t * Math.PI) * (5 + sway * 0.4);
        const y = sy + (ty - sy) * t + Math.sin(t * Math.PI) * 2.0;
        px(x, y, i % 2 === 0 ? STR_L : STR_D);
      }
    }, INK);

    // Cute swinging paper tea-bag tag (slight tilt following breeze!)
    part(() => {
      const tilt = Math.round(sway * 0.45);
      const pts = [
        [tx - 4 + tilt, ty - 1],
        [tx + 4 + tilt, ty - 2],
        [tx + 6 - tilt, ty + 6],
        [tx - 2 - tilt, ty + 7]
      ];
      poly(pts, TAG_M);
      // Beveled lighter border & crisp leaf emblem inside tag
      seg(tx - 3 + tilt, ty, tx + 3 + tilt, ty - 1, TAG_L);
      seg(tx - 3 + tilt, ty, tx - 1 - tilt, ty + 6, TAG_L);
      seg(tx - 1 - tilt, ty + 6, tx + 5 - tilt, ty + 5, TAG_D);
      seg(tx + 4 + tilt, ty - 1, tx + 5 - tilt, ty + 5, TAG_D);
      // Tiny gold diamond/leaf center emblem
      px(tx + 1, ty + 2, GOLD);
      px(tx + 2, ty + 3, GOLD);
      px(tx + 1, ty + 4, GOLD);
      px(tx, ty + 3, POR_H);
      // Punch hole rivet
      px(tx, ty, POR_H);
    }, INK);

    // 5. Tiny delicate warm aroma steam wisps curling gently above steeped tea bag
    for (const [bx, seed] of [[27, 0], [34, 1]]) {
      for (let k = 0; k < 10; k++) {
        if ((k - Math.floor(f / 2) + seed * 6 + 48) % 12 >= 7) continue;
        const wx = Math.round(bx + Math.sin(k * 0.55 - a * 2 + seed) * 1.4);
        const wy = 26 - k;
        px(wx - 1, wy, STEAM_O);
        px(wx + 1, wy, STEAM_O);
        px(wx, wy, STEAM_I);
      }
    }

    // Glossy ceramic rim twinkle
    const tw = f % 48;
    if (tw >= 18 && tw <= 25) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][tw - 18];
      px(18, 28, POR_H);
      if (r >= 1) { px(17, 28, TRIM_L); px(19, 28, TRIM_L); px(18, 27, TRIM_L); px(18, 29, TRIM_L); }
      if (r >= 2) { px(16, 28, POR_H); px(20, 28, POR_H); px(18, 26, POR_H); px(18, 30, POR_H); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_tea_bag_dish_16bit;
},
function(){
const elastic_bandage_clip_16bit = (() => {
  // 包帯を留める小さな金属クリップ 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    const v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[h] = v;
    return v;
  }

  const INK = rgb(K);
  const BAND_DD = rgb("#523122");
  const BAND_D = rgb("#7d4f37");
  const BAND_M = rgb("#ad7653");
  const BAND_L = rgb("#d19c73");
  const BAND_H = rgb("#ebd0b0");
  const MET_DD = rgb("#404d5e");
  const MET_D = rgb("#68788f");
  const MET_M = rgb("#9cadc2");
  const MET_L = rgb("#ccd8e8");
  const MET_H = rgb("#f2f8ff");
  const WHT = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function sparkle(x, y, r) {
    if (r <= 0) return;
    px(x, y, WHT);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? MET_L : WHT;
      px(x - k, y, c); px(x + k, y, c);
      px(x, y - k, c); px(x, y + k, c);
    }
  }

  function drawClaws(edgeX, dir, biteY, sheenOff, baseOffset) {
    // 4 curved stamped metallic claws protruding sharply under the end plate!
    const clawYs = [25, 30, 35, 40];
    for (let i = 0; i < 4; i++) {
      const y = clawYs[i] + baseOffset;
      part(() => {
        // Horizontal root projecting outward from metal plate
        for (let k = 0; k < 5; k++) {
          const x = edgeX + dir * k;
          const drop = k >= 2 ? (k - 1) : 0;
          px(x, y + drop, k < 2 ? MET_H : MET_L);
          px(x, y + drop + 1, k < 3 ? MET_M : MET_D);
        }
        // Sharp curved hooking talon tip biting inward downward!
        const tx = edgeX + dir * 4;
        const ty = y + 3 + biteY;
        px(tx, ty, MET_L);
        px(tx - dir, ty + 1, MET_H);
        px(tx - dir * 2, ty + 1, sheenOff === i ? WHT : MET_M);
        px(tx - dir * 2, ty, MET_D);
      }, INK);
    }
  }

  function render(f) {
    main.fill(0);
    const a = f * Math.PI * 2 / 48;
    // Subtle breathing stretch & elastic snap-back contraction!
    const stretch = Math.round(Math.sin(a * 2) * 2.0);
    const bite = stretch < 0 ? 1 : 0; // claws pinch tighter when relaxing inward!
    const sheenPos = ((f % 48) / 48) * 76 - 14;
    const bandHalf = 13 + stretch; // elastic width stretches from 11 to 15 half-width!
    const cx = 34;
    const cy = 34;

    // Tiny subtle arched lift in center showing elastic band slightly arched in 3/4 view!
    // 1. Draw the 4 gripping metallic claws curving down under each plate first (behind lip!)
    const lxPlate = cx - bandHalf - 9;
    const rxPlate = cx + bandHalf;
    drawClaws(lxPlate + 2, -1, bite, Math.floor(f / 6) % 4, 0);
    drawClaws(rxPlate + 7, 1, bite, (Math.floor(f / 6) + 2) % 4, 0);

    // 2. Woven brown elastic fabric strap spanning cleanly between both metal clamps!
    part(() => {
      const yTop = 24;
      const yBot = 43;
      for (let x = cx - bandHalf; x <= cx + bandHalf; x++) {
        const u = (x - (cx - bandHalf)) / Math.max(1, bandHalf * 2);
        // Gentle arched bow in Y giving lush 3/4 perspective
        const arch = Math.round(Math.sin(u * Math.PI) * -2.0);
        for (let y = yTop + arch; y <= yBot + arch; y++) {
          const v = (y - (yTop + arch)) / (yBot - yTop);
          // Distinct horizontal stretchy elastic ribs + vertical woven thread spacing that stretches!
          const rib = ((y - (yTop + arch)) % 3 === 0);
          const weaveFreq = stretch > 0 ? 0.9 : 1.15;
          const cross = Math.sin((x - cx) * weaveFreq + (rib ? 0 : 1.6)) > 0.2;
          let col = BAND_M;
          if (v < 0.16) col = rib ? BAND_H : BAND_L;
          else if (v > 0.80) col = rib ? BAND_D : BAND_DD;
          else if (v > 0.65) col = cross ? BAND_D : BAND_M;
          else if (rib) col = cross ? BAND_L : BAND_M;
          else col = cross ? BAND_M : BAND_D;
          // Edge shadow tucked under metal end clamps
          if (Math.abs(x - cx) >= bandHalf - 1) col = BAND_DD;
          px(x, y, col);
        }
      }
      // Subtle stitched border trim top & bottom of elastic band
      for (let x = cx - bandHalf + 2; x <= cx + bandHalf - 2; x += 2) {
        const u = (x - (cx - bandHalf)) / Math.max(1, bandHalf * 2);
        const arch = Math.round(Math.sin(u * Math.PI) * -2.0);
        px(x, yTop + arch + 1, BAND_H);
        px(x, yBot + arch - 1, BAND_D);
      }
    }, INK);

    // 3. Left & Right stamped aluminum end-clamp plates with beveled fold edges & specular glint!
    function drawPlate(x0, side) {
      part(() => {
        for (let j = 0; j < 22; j++) {
          const y = 22 + j;
          for (let i = 0; i < 10; i++) {
            const x = x0 + i;
            // Taper outer corners slightly for realistic rounded stamped metal clip
            if ((j === 0 || j === 21) && ((side < 0 && i === 0) || (side > 0 && i === 9))) continue;
            let col = MET_M;
            if (j <= 2) col = MET_H;
            else if (j >= 19) col = MET_DD;
            else if (j >= 16) col = MET_D;
            else if (j <= 5) col = MET_L;

            // Embossed grip ridges across the plate!
            if (i === 4 || i === 6) {
              if (j >= 5 && j <= 16) col = side < 0 ? MET_D : MET_D;
            }
            if ((i === 3 || i === 5) && j >= 5 && j <= 16) {
              col = MET_H;
            }
            // Folded metallic teeth crimp bar along inner seam touching elastic!
            if ((side < 0 && i === 9) || (side > 0 && i === 0)) {
              col = j % 2 === 0 ? MET_D : MET_L;
            }

            // Sweeping diagonal metallic sheen across aluminum!
            const d = Math.abs((x - 10) + (y - 22) * 0.7 - sheenPos);
            if (d < 2.2) col = WHT;
            else if (d < 4.0) col = MET_H;

            px(x, y, col);
          }
        }
        // Subtle rivet dimples top & bottom of plate
        px(x0 + (side < 0 ? 2 : 7), 27, MET_DD);
        px(x0 + (side < 0 ? 2 : 7), 38, MET_DD);
      }, INK);
    }

    drawPlate(lxPlate, -1);
    drawPlate(rxPlate, 1);

    // 4. Crisp metallic star glints off the claw hook tips & plate edges!
    const t1 = f % 48;
    if (t1 >= 10 && t1 <= 17) sparkle(lxPlate + 2, 23, [0, 1, 2, 3, 2, 1, 0, 0][t1 - 10]);
    if (t1 >= 26 && t1 <= 33) sparkle(rxPlate + 7, 23, [0, 1, 2, 2, 1, 1, 0, 0][t1 - 26]);
    if (t1 >= 36 && t1 <= 43) sparkle(rxPlate + 11, 32 + bite, [0, 1, 2, 2, 1, 0, 0, 0][t1 - 36]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elastic_bandage_clip_16bit;
},
function(){
const handheld_geiger_wand_16bit = (() => {
  // 持ち手と棒センサーの携帯線量計 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    const v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[h] = v;
    return v;
  }

  const INK = rgb(K);
  const YEL_DD = rgb("#87590e");
  const YEL_D = rgb("#bd8215");
  const YEL_M = rgb("#ebae23");
  const YEL_L = rgb("#ffd242");
  const YEL_H = rgb("#fff094");
  const BLK_DD = rgb("#1e202b");
  const BLK_D = rgb("#323647");
  const BLK_M = rgb("#4e556b");
  const BLK_L = rgb("#75809c");
  const BLK_H = rgb("#a9b6d1");
  const DIAL_BG = rgb("#f7f4e8");
  const DIAL_S = rgb("#dcd5c0");
  const WHT = rgb("#ffffff");
  const LED_OFF = rgb("#691522");
  const LED_M = rgb("#d92638");
  const LED_ON = rgb("#ff4f5e");
  const LED_HI = rgb("#ffc9cc");
  const MESH_G = rgb("#8cd973");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function seg(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
    }
  }

  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    main.fill(0);
    const a = f * Math.PI * 2 / 48;

    // Two distinct bright red warning flashes per 48-frame cycle
    const pulseA = (f >= 4 && f <= 11);
    const pulseB = (f >= 24 && f <= 31);
    const warnOn = pulseA || pulseB;
    const warnPeak = (f === 6 || f === 7 || f === 26 || f === 27);

    // Deterministic rapid Geiger needle jitter (looping smoothly across 48 frames!)
    const jitter = Math.sin(a * 5) * 0.45 + Math.sin(a * 9 + 0.8) * 0.35 + Math.cos(a * 13) * 0.2;
    const needleAng = -Math.PI * 0.52 + (warnOn ? 0.52 : 0.08) + jitter * 0.42;

    // 1. Coiled springy black curl-cord linking bottom of meter box to probe base!
    part(() => {
      const steps = 68;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        // Smooth U-shaped hang path from (28, 49) to (52, 46)
        const baseX = 27 + t * 26;
        const baseY = 50 + Math.sin(t * Math.PI) * 8;
        // Spring coil loops!
        const loop = t * Math.PI * 10;
        const cx = baseX + Math.cos(loop) * 2.1;
        const cy = baseY + Math.sin(loop) * 2.6;
        const c = Math.sin(loop) < 0 ? BLK_L : BLK_D;
        px(cx, cy, c);
        px(cx + 1, cy, BLK_M);
        px(cx, cy + 1, BLK_DD);
      }
    }, INK);

    // 2. Top sturdy carry handle arch on yellow Geiger meter box
    part(() => {
      rect(11, 16, 4, 5, BLK_M);
      rect(11, 16, 2, 5, BLK_L);
      rect(27, 16, 4, 5, BLK_D);
      rect(12, 12, 18, 4, BLK_M);
      rect(12, 12, 18, 1, BLK_H);
      rect(12, 15, 18, 1, BLK_DD);
      // Yellow side rivet caps
      px(13, 18, YEL_L); px(28, 18, YEL_D);
    }, INK);

    // 3. Main yellow rugged industrial meter housing (left side)
    part(() => {
      // Rounded body box
      for (let y = 20; y <= 50; y++) {
        for (let x = 8; x <= 33; x++) {
          if ((x === 8 || x === 33) && (y === 20 || y === 50)) continue;
          let c = YEL_M;
          if (y <= 22) c = YEL_H;
          else if (y <= 25 && x < 28) c = YEL_L;
          else if (y >= 47 || x >= 31) c = YEL_DD;
          else if (x >= 28 || y >= 44) c = YEL_D;
          else if (x <= 10) c = YEL_L;
          px(x, y, c);
        }
      }
      // Subtle lower dark rubber corner bumper strip
      rect(8, 46, 26, 4, BLK_D);
      rect(9, 46, 18, 1, BLK_L);
      rect(8, 49, 26, 1, BLK_DD);
      // Side cable plug jack connector
      rect(24, 48, 6, 4, BLK_M);
      rect(25, 49, 2, 2, BLK_L);

      // Recessed white analog dial meter face!
      rect(11, 23, 19, 13, BLK_D);
      rect(12, 24, 17, 11, DIAL_BG);
      rect(12, 24, 17, 1, DIAL_S);
      rect(12, 24, 1, 11, DIAL_S);

      // Danger red arc segment & cleanly spaced black scale tick marks
      for (let k = -6; k <= 6; k += 2) {
        const ta = -Math.PI * 0.5 + k * 0.16;
        const tx = Math.round(20.5 + Math.cos(ta) * 6.5);
        const ty = Math.round(33 + Math.sin(ta) * 6.5);
        px(tx, ty, k >= 4 ? LED_M : BLK_D);
      }

      // Twitching analog meter needle!
      const nx = 20.5 + Math.cos(needleAng) * 7.2;
      const ny = 33 + Math.sin(needleAng) * 7.2;
      seg(20, 33, nx, ny, INK);
      px(20, 33, LED_M);
      px(21, 33, BLK_D);

      // Glass bezel highlight diagonally across meter face
      px(13, 25, WHT); px(14, 25, WHT); px(13, 26, WHT);

      // Speaker louver slits (bottom left)
      for (let sy = 39; sy <= 43; sy += 2) {
        rect(12, sy, 8, 1, YEL_DD);
      }

      // Chunky black rotary range switch knob (middle-right)
      rect(23, 39, 6, 6, BLK_DD);
      rect(23, 38, 5, 5, BLK_M);
      px(24, 39, BLK_H);
      // Selector bar pointing upward-right
      seg(25, 40, 27, 39, YEL_H);

      // Small red warning indicator LED dome (upper-right bezel!)
      if (warnOn) {
        rect(29, 21, 3, 3, warnPeak ? LED_HI : LED_ON);
        px(29, 21, WHT);
      } else {
        rect(29, 21, 3, 3, LED_OFF);
        px(29, 21, LED_M);
      }
      // Mini trefoil dot accent badge below dial
      px(15, 37, INK); px(17, 37, INK); px(16, 36, YEL_DD);
    }, INK);

    // 4. Sleek black cylindrical wand probe sensor (right side!)
    const probeJitter = warnPeak ? 1 : 0;
    part(() => {
      const px0 = 49;
      // Top rounded black protective sensor end-cap
      rect(px0 - 1, 10, 9, 4, BLK_M);
      rect(px0, 9, 7, 1, BLK_L);
      rect(px0 - 1, 10, 3, 4, BLK_H);
      rect(px0 + 6, 10, 2, 4, BLK_DD);

      // Cylindrical sensor barrel (y:14..32) with side mesh grille!
      for (let y = 14; y <= 31; y++) {
        for (let x = px0; x <= px0 + 6; x++) {
          let c = BLK_M;
          if (x === px0) c = BLK_H;
          else if (x === px0 + 1) c = BLK_L;
          else if (x >= px0 + 5) c = BLK_DD;
          else if (x === px0 + 4) c = BLK_D;
          // Recessed detection grille slots facing left!
          if (y >= 17 && y <= 28 && x >= px0 + 1 && x <= px0 + 4 && (y % 2 === 1)) {
            c = warnOn ? MESH_G : BLK_DD;
          }
          px(x, y, c);
        }
      }

      // Metallic silver collar band separating sensor head & grip
      rect(px0 - 1, 31, 9, 3, BLK_L);
      rect(px0 - 1, 31, 3, 3, WHT);
      rect(px0 + 6, 31, 2, 3, BLK_D);

      // Ergonomic ribbed rubber grip handle (y:34..47)
      for (let y = 34; y <= 46; y++) {
        const rib = (y % 3 === 0);
        for (let x = px0; x <= px0 + 6; x++) {
          let c = rib ? BLK_DD : BLK_D;
          if (x === px0) c = rib ? BLK_M : BLK_L;
          else if (x === px0 + 1) c = rib ? BLK_D : BLK_M;
          else if (x >= px0 + 5) c = BLK_DD;
          px(x, y, c);
        }
      }
      // Cable strain-relief boot at bottom of probe
      rect(px0 + 1, 47, 5, 3, BLK_DD);
      rect(px0 + 2, 47, 2, 2, BLK_M);
    }, INK);

    // 5. Crisp warning blink flash rays & tiny Geiger tick arcs when alert pulses!
    if (warnOn) {
      px(30, 17, warnPeak ? WHT : LED_ON);
      px(33, 19, warnPeak ? LED_HI : LED_ON);
      px(30, 18, LED_ON);
      if (warnPeak) {
        px(34, 22, LED_ON);
        px(28, 16, LED_ON);
      }
      // Subtle detection ping arcs next to probe sensor grille
      const rx = 45 - probeJitter;
      px(rx, 20, warnPeak ? YEL_H : MESH_G);
      px(rx - 1, 22, warnPeak ? WHT : MESH_G);
      px(rx - 1, 24, warnPeak ? WHT : MESH_G);
      px(rx, 26, warnPeak ? YEL_H : MESH_G);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return handheld_geiger_wand_16bit;
},
function(){
const garden_dibber_wooden_16bit = (() => {
  // 種まき穴を開ける先尖り木製棒 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    const v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[h] = v;
    return v;
  }

  const INK = rgb(K);
  const WOOD_DD = rgb("#734728");
  const WOOD_D = rgb("#a36c3e");
  const WOOD_M = rgb("#cc965e");
  const WOOD_L = rgb("#e8c08a");
  const WOOD_H = rgb("#fae0b4");
  const BRASS_DD = rgb("#694212");
  const BRASS_D = rgb("#a36e1c");
  const BRASS_M = rgb("#de9e2c");
  const BRASS_L = rgb("#ffcf54");
  const BRASS_H = rgb("#fff09e");
  const WHT = rgb("#ffffff");
  const SOIL_DD = rgb("#36201a");
  const SOIL_D = rgb("#523225");
  const SOIL_M = rgb("#754934");
  const SOIL_L = rgb("#9c6747");
  const LEAF_D = rgb("#3e7330");
  const LEAF_L = rgb("#7fc44b");
  const CORD = rgb("#a3472e");
  const CORD_L = rgb("#d9724e");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function sparkle(x, y, r) {
    if (r <= 0) return;
    px(x, y, WHT);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? BRASS_L : WHT;
      px(x - k, y, c); px(x + k, y, c);
      px(x, y - k, c); px(x, y + k, c);
    }
  }

  function render(f) {
    main.fill(0);
    // Double rhythmic tapping motion straight down into garden soil!
    let dy = 0;
    let tapCrumb1 = -1;
    let tapCrumb2 = -1;
    if (f >= 6 && f < 13) {
      dy = [1, 3, 5, 5, 3, 1, 0][f - 6];
      if (f >= 8) tapCrumb1 = f - 8;
    } else if (f >= 24 && f < 31) {
      dy = [1, 3, 5, 5, 3, 1, 0][f - 24];
      if (f >= 26) tapCrumb2 = f - 26;
    } else {
      // Gentle idle hover float
      dy = Math.round(Math.sin(f * Math.PI * 2 / 48) * 0.6);
    }
    const sheenPos = ((f % 48) / 48) * 32 - 8;
    const cordSway = Math.round(Math.sin(f * Math.PI * 2 / 24) * 1.4);

    // 1. Small sculpted dark garden soil mound at bottom (so tapping pokes a planting hole!)
    part(() => {
      for (let x = 20; x <= 56; x++) {
        const u = (x - 38) / 18;
        if (Math.abs(u) > 1) continue;
        const arch = Math.sqrt(Math.max(0, 1 - u * u));
        const top = Math.round(58 - arch * 5.5);
        for (let y = top; y <= 59; y++) {
          let c = SOIL_D;
          if (y === top) c = (u < 0.2 ? SOIL_L : SOIL_M);
          else if (y === 59 || u > 0.6) c = SOIL_DD;
          else if (((x * 5 + y * 9) % 7) === 0) c = SOIL_L;
          else if (((x * 3 + y * 7) % 5) === 0) c = SOIL_DD;
          px(x, y, c);
        }
      }
      // Small planted hole indent in middle of mound!
      px(37, 53, SOIL_DD); px(38, 53, SOIL_DD); px(39, 53, SOIL_DD);
      px(38, 54, INK);
      // Tiny sprout seedling off to the right side of soil mound for gardening charm!
      px(50, 54, LEAF_D); px(50, 53, LEAF_D);
      px(49, 52, LEAF_L); px(48, 52, LEAF_L);
      px(51, 52, LEAF_L); px(52, 51, LEAF_L);
    }, INK);

    // 2. Leather wrist strap dangling from the left pommel end of L-handle
    part(() => {
      px(17, 17 + dy, CORD_L);
      px(16, 18 + dy, CORD);
      px(15 + Math.round(cordSway * 0.3), 20 + dy, CORD);
      px(14 + Math.round(cordSway * 0.6), 22 + dy, CORD_L);
      px(14 + Math.round(cordSway * 0.8), 24 + dy, CORD);
      px(15 + Math.round(cordSway), 25 + dy, CORD);
      px(16 + Math.round(cordSway * 0.8), 24 + dy, CORD_L);
      px(17 + Math.round(cordSway * 0.5), 22 + dy, CORD);
      px(17, 19 + dy, CORD);
    }, INK);

    // 3. L-shaped wooden handle & tapered ash shaft (with carved depth-gauge marks!)
    part(() => {
      // Main vertical tapered shaft (x center 38, y: 12..39)
      for (let y = 12; y <= 39; y++) {
        const t = (y - 12) / 27;
        const hw = Math.round(5.0 - t * 0.8);
        for (let x = 38 - hw; x <= 38 + hw; x++) {
          const u = (x - 38) / Math.max(1, hw);
          let c = WOOD_M;
          if (u < -0.55) c = WOOD_H;
          else if (u < -0.15) c = WOOD_L;
          else if (u > 0.6) c = WOOD_DD;
          else if (u > 0.25) c = WOOD_D;
          // Subtle longitudinal wood grain streak
          if (x === 37 && ((y % 6) < 4)) c = WOOD_L;
          if (x === 40 && ((y % 5) < 3)) c = WOOD_D;
          px(x, y + dy, c);
        }
      }
      // Carved depth-measure centimeter hatch ticks along shaft front!
      for (const my of [24, 29, 34]) {
        px(35, my + dy, WOOD_DD);
        px(36, my + dy, WOOD_DD);
        px(37, my + dy, WOOD_D);
      }

      // Rounded ergonomic left pommel bulge!
      for (let x = 15; x <= 42; x++) {
        const u = (x - 15) / 27;
        const bulge = Math.sin(u * Math.PI * 1.1) * 1.1;
        const taper = x < 18 ? 18 - x : 0;
        const top = Math.round(10 + taper * 0.7 - bulge * 0.3);
        const bot = Math.round(20 - taper * 0.7 + bulge * 0.4);
        for (let y = top; y <= bot; y++) {
          const v = (y - top) / Math.max(1, bot - top);
          let c = WOOD_M;
          if (v < 0.22) c = WOOD_H;
          else if (v < 0.42) c = WOOD_L;
          else if (v > 0.80) c = WOOD_DD;
          else if (v > 0.62) c = WOOD_D;
          // Curved wood grain ring lines across handle
          if ((y === 14 || y === 17) && x >= 19 && x <= 34) c = WOOD_D;
          px(x, y + dy, c);
        }
      }
      // Rounded pommel end cap highlight
      rect(16, 13 + dy, 2, 4, WOOD_H);
      // Corner rounded elbow brass reinforce collar pin!
      px(36, 14 + dy, BRASS_L); px(37, 14 + dy, BRASS_M);
    }, INK);

    // 4. Shiny conical brass ferrule tip (y: 39..54) — gleaming hero point!
    part(() => {
      for (let y = 39; y <= 54; y++) {
        const t = (y - 39) / 15; // 0 = wide brass collar, 1 = sharp tip
        const hw = Math.max(0.4, 4.4 * (1 - t));
        for (let x = Math.round(38 - hw); x <= Math.round(38 + hw); x++) {
          const u = (x - 38) / Math.max(0.5, hw);
          let c = BRASS_M;
          if (u < -0.45) c = BRASS_H;
          else if (u < 0) c = BRASS_L;
          else if (u > 0.55) c = BRASS_DD;
          else if (u > 0.2) c = BRASS_D;
          // Raised double brass collar ring at top seam
          if (y === 39) c = u < 0 ? BRASS_H : BRASS_M;
          if (y === 41) c = u < 0 ? BRASS_D : BRASS_DD;
          // Moving diagonal glossy metallic sheen across cone!
          const d = Math.abs((y - 39) + (x - 35) * 0.9 - sheenPos);
          if (d < 2.2) c = WHT;
          else if (d < 3.6) c = BRASS_H;
          px(x, y + dy, c);
        }
      }
      // Tiny brass rivet fastening ferrule to wooden shaft
      px(38, 40 + dy, BRASS_DD);
      px(37, 40 + dy, BRASS_H);
    }, INK);

    // 5. Playful flying soil crumbs popping out on each tap impact!
    const cr = tapCrumb1 >= 0 ? tapCrumb1 : tapCrumb2;
    if (cr >= 0 && cr <= 4) {
      px(34 - cr * 2, 54 - cr, SOIL_M);
      px(42 + cr * 2, 53 - cr, SOIL_L);
      px(32 - cr, 55 - (cr > 2 ? 1 : 2), SOIL_D);
      px(44 + cr, 55 - (cr > 2 ? 1 : 2), SOIL_M);
    }

    // 6. Crisp bright sparkle glints on shiny brass tip!
    const t1 = f % 48;
    if (t1 >= 14 && t1 <= 21) sparkle(34, 46 + dy, [0, 1, 2, 3, 2, 1, 0, 0][t1 - 14]);
    if (t1 >= 34 && t1 <= 41) sparkle(40, 50 + dy, [0, 1, 2, 2, 1, 1, 0, 0][t1 - 34]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return garden_dibber_wooden_16bit;
},
function(){
const treasure_clue_map_play_16bit = (() => {
  // 赤いバツ印の宝探し地図遊び 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    const v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[h] = v;
    return v;
  }

  const INK = rgb(K);
  const PAP_DD = rgb("#784b28");
  const PAP_D = rgb("#a8703f");
  const PAP_M = rgb("#cf9b60");
  const PAP_L = rgb("#e8c68e");
  const PAP_H = rgb("#faebc4");
  const SEA_D = rgb("#4e8f9e");
  const SEA_M = rgb("#76b8c4");
  const SEA_L = rgb("#aae0e8");
  const HILL_D = rgb("#8c5e36");
  const HILL_L = rgb("#bd8a54");
  const TREE_D = rgb("#366b38");
  const TREE_L = rgb("#64a654");
  const TRAIL_D = rgb("#523120");
  const TRAIL_G = rgb("#ffcf3d");
  const TRAIL_H = rgb("#fff8ba");
  const RED_D = rgb("#871625");
  const RED_M = rgb("#d92538");
  const RED_L = rgb("#ff5764");
  const RED_H = rgb("#ffbfc4");
  const GOLD = rgb("#ffe04a");
  const WHT = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function poly(pts, c) {
    let y0 = 999, y1 = -999;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }

  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function sparkle(x, y, r, col) {
    if (r <= 0) return;
    px(x, y, WHT);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : WHT;
      px(x - k, y, c); px(x + k, y, c);
      px(x, y - k, c); px(x, y + k, c);
    }
  }

  // Curved trail coordinates from start point (bottom-left) to big red X (upper-right!)
  const trail = [
    [17, 43], [21, 41], [26, 41], [30, 38], [32, 33], [37, 31], [41, 30], [44, 27]
  ];

  function render(f) {
    main.fill(0);
    const a = f * Math.PI * 2 / 48;

    // Continuous smooth traveling glow pulse (cycles cleanly across all 48 frames!)
    const pulseFloat = ((f + 1) % 48) / 2.2;
    const activeIdx = Math.floor(pulseFloat) % (trail.length + 5);
    let xBounce = 0;
    let xSquash = 0;
    if (f >= 16 && f <= 27) {
      xBounce = [0, -2, -4, -4, -2, 0, 1, 0, -1, -1, 0, 0][f - 16];
      xSquash = [0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0][f - 16];
    } else if (f >= 38 && f <= 45) {
      xBounce = [0, -1, -2, -2, -1, 0, 0, 0][f - 38];
    }
    const seaDrift = Math.round(Math.sin(a) * 0.7);

    // 1. Curled parchment scroll cylindrical edges (left & right rolls!)
    part(() => {
      // Backing shadow body
      for (let x = 8; x <= 57; x++) {
        for (let y = 14; y <= 52; y++) {
          px(x, y, PAP_D);
        }
      }
      // Left curled edge lip
      for (let y = 17; y <= 53; y++) {
        px(7, y, PAP_DD);
        px(8, y, PAP_D);
        px(9, y, PAP_M);
        px(10, y, PAP_L);
      }
      // Right curled edge lip
      for (let x = 54; x <= 59; x++) {
        for (let y = 11; y <= 46; y++) {
          const edge = x - 54;
          if ((y === 11 || y === 46) && edge > 3) continue;
          px(x, y, edge < 2 ? PAP_M : (edge < 4 ? PAP_L : PAP_D));
        }
      }
    }, INK);

    // 2. Main flat aged brown-parchment treasure map sheet with ORGANIC rounded island coastline!
    part(() => {
      for (let y = 13; y <= 50; y++) {
        const waveL = Math.round(Math.sin(y * 0.14) * 1.2);
        const waveR = Math.round(Math.cos(y * 0.12) * 1.1);
        for (let x = 10 + waveL; x <= 55 + waveR; x++) {
          const u = (x - 32.5) / 23.0;
          const v = (y - 31.5) / 18.5;
          // Organic wavy island distance field inside map border!
          const islandR = u * u * 1.05 + v * v * 1.1 + Math.sin(x * 0.25) * 0.11 + Math.cos(y * 0.28) * 0.10;
          let c = PAP_L;
          if (islandR > 1.06 && (x < 18 || x > 45 || y < 22 || y > 43)) {
            // Soft painted coastal water cove tint (NO boxy square stickers!)
            c = islandR < 1.16 ? SEA_L : (((x + y + seaDrift) % 6 === 0) ? SEA_L : SEA_M);
            if (islandR < 1.12 && ((x + y) & 1)) c = SEA_D;
          } else if (islandR > 0.90) {
            c = PAP_M;
          }
          // Parchment frame border shading around outer paper edges
          if (x <= 12 + waveL || y >= 48 || x >= 53 + waveR) c = PAP_M;
          if (x === 11 + waveL || y === 49 || x === 54 + waveR) c = PAP_D;
          if (y === 14 && x > 12 && x < 52) c = PAP_H;
          if (x > 50 && y < 17) c = PAP_D;
          if (x < 14 && y > 44) c = PAP_D;
          // Subtle aged paper texture grain
          if (((x * 13 + y * 19) % 31 === 0) && c === PAP_L) c = PAP_M;
          px(x, y, c);
        }
      }

      // Subtle painted water wave crests in sea corners
      px(14 + (seaDrift > 0 ? 1 : 0), 17, WHT); px(15 + (seaDrift > 0 ? 1 : 0), 16, WHT); px(16 + (seaDrift > 0 ? 1 : 0), 17, WHT);
      px(48 - (seaDrift > 0 ? 1 : 0), 46, WHT); px(49 - (seaDrift > 0 ? 1 : 0), 45, WHT); px(50 - (seaDrift > 0 ? 1 : 0), 46, WHT);

      // Cute miniature compass rose star in upper-left cove!
      px(21, 20, TRAIL_D); px(21, 24, TRAIL_D); px(19, 22, TRAIL_D); px(23, 22, TRAIL_D);
      px(21, 21, RED_M); px(21, 22, RED_L); px(21, 23, TRAIL_D); px(20, 22, TRAIL_D); px(22, 22, TRAIL_D);

      // Cute mini mountain peaks in upper-center island
      poly([[29, 24], [33, 18], [37, 24]], HILL_D);
      poly([[31, 24], [33, 19], [33, 24]], HILL_L);
      poly([[36, 25], [39, 20], [42, 25]], HILL_D);
      poly([[38, 25], [39, 21], [39, 25]], HILL_L);

      // Mini green palm/pine trees dotting island
      for (const [tx, ty] of [[24, 33], [38, 38], [44, 36]]) {
        px(tx, ty + 2, TRAIL_D);
        px(tx, ty, TREE_D); px(tx - 1, ty + 1, TREE_D); px(tx + 1, ty + 1, TREE_D);
        px(tx, ty - 1, TREE_L);
      }

      // Soft warm curled diagonal bottom-right paper peel flap!
      poly([[49, 50], [56, 44], [55, 50]], PAP_DD);
      poly([[49, 50], [56, 44], [50, 44]], PAP_H);
      px(51, 45, PAP_L); px(52, 46, PAP_M);

      // Bold start marker circle dot (lower-left!)
      rect(13, 43, 3, 3, TRAIL_D);
      px(14, 44, PAP_H);
    }, INK);

    // 3. Bold dashed treasure clue trail (sequentially glowing bright gold!)
    for (let i = 0; i < trail.length; i++) {
      const [dx, dy] = trail[i];
      const lit = (activeIdx === i || activeIdx === i + 1);
      const bright = (activeIdx === i);
      const c = bright ? TRAIL_H : (lit ? TRAIL_G : TRAIL_D);
      rect(dx, dy, 2, 2, c);
      if (bright) {
        px(dx - 1, dy, GOLD);
        px(dx + 2, dy + 1, GOLD);
      } else if (lit) {
        px(dx + 1, dy + 1, GOLD);
      }
    }

    // 4. Bold bouncy red X treasure mark (hero focal point!)
    const xc = 48;
    const yc = 22 + xBounce;
    part(() => {
      const r = 5 + xSquash;
      const h = 5 - xSquash;
      for (let i = -r; i <= r; i++) {
        const yOff = Math.round(i * h / r);
        rect(xc + i - 1, yc + yOff - 1, 3, 3, RED_M);
        rect(xc + i - 1, yc - yOff - 1, 3, 3, RED_M);
      }
      for (let i = -r; i <= r; i++) {
        const yOff = Math.round(i * h / r);
        px(xc + i - 1, yc + yOff - 1, i < 0 ? RED_H : RED_L);
        px(xc + i + 1, yc + yOff + 1, RED_D);
        px(xc + i - 1, yc - yOff - 1, i < 0 ? RED_L : RED_H);
        px(xc + i + 1, yc - yOff + 1, RED_D);
      }
      px(xc, yc - 1, RED_H);
    }, INK);

    // 5. Exciting golden sparkle stars when X bounces!
    if (f >= 17 && f <= 26) {
      const s = [1, 2, 3, 3, 2, 2, 1, 1, 0, 0][f - 17];
      sparkle(56, 14, s, GOLD);
      sparkle(40, 13, Math.max(0, s - 1), GOLD);
    } else if (f >= 39 && f <= 44) {
      const s = [1, 2, 2, 1, 1, 0][f - 39];
      sparkle(55, 16, s, GOLD);
    }
    if (f % 16 < 6) {
      px(55, 29, GOLD);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return treasure_clue_map_play_16bit;
},
function(){
const key_lime_pie_slice_16bit = (() => {
  // 爽やかな緑のキーライムパイ 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    const v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[h] = v;
    return v;
  }

  const INK = rgb(K);
  // Crunchy golden-brown graham cookie crust ramp
  const CR_DD = rgb("#542d13");
  const CR_D = rgb("#854c21");
  const CR_M = rgb("#ba7636");
  const CR_L = rgb("#dea154");
  const CR_H = rgb("#f5cd84");
  // Creamy velvety key lime custard filling ramp
  const LM_DD = rgb("#4c7d2c");
  const LM_D = rgb("#75ad3e");
  const LM_M = rgb("#a3d658");
  const LM_L = rgb("#cbed7d");
  const LM_H = rgb("#e8faae");
  const LM_HI = rgb("#f8ffe0");
  // Whipped cream rosette ramp
  const WH_D = rgb("#9eb0c9");
  const WH_M = rgb("#d1dceb");
  const WH_L = rgb("#eff4fa");
  const WH_H = rgb("#ffffff");
  // Fresh lime slice & zest curls
  const RIND_D = rgb("#1f592e");
  const RIND_M = rgb("#3a8f3d");
  const RIND_L = rgb("#73c74e");
  const ZEST_H = rgb("#a8eb5e");
  const PULP = rgb("#d6f58c");
  const WHT = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function poly(pts, c) {
    let y0 = 999, y1 = -999;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function hash(x, y) {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) / 4294967295;
  }

  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function sparkle(x, y, r) {
    if (r <= 0) return;
    px(x, y, WHT);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? LM_H : WHT;
      px(x - k, y, c); px(x + k, y, c);
      px(x, y - k, c); px(x, y + k, c);
    }
  }

  function render(f) {
    main.fill(0);
    const a = f * Math.PI * 2 / 48;
    const sheenX = ((f % 48) / 48) * 62 - 8;
    const zestSway = Math.sin(a) * 1.2;

    // Tiny subtle stray cookie crumbs near bottom plate edge
    px(12, 53, CR_M); px(14, 54, CR_D); px(22, 55, CR_L); px(45, 53, CR_M);

    // 1. Back fluted graham-cracker crust rim wall!
    part(() => {
      poly([[46, 20], [56, 24], [60, 42], [53, 50], [49, 46]], CR_D);
      // Shaded scalloped crust flutes along right curved edge
      for (let y = 22; y <= 48; y++) {
        for (let x = 48; x <= 60; x++) {
          if (!temp[y * N + x]) continue;
          const h = hash(x, y);
          let c = CR_M;
          if (x >= 57 || y >= 46) c = CR_DD;
          else if ((y % 4 === 0) && x > 50) c = CR_D;
          else if (h > 0.72) c = CR_L;
          else if (h < 0.25) c = CR_D;
          px(x, y, c);
        }
      }
      // Top bevel highlight on crust back lip
      poly([[45, 19], [56, 23], [55, 26], [44, 22]], CR_L);
      px(48, 20, CR_H); px(52, 22, CR_H);
    }, INK);

    // 2. Main pie wedge: crunchy bottom cookie crust + smooth creamy lime custard filling!
    part(() => {
      // Bottom crunchy graham base (under the filling wedge!)
      const basePts = [[9, 42], [53, 51], [59, 43], [59, 47], [52, 55], [9, 46]];
      poly(basePts, CR_M);
      for (let y = 42; y <= 55; y++) {
        for (let x = 9; x <= 59; x++) {
          if (!temp[y * N + x]) continue;
          const h = hash(x * 3, y * 7);
          let c = CR_M;
          if (y > 51 || x > 55) c = CR_DD;
          else if (h > 0.76) c = CR_H;
          else if (h > 0.50) c = CR_L;
          else if (h < 0.25) c = CR_D;
          px(x, y, c);
        }
      }

      // Smooth front cut face of lime green custard filling (triangle-quad wedge!)
      const frontPts = [[9, 36], [53, 38], [53, 51], [9, 42]];
      poly(frontPts, LM_M);
      for (let y = 36; y <= 51; y++) {
        for (let x = 9; x <= 53; x++) {
          if (!temp[y * N + x]) continue;
          const t = (x - 9) / 44;
          const yTop = 36 + t * 2;
          const depth = y - yTop;
          let c = LM_M;
          if (depth <= 1.2) c = LM_H;
          else if (depth > 8.5 || x > 48) c = LM_D;
          if (x > 50 && depth > 5) c = LM_DD;
          // Velvety sheen pass across custard face
          const d = Math.abs((x - 9) + (y - 36) * 0.7 - sheenX);
          if (d < 2.2) c = LM_HI;
          else if (d < 4.5) c = LM_L;
          px(x, y, c);
        }
      }

      // Lush glossy TOP surface of lime custard wedge!
      const topPts = [[9, 36], [46, 20], [54, 24], [53, 38]];
      poly(topPts, LM_L);
      for (let y = 20; y <= 38; y++) {
        for (let x = 9; x <= 54; x++) {
          if (!temp[y * N + x]) continue;
          let c = LM_L;
          // Crisp light rim along upper left edge of slice
          if (y < 29 && x < 42) c = LM_H;
          else if (x > 49) c = LM_M;
          // Moving diagonal cool lime gloss sheen!
          const d = Math.abs((x - 10) + (y - 22) * 0.6 - sheenX);
          if (d < 2.8) c = LM_HI;
          else if (d < 5.0) c = LM_H;
          px(x, y, c);
        }
      }
      // Crisp bright bevel edge highlight line along sharp wedge ridge
      for (let x = 10; x <= 52; x++) {
        const y = Math.round(36 + ((x - 9) / 44) * 2);
        px(x, y, LM_HI);
      }
    }, INK);

    // 3. Thin fresh green lime slice wedge tucked into top cream (sways gently!)
    const lx = 43 + Math.round(zestSway * 0.5);
    const ly = 21 + Math.round(Math.sin(a * 2) * 0.4);
    part(() => {
      oval(lx, ly, 7.5, 6.2, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.80) return v > 0.2 ? RIND_D : RIND_L;
        if (d > 0.66) return WHT; // white pith ring
        // radial lime pulp segments!
        const segAng = Math.atan2(v, u);
        if (Math.abs(Math.sin(segAng * 4)) < 0.16 && d > 0.15) return WHT;
        return u + v < 0 ? PULP : LM_M;
      });
    }, INK);

    // 4. Plump swirled white whipped cream rosette sitting on pie top!
    part(() => {
      oval(38, 28, 8.5, 5.2, (x, y, u, v) => {
        const ridge = Math.sin(Math.atan2(v, u) * 5) * 0.18;
        if (v + ridge > 0.35) return WH_D;
        if (u + v < -0.25) return WH_H;
        return WH_M;
      });
      oval(38, 24, 6.0, 4.2, (x, y, u, v) => {
        if (v > 0.45) return WH_D;
        if (u + v < -0.2) return WH_H;
        return WH_L;
      });
      // Soft peak curl tip!
      oval(37 + Math.round(zestSway * 0.3), 20, 3.0, 2.8, (x, y, u, v) => u + v < 0 ? WH_H : WH_L);
      px(36, 19, WH_H);
      px(41, 25, WH_M);
    }, INK);

      // Moving delicate curling lime zest ribbons (no heavy dark outline so they look fresh & appetizing!)
      const z1 = Math.round(zestSway);
      px(22, 33, RIND_M); px(23, 32, RIND_L); px(24 + z1, 31, ZEST_H); px(25 + z1, 31, RIND_M); px(26 + z1, 32, RIND_D);
      px(29, 34, RIND_D); px(30, 33, RIND_L); px(31, 33, ZEST_H); px(32, 34, RIND_M);
      px(18, 35, RIND_M); px(19 + Math.round(z1 * 0.6), 34, ZEST_H); px(20 + Math.round(z1 * 0.6), 34, RIND_L);
      px(34, 31, RIND_M); px(35, 30, ZEST_H); px(36 + z1, 30, RIND_L);

    // 6. Cool refreshing glossy sparkle glints!
    const t1 = f % 48;
    if (t1 >= 10 && t1 <= 17) sparkle(22, 32, [0, 1, 2, 3, 2, 1, 0, 0][t1 - 10]);
    if (t1 >= 28 && t1 <= 35) sparkle(39, 18, [0, 1, 2, 2, 1, 1, 0, 0][t1 - 28]);
    if (t1 >= 40 && t1 <= 46) sparkle(15, 39, [0, 1, 2, 1, 1, 0, 0][t1 - 40]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return key_lime_pie_slice_16bit;
},
function(){
const park_exercise_twister_16bit = (() => {
  // 公園の健康ひねり運動ボード 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    const v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[h] = v;
    return v;
  }

  const INK = rgb(K);
  const YEL_DD = rgb("#87530c");
  const YEL_D = rgb("#bd7d12");
  const YEL_M = rgb("#ebae23");
  const YEL_L = rgb("#ffd645");
  const YEL_H = rgb("#fff39e");
  const BLU_DD = rgb("#122e6e");
  const BLU_D = rgb("#1e4ea8");
  const BLU_M = rgb("#3278db");
  const BLU_L = rgb("#61a6f7");
  const BLU_H = rgb("#a8d4ff");
  const MET_D = rgb("#4e596b");
  const MET_M = rgb("#8896ab");
  const MET_L = rgb("#cbd6e6");
  const WHT = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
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
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function segThick(x0, y0, x1, y1, r, fn) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      oval(x, y, r, r, fn);
    }
  }

  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    main.fill(0);
    const a = f * Math.PI * 2 / 48;
    // Smooth continuous left-right waist-twist oscillation (~±48° rotation)!
    const spin = Math.sin(a) * 0.85;
    const cx = 34;

    // 1. Sturdy bolted steel ground base flange & dark blue pedestal ring
    part(() => {
      oval(cx, 57, 13.5, 4.5, (x, y, u, v) => v > 0.2 ? MET_D : (u < -0.2 ? MET_L : MET_M));
      // 4 silver anchor bolts around base plate
      for (const [bx, by] of [[cx - 9, 57], [cx + 9, 57], [cx - 4, 59], [cx + 4, 59]]) {
        px(bx, by, WHT); px(bx + 1, by, MET_D);
      }
      // Yellow base column socket
      oval(cx, 53, 6.2, 3.0, (x, y, u, v) => u < -0.2 ? YEL_L : (u > 0.35 ? YEL_DD : YEL_M));
    }, INK);

    // 2. Curved heavy-duty yellow steel central post (slightly behind turntable!)
    part(() => {
      for (let y = 13; y <= 52; y++) {
        for (let x = cx - 4; x <= cx + 4; x++) {
          const u = (x - cx) / 4;
          let c = YEL_M;
          if (u < -0.5) c = YEL_H;
          else if (u < -0.1) c = YEL_L;
          else if (u > 0.6) c = YEL_DD;
          else if (u > 0.25) c = YEL_D;
          px(x, y, c);
        }
      }
      // Rounded navy-blue protective post cap on top!
      oval(cx, 12, 5.2, 3.4, (x, y, u, v) => v < -0.2 ? BLU_H : (v > 0.3 ? BLU_DD : BLU_M));
      px(cx - 2, 10, WHT);
      // Small yellow instruction plate sticker near top of column
      rect(cx - 3, 21, 6, 6, WHT);
      rect(cx - 2, 22, 4, 1, BLU_M);
      rect(cx - 2, 24, 4, 1, YEL_M);
      rect(cx - 2, 25, 3, 1, BLU_D);
    }, INK);

    // 3. Twin curved ergonomic handrails with bright blue rubber grip sleeves!
    for (const side of [-1, 1]) {
      part(() => {
        // Horizontal yellow arm bar out from post
        segThick(cx + side * 4, 16, cx + side * 14, 16, 2.2, (x, y, u, v) => v < -0.2 ? YEL_H : (v > 0.35 ? YEL_DD : YEL_M));
        // Angled lower brace strut returning into post
        segThick(cx + side * 14, 24, cx + side * 4, 27, 1.9, (x, y, u, v) => v < -0.2 ? YEL_L : (v > 0.35 ? YEL_DD : YEL_D));
        // Bright blue padded grip vertical bar on outside!
        segThick(cx + side * 15, 16, cx + side * 15, 25, 2.5, (x, y, u, v) => {
          if (u < -0.35) return BLU_H;
          if (u > 0.35) return BLU_DD;
          return (Math.round(y) % 2 === 0) ? BLU_M : BLU_L;
        });
        px(cx + side * 15 - 1, 16, WHT);
        // Collar weld clamp
        rect(cx + side * 5 - 1, 14, 3, 4, MET_M);
      }, INK);
    }

    // 4. Lower yellow steel pivot arm connecting post cleanly forward to turntable!
    part(() => {
      rect(cx - 3, 42, 6, 10, YEL_M);
      rect(cx - 3, 42, 2, 10, YEL_L);
      rect(cx + 2, 42, 1, 10, YEL_DD);
      // Heavy steel swivel bearing collar directly under disc!
      oval(cx, 48, 8.0, 3.6, (x, y, u, v) => v > 0.2 ? MET_D : MET_M);
    }, INK);

    // 5. Rotating cobalt-blue stepping turntable disc (hero animated part!)
    const dy = 44;
    const rx = 18.0;
    const ry = 7.4;

    part(() => {
      // Disc thick vertical bevel skirt wall (y shifted down 4px)
      for (let t = 4; t >= 0; t--) {
        oval(cx, dy + t, rx, ry, (x, y, u, v) => {
          if (t >= 3) return BLU_DD;
          if (u < -0.3) return BLU_M;
          if (u > 0.4) return BLU_DD;
          return BLU_D;
        });
      }
      // Rotating radial rim notch ticks around outer bevel edge!
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + spin;
        if (Math.sin(ang) > 0.05) {
          const nx = Math.round(cx + Math.cos(ang) * (rx - 0.5));
          const ny = Math.round(dy + 2 + Math.sin(ang) * ry);
          px(nx, ny, (i % 3 === 0) ? YEL_L : BLU_H);
          px(nx, ny + 1, (i % 3 === 0) ? YEL_D : BLU_M);
        }
      }

      // Glossy top disc face
      oval(cx, dy, rx, ry, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.88) return u + v < 0 ? BLU_H : BLU_D;
        if (d < 0.22) return YEL_L; // bright yellow pivot hub cap!
        if (d < 0.28) return YEL_DD;
        return u + v < -0.3 ? BLU_L : BLU_M;
      });
      // Center pivot bolt highlight
      px(cx - 1, dy - 1, WHT);

      // Pair of crisp YELLOW footprint grip tread pads rotating smoothly in 3/4 ellipse!
      // Distinct toe pad + heel pad separated by clean cobalt arch gap so shoes read clearly at any angle!
      const cosS = Math.cos(spin);
      const sinS = Math.sin(spin);
      for (const side of [-1, 1]) {
        // Forefoot/ball pad
        for (let ly = -4.2; ly <= 0.0; ly += 0.45) {
          for (let lx = -2.0; lx <= 2.0; lx += 0.45) {
            const u = lx / 1.9, v = (ly + 2.1) / 2.1;
            if (u * u + v * v > 1.0) continue;
            const wx = (side * 8.2 + lx) * cosS - ly * sinS;
            const wy = (side * 8.2 + lx) * sinS + ly * cosS;
            const sx = cx + wx;
            const sy = dy + wy * (ry / rx);
            px(sx, sy, ly < -2.4 ? YEL_H : YEL_L);
          }
        }
        // Distinct oval heel pad separated by arch gap
        for (let ly = 1.6; ly <= 4.3; ly += 0.45) {
          for (let lx = -1.5; lx <= 1.5; lx += 0.45) {
            const u = lx / 1.4, v = (ly - 2.95) / 1.35;
            if (u * u + v * v > 1.0) continue;
            const wx = (side * 8.2 + lx) * cosS - ly * sinS;
            const wy = (side * 8.2 + lx) * sinS + ly * cosS;
            const sx = cx + wx;
            const sy = dy + wy * (ry / rx);
            px(sx, sy, ly < 2.8 ? YEL_M : YEL_D);
          }
        }
      }
      // Rotating tiny curved directional arrow dashes flanking center hub!
      for (let k = -2; k <= 2; k++) {
        const ang1 = spin + k * 0.14;
        px(cx + Math.cos(ang1) * 14.2, dy + Math.sin(ang1) * 5.7, WHT);
        const ang2 = spin + Math.PI + k * 0.14;
        px(cx + Math.cos(ang2) * 14.2, dy + Math.sin(ang2) * 5.7, BLU_H);
      }
    }, INK);

    // 6. Subtle floating sky-blue curved spin motion ticks near disc rim indicating smooth back-and-forth twist!
    const dir = Math.cos(a) >= 0 ? 1 : -1;
    const tShift = Math.round(Math.sin(a * 2) * 1.5);
    if (dir > 0) {
      px(cx + 21, dy + 1 + tShift, BLU_L); px(cx + 22, dy - 1 + tShift, WHT);
    } else {
      px(cx - 21, dy + 1 - tShift, BLU_L); px(cx - 22, dy - 1 - tShift, WHT);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return park_exercise_twister_16bit;
}
]);
