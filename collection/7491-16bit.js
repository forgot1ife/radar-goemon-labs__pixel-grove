window.pixelBatch("7491-16bit",[
function(){
const coastal_wave_cut_notch_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    k: col("#241926"),
    r0: col("#361f21"), r1: col("#573129"), r2: col("#7d4834"),
    r3: col("#a66642"), r4: col("#cc8d5e"), r5: col("#eab885"),
    wet: col("#291a20"),
    g0: col("#1c4529"), g1: col("#2d6938"), g2: col("#4b9445"),
    g3: col("#7dc454"), g4: col("#c2eb81"),
    fl: col("#fff8d6"), flc: col("#ffd24d"),
    s0: col("#0d335c"), s1: col("#16528a"), s2: col("#247cc2"),
    s3: col("#48aee8"), s4: col("#8ee0ff"), fm: col("#dff8ff"), w: col("#ffffff")
  };
  const ROCK = [C.r0, C.r1, C.r2, C.r3, C.r4, C.r5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    const fn = typeof c === "function";
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, fn ? c(x, y) : c);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function part(fn, edge = C.k) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function rockShade(x, y) {
    // Sedimentary rock bands tilted gently right + crack texture
    const band = Math.floor((y + x * 0.14 + Math.sin(x * 0.25) * 1.4) / 4.2);
    const n = ((x * 37 + y * 53) ^ (x * y)) & 15;
    let idx = 2 + (band % 3);
    if (n === 0) idx--;
    if (n === 15) idx++;
    // Deep recessed shadow inside carved crescent notch cavity (x<44, y in 30..48)
    const nd = (x - 42) * (x - 42) / 144 + (y - 40) * (y - 40) / 81;
    if (nd < 1.2 && x < 46 && y > 29 && y < 48) {
      if (y > 43) return C.wet;
      return nd < 0.7 ? C.r0 : C.r1;
    }
    // Bright sunlit upper overhang rim
    if (x < 26 && y < 27 && y > 17) idx = Math.min(5, idx + 1);
    return ROCK[Math.max(0, Math.min(5, idx))];
  }

  function render(f) {
    main.fill(0);
    const ph = f / 48 * Math.PI * 2;
    const surge = 0.5 - 0.5 * Math.cos(ph); // 0=calm pulled back, 1=rushed deep in notch
    const breeze = Math.round(Math.sin(ph));

    // 1. Tall stratified sandstone cliff chunk with DEEP crescent wave-cut notch!
    part(() => {
      const cliffPoly = [
        [20, 17], [36, 12], [58, 13], [62, 18], [62, 54],
        [44, 57], [28, 52],
        // deep concave crescent wave-cut notch floor -> back wall -> overhanging roof!
        [34, 48], [46, 46], [50, 41], [47, 34], [36, 30],
        [22, 29], [16, 26], [17, 20]
      ];
      poly(cliffPoly, rockShade);

      // Sedimentary fracture lines & cliff-face shadows
      line(34, 15, 58, 17, C.r1);
      line(24, 21, 56, 22, C.r1);
      line(20, 26, 46, 27, C.r2);
      line(49, 27, 60, 28, C.r1);
      line(51, 35, 61, 36, C.r1);
      line(50, 43, 60, 44, C.r0);
      // vertical erosion cracks near overhang & cliff right side
      line(25, 19, 24, 28, C.r1);
      line(42, 18, 43, 29, C.r1);
      line(55, 22, 54, 42, C.r1);
      // dark glistening wet band along notch wall interior
      for (let y = 34; y <= 46; y++) {
        px(46 + (y % 3 === 0 ? 1 : 0), y, C.r0);
      }
      // bright upper edge sunlit sandstone lip
      line(18, 22, 24, 22, C.r5);
      line(19, 23, 30, 23, C.r4);
    });

    // 2. Lush cliff-top grassy green turf crown with swaying blades & sea daisies
    part(() => {
      poly([
        [16, 19], [22, 13], [35, 10], [49, 10], [60, 13],
        [62, 17], [55, 19], [46, 17], [37, 19], [27, 18], [18, 21]
      ], (x, y) => {
        if (y <= 12) return C.g4;
        if (y <= 14) return C.g3;
        if (y >= 18) return C.g0;
        return ((x + y) & 3) === 0 ? C.g1 : C.g2;
      });
      // overhanging turf tufts & connected swaying blades along ridge
      for (const tx of [20, 27, 36, 45, 53]) {
        px(tx, 19, C.g1);
        px(tx + 1, 20, C.g0);
        const by = tx > 48 ? 13 : (tx < 24 ? 14 : 11);
        px(tx, by, C.g3);
        px(tx + breeze, by - 1, C.g4);
      }
      // tiny coastal wild daisies
      px(31, 13, C.fl); px(31, 14, C.flc);
      px(44, 12, C.fl); px(45, 13, C.flc);
    });

    // 3. Stepped cutaway sea water slab entering cleanly into the notch floor!
    part(() => {
      const seaPoly = [
        [7, 46], [28, 45], [47, 45], [48, 49], [45, 58], [10, 58], [7, 52]
      ];
      poly(seaPoly, (x, y) => {
        if (y >= 55) return C.s0;
        if (y >= 51) return C.s1;
        if (y >= 47) return C.s2;
        return C.s3;
      });
      // rocky seabed cutaway edge at bottom right
      poly([[42, 52], [49, 49], [61, 51], [62, 54], [45, 58]], (x, y) => (y > 54 ? C.r0 : C.r1));
      // bright top surface wave ripples
      for (let x = 9; x <= 44; x++) {
        const woff = Math.sin(x * 0.45 - ph * 2) * 1.1;
        const wy = Math.round(45 + woff);
        px(x, wy, C.s4);
        if ((x + Math.floor(f / 3)) % 7 < 2) px(x, wy + 1, C.fm);
      }
    });

    // 4. Lively white-crested wave rushing deep INTO the wave-cut notch & pulling back!
    const wx = Math.round(12 + surge * 29); // rushes from x=12 to x=41 inside notch!
    const waveH = Math.round(3 + Math.sin(surge * Math.PI) * 5.5);
    part(() => {
      // Curling translucent cyan wave body behind crest
      const crestPts = [
        [Math.max(8, wx - 11), 46],
        [Math.max(10, wx - 5), 44 - waveH],
        [wx + 2, 42 - waveH],
        [wx + 4, 46],
        [Math.max(8, wx - 8), 47]
      ];
      poly(crestPts, (x, y) => {
        if (y <= 43 - waveH) return C.w;
        if (x >= wx - 2) return C.fm;
        return y < 44 ? C.s4 : C.s3;
      });
      // Crisp lacy foam crest caps
      for (let i = -3; i <= 3; i++) {
        const fy = 43 - waveH + Math.abs(i) * 0.5;
        px(wx + i, fy, C.w);
        px(wx + i, fy + 1, C.fm);
      }
    }, C.s1);

    // 5. Splash droplets arcing inside the notch cavity when the wave peaks!
    if (surge > 0.55) {
      const sp = (surge - 0.55) / 0.45;
      const drops = [
        [43, 35, -3, -3], [45, 34, -1, -5], [40, 36, -5, -2],
        [47, 37, -2, -4], [38, 38, -4, -1]
      ];
      for (const [dx0, dy0, vx, vy] of drops) {
        const pxX = Math.round(dx0 + vx * sp);
        const pxY = Math.round(dy0 + vy * sp + sp * sp * 6);
        if (pxY > 29 && pxY < 45 && pxX > 10 && pxX < 52) {
          px(pxX, pxY, sp < 0.6 ? C.w : C.fm);
        }
      }
    }

    // 6. Calm receding foam ribbons drifting back left
    const foamX = Math.round(35 - surge * 10);
    for (let k = 0; k < 4; k++) {
      const fx = Math.max(9, foamX - k * 5);
      px(fx, 47 + (k % 2), C.fm);
      px(fx + 1, 47 + (k % 2), C.w);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return coastal_wave_cut_notch_16bit;
},
function(){
const bg_cork_oak_harvest_grove_16bit = (() => {
  const N = 70;
  // Framed landscape card [4..65, 4..65] => 62/70 = 88.6% occ, 4px transparent margin (edge=0!)
  const X0 = 4, Y0 = 4, X1 = 65, Y1 = 65;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    k: col("#261720"),
    sky0: col("#57a5e3"), sky1: col("#85c3ed"), sky2: col("#bfe2f5"), sky3: col("#fff2cf"),
    cl0: col("#d8ecf7"), cl1: col("#f7fbff"), cl2: col("#fffdf5"),
    dh0: col("#6e8c4c"), dh1: col("#8ca859"), dh2: col("#afc26b"),
    gr0: col("#5e8034"), gr1: col("#85a646"), gr2: col("#b0be57"), gr3: col("#d6c265"),
    pt0: col("#a67846"), pt1: col("#c9995d"), pt2: col("#e6c285"),
    // Harvested terracotta-red stripped lower cork oak trunk!
    ck0: col("#4a1b17"), ck1: col("#7a2c22"), ck2: col("#b0472e"),
    ck3: col("#d96b3e"), ck4: col("#f29c66"),
    // Unstripped rough grey-brown upper cork bark
    bk0: col("#3d332d"), bk1: col("#635449"), bk2: col("#8a7768"),
    // Olive-green Mediterranean oak foliage
    lf0: col("#1c3d28"), lf1: col("#2f6336"), lf2: col("#4e8a40"),
    lf3: col("#7bb350"), lf4: col("#b2d96c"), lf5: col("#e2f29b"),
    sun: col("#fff7bf"), sun2: col("#ffe47a"),
    pp: col("#e0463d"), yl: col("#ffe05c")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < X0 + 1 || x > X1 - 1 || y < Y0 + 1 || y > Y1 - 1 || !c) return;
    buf[y * N + x] = c;
  }

  function hash(x, y) {
    return ((x * 59 + y * 97) ^ (x * y * 7)) & 15;
  }

  function oval(cx, cy, rx, ry, fn) {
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

  function drawCanopy(cx, cy, w, h, sway, sunAmt) {
    // Layered olive-emerald oak crown puffs
    const puffs = [
      [cx - w * 0.42 + sway, cy + 1, w * 0.42, h * 0.56],
      [cx + w * 0.42 + sway, cy + 2, w * 0.40, h * 0.54],
      [cx + sway, cy - 2, w * 0.58, h * 0.68],
      [cx - w * 0.18 + sway, cy - h * 0.25, w * 0.36, h * 0.45],
      [cx + w * 0.22 + sway, cy - h * 0.22, w * 0.34, h * 0.42]
    ];
    for (const [qx, qy, rx, ry] of puffs) {
      oval(qx, qy, rx, ry, (x, y, u, v) => {
        const l = -0.35 * u - 0.65 * v;
        const n = hash(x, y);
        if (l > 0.55 + (sunAmt * -0.08)) return n < 5 ? C.lf5 : C.lf4;
        if (l > 0.22) return n === 0 ? C.lf4 : C.lf3;
        if (l > -0.15) return n === 1 ? C.lf1 : C.lf2;
        if (l > -0.52) return n === 2 ? C.lf0 : C.lf1;
        return C.lf0;
      });
    }
  }

  function drawCorkOak(cx, yBase, trunkW, trunkH, canW, canH, sway, fg) {
    const forkY = yBase - trunkH;
    const stripY = forkY + Math.round(trunkH * 0.26); // bright red stripped zone below!

    // Soft dappled ground shadow beneath tree
    oval(cx + 3, yBase + 1, canW * 0.55, fg ? 3 : 2, C.gr0);

    // Trunk from base up to upper unstripped bark
    for (let y = forkY - 2; y <= yBase; y++) {
      const t = (y - forkY) / Math.max(1, trunkH);
      const flare = t > 0.78 ? (t - 0.78) * 9 : 0;
      const hw = trunkW * 0.5 + flare;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / Math.max(0.5, hw);
        const n = hash(x, y);
        if (y < stripY) {
          // Unstripped rugged grey-brown cork bark above harvest line
          let c = C.bk1;
          if (u < -0.25) c = C.bk2;
          else if (u > 0.45) c = C.bk0;
          if (n === 0 || n === 4) c = C.bk0;
          px(x, y, c);
        } else {
          // Harvested warm glowing terracotta-red inner bark!
          let c = C.ck2;
          if (u < -0.35) c = C.ck4;
          else if (u < -0.05) c = C.ck3;
          else if (u > 0.55) c = C.ck0;
          else if (u > 0.22) c = C.ck1;
          if (y === stripY) c = C.ck0; // crisp horizontal harvest cut ring!
          if (fg && n === 3 && u > -0.2 && u < 0.4) c = C.ck1;
          px(x, y, c);
        }
      }
    }
    // Spreading grey cork upper branches
    for (const dir of [-1, 1]) {
      for (let s = 0; s <= (fg ? 7 : 4); s++) {
        const bx = cx + dir * s;
        const by = forkY - s * 0.55;
        px(bx, by, dir < 0 ? C.bk2 : C.bk0);
        px(bx, by + 1, C.bk1);
      }
    }
    // Bright canopy
    drawCanopy(cx, forkY - Math.round(canH * 0.62), canW, canH, sway, fg ? 1 : 0.4);
  }

  function render(f) {
    buf.fill(0);
    const ph = f / 48 * Math.PI * 2;
    const swayA = Math.round(Math.sin(ph) * 0.85);
    const swayB = Math.round(Math.sin(ph + 1.4) * 0.85);
    const cloudShift = f / 48 * 60;

    // 1. Bright southern European sunlit sky gradient
    for (let y = Y0 + 1; y <= 34; y++) {
      const t = (y - (Y0 + 1)) / 29;
      for (let x = X0 + 1; x <= X1 - 1; x++) {
        const n = hash(x, y);
        let c = C.sky0;
        if (t > 0.78 || (t > 0.68 && n < 5)) c = C.sky3;
        else if (t > 0.48 || (t > 0.38 && n < 6)) c = C.sky2;
        else if (t > 0.22 || (t > 0.14 && n < 5)) c = C.sky1;
        px(x, y, c);
      }
    }

    // 2. Crisp fluffy drifting sunlit clouds
    for (const [bx, by, rw] of [[14, 14, 8], [46, 11, 10]]) {
      const cx = X0 + 2 + ((bx + cloudShift) % 58);
      oval(cx, by, rw, 3.2, (x, y, u, v) => (v > 0.25 ? C.cl0 : (v < -0.35 ? C.cl2 : C.cl1)));
      oval(cx - rw * 0.35, by - 1.5, rw * 0.45, 2.5, C.cl2);
      oval(cx + rw * 0.3, by - 1, rw * 0.4, 2.2, C.cl1);
    }

    // 3. Distant rolling sunlit olive hills
    for (let x = X0 + 1; x <= X1 - 1; x++) {
      const h1 = 30 + Math.sin(x * 0.09) * 3.5 + Math.cos(x * 0.04) * 2;
      const h2 = 38 + Math.sin(x * 0.11 + 1.8) * 3.2;
      for (let y = Math.round(h1); y <= Y1 - 1; y++) {
        let c = C.dh1;
        if (y === Math.round(h1)) c = C.dh2;
        else if (y < h2 - 3) c = hash(x, y) < 3 ? C.dh2 : C.dh1;
        else c = C.dh0;
        px(x, y, c);
      }
    }

    // 4. Warm golden sunlit rolling meadow slopes & dry ochre trail
    for (let x = X0 + 1; x <= X1 - 1; x++) {
      const hy = 40 + Math.sin(x * 0.08 + 0.5) * 3.2;
      for (let y = Math.round(hy); y <= Y1 - 1; y++) {
        const t = (y - hy) / 24;
        // warm curved ochre path winding through the grove
        const pathC = 33 + Math.sin(y * 0.16) * 8;
        const pathW = 2.2 + t * 4.5;
        if (Math.abs(x - pathC) < pathW) {
          px(x, y, Math.abs(x - pathC) > pathW - 1.1 ? C.pt0 : (hash(x, y) < 5 ? C.pt2 : C.pt1));
          continue;
        }
        let c = C.gr2;
        if (t < 0.16) c = C.gr3;
        else if (t < 0.45) c = hash(x, y) < 4 ? C.gr3 : C.gr2;
        else if (t < 0.78) c = hash(x, y) < 3 ? C.gr2 : C.gr1;
        else c = hash(x, y) < 5 ? C.gr1 : C.gr0;
        // warm swaying dappled sunlight patches on meadow floor!
        const dap = Math.sin(x * 0.25 + y * 0.3 + ph) * Math.cos(x * 0.14 - ph);
        if (dap > 0.55 && t > 0.2 && t < 0.85) c = C.gr3;
        px(x, y, c);
      }
    }

    // 5. Distant background cork oaks
    drawCorkOak(22, 41, 2.2, 8, 9, 7, swayB, false);
    drawCorkOak(44, 42, 2.4, 9, 10, 7, swayA, false);
    drawCorkOak(59, 43, 2.0, 7, 8, 6, swayB, false);

    // 6. Hero foreground & midground cork oaks with warm red stripped bark!
    drawCorkOak(14, 55, 5.2, 22, 19, 13, swayA, true);
    drawCorkOak(37, 50, 3.6, 15, 14, 10, swayB, true);
    drawCorkOak(54, 59, 5.4, 24, 20, 14, swayA, true);

    // 7. Tiny wildflowers & swaying grass tufts dotting the foreground
    const wf = swayA > 0 ? 1 : 0;
    px(10 + wf, 60, C.pp); px(21, 58, C.yl); px(27 + wf, 62, C.pp);
    px(43, 56, C.yl); px(47 + wf, 62, C.pp); px(60, 62, C.yl);

    // 8. Soft diagonal golden sunbeams & drifting floating pollen motes!
    for (let k = 0; k < 3; k++) {
      const bx = 18 + k * 17 + Math.sin(ph + k) * 3;
      for (let s = 0; s < 38; s++) {
        const sx = Math.round(bx + s * 0.42);
        const sy = Math.round(Y0 + 2 + s * 1.15);
        if ((sx + sy + Math.floor(f / 3)) % 6 === 0) {
          px(sx, sy, s < 14 ? C.sun : C.sun2);
        }
      }
    }
    // Gentle fluttering golden leaf gliding down across the grove
    const leafT = (f % 48) / 48;
    const lx = Math.round(28 + leafT * 18 + Math.sin(leafT * Math.PI * 4) * 3);
    const ly = Math.round(24 + leafT * 30);
    px(lx, ly, C.lf4);
    px(lx + 1, ly, C.sun2);

    // 9. Crisp 1px dark frame around [X0..X1, Y0..Y1] leaving 4px transparent margin on all sides!
    for (let x = X0; x <= X1; x++) {
      buf[Y0 * N + x] = C.k;
      buf[Y1 * N + x] = C.k;
    }
    for (let y = Y0; y <= Y1; y++) {
      buf[y * N + X0] = C.k;
      buf[y * N + X1] = C.k;
    }
    // Gentle rounded inner corner dots for refined card silhouette
    buf[Y0 * N + X0] = 0;
    buf[Y0 * N + X1] = 0;
    buf[Y1 * N + X0] = 0;
    buf[Y1 * N + X1] = 0;
    buf[(Y0 + 1) * N + (X0 + 1)] = C.k;
    buf[(Y0 + 1) * N + (X1 - 1)] = C.k;
    buf[(Y1 - 1) * N + (X0 + 1)] = C.k;
    buf[(Y1 - 1) * N + (X1 - 1)] = C.k;

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return bg_cork_oak_harvest_grove_16bit;
},
function(){
const tin_space_rocket_toy_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    k: col("#231726"),
    s0: col("#2f384d"), s1: col("#53617a"), s2: col("#7f8fa8"),
    s3: col("#aebcd1"), s4: col("#dce6f2"), w: col("#ffffff"),
    r0: col("#52111e"), r1: col("#8a1b28"), r2: col("#c92c34"),
    r3: col("#f0594d"), r4: col("#ff9f87"),
    p0: col("#142442"), p1: col("#26538a"), p2: col("#5db8f5"), p3: col("#d4f4ff"),
    f0: col("#9e2a11"), f1: col("#e35e19"), f2: col("#ff9c29"),
    f3: col("#ffe45c"),
    rv: col("#3d475c")
  };
  const SIL = [C.s0, C.s1, C.s2, C.s3, C.s4, C.w];
  const RED = [C.r0, C.r1, C.r2, C.r3, C.r4];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    const fn = typeof c === "function";
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, fn ? c(x, y) : c);
        }
      }
    }
  }

  function part(fn, edge = C.k) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function halfWidth(y) {
    // Classic 1950s bulbous streamlined rocket profile
    if (y < 14 || y > 48) return 0;
    const t = (y - 14) / 34; // 0 nose tip -> 1 exhaust ring
    if (t < 0.25) return Math.pow(t / 0.25, 0.72) * 8.6;
    if (t < 0.65) return 8.6 + Math.sin((t - 0.25) / 0.4 * Math.PI) * 2.2;
    return 8.6 - (t - 0.65) / 0.35 * 3.0;
  }

  function render(f) {
    main.fill(0);
    const ph = f / 48 * Math.PI * 2;
    // Playful floating bounce!
    const bob = Math.round(Math.sin(ph * 2) * 2.2);
    const cx = 34;
    const oy = bob;

    // 1. Crackling retro orange-yellow tin exhaust sparks & flame tongues
    part(() => {
      const fLen = 8 + Math.round(Math.sin(f * 1.1) * 2.5);
      // outer orange-red flame cone
      poly([
        [cx - 5, 49 + oy],
        [cx + 5, 49 + oy],
        [cx + 3, 55 + oy + Math.round(fLen * 0.4)],
        [cx, 51 + oy + fLen],
        [cx - 3, 55 + oy + Math.round(fLen * 0.4)]
      ], (x, y) => {
        const d = Math.abs(x - cx);
        if (y > 54 + oy + fLen * 0.4) return C.f0;
        if (y > 52 + oy) return d < 2 ? C.f2 : C.f1;
        return d < 2 ? C.f3 : C.f2;
      });
      // crackling little detached flame pips
      const sparks = [
        [-6, 56, 0], [6, 55, 2], [-2, 60, 4], [4, 59, 6], [0, 61, 1]
      ];
      for (const [sx, sy, st] of sparks) {
        if (((f + st) % 6) < 3) {
          const py = sy + oy - ((f + st) % 3);
          px(cx + sx, py, (f + st) % 2 === 0 ? C.f3 : C.f2);
        }
      }
    }, C.f0);

    // 2. Left & right sweeping red retro tail fins
    part(() => {
      // Left fin
      poly([
        [cx - 7, 36 + oy], [cx - 17, 45 + oy], [cx - 17, 54 + oy],
        [cx - 11, 50 + oy], [cx - 6, 46 + oy]
      ], (x, y) => {
        if (x < cx - 15) return C.r4;
        if (y < 41 + oy) return C.r3;
        return y > 49 + oy ? C.r0 : C.r2;
      });
      // Right fin
      poly([
        [cx + 7, 36 + oy], [cx + 17, 45 + oy], [cx + 17, 54 + oy],
        [cx + 11, 50 + oy], [cx + 6, 46 + oy]
      ], (x, y) => {
        if (x > cx + 15) return C.r0;
        if (y < 41 + oy) return C.r2;
        return y > 49 + oy ? C.r0 : C.r1;
      });
    });

    // 3. Dark nozzle exhaust bell under fuselage
    part(() => {
      poly([
        [cx - 5, 47 + oy], [cx + 5, 47 + oy],
        [cx + 6, 50 + oy], [cx - 6, 50 + oy]
      ], (x) => (x < cx - 2 ? C.s2 : (x > cx + 2 ? C.s0 : C.s1)));
    });

    // 4. Main streamlined silver & red tin-plate rocket body
    part(() => {
      // Cute red nosecone antenna needle spire + spherical finial!
      for (let y = 10; y <= 14; y++) px(cx, y + oy, C.s4);
      px(cx - 1, 9 + oy, C.r3); px(cx, 9 + oy, C.r4); px(cx + 1, 9 + oy, C.r2);
      px(cx, 8 + oy, C.r4); px(cx, 10 + oy, C.r1);

      for (let y = 14; y <= 48; y++) {
        const hw = halfWidth(y);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / Math.max(1, hw); // -1..1
          const isRed = (y <= 21) || (y >= 38 && y <= 40);
          // Cylindrical specular lighting shifted left-top
          const lit = Math.max(0, Math.min(1, 0.56 - u * 0.62));
          if (isRed) {
            let idx = Math.floor(lit * 4.5);
            if (Math.abs(u + 0.35) < 0.14) idx = 4;
            px(x, y + oy, RED[Math.max(0, Math.min(4, idx))]);
          } else {
            let idx = Math.floor(lit * 5.2);
            if (Math.abs(u + 0.38) < 0.13) idx = 5;
            if (y === 22 || y === 37) idx = Math.max(0, idx - 1);
            px(x, y + oy, SIL[Math.max(0, Math.min(5, idx))]);
          }
        }
      }
      // Subtle tin-plate panel seam & tiny dark rivets!
      for (let y = 24; y <= 46; y += 6) {
        px(cx - 6, y + oy, C.rv);
        px(cx + 6, y + oy, C.rv);
      }
      px(cx - 4, 22 + oy, C.rv); px(cx + 4, 22 + oy, C.rv);
      px(cx - 4, 41 + oy, C.rv); px(cx + 4, 41 + oy, C.rv);
    });

    // 5. Center front sculpted red tail fin facing viewer
    part(() => {
      poly([
        [cx - 2, 39 + oy], [cx + 2, 39 + oy],
        [cx + 2, 54 + oy], [cx, 56 + oy], [cx - 2, 54 + oy]
      ], (x, y) => {
        if (x < cx) return y < 44 + oy ? C.r4 : C.r3;
        if (x === cx) return C.r2;
        return C.r1;
      });
    });

    // 6. Big round porthole framed in shiny tin chrome
    part(() => {
      const py = 30 + oy;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > 26) continue;
          if (d2 >= 15) {
            px(cx + dx, py + dy, (dx + dy < -1) ? C.w : (dx + dy > 2 ? C.s1 : C.s3));
          } else {
            // deep starry indigo porthole glass
            let gc = C.p1;
            if (dx + dy < -2) gc = C.p2;
            else if (dx + dy > 2) gc = C.p0;
            if ((dx === -2 && dy === -2) || (dx === -1 && dy === -2) || (dx === -2 && dy === -1)) gc = C.p3;
            px(cx + dx, py + dy, gc);
          }
        }
      }
      // cute tiny brass/silver screws around porthole bezel
      px(cx, py - 4, C.rv); px(cx, py + 4, C.rv);
      px(cx - 4, py, C.rv); px(cx + 4, py, C.rv);
    });

    // 7. Tiny sliding sheen & twinkle near the nose!
    const shY = 23 + ((f % 24) * 0.7);
    if (shY < 36) px(cx - 3, shY + oy, C.w);
    if (f >= 10 && f <= 16) {
      const r = [0, 1, 2, 2, 1, 0, 0][f - 10];
      if (r > 0) {
        const sx = cx + 10, sy = 14 + oy;
        px(sx, sy, C.w);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? C.f3 : C.w;
          px(sx - k, sy, c); px(sx + k, sy, c);
          px(sx, sy - k, c); px(sx, sy + k, c);
        }
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return tin_space_rocket_toy_16bit;
},
function(){
const disc_golf_chain_basket_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    k: col("#1f1726"),
    y0: col("#704407"), y1: col("#b87c0c"), y2: col("#ebba1c"),
    y3: col("#ffde4d"), y4: col("#fff6a8"),
    s0: col("#3d4859"), s1: col("#6f7e96"), s2: col("#a4b3c7"),
    s3: col("#dae3ef"), w: col("#ffffff"),
    c0: col("#465366"), c1: col("#8a9ab3"), c2: col("#cdd8e8"),
    d0: col("#153973"), d1: col("#2364ba"), d2: col("#479be8"), d3: col("#94e0ff"),
    spk: col("#ffe45c")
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
    const fn = typeof c === "function";
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, fn ? c(x + i, y + j) : c);
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function ellRing(cx, cy, rx, ry, a0, a1, c, thick) {
    const steps = Math.max(24, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 2));
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      const x = cx + Math.cos(a) * rx;
      const y = cy + Math.sin(a) * ry;
      px(x, y, c);
      if (thick) px(x, y + 1, c);
    }
  }

  function part(fn, edge = C.k) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function ease(t) {
    return t * t * (3 - 2 * t);
  }

  function drawDisc(dx, dy, rx, ry, tilt) {
    part(() => {
      const ca = Math.cos(tilt), sa = Math.sin(tilt);
      for (let y = Math.floor(dy - ry - 3); y <= Math.ceil(dy + ry + 3); y++) {
        for (let x = Math.floor(dx - rx - 3); x <= Math.ceil(dx + rx + 3); x++) {
          const lx = (x - dx) * ca + (y - dy) * sa;
          const ly = (y - dy) * ca - (x - dx) * sa;
          const u = lx / rx, v = ly / ry;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          let dc = C.d1;
          if (v < -0.25 && d2 < 0.7) dc = C.d2;
          if (v < -0.45 && u < 0.2) dc = C.d3;
          if (d2 > 0.72 && v > 0.15) dc = C.d0;
          if (v < -0.6 && u > -0.4 && u < 0.1) dc = C.w;
          px(x, y, dc);
        }
      }
    }, C.k);
  }

  function render(f) {
    main.fill(0);
    const cx = 36;
    // Timeline:
    // 0..11 blue disc flies smoothly from upper-left into hanging chains!
    // 11..34 chains jangle with damped pendulum swing ("jaran!")
    // 11..22 disc drops tilted into the wire catching basket
    // 22..40 disc rests inside basket gently shining
    // 40..48 crisp spin-vanish shimmer & next throw prepares!
    let swing = 0;
    if (f >= 11 && f < 38) {
      const t = (f - 11) / 27;
      swing = Math.sin(t * Math.PI * 5.2) * Math.exp(-t * 3.1) * 5.5;
    }

    // 1. Center galvanized steel pole & sturdy base disc stand
    part(() => {
      // Flat round base stand ring with 3/4 oval perspective
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          const d = (dx / 12) * (dx / 12) + (dy / 3.2) * (dy / 3.2);
          if (d <= 1) px(cx + dx, 58 + dy, dy < -1 ? C.s2 : (dy > 1 ? C.s0 : C.s1));
        }
      }
      // Small diagonal base weld ribs
      line(cx - 8, 57, cx - 2, 54, C.s2);
      line(cx + 8, 57, cx + 2, 54, C.s0);
      // Tall center steel pole
      rect(cx - 2, 17, 4, 42, (x) => (x === cx - 2 ? C.s3 : (x === cx + 1 ? C.s0 : C.s1)));
      // Inner sliding chain collar ring above basket
      rect(cx - 4, 29, 8, 3, (x, y) => (y === 29 ? C.s3 : C.s0));
    });

    // 2. Back half of yellow upper deflector band & back wire basket ribs
    part(() => {
      // Back wire basket rim arc
      ellRing(cx, 35, 16, 4.2, Math.PI, Math.PI * 2, C.s1, true);
      ellRing(cx, 44, 12, 3.2, Math.PI, Math.PI * 2, C.s0, false);
      // Back vertical curved ribs
      for (const a of [-2.6, -2.0, -1.57, -1.1, -0.55]) {
        line(cx + Math.cos(a) * 16, 35 + Math.sin(a) * 4.2, cx + Math.cos(a) * 12, 44 + Math.sin(a) * 3.2, C.s1);
      }
    }, C.k);

    // 3. Back hanging steel chains draped smoothly inside the yellow band
    part(() => {
      const strands = [-10, -5, 0, 5, 10];
      for (const ox of strands) {
        const len = 14;
        for (let s = 0; s <= len; s++) {
          const u = s / len;
          const swayX = swing * 0.55 * Math.sin(u * Math.PI);
          const x = cx + ox * (1 - u * 0.62) + swayX;
          const y = 16 + u * len;
          px(x, y, (s & 1) ? C.c0 : C.c1);
        }
      }
    }, C.k);

    // 4. Disc position inside/behind front cage when caught (f >= 14 && f < 42)
    let discFront = null;
    if (f < 11) {
      const t = ease(f / 11);
      discFront = { x: 13 + t * 20, y: 17 + t * 5, rx: 6.2, ry: 2.3, tilt: -0.22 + t * 0.12 };
    } else if (f < 21) {
      // hits chains, tilts and drops snugly down into basket!
      const t = ease((f - 11) / 10);
      const x = 33 + Math.sin(t * Math.PI) * 3;
      const y = 22 + t * 18;
      discFront = { x, y, rx: 6.0, ry: 2.2, tilt: 0.35 * (1 - t) - 0.1 };
    } else if (f < 41) {
      // resting proudly flat inside basket!
      const settle = Math.sin((f - 21) / 5 * Math.PI) * (f < 26 ? 0.9 : 0);
      discFront = { x: 35, y: 40 - settle, rx: 6.1, ry: 2.2, tilt: -0.08 };
    } else {
      // crisp exit glint shrink before next throw loops cleanly at f=0
      const u = (f - 41) / 7;
      if (u < 0.6) {
        const s = 1 - u / 0.6;
        discFront = { x: 35, y: 39, rx: Math.max(1.5, 6.1 * s), ry: Math.max(1, 2.2 * s), tilt: -0.08 };
      }
    }

    // Draw disc behind front chains/wires when inside basket (f >= 14)
    if (discFront && f >= 14) {
      drawDisc(discFront.x, discFront.y, discFront.rx, discFront.ry, discFront.tilt);
    }

    // 5. Front shimmering silver chains hanging in a dense curtain (whipping cleanly on hit!)
    part(() => {
      const strands = [-12, -8, -4, 0, 4, 8, 12];
      for (let i = 0; i < strands.length; i++) {
        const ox = strands[i];
        const phaseLag = (i - 3) * 0.2;
        const localSwing = swing * Math.cos(phaseLag * 0.5) * (ox < 0 ? 1.15 : 0.85);
        for (let s = 0; s <= 15; s++) {
          const u = s / 15;
          const x = cx + ox * (1 - u * 0.72) + localSwing * Math.sin(u * Math.PI * 0.88);
          const y = 17 + u * 14.5;
          const linkC = (s % 3 === 0) ? C.w : ((s & 1) ? C.c2 : C.c1);
          px(x, y, linkC);
          if (s < 12) px(x + 1, y, C.c0);
        }
      }
    }, C.k);

    // 6. Bright sunny yellow cylindrical top deflector band!
    part(() => {
      // Top flat yellow dome ellipse
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -15; dx <= 15; dx++) {
          if ((dx / 15) * (dx / 15) + (dy / 3.2) * (dy / 3.2) <= 1) {
            px(cx + dx, 11 + dy, dx < -3 ? C.y4 : (dx > 8 ? C.y2 : C.y3));
          }
        }
      }
      // Yellow cylindrical front band wall
      for (let y = 11; y <= 17; y++) {
        for (let dx = -15; dx <= 15; dx++) {
          const u = dx / 15;
          let yc = C.y2;
          if (u < -0.5) yc = C.y3;
          else if (u < -0.15) yc = C.y4;
          else if (u > 0.65) yc = C.y0;
          else if (u > 0.25) yc = C.y1;
          if (y === 17) yc = C.y0;
          px(cx + dx, y, yc);
        }
      }
      // small welded band seam dots & top screw cap
      px(cx, 10, C.s2); px(cx, 9, C.s3);
      for (const rx of [-11, -5, 5, 11]) px(cx + rx, 14, C.y1);
    });

    // 7. Front wire catching basket ribs & rim (clearly encloses the caught blue disc!)
    part(() => {
      // Bottom floor base ring
      ellRing(cx, 44, 12, 3.3, 0, Math.PI, C.s2, true);
      // Front vertical wire spokes
      for (const a of [0.25, 0.72, 1.18, 1.57, 1.98, 2.44, 2.9]) {
        const x0 = cx + Math.cos(a) * 16, y0 = 35 + Math.sin(a) * 4.2;
        const x1 = cx + Math.cos(a) * 12, y1 = 44 + Math.sin(a) * 3.2;
        line(x0, y0, x1, y1, a < 1.57 ? C.s1 : C.s3);
      }
      // Mid horizontal wire ring
      ellRing(cx, 39.5, 14.2, 3.8, 0, Math.PI, C.s2, false);
      // Bold top outer rim ring
      ellRing(cx, 35, 16, 4.3, 0, Math.PI, C.s3, true);
      ellRing(cx, 36, 16, 4.3, 0.2, Math.PI - 0.2, C.s1, false);
    }, C.k);

    // 8. Incoming blue disc BEFORE impact (drawn cleanly in front with speed streak!)
    if (discFront && f < 14) {
      if (f < 11) {
        // airy crisp horizontal speed streak behind flying disc
        const sx = Math.round(discFront.x - 8);
        const sy = Math.round(discFront.y - 1);
        line(Math.max(4, sx - 4), sy - 1, sx, sy, C.d3);
        line(Math.max(4, sx - 2), sy + 2, sx + 1, sy + 2, C.w);
      }
      drawDisc(discFront.x, discFront.y, discFront.rx, discFront.ry, discFront.tilt);
    }

    // 9. Metallic "jaran!" chain-jangle sound ticks & sparkle glints on impact!
    if (f >= 11 && f <= 18) {
      const sp = f - 11;
      const sx = cx + 16, sy = 21;
      if (sp < 5) {
        px(sx, sy, C.w);
        px(sx + 2, sy - 2, C.spk);
        px(sx + 3, sy + 1, C.w);
        px(cx - 17, 23, C.spk);
      }
      if (sp >= 2 && sp < 7) {
        px(cx + 18, 25, C.w);
        px(cx + 19, 24, C.spk);
      }
    }
    if (f >= 43 && f <= 47) {
      // sparkle twinkle where disc vanished ready for next throw
      const r = [1, 2, 2, 1, 0][f - 43];
      if (r > 0) {
        px(35, 39, C.w);
        for (let k = 1; k <= r; k++) {
          px(35 - k, 39, C.d3); px(35 + k, 39, C.d3);
          px(35, 39 - k, C.w); px(35, 39 + k, C.w);
        }
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return disc_golf_chain_basket_16bit;
},
function(){
const scottish_tam_oshanter_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    k: col("#221622"),
    // Deep forest tartan greens
    g0: col("#0e261b"), g1: col("#18422d"), g2: col("#296945"), g3: col("#469160"), g4: col("#6eb880"),
    // Traditional tartan reds
    r0: col("#57111e"), r1: col("#8f1b2b"), r2: col("#cc333f"), r3: col("#f05c5b"), r4: col("#ff9e8e"),
    // Deep navy cross-bars
    n0: col("#111524"), n1: col("#1e273d"), n2: col("#2f3c59"),
    // Crisp gold overcheck threads
    y0: col("#9c721f"), y1: col("#e3b944"), y2: col("#fff09c"),
    // Ribbed band
    b0: col("#0c2017"), b1: col("#173626"), b2: col("#25523a"), b3: col("#3d7553")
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

  function part(fn, edge = C.k) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function tartanColor(u, v, light, x, y) {
    // Authentic twill woven texture (diagonal 1px steps)
    const twill = ((x + y) & 1) === 0 ? 0.08 : -0.05;
    const L = Math.max(0, Math.min(1, light + twill));

    // Warp & weft stripes in spherical warped coordinates
    const p = 14;
    const su = (((u * p) % p) + p) % p;
    const sv = (((v * p) % p) + p) % p;

    const rU = (su >= 2.2 && su < 5.6);
    const rV = (sv >= 2.2 && sv < 5.6);
    const nU = (su >= 9.0 && su < 12.2);
    const nV = (sv >= 9.0 && sv < 12.2);
    const gldU = (su >= 10.3 && su < 11.0);
    const gldV = (sv >= 10.3 && sv < 11.0);

    if (gldU || gldV) return L > 0.65 ? C.y2 : (L > 0.3 ? C.y1 : C.y0);
    if (rU && rV) return L > 0.72 ? C.r3 : (L > 0.42 ? C.r2 : (L > 0.2 ? C.r1 : C.r0));
    if (rU || rV) {
      if (nU || nV) return L > 0.5 ? C.r1 : C.r0;
      return L > 0.62 ? C.r2 : (L > 0.28 ? C.r1 : C.r0);
    }
    if (nU && nV) return L > 0.5 ? C.n2 : (L > 0.25 ? C.n1 : C.n0);
    if (nU || nV) return L > 0.55 ? C.g1 : C.n1;
    // Deep forest green base wool
    if (L > 0.78) return C.g4;
    if (L > 0.54) return C.g3;
    if (L > 0.30) return C.g2;
    if (L > 0.14) return C.g1;
    return C.g0;
  }

  function render(f) {
    main.fill(0);
    const ph = f / 48 * Math.PI * 2;
    // Bouncy "poyon!" sway of the red wool pom-pom!
    const sway = Math.sin(ph * 2) * 3.8;
    const bounce = Math.abs(Math.sin(ph * 2)) * 1.4;
    const hatShift = Math.round(sway * 0.22);

    // 1. Snug dark-forest ribbed wool headband beneath beret puff
    part(() => {
      for (let y = 44; y <= 54; y++) {
        const t = (y - 44) / 10;
        const hw = 19.0 + Math.sin(t * Math.PI) * 1.0 - t * 0.8;
        const curve = Math.pow(Math.max(0, 1 - t), 0.7) * 1.5;
        for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
          const u = (x - 34) / hw;
          const arch = Math.round((1 - u * u) * 2.5);
          // vertical knit rib ridges
          const rib = ((x - 34) & 1) === 0;
          let c = rib ? C.b2 : C.b1;
          if (u < -0.35 && rib) c = C.b3;
          if (u > 0.55 || y >= 53) c = C.b0;
          px(x, y + arch - Math.round(curve * 0.4), c);
        }
      }
      // Subtle tartan rim piping stitch above headband
      for (let x = 15; x <= 53; x++) {
        const u = (x - 34) / 19.0;
        px(x, 44 + Math.round((1 - u * u) * 2.5), (x % 3 === 0) ? C.r1 : C.b0);
      }
    });

    // 2. Plump rounded Scottish tam o' shanter tartan crown slightly tilted right!
    part(() => {
      const cx = 34 + hatShift * 0.5;
      const cy = 33.5;
      const rx = 25.5;
      const ry = 14.5;
      for (let y = 17; y <= 49; y++) {
        for (let x = 7; x <= 61; x++) {
          // Slight jaunty Scottish tilt angle
          const lx = (x - cx) * 0.99 + (y - cy) * 0.14;
          const ly = (y - cy) * 0.99 - (x - cx) * 0.14;
          // Soft puffy beret mushroom curve: flatter bottom tuck, plump rounded top
          const ryEff = ly > 0 ? ry * 0.88 : ry * 1.05;
          // Slight wool puff lobes along side silhouette
          const lobe = Math.cos(Math.atan2(ly, lx) * 6) * 0.035;
          const d2 = (lx / rx) * (lx / rx) + (ly / ryEff) * (ly / ryEff);
          if (d2 > 1 + lobe) continue;
          const z = Math.sqrt(Math.max(0, 1 - d2));
          // Directional top-left soft wool lighting
          const light = 0.25 + 0.72 * Math.max(0, -0.45 * (lx / rx) - 0.55 * (ly / ryEff) + 0.65 * z);
          // Spherical warp tartan coords so plaid wraps realistically around puffy hat!
          const u = Math.asin(Math.max(-1, Math.min(1, lx / (rx * 1.02)))) * 1.25 + 0.5;
          const v = Math.asin(Math.max(-1, Math.min(1, ly / (ryEff * 1.02)))) * 1.15 + 0.3;
          let tc = tartanColor(u, v, light, x, y);
          // Soft shadow tuck fold right above the headband
          if (ly > 9.5) tc = C.g0;
          px(x, y, tc);
        }
      }
      // Subtle wool fuzzy crease folds radiating gently downward
      px(21 + hatShift, 42, C.g0);
      px(45 + hatShift, 40, C.g0);
    });

    // 3. Cute fluffy springy red wool yarn pom-pom ("toorie") bouncing on top!
    const pxC = 34 + sway;
    const pyC = 17 - bounce;
    const sqX = 1 + Math.abs(Math.sin(ph * 2)) * 0.1;
    const sqY = 1 - Math.abs(Math.sin(ph * 2)) * 0.08;
    // Tiny woven red button stalk connecting pom-pom to crown center
    px(34 + Math.round(sway * 0.3), 21, C.r0);
    px(34 + Math.round(sway * 0.5), 20, C.r1);

    part(() => {
      const baseR = 5.6;
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const ang = Math.atan2(dy, dx);
          // Fluffy scalloped wool tufts!
          const tuft = Math.cos(ang * 7 + sway * 0.35) * 0.75 + Math.cos(ang * 13) * 0.3;
          const dist = Math.hypot(dx / sqX, dy / sqY);
          if (dist > baseR + tuft) continue;
          const l = 0.35 - 0.35 * (dx / baseR) - 0.48 * (dy / baseR) + (dist < 2 ? 0.35 : 0);
          let rc = C.r2;
          if (l > 0.85) rc = C.r4;
          else if (l > 0.6) rc = C.r3;
          else if (l < 0.25) rc = C.r0;
          else if (l < 0.42) rc = C.r1;
          px(pxC + dx, pyC + dy, rc);
        }
      }
      // Crisp bright highlight tuft dots
      px(pxC - 2, pyC - 2, C.r4);
      px(pxC - 1, pyC - 3, C.r4);
    });

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return scottish_tam_oshanter_16bit;
},
function(){
const soba_tea_buckwheat_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    k: col("#261b22"),
    // Rustic olive-ash ceramic glaze (haiyu)
    g0: col("#363d34"), g1: col("#555e50"), g2: col("#7a8770"),
    g3: col("#a4b094"), g4: col("#cbd4b8"), g5: col("#eef2e1"),
    // Warm unglazed stoneware clay base (kodai)
    cl0: col("#422b21"), cl1: col("#694635"), cl2: col("#946951"),
    // Golden translucent buckwheat soba tea
    t0: col("#784810"), t1: col("#a86d18"), t2: col("#d49926"),
    t3: col("#f0c248"), t4: col("#ffeb8f"), w: col("#fffdf0"),
    // Roasted buckwheat seeds settled inside
    sb0: col("#382112"), sb1: col("#5e381c"), sb2: col("#87542b"),
    // Steam wisps (solid crisp 16bit rim!)
    st: col("#f5f7ff"), str: col("#9992b3")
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

  function hash(x, y) {
    return ((x * 43 + y * 83) ^ (x * y * 11)) & 15;
  }

  function part(fn, edge = C.k) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    main.fill(0);
    const cx = 34;
    const ph = f / 48 * Math.PI * 2;

    // 1. Hand-thrown rustic ash-glazed yunomi stoneware teacup!
    part(() => {
      // Recessed unglazed clay foot ring (kodai)
      for (let y = 53; y <= 58; y++) {
        const hw = 10.5 - (y - 53) * 0.15;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          let cc = C.cl1;
          if (u < -0.35) cc = C.cl2;
          else if (u > 0.45 || y === 58) cc = C.cl0;
          if (hash(x, y) === 0) cc = C.cl0;
          px(x, y, cc);
        }
      }
      // Slightly tapered organic yunomi body with subtle throwing ribs
      for (let y = 26; y <= 54; y++) {
        const t = (y - 26) / 28; // 0 rim -> 1 base
        const rib = Math.sin(y * 0.95) * 0.45;
        const hw = 16.8 + Math.sin(t * Math.PI * 0.85) * 0.8 - Math.pow(t, 1.9) * 5.2 + rib;
        const arch = Math.round(Math.sin(t * 1.1) * 3.8);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          const n = hash(x, y);
          // Irregular dripping ash glaze line near bottom revealing raw clay
          const drip = 48 + Math.sin(x * 0.65) * 2.4 + (x % 5 === 0 ? 1.5 : 0);
          if (y > drip) {
            let cc = u < -0.3 ? C.cl2 : (u > 0.4 ? C.cl0 : C.cl1);
            if (n === 2) cc = C.cl0;
            px(x, y + arch * 0.5, cc);
            continue;
          }
          // Olive-ash ceramic glaze with specular soft highlight & mineral iron speckles
          let gc = C.g2;
          if (u < -0.58) gc = C.g4;
          else if (u < -0.25) gc = C.g3;
          else if (u > 0.58) gc = C.g0;
          else if (u > 0.2) gc = C.g1;
          if (u > -0.5 && u < -0.36 && y < 44 && (y % 4 !== 0)) gc = C.g5;
          // Ash drip streaks
          if (y > 32 && y < 46 && (x % 7 === 0) && u > -0.4 && u < 0.4) gc = C.g4;
          // Subtle iron speckles
          if (n === 0 || n === 9) gc = C.g0;
          // Gentle wheel-throw texture ridge (subtle single-step shading)
          if (y % 6 === 0 && gc === C.g2) gc = C.g1;
          else if (y % 6 === 3 && gc === C.g2) gc = C.g3;
          px(x, y + arch * 0.5, gc);
        }
      }
      // Slightly flared rounded ceramic lip rim ellipse (elevated 3/4 view)
      const rimY = 26, rx = 17.5, ry = 7.8;
      for (let dy = -ry - 1; dy <= ry + 1; dy++) {
        for (let dx = -rx - 1; dx <= rx + 1; dx++) {
          const d = (dx / rx) * (dx / rx) + (dy / ry) * (dy / ry);
          if (d <= 1.05 && d >= 0.72) {
            let rc = C.g3;
            if (dy < -2 && dx < 4) rc = C.g5;
            else if (dy > 3) rc = C.g4;
            else if (dx > 10) rc = C.g1;
            px(cx + dx, rimY + dy, rc);
          }
        }
      }
    });

    // 2. Luminous clear golden soba buckwheat tea surface + inner wall depth + sunken roasted grains!
    const rimY = 26.8;
    const rxT = 14.8, ryT = 6.2;
    for (let dy = -ryT; dy <= ryT; dy++) {
      for (let dx = -rxT; dx <= rxT; dx++) {
        const u = dx / rxT, v = dy / ryT;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        // Inner stoneware lip shadow peeking at the very back edge above meniscus
        if (v < -0.58) {
          px(cx + dx, rimY + dy, (u < -0.2 ? C.g3 : C.g1));
          continue;
        }
        // Rich glowing golden tea depth gradient
        let tc = C.t2;
        if (d2 < 0.28 && v > 0) tc = C.t1;
        else if (d2 > 0.65 && v < 0) tc = C.t0;
        else if (v > 0.45) tc = C.t3;
        else if (u < -0.35 && v < 0.1) tc = C.t3;
        // Subtle animated concentric shimmer ripple glints
        const dist = Math.hypot(dx * 0.7, dy * 1.4);
        const ripple = Math.sin(dist * 0.9 - ph * 2);
        if (ripple > 0.85 && d2 > 0.08 && d2 < 0.82 && Math.abs(dx) > 2) {
          tc = C.t4;
        }
        px(cx + dx, rimY + dy, tc);
      }
    }
    // Crisp curved meniscus highlight along left/front edge of golden tea
    for (let a = 1.65; a <= 3.1; a += 0.12) {
      px(cx + Math.cos(a) * 13.3, rimY + Math.sin(a) * 5.0, C.t4);
    }
    px(cx - 8, rimY - 1, C.w);
    px(cx - 7, rimY - 1, C.t4);

    // 3. Cute triangular/teardrop roasted soba buckwheat seeds sunk visibly near center-bottom!
    const grainBob = Math.round(Math.sin(ph) * 0.6);
    const grains = [
      [-4, 1 + grainBob], [1, 2], [5, 0 - grainBob], [-1, 3], [-6, 2], [3, 3], [0, 0]
    ];
    for (const [gx, gy] of grains) {
      const sx = cx + gx, sy = Math.round(rimY + gy);
      px(sx, sy, C.sb1);
      px(sx + 1, sy, C.sb0);
      px(sx, sy - 1, C.sb2);
    }

    // 4. Delicate curling white aromatic steam wisps rising above the teacup!
    const wisps = [
      { x: cx - 7, h: 15, seed: 0 },
      { x: cx, h: 18, seed: 2 },
      { x: cx + 7, h: 14, seed: 4 }
    ];
    const mist = [];
    for (const wp of wisps) {
      for (let k = 0; k < wp.h; k++) {
        if (((k - Math.floor(f / 2) + wp.seed * 3 + 48) % 12) >= 7) continue;
        const sx = Math.round(wp.x + Math.sin(k * 0.45 - ph * 2 + wp.seed) * 1.9);
        const sy = Math.round(23 - k);
        if (sy < 6) continue;
        mist.push([sx, sy]);
        if (k < wp.h - 4) mist.push([sx + 1, sy]);
      }
    }
    // Crisp solid soft-lavender outer rim around steam wisps (no alpha!)
    for (const [mx, my] of mist) {
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const tx = mx + ox, ty = my + oy;
        if (tx >= 3 && ty >= 3 && tx <= N - 4 && ty <= N - 4 && !main[ty * N + tx]) {
          main[ty * N + tx] = C.str;
        }
      }
    }
    for (const [mx, my] of mist) {
      if (mx >= 3 && my >= 3 && mx <= N - 4 && my <= N - 4) main[my * N + mx] = C.st;
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return soba_tea_buckwheat_16bit;
},
function(){
const porcelain_cat_figurine_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    k: col("#2c253b"),
    // Glossy white glazed porcelain ramp
    p0: col("#6c7a94"), p1: col("#94a3bd"), p2: col("#bdc9de"),
    p3: col("#dee6f2"), p4: col("#f5f8fc"), w: col("#ffffff"),
    ep: col("#e8cfd8"),
    // Crimson silk cord collar
    r0: col("#631220"), r1: col("#a31f30"), r2: col("#de3a45"), r3: col("#ff7e7a"),
    // Gleaming gold bell
    g0: col("#704408"), g1: col("#b88116"), g2: col("#edbf34"), g3: col("#fff39c"),
    eye: col("#282138"), ns: col("#cf8e9e")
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

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d2) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    const fn = typeof c === "function";
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, fn ? c(x, y) : c);
        }
      }
    }
  }

  function part(fn, edge = C.k) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function glazeShade(u, v, d2) {
    const z = Math.sqrt(Math.max(0, 1 - d2));
    const l = -0.45 * u - 0.5 * v + 0.72 * z;
    if (l > 0.78) return C.w;
    if (l > 0.45) return C.p4;
    if (l > 0.14) return C.p3;
    if (l > -0.15) return C.p2;
    if (l > -0.42) return C.p1;
    return C.p0;
  }

  function render(f) {
    main.fill(0);
    // Smooth traveling porcelain glossy sheen band sweeping down the cat!
    const sheenPos = (f / 48) * 90 - 14;

    function applySheen(x, y, base) {
      if (base === C.r0 || base === C.r1 || base === C.g0 || base === C.eye || base === C.ns) return base;
      const d = Math.abs((x * 0.6 + y * 0.9) - sheenPos);
      if (d < 2.2) return C.w;
      if (d < 3.6 && base !== C.p0) return C.p4;
      return base;
    }

    // 1. Sleek oval glazed porcelain plinth pedestal base
    part(() => {
      ell(34, 57, 17, 4.5, (x, y, u, v, d2) => {
        if (v > 0.35) return C.p1;
        return applySheen(x, y, glazeShade(u, v, d2));
      });
      ell(34, 55, 16, 3.6, (x, y, u, v, d2) => applySheen(x, y, glazeShade(u, v, d2)));
    });

    // 2. Graceful curled porcelain tail wrapping neatly behind & around the right hip!
    part(() => {
      for (let i = 0; i <= 32; i++) {
        const t = i / 32;
        const a = Math.PI * 0.1 + t * Math.PI * 0.92;
        const tx = 36 + Math.cos(a) * 14 * (1 - t * 0.25);
        const ty = 48 - Math.sin(a) * 11.5;
        const r = 3.1 - t * 1.1;
        ell(tx, ty, r, r, (x, y, u, v, d2) => applySheen(x, y, glazeShade(u, v, d2)));
      }
      // delicate raised tip curl
      ell(47, 36, 2.2, 2.8, (x, y, u, v, d2) => applySheen(x, y, glazeShade(u, v, d2)));
    });

    // 3. Poised regal upright body, rounded haunches, arched chest & slender front legs
    part(() => {
      // Rounded lower sitting haunch
      ell(36, 46, 10.5, 9.5, (x, y, u, v, d2) => applySheen(x, y, glazeShade(u, v, d2)));
      // Upright graceful slender torso & poised back curve
      poly([[27, 26], [39, 25], [43, 40], [42, 54], [25, 54], [26, 39]], (x, y) => {
        const u = (x - 34) / 9;
        const c = u < -0.45 ? C.p4 : (u < 0.05 ? C.p3 : (u < 0.45 ? C.p2 : (u < 0.78 ? C.p1 : C.p0)));
        return applySheen(x, y, c);
      });
      // Slender front leg pair touching neatly at center
      ell(29.5, 53, 3.3, 2.2, (x, y, u, v, d2) => applySheen(x, y, glazeShade(u, v, d2)));
      ell(35.5, 53, 3.3, 2.2, (x, y, u, v, d2) => applySheen(x, y, glazeShade(u, v, d2)));
      for (let y = 34; y <= 53; y++) {
        px(32.5, y, y > 48 ? C.p0 : C.p2);
        px(27.5, y, C.w);
      }
      // Graceful curved porcelain chest puff
      ell(30.5, 34, 5.2, 7.2, (x, y, u, v, d2) => applySheen(x, y, glazeShade(u, v, d2)));
    });

    // 4. Sculpted poised cat head & pointed delicate ears!
    part(() => {
      // Pointed left & right ears
      poly([[25, 19], [24, 9], [31, 14]], (x, y) => (x > 26 && y > 12 ? C.ep : applySheen(x, y, C.p4)));
      poly([[34, 14], [41, 9], [40, 19]], (x, y) => (x < 39 && y > 12 ? C.ep : applySheen(x, y, C.p3)));
      // Smooth oval porcelain head slightly raised in regal poise
      ell(32.5, 20.5, 8.2, 7.2, (x, y, u, v, d2) => applySheen(x, y, glazeShade(u, v, d2)));
      // Subtle sculpted muzzle cheek puffs
      ell(30, 23, 3.2, 2.1, C.w);
      ell(34, 23, 3.2, 2.1, C.p4);
      // Serene painted eyes, tiny blush nose & dainty curved mouth
      px(28, 20, C.eye); px(29, 20, C.eye);
      px(35, 20, C.eye); px(36, 20, C.eye);
      px(32, 22, C.ns);
      px(31, 24, C.p1); px(32, 23, C.p1); px(33, 24, C.p1);
      // Cute specular porcelain catchlight on forehead
      px(28, 16, C.w); px(29, 16, C.w);
    });

    // 5. Vivid crimson braided silk collar cord & shiny golden bell!
    part(() => {
      for (let dx = -7; dx <= 7; dx++) {
        const cy = 27.5 + (1 - (dx / 7) * (dx / 7)) * 2.2;
        const cTop = (dx < 0) ? C.r3 : C.r2;
        const cBot = (dx > 2) ? C.r0 : C.r1;
        px(32.5 + dx, cy - 1, (dx & 1) ? cTop : C.r2);
        px(32.5 + dx, cy, cBot);
      }
      // Small glossy golden round bell suspended at chest center
      ell(32, 32, 3.0, 3.0, (x, y, u, v) => {
        if (u < -0.25 && v < -0.25) return C.g3;
        if (u > 0.35 || v > 0.45) return C.g0;
        return (u < 0.1 && v < 0.1) ? C.g2 : C.g1;
      });
      // Bell acoustic slit line
      px(31, 33, C.g0); px(32, 33, C.k); px(33, 33, C.g0);
    });

    // 6. Crisp glint twinkles hopping from ear edge to gold bell!
    if (f >= 14 && f <= 21) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][f - 14];
      if (r > 0) {
        const sx = 24, sy = 15;
        px(sx, sy, C.w);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? C.p3 : C.w;
          px(sx - k, sy, c); px(sx + k, sy, c);
          px(sx, sy - k, c); px(sx, sy + k, c);
        }
      }
    }
    if (f >= 30 && f <= 37) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][f - 30];
      if (r > 0) {
        const sx = 32, sy = 31;
        px(sx, sy, C.w);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? C.g3 : C.w;
          px(sx - k, sy, c); px(sx + k, sy, c);
          px(sx, sy - k, c); px(sx, sy + k, c);
        }
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return porcelain_cat_figurine_16bit;
},
function(){
const rhodonite_pink_slab_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    k: col("#21141e"),
    // Rose-pink rhodonite stone palette
    p0: col("#78243e"), p1: col("#a63656"), p2: col("#cf5375"),
    p3: col("#eb7d9a"), p4: col("#f7abbe"), p5: col("#ffd4de"),
    // Subtle peach-cream quartz inclusion patch
    q0: col("#e3b6b3"), q1: col("#f5d7d3"),
    // Artistic ink-black manganese oxide dendritic veins
    m0: col("#15101a"), m1: col("#2a2033"), m2: col("#46354d"),
    // Rough chiseled natural stone outer crust
    c0: col("#2c1e28"), c1: col("#45313c"), c2: col("#634954"), c3: col("#826670"),
    w: col("#ffffff"), ws: col("#ffeef3")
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

  function hash(x, y) {
    return ((x * 53 + y * 97) ^ (x * y * 17)) & 15;
  }

  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    const fn = typeof c === "function";
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, fn ? c(x, y) : c);
        }
      }
    }
  }

  function part(fn, edge = C.k) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function distSeg(px0, py0, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((px0 - x0) * dx + (py0 - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(px0 - (x0 + t * dx), py0 - (y0 + t * dy));
  }

  // Artistic branching ink-black manganese vein network!
  const veins = [
    [13, 31, 25, 27, 1.55], [25, 27, 36, 33, 1.35], [36, 33, 47, 25, 1.15],
    [47, 25, 57, 22, 0.95], [25, 27, 29, 16, 1.0], [36, 33, 32, 46, 1.25],
    [32, 46, 22, 51, 0.95], [36, 33, 49, 43, 1.1], [49, 43, 56, 38, 0.75],
    [19, 39, 28, 36, 0.7], [41, 20, 47, 25, 0.8], [31, 41, 40, 47, 0.75]
  ];

  // Precompute polished face shading map once for ultra-fast smooth animation!
  const facePoly = [
    [18, 13], [36, 11], [54, 17], [58, 31],
    [53, 46], [37, 52], [17, 49], [9, 36], [11, 21]
  ];
  const baseFace = new Uint32Array(N * N);
  {
    let lo = 999, hi = -999;
    for (const q of facePoly) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = lo; y <= hi; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < facePoly.length; i++) {
        const a = facePoly[i], b = facePoly[(i + 1) % facePoly.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const warp = Math.sin(x * 0.14 + y * 0.1) * 1.4 + Math.cos(y * 0.22 - x * 0.08) * 1.2;
          const n = hash(x, y);
          // Warm rose-pink mottled mineral color
          const band = (y - 12) * 0.06 + (x - 12) * 0.03 + warp * 0.25;
          let colP = C.p3;
          if (band < 1.1) colP = n < 4 ? C.p5 : C.p4;
          else if (band < 2.1) colP = n < 3 ? C.p4 : C.p3;
          else if (band < 3.0) colP = n < 3 ? C.p1 : C.p2;
          else colP = n < 4 ? C.p0 : C.p1;
          // Creamy-peach subtle quartz inclusion pocket
          const qd = Math.hypot((x - 42) * 0.9, (y - 24) * 1.3);
          if (qd < 5.5 + Math.sin(x) * 1.1) colP = qd < 3.2 ? C.q1 : C.q0;
          const qd2 = Math.hypot((x - 20) * 1.0, (y - 41) * 1.2);
          if (qd2 < 4.2 + Math.cos(y) * 0.8) colP = qd2 < 2.2 ? C.q1 : C.q0;
          // Check branching black manganese veins!
          let minD = 99;
          for (const [x0, y0, x1, y1, w] of veins) {
            const d = distSeg(x + Math.sin(y * 0.5) * 0.6, y + Math.cos(x * 0.5) * 0.6, x0, y0, x1, y1) / w;
            if (d < minD) minD = d;
          }
          if (minD < 0.52) colP = C.m0;
          else if (minD < 0.85) colP = C.m1;
          else if (minD < 1.15) colP = C.m2;
          baseFace[y * N + x] = colP;
        }
      }
    }
  }

  function render(f) {
    main.fill(0);
    // Diagonal smooth glossy white light ribbon gliding cleanly across the polished face!
    const sweep = (f / 48) * 116 - 24;

    // 1. Thick rough chiseled dark mineral crust slab backing (3/4 thickness)
    part(() => {
      const crustPoly = [
        [18, 13], [36, 11], [54, 17], [60, 29], [60, 39],
        [54, 52], [38, 58], [18, 56], [9, 44], [9, 36], [11, 21]
      ];
      poly(crustPoly, (x, y) => {
        const n = hash(x, y);
        if (y > 53) return n < 5 ? C.c0 : C.c1;
        if (x > 54) return n < 6 ? C.c1 : C.c2;
        return n < 5 ? C.c2 : (n > 12 ? C.c3 : C.c1);
      });
    });

    // 2. Mirror-polished rose-pink rhodonite front face with sliding white sheen!
    part(() => {
      for (let i = 0; i < N * N; i++) {
        const base = baseFace[i];
        if (!base) continue;
        const x = i % N, y = (i / N) | 0;
        const diag = x * 0.85 + y * 0.55;
        const d = Math.abs(diag - sweep);
        let c = base;
        if (d < 2.2) c = C.w;
        else if (d < 4.5 && base !== C.m0) c = C.ws;
        main[i] = c;
      }
    }, C.k);

    // 3. Crisp beveled stone edge glint rim around upper-left polished face
    for (let i = 0; i < facePoly.length; i++) {
      if (i >= 3 && i <= 5) continue;
      const a = facePoly[i], b = facePoly[(i + 1) % facePoly.length];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let s = 0; s <= n; s++) {
        const rx = a[0] + (b[0] - a[0]) * s / n;
        const ry = a[1] + (b[1] - a[1]) * s / n;
        if (Math.abs(rx * 0.85 + ry * 0.55 - sweep) < 12) px(rx, ry, C.w);
        else px(rx, ry, C.p5);
      }
    }

    // 4. Delicate crystal sparkle twinkles on polished corners
    if (f >= 12 && f <= 19) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][f - 12];
      if (r > 0) {
        const sx = 21, sy = 19;
        px(sx, sy, C.w);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? C.p5 : C.w;
          px(sx - k, sy, c); px(sx + k, sy, c);
          px(sx, sy - k, c); px(sx, sy + k, c);
        }
      }
    }
    if (f >= 32 && f <= 39) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][f - 32];
      if (r > 0) {
        const sx = 45, sy = 25;
        px(sx, sy, C.w);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? C.q1 : C.w;
          px(sx - k, sy, c); px(sx + k, sy, c);
          px(sx, sy - k, c); px(sx, sy + k, c);
        }
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return rhodonite_pink_slab_16bit;
},
function(){
const viola_da_gamba_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    k: col("#26161c"),
    // Honey-amber varnished spruce & maple wood
    w0: col("#472210"), w1: col("#733b18"), w2: col("#a35924"),
    w3: col("#cf7f34"), w4: col("#ebab52"), w5: col("#ffda8a"),
    // Ebony fingerboard & tailpiece
    e0: col("#17131c"), e1: col("#2c2536"), e2: col("#463c54"),
    // Gut frets & taut strings
    ft: col("#d9be8e"),
    st0: col("#e3d8be"), st1: col("#fffaf0"), vib: col("#fff3b0"),
    // Baroque bow wood & horsehair
    b0: col("#4f2512"), b1: col("#8a4720"), b2: col("#c47539"), hr: col("#f2ebd9"),
    nt: col("#ffe47a")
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

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function part(fn, edge = C.k) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Authentic viola da gamba sloping-shoulder silhouette half-width profile (y=26..61)
  function gambaHalf(y) {
    if (y < 26 || y > 61) return 0;
    const t = (y - 26) / 35; // 0 sloping neck join -> 1 bottom edge
    if (t < 0.16) return 3.2 + (t / 0.16) * 6.8; // distinctive sloping shoulders!
    if (t < 0.36) return 10.0 + Math.sin((t - 0.16) / 0.2 * Math.PI) * 1.4; // upper bout
    if (t < 0.56) return 10.0 - Math.sin((t - 0.36) / 0.2 * Math.PI) * 2.8; // pinched C-bouts
    if (t < 0.85) return 10.0 + Math.sin((t - 0.56) / 0.29 * Math.PI) * 4.4; // broad lower bout
    return Math.max(0, 10.0 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.85) / 0.15, 2))));
  }

  function render(f) {
    main.fill(0);
    const cx = 35;
    const ph = f / 48 * Math.PI * 2;
    // Expressive smooth low bowing stroke across the lower strings!
    const bowShift = Math.sin(ph) * 6.5;
    const vib = Math.round(Math.sin(f * 2.3));

    // 1. Ornate curved pegbox, carved scroll finial & 6 lateral pegs (3 left, 3 right!)
    part(() => {
      // Pegbox body
      rect(cx - 3, 10, 6, 10, (x) => (x < cx ? C.w3 : C.w1));
      rect(cx - 2, 11, 4, 8, C.w0);
      // Carved ornate scroll crown finial
      rect(cx - 4, 7, 8, 4, C.w3);
      px(cx - 3, 6, C.w4); px(cx - 2, 6, C.w5); px(cx - 1, 6, C.w4);
      px(cx + 1, 6, C.w2); px(cx + 2, 6, C.w1);
      px(cx - 2, 8, C.w5); px(cx, 8, C.w0);
      // 6 tuning pegs (3 on each side!)
      for (const py of [12, 15, 18]) {
        line(cx - 7, py, cx - 3, py, C.e1);
        px(cx - 7, py - 1, C.e2); px(cx - 7, py + 1, C.e0);
        line(cx + 3, py, cx + 7, py, C.e1);
        px(cx + 7, py - 1, C.e2); px(cx + 7, py + 1, C.e0);
      }
      // Neck wood beneath fingerboard
      rect(cx - 3, 19, 6, 9, (x) => (x < cx ? C.w3 : C.w1));
    });

    // 2. Elegant honey-amber varnished viola da gamba wooden body with C-shaped soundholes!
    part(() => {
      for (let y = 26; y <= 61; y++) {
        const hw = gambaHalf(y);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / Math.max(1, hw);
          const distEdge = hw - Math.abs(x - cx);
          // Wood grain streaks running vertically down spruce top
          const gr = ((x * 2 + Math.floor(y / 6)) & 7) === 0;
          let wc = C.w3;
          if (u < -0.5) wc = C.w4;
          else if (u > 0.55) wc = C.w1;
          else if (u > 0.15) wc = C.w2;
          if (distEdge < 1.8) wc = u < 0 ? C.w2 : C.w0;
          // Purfling decorative double border line inside rim
          if (distEdge >= 1.8 && distEdge < 2.6 && y > 29 && y < 58) wc = C.w1;
          // Warm gloss highlight curved along left upper bout & lower bout
          if (u < -0.35 && u > -0.68 && ((y > 32 && y < 38) || (y > 46 && y < 54))) wc = C.w5;
          else if (gr && wc !== C.w5) wc = C.w2;
          px(x, y, wc);
        }
      }

      // Authentic mirror-facing C-shaped soundholes flanking the bridge!
      for (const side of [-1, 1]) {
        for (let s = -4; s <= 4; s++) {
          const cy = 47 + s;
          const curve = Math.abs(s) >= 3 ? -1.4 : (Math.abs(s) >= 1 ? 0.6 : 1.2);
          const sx = Math.round(cx + side * (7.2 + curve));
          px(sx, cy, C.w0);
          px(sx + side, cy, C.k);
        }
        // upper & lower circular C-hole endpoints
        px(cx + side * 6, 43, C.k);
        px(cx + side * 6, 51, C.k);
      }

      // Carved ornate wooden bridge & dark ebony tailpiece
      rect(cx - 4, 46, 8, 2, C.w4);
      line(cx - 4, 48, cx + 4, 48, C.w0);
      // Tapered ebony tailpiece anchored at bottom
      for (let y = 52; y <= 60; y++) {
        const tw = 3.2 - (y - 52) * 0.2;
        for (let x = Math.round(cx - tw); x <= Math.round(cx + tw); x++) {
          px(x, y, x < cx ? C.e2 : (x === cx ? C.e1 : C.e0));
        }
      }
      px(cx, 61, C.w1); // endpin button
    });

    // 3. Ebony fingerboard & 7 tied pale gut fret bands!
    part(() => {
      for (let y = 19; y <= 39; y++) {
        const t = (y - 19) / 20;
        const hw = 2.6 + t * 1.4;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          px(x, y, x < cx - 1 ? C.e2 : (x > cx + 1 ? C.e0 : C.e1));
        }
        // 7 authentic tied gut frets along the fingerboard
        if (y === 21 || y === 23 || y === 25 || y === 28 || y === 31 || y === 34 || y === 37) {
          for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
            px(x, y, C.ft);
          }
        }
      }
    });

    // 4. Six crisp taut strings spanning from tailpiece over bridge to pegbox!
    const stringXs = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5];
    for (let i = 0; i < 6; i++) {
      const topX = cx + stringXs[i] * 0.78;
      const botX = cx + stringXs[i] * 1.2;
      for (let y = 16; y <= 53; y++) {
        const u = (y - 16) / 37;
        let sx = topX + (botX - topX) * u;
        let sc = (i % 2 === 0) ? C.st1 : C.st0;
        // Soft shimmering string vibration between bridge & fingerboard!
        if (y > 39 && y < 46) {
          if (i === 1 || i === 3 || i === 4) {
            sx += ((y % 2 === 0) ? vib * 0.35 : -vib * 0.25);
            sc = C.vib;
          }
        }
        px(sx, y, sc);
      }
    }

    // 5. Classic curved Baroque stick bow gliding smoothly back & forth low near bridge!
    const bx = cx + bowShift;
    const by = 43.5;
    part(() => {
      // Horsehair ribbon crossing cleanly over lower strings
      line(bx - 16, by + 1.5, bx + 16, by - 0.5, C.hr);
      // Graceful curved dark-wood Baroque bow stick above hair
      for (let i = -16; i <= 16; i++) {
        const u = i / 16;
        const stickY = by - 2.2 - (1 - u * u) * 1.1 + (-u * 0.5);
        px(bx + i, stickY, u < 0 ? C.b2 : C.b1);
        px(bx + i, stickY + 1, C.b0);
      }
      // Frog handle end & tapered tip
      rect(bx - 18, by - 2, 3, 4, C.e1);
      px(bx + 16, by - 2, C.b2);
      px(bx + 17, by - 1, C.hr);
    });

    // 6. Delicate floating golden note/sparkle motes drifting up from the C-holes!
    for (const [ox, ph0] of [[-12, 0], [12, 24]]) {
      const mt = ((f + ph0) % 48) / 48;
      if (mt < 0.7) {
        const mx = Math.round(cx + ox + Math.sin(mt * Math.PI * 3) * 2.5);
        const my = Math.round(44 - mt * 22);
        px(mx, my, C.nt);
        if (mt < 0.4) { px(mx + 1, my - 1, C.nt); px(mx + 1, my - 2, C.st1); }
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return viola_da_gamba_16bit;
},
function(){
const cherry_pitter_press_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    k: col("#261522"),
    // Bright crimson-red enamel pitter handles
    r0: col("#59101e"), r1: col("#8f1c2b"), r2: col("#cc2d39"),
    r3: col("#f05754"), r4: col("#ff9f8c"),
    // Stainless steel plunger rod & pivot pin
    s0: col("#3d4759"), s1: col("#718099"), s2: col("#adc0d9"),
    s3: col("#e3ecf5"), w: col("#ffffff"),
    // Plump glossy fresh cherry
    ch0: col("#4a0814"), ch1: col("#8c1125"), ch2: col("#cc1d34"), ch3: col("#f54e5d"),
    g0: col("#235428"), g1: col("#4f9940"), g2: col("#8fd164"),
    // Popping cherry pit
    p0: col("#6e492d"), p1: col("#a6764c"), p2: col("#dbb282"), p3: col("#f7e3be")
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

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d2) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    const fn = typeof c === "function";
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, fn ? c(x, y) : c);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function part(fn, edge = C.k) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }

  function ease(t) {
    return t * t * (3 - 2 * t);
  }

  function render(f) {
    main.fill(0);
    // Timeline:
    // 0..10 open handle poised with plump glossy cherry
    // 10..20 squeeze closed! steel plunger rod pushes straight into cherry
    // 20..36 cherry pit pops cleanly out the bottom hole ("pon!") and drops!
    // 36..48 spring opens back ready for next cherry
    let close = 0;
    if (f >= 8 && f < 19) close = ease((f - 8) / 11);
    else if (f >= 19 && f < 28) close = 1;
    else if (f >= 28 && f < 42) close = 1 - ease((f - 28) / 14);

    // Pivot hinge joint on right-center (realistic compact lever arc!)
    const pivX = 50, pivY = 34;
    const armAng = (1 - close) * 0.24; // 0=closed flat, +0.24 rad slightly open upward!

    // 1. Lower fixed red enamel arm & cupped cherry cradle with bottom pit exit hole!
    part(() => {
      // Long lower curved grip handle extending right to x=60
      poly([[22, 37], [51, 35], [59, 44], [55, 48], [48, 41], [23, 42]], (x, y) => {
        if (y <= 37 || (x > 50 && y < 44)) return C.r3;
        if (y >= 42 && x < 50) return C.r0;
        return C.r2;
      });
      line(24, 38, 49, 36, C.r4);
      // Rounded ergonomic red cradle cup holding the cherry at x=21, y=35
      ell(21, 38, 9.5, 5.2, (x, y, u, v) => {
        if (v < -0.2) return C.r3;
        if (v > 0.45) return C.r0;
        return C.r2;
      });
      // Bottom spout ring where cherry pit pops out!
      poly([[18, 42], [24, 42], [23, 46], [19, 46]], (x) => (x < 21 ? C.r2 : C.r0));
      // Small bright silver spring coil between handles near pivot
      for (let sy = 31; sy <= 35; sy += 2) {
        line(42, sy, 45, sy, C.s2);
      }
      // Dark interior cup hole recess
      ell(21, 35.5, 6.2, 2.2, C.r0);
    });

    // 2. Plump glossy ruby-red cherry nested snugly in the cradle cup!
    const squish = close > 0.65 ? Math.round((close - 0.65) * 3) : 0;
    part(() => {
      // Dainty curved green cherry stem & little leaf
      line(17, 27 + squish, 11, 20 + squish, C.g1);
      line(11, 20 + squish, 8, 22 + squish, C.g0);
      ell(13.5, 22 + squish, 3.2, 1.5, (x, y, u, v) => (v < 0 ? C.g2 : C.g1));
      // Glossy ruby cherry sphere
      ell(21, 32 + squish, 6.2 + squish * 0.4, 5.6 - squish * 0.4, (x, y, u, v, d2) => {
        const l = -0.5 * u - 0.55 * v + 0.65 * Math.sqrt(Math.max(0, 1 - d2));
        if (l > 0.85) return C.ch3;
        if (l > 0.4) return C.ch2;
        if (l > 0.05) return C.ch1;
        return C.ch0;
      });
      // Bright glossy cherry specular dot
      px(18, 29 + squish, C.w);
      px(19, 29 + squish, C.ch3);
      px(18, 30 + squish, C.ch3);
    });

    // 3. Slender stainless-steel coring plunger rod bolted directly to upper arm collar!
    const capPos = rot(21, 22, pivX, pivY, armAng);
    const tipX = 21;
    const tipY = 26 + close * 12;
    part(() => {
      poly([
        [capPos[0] - 1.5, capPos[1] + 1],
        [capPos[0] + 1.5, capPos[1] + 1],
        [tipX + 1.5, tipY],
        [tipX - 1.5, tipY]
      ], (x) => (x < (capPos[0] + tipX) * 0.5 ? C.s3 : C.s1));
      // Small cross plunger punch tip
      px(tipX - 1, tipY, C.w);
      px(tipX, tipY + 1, C.s2);
      px(tipX + 1, tipY, C.s0);
    });

    // 4. Upper hinged bright-red lever handle squeezing smoothly downward!
    part(() => {
      const rp = (x, y) => rot(x, y, pivX, pivY, armAng);
      poly([
        rp(15, 23), rp(51, 29), rp(59, 22), rp(55, 18), rp(48, 25), rp(16, 18)
      ], (x, y) => {
        const ref = rp(34, 22);
        if (y < ref[1]) return C.r4;
        if (y > ref[1] + 6) return C.r1;
        return C.r2;
      });
      // Top glossy rim highlight along curved arm
      const h0 = rp(18, 19), h1 = rp(47, 25);
      line(h0[0], h0[1], h1[0], h1[1], C.r4);
      // Rounded collar cap where plunger rod bolts cleanly in!
      ell(capPos[0], capPos[1], 3.8, 2.8, (x, y, u, v) => (v < 0 ? C.r3 : C.r1));
      // Sturdy stainless steel pivot hinge pin joining both arms!
      ell(pivX, pivY, 3.3, 3.3, (x, y, u, v) => (u + v < 0 ? C.s3 : (u + v > 0.6 ? C.s0 : C.s1)));
      px(pivX - 1, pivY - 1, C.w);
    });

    // 5. Little tan cherry pit popping cheerfully out the bottom hole ("pon!")!
    if (f >= 18 && f <= 35) {
      const u = (f - 18) / 17;
      const py = Math.round(46 + u * 13);
      const pxP = Math.round(21 + Math.sin(u * Math.PI) * 2.5);
      if (py <= 60) {
        part(() => {
          ell(pxP, py, 2.8, 3.2, (x, y, uu, vv) => {
            if (uu < -0.25 && vv < -0.2) return C.p3;
            if (uu > 0.3 || vv > 0.35) return C.p0;
            return C.p1;
          });
          px(pxP - 1, py - 1, C.p3);
        });
      }
      // Crisp celebratory little "pop!" juice & shine droplets right at exit!
      if (f >= 18 && f <= 23) {
        const sp = f - 18;
        px(16 - sp, 48 + sp * 0.5, C.ch3);
        px(26 + sp, 47 + sp * 0.5, C.ch3);
        px(21, 51 + sp, C.w);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return cherry_pitter_press_16bit;
}
]);
