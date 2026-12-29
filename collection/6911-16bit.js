window.pixelBatch("6911-16bit",[
function(){
const duffle_coat_toggle_16bit = (() => {
  // 木製トグル留めの紺ダッフルコート 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const N0 = rgb("#121730");
  const N1 = rgb("#1f2b52");
  const N2 = rgb("#2f4278");
  const N3 = rgb("#4862a3");
  const N4 = rgb("#6f8ac9");
  const T0 = rgb("#422312");
  const T1 = rgb("#754221");
  const T2 = rgb("#ab6935");
  const T3 = rgb("#db9c5c");
  const T4 = rgb("#f7cb88");
  const RP0 = rgb("#7d6242");
  const RP1 = rgb("#bda074");
  const RP2 = rgb("#ebdbb2");
  const PL0 = rgb("#731f2b");
  const PL1 = rgb("#b83944");
  const PL2 = rgb("#e6c98a");
  const PL3 = rgb("#f5ecd5");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry + 0.5); y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.01) continue;
      const sx = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx - 0.5); x <= Math.floor(cx + sx + 0.5); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(2, Math.floor(lo)); hi = Math.min(N - 3, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(2, Math.round(xs[i])), x1 = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = x0; x <= x1; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.45, w * 0.45, c);
    }
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function wool(x, y, baseShift) {
    // Rich heavy brushed navy wool stipple
    const tex = ((x * 7 + y * 13) % 11 === 0) ? 1 : 0;
    const u = (x - 34) / 22 + baseShift;
    if (u < -0.5) return tex ? N3 : N4;
    if (u < -0.1) return tex ? N2 : N3;
    if (u < 0.3) return tex ? N1 : N2;
    if (u < 0.72) return tex ? N0 : N1;
    return N0;
  }

  function draw(f) {
    const a = f / 48 * Math.PI * 2;
    const wind = Math.sin(a);
    const hemDx = Math.round(wind * 2.2);
    const sleeveDx = Math.round(Math.sin(a - 0.5) * 1.8);
    const hoodDx = Math.round(Math.sin(a + 0.6) * 1.1);

    // Back cozy oversized hood with plaid tartan lining peeking out!
    part(() => {
      poly([
        [21 + hoodDx, 11], [27 + hoodDx, 7], [41 + hoodDx, 7], [47 + hoodDx, 11],
        [45, 22], [23, 22]
      ], (x, y) => {
        const dx = (x - (34 + hoodDx)) / 9.2, dy = (y - 12.2) / 3.8;
        if (dx * dx + dy * dy < 1.0) {
          const gx = (x % 4 === 0), gy = (y % 4 === 0);
          if (gx && gy) return PL3;
          if (gx || gy) return PL2;
          return ((x + y) % 3 === 0) ? PL1 : PL0;
        }
        return wool(x, y, 0.1);
      });
      line(24 + hoodDx, 11, 34 + hoodDx, 8, N4, 1);
    }, K);

    // Left & right wide wool sleeves billowing subtly in winter breeze!
    part(() => {
      // Left sleeve
      poly([
        [22, 18], [13, 22], [9 + sleeveDx, 41], [10 + sleeveDx, 49],
        [18 + sleeveDx, 50], [21, 33]
      ], (x, y) => {
        if (y > 44) return N0;
        return wool(x, y, -0.2);
      });
      // Left cuff tab strap
      line(10 + sleeveDx, 45, 17 + sleeveDx, 46, N3, 2);
      px(12 + sleeveDx, 45, T2);
      // Right sleeve
      poly([
        [46, 18], [55, 22], [58 + sleeveDx, 41], [58 + sleeveDx, 49],
        [50 + sleeveDx, 50], [47, 33]
      ], (x, y) => {
        if (y > 44) return N0;
        return wool(x, y, 0.25);
      });
      // Right cuff tab strap
      line(51 + sleeveDx, 46, 58 + sleeveDx, 45, N2, 2);
      px(55 + sleeveDx, 45, T2);
    }, K);

    // Main thick A-line wool duffle coat body with storm shoulder yoke & pockets
    part(() => {
      poly([
        [22, 17], [46, 17], [48, 36], [51 + hemDx, 58],
        [34 + hemDx, 60], [17 + hemDx, 58], [20, 36]
      ], (x, y) => {
        const dy = y > 54 ? 0.35 : 0;
        // Center overlap placket shadow crease
        if (x === 35 + Math.round((y - 17) / 43 * hemDx)) return N0;
        // Subtle fold shadow vertically
        if (Math.abs(x - 25 - (y - 35) * 0.08 * hemDx) < 1 && y > 38) return N1;
        if (Math.abs(x - 43 - (y - 35) * 0.08 * hemDx) < 1 && y > 38) return N0;
        return wool(x, y, dy - 0.1);
      });

      // Sculpted warm front storm shoulder yoke flap
      poly([[21, 18], [47, 18], [46, 26], [34, 28], [22, 26]], (x, y) => {
        if (y === 26 || y === 27) return N0;
        return wool(x, y, -0.35);
      });
      line(22, 19, 32, 19, N4, 1);

      // Stand-up neck collar tab closure
      poly([[24, 15], [44, 15], [43, 21], [25, 21]], (x, y) => (y < 18 ? N3 : N2));
      line(26, 18, 32, 18, RP1, 2);

      // Deep cozy lower front patch pockets with top flaps
      for (const side of [-1, 1]) {
        const px0 = 34 + side * 9 + Math.round(hemDx * 0.6);
        poly([
          [px0 - 5, 42], [px0 + 5, 42], [px0 + 5, 53], [px0 - 5, 53]
        ], (x, y) => (y === 42 || y === 43 ? (side < 0 ? N3 : N2) : side < 0 ? N2 : N1));
        line(px0 - 5, 45, px0 + 5, 45, N0, 1);
        line(px0 - 5, 41, px0 + 5, 41, N4, 1);
        // Bottom hem edge double-stitch shadow
      }
      line(18 + hemDx, 57, 34 + hemDx, 59, N3, 1);
      line(34 + hemDx, 59, 50 + hemDx, 57, N2, 1);

      // Three signature honey-brown carved wooden toggle buttons + twisted hemp rope loops!
      const toggles = [27, 35, 43];
      for (let i = 0; i < toggles.length; i++) {
        const ty = toggles[i];
        const txOff = Math.round(((ty - 17) / 43) * hemDx);
        const cx = 34 + txOff;
        const cordSway = Math.round(wind * 0.8);

        // Leather mounting patches flanking center placket
        oval(cx - 7, ty, 2.2, 2.4, T0);
        oval(cx + 7, ty, 2.2, 2.4, T0);
        px(cx - 7, ty - 1, T2); px(cx + 7, ty - 1, T2);

        // Twisted beige hemp rope loop draping across to the toggle!
        line(cx - 6, ty - 1, cx + cordSway, ty, RP2, 2);
        line(cx - 6, ty + 1, cx + cordSway, ty, RP0, 1);
        line(cx + 1, ty, cx + 6, ty, RP1, 1);

        // Carved conical glossy honey-brown wooden toggle button!
        oval(cx + 2 + cordSway, ty, 4.2, 1.9, (x, y) => {
          if (y < ty) return x < cx + 2 + cordSway ? T4 : T3;
          return x > cx + 3 + cordSway ? T0 : T1;
        });
        px(cx + 1 + cordSway, ty - 1, T4);
      }
    }, K);

    // Subtle crisp tiny wintry snow-frost sparkle drifting slowly past right shoulder!
    const st = (f + 12) % 48;
    if (st < 28) {
      const sx = 54 + Math.round(Math.sin(st * 0.35) * 3.5);
      const sy = 10 + Math.round(st * 0.9);
      px(sx, sy, W);
      if (st > 6 && st < 20) {
        px(sx - 1, sy, N4); px(sx + 1, sy, N4);
        px(sx, sy - 1, N4); px(sx, sy + 1, N4);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    draw(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return duffle_coat_toggle_16bit;
},
function(){
const coral_trident_dagger_16bit = (() => {
  // 三又の枝を持つ珊瑚の短剣 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const S0 = rgb("#283654");
  const S1 = rgb("#4c648f");
  const S2 = rgb("#7e9cc4");
  const S3 = rgb("#b8d2ed");
  const S4 = rgb("#e8f4ff");
  const C0 = rgb("#691222");
  const C1 = rgb("#a32030");
  const C2 = rgb("#db3d42");
  const C3 = rgb("#f76c5c");
  const C4 = rgb("#ffab8f");
  const P0 = rgb("#75688a");
  const P1 = rgb("#b5abc7");
  const P2 = rgb("#ebe5f5");
  const Q0 = rgb("#1e7fb5");
  const Q1 = rgb("#59d0ff");
  const Q2 = rgb("#d4f7ff");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry + 0.5); y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.01) continue;
      const sx = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx - 0.5); x <= Math.floor(cx + sx + 0.5); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.45, w * 0.45, c);
    }
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let d = -r; d <= r; d++) {
      px(x + d, y, d === 0 ? W : c);
      px(x, y + d, d === 0 ? W : c);
    }
  }

  // Transform along diagonal blade axis: u from -31 (pommel) to +34 (tip), v perpendicular
  const cx = 33, cy = 35;
  const inv = Math.SQRT1_2;
  function toScreen(u, v) {
    return [cx + (u + v) * inv * 1.12, cy + (-u + v) * inv * 1.12];
  }

  function draw(f) {
    const sheenPos = -4 + ((f * 1.45) % 44);

    // Sleek polished THREE-PRONGED silver steel trident dagger blades!
    part(() => {
      for (let y = 3; y <= 64; y++) {
        for (let x = 3; x <= 64; x++) {
          const dx = (x - cx) / 1.12, dy = (y - cy) / 1.12;
          const u = (dx - dy) * inv; // along weapon axis bottom-left -> top-right
          const v = (dx + dy) * inv; // across blade width

          if (u < -2 || u > 31) continue;

          // Center tall dagger blade (diamond cross-section ridge!)
          let drawn = false;
          let side = 0; // <0 upper-left sunlit bevel, >0 lower-right cool shadow bevel
          if (u >= -1 && u <= 30.5) {
            const t = (u + 1) / 31.5;
            const hw = (1 - Math.pow(t, 1.35)) * 4.4;
            if (Math.abs(v) <= hw) {
              drawn = true;
              side = v;
            }
          }

          // Upper & lower curved flanking prong blades branching from coral crossguard!
          for (const sg of [-1, 1]) {
            if (u >= 2 && u <= 22.5) {
              const t = (u - 2) / 20.5;
              const prongV = sg * (8.6 + Math.sin(t * Math.PI * 0.65) * 1.8 - t * 2.2);
              const hw = (1 - Math.pow(t, 1.25)) * 2.4;
              if (Math.abs(v - prongV) <= hw) {
                drawn = true;
                side = v - prongV;
              }
            }
          }

          if (drawn) {
            const isSheen = Math.abs(u - sheenPos) < 2.2;
            const isAqua = Math.abs(u - sheenPos - 2.4) < 1.2;
            let col;
            if (isSheen) col = W;
            else if (isAqua) col = Q1;
            else if (side < -1.1) col = S4;
            else if (side < 0.0) col = S3;
            else if (side < 1.1) col = S2;
            else if (side < 2.2) col = S1;
            else col = S0;
            // Razor center fuller spine
            if (Math.abs(v) < 0.55 && u < 24 && !isSheen && !isAqua) col = u % 2 ? S4 : S2;
            px(x, y, col);
          }
        }
      }
      // Sharp aqua-glinted water sheen dots clinging near blade tips
      const [t0x, t0y] = toScreen(28, -0.5); px(t0x, t0y, Q2);
      const [t1x, t1y] = toScreen(20, -8.3); px(t1x, t1y, Q2);
      const [t2x, t2y] = toScreen(20, 8.3); px(t2x, t2y, Q2);
    }, K);

    // Vivid vermilion-coral branching hilt, crossguard, pearl grip wraps & gem pommel!
    part(() => {
      // Sweeping branching coral crossguard cradling all three silver prongs!
      for (const sg of [-1, 1]) {
        const pts = [
          toScreen(-2, sg * 1.0),
          toScreen(-1, sg * 5.2),
          toScreen(2.5, sg * 9.5),
          toScreen(6.5, sg * 12.2)
        ];
        for (let i = 1; i < pts.length; i++) {
          line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], i === 3 ? C3 : C2, i === 3 ? 2 : 4);
        }
        // Cute coral twig buds shooting outward from crossguard elbows
        const bud = toScreen(0.5, sg * 11.2);
        const budBase = toScreen(-0.5, sg * 7.5);
        line(budBase[0], budBase[1], bud[0], bud[1], C2, 2);
        oval(bud[0], bud[1], 1.5, 1.5, sg < 0 ? C4 : C3);
        const baseL = toScreen(-2.0, sg * 4.5);
        oval(baseL[0], baseL[1], 2.2, 2.2, sg < 0 ? C3 : C1);
      }

      // Main sturdy coral handle stem
      const h0 = toScreen(-25, 0), h1 = toScreen(-2, 0);
      line(h0[0], h0[1], h1[0], h1[1], C1, 6);
      line(h0[0], h0[1], h1[0], h1[1], C2, 4);
      // Warm coral upper-left highlight ridge
      const hl0 = toScreen(-23, -1.6), hl1 = toScreen(-4, -1.6);
      line(hl0[0], hl0[1], hl1[0], hl1[1], C4, 1);

      // Coral texture stipple pores
      for (const pu of [-18, -13, -7]) {
        const pp = toScreen(pu, 1.4); px(pp[0], pp[1], C0);
      }

      // Pearl-white shell leather grip spiral bands wrapped neatly around hilt
      for (const wu of [-20, -15, -10, -5]) {
        const w0 = toScreen(wu - 0.8, -2.8), w1 = toScreen(wu + 0.8, 2.8);
        line(w0[0], w0[1], w1[0], w1[1], P1, 2);
        const wh = toScreen(wu - 0.4, -1.2);
        px(wh[0], wh[1], P2);
      }

      // Luminous center coral heart-gem setting at crossguard nexus
      const cx0 = toScreen(-1, 0);
      oval(cx0[0], cx0[1], 3.3, 3.3, (x, y) => (x < cx0[0] && y < cx0[1] ? C4 : C0));
      oval(cx0[0], cx0[1], 2.1, 2.1, (x, y) => (x < cx0[0] && y < cx0[1] ? Q2 : Q0));
      px(cx0[0] - 0.8, cx0[1] - 0.8, W);

      // Round iridescent pearl pommel orb framed by coral claws
      const pm = toScreen(-26.5, 0);
      oval(pm[0], pm[1], 4.2, 4.2, (x, y) => {
        const u = (x - pm[0]) / 4.2, v = (y - pm[1]) / 4.2;
        if (Math.hypot(u, v) > 0.78 && (u + v) > 0.2) return C1;
        if (u < -0.2 && v < -0.2) return W;
        if (u < 0.2 && v < 0.2) return P2;
        return P0;
      });
    }, K);

    // Crisp shimmering water-droplet sparkles gliding across the three silver prong tips!
    const cycle = f % 48;
    if (cycle >= 6 && cycle <= 18) {
      const [sx, sy] = toScreen(29, 0);
      star(sx, sy, Math.min(3, cycle < 12 ? (cycle - 6) >> 1 : (18 - cycle) >> 1), Q1);
    }
    if (cycle >= 20 && cycle <= 32) {
      const [sx, sy] = toScreen(21, -8.5);
      star(sx, sy, Math.min(2, cycle < 26 ? (cycle - 20) >> 1 : (32 - cycle) >> 1), Q2);
    }
    if (cycle >= 34 && cycle <= 46) {
      const [sx, sy] = toScreen(21, 8.5);
      star(sx, sy, Math.min(2, cycle < 40 ? (cycle - 34) >> 1 : (46 - cycle) >> 1), Q1);
    }
    // Single falling crystal water droplet sliding slowly off lower prong
    if (cycle >= 10 && cycle <= 30) {
      const [dx, dy] = toScreen(18, 9.5);
      const dropY = dy + (cycle - 10) * 0.45;
      if (dropY < N - 4) {
        px(dx, dropY, Q1);
        px(dx, dropY - 1, Q2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    draw(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_trident_dagger_16bit;
},
function(){
const pill_splitter_cutter_16bit = (() => {
  // 錠剤を半分に割るピルカッター 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const A0 = rgb("#1c4a6e");
  const A1 = rgb("#2d77a6");
  const A2 = rgb("#52a8de");
  const A3 = rgb("#8fd2f5");
  const A4 = rgb("#cceeff");
  const A5 = rgb("#effaff");
  const ST0 = rgb("#323c54");
  const ST1 = rgb("#647394");
  const ST2 = rgb("#9fb0cf");
  const ST3 = rgb("#d9e3f5");
  const P0 = rgb("#7e8aa6");
  const P1 = rgb("#b8c4d9");
  const P2 = rgb("#e6ecf7");
  const W = rgb("#ffffff");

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
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(2, Math.floor(lo)); hi = Math.min(N - 3, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(2, Math.round(xs[i])), x1 = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = x0; x <= x1; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry + 0.5); y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.01) continue;
      const sx = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx - 0.5); x <= Math.floor(cx + sx + 0.5); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.45, w * 0.45, c);
    }
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let d = -r; d <= r; d++) {
      px(x + d, y, d === 0 ? W : c);
      px(x, y + d, d === 0 ? W : c);
    }
  }

  function draw(f) {
    // Hinged lid snaps shut cleanly (f 12..24), holds closed briefly (f 24..28), springs open smoothly (f 28..38)
    let close = 0;
    if (f >= 12 && f < 22) {
      const t = (f - 12) / 10;
      close = t * t * (3 - 2 * t);
    } else if (f >= 22 && f < 28) {
      close = 1;
    } else if (f >= 28 && f < 39) {
      const t = (f - 28) / 11;
      close = 1 - t * t * (3 - 2 * t);
    }

    // Lower rounded translucent-aqua medical pill splitter tray base!
    part(() => {
      // Bottom side walls
      poly([[11, 44], [38, 59], [38, 50], [11, 36]], (x, y) => {
        if (y > 49) return A0;
        return x < 24 ? A2 : A1;
      });
      poly([[38, 59], [58, 46], [58, 37], [38, 50]], (x, y) => (y > 49 ? A0 : A1));

      // Top tray deck
      poly([[11, 36], [32, 25], [58, 37], [38, 50]], (x, y) => {
        if (x < 28) return A3;
        return A2;
      });

      // Dark rubberized grip pads on front corners
      line(15, 44, 24, 49, A0, 2);
      // Small embossed white medical cross icon on front clasp!
      px(47, 46, W); px(46, 46, A4); px(48, 46, A4); px(47, 45, A4); px(47, 47, A4);

      // Recessed V-shaped pill cradle chamber
      poly([[21, 35], [32, 29], [48, 36], [37, 43]], A0);
      poly([[24, 35], [32, 31], [44, 36], [36, 41]], A1);
      // Angled rubber cradle guide wings inside chamber
      line(23, 35, 34, 40, A3, 2);
      line(46, 36, 37, 41, A2, 2);
      // Small storage compartment notch on far front end
      poly([[16, 37], [20, 35], [24, 37], [20, 39]], A0);
      // Crisp top tray rim specular
      line(13, 36, 31, 26, A5, 1);
    }, K);

    // Smooth thick white round medical tablet resting cleanly in V-cradle!
    if (close < 0.72) {
      part(() => {
        oval(34, 36, 6.2, 4.0, (x, y) => (y > 37 ? P0 : P1));
        oval(34, 34, 6.2, 3.8, (x, y) => {
          const u = (x - 34) / 6.2, v = (y - 34) / 3.8;
          if (u < -0.25 && v < -0.15) return W;
          if (v > 0.45) return P1;
          return P2;
        });
        // Crisp center score line ready to split pill cleanly in two halves!
        line(29, 32, 39, 36, P0, 1);
        px(31, 32.5, W);
      }, K);
    }

    // Rear metal hinge knuckle connecting base & lid
    const hingeL = [32, 25], hingeR = [56, 36];
    part(() => {
      line(hingeL[0], hingeL[1], hingeR[0], hingeR[1], ST1, 4);
      line(hingeL[0] + 1, hingeL[1] - 1, hingeR[0] - 1, hingeR[1] - 1, ST3, 1);
    }, K);

    // Articulated clear-aqua top lid pivoting from upright open (close=0) to flat shut (close=1)!
    const openFL = [14, 15], openFR = [36, 6];
    const shutFL = [11, 35], shutFR = [38, 49];
    const fL = [openFL[0] + (shutFL[0] - openFL[0]) * close, openFL[1] + (shutFL[1] - openFL[1]) * close];
    const fR = [openFR[0] + (shutFR[0] - openFR[0]) * close, openFR[1] + (shutFR[1] - openFR[1]) * close];
    const bL = [hingeL[0], hingeL[1] - (1 - close) * 1];
    const bR = [hingeR[0], hingeR[1] - (1 - close) * 1];

    // Switch order so back hinge anchors properly
    const lidPts = close > 0.5
      ? [[11, 35], [32, 25], [58, 37], [38, 49]]
      : [fL, fR, bR, bL];

    part(() => {
      poly(lidPts, (x, y) => {
        // Glassy translucent diagonal specular stripes on clear aqua lid
        const stripe = ((x + y) % 13 === 0 || (x + y) % 13 === 1);
        if (stripe) return A5;
        if (y < 20) return A4;
        if (x < 35) return A3;
        return A2;
      });
      // Beveled lid thickness edge lip
      line(lidPts[0][0], lidPts[0][1], lidPts[1][0], lidPts[1][1], A5, 2);
      line(lidPts[0][0], lidPts[0][1], lidPts[3][0], lidPts[3][1], A4, 1);
      line(lidPts[1][0], lidPts[1][1], lidPts[2][0], lidPts[2][1], A1, 1);

      // Sleek gleaming triangular SILVER cutting blade mounted inside lid underside!
      if (close < 0.78) {
        const bx = (lidPts[0][0] + lidPts[2][0]) * 0.5 - 2;
        const by = (lidPts[0][1] + lidPts[2][1]) * 0.5 - 2;
        const bladeTop = [bx - 6, by - 4 + close * 8];
        const bladeBot = [bx + 7, by + 2 + close * 6];
        const bladeTip = [bx - 1, by + 9 + close * 3];
        poly([bladeTop, bladeBot, bladeTip], (x, y) => {
          const edgeDist = (y - bladeTop[1]);
          if (x < bx - 1 && edgeDist < 6) return W;
          if (edgeDist > 7) return ST3;
          if (x > bx + 2) return ST1;
          return ST2;
        });
        // Blade gleaming cutting edge bevel framed sharply against aqua plastic!
        line(bladeTop[0], bladeTop[1], bladeTip[0], bladeTip[1], W, 1);
        line(bladeTip[0], bladeTip[1], bladeBot[0], bladeBot[1], ST0, 1);
        line(bladeTop[0], bladeTop[1], bladeBot[0], bladeBot[1], ST0, 1);
        // Mounting screw posts
        px(bladeTop[0] + 2, bladeTop[1] + 2, ST0);
        px(bladeBot[0] - 2, bladeBot[1] - 1, ST0);
      } else {
        // Closed top view shows faint steel blade silhouette through aqua plastic!
        line(24, 34, 42, 41, ST2, 1);
        px(28, 30, W); px(29, 31, W); px(30, 32, W);
        px(46, 46, W);
      }
    }, K);

    // Crisp metallic glint star flashing off the silver blade edge right as lid opens!
    if (f >= 4 && f <= 13) {
      const r = f < 9 ? (f - 4) >> 1 : (13 - f) >> 1;
      star(31, 25, Math.min(3, r), A5);
    }
    if (f >= 36 && f <= 46) {
      const r = f < 41 ? (f - 36) >> 1 : (46 - f) >> 1;
      star(30, 26, Math.min(3, r), ST3);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    draw(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pill_splitter_cutter_16bit;
},
function(){
const brass_cornet_short_16bit = (() => {
  // 柔らかい音色の短い真鍮コルネット 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const B0 = rgb("#47260d");
  const B1 = rgb("#804b17");
  const B2 = rgb("#bd7c24");
  const B3 = rgb("#e6ae3c");
  const B4 = rgb("#ffd463");
  const B5 = rgb("#fff4b5");
  const IN0 = rgb("#2b150b");
  const IN1 = rgb("#592b12");
  const IN2 = rgb("#8f4b1d");
  const P0 = rgb("#8a7fa1");
  const P1 = rgb("#d4cce0");
  const N0 = rgb("#7d1c42");
  const N1 = rgb("#cc3568");
  const N2 = rgb("#ff7399");
  const N3 = rgb("#ffd1de");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry + 0.5); y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.01) continue;
      const sx = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx - 0.5); x <= Math.floor(cx + sx + 0.5); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function tube(x0, y0, x1, y1, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L, ny = dx / L;
    for (let i = 0; i <= n; i++) {
      const cx = x0 + dx * i / n, cy = y0 + dy * i / n;
      for (let d = -r; d <= r; d += 0.5) {
        const u = d / r;
        let col;
        if (u < -0.55) col = B5;
        else if (u < -0.1) col = B4;
        else if (u < 0.35) col = B3;
        else if (u < 0.72) col = B2;
        else col = B1;
        px(cx + nx * d, cy + ny * d, col);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.45, w * 0.45, c);
    }
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function draw(f) {
    const a = f / 48 * Math.PI * 2;
    // Playful sequential melody pressing on the 3 piston valves!
    const v1 = (f % 16 >= 0 && f % 16 < 5) ? 3 : 0;
    const v2 = (f % 16 >= 5 && f % 16 < 10) ? 3 : 0;
    const v3 = (f % 16 >= 10 && f % 16 < 14) ? 3 : 0;
    const puff = (f % 12 < 3) ? 1 : 0;

    // Slight compact angled cornet geometry: mouthpiece left (8,45) -> bell upper-right (52,25)
    part(() => {
      // Rear looped tuning slide & deep curved lower bow (cornet's signature chunky tight wrap!)
      for (let i = 0; i <= 18; i++) {
        const th = Math.PI * 0.65 + i / 18 * Math.PI;
        const bx = 21 + Math.cos(th) * 6.5;
        const by = 43 + Math.sin(th) * 6.0;
        oval(bx, by, 2.7, 2.7, (x, y) => (y < by ? B3 : B1));
      }
      for (let i = 0; i <= 16; i++) {
        const th = -Math.PI * 0.45 + i / 16 * Math.PI * 1.05;
        const bx = 43 + Math.cos(th) * 6.2;
        const by = 37 + Math.sin(th) * 5.2;
        oval(bx, by, 2.8, 2.8, (x, y) => (y < by ? B3 : B1));
      }
      // Lower return pipe beneath valves
      tube(20, 48, 43, 41, 2.6);
      // Curved brass pinky hook on leadpipe
      line(21, 37, 20, 32, B2, 2);
      px(19, 31, B4);

      // Leadpipe tapering straight from mouthpiece to valve block
      tube(13, 42, 27, 36, 1.9);
      // Plump rounded silver-brass mouthpiece cup on far bottom-left!
      oval(11.5, 43, 2.6, 3.6, (x, y) => (y < 42 ? B5 : x < 11 ? B3 : B1));
      px(11, 41, W);

      // Compact flared upper brass bell pipe leading to warm round bell opening!
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const cx = 22 + t * 28;
        const cy = 36 - t * 10;
        const rad = 2.6 + Math.pow(t, 2.5) * (9.4 + puff * 0.6);
        oval(cx, cy, rad * 0.55, rad, (x, y) => {
          const v = (y - cy) / rad;
          if (v < -0.58) return B5;
          if (v < -0.18) return B4;
          if (v < 0.25) return B3;
          if (v < 0.65) return B2;
          return B1;
        });
      }

      // Rich oval warm-dark brass bell mouth facing upper-right!
      const bX = 50, bY = 26;
      oval(bX, bY, 6.2, 11.2 + puff * 0.7, (x, y) => {
        const d = Math.hypot((x - bX) / 6.2, (y - bY) / (11.2 + puff * 0.7));
        if (d > 0.85) return y < bY ? B5 : B3;
        return B4;
      });
      oval(bX + 0.5, bY + 0.2, 4.7, 9.2 + puff * 0.6, (x, y) => {
        const u = (x - bX) / 4.7;
        if (u < -0.3) return IN2;
        if (u < 0.25) return IN1;
        return IN0;
      });
      // Center deep bore shadow inside bell
      oval(bX - 1.5, bY + 0.8, 2.2, 3.8, B0);
      // Glossy white curved rim highlight along upper bell edge
      line(37, 25, 49, 17, W, 1);
      line(46, 17, 49, 19, W, 1);

      // Three vertical chunky piston valve casings + lower caps + bobbing mother-of-pearl buttons!
      const valves = [[26, 37, v1], [31, 35, v2], [36, 33, v3]];
      for (const [vx, vy, drop] of valves) {
        // Valve cylindrical casing
        for (let y = vy - 6; y <= vy + 8; y++) {
          px(vx - 1, y, B4);
          px(vx, y, B3);
          px(vx + 1, y, B2);
          px(vx + 2, y, B0);
        }
        // Bottom valve screw cap
        oval(vx + 0.5, vy + 9, 2.1, 1.3, B1);
        // Top collar cap
        oval(vx + 0.5, vy - 6, 2.1, 1.3, B4);
        // Sliding piston stem + round pearl finger button!
        px(vx, vy - 10 + drop, P0); px(vx + 1, vy - 10 + drop, P1);
        px(vx, vy - 9 + drop, P0); px(vx + 1, vy - 9 + drop, P1);
        oval(vx + 0.5, vy - 11.5 + drop, 2.1, 1.3, (x, y) => (x <= vx ? W : P1));
      }
      // Curved brass finger ring right in front of 3rd valve
      oval(40, 31, 2.2, 2.2, B3);
      oval(40, 31, 1.0, 1.0, B0);
    }, K);

    // Warm cheerful plump pink-coral eighth music note popping cleanly out of the bell!
    const nt = (f % 24) / 24;
    const nx = Math.round(52 + Math.sin(nt * Math.PI * 0.9) * 5.0);
    const ny = Math.round(21 - nt * 9.0);
    if (ny > 6 && ny < 30 && nx < N - 6) {
      part(() => {
        oval(nx, ny, 2.5, 2.0, (x, y) => (x < nx && y < ny ? N2 : N1));
        px(nx - 1, ny - 1, N3);
        line(nx + 2, ny, nx + 2, ny - 6, N0, 1);
        line(nx + 2, ny - 6, nx + 5, ny - 4, N1, 2);
      }, K);
    }

    // Gentle golden sparkle twinkling on flared bell
    const sp = f % 24;
    if (sp < 8) {
      const r = sp < 4 ? (sp >> 1) + 1 : ((8 - sp) >> 1);
      for (let d = -r; d <= r; d++) {
        px(46 + d, 19, d === 0 ? W : B5);
        px(46, 19 + d, d === 0 ? W : B5);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    draw(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_cornet_short_16bit;
},
function(){
const tidal_sandbar_ripples_16bit = (() => {
  // 波模様が刻まれた干潟の砂洲 12fps・48コマ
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
  const S0 = rgb("#784f26");
  const S1 = rgb("#a67438");
  const S2 = rgb("#d49e52");
  const S3 = rgb("#f0c878");
  const S4 = rgb("#ffe3a6");
  const SW0 = rgb("#5e3c1b");
  const SW1 = rgb("#8a5c2c");
  const SW2 = rgb("#b88240");
  const E0 = rgb("#301b12");
  const E1 = rgb("#543320");
  const E2 = rgb("#7a4d30");
  const E3 = rgb("#9e6840");
  const W0 = rgb("#186487");
  const W1 = rgb("#2a94bd");
  const W2 = rgb("#5bc7e3");
  const W3 = rgb("#a8ebfa");
  const W4 = rgb("#ebfcff");
  const SH0 = rgb("#c98a8f");
  const SH1 = rgb("#f5c2bf");
  const SH2 = rgb("#ffece8");
  const PB0 = rgb("#546273");
  const PB1 = rgb("#8d9eb0");
  const W = rgb("#ffffff");

  // Isometric diamond slab centered at (34, 34), halfW = 27, halfH = 14, slab depth = 9
  const CX = 34, CY = 33, HW = 27, HH = 14, DEPTH = 9;
  const mask = new Uint8Array(N * N);

  function draw(f) {
    mask.fill(0);
    const a = f / 48 * Math.PI * 2;
    // Gentle incoming-and-receding shallow wave front showing vibrant tide even at frame 0!
    const wavePos = 0.14 + (Math.sin(a) * 0.5 + 0.5) * 0.52; // 0.40 at f=0 -> sweeps 0.14..0.66

    // 1. Cutaway earth/wet-sand slab thickness (left & right lower walls)
    for (let x = CX - HW; x <= CX + HW; x++) {
      const dx = Math.abs(x - CX);
      if (dx > HW) continue;
      const topY = Math.round(CY + (1 - dx / HW) * HH);
      const isLeft = x < CX;
      for (let d = 1; d <= DEPTH; d++) {
        const y = topY + d;
        if (y >= N - 2) continue;
        // Organic horizontal damp sediment strata bands!
        let col;
        const grain = ((x * 5 + y * 9) % 7 === 0);
        if (d <= 2) col = isLeft ? E3 : E2;
        else if (d <= 5) col = isLeft ? (grain ? E1 : E2) : (grain ? E0 : E1);
        else col = isLeft ? E1 : E0;
        // Wet glistening rim where wave touches front cutaway edge!
        const normX = (x - (CX - HW)) / (HW * 2);
        if (normX < wavePos * 0.9 && d <= 2) col = W0;
        main[y * N + x] = col;
        mask[y * N + x] = 1;
      }
    }

    // 2. Top diamond sandbar surface carved with golden undulating wave ripples!
    for (let y = CY - HH; y <= CY + HH; y++) {
      for (let x = CX - HW; x <= CX + HW; x++) {
        const u = Math.abs(x - CX) / HW;
        const v = Math.abs(y - CY) / HH;
        if (u + v > 1.0) continue;

        // Diamond-aligned surface coordinates (s from bottom-left water edge -> top-right dry crest)
        const s = ((x - (CX - HW)) / (HW * 2) * 0.65 + (1 - (y - (CY - HH)) / (HH * 2)) * 0.35);
        const t = ((x - CX) / HW - (y - CY) / HH);

        // Wavy S-curve carved sandbar ripple crests!
        const rippleWave = Math.sin(s * 26.0 + Math.sin(t * 4.5) * 1.15);
        const edgeDist = 1.0 - (u + v);
        // Incoming shallow wave edge curves organically across the sandbar
        const wf = wavePos + Math.sin(t * 5.2 + a * 2) * 0.045;
        const inWater = s < wf;
        const isFoam = !inWater && s < wf + 0.048 && (Math.sin(t * 16 + f * 0.35) > -0.35);
        const isBackFoam = inWater && s > wf - 0.055 && (Math.cos(t * 14 - f * 0.3) > -0.1);
        const dampZone = !inWater && s < wf + 0.14;

        let col;
        if (isBackFoam) {
          col = (s > wf - 0.028) ? W : W3;
        } else if (isFoam) {
          col = W4;
        } else if (inWater) {
          // Crystal shallow turquoise tide with shimmering ripple refractions underneath!
          const depth = (wf - s);
          const caust = Math.sin(t * 11 + s * 19 + a * 2) > 0.72;
          if (depth < 0.09) col = caust ? W4 : W3;
          else if (depth < 0.25) col = caust ? W3 : W2;
          else col = (rippleWave > 0.45 && caust) ? W2 : W1;
          if (edgeDist < 0.05 && depth > 0.2) col = W0;
        } else if (dampZone) {
          // Darkened glistening wet sand just left behind by receding tide
          if (rippleWave > 0.45) col = SW2;
          else if (rippleWave > -0.25) col = SW1;
          else col = SW0;
          if (rippleWave > 0.78 && (x + y) % 4 === 0) col = S3; // tiny wet highlight glint
        } else {
          // Warm sunlit golden sand ripples with crisp crest highlights & warm troughs
          if (rippleWave > 0.58) col = S4;
          else if (rippleWave > 0.15) col = S3;
          else if (rippleWave > -0.38) col = S2;
          else if (rippleWave > -0.78) col = S1;
          else col = S0;
        }

        // Front lip beveled rim brighten slightly
        if (edgeDist < 0.045 && y >= CY && !inWater) col = dampZone ? SW0 : S1;
        main[y * N + x] = col;
        mask[y * N + x] = 1;
      }
    }

    // 3. Cute scattered pastel seashells & smooth beach pebbles resting on sandbar!
    const props = [
      [42, 31, "shell"], [38, 39, "pebble"], [48, 35, "shell"], [33, 25, "pebble"], [25, 36, "pebble"]
    ];
    for (const [px, py, kind] of props) {
      if (kind === "shell") {
        main[(py + 1) * N + px] = S0;
        main[py * N + px - 1] = SH0;
        main[py * N + px] = SH1;
        main[py * N + px + 1] = SH2;
        main[(py - 1) * N + px] = SH2;
      } else {
        main[py * N + px] = PB1;
        main[py * N + px + 1] = PB0;
        main[(py + 1) * N + px] = PB0;
      }
    }

    // 4. Sparkling sunlight glints dancing across shallow turquoise tide edge!
    const glints = [
      [18, 33, 0], [23, 30, 14], [15, 36, 26], [26, 39, 36]
    ];
    for (const [gx, gy, ph] of glints) {
      const t = (f + ph) % 48;
      if (t < 8) {
        const s = ((gx - (CX - HW)) / (HW * 2) * 0.65 + (1 - (gy - (CY - HH)) / (HH * 2)) * 0.35);
        if (s < wavePos) {
          main[gy * N + gx] = W;
          if (t >= 2 && t <= 5) {
            main[gy * N + gx - 1] = W3;
            main[gy * N + gx + 1] = W3;
          }
        }
      }
    }

    // 5. Crisp bold dark plum outline around entire slab silhouette!
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N])) {
          main[i] = K;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    draw(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tidal_sandbar_ripples_16bit;
},
function(){
const wooden_rocking_whale_16bit = (() => {
  // ゆらゆら揺れる青い木製クジラ 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  // Pivot around rocker center so entire wooden whale rocks back and forth smoothly!
  let pivX = 34, pivY = 50, rotC = 1, rotS = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const B0 = rgb("#1a3861");
  const B1 = rgb("#2c5f94");
  const B2 = rgb("#4c91cc");
  const B3 = rgb("#82c3ed");
  const B4 = rgb("#c4e8ff");
  const C0 = rgb("#9e8e78");
  const C1 = rgb("#cfc0a6");
  const C2 = rgb("#f0e6d2");
  const C3 = rgb("#fffaf0");
  const WD0 = rgb("#472512");
  const WD1 = rgb("#784522");
  const WD2 = rgb("#ad6b37");
  const WD3 = rgb("#db9c5c");
  const WD4 = rgb("#f5ca8a");
  const SP0 = rgb("#6a94b8");
  const SP1 = rgb("#b5daf5");
  const SP2 = rgb("#edf9ff");
  const PK = rgb("#f2798b");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    // Rotate around pivot cleanly before integer pixel plot!
    const dx = x - pivX, dy = y - pivY;
    const rx = Math.round(pivX + dx * rotC - dy * rotS);
    const ry = Math.round(pivY + dx * rotS + dy * rotC);
    if (rx < 2 || ry < 2 || rx > N - 3 || ry > N - 3 || !c) return;
    cur[ry * N + rx] = c;
    if (rx < bx0) bx0 = rx;
    if (rx > bx1) bx1 = rx;
    if (ry < by0) by0 = ry;
    if (ry > by1) by1 = ry;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = cy - ry - 0.5; y <= cy + ry + 0.5; y += 0.6) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.01) continue;
      const sx = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = cx - sx - 0.5; x <= cx + sx + 0.5; x += 0.6) {
        px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = lo; y <= hi; y += 0.6) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = xs[i]; x <= xs[i + 1]; x += 0.6) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.45, w * 0.45, c);
    }
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function draw(f) {
    const a = f / 48 * Math.PI * 2;
    const tilt = Math.sin(a) * 0.175; // ~±10° cheerful rocking swing!
    rotC = Math.cos(tilt);
    rotS = Math.sin(tilt);
    // Slight wooden spout stick bounce rising/bobbing when rocking!
    const spoutBob = Math.round(Math.abs(Math.sin(a)) * 2.8);

    // Curved carved oak wooden rocker runner base underneath!
    part(() => {
      for (let x = 11; x <= 57; x += 0.6) {
        const u = (x - 34) / 23;
        const ry = 55.5 - (1 - u * u) * 0.2 + u * u * -6.5;
        // Curved rail thickness (thinner graceful curled tips)
        const th = 2.6 - u * u * 0.5;
        for (let d = -th; d <= th; d += 0.6) {
          let col;
          if (d < -0.9) col = WD3;
          else if (d < 0.7) col = ((Math.round(x) + Math.round(d)) % 6 === 0) ? WD1 : WD2;
          else col = WD0;
          px(x, ry + d, col);
        }
      }
      // Rounded upturned nose & tail scroll ends on oak rocker
      oval(11, 48.8, 2.5, 2.5, (x, y) => (y < 48.5 ? WD4 : WD2));
      oval(57, 48.8, 2.5, 2.5, (x, y) => (y < 48.5 ? WD3 : WD1));
      // Twin short wooden mounting pegs holding whale belly onto rocker
      for (const sx of [25, 42]) {
        poly([[sx - 2.2, 46], [sx + 2.2, 46], [sx + 2.8, 53], [sx - 2.8, 53]], (x, y) => (x < sx ? WD3 : WD1));
        px(sx, 50, WD0);
      }
      // Curved highlight edge along upper oak runner
      for (let x = 15; x <= 53; x += 1) {
        const u = (x - 34) / 23;
        const ry = 55.5 - (1 - u * u) * 0.2 + u * u * -6.5;
        px(x, ry - 1.8, WD4);
      }
    }, K);

    // Popping wooden water-spout stick & curled cream-blue fountain plume on whale head!
    part(() => {
      const sy = 24 - spoutBob;
      // Slender painted wooden dowel rod rising out of blowhole
      line(24, 29, 24, sy - 6, WD2, 2);
      line(23.5, 29, 23.5, sy - 6, WD4, 1);
      // Charming sculpted symmetrical twin water-spout curls on top of dowel!
      oval(21, sy - 8, 4.0, 2.8, (x, y) => (y < sy - 8 ? W : SP1));
      oval(27, sy - 8, 4.0, 2.8, (x, y) => (y < sy - 8 ? W : SP1));
      oval(24, sy - 10, 3.2, 3.0, (x, y) => (y < sy - 10.5 ? W : SP2));
      oval(18.5, sy - 5.5, 1.8, 1.8, SP1);
      oval(29.5, sy - 5.5, 1.8, 1.8, SP0);
      px(21, sy - 9, W); px(26, sy - 9, W);
    }, K);

    // Wooden seat saddle knob behind blowhole for riding toys!
    part(() => {
      oval(35, 25, 2.3, 2.3, (x, y) => (x < 35 && y < 25 ? WD4 : WD1));
      poly([[33.5, 26], [36.5, 26], [37.5, 31], [32.5, 31]], (x, y) => (x < 35 ? WD3 : WD1));
    }, K);

    // Adorable plump sky-blue painted wooden rocking whale body & upturned tail fluke!
    part(() => {
      // Swept curved whale tail stem + charming heart-shaped forked fluke!
      poly([[43, 39], [53, 32], [55, 36], [46, 44]], (x, y) => (y < 38 ? B3 : B1));
      oval(52.5, 28, 3.2, 5.2, (x, y) => (x < 52 ? B3 : B1));
      oval(56.5, 31, 4.8, 2.7, (x, y) => (y < 31 ? B2 : B0));
      px(52, 25, B4);

      // Plump rounded whale torso & head!
      oval(30, 38, 16.5, 11.2, (x, y) => {
        const u = (x - 30) / 16.5, v = (y - 38) / 11.2;
        // Creamy painted lower belly stripe curve!
        if (v > 0.28 + u * 0.22) {
          if (v > 0.72) return C0;
          if (u < -0.3) return C3;
          return C2;
        }
        // Subtle painted wood edge grain texture
        const woodHint = ((Math.round(x) * 3 + Math.round(y) * 11) % 23 === 0);
        if (woodHint) return B1;
        if (v < -0.58 && u < 0.35) return B4;
        if (v < -0.18 && u < 0.45) return B3;
        if (u > 0.52 || v > 0.15) return B1;
        return B2;
      });
      // Soft rounded forehead bulge on left facing side
      oval(21, 35, 8.2, 8.2, (x, y) => {
        const u = (x - 21) / 8.2, v = (y - 35) / 8.2;
        if (v > 0.55) return C2;
        if (u < -0.35 && v < -0.25) return B4;
        if (v < 0.1) return B3;
        return B2;
      });
      // Crisp wooden painted glossy highlight ribbon on top brow
      line(18, 29, 30, 28, W, 1);
      line(16, 31, 18, 29, B4, 1);

      // Painted scalloped belly divider grooves
      for (let gx = 16; gx <= 31; gx += 3) px(gx, 44 + (gx - 16) * 0.15, C1);

      // Cute rosy painted cheek + glossy black bead eye + warm happy smile!
      oval(25, 39.5, 2.5, 1.5, PK);
      oval(20.5, 35.5, 1.8, 1.9, K);
      px(20, 34.8, W);
      line(13.5, 40.5, 20.5, 42.0, K, 1);
      px(21, 41.2, K);

      // Charming painted wooden side paddle flipper fin
      oval(33, 44.5, 4.8, 2.6, (x, y) => (y < 44 ? B3 : B0));
      px(31, 43.5, B4);
    }, K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    draw(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_rocking_whale_16bit;
},
function(){
const pet_bond_paw_gauge_16bit = (() => {
  // 親密度が満ちる肉球メーターUI 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const G0 = rgb("#4a290e");
  const G1 = rgb("#855219");
  const G2 = rgb("#bf872a");
  const G3 = rgb("#edbf47");
  const G4 = rgb("#ffe680");
  const G5 = rgb("#fff8cc");
  const BG0 = rgb("#2b152e");
  const BG1 = rgb("#45244a");
  const BG2 = rgb("#613366");
  const P0 = rgb("#871f47");
  const P1 = rgb("#c9386b");
  const P2 = rgb("#f2638e");
  const P3 = rgb("#ff9cb8");
  const P4 = rgb("#ffd6e3");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry + 0.5); y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.01) continue;
      const sx = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx - 0.5); x <= Math.floor(cx + sx + 0.5); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function heart(cx, cy, s, col, hi) {
    oval(cx - s * 0.55, cy - s * 0.2, s * 0.65, s * 0.6, col);
    oval(cx + s * 0.55, cy - s * 0.2, s * 0.65, s * 0.6, col);
    for (let j = 0; j <= s * 1.4; j++) {
      const w = (1 - j / (s * 1.4)) * s * 1.15;
      for (let i = -w; i <= w; i++) px(cx + i, cy + j * 0.9, col);
    }
    px(cx - s * 0.55, cy - s * 0.35, hi);
  }
  function inPaw(x, y, cx, cy) {
    // Bold cute plump rounded pet paw silhouette!
    // Main big heart-cushion pad
    const m1 = Math.hypot((x - (cx - 4.0)) / 5.4, (y - (cy + 4.8)) / 5.0) < 1.0;
    const m2 = Math.hypot((x - (cx + 4.0)) / 5.4, (y - (cy + 4.8)) / 5.0) < 1.0;
    const m3 = Math.hypot((x - cx) / 7.2, (y - (cy + 2.8)) / 5.8) < 1.0;
    // 4 plump rounded toe beans fanning nicely above main pad!
    const t1 = Math.hypot((x - (cx - 10.2)) / 3.2, (y - (cy - 2.2)) / 4.2) < 1.0;
    const t2 = Math.hypot((x - (cx - 3.8)) / 3.2, (y - (cy - 7.8)) / 4.4) < 1.0;
    const t3 = Math.hypot((x - (cx + 3.8)) / 3.2, (y - (cy - 7.8)) / 4.4) < 1.0;
    const t4 = Math.hypot((x - (cx + 10.2)) / 3.2, (y - (cy - 2.2)) / 4.2) < 1.0;
    return m1 || m2 || m3 || t1 || t2 || t3 || t4;
  }

  function draw(f) {
    const a = f / 48 * Math.PI * 2;
    const cx = 34, cy = 36;
    const outerR = 23.5, innerR = 18.0;

    // Smooth bond gauge liquid fill starting lushly ~60% full at f=0!
    const fp = (f + 16) % 48;
    let level;
    if (fp < 28) {
      const t = fp / 28;
      level = 0.18 + (t * t * (3 - 2 * t)) * 0.86;
    } else if (fp < 40) {
      level = 1.04;
    } else {
      const t = (fp - 40) / 8;
      level = 1.04 * (1 - t) + 0.18 * t;
    }
    const fillY = (cy + innerR) - level * (innerR * 2.0);
    const fullGlow = level >= 0.98;

    // Chunky beveled antique-gold RPG medallion frame!
    part(() => {
      // Main circular gold bezel with rich cylindrical rim highlight + dark shadow
      for (let y = Math.floor(cy - outerR); y <= Math.ceil(cy + outerR); y++) {
        for (let x = Math.floor(cx - outerR); x <= Math.ceil(cx + outerR); x++) {
          const dx = x - cx, dy = y - cy;
          const r = Math.hypot(dx, dy);
          if (r > outerR) continue;
          const l = -0.5 * (dx / outerR) - 0.6 * (dy / outerR);
          if (r >= innerR) {
            const band = (r - innerR) / (outerR - innerR);
            if (band > 0.84) px(x, y, l > 0.2 ? G5 : l > -0.25 ? G3 : G0);
            else if (band < 0.14) px(x, y, l > 0.1 ? G0 : G1);
            else if (l > 0.4) px(x, y, fullGlow ? G5 : G4);
            else if (l > 0.05) px(x, y, G3);
            else if (l > -0.3) px(x, y, G2);
            else px(x, y, G1);
          } else {
            // Deep plum recessed circular gauge basin!
            const slosh = Math.sin(dx * 0.25 + a * 3) * (fullGlow ? 0.6 : 1.8);
            const inLiq = y >= fillY + slosh;
            if (inLiq) {
              const depth = (y - (fillY + slosh)) / (innerR * 1.4);
              const isCrest = (y - (fillY + slosh)) < 1.8;
              if (isCrest) px(x, y, P4);
              else if (depth < 0.25) px(x, y, fullGlow ? P3 : P2);
              else if (depth < 0.62) px(x, y, P1);
              else px(x, y, P0);
            } else {
              // Empty deep plum meter glass background
              px(x, y, r > innerR - 2.0 ? BG0 : (dx < -4 && dy < -4 ? BG2 : BG1));
            }
          }
        }
      }

      // Glossy cardinal crown clasp studs around gold ring!
      for (const [ox, oy] of [[0, -21], [21, 0], [0, 21], [-21, 0]]) {
        oval(cx + ox, cy + oy, 2.3, 2.3, (x, y) => (x < cx + ox && y < cy + oy ? G5 : G1));
        px(cx + ox - 0.8, cy + oy - 0.8, W);
      }
      // Subtle gold top crown arch jewel crest
      oval(cx, cy - 23.2, 4.2, 2.2, (x, y) => (y < cy - 23.2 ? G4 : G1));
      oval(cx, cy - 23.2, 1.8, 1.4, fullGlow ? W : P3);
      // Curved white glass glint on gold bezel upper-left
      for (let i = 0; i <= 8; i++) {
        const ang = Math.PI * 1.12 + i * 0.06;
        px(cx + Math.cos(ang) * 21.5, cy + Math.sin(ang) * 21.5, W);
      }
    }, K);

    // Bold sculpted center cute animal PAW PRINT icon filling brightly from bottom!
    part(() => {
      for (let y = cy - 13; y <= cy + 12; y++) {
        for (let x = cx - 15; x <= cx + 15; x++) {
          if (!inPaw(x, y, cx, cy + 1)) continue;
          const slosh = Math.sin((x - cx) * 0.3 + a * 3) * (fullGlow ? 0.5 : 1.4);
          const lit = y >= fillY + slosh;
          if (lit) {
            const crest = (y - (fillY + slosh)) < 1.8 && !fullGlow;
            if (crest) px(x, y, W);
            else if (y < cy - 1 || (x < cx && y < cy + 4)) px(x, y, fullGlow ? P4 : P3);
            else if (y > cy + 8) px(x, y, P1);
            else px(x, y, P2);
          } else {
            px(x, y, (x < cx - 2 && y < cy) ? BG2 : BG1);
          }
        }
      }
      // Glossy white highlight beans on toe pads & palm pad!
      if (fillY < cy - 4) {
        px(cx - 10, cy - 3, W); px(cx - 4, cy - 9, W); px(cx + 3, cy - 9, W); px(cx + 9, cy - 3, W);
      }
      if (fillY < cy + 4) {
        px(cx - 4, cy + 3, W); px(cx - 3, cy + 2, P4);
      }
    }, K);

    // Two tiny adorable floating pink hearts drifting upward out of the medallion!
    const h1t = (f + 4) % 48;
    if (h1t < 30) {
      const t = h1t / 30;
      const hx = 14 + Math.sin(t * Math.PI * 2) * 1.8;
      const hy = 22 - t * 14;
      part(() => {
        heart(hx, hy, t < 0.7 ? 2.6 : 1.8, P2, P4);
      }, K);
    }
    const h2t = (f + 22) % 48;
    if (h2t < 30) {
      const t = h2t / 30;
      const hx = 54 + Math.cos(t * Math.PI * 2) * 1.8;
      const hy = 21 - t * 13;
      part(() => {
        heart(hx, hy, t < 0.7 ? 2.3 : 1.6, P3, W);
      }, K);
    }

    // Bright gold celebration twinkle sparkles when pet bond gauge hits 100%!
    if (fullGlow) {
      const r = 1 + (f % 4 < 2 ? 2 : 1);
      for (const [sx, sy] of [[20, 14], [48, 16]]) {
        for (let d = -r; d <= r; d++) {
          px(sx + d, sy, d === 0 ? W : G4);
          px(sx, sy + d, d === 0 ? W : G4);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    draw(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pet_bond_paw_gauge_16bit;
},
function(){
const vinyl_record_cutter_16bit = (() => {
  // 円盤に溝を刻むレコードカッター 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const CH0 = rgb("#262b3d");
  const CH1 = rgb("#404863");
  const CH2 = rgb("#667191");
  const CH3 = rgb("#95a1bf");
  const CH4 = rgb("#cfd8ed");
  const V0 = rgb("#0d0c14");
  const V1 = rgb("#1b1a29");
  const V2 = rgb("#2d2b42");
  const V3 = rgb("#4c496b");
  const V4 = rgb("#827fa3");
  const R0 = rgb("#731622");
  const R1 = rgb("#b82837");
  const R2 = rgb("#eb5454");
  const R3 = rgb("#ffa699");
  const BR0 = rgb("#5e3c14");
  const BR1 = rgb("#ab7629");
  const BR2 = rgb("#e6b650");
  const G_ON = rgb("#55eb7d");
  const G_HI = rgb("#d9ffdf");
  const SPK = rgb("#ffe26a");
  const W = rgb("#ffffff");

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
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(2, Math.floor(lo)); hi = Math.min(N - 3, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(2, Math.round(xs[i])), x1 = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = x0; x <= x1; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry + 0.5); y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.01) continue;
      const sx = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx - 0.5); x <= Math.floor(cx + sx + 0.5); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.45, w * 0.45, c);
    }
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function draw(f) {
    const rot = f / 48 * Math.PI * 2;
    const cx = 31, cy = 37;
    const ledBright = Math.sin(rot * 2) > 0;

    // Heavy brushed-steel studio turntable lathe deck chassis
    part(() => {
      // Lower beveled cabinet face
      poly([[7, 45], [56, 45], [60, 56], [11, 56]], (x, y) => {
        if (y > 53) return CH0;
        if (y < 48) return CH2;
        return CH1;
      });
      // Rubber feet
      oval(15, 57, 3.0, 1.5, V0);
      oval(53, 57, 3.0, 1.5, V0);

      // Sloped upper turntable platter deck
      poly([[11, 25], [52, 25], [58, 46], [7, 46]], (x, y) => {
        if (x < 24 && y < 38) return CH3;
        return CH2;
      });
      line(11, 25, 52, 25, CH4, 1);

      // Front panel speed toggles & glowing emerald pilot lamp!
      for (let i = 0; i < 3; i++) {
        oval(17 + i * 5, 51, 1.5, 1.5, CH3);
        px(17 + i * 5, 51, CH0);
      }
      oval(49, 51, 2.0, 1.8, ledBright ? G_HI : G_ON);
      px(49, 51, ledBright ? W : G_ON);
      // Small brass strobe speed knob on front-right deck
      oval(51, 41, 2.8, 1.8, (x, y) => (y < 41 ? BR2 : BR0));
      // Vent louvers on front face
      for (let x = 32; x <= 43; x += 3) line(x, 49, x, 53, CH0, 1);
    }, K);

    // Spinning brass strobe rim platter + black vinyl lacquer master disc!
    part(() => {
      // Heavy aluminum/brass turntable strobe rim beneath disc
      oval(cx, cy + 3.2, 20.5, 11.2, (x, y) => {
        const ang = Math.atan2(y - (cy + 3.2), (x - cx) * 0.55);
        const dot = Math.sin(ang * 16 + rot * 4) > 0.35;
        if (y > cy + 6) return dot ? BR2 : BR0;
        return dot ? BR2 : BR1;
      });

      // Gleaming black master lacquer vinyl disc with rotating specular sheen wedges!
      oval(cx, cy, 19.6, 10.6, (x, y) => {
        const dx = (x - cx) / 19.6, dy = (y - cy) / 10.6;
        const r = Math.hypot(dx, dy);
        if (r > 0.96) return V0;
        const ang = Math.atan2(dy, dx);
        // Rotating dual light reflection wedges so vinyl spin reads unmistakably!
        const w1 = Math.abs(Math.sin(ang - rot));
        const isGlint = w1 < 0.24;
        const isMidGlint = w1 < 0.45;
        // Concentric crisp micro-grooves!
        const groove = Math.floor(r * 18) % 2 === 0;
        if (isGlint && r > 0.38) return groove ? V4 : V3;
        if (isMidGlint && r > 0.38) return groove ? V3 : V2;
        return groove ? V1 : V0;
      });

      // Crisp crimson-red rotating center record label + spinning cream mark!
      oval(cx, cy, 6.8, 3.8, (x, y) => {
        const dx = (x - cx) / 6.8, dy = (y - cy) / 3.8;
        const r = Math.hypot(dx, dy);
        if (r > 0.85) return R0;
        const ang = Math.atan2(dy, dx);
        // Rotating white crescent arc mark printed on label
        const mark = Math.cos(ang - rot) > 0.45 && r > 0.45 && r < 0.78;
        if (mark) return R3;
        return (dy < 0 ? R2 : R1);
      });
      // Center brushed-steel spindle pin
      oval(cx, cy - 0.5, 1.4, 1.1, W);
    }, K);

    // Overhead precision stainless-steel carriage rail bridge + sliding silver cutting head!
    const cutX = Math.round(41 + Math.sin(rot) * 3.8);
    const cutY = 36;
    part(() => {
      // Heavy rear stanchion tower anchored behind deck
      poly([[50, 14], [59, 14], [60, 39], [51, 39]], (x, y) => (x < 54 ? CH3 : CH1));
      poly([[52, 16], [57, 16], [57, 25], [52, 25]], CH0);
      // Twin precision horizontal chrome guide rods extending over vinyl platter
      line(31, 16, 56, 16, CH4, 3);
      line(31, 17, 56, 17, CH1, 1);
      line(31, 22, 56, 22, CH3, 2);
      // Left end support cap
      oval(30, 19, 2.2, 4.2, (x, y) => (x < 30 ? CH4 : CH1));

      // Detailed sliding silver precision cutting head assembly hanging straight over disc!
      poly([[cutX - 4, 13], [cutX + 4, 13], [cutX + 5, 25], [cutX - 5, 25]], (x, y) => {
        if (x < cutX - 1) return CH4;
        if (x < cutX + 2) return CH3;
        return CH1;
      });
      // Copper coil indicator band inside cutting head slot
      line(cutX - 2, 19, cutX + 2, 19, BR2, 2);
      // Articulated gimbal arm dropping cleanly to razor diamond cutting stylus!
      line(cutX, 25, cutX - 2, 34, CH4, 2);
      line(cutX - 2, 34, cutX - 3, cutY, W, 1);
      // Tiny glowing micro-spark/glint racing right off the needle groove contact point!
      px(cutX - 3, cutY, W);
    }, K);

    // Expressive rotating groove glint spark shooting out along fresh carved groove!
    const sparkLen = (f % 6 < 3) ? 2 : 1;
    px(cutX - 3, cutY, W);
    for (let d = 1; d <= sparkLen; d++) {
      px(cutX - 3 - d, cutY, d === 1 ? SPK : W);
      px(cutX - 3 + d, cutY, SPK);
    }
    if (f % 8 < 4) {
      px(cutX - 3, cutY - 1, SPK);
      px(cutX - 3, cutY + 1, SPK);
    }
    // Crisp specular gleam line drifting along vinyl left rim
    if (f % 16 < 8) {
      const gy = 34 + (f % 8);
      if (gy >= 34 && gy <= 40) px(17, gy, V4);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    draw(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vinyl_record_cutter_16bit;
},
function(){
const electric_taiyaki_maker_16bit = (() => {
  // 魚型の電気たい焼きメーカー 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mist = [];
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const R0 = rgb("#59101c");
  const R1 = rgb("#911c2d");
  const R2 = rgb("#cc313c");
  const R3 = rgb("#ed5953");
  const R4 = rgb("#ff9b87");
  const IR0 = rgb("#100e17");
  const IR1 = rgb("#221f2e");
  const IR2 = rgb("#38344a");
  const IR3 = rgb("#55506b");
  const IR4 = rgb("#7d7896");
  const GL0 = rgb("#8f551e");
  const GL1 = rgb("#c98a38");
  const ST0 = rgb("#4c536e");
  const ST1 = rgb("#8a93b0");
  const ST2 = rgb("#ccd4e8");
  const GR0 = rgb("#17592f");
  const GR1 = rgb("#2db356");
  const GR2 = rgb("#75f08f");
  const GR3 = rgb("#dcffe2");
  const MIST = rgb("#f7f9ff");
  const MIST_E = rgb("#827fa3");
  const W = rgb("#ffffff");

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
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(2, Math.floor(lo)); hi = Math.min(N - 3, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(2, Math.round(xs[i])), x1 = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = x0; x <= x1; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry + 0.5); y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.01) continue;
      const sx = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx - 0.5); x <= Math.floor(cx + sx + 0.5); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.45, w * 0.45, c);
    }
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function fishMold(cx, cy, vertical, shimmer) {
    // Crisp unmistakable cast-iron TAIYAKI fish mold silhouette with gleaming beveled rims!
    if (vertical) {
      oval(cx, cy - 1.5, 5.6, 5.2, IR3);
      oval(cx, cy - 1.5, 4.7, 4.3, IR0);
      poly([[cx - 4, cy + 2], [cx + 4, cy + 2], [cx + 6.5, cy + 8], [cx, cy + 5.5], [cx - 6.5, cy + 8]], IR3);
      poly([[cx - 3, cy + 2.5], [cx + 3, cy + 2.5], [cx + 5, cy + 7], [cx, cy + 5], [cx - 5, cy + 7]], IR0);
      // Cute embossed fish eye, curved gill, & glowing iron scale ribs!
      px(cx - 2, cy - 3.5, IR4);
      line(cx - 3.5, cy - 0.5, cx + 3.5, cy - 0.5, shimmer ? IR4 : IR3, 1);
      line(cx - 2.5, cy + 1.5, cx + 2.5, cy + 1.5, IR2, 1);
      line(cx - 4.5, cy - 4.5, cx - 1.5, cy - 6.5, IR4, 1);
    } else {
      oval(cx, cy - 0.5, 6.6, 4.0, IR3);
      oval(cx, cy - 0.5, 5.5, 3.1, IR0);
      poly([[cx - 4, cy + 1.5], [cx + 4, cy + 1.5], [cx + 6.8, cy + 6.8], [cx, cy + 4.8], [cx - 6.8, cy + 6.8]], IR3);
      poly([[cx - 3, cy + 2], [cx + 3, cy + 2], [cx + 5.2, cy + 5.8], [cx, cy + 4], [cx - 5.2, cy + 5.8]], IR0);
      // Subtle warm golden toasted oil edge glint peeking inside seasoned iron!
      line(cx - 5, cy - 1.5, cx - 1.5, cy - 3, GL1, 1);
      px(cx + 3, cy - 2, GL0);
      px(cx - 2, cy - 2, shimmer ? GL1 : IR4);
      line(cx - 3.5, cy - 0.2, cx + 3.5, cy - 0.2, shimmer ? IR4 : IR3, 1);
      line(cx - 2.5, cy + 1.6, cx + 2.5, cy + 1.6, IR2, 1);
    }
  }
  function steam(x, y0, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const p = (k - Math.floor(f * 0.5) + seed * 7 + 96) % 14;
      if (p >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.45 - f * Math.PI / 12 + seed * 2) * 1.9);
      const sy = y0 - k;
      if (sx > 3 && sy > 3 && sx < N - 4 && sy < N - 4) {
        mist.push([sx, sy]);
        if (k < h - 5 && p > 1 && p < 7) mist.push([sx + 1, sy]);
      }
    }
  }

  function draw(f) {
    const a = f / 48 * Math.PI * 2;
    const lampGlow = (Math.sin(a * 2) + 1) * 0.5;
    const shim = (f % 16 < 5);

    // Upper opened retro-red clamshell lid tilted boldly backward (~70°)
    part(() => {
      // Rounded thick red outer shell rim
      poly([[15, 11], [53, 11], [57, 15], [56, 33], [12, 33], [11, 15]], (x, y) => {
        if (y < 14) return R4;
        if (x < 24) return R3;
        if (y > 29) return R1;
        return R2;
      });
      // Glossy enameled highlight strip along upper rounded lid edge
      line(16, 12, 34, 12, W, 1);
      line(13, 14, 15, 12, R4, 1);
      // Small arched top handle tab peeking at apex
      poly([[26, 8], [42, 8], [44, 12], [24, 12]], (x, y) => (y < 10 ? R3 : R1));
      line(27, 9, 36, 9, R4, 1);

      // Upper black cast-iron twin fish mold plate!
      poly([[15, 15], [53, 15], [53, 31], [15, 31]], (x, y) => {
        if (y === 15 || x === 15) return IR3;
        return (x + y) % 5 === 0 ? IR2 : IR1;
      });
      // Two crisp recessed vertical fish cavities side-by-side!
      fishMold(25, 22, true, shim);
      fishMold(43, 22, true, !shim);
    }, K);

    // Sturdy gleaming silver rear clamshell hinge bar connecting upper & lower halves
    part(() => {
      poly([[17, 31], [51, 31], [52, 35], [16, 35]], (x, y) => (y < 33 ? ST2 : ST0));
      line(20, 32, 48, 32, W, 1);
      px(21, 33, ST1); px(47, 33, ST1);
    }, K);

    // Lower rounded-square retro-red body resting firmly in 3/4 view!
    part(() => {
      // Thick lower enameled red side skirt + chunky front feet
      poly([[7, 46], [61, 46], [58, 59], [10, 59]], (x, y) => {
        if (y > 55) return R0;
        if (x < 22) return R3;
        if (x > 48) return R1;
        return R2;
      });
      oval(14, 59, 3.0, 1.8, IR1);
      oval(54, 59, 3.0, 1.8, IR1);

      // Top red surround lip deck
      poly([[11, 34], [57, 34], [61, 48], [7, 48]], (x, y) => {
        if (x < 20) return R4;
        if (y < 39) return R3;
        return R2;
      });

      // Lower black cast-iron twin fish mold plate!
      poly([[13, 35], [55, 35], [57, 46], [11, 46]], (x, y) => {
        if (y === 35 || x === 13) return IR4;
        return (x + y) % 5 === 0 ? IR2 : IR1;
      });
      // Center raised divider rib between the two fish molds
      line(34, 36, 34, 45, IR3, 1);
      // Twin crisp taiyaki fish molds side by side!
      fishMold(24, 39.5, false, shim);
      fishMold(44, 39.5, false, !shim);

      // Chunky front chrome latch handle sticking forward cleanly!
      poly([[26, 48], [42, 48], [43, 53], [25, 53]], (x, y) => (y < 50 ? ST2 : ST0));
      line(27, 49, 38, 49, W, 1);

      // Crisp emerald-green power/ready indicator lamp glowing warmly on front right!
      oval(49, 53, 3.2, 2.8, lampGlow > 0.45 ? GR1 : GR0);
      oval(49, 53, 2.1, 1.9, lampGlow > 0.55 ? GR3 : GR2);
      px(48, 52, W);
      // Tiny standby red power dot beside it
      oval(19, 53, 1.8, 1.8, R0);
      px(18.5, 52.5, R4);

      // Front glossy red curved specular highlight streak
      line(10, 49, 17, 49, R4, 1);
      px(11, 50, W);
    }, K);

    // Rising aromatic white steam curls lifting lazily off the hot twin iron fish molds!
    steam(23, 37, 15, f, 0);
    steam(35, 36, 17, f, 1);
    steam(46, 37, 14, f, 2);

    // Soft bright halo sparkle pulsing right off the green indicator lamp
    if (lampGlow > 0.72) {
      px(49, 49, GR3); px(49, 57, GR2); px(45, 53, GR2); px(53, 53, GR2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0;
    draw(f);
    // Composite outlined soft white steam above iron plates!
    for (const [mx, my] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = mx + dx, ny = my + dy;
        if (nx >= 2 && ny >= 2 && nx < N - 2 && ny < N - 2 && !main[ny * N + nx]) {
          main[ny * N + nx] = MIST_E;
        }
      }
    }
    for (const [mx, my] of mist) {
      if (mx >= 2 && my >= 2 && mx < N - 2 && my < N - 2) main[my * N + mx] = MIST;
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_taiyaki_maker_16bit;
},
function(){
const gymnastic_clubs_juggle_16bit = (() => {
  // 新体操の華麗な二本クラブ 12fps・48コマ
  const N = 68;
  const K = "#251728";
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
  const CK = rgb(K);
  const PINK = ["#6e1545", "#ab2063", "#e63c88", "#ff7ab5", "#ffc2de"].map(rgb);
  const WHT = ["#6c7399", "#a3abc9", "#d6dcf0", "#eef1fb", "#fffefd"].map(rgb);
  const GOLD = ["#7a4112", "#c47c1c", "#f5be45", "#fff0a8"].map(rgb);
  const SPARK = [rgb("#ffe66d"), rgb("#ff85c0"), rgb("#fffefd")];
  const TRAIL_P = rgb("#f26fa8");
  const TRAIL_W = rgb("#9ea9d4");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = CK) {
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
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    const i = Math.floor(Math.max(0, Math.min(0.999, l)) * ramp.length);
    return ramp[i];
  }
  function clubRadius(s) {
    // Bold, graceful rhythmic-gymnastics club silhouette
    if (s < -0.80) return 2.9 * Math.sqrt(Math.max(0.08, 1 - Math.pow((s + 0.85) / 0.16, 2)));
    if (s < -0.52) return 1.65 + (s + 0.80) * 0.65;
    if (s < 0.04) return 1.85 + (s + 0.52) * 1.45;
    if (s < 0.62) return 2.65 + Math.pow((s - 0.04) / 0.58, 1.25) * 3.35;
    if (s < 0.88) return 6.0 - Math.pow((s - 0.62) / 0.26, 2) * 2.0;
    return 4.0 * Math.sqrt(Math.max(0.06, 1 - Math.pow((s - 0.88) / 0.13, 2)));
  }
  function drawClub(cx, cy, ang, len, primary, secondary, spinPhase) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = len + 8;
    const x0 = Math.max(2, Math.floor(cx - R)), x1 = Math.min(N - 3, Math.ceil(cx + R));
    const y0 = Math.max(2, Math.floor(cy - R)), y1 = Math.min(N - 3, Math.ceil(cy + R));
    part(() => {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx, dy = y - cy;
          const along = dx * ca + dy * sa;
          const s = along / len;
          if (s < -1.0 || s > 1.0) continue;
          const perp = -dx * sa + dy * ca;
          const rad = clubRadius(s);
          if (Math.abs(perp) > rad) continue;
          const nx = -sa * (perp / (rad || 1));
          const ny = ca * (perp / (rad || 1));
          const nz = Math.sqrt(Math.max(0, 1 - (perp * perp) / (rad * rad + 0.01)));
          const lit = 0.22 + 0.8 * Math.max(0, -0.5 * nx - 0.58 * ny + 0.64 * nz);

          let ramp = primary;
          if (s > -0.80 && s < -0.70) ramp = GOLD;
          else if (s > 0.02 && s < 0.14) ramp = GOLD;
          else if (s > 0.34 && s < 0.46) ramp = secondary;
          else if (s > 0.58 && s < 0.67) ramp = GOLD;
          else if (s > 0.83) ramp = secondary;
          else if (s > -0.52 && s < 0.02) ramp = secondary;
          const band = Math.abs(Math.sin(s * 4.5 + perp * 0.22 - spinPhase));
          let col = pick(ramp, lit);
          if (s > 0.14 && s < 0.83 && lit > 0.66 && band > 0.9) col = WHT[4];
          else if (s > 0.46 && s < 0.58 && lit > 0.72 && perp < -0.5) col = WHT[4];
          px(x, y, col);
        }
      }
      const hx = cx + ca * (len * 0.72) + sa * 1.6;
      const hy = cy + sa * (len * 0.72) - ca * 1.6;
      px(hx, hy, WHT[4]);
      px(hx + 1, hy, WHT[4]);
      px(cx - ca * (len * 0.86), cy - sa * (len * 0.86), WHT[4]);
    });
  }
  function star(x, y, r, col) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, SPARK[2]);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? col : SPARK[2];
        px(x - k, y, c); px(x + k, y, c);
        px(x, y - k, c); px(x, y + k, c);
      }
    }, CK);
  }
  function arcTrail(cx, cy, rx, ry, a0, a1, col) {
    const steps = 18;
    for (let i = 0; i <= steps; i++) {
      if (i % 3 === 2) continue;
      const a = a0 + (a1 - a0) * (i / steps);
      const x = Math.round(cx + Math.cos(a) * rx);
      const y = Math.round(cy + Math.sin(a) * ry);
      if (x >= 4 && y >= 4 && x <= N - 5 && y <= N - 5 && !main[y * N + x]) {
        main[y * N + x] = col;
        if (i % 4 === 0) main[y * N + x + 1] = SPARK[2];
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48 * Math.PI * 2;
    main.fill(0);

    arcTrail(34, 34, 24, 19, t - 2.3, t - 0.9, TRAIL_P);
    arcTrail(34, 34, 22, 20, -t + 0.7, -t + 2.1, TRAIL_W);

    const bx1Pos = 35 + Math.cos(t) * 2.4;
    const by1Pos = 34 - Math.sin(t * 2) * 2.6;
    const bx2Pos = 33 - Math.cos(t) * 2.4;
    const by2Pos = 34 + Math.sin(t * 2) * 2.6;
    drawClub(bx1Pos, by1Pos, -Math.PI * 0.74 + t, 23.0, WHT, PINK, t * 2);
    drawClub(bx2Pos, by2Pos, -Math.PI * 0.26 - t, 23.0, PINK, WHT, -t * 2);

    const s1 = [0, 1, 2, 3, 2, 1, 0, -1][((f + 2) % 24) < 8 ? ((f + 2) % 24) : 7];
    const s2 = [0, 1, 2, 3, 2, 1, 0, -1][((f + 14) % 24) < 8 ? ((f + 14) % 24) : 7];
    const s3 = [0, 1, 2, 2, 1, 0, -1][((f + 9) % 24) < 7 ? ((f + 9) % 24) : 6];
    star(14, 15, s1, SPARK[0]);
    star(54, 17, s2, SPARK[1]);
    star(52, 53, s3, SPARK[0]);
    star(16, 51, s1 - 1, SPARK[1]);

    const dOff = Math.round(Math.sin(t) * 2);
    px(34, 10 + (dOff > 0 ? 1 : 0), SPARK[0]);
    px(34, 57 - (dOff > 0 ? 1 : 0), SPARK[1]);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gymnastic_clubs_juggle_16bit;
}
]);
