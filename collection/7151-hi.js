window.pixelBatch("7151-hi",[
function(){
const automatic_page_turner_hi = (() => {
  // 楽譜をめくる足踏みペダル機器　12fps・48コマ
  const N = 164;
  const P = 48;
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
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const BODY = R("#0e0f17", "#181a26", "#232638", "#30344c", "#404563", "#545b80", "#6f779e", "#949cc2");
  const PAD = R("#141724", "#1f2336", "#2d334d", "#3d4566", "#505a82", "#6975a3", "#8d9ac7");
  const ARROW = R("#47516e", "#7684a8", "#aab8db", "#e3ebff");
  const LED = R("#092b66", "#1151bd", "#1f7fff", "#52bfff", "#9ee7ff", "#e0faff", "#ffffff");
  const OUT_D = rgb("#0d0c14");
  const SHADOW = rgb("#1a1624");
  const WHITE = rgb("#ffffff");

  function pick(ramp, v, x, y, d = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function rrect(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
        const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
        if (dx * dx + dy * dy <= r * r + 0.6) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(draw, outCol = OUT_D, thick = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(4, by0 - thick); y <= Math.min(N - 5, by1 + thick); y++) {
      for (let x = Math.max(4, bx0 - thick); x <= Math.min(N - 5, bx1 + thick); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = 0;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = k; break; }
        }
        if (hit && outCol) main[i] = outCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pulse(t, start, dur) {
    if (t < start || t >= start + dur) return 0;
    return Math.sin(((t - start) / dur) * Math.PI);
  }

  // Pre-render the matte-black dual pedal base chassis & mounting wells once!
  const staticBuf = new Uint32Array(N * N);
  {
    main.fill(0);
    part(() => { rrect(20, 124, 144, 141, 10, SHADOW); }, 0, 0);

    part(() => {
      // Thick lower rubberized skirt base
      rrect(16, 86, 148, 134, 14, (x, y) => {
        const tex = (hash2(x >> 1, y >> 1) - 0.5) * 0.04;
        let l = 0.28 - (y - 86) * 0.004 - (x - 16) * 0.001 + tex;
        if (y >= 126) l -= 0.14;
        if (x < 34) l += 0.08;
        return pick(BODY, l, x, y, 0.38);
      });
      // Elevated beveled top deck plate
      rrect(16, 58, 148, 117, 14, (x, y) => {
        const tex = (hash2(x, y) - 0.5) * 0.028;
        let l = 0.44 - (y - 58) * 0.0035 - (x - 82) * 0.0015 + tex;
        if (y <= 60) l = 0.98 - (x - 16) * 0.0022;
        else if (y <= 64) l += 0.24;
        else if (y >= 112) l -= 0.18;
        return pick(BODY, l, x, y, 0.38);
      });
      // Side anti-slip rubber bumper grip grooves
      for (const sx of [18, 142]) {
        for (let gy = 95; gy <= 115; gy += 5) {
          rect(sx, gy, 4, 2, BODY[0]);
        }
      }
      // Recessed mounting wells under left and right pedals
      rrect(25, 69, 68, 109, 7, BODY[0]);
      rrect(96, 69, 139, 109, 7, BODY[0]);
    }, OUT_D, 2);

    staticBuf.set(main);
  }

  function art(t) {
    main.set(staticBuf);

    const leftPress = pulse(t, 4, 12);
    const rightPress = pulse(t, 28, 12);
    const lShift = Math.round(leftPress * 5.8);
    const rShift = Math.round(rightPress * 5.8);
    const ledBurst = Math.max(leftPress, rightPress);

    // 1. Left & right sculpted rocker foot pedals with knurled grip ribs & chevron page arrows
    function drawPedal(x0, x1, pressAmt, shiftY, isLeft) {
      part(() => {
        const topY = 64 + shiftY;
        const botY = 104 + shiftY;
        // Front vertical thickness lip shrinking nicely when depressed
        rrect(x0, topY, x1, botY + 5 - Math.round(pressAmt * 3), 7, (x, y) => {
          return pick(PAD, 0.16 - (x - x0) * 0.002, x, y, 0.25);
        });
        // Sloped top ergonomic rubber tread pad
        rrect(x0, topY, x1, botY, 7, (x, y) => {
          const tex = (hash2(x, y) - 0.5) * 0.035;
          let l = (pressAmt > 0.35 ? 0.34 : 0.48) - (y - topY) * 0.003 - (x - x0) * 0.0025 + tex;
          if (y <= topY + 2) l += pressAmt > 0.35 ? 0.10 : 0.34;
          else if (y <= topY + 4) l += 0.14;
          // Raised horizontal anti-slip rubber grip ribs top & bottom
          const ry = y - topY;
          if ((ry === 8 || ry === 12 || ry === 28 || ry === 32) && x >= x0 + 6 && x <= x1 - 6) {
            l += 0.22;
          } else if ((ry === 9 || ry === 13 || ry === 29 || ry === 33) && x >= x0 + 6 && x <= x1 - 6) {
            l -= 0.24;
          }
          // Subtle blue LED bounce sheen on inner edge when glowing!
          if (ledBurst > 0.25) {
            const innerDist = isLeft ? (x1 - x) : (x - x0);
            if (innerDist < 7) l += (1 - innerDist / 7) * 0.18 * ledBurst;
          }
          return pick(PAD, l, x, y, 0.35);
        });
        // Embossed page-turn chevron arrow icon (no text!)
        const mx = Math.round((x0 + x1) * 0.5);
        const my = Math.round((topY + botY) * 0.5);
        const dir = isLeft ? -1 : 1;
        const lit = pressAmt > 0.32;
        const colMain = lit ? WHITE : ARROW[2];
        const colEdge = lit ? LED[3] : ARROW[0];
        for (let k = -6; k <= 6; k++) {
          const ax = mx + dir * (6 - Math.abs(k));
          px(ax, my + k, colMain);
          px(ax - dir, my + k, colMain);
          px(ax - dir * 2, my + k, colEdge);
          px(ax - dir * 3, my + k, colEdge);
        }
      }, OUT_D, 2);
    }
    drawPedal(26, 67, leftPress, lShift, true);
    drawPedal(97, 138, rightPress, rShift, false);

    // 2. Center recessed indicator bezel with glowing cobalt/cyan wireless LED lens dome
    part(() => {
      rrect(73, 73, 91, 105, 5, (x, y) => pick(BODY, 0.14 - (y - 73) * 0.003, x, y, 0.25));
      rect(76, 75, 12, 2, BODY[5]);
      // Soft glowing blue halo painted onto recessed bezel around LED
      const lx = 82, ly = 87;
      for (let dy = -9; dy <= 9; dy++) for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 8.2 && d > 4.6) {
          const g = (1 - (d - 4.6) / 3.6) * (0.28 + ledBurst * 0.65);
          if (bayer(lx + dx, ly + dy) < g) px(lx + dx, ly + dy, LED[ledBurst > 0.3 ? 2 : 0]);
        }
      }
      // Glossy domed LED lens
      for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.8) {
          let v = 0.45 + ledBurst * 0.42 - d * 0.10 + (t % 24 < 12 ? 0.10 : 0);
          if (dx < 0 && dy < 0 && d < 2.6) v = 1.0;
          px(lx + dx, ly + dy, pick(LED, v, lx + dx, ly + dy, 0.25));
        }
      }
      // Lower brushed aluminum mode indicator stud
      rect(79, 98, 6, 3, (x, y) => pick(ARROW, y === 98 ? 0.72 : 0.25, x, y, 0.2));
    }, OUT_D, 2);

    // 3. Expanding cyan Bluetooth wireless radio-wave arcs radiating upward on click!
    function drawArc(radius, colOuter, colInner, sparkle) {
      const cx = 82, cy = 62;
      const steps = Math.max(20, Math.round(radius * 2.5));
      for (let i = 0; i <= steps; i++) {
        const a = -Math.PI * 0.79 + (i / steps) * (Math.PI * 0.58);
        const wx = Math.round(cx + Math.cos(a) * radius);
        const wy = Math.round(cy + Math.sin(a) * radius);
        if (wx < 12 || wx > N - 13 || wy < 12) continue;
        px(wx, wy, sparkle && (i % 4 === 0) ? WHITE : colInner);
        px(wx, wy - 1, colOuter);
        if (radius > 20) px(wx, wy + 1, colOuter);
      }
    }

    const wL = (t >= 5 && t < 20) ? (t - 5) / 15 : -1;
    const wR = (t >= 29 && t < 44) ? (t - 29) / 15 : -1;
    const wP = wL >= 0 ? wL : wR;
    if (wP >= 0) {
      part(() => {
        const r1 = 13 + wP * 33;
        const r2 = r1 - 13;
        if (r1 <= 46) drawArc(r1, LED[1], wP < 0.6 ? LED[4] : LED[3], wP < 0.45);
        if (r2 >= 11 && r2 <= 38) drawArc(r2, LED[2], LED[5], true);
      }, 0, 0);
      // Floating directional page-turn pulse chevron above active pedal
      if (wP < 0.82) {
        const sx = wL >= 0 ? 46 : 118;
        const sy = Math.round(48 - wP * 14);
        const d = wL >= 0 ? -1 : 1;
        part(() => {
          for (let k = -4; k <= 4; k++) {
            px(sx + d * (4 - Math.abs(k)), sy + k, WHITE);
            px(sx + d * (3 - Math.abs(k)), sy + k, LED[4]);
          }
        }, LED[0], 1);
      }
    } else {
      const idle = Math.sin(t / P * Math.PI * 4 + 0.8);
      if (idle > 0.08) {
        part(() => { drawArc(13, LED[1], LED[3], false); }, 0, 0);
      }
      if (idle > 0.55) {
        part(() => { drawArc(23, LED[0], LED[2], false); }, 0, 0);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return automatic_page_turner_hi;
},
function(){
const salted_lychee_cooler_hi = (() => {
  // 白い果肉入りの塩ライチドリンク　12fps・48コマ
  const N = 164;
  const P = 48;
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
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const GLASS = R("#385473", "#52769c", "#749ec2", "#9ec4e0", "#c9e4f5", "#ebf7ff", "#ffffff");
  const JUICE = R("#769cbd", "#92b5d4", "#b2cee6", "#cfe3f2", "#e6f1fa", "#f5fafe");
  const LYCHEE = R("#8e80a8", "#b3a6c9", "#d4cbe3", "#ebe6f2", "#faf7ff", "#ffffff");
  const BLUSH = rgb("#e3c0d0");
  const ICE = R("#4d91bd", "#75bae0", "#a6dcf5", "#d9f4ff", "#ffffff");
  const MINT = R("#144522", "#226b34", "#389444", "#5ec454", "#98eb75", "#d4ffa8");
  const SALT = R("#c4dced", "#e6f3fc", "#ffffff");
  const OUT_G = rgb("#1f3045");
  const OUT_M = rgb("#153821");
  const SHADOW = rgb("#1f1e2e");
  const WHITE = rgb("#ffffff");

  function pick(ramp, v, x, y, d = 0.42) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, outCol = OUT_G, thick = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(4, by0 - thick); y <= Math.min(N - 5, by1 + thick); y++) {
      for (let x = Math.max(4, bx0 - thick); x <= Math.min(N - 5, bx1 + thick); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = 0;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = k; break; }
        }
        if (hit && outCol) main[i] = outCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r, c1, c2) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r >> 1) ? c2 : c1;
      px(cx + i, cy, c); px(cx, cy + i, c);
    }
  }

  function art(t) {
    const ph = t / P * Math.PI * 2;
    const cx = 82;
    const bob1 = Math.sin(ph) * 2.6;
    const bob2 = Math.sin(ph + 2.2) * 2.2;
    const tilt = Math.sin(ph) * 1.4;

    function halfW(y) {
      const v = (y - 54) / 84;
      return 45.2 - Math.pow(Math.max(0, v), 0.92) * 10.2;
    }

    // 1. Opaque cool ground shadow under heavy crystal tumbler
    part(() => {
      for (let y = 136; y <= 148; y++) {
        for (let x = 40; x <= 124; x++) {
          const u = (x - cx) / 40.5, v = (y - 142.0) / 5.6;
          if (u * u + v * v <= 1) px(x, y, SHADOW);
        }
      }
    }, 0, 0);

    // 2. Tapered short crystal tumbler glass, milky salted lychee juice, ice cubes & peeled lychees
    part(() => {
      // Back interior glass rim ellipse
      for (let y = 41; y <= 65; y++) {
        for (let x = 36; x <= 128; x++) {
          const u = (x - cx) / 44.8, v = (y - 53.0) / 10.0;
          if (u * u + v * v <= 1) {
            px(x, y, pick(GLASS, 0.34 + (v + 1) * 0.22 - u * 0.12, x, y, 0.35));
          }
        }
      }

      // Glass body + liquid + heavy refractive crystal base
      for (let y = 52; y <= 138; y++) {
        const hw = halfW(y);
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          if (y > 128 && y > 130.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 8.0) continue;
          const ov = (y - 53.0) / 10.0;
          if (y < 54 && u * u + ov * ov > 1) continue;

          const liquidY = 66.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.2 + u * tilt;
          const isSideGlass = Math.abs(u) > 0.855;
          const isHeavyBase = y >= 120.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.4;

          if (isHeavyBase) {
            let gl = 0.56 - Math.abs(u) * 0.22 - (y - 120) * 0.025;
            if (Math.abs(u) > 0.62) gl += 0.18;
            if (y >= 123 && y <= 125 && Math.abs(u) < 0.72) gl = 0.94;
            if (y >= 127 && y <= 129 && Math.abs(u + 0.12) < 0.34) gl = 0.88;
            px(x, y, pick(GLASS, gl, x, y, 0.35));
            continue;
          }
          if (isSideGlass) {
            const gl = u < 0 ? 0.78 - (Math.abs(u) - 0.855) * 1.4 : 0.38 - (Math.abs(u) - 0.855) * 0.8;
            px(x, y, pick(GLASS, gl, x, y, 0.35));
            continue;
          }
          if (y < liquidY) {
            px(x, y, pick(GLASS, u < -0.45 ? 0.78 : 0.56, x, y, 0.3));
          } else {
            const depth = clamp((y - liquidY) / 56, 0, 1);
            let jl = 0.92 - depth * 0.72 - u * 0.10;
            if (y < liquidY + 3.0) jl = 1.0;
            if (Math.abs(u) > 0.78) jl = u < 0 ? 0.95 : 0.22;
            px(x, y, pick(JUICE, jl, x, y, 0.48));
          }
        }
      }

      // Soft bright meniscus surface ellipse inside open rim
      for (let y = 58; y <= 76; y++) {
        for (let x = 42; x <= 122; x++) {
          const u = (x - cx) / 38.2, v = (y - (66.5 + u * tilt)) / 7.8;
          const d2 = u * u + v * v;
          if (d2 <= 1) px(x, y, d2 > 0.76 ? WHITE : pick(JUICE, 0.90 - d2 * 0.22, x, y, 0.3));
        }
      }

      // Sculpted translucent chamfered aqua ice cubes bobbing at top!
      function iceCube(ix, iy, sz) {
        const x0 = Math.round(ix - sz), y0 = Math.round(iy - sz);
        const s = sz * 2;
        for (let dy = 0; dy < s; dy++) {
          for (let dx = 0; dx < s; dx++) {
            const corner = (dx + dy < 2) || (s - 1 - dx + dy < 2) || (dx + s - 1 - dy < 2) || (2 * s - 2 - dx - dy < 2);
            if (corner) continue;
            let v = 0.48 - (dx / s) * 0.26 - (dy / s) * 0.26;
            if (dx <= 1 || dy <= 1) v = 0.98;
            else if (dx >= s - 3 || dy >= s - 3) v = 0.08;
            // Subtle crisp internal refraction fracture line
            if (Math.abs(dx - dy - 2) === 0 && dx > 3 && dx < s - 4) v += 0.28;
            px(x0 + dx, y0 + dy, pick(ICE, v, x0 + dx, y0 + dy, 0.32));
          }
        }
      }
      iceCube(63, 70 + bob1, 12);
      iceCube(101, 82 + bob2, 10);

      // Two plump pearl-cream peeled lychee fruits (juicy blush + shallow dimple!)
      function lychee(lx, ly, r) {
        for (let y = Math.floor(ly - r); y <= Math.ceil(ly + r); y++) {
          for (let x = Math.floor(lx - r); x <= Math.ceil(lx + r); x++) {
            const u = (x - lx) / r, v = (y - ly) / r;
            const d2 = u * u + v * v;
            if (d2 > 1) continue;
            const z = Math.sqrt(1 - d2);
            let l = 0.22 + 0.78 * Math.max(0, -0.35 * u - 0.50 * v + 0.72 * z);
            let col = pick(LYCHEE, l, x, y, 0.38);
            // Soft rosy pearl glow inside translucent peeled flesh
            if (v > 0.12 && u > -0.15 && d2 < 0.76 && d2 > 0.20 && bayer(x, y) > 0.38) col = BLUSH;
            if (d2 > 0.82) col = LYCHEE[0];
            // Soft shallow stem dimple (never a dark pupil dot!)
            if (Math.hypot(u - 0.34, v + 0.26) < 0.23) col = LYCHEE[1];
            if (Math.hypot(u + 0.34, v + 0.34) < 0.22) col = WHITE;
            px(x, y, col);
          }
        }
      }
      lychee(79, 95 - bob1 * 0.6, 14.0);
      lychee(95, 112 + bob2 * 0.5, 11.8);

      // Crisp crystal glass front rim arc + sparkling sea-salt frosting crust!
      for (let x = 37; x <= 127; x++) {
        const u = (x - cx) / 45.2;
        if (Math.abs(u) > 1) continue;
        const drop = Math.sqrt(1 - u * u) * 9.2;
        px(x, 53 + drop, u < 0.25 ? WHITE : GLASS[5]);
        px(x, 54.5 + drop, GLASS[4]);
        px(x, 56 + drop, GLASS[2]);
        px(x, 53 - drop * 0.9, GLASS[4]);
        // Sea-salt rim frosting tucked naturally along upper-left glass rim
        if (x >= 39 && x <= 74) {
          const h = ((x * 7) % 4);
          for (let k = 0; k <= h; k++) {
            px(x, 52 + drop - k, k === 0 ? SALT[2] : (x + k) % 2 === 0 ? SALT[1] : SALT[0]);
          }
        }
      }

      // Crisp tall vertical glass reflection ribbons
      for (let y = 63; y <= 122; y++) {
        const hx = Math.round(cx - halfW(y) + 6.0);
        px(hx, y, WHITE);
        px(hx + 1, y, y > 70 && y < 114 ? WHITE : GLASS[5]);
        px(hx + 2, y, GLASS[4]);
        if (y % 2 === 0) {
          const rx = Math.round(cx + halfW(y) - 5.5);
          px(rx, y, GLASS[5]);
        }
      }
    }, OUT_G, 2);

    // 3. Separate lush two-leaf fresh mint sprig perched atop upper-right rim!
    const sway = Math.sin(ph + 0.5) * 1.6;
    part(() => {
      // Curved fresh green stem anchored behind ice
      for (let i = 0; i <= 14; i++) {
        px(88 + i * 0.35, 53 - i * 0.7, i < 5 ? MINT[0] : MINT[1]);
        px(89 + i * 0.35, 53 - i * 0.7, MINT[2]);
      }
      function mintLeaf(sx, sy, angle, len, wid) {
        const ca = Math.cos(angle), sa = Math.sin(angle);
        for (let i = 0; i <= len; i++) {
          const u = i / len;
          // Crisp serrated mint leaf silhouette edge
          const ser = (i % 5 < 2) ? 1.0 : 0.88;
          const half = Math.sin(Math.pow(u, 0.76) * Math.PI) * wid * ser;
          for (let j = -Math.ceil(half); j <= Math.ceil(half); j++) {
            const lx = sx + ca * i - sa * j;
            const ly = sy + sa * i + ca * j;
            let v;
            if (Math.abs(j) < 0.7 && u < 0.82) v = 0.94;
            else if (j < 0) v = 0.72 - u * 0.16;
            else v = 0.42 - u * 0.22;
            // Delicate diagonal side veins
            if (Math.abs(j) > 1.2 && (i + Math.round(Math.abs(j) * 1.6)) % 6 === 0) v += 0.14;
            px(lx, ly, pick(MINT, v, lx, ly, 0.25));
          }
        }
      }
      mintLeaf(93, 45 + sway * 0.4, -0.34 + sway * 0.03, 33, 9.2);
      mintLeaf(90, 45 + sway * 0.4, -2.18 + sway * 0.03, 31, 8.6);
    }, OUT_M, 2);

    // 4. Rolling chilled 3D condensation droplets glistening outside tumbler wall
    cur = main;
    const d1y = 78 + ((t * 1.1) % 36);
    const d2y = 86 + (((t + 22) * 0.95) % 32);
    const drops = [
      [47, Math.min(118, d1y), 2.4],
      [110, Math.min(120, d2y), 2.2],
      [63, 108, 2.0],
      [104, 75, 1.9],
      [53, 94, 1.7]
    ];
    for (const [dx, dy, r] of drops) {
      for (let oy = -2; oy <= 3; oy++) for (let ox = -2; ox <= 2; ox++) {
        const d = Math.hypot(ox, oy * 0.8);
        if (d <= r) {
          px(dx + ox, dy + oy, oy < 0 && ox <= 0 ? WHITE : oy > 1 ? GLASS[0] : GLASS[4]);
        }
      }
    }

    // 5. Crisp frosty shimmer stars twinkling around glass
    const s1 = Math.sin(ph * 2);
    if (s1 > 0.15) star(32, 70, s1 > 0.65 ? 6 : 4, GLASS[4], WHITE);
    const s2 = Math.sin(ph * 2 + 2.2);
    if (s2 > 0.2) star(128, 99, s2 > 0.7 ? 5 : 3, ICE[2], WHITE);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return salted_lychee_cooler_hi;
},
function(){
const tram_overhead_catenary_hi = (() => {
  // 路面電車を支える装飾架線柱　12fps・48コマ
  const N = 164;
  const P = 48;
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
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const IRON = R("#0b1f18", "#123026", "#1b4536", "#275e4a", "#377860", "#4f967a", "#71b89a", "#9ed6bd");
  const BRASS = R("#593e10", "#8c641d", "#bf8d2e", "#ebbc4b", "#ffe382", "#fff8c4");
  const PORC = R("#5e6d82", "#8797ad", "#b4c3d6", "#dde6f2", "#f5f9ff", "#ffffff");
  const WIRE_D = rgb("#1f2233");
  const WIRE_L = rgb("#4c5370");
  const SPARK = R("#0e54d6", "#1f8bff", "#5eccff", "#b8f2ff", "#ffffff");
  const OUT_D = rgb("#0d1c16");
  const SHADOW = rgb("#1d1a24");
  const WHITE = rgb("#ffffff");

  function pick(ramp, v, x, y, d = 0.38) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(x + dx, y + dy, c);
      }
    }
  }
  function part(draw, outCol = OUT_D, thick = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(4, by0 - thick); y <= Math.min(N - 5, by1 + thick); y++) {
      for (let x = Math.max(4, bx0 - thick); x <= Math.min(N - 5, bx1 + thick); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = 0;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = k; break; }
        }
        if (hit && outCol) main[i] = outCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r, c1, c2) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r >> 1) ? c2 : c1;
      px(cx + i, cy, c); px(cx, cy + i, c);
    }
  }

  // Pre-render the entire classical cast-iron arch catenary pole, insulators & wires once!
  const cx = 82;
  const wireY = 70;
  const staticBuf = new Uint32Array(N * N);
  {
    main.fill(0);
    // Ground contact shadow beneath ornate cast-iron plinth
    part(() => {
      for (let y = 141; y <= 148; y++) for (let x = 56; x <= 108; x++) {
        const u = (x - cx) / 25, v = (y - 144.5) / 3.4;
        if (u * u + v * v <= 1) px(x, y, SHADOW);
      }
    }, 0, 0);

    // Taut steel overhead catenary cables (spans 12..152 nicely within canvas margins!)
    part(() => {
      line(12, wireY, 152, wireY, WIRE_D, 1);
      line(12, wireY - 1, 152, wireY - 1, WIRE_L, 1);
      line(12, wireY + 1, 152, wireY + 1, WIRE_D, 1);
      // Gently sagging upper messenger wire anchored to arm tips & central post
      for (let x = 12; x <= 152; x++) {
        const seg = x < cx ? (x - 24) / (cx - 24) : (x - cx) / (140 - cx);
        const sag = (1 - clamp(seg * 2 - 1, -1.15, 1.15) ** 2) * 7.2;
        const my = Math.round(44 + sag);
        px(x, my, WIRE_D);
        px(x, my - 1, WIRE_L);
      }
      // Vertical steel dropper hanger clips connecting messenger wire to contact wire
      for (const hx of [39, 59, 105, 125]) {
        const seg = hx < cx ? (hx - 24) / (cx - 24) : (hx - cx) / (140 - cx);
        const sag = (1 - (seg * 2 - 1) ** 2) * 7.2;
        line(hx, Math.round(44 + sag), hx, wireY - 1, WIRE_L, 1);
        px(hx, wireY - 2, BRASS[3]);
      }
    }, 0, 0);

    // Classical fluted deep-green cast-iron pole + symmetrical sweeping arch bracket arms
    part(() => {
      // Fluted stepped cast-iron pedestal plinth
      rect(62, 134, 40, 9, (x, y) => {
        const flute = Math.sin((x - 62) * 0.85) * 0.10;
        return pick(IRON, 0.56 - (x - 62) * 0.013 + flute - (y - 134) * 0.015, x, y, 0.3);
      });
      rect(67, 121, 30, 13, (x, y) => {
        const flute = Math.sin((x - 67) * 0.9) * 0.10;
        return pick(IRON, 0.58 - (x - 67) * 0.016 + flute, x, y, 0.3);
      });
      rect(71, 109, 22, 12, (x, y) => {
        return pick(IRON, 0.62 - (x - 71) * 0.024, x, y, 0.3);
      });
      // Ornate collar molding rings with aged brass rivet bolts
      for (const [ry, rw, rh] of [[132, 42, 3], [119, 34, 3], [107, 26, 3], [100, 22, 3]]) {
        rect(cx - (rw >> 1), ry, rw, rh, (x, y) => pick(IRON, 0.72 - (x - (cx - (rw >> 1))) / rw * 0.52, x, y, 0.25));
      }
      rect(68, 120, 3, 2, BRASS[4]); rect(93, 120, 3, 2, BRASS[2]);
      rect(71, 108, 2, 2, BRASS[4]); rect(91, 108, 2, 2, BRASS[2]);

      // Tall slender cylindrical deep-green central shaft
      rect(77, 32, 10, 77, (x, y) => {
        const u = (x - cx) / 5.0;
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        return pick(IRON, 0.18 + 0.72 * Math.max(0, -0.5 * u + 0.65 * z), x, y, 0.3);
      });
      // Mid-shaft bronze-studded collar + spear finial spire crown
      rect(73, 64, 18, 5, (x, y) => pick(IRON, 0.74 - (x - 73) * 0.032, x, y, 0.25));
      px(76, 66, BRASS[4]); px(87, 66, BRASS[2]);
      rect(75, 31, 14, 4, (x, y) => pick(IRON, 0.76 - (x - 75) * 0.04, x, y, 0.25));
      rect(77, 24, 10, 7, (x, y) => pick(BRASS, 0.78 - (x - 77) * 0.06 - (y - 24) * 0.04, x, y, 0.25));
      line(cx, 17, cx, 24, BRASS[4], 2);
      px(cx, 17, WHITE);

      // Symmetrical ornate wrought-iron arch truss bracket arms!
      for (const dir of [-1, 1]) {
        const xEnd = cx + dir * 58;
        // Upper straight truss chord bar
        line(cx + dir * 4, 43, xEnd, 43, dir < 0 ? IRON[6] : IRON[5], 3);
        line(cx + dir * 4, 46, xEnd, 46, IRON[1], 2);
        // Sweeping graceful concave lower iron arch brace
        for (let i = 0; i <= 58; i++) {
          const u = i / 58;
          const ax = cx + dir * (4 + u * 54);
          const ay = 82 - Math.pow(u, 0.58) * 35.5;
          px(ax, ay - 1, dir < 0 ? IRON[6] : IRON[4]);
          px(ax, ay, IRON[4]);
          px(ax, ay + 1, IRON[2]);
          px(ax, ay + 2, IRON[0]);
        }
        // Ornate wrought-iron decorative scroll ring nestled inside arch!
        const rcx = cx + dir * 26, rcy = 56.5, rr = 8.0;
        for (let k = 0; k < 48; k++) {
          const a = k / 48 * Math.PI * 2;
          const sx = rcx + Math.cos(a) * rr, sy = rcy + Math.sin(a) * rr;
          px(sx, sy, Math.sin(a) < 0 ? IRON[5] : IRON[2]);
          px(sx + Math.cos(a), sy + Math.sin(a), IRON[4]);
        }
        // Smaller secondary outer filigree ring
        const r2x = cx + dir * 42, r2y = 51.0, rr2 = 4.2;
        for (let k = 0; k < 28; k++) {
          const a = k / 28 * Math.PI * 2;
          px(r2x + Math.cos(a) * rr2, r2y + Math.sin(a) * rr2, IRON[5]);
        }
        // Outer bracket clamp head & brass finial orb knob
        rect(xEnd - 2, 41, 5, 9, (x, y) => pick(IRON, 0.68 - (x - (xEnd - 2)) * 0.14, x, y, 0.2));
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) px(xEnd + dx, 39 + dy, dx + dy < 0 ? BRASS[5] : BRASS[2]);
        }
      }
    }, OUT_D, 2);

    // Ribbed white ceramic porcelain insulators hanging neatly beneath arm tips
    for (const ix of [24, 140]) {
      part(() => {
        rect(ix - 3, 50, 7, 15, (x, y) => pick(PORC, 0.72 - (x - (ix - 3)) * 0.10, x, y, 0.25));
        // Corrugated porcelain shed umbrella skirts
        for (const sy of [53, 58, 63]) {
          rect(ix - 6, sy, 13, 2, (x, y) => pick(PORC, y === sy ? 0.94 - Math.abs(x - ix) * 0.05 : 0.32, x, y, 0.2));
        }
        // Brass wire suspension clamp
        rect(ix - 3, 65, 7, 5, (x, y) => pick(BRASS, 0.78 - (x - (ix - 3)) * 0.10, x, y, 0.25));
      }, OUT_D, 2);
    }

    // Re-draw crisp continuous taut steel contact wire cleanly over clamps
    cur = main;
    line(12, wireY - 1, 152, wireY - 1, WIRE_L, 1);
    line(12, wireY, 152, wireY, WIRE_D, 1);
    line(12, wireY + 1, 152, wireY + 1, WIRE_D, 1);

    staticBuf.set(main);
  }

  function art(t) {
    main.set(staticBuf);
    const cycle = t % 24;
    const progress = cycle / 22;
    const boltX = 16 + progress * 130;

    if (cycle < 22) {
      part(() => {
        // Blazing tapering cyan-white electric discharge comet streaking along wire
        for (let k = 0; k < 30; k++) {
          const tx = Math.round(boltX - k);
          if (tx < 12 || tx > 152) continue;
          const col = k < 4 ? SPARK[4] : k < 10 ? SPARK[3] : k < 18 ? SPARK[2] : k < 24 ? SPARK[1] : SPARK[0];
          px(tx, wireY, col);
          if (k < 18) px(tx, wireY - 1, k < 6 ? SPARK[4] : SPARK[2]);
          if (k < 14) px(tx, wireY + 1, k < 6 ? SPARK[3] : SPARK[1]);
          if (k < 7) px(tx, wireY - 2, SPARK[2]);
        }
        // Crisp jagged crackling electric mini-arc popping off contact wire tip!
        const jag = (t & 1) ? 2 : -2;
        px(boltX + 2, wireY, WHITE);
        line(boltX, wireY - 1, boltX + jag, wireY - 6, SPARK[3], 1);
        line(boltX + jag, wireY - 6, boltX - jag, wireY - 10, SPARK[1], 1);
        line(boltX, wireY + 1, boltX - jag, wireY + 6, SPARK[2], 1);
        line(boltX - jag, wireY + 6, boltX + jag * 2, wireY + 9, SPARK[0], 1);

        // Brighter arc flare burst when passing straight underneath either ceramic insulator!
        const nearIns = Math.abs(boltX - 24) < 8 || Math.abs(boltX - 140) < 8;
        star(boltX, wireY, nearIns ? 10 : 5, nearIns ? SPARK[2] : SPARK[3], WHITE);
      }, 0, 0);
    }

    // Subtle secondary lingering spark glow twinkling between insulator clamps
    const q = Math.sin(t / P * Math.PI * 2);
    if (q > 0.28) {
      cur = main;
      star(24, wireY - 1, 3, SPARK[2], WHITE);
      star(140, wireY - 1, q > 0.65 ? 4 : 2, SPARK[2], WHITE);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tram_overhead_catenary_hi;
},
function(){
const windmill_marsh_sunrise_hi = (() => {
  // 朝焼けに染まる湿原の風車群　12fps・48コマ（丸角風景フレーム）
  const N = 164;
  const P = 48;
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
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const SKY = R(
    "#3d1f47", "#5c2757", "#853463", "#ad446d", "#d15a71",
    "#eb746c", "#f59462", "#fcb565", "#ffd578", "#fff0ad"
  );
  const SUN = rgb("#fffce6");
  const CLOUD = R("#b84b68", "#e87878", "#ffae85", "#ffe0a3");
  const WATER = R("#211229", "#361c3d", "#54284f", "#803b5c", "#b55868", "#e38268", "#fcc077");
  const SIL0 = rgb("#170d1c");
  const SIL1 = rgb("#261429");
  const SIL2 = rgb("#401f36");
  const RIM = rgb("#f59369");
  const BLD0 = rgb("#241224");
  const BLD1 = rgb("#52263b");
  const FR_OUT = rgb("#211321");
  const FR_MID = rgb("#5e3645");
  const FR_HI = rgb("#e6b073");
  const FR_SH = rgb("#381f30");

  function pick(ramp, v, x, y, d = 0.65) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  // Rounded-corner scenic vignette bounds (136x128px => ~83% occ, generous margin!)
  const X0 = 14, Y0 = 18, X1 = 149, Y1 = 145, RAD = 14;
  function inCard(x, y, pad = 0) {
    const ix0 = X0 + pad, iy0 = Y0 + pad, ix1 = X1 - pad, iy1 = Y1 - pad;
    if (x < ix0 || x > ix1 || y < iy0 || y > iy1) return false;
    const r = Math.max(2, RAD - pad);
    const dx = x < ix0 + r ? ix0 + r - x : x > ix1 - r ? x - (ix1 - r) : 0;
    const dy = y < iy0 + r ? iy0 + r - y : y > iy1 - r ? y - (iy1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.5;
  }
  function spx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inCard(x, y, 4)) main[y * N + x] = c;
  }
  function sline(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      spx(x, y, c);
      if (w >= 2) { spx(x + 1, y, c); spx(x, y + 1, c); }
    }
  }

  // Pre-render the ornamental gilded-plum rounded frame border & static sunrise sky backdrop!
  const horizonY = 100;
  const sunX = 82, sunY = 93;
  const staticBuf = new Uint32Array(N * N);
  {
    main.fill(0);
    // Double-bevel rounded scenic card border
    for (let y = Y0 - 2; y <= Y1 + 2; y++) {
      for (let x = X0 - 2; x <= X1 + 2; x++) {
        if (inCard(x, y, 0) && !inCard(x, y, 4)) {
          if (!inCard(x, y, 2) || inCard(x, y, 3)) {
            main[y * N + x] = FR_OUT;
          } else {
            main[y * N + x] = (y < 52 || x < 48) ? FR_HI : (y > 112 || x > 120) ? FR_SH : FR_MID;
          }
        } else if (inCard(x, y, -2) && !inCard(x, y, 0)) {
          main[y * N + x] = FR_OUT;
        }
      }
    }
    // Lush Bayer-dithered dawn gradient sky
    for (let y = Y0 + 4; y < horizonY; y++) {
      const v = (y - (Y0 + 4)) / (horizonY - (Y0 + 4));
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (!inCard(x, y, 4)) continue;
        const dSun = Math.hypot((x - sunX) / 52, (y - sunY) / 34);
        const l = clamp(Math.pow(v, 0.85) + Math.max(0, 1 - dSun) * 0.28, 0, 1);
        main[y * N + x] = pick(SKY, l, x, y, 0.82);
      }
    }
    // Glowing sunrise solar disc peeking over distant marsh ridge
    for (let y = 74; y < horizonY; y++) {
      for (let x = 58; x <= 106; x++) {
        const d = Math.hypot(x - sunX, y - sunY);
        if (d <= 17.5) spx(x, y, d < 11.2 ? SUN : SKY[9]);
      }
    }
    staticBuf.set(main);
  }

  function drawWindmill(cx, baseY, h, baseW, topW, bladeLen, angle, rimRight) {
    const topY = baseY - h;
    // Tapered silhouette mill tower with warm sunrise rim light
    for (let y = Math.round(topY); y <= Math.round(baseY); y++) {
      const v = (y - topY) / h;
      const hw = topW + (baseW - topW) * v;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        let col = SIL1;
        if (rimRight && x >= Math.round(cx + hw - 1)) col = RIM;
        else if (!rimRight && x <= Math.round(cx - hw + 1)) col = RIM;
        else if (Math.abs(x - cx) < hw * 0.42 && v > 0.2 && v < 0.85) col = SIL2;
        else if (x < cx - hw + 2) col = SIL0;
        spx(x, y, col);
      }
    }
    // Rounded domed cap roof
    for (let dy = -7; dy <= 0; dy++) {
      const hw = topW + 1.2 - Math.abs(dy) * 0.65;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        spx(x, topY + dy, dy <= -6 ? RIM : SIL0);
      }
    }
    // Warm tiny lantern slit opening inside taller mills
    if (h >= 34) {
      const wy = Math.round(baseY - h * 0.42);
      spx(cx, wy, SKY[8]); spx(cx, wy + 1, SKY[7]);
      spx(cx, wy + 2, SKY[7]); spx(cx + 1, wy + 1, SKY[6]);
    }

    // Four rotating slatted wooden lattice windmill sails!
    const hubX = cx, hubY = topY + 2;
    for (let i = 0; i < 4; i++) {
      const a = angle + i * Math.PI * 0.5;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px0 = -sa, py0 = ca;
      // Central timber spar beam
      sline(hubX, hubY, hubX + ca * bladeLen, hubY + sa * bladeLen, BLD0, 2);
      // Outer parallel frame rail
      const sailW = bladeLen >= 24 ? 6.0 : 4.2;
      sline(
        hubX + ca * 5 + px0 * sailW, hubY + sa * 5 + py0 * sailW,
        hubX + ca * bladeLen + px0 * sailW, hubY + sa * bladeLen + py0 * sailW,
        RIM, 1
      );
      // Cross lattice wooden battens along each sail wing
      for (let k = 6; k <= bladeLen; k += 4.2) {
        sline(
          hubX + ca * k, hubY + sa * k,
          hubX + ca * k + px0 * sailW, hubY + sa * k + py0 * sailW,
          (Math.round(k) % 8 < 4) ? BLD1 : BLD0, 1
        );
      }
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) spx(hubX + dx, hubY + dy, SKY[8]);
    }
  }

  function art(t) {
    main.set(staticBuf);
    const ph = t / P * Math.PI * 2;
    const cloudOff = (t / P) * (X1 - X0 - 12);

    // 1. Slowly drifting morning clouds tinted rose-gold underneath
    const clouds = [
      { bx: 36, y: 45, w: 32 },
      { bx: 108, y: 38, w: 28 },
      { bx: 70, y: 63, w: 40 }
    ];
    for (const cl of clouds) {
      for (let dx = -cl.w; dx <= cl.w; dx++) {
        const span = X1 - X0 - 12;
        const cx0 = X0 + 6 + (((cl.bx + dx + cloudOff) % span) + span) % span;
        const k = 1 - Math.abs(dx) / cl.w;
        if (k < 0.14) continue;
        spx(cx0, cl.y, CLOUD[0]);
        if (k > 0.25) spx(cx0, cl.y + 1, CLOUD[1]);
        if (k > 0.45) spx(cx0, cl.y + 2, CLOUD[2]);
        if (k > 0.68) spx(cx0, cl.y + 3, CLOUD[3]);
      }
    }

    // 2. Calm shimmering marsh water reflecting dancing golden sunrise ripples!
    for (let y = horizonY; y <= Y1 - 4; y++) {
      const v = (y - horizonY) / (Y1 - 4 - horizonY);
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (!inCard(x, y, 4)) continue;
        let col = pick(WATER, 0.56 - v * 0.54, x, y, 0.55);
        const w1 = Math.sin(y * 0.52 - ph * 2) * 7.2;
        const w2 = Math.sin(y * 1.15 + ph * 2) * 3.8;
        const distX = Math.abs(x - (sunX + w1 * 0.48 + w2 * 0.35));
        const maxRefW = 7.0 + (1 - v) * 22.0 + Math.sin(y * 0.78 - ph) * 4.2;
        const dash = ((Math.floor(x * 0.18 + y * 0.45 - ph * 1.2) % 3) !== 0) || distX < 5.5;
        if (distX < maxRefW && dash && (y % 2 === 0 || (bayer(x, y) > 0.38 && distX < maxRefW * 0.58))) {
          col = distX < maxRefW * 0.36 ? WATER[6] : WATER[5];
        }
        main[y * N + x] = col;
      }
    }

    // Distant undulating marsh embankment horizon line
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      const bump = Math.round(Math.sin(x * 0.08) * 2.2 + Math.cos(x * 0.16) * 1.4);
      for (let y = horizonY - 2 + bump; y <= horizonY + 2; y++) spx(x, y, SIL0);
    }

    // 3. Three iconic silhouette windmills rotating together in gentle harmony!
    const bladeAng = ph;
    drawWindmill(63, horizonY, 24, 7.6, 3.2, 17.5, bladeAng + 0.45, true);
    drawWindmill(39, horizonY + 4, 36, 10.6, 4.2, 24.5, bladeAng + 0.16, true);
    drawWindmill(112, horizonY + 6, 46, 13.0, 5.2, 30.5, bladeAng, false);

    // 4. Two distant gliding dawn birds crossing rose sky
    for (let b = 0; b < 2; b++) {
      const bx = 28 + (((t * 2.1 + b * 60) % 108));
      const by = 36 + b * 12 + Math.round(Math.sin(ph * 2 + b) * 2.6);
      const wing = Math.sin(ph * 4 + b * 1.6) > 0 ? -2 : 2;
      spx(bx, by, SIL1); spx(bx - 1, by, SIL1); spx(bx + 1, by, SIL1);
      spx(bx - 2, by + wing * 0.5, SIL1); spx(bx - 3, by + wing, SIL1);
      spx(bx + 2, by + wing * 0.5, SIL1); spx(bx + 3, by + wing, SIL1);
    }

    // 5. Foreground gently swaying marsh reeds & velvety cattails framing bottom corners
    const sway = Math.sin(ph) * 3.6;
    const reeds = [
      { x: 22, h: 35, c: false }, { x: 28, h: 46, c: true },  { x: 35, h: 29, c: false },
      { x: 44, h: 26, c: false }, { x: 54, h: 19, c: false },
      { x: 105, h: 21, c: false }, { x: 117, h: 30, c: false },
      { x: 127, h: 44, c: true }, { x: 134, h: 36, c: false }, { x: 140, h: 28, c: false }
    ];
    for (let i = 0; i < reeds.length; i++) {
      const rd = reeds[i];
      const sw = sway * (0.58 + (i % 3) * 0.22);
      for (let k = 0; k <= rd.h; k++) {
        const u = k / rd.h;
        const rx = rd.x + sw * u * u;
        const ry = Y1 - 4 - k;
        spx(rx, ry, SIL0);
        if (k < rd.h * 0.65) spx(rx + 1, ry, SIL0);
        if (rd.c && k >= rd.h - 10 && k <= rd.h - 2) {
          spx(rx - 2, ry, SIL0); spx(rx - 1, ry, SIL0);
          spx(rx + 1, ry, SIL1); spx(rx + 2, ry, SIL1);
        }
      }
    }
    // Solid foreground bank strip anchoring marsh reeds cleanly along bottom rim
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      spx(x, Y1 - 4, SIL0); spx(x, Y1 - 5, SIL0);
      if (x < 60 || x > 100) { spx(x, Y1 - 6, SIL0); spx(x, Y1 - 7, SIL0); }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return windmill_marsh_sunrise_hi;
},
function(){
const moth_feathery_antennae_hi = (() => {
  // 羽根状のふわふわ蛾の触角　12fps・48コマ
  const N = 164;
  const P = 48;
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
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const SILK = R(
    "#4f2704", "#753c08", "#9c560e", "#c47415", "#e3981e",
    "#f7bd34", "#ffdc61", "#fff09e", "#fffbe0", "#ffffff"
  );
  const FUR = R("#29160b", "#452613", "#693b1f", "#8f552e", "#b57441", "#d9985e", "#f5be82");
  const OUT_D = rgb("#2b170b");
  const OUT_G = rgb("#47260b");
  const WHITE = rgb("#ffffff");

  function pick(ramp, v, x, y, d = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const r = Math.floor(w * 0.5);
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.5) px(x + dx, y + dy, c);
        }
      }
    }
  }
  function part(draw, outCol = OUT_D, thick = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(4, by0 - thick); y <= Math.min(N - 5, by1 + thick); y++) {
      for (let x = Math.max(4, bx0 - thick); x <= Math.min(N - 5, bx1 + thick); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = 0;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = k; break; }
        }
        if (hit && outCol) main[i] = outCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r, c1, c2) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r >> 1) ? c2 : c1;
      px(cx + i, cy, c); px(cx, cy + i, c);
    }
  }

  // Graceful feathery golden pectinate silk-moth antenna
  function drawAntenna(dir, phase, shimmerU) {
    part(() => {
      const steps = 48;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const wave = Math.sin(phase - u * 2.9) * (u * u * 7.6);
        const flare = Math.pow(u, 0.78) * 50.0 + Math.sin(u * Math.PI) * 6.4;
        const cx = 82 + dir * (7.5 + flare + wave * 0.55);
        const cy = 123 - Math.sin(u * Math.PI * 0.58) * 84.0 + Math.pow(u, 2.3) * 14.5 + wave * 0.35;
        pts.push([cx, cy]);
      }

      // Lush airy fine comb barbs fanning gracefully from both sides of the curved shaft!
      for (let i = 3; i < steps - 1; i++) {
        const u = i / steps;
        const p = pts[i], q = pts[i + 1], m = pts[i - 1];
        const tx = q[0] - m[0], ty = q[1] - m[1];
        const tl = Math.hypot(tx, ty) || 1;
        const nx = -ty / tl, ny = tx / tl;

        const env = Math.sin(Math.pow(u, 0.85) * Math.PI) * (1 - Math.pow(u, 3.0) * 0.35);
        const outerLen = 4.0 + env * 20.5;
        const innerLen = 3.2 + env * 16.5;
        const flutter = Math.sin(phase * 2 - u * 5.2) * 1.4;
        const dS = Math.abs(u - shimmerU);
        const glint = dS < 0.14 ? 1 - dS / 0.14 : 0;

        // Crisp spaced plumes keeping airy transparent feathery comb silhouette!
        if (i % 3 !== 0 || i === steps - 2) {
          // Outer golden barb curving softly upward
          const ox = p[0] + nx * dir * outerLen + (tx / tl) * (2.6 + flutter);
          const oy = p[1] + ny * dir * outerLen + (ty / tl) * 3.0 - 2.0;
          const bCol = pick(SILK, 0.60 + glint * 0.40, p[0], p[1], 0.25);
          const bSh = pick(SILK, 0.34 + glint * 0.34, p[0], p[1], 0.25);
          line(p[0], p[1], ox, oy, bCol, 1);
          line(p[0] + nx * dir * 2, p[1] + ny * dir * 2 + 1, ox, oy + 1, bSh, 1);
          px(ox, oy, glint > 0.35 ? WHITE : SILK[7]);

          // Inner feathery barb curving inward
          const ix = p[0] - nx * dir * innerLen + (tx / tl) * (2.0 - flutter * 0.5);
          const iy = p[1] - ny * dir * innerLen + (ty / tl) * 2.5 - 1.2;
          const iCol = pick(SILK, 0.48 + glint * 0.44, p[0], p[1], 0.25);
          line(p[0], p[1], ix, iy, iCol, 1);
          px(ix, iy, glint > 0.35 ? WHITE : SILK[6]);
        }
      }

      // Sculpted central curved golden antenna shaft anchored on top of barb roots
      for (let i = 1; i < pts.length; i++) {
        const u = i / steps;
        const dS = Math.abs(u - shimmerU);
        const glint = dS < 0.16 ? 1 - dS / 0.16 : 0;
        const col = glint > 0.45 ? WHITE : pick(SILK, 0.72 - u * 0.18 + glint * 0.28, pts[i][0], pts[i][1], 0.25);
        line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, u < 0.55 ? 4 : 3);
        if (u < 0.65) {
          line(pts[i - 1][0] + dir * 1.4, pts[i - 1][1] + 1.4, pts[i][0] + dir * 1.4, pts[i][1] + 1.4, SILK[2], 1);
        }
      }
      // Graceful curled feather tip tuft
      const tip = pts[pts.length - 1];
      px(tip[0], tip[1], SILK[8]);
      px(tip[0] + dir * 2, tip[1] + 1, SILK[7]);
      px(tip[0] + dir, tip[1] - 1, WHITE);
    }, OUT_G, 1);
  }

  function art(t) {
    const ph = t / P * Math.PI * 2;
    const shL = (t % 36) / 36;
    const shR = ((t + 18) % 36) / 36;

    // 1. Graceful out-of-phase sweeping left & right feathery antennae
    drawAntenna(-1, ph, shL);
    drawAntenna(1, ph + 1.9, shR);

    // 2. Sculpted velvety warm-chestnut tufted forehead collar anchoring both antennae
    part(() => {
      for (let y = 114; y <= 146; y++) {
        const v = (y - 114) / 32;
        const hw = 25.5 - Math.pow(Math.abs(v - 0.35), 1.4) * 19.0;
        for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
          const u = (x - 82) / hw;
          // Soft fluffy layered crown tufts!
          const fluff = Math.sin(u * 10.5) * 2.2 + Math.cos(u * 21) * 0.9;
          if (v < 0.16 + fluff * 0.04) continue;
          if (v > 0.90 + Math.cos(u * 4) * 0.08) continue;
          const furStroke = Math.sin(x * 0.72 + Math.cos(y * 0.25) * 2.0) * 0.10;
          let l = 0.56 - 0.24 * u - 0.44 * v + furStroke;
          if (Math.abs(u) < 0.38 && v < 0.5) l += 0.20;
          px(x, y, pick(FUR, l, x, y, 0.38));
        }
      }
      // Sculpted round golden socket rings anchoring both antenna stems
      for (const sx of [72, 92]) {
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 3.1) px(sx + dx, 121 + dy, pick(SILK, 0.85 - dx * 0.14 - dy * 0.16, sx + dx, 121 + dy, 0.2));
        }
      }
    }, OUT_D, 2);

    // 3. Delicate floating golden pollen/pheromone shimmer motes drifting near barbs
    cur = main;
    const m1 = Math.sin(ph * 2);
    if (m1 > 0.12) star(82 + Math.sin(ph) * 10, 58 - m1 * 7, m1 > 0.65 ? 5 : 3, SILK[5], WHITE);
    const m2 = Math.sin(ph * 2 + 2.2);
    if (m2 > 0.2) star(32, 42 + m2 * 5, 4, SILK[6], WHITE);
    const m3 = Math.sin(ph * 2 + 4.4);
    if (m3 > 0.2) star(132, 45 + m3 * 5, 4, SILK[6], WHITE);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moth_feathery_antennae_hi;
},
function(){
const brass_botanical_mobile_hi = (() => {
  // 真鍮の葉が巡る吊り下げ飾り 12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_L = rgb("#6d4117");
  const OUT_M = rgb("#47260d");
  const OUT_D = rgb("#2b150c");
  const BRASS = R("#4c280c", "#6c3d11", "#8c5416", "#ad6e1d", "#cc8c24", "#e3ac34", "#f3c84c", "#ffe070", "#fff0a0", "#fff9d2");
  const WIRE = R("#5a3310", "#824d18", "#aa6d22", "#d49430", "#f0ba4c", "#ffe286", "#fff6c4");
  const COPPER = R("#4c1d0d", "#743015", "#9f461e", "#c8612b", "#e68342", "#ffa866", "#ffd4a4");
  const VERDI = R("#385648", "#507864");
  const W = rgb("#fffef6");
  const GLINT = rgb("#fff19e");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 0.9));
    const r2 = r * r + 0.35;
    const rr = Math.ceil(r);
    const isFn = typeof fn === "function";
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      if (r <= 0.6) {
        px(cx, cy, isFn ? fn(cx, cy, 0, 0, t) : fn);
      } else {
        const ix = Math.round(cx), iy = Math.round(cy);
        for (let dy = -rr; dy <= rr; dy++) {
          for (let dx = -rr; dx <= rr; dx++) {
            if (dx * dx + dy * dy <= r2) {
              px(ix + dx, iy + dy, isFn ? fn(ix + dx, iy + dy, dx / r, dy / r, t) : fn);
            }
          }
        }
      }
    }
  }
  function curve(x0, y0, cx, cy, x1, y1, r, fn) {
    const n = Math.max(18, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.85));
    const r2 = r * r + 0.35;
    const rr = Math.ceil(r);
    const isFn = typeof fn === "function";
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const ix = Math.round(u * u * x0 + 2 * u * t * cx + t * t * x1);
      const iy = Math.round(u * u * y0 + 2 * u * t * cy + t * t * y1);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r2) {
            px(ix + dx, iy + dy, isFn ? fn(ix + dx, iy + dy, dx / r, dy / r, t) : fn);
          }
        }
      }
    }
  }
  function part(fn, edgeL = OUT_L, edgeD = OUT_D) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(N - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(N - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      const row = y * N;
      for (let x = xlo; x <= xhi; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nL = temp[i - 1], nR = temp[i + 1], nU = temp[i - N], nD = temp[i + N];
        if (nL || nR || nU || nD) {
          main[i] = (nL || nU) ? edgeD : edgeL;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function bead(cx, cy, r, ramp) {
    part(() => {
      const rr = Math.ceil(r);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > r * r + 0.4) continue;
          const z = Math.sqrt(Math.max(0, r * r - d2)) / r;
          const nx = dx / r, ny = dy / r;
          const spec = Math.pow(Math.max(0, -0.45 * nx - 0.55 * ny + 0.70 * z), 6) * 0.45;
          const val = 0.22 + 0.62 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * z) + spec;
          const idx = clamp(Math.floor(val * ramp.length + bayer(Math.round(cx + dx), Math.round(cy + dy)) * 0.45), 0, ramp.length - 1);
          px(cx + dx, cy + dy, ramp[idx]);
        }
      }
    }, OUT_M, OUT_D);
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    const x = Math.round(cx), y = Math.round(cy), rr = Math.round(r);
    px(x, y, W);
    for (let k = 1; k <= rr; k++) {
      const c = k >= rr - 1 ? GLINT : W;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      if (k === 1 && rr >= 4) {
        px(x - 1, y - 1, GLINT); px(x + 1, y - 1, GLINT);
        px(x - 1, y + 1, GLINT); px(x + 1, y + 1, GLINT);
      }
    }
  }

  function drawBrassLeaf(cx, cy, w, h, tilt, sheen, dim, seed) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const icx = Math.round(cx), icy = Math.round(cy);
    const rxMax = Math.ceil(Math.abs(ca) * w + Math.abs(sa) * h) + 2;
    const ryMax = Math.ceil(Math.abs(sa) * w + Math.abs(ca) * h) + 2;
    const bLen = BRASS.length;
    part(() => {
      // 小さな真鍮丸カン
      const rx = cx + sa * (h + 2.5);
      const ry = cy - ca * (h + 2.5);
      for (let i = 0; i < 16; i++) {
        const ag = i * Math.PI * 2 / 16;
        px(rx + Math.cos(ag) * 2.2, ry + Math.sin(ag) * 2.2, WIRE[Math.sin(ag) < 0 ? 5 : 2]);
      }

      for (let ly = -ryMax; ly <= ryMax; ly++) {
        const py = icy + ly;
        if (py < 6 || py > N - 7) continue;
        const row = py * N;
        for (let lx = -rxMax; lx <= rxMax; lx++) {
          const pxi = icx + lx;
          if (pxi < 6 || pxi > N - 7) continue;
          const u0 = lx * ca + ly * sa;
          const v0 = -lx * sa + ly * ca;
          const v = v0 / h;
          if (v < -1 || v > 1) continue;
          const swell = 1.0 + 0.06 * Math.sin(v * 5.2 + seed);
          const profile = Math.pow(Math.max(0, 1 - v * v), 0.72) * (1 - 0.25 * v) * swell;
          const hw = w * profile;
          if (Math.abs(u0) > hw + 0.25) continue;
          const un = hw > 0.05 ? u0 / hw : 0;

          // 根本の吊り穴
          const hy = v0 + h - 3.6;
          if (w > 5.0 && u0 * u0 + hy * hy < 1.9) continue;

          // 高速打ち出しハンマーマーク凹凸
          const d1 = Math.sin(lx * 0.58 + ly * 0.41 + seed) * Math.cos(ly * 0.55 - lx * 0.37 - seed);
          const d2 = Math.sin(lx * 0.29 - ly * 0.23 + seed * 2.1);
          const hammer = d1 * 0.095 + d2 * 0.045;
          const dish = (1 - un * un) * 0.14 - Math.abs(un * un * un) * 0.10;
          const sd = (v - sheen) * 2.4;
          const sweep = sd * sd < 3.5 ? Math.exp(-sd * sd) * 0.34 : 0;
          const rimLit = (un < -0.70 && v < 0.45) ? 0.24 : (un > 0.72 && v > -0.2 ? -0.14 : 0);
          let val = 0.48 - 0.26 * un - 0.16 * v + dim * 0.16 + hammer + dish + sweep + rimLit;

          // 繊細な打ち出し葉脈（中央主脈＋弧を描く側脈）
          if (Math.abs(u0) < 0.85 && v > -0.92 && v < 0.88) {
            val += u0 < 0 ? -0.28 : 0.14;
          } else if (v > -0.68 && v < 0.66 && Math.abs(un) > 0.08 && Math.abs(un) < 0.88) {
            const vCurve = (v - 0.18 * un * un) * 3.8;
            const fracV = vCurve - Math.floor(vCurve);
            if (Math.abs(fracV - 0.5) < 0.085) val += fracV < 0.5 ? -0.20 : 0.09;
          }

          if (v < -0.72 && Math.abs(un) < 0.35 && d2 > 0.72 && dim < 0.1) {
            temp[row + pxi] = VERDI[0];
          } else {
            if (Math.abs(un) > 0.90) val += un < 0 ? 0.16 : -0.16;
            const idx = clamp(Math.floor(val * bLen + bayer(pxi, py) * 0.50), 0, bLen - 1);
            temp[row + pxi] = BRASS[idx];
          }
          if (pxi < bx0) bx0 = pxi;
          if (pxi > bx1) bx1 = pxi;
          if (py < by0) by0 = py;
          if (py > by1) by1 = py;
        }
      }
      const tipX = cx - sa * (h - 2.0);
      const tipY = cy + ca * (h - 2.0);
      px(tipX, tipY, BRASS[8]);
    }, OUT_L, OUT_D);
  }

  function wireShade(qx, qy, ux, uy) {
    const l = 0.55 - 0.45 * ux - 0.45 * uy;
    const idx = clamp(Math.floor(l * WIRE.length), 0, WIRE.length - 1);
    return WIRE[idx];
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const sway = Math.sin(a) * 3.8;

    // 天井フックの二重リングと真鍮金具
    part(() => {
      for (let i = 0; i < 40; i++) {
        const ag = i * Math.PI * 2 / 40;
        const r = 6.2;
        seg(82 + Math.cos(ag) * r, 21 + Math.sin(ag) * r, 82 + Math.cos(ag) * r, 21 + Math.sin(ag) * r, 1.35, (qx, qy, ux, uy) => {
          const l = 0.65 - 0.45 * Math.cos(ag) - 0.45 * Math.sin(ag) - 0.25 * uy;
          return WIRE[clamp(Math.floor(l * WIRE.length), 0, WIRE.length - 1)];
        });
      }
      seg(82, 27, 82, 37, 1.3, wireShade);
    }, OUT_M, OUT_D);
    bead(82, 38, 4.4, COPPER);

    // 上段アーム（広く優美に旋回）
    const ax1 = 82 + Math.cos(a + 0.25) * 51;
    const az1 = Math.sin(a + 0.25);
    const ay1 = 50 + az1 * 6.5;
    const ax2 = 82 - Math.cos(a + 0.25) * 43;
    const az2 = -az1;
    const ay2 = 54 - az1 * 5.8;

    // 下段アームの支点（上段のカウンターバランスに連動）
    const mx = 82 + Math.cos(a + 0.25 + Math.PI) * 18 + sway * 0.45;
    const my = 79;
    const bx1 = mx + Math.cos(a + 2.05) * 38;
    const bz1 = Math.sin(a + 2.05);
    const by1 = 91 + bz1 * 6.2;
    const bx2 = mx + Math.cos(a + 4.18) * 34;
    const bz2 = Math.sin(a + 4.18);
    const by2 = 95 + bz2 * 5.6;
    const bx3 = mx + Math.cos(a + 0.05) * 23;
    const bz3 = Math.sin(a + 0.05);
    const by3 = 104 + bz3 * 6.0;

    // 5枚の真鍮リーフ
    const leaves = [
      { id: 0, x: ax1, y: ay1 + 37, z: az1, w: 15.0, h: 27.0, ph: 0.0, topX: ax1, topY: ay1, sd: 1.3 },
      { id: 1, x: ax2, y: ay2 + 32, z: az2, w: 13.4, h: 23.8, ph: 1.1, topX: ax2, topY: ay2, sd: 2.7 },
      { id: 2, x: bx1, y: by1 + 29, z: bz1, w: 12.6, h: 22.8, ph: 2.3, topX: bx1, topY: by1, sd: 4.1 },
      { id: 3, x: bx2, y: by2 + 27, z: bz2, w: 11.8, h: 21.8, ph: 3.7, topX: bx2, topY: by2, sd: 5.5 },
      { id: 4, x: bx3, y: by3 + 24, z: bz3, w: 10.6, h: 20.5, ph: 4.9, topX: bx3, topY: by3, sd: 6.9 }
    ];

    function drawWireRig() {
      part(() => {
        curve(ax1, ay1, 82, 31, ax2, ay2, 1.55, wireShade);
        seg(82, 39, mx, my, 1.35, wireShade);
        curve(bx1, by1, mx, my - 10, bx2, by2, 1.45, wireShade);
        curve(mx, my, (mx + bx3) * 0.5, my + 5, bx3, by3, 1.3, wireShade);
      }, OUT_M, OUT_D);
      bead(mx, my, 4.3, BRASS);
      for (const [qx, qy] of [[ax1, ay1], [ax2, ay2], [bx1, by1], [bx2, by2], [bx3, by3]]) {
        bead(qx, qy, 2.7, COPPER);
      }
    }

    const back = leaves.filter(l => l.z < 0).sort((u, v) => u.z - v.z);
    const front = leaves.filter(l => l.z >= 0).sort((u, v) => u.z - v.z);

    for (const lf of back) {
      part(() => seg(lf.topX, lf.topY, lf.x, lf.y - lf.h - 2, 0.75, WIRE[2]), OUT_M, OUT_D);
      const face = 0.36 + 0.64 * Math.abs(Math.cos(a + lf.ph));
      const tilt = Math.sin(a + lf.ph) * 0.25 + (lf.id % 2 ? 0.13 : -0.13);
      const sheen = Math.sin(a * 2 + lf.ph) * 0.85;
      drawBrassLeaf(lf.x, lf.y, lf.w * face, lf.h, tilt, sheen, lf.z * 0.55, lf.sd);
    }

    drawWireRig();

    for (const lf of front) {
      part(() => seg(lf.topX, lf.topY, lf.x, lf.y - lf.h - 2, 0.85, WIRE[4]), OUT_M, OUT_D);
      const face = 0.38 + 0.62 * Math.abs(Math.cos(a + lf.ph));
      const tilt = Math.sin(a + lf.ph) * 0.25 + (lf.id % 2 ? 0.13 : -0.13);
      const sheen = Math.sin(a * 2 + lf.ph) * 0.85;
      drawBrassLeaf(lf.x, lf.y, lf.w * face, lf.h, tilt, sheen, lf.z * 0.7, lf.sd);
    }

    // 最前面を通過する瞬間の真鍮のきらめき星
    for (const lf of leaves) {
      const t = (f - Math.round(lf.ph * 7) + P) % P;
      if (t < 9 && lf.z > -0.25) {
        const r = [1, 3, 5, 7, 6, 4, 2, 1, 0][t];
        star(lf.x - 3, lf.y - 7, r);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_botanical_mobile_hi;
},
function(){
const spice_drying_tower_hi = (() => {
  // 赤い唐辛子を干す土壁の乾燥塔 12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const baseLayer = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_CLAY_L = rgb("#5e3622");
  const OUT_CLAY_D = rgb("#2d1812");
  const OUT_CHILI_L = rgb("#5c1118");
  const OUT_CHILI_D = rgb("#2f080e");
  const CLAY_L = R("#724227", "#885231", "#9f643c", "#b57649", "#c98957", "#d99e6b", "#e6b482", "#f0c99e");
  const CLAY_R = R("#46281a", "#583422", "#6d412b", "#825035", "#966040", "#ab724e");
  const BASE = R("#382822", "#4d382e", "#63493c", "#7a5c4b", "#92705c", "#aa8770", "#c29f85");
  const WOOD = R("#2d180e", "#462616", "#60361f", "#7a4728", "#945933", "#ae6e42", "#c78655");
  const DOOR = R("#160b08", "#26130e", "#381e15", "#4c2a1d", "#633826");
  const CHILI = R("#470712", "#6c0b18", "#91121d", "#b51c22", "#d62926", "#eb452c", "#f96a3a", "#ff965e", "#ffc492");
  const STEM = R("#1d3113", "#304d1d", "#476e28", "#618f34", "#7fae44", "#a3cc5e");
  const ROPE = R("#705032", "#a2784a", "#cfa36c");
  const DUST = R("#caa47c", "#e4c298", "#f6dfc0");
  const W = rgb("#fff8ea");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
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
  function part(fn, edgeL = OUT_CLAY_L, edgeD = OUT_CLAY_D) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(N - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(N - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      const row = y * N;
      for (let x = xlo; x <= xhi; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nL = temp[i - 1], nR = temp[i + 1], nU = temp[i - N], nD = temp[i + N];
        if (nL || nR || nU || nD) {
          main[i] = (nL || nU) ? edgeD : edgeL;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function adobeTex(x, y, ramp, bias, slant) {
    const wy = y - Math.round((x - 100) * slant);
    const row = Math.floor(wy / 10);
    const off = (row & 1) * 10;
    const inRow = ((wy % 10) + 10) % 10;
    const inCol = (((x + off) % 20) + 20) % 20;
    const patch = (sNoise(x * 0.08, y * 0.08) - 0.5) * 0.24;
    const grit = (hash2(x, y) - 0.5) * 0.14;
    // 日干しレンガの崩れ目地＋ところどころに露出する煉瓦角
    const expose = sNoise(x * 0.14 + 3.1, y * 0.14 - 1.2) > 0.54;
    let mort = 0;
    if (expose && (inRow === 0 || inCol === 0)) mort = -0.22;
    else if (expose && inRow === 1) mort = 0.09;
    // 細かな縦割れ・雨だれ汚れ
    const drip = (sNoise(x * 0.25, 0.5) > 0.72 && y > 35 && y < 78) ? -0.07 : 0;
    const v = clamp(bias + patch + grit + mort + drip + bayer(x, y) * 0.18, 0, 0.999);
    return ramp[Math.floor(v * ramp.length)];
  }

  function woodBar(x0, y0, x1, y1, h) {
    for (let k = 0; k < h; k++) {
      const shade = k === 0 ? 5 : (k === h - 1 ? 1 : (k === 1 ? 4 : 2));
      const n = Math.max(1, Math.ceil(Math.abs(x1 - x0)));
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const x = Math.round(x0 + (x1 - x0) * t);
        const y = Math.round(y0 + (y1 - y0) * t) + k;
        const g = Math.floor(sNoise(x * 0.18, y * 0.9) * 2.2) - 1;
        px(x, y, WOOD[clamp(shade + g, 0, WOOD.length - 1)]);
      }
    }
  }

  // 静的背景層（土台・土壁塔・木製梁・影）を一度だけ描いて高速化
  function buildStatic() {
    main.fill(0);
    // 1. 日干し石段基礎
    part(() => {
      poly([[25, 134], [103, 134], [139, 124], [139, 141], [103, 151], [25, 149]], (x, y) => {
        if (x > 103) return adobeTex(x, y, BASE, 0.36 - (y - 125) * 0.012, -0.25);
        return adobeTex(x, y, BASE, 0.72 - (y - 134) * 0.025, 0);
      });
      // 上端段差ハイライト
      poly([[25, 134], [103, 134], [139, 124], [104, 128], [32, 130]], (x, y) => adobeTex(x, y, BASE, 0.85, 0));
      // 基礎に埋め込まれた石の質感
      for (const [sx, sy, sw, sh] of [[35, 139, 14, 7], [56, 141, 18, 7], [81, 139, 16, 8], [110, 134, 16, 8]]) {
        rect(sx, sy, sw, sh, (x, y) => {
          const edge = (x === sx || y === sy) ? 0.16 : (x === sx + sw - 1 || y === sy + sh - 1 ? -0.18 : 0);
          return BASE[clamp(Math.floor((0.46 + edge + (hash2(x, y) - 0.5) * 0.14) * BASE.length), 0, BASE.length - 1)];
        });
      }
    }, OUT_CLAY_L, OUT_CLAY_D);

    // 2. 塔本体（正面：左〜中央、日陰面：右）
    part(() => {
      // 正面壁
      poly([[34, 29], [101, 29], [101, 136], [32, 136]], (x, y) => {
        const aoBottom = y > 122 ? -(y - 122) * 0.018 : 0;
        const light = 0.88 - (x - 32) / 140 - (y - 29) / 340 + aoBottom;
        return adobeTex(x, y, CLAY_L, light, 0);
      });
      // 左角の日差しリム
      for (let y = 30; y <= 135; y++) {
        px(34, y, CLAY_L[7]);
        px(35, y, CLAY_L[6]);
      }
      seg(35, 30, 100, 30, CLAY_L[7]);
      seg(35, 31, 100, 31, CLAY_L[6]);
      // 正面と右側面の角エッジ（日陰境界）
      for (let y = 29; y <= 135; y++) {
        px(100, y, CLAY_L[1]);
        px(101, y, CLAY_R[4]);
      }
      // 右側面（暖かな陰）
      poly([[101, 29], [130, 36], [130, 127], [101, 136]], (x, y) => {
        const light = 0.72 - (x - 101) / 68 - (y - 30) / 310;
        return adobeTex(x, y, CLAY_R, light, 0.24);
      });

      // 屋上の胸壁クレネル（正面3つ＋側面2つ）
      for (const cx of [32, 57, 82]) {
        rect(cx, 17, 19, 13, (x, y) => adobeTex(x, y, CLAY_L, 0.86 - (x - cx) / 55 - (y - 17) / 40, 0));
        seg(cx, 17, cx + 18, 17, CLAY_L[7]);
        seg(cx, 18, cx + 18, 18, CLAY_L[6]);
        seg(cx, 17, cx, 29, CLAY_L[7]);
        // 小さな泥のひさし影
        seg(cx, 30, cx + 18, 30, CLAY_L[1]);
      }
      // 胸壁隙間の奥側土壁陰
      for (const cx of [51, 76]) {
        rect(cx, 25, 6, 4, CLAY_R[2]);
      }
      poly([[101, 17], [114, 20], [114, 33], [101, 29]], (x, y) => adobeTex(x, y, CLAY_R, 0.68, 0.24));
      seg(101, 17, 114, 20, CLAY_R[5]);
      poly([[121, 22], [130, 24], [130, 36], [121, 34]], (x, y) => adobeTex(x, y, CLAY_R, 0.56, 0.24));
      seg(121, 22, 130, 24, CLAY_R[5]);

      // 上部の細長い換気スリット窓（2本＋土壁枠）
      for (const wx of [59, 73]) {
        rect(wx - 2, 34, 11, 3, CLAY_L[1]);
        rect(wx, 37, 7, 6, (x, y) => y < 39 ? DOOR[0] : DOOR[1]);
        seg(wx, 43, wx + 6, 43, CLAY_L[6]);
      }

      // 正面のアーチ型板扉（下中央）
      poly([[51, 136], [51, 116], [54, 110], [60, 106], [67, 105], [74, 106], [80, 110], [83, 116], [83, 136]], (x, y) => {
        if (x < 55 || y < 110) return DOOR[0];
        if ((x - 51) % 7 === 0) return DOOR[0];
        const grain = Math.floor(sNoise(x * 0.45, y * 0.14) * 2.2);
        return DOOR[clamp(1 + grain + (x > 74 ? 1 : 0), 0, 3)];
      });
      // 鉄鋲と木製門金具
      for (const by of [118, 128]) {
        rect(54, by, 25, 2, DOOR[0]);
        for (const rx of [57, 64, 71, 76]) px(rx, by, BASE[4]);
      }
      px(77, 123, WOOD[5]); px(77, 124, WOOD[4]);
      // 扉アーチの日差しリム & リンテル梁
      seg(83, 136, 83, 116, CLAY_L[6]);
      seg(51, 136, 51, 116, CLAY_L[0]);
      woodBar(47, 100, 86, 100, 5);
      // リンテル下の影
      seg(48, 105, 85, 105, CLAY_L[0]);

      // 右側面の格子小窓
      poly([[110, 105], [123, 102], [123, 119], [110, 122]], (x, y) => y < 109 ? DOOR[0] : DOOR[1]);
      for (const kx of [114, 119]) seg(kx, 104, kx, 120, WOOD[3]);
      seg(110, 112, 123, 109, WOOD[3]);
      seg(110, 113, 123, 110, WOOD[1]);
    }, OUT_CLAY_L, OUT_CLAY_D);

    // 3. 突き出した丸太の梁（ビガス）と乾燥用横棒＋壁に落ちる柔らかな影
    // 壁面影
    for (const py of [48, 76, 103]) {
      rect(34, py + 4, 66, 3, CLAY_L[0]);
    }
    // 束の裏に落ちる影
    for (const bx of [41, 58, 75, 91]) rect(bx - 5, 52, 11, 20, CLAY_L[0]);
    for (const bx of [44, 67, 89]) rect(bx - 5, 80, 11, 21, CLAY_L[0]);

    part(() => {
      // 上端の突き出し丸太（ビガス）
      for (const vx of [38, 54, 71, 88]) {
        rect(vx, 32, 6, 5, (x, y) => {
          const d = Math.hypot((x - (vx + 3)) / 3, (y - 34.5) / 2.5);
          if (d < 0.45) return WOOD[0];
          return WOOD[y < 34 ? 4 : 2];
        });
        seg(vx, 37, vx + 5, 37, CLAY_L[0]);
      }
      // 正面の乾燥ポール3本
      woodBar(28, 43, 106, 43, 5);
      woodBar(28, 71, 106, 71, 5);
      woodBar(28, 99, 106, 99, 5);
      // 端のロープ巻き
      for (const py of [43, 71, 99]) {
        rect(30, py - 1, 3, 7, ROPE[2]);
        rect(101, py - 1, 3, 7, ROPE[1]);
      }
      // 右側面の乾燥ポール2本
      woodBar(101, 46, 134, 52, 4);
      woodBar(101, 74, 134, 80, 4);
    }, OUT_CLAY_L, OUT_CLAY_D);

    baseLayer.set(main);
  }

  function drawPod(x, y, dir, bright, len, glint) {
    const sx = Math.round(x), sy = Math.round(y);
    for (let k = 0; k < len; k++) {
      const t = k / (len - 1);
      const curve = Math.round(dir * t * t * 3.8);
      // 先端へ向かって細くなる艶やかな唐辛子シルエット
      const hw = t < 0.25 ? 1.8 : (t < 0.65 ? 1.6 - (t - 0.25) * 1.1 : 1.0 - (t - 0.65) * 2.2);
      const wMax = Math.max(0, Math.round(hw));
      const py = sy + k;
      for (let dw = -wMax; dw <= wMax; dw++) {
        const px0 = sx + curve + dw;
        let idx = bright + (dw < 0 ? 1.4 : (dw > 0 ? -1.4 : 0.4)) + (t < 0.45 ? 0.6 : -t * 1.3);
        if (glint && k >= 2 && k <= 4 && dw <= 0 && dw >= -1) {
          px(px0, py, k === 3 ? W : CHILI[8]);
          continue;
        }
        if (k >= 2 && k <= 5 && dw === -wMax && bright >= 3) idx = 7;
        px(px0, py, CHILI[clamp(Math.round(idx), 0, CHILI.length - 1)]);
      }
    }
    // 緑のヘタ（ガク）
    px(sx - 1, sy - 1, STEM[2]);
    px(sx, sy - 1, STEM[4]);
    px(sx + 1, sy - 1, STEM[1]);
    px(sx, sy - 2, STEM[3]);
  }

  function chiliBundle(ax, ay, len, sway, phase, glintOn) {
    part(() => {
      // 掛け紐
      seg(ax, ay - 2, ax, ay + 4, ROPE[2]);
      seg(ax + 1, ay - 2, ax + 1, ay + 4, ROPE[1]);
      const rows = Math.max(3, Math.floor(len / 5.4));
      for (let r = rows - 1; r >= 0; r--) {
        const t = r / rows;
        const ry = ay + 5 + Math.round(r * 5.0);
        const rx = ax + Math.round(sway * (0.2 + t * 0.85));
        const g1 = glintOn && r === 1;
        drawPod(rx - 5, ry, -1, 4.4 - t * 1.0, 11, false);
        drawPod(rx + 5, ry, 1, 2.7 - t * 0.9, 11, g1);
        drawPod(rx - 2, ry + 1, -1, 5.1 - t * 1.0, 12, g1 && r === 1);
        drawPod(rx + 2, ry + 1, 1, 3.8 - t * 0.9, 12, false);
        drawPod(rx, ry + 2, (r + phase) % 2 ? 1 : -1, 5.5 - t * 1.1, 11, false);
      }
      // てっぺんの結び紐と葉ヘタ冠
      const hx = ax + Math.round(sway * 0.15);
      rect(hx - 4, ay + 3, 9, 3, (x, y) => STEM[clamp(y === ay + 3 ? 4 : (x < hx ? 3 : 1), 0, 5)]);
      rect(hx - 2, ay + 2, 5, 2, ROPE[2]);
    }, OUT_CHILI_L, OUT_CHILI_D);
  }

  buildStatic();

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const wind = Math.sin(a) * 3.0 + Math.sin(a * 2 + 0.7) * 1.1;
    main.set(baseLayer);

    // 唐辛子リスタの艶ハイライト循環
    const glintIdx = Math.floor(f / 4) % 12;

    // 正面上段 4束
    [39, 57, 74, 92].forEach((bx, i) => {
      const s = wind * 0.9 + Math.sin(a + i * 1.15) * 1.6;
      chiliBundle(bx, 47, 17 + (i % 2) * 3, s, i, glintIdx === i);
    });
    // 正面中段 3束
    [41, 66, 90].forEach((bx, i) => {
      const s = wind * 1.05 + Math.sin(a + i * 1.45 + 0.8) * 1.5;
      chiliBundle(bx, 75, 19 - (i === 1 ? 2 : 0), s, i + 3, glintIdx === i + 4);
    });
    // 正面下段の両脇 2束（扉の左右を彩る）
    chiliBundle(38, 103, 18, wind + Math.sin(a + 2.1) * 1.4, 6, glintIdx === 8);
    chiliBundle(95, 103, 18, wind + Math.sin(a + 0.4) * 1.4, 7, glintIdx === 9);

    // 右側面 4束
    chiliBundle(110, 50, 17, wind * 0.75 + Math.sin(a + 1.8) * 1.1, 2, glintIdx === 10);
    chiliBundle(124, 52, 16, wind * 0.70 + Math.sin(a + 2.7) * 1.1, 4, false);
    chiliBundle(111, 78, 18, wind * 0.75 + Math.sin(a + 3.4) * 1.1, 1, glintIdx === 11);
    chiliBundle(125, 80, 16, wind * 0.70 + Math.sin(a + 0.9) * 1.1, 5, false);

    // 乾いた砂風に流される小さな砂ぼこり粒
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % P;
      if (t >= 26) continue;
      const p = t / 26;
      const x = 112 + i * 6 + p * 34;
      const y = (i === 0 ? 34 : (i === 1 ? 92 : 132)) - Math.sin(p * Math.PI * 2) * 3.5;
      if (x >= 10 && x <= N - 10 && y >= 10 && y <= N - 10) {
        part(() => {
          px(x, y, DUST[2]);
          if (p > 0.2 && p < 0.8) px(x + 1, y, DUST[1]);
        }, DUST[0], DUST[0]);
      }
    }
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spice_drying_tower_hi;
},
function(){
const ribbon_maypole_dance_hi = (() => {
  // 虹色の紐が編まれる五月柱遊び 12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_L = rgb("#483f5e");
  const OUT_D = rgb("#21162c");
  const OUT_G = rgb("#1f4024");
  const POLE = R("#8e99b5", "#adb8d1", "#cbd4e6", "#e4eaf5", "#f3f6fc", "#ffffff");
  const GOLD = R("#6b3f0e", "#945b16", "#bd7e22", "#e0a534", "#f5ca52", "#ffe682", "#fff6c2");
  const GRASS = R("#1a3e1c", "#2a5d25", "#3f7e30", "#589f3c", "#76bd4d", "#9ad664", "#c2eb88");
  const LEAF = R("#143b20", "#225a2b", "#347b38", "#4d9e48", "#6ec05c", "#98de7a");
  const FLOWERS = [
    R("#a82c5a", "#e85484", "#ff8eb0", "#ffd0de"),
    R("#b07410", "#f0b428", "#ffe064", "#fff4b0"),
    R("#96a4c2", "#d4def0", "#eef3fc", "#ffffff"),
    R("#2460b0", "#4a94ec", "#8ec8ff", "#d4ecff")
  ];
  // 赤・黄・青・緑 絹光沢リボンの多階調ランプ
  const RIBS = [
    R("#5e0d1d", "#8d182b", "#bf2839", "#e63e4a", "#fa6b6e", "#ff9da0", "#ffd2d4"),
    R("#6b4208", "#9a6410", "#c98b1a", "#edb42a", "#ffd44c", "#ffe888", "#fff6c4"),
    R("#0e2b6b", "#18469a", "#2668cc", "#3a8ee8", "#68b6fa", "#a0d6ff", "#d8f0ff"),
    R("#0f4222", "#1b6434", "#2a8b48", "#3db55e", "#68d87e", "#9ef0a4", "#d6ffda")
  ];
  const RIB_OUT = [rgb("#440a16"), rgb("#523008"), rgb("#0c1f4d"), rgb("#0c2e1a")];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= cy + ry + 0.5; y++) {
      for (let x = Math.ceil(cx - rx - 0.5); x <= cx + rx + 0.5; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edgeL = OUT_L, edgeD = OUT_D) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(N - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(N - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      const row = y * N;
      for (let x = xlo; x <= xhi; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nL = temp[i - 1], nR = temp[i + 1], nU = temp[i - N], nD = temp[i + N];
        if (nL || nR || nU || nD) {
          main[i] = (nL || nU) ? edgeD : edgeL;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function flower(cx, cy, ramp, r = 3.2) {
    for (let i = 0; i < 5; i++) {
      const ag = i * Math.PI * 2 / 5;
      oval(cx + Math.cos(ag) * r * 0.68, cy + Math.sin(ag) * r * 0.68, r * 0.56, r * 0.46, (x, y, u, v) =>
        ramp[clamp(Math.floor((0.55 - 0.3 * u - 0.35 * v) * ramp.length), 0, ramp.length - 1)]);
    }
    oval(cx, cy, r * 0.35, r * 0.35, FLOWERS[1][2]);
  }

  function drawRibbonSlice(points, ramp, edgeCol) {
    part(() => {
      for (let i = 0; i < points.length; i++) {
        const [x, y, hw, hi, t] = points[i];
        const iw = Math.max(1, Math.round(hw));
        const glint = Math.exp(-Math.pow((t - 0.42 + hi * 0.2) * 3.2, 2)) * 0.26;
        for (let dx = -iw; dx <= iw; dx++) {
          const u = dx / iw;
          // 絹リボンの折り返し光沢と中央の明るい膨らみ
          const sheen = (1 - u * u) * 0.20 + hi * 0.36 + glint;
          const rim = (dx === -iw) ? 0.16 : (dx === iw ? -0.18 : 0);
          const idx = clamp(Math.floor((0.46 + sheen + rim) * ramp.length + bayer(Math.round(x + dx), Math.round(y)) * 0.4), 0, ramp.length - 1);
          px(x + dx, y, ramp[idx]);
        }
        // 繋ぎ目の縦隙間を防ぐため次の点まで1px埋める
        if (i + 1 < points.length) {
          const [nx, ny] = points[i + 1];
          const mx = (x + nx) * 0.5, my = (y + ny) * 0.5;
          const midIdx = clamp(Math.floor((0.48 + hi * 0.35 + glint) * ramp.length), 0, ramp.length - 1);
          for (let dx = -iw + 1; dx <= iw - 1; dx++) px(mx + dx, my, ramp[midIdx]);
        }
      }
    }, edgeCol, OUT_D);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const cx = 82;

    // 1. 芝生と小花の丸いマウンド
    part(() => {
      oval(cx, 139, 44, 11.5, (x, y, u, v) => {
        const tuft = (hash2(x >> 1, y) - 0.5) * 0.22;
        const l = 0.55 - 0.28 * u - 0.55 * v + tuft;
        if (v > 0.52) return GRASS[l > 0.3 ? 1 : 0];
        return GRASS[clamp(Math.floor(l * GRASS.length + bayer(x, y) * 0.35), 0, GRASS.length - 1)];
      });
      // 手前を彩る草の房
      for (const gx of [46, 56, 66, 98, 108, 118]) {
        const dir = gx < cx ? -1 : 1;
        px(gx, 133, GRASS[4]); px(gx + dir, 131, GRASS[5]);
        px(gx + dir * 2, 133, GRASS[3]); px(gx, 134, GRASS[2]);
      }
      // 芝生の小花
      flower(55, 137, FLOWERS[0], 2.8);
      flower(107, 139, FLOWERS[1], 2.8);
      flower(70, 142, FLOWERS[2], 2.4);
      flower(95, 136, FLOWERS[3], 2.4);
    }, OUT_G, OUT_D);

    // 2. 8本の虹色リボン計算（半数CW・半数CCWに編まれる）
    const segsBack = [], segsFront = [];
    const steps = 82;
    const wrapBase = 45;
    const totalH = 88;
    for (let r = 0; r < 8; r++) {
      const ci = r % 4;
      const ramp = RIBS[ci];
      const edgeCol = RIB_OUT[ci];
      const dir = r % 2 === 0 ? 1 : -1;
      const startAng = r * Math.PI / 4 + dir * a;
      let run = [], prevFront = null;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const y = wrapBase + t * totalH;
        const flare = Math.pow(Math.max(0, (t - 0.14) / 0.86), 1.40) * 57;
        const radius = 8.0 + flare + Math.sin(t * 7.2 - a * 2 + r) * 3.4 * t;
        const theta = startAng + dir * t * 2.55;
        const x = cx + Math.cos(theta) * radius;
        const z = Math.sin(theta);
        const front = z >= 0;
        const hw = t > 0.88 ? 2.1 - (t - 0.88) * 10 : 2.2 + 1.0 * Math.abs(Math.cos(theta));
        const pt = [x, y, hw, z, t];
        if (prevFront === null || prevFront === front) run.push(pt);
        else {
          if (run.length) (prevFront ? segsFront : segsBack).push({ pts: run, ramp, edgeCol });
          run = [pt];
        }
        prevFront = front;
      }
      if (run.length) (prevFront ? segsFront : segsBack).push({ pts: run, ramp, edgeCol });
    }

    // 奥側リボン
    for (const s of segsBack) drawRibbonSlice(s.pts, s.ramp, s.edgeCol);

    // 3. 白い五月柱本体（丸み陰影＋上部に美しく編み込まれたダイヤ格子リボン）
    part(() => {
      for (let y = 29; y <= 135; y++) {
        for (let dx = -6; dx <= 6; dx++) {
          const u = dx / 6;
          const x = cx + dx;
          // 綺麗に巻き付く斜め編み込みバンド (45..92px)
          if (y >= 45 && y <= 92) {
            const p1 = (Math.floor(((y - f * 0.65) + dx * 1.45 + 160) / 5)) & 3;
            const p2 = (Math.floor(((y + f * 0.65) - dx * 1.45 + 160) / 5)) & 3;
            const check = ((Math.floor((y + dx) / 3) & 1) === 0);
            const ramp = RIBS[check ? p1 : p2];
            const cyl = 0.58 - u * 0.36 + (check ? 0.08 : -0.06);
            px(x, y, ramp[clamp(Math.floor(cyl * ramp.length + bayer(x, y) * 0.35), 0, ramp.length - 1)]);
          } else {
            const cyl = 0.68 - u * 0.48 + Math.exp(-Math.pow((u + 0.38) * 3.0, 2)) * 0.25;
            px(x, y, POLE[clamp(Math.floor(cyl * POLE.length + bayer(x, y) * 0.35), 0, POLE.length - 1)]);
          }
        }
      }
      // 柱の根元の金金具カラー
      rect(cx - 8, 128, 17, 6, (x, y) => {
        const u = (x - cx) / 8;
        const rim = y === 128 ? 0.22 : (y === 133 ? -0.22 : 0);
        return GOLD[clamp(Math.floor((0.58 - u * 0.38 + rim) * GOLD.length), 0, GOLD.length - 1)];
      });
      // 中ほどの細い装飾金帯
      rect(cx - 7, 94, 15, 3, (x, y) => GOLD[clamp(Math.floor((0.6 - (x - cx) / 14) * GOLD.length), 0, GOLD.length - 1)]);
    }, OUT_L, OUT_D);

    // 手前側リボン（柱の前面で鮮やかに交差する）
    for (const s of segsFront) drawRibbonSlice(s.pts, s.ramp, s.edgeCol);

    // 4. 頂点の黄金フィニアル＋緑の花輪リース＋回転する花々
    part(() => {
      // 黄金の飾り玉フィニアル
      oval(cx, 23, 7.2, 6.8, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const spec = Math.pow(Math.max(0, -0.4 * u - 0.5 * v + 0.7 * z), 6) * 0.4;
        const l = 0.2 + 0.65 * Math.max(0, -0.4 * u - 0.5 * v + 0.7 * z) + spec;
        return GOLD[clamp(Math.floor(l * GOLD.length), 0, GOLD.length - 1)];
      });
      // てっぺんの尖り装飾
      rect(cx - 2, 14, 5, 4, (x, y) => GOLD[x < cx ? 5 : 2]);
      px(cx, 12, GOLD[6]);
      // フィニアル受け皿
      rect(cx - 6, 29, 13, 4, (x, y) => GOLD[clamp(Math.floor((0.55 - (x - cx) / 11 + (y === 29 ? 0.2 : -0.15)) * GOLD.length), 0, GOLD.length - 1)]);

      // ボリューム豊かな緑のリース冠
      oval(cx, 41, 30, 10.5, (x, y, u, v) => {
        const leafPat = Math.sin(Math.atan2(v, u) * 14 + (x + y) * 0.2) * 0.22;
        const l = 0.52 - 0.28 * u - 0.55 * v + leafPat;
        return LEAF[clamp(Math.floor(l * LEAF.length + bayer(x, y) * 0.35), 0, LEAF.length - 1)];
      });
      // 外周の突き出た葉っぱチップ
      for (let i = 0; i < 16; i++) {
        const fa = i * Math.PI / 8 + a * 0.5;
        const lx = cx + Math.cos(fa) * 29;
        const ly = 41 + Math.sin(fa) * 9.5;
        oval(lx, ly, 3.8, 2.5, LEAF[Math.sin(fa) < 0 ? 4 : 2]);
      }
      // リースの色とりどりの花々
      for (let i = 0; i < 10; i++) {
        const fa = i * Math.PI / 5 + a * 0.5;
        const fx = cx + Math.cos(fa) * 24.5;
        const fy = 41 + Math.sin(fa) * 6.5;
        flower(fx, fy, FLOWERS[i % 4], Math.sin(fa) > 0 ? 3.8 : 3.0);
      }
    }, OUT_G, OUT_D);

    // 5. そよ風に舞う小さな花びら3枚
    for (let i = 0; i < 3; i++) {
      const p = (f + i * 16) % P;
      const fx = (i === 0 ? 28 : (i === 1 ? 136 : 44)) + Math.sin(a + i * 1.9) * 10;
      const fy = 48 + (p * 1.45) % 74;
      if (fy < 122) {
        const fc = FLOWERS[i % 3];
        part(() => {
          px(fx, fy, fc[2]); px(fx + 1, fy, fc[1]); px(fx, fy + 1, fc[1]);
        }, fc[0], OUT_D);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ribbon_maypole_dance_hi;
},
function(){
const stained_glass_solderer_hi = (() => {
  // 鉛線を組むステンド窓ガラス師 12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_L = rgb("#463856");
  const OUT_D = rgb("#1c1426");
  const SKIN = R("#a66350", "#c47d64", "#df9a7c", "#f2b89b", "#fcd0b6", "#ffe4d1", "#fff2e6");
  const HAIR = R("#261412", "#3b1f18", "#542e20", "#6e402b", "#8a5538", "#a86e4a");
  const SHIRT = R("#7c8aa2", "#9aa8c0", "#b8c4d8", "#d6dfee", "#ebf0f8", "#ffffff");
  const APRON = R("#132b59", "#1d4180", "#295aa8", "#3a75cc", "#5393e6", "#7ab3f8", "#a8d2ff");
  const BOOT = R("#1f120e", "#362018", "#523224", "#704632", "#8e5d44");
  const BRASS = R("#5e3910", "#8a5718", "#b87c24", "#dfa336", "#f7cc54", "#ffe88c", "#fff8cc");
  const IRON = R("#384252", "#526074", "#728199", "#98a7bd", "#c2cde0", "#e6eef8");
  const GLASS_A = R("#0e3068", "#184c96", "#286ecc", "#4294ea", "#72bcfa", "#a8dcff", "#def3ff");
  const GLASS_B = R("#0b3e58", "#146282", "#208ab0", "#38b4d8", "#6ed8f2", "#b2f0ff", "#e8fcff");
  const GLASS_G = R("#70440c", "#aa6d18", "#dc9c26", "#f7c848", "#ffe680", "#fff7c8");
  const LEAD = R("#202634", "#343d4e", "#4f5a70", "#727e96");
  const WOOD = R("#321b0e", "#4f2c17", "#6f4022", "#8f562e", "#ae6e40", "#c98b58");
  const SPARK = R("#ff781c", "#ffb234", "#ffe86c", "#ffffff");
  const SMOKE = R("#b6bfd4", "#d6deee", "#eff3fa");
  const CHEEK = rgb("#f2948e");
  const W = rgb("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 0.75));
    const rr = Math.ceil(r);
    const r2 = r * r + 0.35;
    const isFn = typeof fn === "function";
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const ix = Math.round(x0 + (x1 - x0) * t), iy = Math.round(y0 + (y1 - y0) * t);
      if (r <= 0.6) px(ix, iy, isFn ? fn(ix, iy, 0, 0, t) : fn);
      else {
        for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r2) px(ix + dx, iy + dy, isFn ? fn(ix + dx, iy + dy, dx / r, dy / r, t) : fn);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= cy + ry + 0.5; y++) {
      for (let x = Math.ceil(cx - rx - 0.5); x <= cx + rx + 0.5; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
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
  function part(fn, edgeL = OUT_L, edgeD = OUT_D) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(N - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(N - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      const row = y * N;
      for (let x = xlo; x <= xhi; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nL = temp[i - 1], nR = temp[i + 1], nU = temp[i - N], nD = temp[i + N];
        if (nL || nR || nU || nD) {
          main[i] = (nL || nU) ? edgeD : edgeL;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r, edgeCol) {
    if (r < 1) return;
    const x = Math.round(cx), y = Math.round(cy), rr = Math.round(r);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= rr; k++) {
        const c = k >= rr - 1 ? edgeCol : W;
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
    }, edgeCol, OUT_D);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const bob = Math.round(Math.sin(a * 2) * 1.4);
    const tipT = 0.5 + 0.5 * Math.sin(a);
    const tipX = Math.round(41 + tipT * 17);
    const tipY = Math.round(98 - tipT * 10);
    const sweep = ((f + 10) % 24) * 5 - 38;

    // 1. 左手前の木製作業台と青いステンドグラスパネル
    part(() => {
      // 作業台天板＆脚
      rect(18, 128, 62, 10, (x, y) => {
        const g = Math.floor((hash2(x >> 2, y) - 0.5) * 1.2);
        return WOOD[clamp((y < 131 ? 4 : (y > 135 ? 1 : 2)) + g, 0, WOOD.length - 1)];
      });
      rect(22, 138, 8, 9, (x, y) => WOOD[x < 25 ? 2 : 0]);
      rect(66, 138, 8, 9, (x, y) => WOOD[x < 69 ? 2 : 0]);
      // ステンドグラスパネル
      poly([[21, 71], [69, 66], [73, 127], [25, 132]], (x, y) => {
        const dx = x - 47, dy = y - 99;
        const sheen = Math.abs((x - 21) - (y - 71) - sweep) <= 4 ? 1 : 0;
        const ripple = Math.sin(x * 0.25 + y * 0.18) * 0.1;
        // 鉛線グリッド判定
        const onCross = Math.abs(dx) <= 1.2 || Math.abs(dy) <= 1.2;
        const onDiag = Math.abs(Math.abs(dx) - Math.abs(dy) * 0.92) < 1.35;
        const dMid = Math.abs(dx) + Math.abs(dy);
        if (Math.abs(dMid - 10) < 1.4 || onCross || onDiag) {
          return LEAD[clamp(onCross && dy < 0 ? 3 : (dx < 0 ? 2 : 1), 0, 3)];
        }
        if (dMid < 10) {
          const gv = 0.58 - (dx + dy) / 28 + ripple + sheen * 0.35;
          return sheen && dx < 0 ? W : GLASS_G[clamp(Math.floor(gv * GLASS_G.length), 0, GLASS_G.length - 1)];
        }
        const ramp = (dx * dy > 0) ? GLASS_A : GLASS_B;
        const gv = 0.56 - (dx + dy) / 56 + ripple + sheen * 0.32;
        const k = clamp(Math.floor(gv * ramp.length + bayer(x, y) * 0.4), 0, ramp.length - 1);
        return ramp[k];
      });
      // 外周の鉛線枠（立体面取り）
      seg(21, 71, 69, 66, 2.2, (qx, qy, ux, uy) => LEAD[uy < 0 ? 3 : 1]);
      seg(69, 66, 73, 127, 2.2, (qx, qy, ux) => LEAD[ux < 0 ? 2 : 0]);
      seg(21, 71, 25, 132, 2.2, (qx, qy, ux) => LEAD[ux < 0 ? 3 : 1]);
      seg(25, 132, 73, 127, 2.2, (qx, qy, ux, uy) => LEAD[uy < 0 ? 2 : 0]);
      // コーナー真鍮留め鋲
      for (const [bx, by] of [[21, 71], [69, 66], [73, 127], [25, 132]]) {
        oval(bx, by, 2.2, 2.2, (x, y, u, v) => BRASS[v < 0 ? 5 : 2]);
      }
    }, OUT_L, OUT_D);

    // 2. 職人（右側）
    const cx = 109;
    // ブーツ
    part(() => {
      oval(cx - 12, 139, 10.5, 6.2, (x, y, u, v) => BOOT[clamp(Math.floor((0.6 - 0.3 * u - 0.5 * v) * BOOT.length), 0, BOOT.length - 1)]);
      oval(cx + 12, 139, 10.5, 6.2, (x, y, u, v) => BOOT[clamp(Math.floor((0.6 - 0.3 * u - 0.5 * v) * BOOT.length), 0, BOOT.length - 1)]);
    }, OUT_L, OUT_D);

    // 白いシャツ＆青い作業エプロン
    part(() => {
      // 白シャツ袖・肩
      poly([[cx - 22, 81 + bob], [cx + 22, 81 + bob], [cx + 27, 109 + bob], [cx - 27, 109 + bob]], (x, y) => {
        const l = 0.72 - (x - (cx - 24)) / 66 - (y - 81) / 140;
        return SHIRT[clamp(Math.floor(l * SHIRT.length + bayer(x, y) * 0.35), 0, SHIRT.length - 1)];
      });
      // 青い厚手キャンバスエプロン（縫い目・ひだ・ステッチ質感）
      poly([[cx - 17, 79 + bob], [cx + 16, 79 + bob], [cx + 23, 134 + bob], [cx - 24, 134 + bob]], (x, y) => {
        const fold = Math.sin((x - cx) * 0.22) * (y > 98 ? 0.14 : 0.04);
        const weave = ((x + y) & 1) ? 0.04 : -0.04;
        const l = 0.68 - (x - (cx - 20)) / 56 - (y - 79) / 190 + fold + weave;
        if (Math.abs(x - (cx - 15)) < 1 && y % 4 < 2) return BRASS[4];
        if (Math.abs(x - (cx + 14)) < 1 && y % 4 < 2) return BRASS[3];
        return APRON[clamp(Math.floor(l * APRON.length + bayer(x, y) * 0.35), 0, APRON.length - 1)];
      });
      // 肩紐と真鍮バックル
      rect(cx - 14, 78 + bob, 5, 13, (x, y) => APRON[x < cx - 12 ? 4 : 2]);
      rect(cx + 10, 78 + bob, 5, 13, (x, y) => APRON[x < cx + 12 ? 3 : 1]);
      for (const bx of [cx - 15, cx + 9]) {
        rect(bx, 86 + bob, 7, 5, (x, y) => BRASS[y < 88 + bob ? 5 : 2]);
        rect(bx + 2, 87 + bob, 3, 3, APRON[1]);
      }
      // 前ポケット＋工具（真鍮定規と鉄ペンチ）
      rect(cx - 10, 108 + bob, 20, 14, APRON[0]);
      rect(cx - 9, 109 + bob, 18, 12, (x, y) => APRON[clamp(Math.floor((0.55 - (x - cx) / 28) * APRON.length), 0, APRON.length - 1)]);
      // ポケットステッチ
      for (let sx = cx - 8; sx <= cx + 7; sx += 3) px(sx, 111 + bob, BRASS[4]);
      // 覗く工具
      rect(cx + 2, 101 + bob, 4, 8, (x, y) => BRASS[x < cx + 4 ? 5 : 2]);
      rect(cx - 4, 102 + bob, 4, 7, (x, y) => IRON[x < cx - 2 ? 4 : 2]);
    }, OUT_L, OUT_D);

    // 頭部（茶髪・優しい肌・大きな真鍮フレーム保護眼鏡）
    part(() => {
      // 後ろ髪ボリューム
      oval(cx + 2, 48 + bob, 27, 25, (x, y, u, v) => {
        const strand = Math.sin(Math.atan2(v, u) * 16) * 0.14;
        const l = 0.62 - 0.3 * u - 0.45 * v + strand;
        return HAIR[clamp(Math.floor(l * HAIR.length), 0, HAIR.length - 1)];
      });
      // 外ハネの髪房
      oval(cx + 22, 56 + bob, 9.5, 10.5, (x, y, u, v) => HAIR[clamp(Math.floor((0.5 - 0.35 * v) * HAIR.length), 0, HAIR.length - 1)]);
      oval(cx + 20, 36 + bob, 10.5, 8.2, (x, y, u, v) => HAIR[clamp(Math.floor((0.68 - 0.35 * v) * HAIR.length), 0, HAIR.length - 1)]);
      // 首と顔
      rect(cx - 10, 71 + bob, 17, 9, SKIN[1]);
      oval(cx - 5, 53 + bob, 20.5, 19.2, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.25 + 0.72 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z);
        return SKIN[clamp(Math.floor(l * SKIN.length + bayer(x, y) * 0.35), 0, SKIN.length - 1)];
      });
      // 前髪房分け
      poly([
        [cx - 24, 44 + bob], [cx - 17, 27 + bob], [cx + 10, 24 + bob], [cx + 26, 39 + bob],
        [cx + 22, 48 + bob], [cx + 10, 36 + bob], [cx - 2, 42 + bob], [cx - 12, 37 + bob], [cx - 17, 47 + bob]
      ], (x, y) => {
        const s = Math.sin((x - cx) * 0.35) * 0.14;
        const l = 0.74 - (y - (24 + bob)) / 42 + s;
        return HAIR[clamp(Math.floor(l * HAIR.length), 0, HAIR.length - 1)];
      });
      // 優しい頬赤みと微笑み口
      oval(cx - 17, 61 + bob, 4.2, 2.4, CHEEK);
      oval(cx - 2, 61 + bob, 3.8, 2.2, CHEEK);
      seg(cx - 12, 66 + bob, cx - 5, 66 + bob, 1.0, rgb("#a84d4a"));
      px(cx - 13, 65 + bob, rgb("#b85f5a"));
      px(cx - 4, 65 + bob, rgb("#b85f5a"));

      // 保護眼鏡のベルト＆真鍮ブリッジ＆丸いクリアレンズ
      rect(cx + 14, 49 + bob, 12, 5, (x, y) => BOOT[y < 51 + bob ? 3 : 1]);
      rect(cx - 26, 46 + bob, 45, 5, (x, y) => BRASS[y < 48 + bob ? 5 : 2]);
      for (const gx of [cx - 15, cx + 5]) {
        oval(gx, 51 + bob, 9.6, 8.8, (x, y, u, v) => {
          const l = 0.55 - 0.35 * u - 0.45 * v;
          return BRASS[clamp(Math.floor(l * BRASS.length), 0, BRASS.length - 1)];
        });
        oval(gx, 51 + bob, 6.4, 5.8, (x, y, u, v) => {
          if (Math.hypot(u + 0.1, v - 0.15) < 0.34) return OUT_D; // 瞳
          if (Math.abs(u + v + 0.55) < 0.28) return W; // 斜めレンズ反射光
          return GLASS_B[clamp(Math.floor((0.65 - 0.35 * v - 0.2 * u) * GLASS_B.length), 0, GLASS_B.length - 1)];
        });
        // 瞳キャッチライト
        px(gx - 2, 50 + bob, W);
      }
    }, OUT_L, OUT_D);

    // 3. 右腕（肩から自然にしなる袖と袖口）とハンダごて
    const handX = 85, handY = 95 + bob;
    part(() => {
      seg(cx + 10, 88 + bob, 98, 96 + bob, 5.2, (qx, qy, ux, uy) => SHIRT[clamp(Math.floor((0.64 - 0.38 * uy) * SHIRT.length), 0, SHIRT.length - 1)]);
      seg(98, 96 + bob, handX + 3, handY, 4.6, (qx, qy, ux, uy) => SHIRT[clamp(Math.floor((0.66 - 0.40 * uy) * SHIRT.length), 0, SHIRT.length - 1)]);
      oval(handX + 6, handY + 1, 2.2, 4.8, SHIRT[4]);
      oval(handX, handY, 6.0, 5.5, (x, y, u, v) => SKIN[clamp(Math.floor((0.68 - 0.3 * u - 0.4 * v) * SKIN.length), 0, SKIN.length - 1)]);
      // 木製グリップ柄
      seg(handX - 2, handY, handX - 15, handY - 3, 4.4, (qx, qy, ux, uy) => WOOD[clamp(Math.floor((0.55 - 0.4 * uy) * WOOD.length), 0, WOOD.length - 1)]);
      // 金属カラーと軸と先端チップ
      seg(handX - 16, handY - 3, tipX + 6, tipY + 2, 2.3, (qx, qy, ux, uy) => IRON[clamp(Math.floor((0.55 - 0.45 * uy) * IRON.length), 0, IRON.length - 1)]);
      seg(tipX + 6, tipY + 2, tipX, tipY, 1.8, (qx, qy, ux, uy) => IRON[clamp(Math.floor((0.75 - 0.35 * uy) * IRON.length), 0, IRON.length - 1)]);
    }, OUT_L, OUT_D);

    // パネルを支える左手
    part(() => {
      oval(69, 111, 5.4, 5.2, (x, y, u, v) => SKIN[clamp(Math.floor((0.68 - 0.3 * u - 0.4 * v) * SKIN.length), 0, SKIN.length - 1)]);
    }, OUT_L, OUT_D);

    // 4. ハンダ先端の小さな光＋弾ける火花＋細いフラックス煙
    const glow = (f % 8) < 5;
    if (glow) {
      part(() => {
        oval(tipX, tipY, 2.6, 2.6, W);
        px(tipX - 3, tipY, SPARK[2]); px(tipX + 3, tipY, SPARK[1]);
        px(tipX, tipY - 3, SPARK[2]); px(tipX, tipY + 3, SPARK[0]);
      }, SPARK[0], OUT_D);
    }
    for (let s = 0; s < 3; s++) {
      const st = (f + s * 7) % 18;
      if (st < 9) {
        const sx = tipX + (s === 0 ? -st * 2.1 : (s === 1 ? st * 1.4 : -st * 0.6));
        const sy = tipY - st * 2.5 + st * st * 0.32;
        if (sx >= 8 && sx <= N - 9 && sy >= 8 && sy <= N - 9) {
          part(() => px(sx, sy, st < 4 ? SPARK[3] : SPARK[1]), SPARK[0], OUT_D);
        }
      }
    }
    // 細いフラックス煙（完全不透明・淡いグレー縁）
    const smokePts = [];
    for (let k = 0; k < 28; k += 2) {
      if ((k - f + 96) % 20 >= 12) continue;
      smokePts.push([Math.round(tipX + Math.sin(k * 0.25 - a * 3) * 3.6), Math.round(tipY - 7 - k)]);
    }
    part(() => {
      for (let i = 0; i < smokePts.length; i++) {
        const [mx, my] = smokePts[i];
        oval(mx, my, i < 3 ? 1.8 : 2.3, i < 3 ? 1.6 : 2.0, SMOKE[i < 2 ? 2 : 1]);
      }
    }, SMOKE[0], SMOKE[0]);

    // 5. ステンドグラス片のきらめき星
    const tw1 = (f - 6 + P) % P;
    if (tw1 < 10) star(36, 82, [1, 3, 5, 7, 5, 3, 1, 0, 0, 0][tw1], GLASS_A[5]);
    const tw2 = (f - 28 + P) % P;
    if (tw2 < 10) star(58, 111, [1, 3, 5, 7, 5, 3, 1, 0, 0, 0][tw2], GLASS_G[4]);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stained_glass_solderer_hi;
},
function(){
const lace_fingerless_gloves_hi = (() => {
  // 指先が出る白いレース手袋 12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_L = rgb("#646f96");
  const OUT_D = rgb("#2c2544");
  const LACE = R("#7e8ab0", "#94a0c4", "#adb7d6", "#c4cde4", "#d8dfef", "#e6ebf6", "#f1f4fb", "#f8faff", "#ffffff");
  const RIB = R("#485d94", "#637db5", "#819cd4", "#a4bce8", "#c8daf6", "#e6f0ff");
  const PEARL = R("#8e9abc", "#b8c2dc", "#dce3f2", "#f2f6fc", "#ffffff");
  const W = rgb("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= cy + ry + 0.5; y++) {
      for (let x = Math.ceil(cx - rx - 0.5); x <= cx + rx + 0.5; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edgeL = OUT_L, edgeD = OUT_D) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(N - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(N - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      const row = y * N;
      for (let x = xlo; x <= xhi; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nL = temp[i - 1], nR = temp[i + 1], nU = temp[i - N], nD = temp[i + N];
        if (nL || nR || nU || nD) {
          main[i] = (nL || nU) ? edgeD : edgeL;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    const x = Math.round(cx), y = Math.round(cy), rr = Math.round(r);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= rr; k++) {
        const c = k >= rr - 1 ? LACE[4] : W;
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
    }, OUT_L, OUT_D);
  }

  function drawGlove(cx, cy, angle, flip, phase, a, sheenPos) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const icx = Math.round(cx), icy = Math.round(cy);
    const fCenters = [-17.5, -6.0, 5.4, 16.5];
    const fTops = [-41.0, -45.5, -44.5, -37.5];
    const lLen = LACE.length;
    const tipBase = Math.sin(a * 2 + phase);
    part(() => {
      for (let py = -54; py <= 52; py++) {
        const wy = icy + py;
        if (wy < 6 || wy > N - 7) continue;
        const row = wy * N;
        const byRow = (wy & 3) << 2;
        for (let px0 = -36; px0 <= 36; px0++) {
          const wx = icx + px0;
          if (wx < 6 || wx > N - 7) continue;
          const u = (px0 * ca + py * sa) * flip;
          const v = -px0 * sa + py * ca;
          if (v < -49 || v > 49 || u < -34 || u > 34) continue;

          let hit = false;
          let tone = 0.62;
          let hole = false;

          // 4本のオープンフィンガー指カフ（ピコレース縁取り）
          if (v <= -24 && u > -24 && u < 23) {
            const tipWave = Math.sin(a * 2 + u * 0.18 + phase) * 2.5;
            if (v >= -49 + tipWave) {
              for (let fi = 0; fi < 4; fi++) {
                const fu = u - fCenters[fi];
                const fw = fi === 3 ? 4.6 : 5.2;
                if (fu < -fw || fu > fw) continue;
                const fTop = fTops[fi] + tipWave;
                if (v >= fTop) {
                  hit = true;
                  const picot = Math.sin(fu * 1.45);
                  if (v < fTop + 3.4 && picot > -0.1) tone = 0.96;
                  else if (v < fTop + 6.5 && picot < 0.28 && picot > -0.28) hole = true;
                  else tone = 0.68 - fu / fw * 0.20 + (Math.sin(v * 0.9) > 0.3 ? 0.08 : -0.05);
                  break;
                }
              }
            }
          }

          // 親指カフ
          if (!hit && u < -14 && v > -25 && v < 14) {
            const tu = (u + 26.0) * 0.8 + (v + 7.5) * 0.6;
            if (tu >= -7.2 && tu <= 7.2) {
              const tv = -(u + 26.0) * 0.6 + (v + 7.5) * 0.8;
              if (tv >= -14.0 + tipBase * 1.2 && tv <= 10.5) {
                hit = true;
                if (tv < -10.5 && Math.sin(tu * 1.2) > 0.0) tone = 0.96;
                else tone = 0.70 - tu / 7.2 * 0.20;
              }
            }
          }

          // 手のひら本体：繊細なボビンレース・ダイヤ透かし網目と中央の花メダリオン
          if (!hit && v >= -27 && v <= 23) {
            const hw = 22.0 + (v > 5 ? (v - 5) * 0.14 : 0) - (v < -20 ? (-20 - v) * 0.12 : 0);
            if (u >= -hw && u <= hw) {
              hit = true;
              const edgeBand = u < -hw + 3.6 || u > hw - 3.6;
              const vy = v + 4.5;
              const md2 = u * u + vy * vy;
              if (md2 < 88.0) {
                const md = Math.sqrt(md2);
                if (md < 2.2) {
                  tone = 0.96;
                } else {
                  const angM = Math.atan2(vy, u);
                  const rib = Math.sin(angM * 6);
                  const petal = 6.2 + 3.0 * Math.cos(angM * 6);
                  if (md < petal && md > 2.8) {
                    tone = (md > petal - 1.3 && md < petal + 1.3) ? 0.95 : (rib > 0.2 ? 0.88 : 0.48);
                    if (rib < -0.55 && md > 4.2 && md < petal - 1.5) hole = true;
                  } else if (!edgeBand) {
                    const s1 = u + v, s2 = u - v;
                    const d1 = ((s1 % 7.5 + 7.5) % 7.5) - 3.75;
                    const d2 = ((s2 % 7.5 + 7.5) % 7.5) - 3.75;
                    const cellD = (d1 < 0 ? -d1 : d1) + (d2 < 0 ? -d2 : d2);
                    if (cellD < 2.55) hole = true;
                    else if (cellD < 3.45) tone = 0.92;
                    else tone = 0.66 - u / 28 * 0.24 - v / 80 * 0.08;
                  } else {
                    tone = 0.66 - u / 28 * 0.24 - v / 80 * 0.08;
                  }
                }
              } else if (!edgeBand) {
                const s1 = u + v, s2 = u - v;
                const d1 = ((s1 % 7.5 + 7.5) % 7.5) - 3.75;
                const d2 = ((s2 % 7.5 + 7.5) % 7.5) - 3.75;
                const cellD = (d1 < 0 ? -d1 : d1) + (d2 < 0 ? -d2 : d2);
                if (cellD < 2.55) hole = true;
                else if (cellD < 3.45) tone = 0.92;
                else tone = 0.66 - u / 28 * 0.24 - v / 80 * 0.08;
              } else {
                tone = 0.66 - u / 28 * 0.24 - v / 80 * 0.08;
              }
            }
          }

          // 手首の二段スカラップ・フリルカフ
          if (!hit && v >= 22 && v <= 46 + tipBase * 2.4) {
            const flare = 21.5 + (v - 22) * 0.50;
            if (u >= -flare && u <= flare) {
              const cuffWave = Math.sin(a * 2 + u * 0.22 + phase + 1.0) * 2.4;
              const scallop = Math.sin(u * 0.46 + cuffWave * 0.25) * 3.8;
              if (v <= 41.0 + scallop + cuffWave * 0.6) {
                hit = true;
                const pleat = Math.sin(u * 0.42);
                if (v > 29.0 && v < 33.8 && pleat > -0.28 && pleat < 0.28) hole = true;
                else if (v > 36.2 + scallop * 0.72) tone = 0.96;
                else tone = 0.62 + pleat * 0.26 - u / 52 * 0.14;
              }
            }
          }

          if (!hit) continue;
          if (hole) {
            temp[row + wx] = LACE[0];
          } else {
            const sd = (u * 0.65 + v * 0.9 - sheenPos) * 0.095;
            const sh = sd * sd < 3.5 ? Math.exp(-sd * sd) * 0.30 : 0;
            const b = (BAYER[byRow | (wx & 3)] + 0.5) / 16 - 0.5;
            const val = clamp(tone + sh + b * 0.09, 0.12, 0.999);
            temp[row + wx] = LACE[(val * lLen) | 0];
          }
          if (wx < bx0) bx0 = wx;
          if (wx > bx1) bx1 = wx;
          if (wy < by0) by0 = wy;
          if (wy > by1) by1 = wy;
        }
      }

      // 手首のサテンリボン＋蝶々結びループ＋垂れ端＋中央パール玉
      const rx = cx - sa * 22.5;
      const ry = cy + ca * 22.5;
      // 帯
      for (let i = -20; i <= 20; i++) {
        const bx = rx + ca * i;
        const by = ry + sa * i;
        for (let k = -2; k <= 2; k++) {
          const sx = bx - sa * k;
          const sy = by + ca * k;
          const l = 0.56 - k * 0.16 - Math.abs(i) / 48 * 0.18;
          px(sx, sy, RIB[clamp(Math.floor(l * RIB.length), 0, RIB.length - 1)]);
        }
      }
      // 蝶々結びループ（左右）
      for (const s of [-1, 1]) {
        const lx = rx + ca * s * 8.5 - sa * -1.0;
        const ly = ry + sa * s * 8.5 + ca * -1.0;
        oval(lx, ly, 5.2, 3.6, (x, y, u, v) => RIB[clamp(Math.floor((0.64 - 0.35 * v - 0.2 * u) * RIB.length), 0, RIB.length - 1)]);
        oval(lx + ca * s * 1.0, ly + sa * s * 1.0, 2.0, 1.4, RIB[0]);
        // 垂れ端
        for (let t = 0; t <= 11; t++) {
          const tx = rx + ca * (s * (3.5 + t * 0.45)) - sa * (2.5 + t);
          const ty = ry + sa * (s * (3.5 + t * 0.45)) + ca * (2.5 + t);
          px(tx, ty, RIB[t < 5 ? 3 : 2]);
          px(tx + 1, ty, RIB[1]);
        }
      }
      // 中央の光沢パールビーズ
      oval(rx, ry, 4.2, 4.2, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.25 + 0.72 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z);
        if (Math.hypot(u + 0.35, v + 0.35) < 0.28) return W;
        return PEARL[clamp(Math.floor(l * PEARL.length), 0, PEARL.length - 1)];
      });
    }, OUT_L, OUT_D);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const swayL = Math.sin(a) * 0.08;
    const swayR = Math.sin(a + 1.4) * 0.08;
    const liftL = Math.sin(a + 0.3) * 3.4;
    const liftR = Math.sin(a + 1.8) * 3.4;
    const sheen = -44 + (f % 32) * 3.0;

    // 優雅に少し重なり合う左右ペア
    drawGlove(54, 83 + liftL, -0.22 + swayL, 1, 0.0, a, sheen);
    drawGlove(111, 85 + liftR, 0.22 + swayR, -1, 1.8, a, sheen - 16);

    // 指先縁とパールのきらめき星
    const t1 = (f - 4 + P) % P;
    if (t1 < 10) star(42, 48 + liftL, [1, 3, 5, 7, 5, 3, 1, 0, 0, 0][t1]);
    const t2 = (f - 26 + P) % P;
    if (t2 < 10) star(118, 105 + liftR, [1, 3, 5, 7, 5, 3, 1, 0, 0, 0][t2]);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lace_fingerless_gloves_hi;
}
]);
