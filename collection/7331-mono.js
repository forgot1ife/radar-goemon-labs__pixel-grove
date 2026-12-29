window.pixelBatch("7331-mono",[
function(){
const plush_mushroom_house_toy_mono = (() => {
  // 扉が開く布製キノコのおうち玩具　12fps・30コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(2, by0 - e); y <= Math.min(N - 3, by1 + e); y++) {
      for (let x = Math.max(2, bx0 - e); x <= Math.min(N - 3, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  const staticLayer = new Uint32Array(N * N);
  {
    main.fill(0);

    // Chubby rounded plush cream stem body
    part(() => {
      for (let y = 72; y <= 133; y++) {
        const v = (y - 72) / 61;
        const hw = 34 + Math.sin(v * Math.PI * 0.86) * 10;
        for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
          const u = (x - 78) / hw;
          // Soft plush woven seam texture + overhang cap shadow
          const knit = (x % 6 === 0 && y % 3 === 0);
          let d = 0.04;
          if (y < 84) d += (84 - y) * 0.042;
          if (u > 0.42) d += (u - 0.42) * 0.55;
          if (y > 125) d += (y - 125) * 0.032;
          if (knit) d += 0.14;
          px(x, y, bayer(x, y) < clamp(d, 0.02, 0.85) ? K : W);
        }
      }
      // Curved stitch seam accent along base rim
      line(46, 128, 110, 128, K, 1);
    }, K, 2);

    // Tiny plush moss / grass tufts at bottom corners
    for (const [gx, gy] of [[42, 129], [114, 129]]) {
      part(() => {
        oval(gx, gy, 10, 6.5, (x, y) => {
          const d = 0.58 + (y - (gy - 4)) * 0.035;
          return bayer(x, y) < clamp(d, 0.25, 0.92) ? K : W;
        });
        oval(gx - 3, gy - 2, 3, 2, W);
      }, K, 2);
    }

    // Round stitched cross-mullion pane on right side
    part(() => {
      oval(101, 101, 10, 10, (x, y) => {
        const d = Math.hypot(x - 101, y - 101);
        if (d > 7.5) return bayer(x, y) < 0.42 ? K : W;
        return W;
      });
      line(101, 93, 101, 109, K, 2);
      line(93, 101, 109, 101, K, 2);
    }, K, 2);

    // Pleated mushroom gill underside beneath cap rim
    part(() => {
      for (let y = 66; y <= 81; y++) {
        const v = (y - 66) / 15;
        const hw = 54 - v * 6;
        for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
          const gill = Math.abs((x - 78) % 6) < 2;
          const d = gill ? 0.85 : 0.24 + v * 0.35;
          px(x, y, bayer(x, y) < d ? K : W);
        }
      }
    }, K, 2);

    // Wide plush dome red mushroom cap with crisp polka dots!
    const dots = [
      [48, 52, 8.5, 7.5],
      [78, 32, 10.5, 7.8],
      [110, 50, 8.5, 7.5],
      [81, 56, 10.0, 7.8],
      [33, 62, 5.5, 4.5],
      [123, 62, 5.0, 4.2]
    ];
    part(() => {
      for (let y = 18; y <= 71; y++) {
        const v = (y - 18) / 53;
        const hw = Math.sin(Math.pow(v, 0.72) * Math.PI * 0.56) * 58;
        for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
          const u = (x - 78) / Math.max(1, hw);
          let inDot = false;
          for (const [dx, dy, drx, dry] of dots) {
            if (Math.hypot((x - dx) / drx, (y - dy) / dry) < 1.0) { inDot = true; break; }
          }
          if (inDot) {
            // Crisp snowy white polka dot with gentle rim shade on right edge
            const dotLit = (x > 96 && bayer(x, y) < 0.14) ? K : W;
            px(x, y, dotLit);
          } else {
            // Rich cross-hatched plush red-tone fabric dome
            const hatch = (((x + y) % 4) === 0);
            const cross = (((x - y) % 5) === 0) && (u > 0.25 || v > 0.58);
            const d = 0.52 + u * 0.24 + v * 0.2;
            const c = (hatch || cross || bayer(x, y) < clamp(d, 0.34, 0.92)) ? K : W;
            // Subtle sunlit left dome crescent rim
            px(x, y, (u < -0.78 && v < 0.72 && (y % 2 === 0)) ? W : c);
          }
        }
      }
      // White plush decorative dot outline rings so polka dots pop like storybook woodcuts!
      for (const [dx, dy, drx, dry] of dots) {
        for (let a = 0; a < 36; a++) {
          const ang = a * Math.PI * 2 / 36;
          px(dx + Math.cos(ang) * (drx + 0.6), dy + Math.sin(ang) * (dry + 0.6), K);
        }
      }
      // Soft plush bottom brim stitch line
      line(22, 69, 134, 69, K, 2);
      line(24, 66, 132, 66, W, 1);
    }, K, 2);

    staticLayer.set(main);
  }

  const art = (t) => {
    main.set(staticLayer);

    // Door opening animation: swings open leftwards revealing glowing warm white interior!
    const open = pulse(t, 4, 11, 19, 27);
    const doorX0 = 56, doorX1 = 83, doorTop = 94, doorBot = 132;
    const dw = doorX1 - doorX0;

    // Warm glowing doorway cavity
    part(() => {
      for (let y = doorTop; y <= doorBot; y++) {
        const arch = y < doorTop + 13 ? Math.sqrt(Math.max(0, 1 - Math.pow((doorTop + 13 - y) / 13, 2))) : 1;
        const hw = (dw * 0.5) * arch;
        const cx = (doorX0 + doorX1) * 0.5;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          if (open > 0.15) {
            // Radiant glowing doorway interior with faint vertical light ray lines!
            const ray = Math.abs(x - cx) < 6 + open * 4;
            px(x, y, ray ? W : (bayer(x, y) < 0.25 ? K : W));
          } else {
            px(x, y, K);
          }
        }
      }
    }, K, 2);

    // Swinging stitched brown fabric door leaf hinged on left edge
    const leafW = Math.max(4, Math.round(dw * (1 - open * 0.82)));
    const leafSkew = Math.round(open * 6);
    part(() => {
      poly([
        [doorX0, doorTop + 8],
        [doorX0 + leafW, doorTop + 8 - leafSkew * 0.3],
        [doorX0 + leafW, doorBot - leafSkew * 0.3],
        [doorX0, doorBot]
      ], (x, y) => {
        const stitch = (x === doorX0 + 3 || x === doorX0 + leafW - 3) && (y % 4 < 2);
        if (stitch) return W;
        return bayer(x, y) < 0.66 ? K : W;
      });
      // Rounded door arch cap
      oval(doorX0 + leafW * 0.5, doorTop + 9, leafW * 0.5, 9, (x, y) => bayer(x, y) < 0.66 ? K : W);
      // Cute tiny white button doorknob
      if (leafW > 8) oval(doorX0 + leafW - 5, 114, 2.5, 2.5, W);
    }, K, 2);

    // Warm sparkles escaping open mushroom doorway
    if (open > 0.3) {
      star(71, 108, Math.round(6 * open));
      star(88, 121, Math.round(5 * pulse(t, 9, 14, 18, 25)));
    }
    star(123, 28, Math.round(6 * pulse(t, 0, 5, 9, 15)));
  };

  return function(frame = 0) {
    art(((frame % 30) + 30) % 30);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plush_mushroom_house_toy_mono;
},
function(){
const capillary_rainbow_cups_mono = (() => {
  // 色水を繋ぐ虹のキッチン紙実験　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(2, by0 - e); y <= Math.min(N - 3, by1 + e); y++) {
      for (let x = Math.max(2, bx0 - e); x <= Math.min(N - 3, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  function drawCup(cx, density, mode, t, ph) {
    const yTop = 62, yBot = 129, yLiq = 79;
    const wTop = 19.5, wBot = 15.0;
    const rip = wave(t, 48, ph) * 1.6;
    part(() => {
      for (let y = yTop; y <= yBot; y++) {
        const v = (y - yTop) / (yBot - yTop);
        const hw = wTop - v * (wTop - wBot);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          // Thick glass bottom base refraction
          if (y > yBot - 6) {
            px(x, y, (y === yBot - 5 || Math.abs(u) > 0.72) ? K : (u < 0 ? W : (bayer(x, y) < 0.35 ? K : W)));
            continue;
          }
          // Upper clear glass rim above liquid
          if (y < yLiq + Math.sin(u * 2.4 + rip * 0.5) * 1.4) {
            px(x, y, (u > -0.78 && u < -0.46) ? W : (bayer(x, y) < (Math.abs(u) > 0.8 ? 0.35 : 0.06) ? K : W));
            continue;
          }
          // Distinct halftone shading per colored liquid (Red=dark diagonal, Yellow=bright airy, Blue=crosshatch)
          let c = W;
          if (u > -0.78 && u < -0.48) {
            c = W; // Crisp vertical glass specular stripe!
          } else if (mode === 0) {
            const hatch = (((x + y) % 4) === 0);
            c = (hatch || bayer(x, y) < density + (u > 0.45 ? 0.2 : 0)) ? K : W;
          } else if (mode === 1) {
            c = bayer(x, y) < density + (u > 0.45 ? 0.2 : 0) + v * 0.14 ? K : W;
          } else {
            const hatch = (((x - y) % 3) === 0) && (((x + y) % 4) !== 0);
            c = (hatch || bayer(x, y) < density + (u > 0.45 ? 0.2 : 0)) ? K : W;
          }
          px(x, y, c);
        }
      }
      // Crisp elliptical top rim & meniscus line
      oval(cx, yTop, wTop, 5.2, (x, y) => {
        const d = Math.hypot((x - cx) / wTop, (y - yTop) / 5.2);
        return d > 0.8 ? W : (bayer(x, y) < 0.24 ? K : W);
      });
      line(cx - wTop + 3, yLiq + rip * 0.3, cx + wTop - 3, yLiq - rip * 0.3, W, 1);
      line(cx - wTop + 3, yLiq + 1 + rip * 0.3, cx + wTop - 3, yLiq + 1 - rip * 0.3, K, 1);
      // Curved glass wall reflection highlight
      line(cx - wTop + 5, yTop + 8, cx - wBot + 4, yBot - 9, W, 2);
    }, K, 2);
  }

  function drawBridge(cx0, cx1, t, ph, leftDark) {
    const mid = (cx0 + cx1) * 0.5;
    const radX = (cx1 - cx0) * 0.5;
    part(() => {
      const steps = 42;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const ang = Math.PI - u * Math.PI;
        const x = mid + Math.cos(ang) * radX;
        const y = 66 - Math.sin(ang) * 32;
        // Flowing capillary tint bands migrating upward toward apex
        const flow = (t / 48) * 1.5;
        const mix = leftDark ? Math.abs(u - 0.5) * 1.4 : (0.55 - Math.abs(u - 0.5) * 0.5);
        const stripe = Math.sin((u * 8 - flow * Math.PI * 2 + ph)) > 0.2;
        oval(x, y, 5.2, 5.2, (px0, py0) => {
          const edgeD = Math.hypot(px0 - x, py0 - y);
          if (edgeD < 2.2) return W; // Airy white kitchen paper towel center highlight!
          if (stripe && bayer(px0, py0) < 0.25 + mix * 0.45) return K;
          return bayer(px0, py0) < 0.14 + mix * 0.22 ? K : W;
        });
      }
      // Subtle paper towel dipping tails inside cups
      for (const sx of [cx0, cx1]) {
        for (let dy = 0; dy < 16; dy++) {
          rect(sx - 4, 66 + dy, 9, 1, (x, y) => bayer(x, y) < 0.28 + dy * 0.025 ? K : W);
        }
      }
    }, K, 2);
  }

  const art = (t) => {
    main.fill(0);

    // Three clear tapered glass cups side-by-side (left Red, center Yellow, right Blue)
    drawCup(34, 0.58, 0, t, 0.0);
    drawCup(78, 0.22, 1, t, 2.1);
    drawCup(122, 0.52, 2, t, 4.2);

    // Two arched capillary kitchen-paper bridges connecting the cups
    drawBridge(36, 76, t, 0.0, true);
    drawBridge(80, 120, t, 1.8, false);

    // Rainbow sparkle glints dancing right above the blending paper bridges
    star(56, 28, Math.round(8 * pulse(t, 4, 10, 15, 24)));
    star(100, 27, Math.round(7 * pulse(t, 22, 28, 33, 42)));
    star(78, 42, Math.round(5 * pulse(t, 12, 17, 21, 28)));
  };

  return function(frame = 0) {
    art(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return capillary_rainbow_cups_mono;
},
function(){
const fencing_piste_reel_mono = (() => {
  // 剣線を巻き取るフェンシングリール　12fps・42コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(2, by0 - e); y <= Math.min(N - 3, by1 + e); y++) {
      for (let x = Math.max(2, bx0 - e); x <= Math.min(N - 3, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  const staticLayer = new Uint32Array(N * N);
  {
    main.fill(0);

    // Dark stable metal stand base pedestal
    part(() => {
      poly([[29, 126], [34, 114], [96, 114], [104, 126]], (x, y) => {
        const v = (y - 114) / 12;
        if (v < 0.25) return bayer(x, y) < 0.35 ? K : W;
        return bayer(x, y) < 0.78 ? K : W;
      });
      line(34, 116, 94, 116, W, 1);
    }, K, 2);

    // Cylindrical curved metallic right side wall of the reel drum (3/4 perspective)
    part(() => {
      for (let y = 30; y <= 116; y++) {
        const v = (y - 73) / 43;
        const hw = Math.sqrt(Math.max(0, 1 - v * v)) * 41;
        const xL = Math.round(62 + hw * 0.45);
        const xR = Math.round(80 + hw * 0.78);
        for (let x = xL; x <= xR; x++) {
          const band = 0.38 + Math.abs(v) * 0.38 + ((x - xL) / Math.max(1, xR - xL)) * 0.25;
          if (v > -0.62 && v < -0.32) px(x, y, W);
          else px(x, y, bayer(x, y) < clamp(band, 0.14, 0.9) ? K : W);
        }
      }
    }, K, 2);

    // Front circular white enamel drum face (centered around 62, 73)
    part(() => {
      oval(62, 73, 41, 43, (x, y) => {
        const u = (x - 62) / 41, v = (y - 73) / 43;
        const r = Math.hypot(u, v);
        // Outer metallic flange rim
        if (r > 0.86) return bayer(x, y) < (u + v > 0.1 ? 0.42 : 0.12) ? K : W;
        // Bold inner engraved concentric ring markings
        if (Math.abs(r - 0.64) < 0.055) return K;
        if (Math.abs(r - 0.48) < 0.03) return bayer(x, y) < 0.5 ? K : W;
        // Soft curved inner dish shading on bright white face
        const dish = r > 0.66 ? (u + v > 0 ? 0.14 : 0.02) : (u + v > 0.2 ? 0.22 : 0.04);
        return bayer(x, y) < dish ? K : W;
      });
      // 4 crisp clock/compass tick markers (red accents rendered bold engraved black!)
      rect(60, 35, 5, 11, K);
      rect(60, 100, 5, 11, K);
      rect(25, 71, 11, 5, K);
      rect(88, 71, 11, 5, K);
      // 8 small flange rivet dots
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + Math.PI / 8;
        oval(62 + Math.cos(a) * 37, 73 + Math.sin(a) * 39, 1.8, 1.8, K);
      }
    }, K, 2);

    // Side spout nozzle collar on right edge of housing
    part(() => {
      rect(99, 64, 15, 18, (x, y) => {
        const v = (y - 64) / 18;
        if (v > 0.15 && v < 0.42) return W;
        return bayer(x, y) < clamp(0.28 + v * 0.62, 0.12, 0.92) ? K : W;
      });
      line(106, 65, 106, 81, K, 2);
    }, K, 2);

    staticLayer.set(main);
  }

  const art = (t) => {
    main.set(staticLayer);

    // Smooth pull-out and quick springy retract cycle
    const pull = pulse(t, 4, 22, 26, 36);
    const ext = Math.round(pull * 20);
    const rot = (pull * Math.PI * 1.6);

    // Rotating central crank spindle arm inside front face
    part(() => {
      oval(62, 73, 10, 10, (x, y) => {
        const u = (x - 62) / 10, v = (y - 73) / 10;
        return bayer(x, y) < clamp(0.28 + (u + v) * 0.35, 0.08, 0.85) ? K : W;
      });
      const hx = 62 + Math.cos(rot) * 14;
      const hy = 73 + Math.sin(rot) * 14;
      line(62, 73, hx, hy, K, 5);
      line(62, 73, hx, hy, W, 2);
      oval(hx, hy, 3.2, 3.2, K);
    }, K, 1);

    // Thin dark-hatched red cord pulling out straight right
    if (ext > 1) {
      part(() => {
        for (let x = 113; x <= 113 + ext; x++) {
          rect(x, 71, 1, 4, (x % 3 === 0) ? K : (bayer(x, 72) < 0.55 ? K : W));
        }
      }, K, 1);
    }

    // Chunky metallic plug connector riding at end of cord
    const px0 = 114 + ext;
    part(() => {
      rect(px0, 67, 13, 12, (x, y) => {
        const v = (y - 67) / 12;
        if (v < 0.32) return W;
        return bayer(x, y) < 0.68 ? K : W;
      });
      line(px0 + 4, 68, px0 + 4, 78, K, 1);
      line(px0 + 8, 68, px0 + 8, 78, K, 1);
      // Metal prongs tip
      rect(px0 + 13, 70, 5, 2, K);
      rect(px0 + 13, 74, 5, 2, K);
    }, K, 2);

    // Crisp motion ticks when retracting rapidly back in!
    if (t >= 26 && t <= 36) {
      line(px0 + 10, 61, px0 + 17, 61, K, 1);
      line(px0 + 12, 84, px0 + 19, 84, K, 1);
    }
  };

  return function(frame = 0) {
    art(((frame % 42) + 42) % 42);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fencing_piste_reel_mono;
},
function(){
const brass_rivet_assortment_mono = (() => {
  // 真鍮の丸頭リベット小粒セット　12fps・39コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(2, by0 - e); y <= Math.min(N - 3, by1 + e); y++) {
      for (let x = Math.max(2, bx0 - e); x <= Math.min(N - 3, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function drawDomeRivet(cx, cy, rx, ry) {
    // Subtle stippled contact shadow directly underneath base
    part(() => {
      oval(cx + 2, cy + 5, rx * 1.12, ry * 0.42, (x, y) => bayer(x, y) < 0.56 ? K : 0);
    }, K, 0);
    // Flat flange rim base
    part(() => {
      oval(cx, cy + 2, rx * 1.1, ry * 0.44, (x, y) => {
        const u = (x - cx) / rx;
        return bayer(x, y) < clamp(0.46 + u * 0.34, 0.14, 0.88) ? K : W;
      });
    }, K, 2);
    // Hemispherical gleaming brass dome head
    part(() => {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + 2); y++) {
        const v = (y - cy) / ry;
        const hw = rx * Math.sqrt(Math.max(0, 1 - Math.min(0, v) * Math.min(0, v)));
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / rx;
          const z = Math.sqrt(Math.max(0, 1 - u * u - Math.min(0, v) * Math.min(0, v)));
          const l = clamp(-0.5 * u - 0.55 * v + 0.65 * z, 0, 1);
          // Gleaming brass crisp specular highlight spot top-left
          if (Math.hypot(u + 0.38, v + 0.45) < 0.3) { px(x, y, W); continue; }
          // Lower reflected bounce rim
          if (v > -0.15 && u > -0.7 && u < 0.7 && z < 0.55) { px(x, y, bayer(x, y) < 0.25 ? K : W); continue; }
          px(x, y, bayer(x, y) < clamp(0.76 - l * 0.82, 0.04, 0.94) ? K : W);
        }
      }
      // Curved bottom lip crease
      for (let i = -rx * 0.88; i <= rx * 0.88; i += 0.5) {
        const edgeY = cy + 2 + Math.sqrt(Math.max(0, 1 - (i / rx) * (i / rx))) * (ry * 0.25);
        px(cx + i, edgeY, W);
      }
    }, K, 2);
  }

  function drawWasher(cx, cy, rx, ry, holeRx, holeRy) {
    // Ground contact shadow
    part(() => {
      oval(cx + 2, cy + 5, rx * 1.04, ry * 0.95, (x, y) => {
        const inHole = Math.hypot((x - (cx + 2)) / holeRx, (y - (cy + 5)) / holeRy) < 0.85;
        if (inHole) return 0;
        return bayer(x, y) < 0.52 ? K : 0;
      });
    }, K, 0);
    // Flat metallic ring with inner hole depth edge
    part(() => {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry + 5); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const outTop = Math.hypot((x - cx) / rx, (y - cy) / ry);
          const outBot = Math.hypot((x - cx) / rx, (y - (cy + 4)) / ry);
          const inHole = Math.hypot((x - cx) / holeRx, (y - cy) / holeRy);
          if (outTop <= 1.0 && inHole >= 1.0) {
            const u = (x - cx) / rx, v = (y - cy) / ry;
            if (u < -0.15 && v < -0.15) px(x, y, W);
            else px(x, y, bayer(x, y) < clamp(0.32 + u * 0.25 + v * 0.2, 0.08, 0.72) ? K : W);
          } else if (outBot <= 1.0 && outTop > 1.0) {
            px(x, y, bayer(x, y) < 0.76 ? K : W);
          } else if (inHole < 1.0 && Math.hypot((x - cx) / holeRx, (y - (cy + 3.5)) / holeRy) >= 1.0) {
            px(x, y, K);
          }
        }
      }
    }, K, 2);
  }

  const staticLayer = new Uint32Array(N * N);
  {
    main.fill(0);
    // Five dome-head rivets (large hero top-center, medium sides & bottom-left/right) + 2 washers
    drawDomeRivet(35, 68, 17, 15);
    drawDomeRivet(78, 56, 25, 22);
    drawDomeRivet(121, 70, 17, 15);
    drawWasher(109, 86, 13, 6.8, 5.2, 2.8);
    drawDomeRivet(46, 102, 16, 14);
    drawWasher(82, 108, 16, 8.2, 6.4, 3.2);
    drawDomeRivet(120, 104, 15, 13);
    staticLayer.set(main);
  }

  const sparkles = [
    [28, 57, 0],
    [68, 41, 8],
    [40, 91, 16],
    [114, 59, 22],
    [114, 93, 29]
  ];

  const art = (t) => {
    main.set(staticLayer);
    for (const [sx, sy, lag] of sparkles) {
      const p = pulse(t, lag, lag + 4, lag + 7, lag + 12);
      star(sx, sy, Math.round(9 * p));
    }
  };

  return function(frame = 0) {
    art(((frame % 39) + 39) % 39);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_rivet_assortment_mono;
},
function(){
const wooden_bowling_mini_mono = (() => {
  // 卓上ミニ木製ボウリング盤　12fps・41コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(2, by0 - e); y <= Math.min(N - 3, by1 + e); y++) {
      for (let x = Math.max(2, bx0 - e); x <= Math.min(N - 3, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  const staticLayer = new Uint32Array(N * N);
  {
    main.fill(0);

    // Isometric wooden bowling lane board (top surface + dark beveled side slab!)
    part(() => {
      // Side slab thickness bottom-left & bottom-right
      poly([[18, 108], [68, 136], [68, 144], [18, 118]], (x, y) => bayer(x, y) < 0.72 ? K : W);
      poly([[68, 136], [136, 78], [136, 88], [68, 144]], (x, y) => {
        const hatch = (((x + y) % 3) === 0);
        return (hatch || bayer(x, y) < 0.80) ? K : W;
      });
      // Main top wood deck running diagonally from bottom-left up toward top-right!
      poly([[18, 108], [86, 54], [136, 78], [68, 136]], (x, y) => {
        // Woodgrain streaks aligned diagonally down the lane!
        const u = (x * 0.75 + y * 0.65);
        const v = (-x * 0.65 + y * 0.75);
        const plank = Math.abs(Math.round(v) % 10) === 0;
        const streak = Math.sin(u * 0.14 + Math.floor(v / 10) * 1.9) > 0.72;
        if (plank) return bayer(x, y) < 0.42 ? K : W;
        if (streak) return bayer(x, y) < 0.34 ? K : W;
        return bayer(x, y) < 0.16 ? K : W;
      });
      // Raised side wood curb edge lip highlight
      line(20, 107, 86, 55, W, 2);
      line(19, 108, 68, 134, W, 1);
      // Guide channel rail stripe down the lane leading right into the pins!
      line(41, 106, 89, 70, K, 2);
      line(42, 107, 90, 71, W, 1);
    }, K, 2);

    // Subtle back-right wooden pinsetter lip border
    part(() => {
      poly([[84, 52], [137, 76], [137, 82], [84, 58]], (x, y) => bayer(x, y) < 0.48 ? K : W);
    }, K, 1);

    staticLayer.set(main);
  }

  function drawPin(cx, cy, tilt, scale) {
    // Classic bowling pin with pear belly, narrow neck, double ink neck bands, rounded head
    part(() => {
      const h = Math.round(30 * scale);
      for (let i = 0; i <= h; i++) {
        const v = i / h; // 0 bottom -> 1 top
        const offX = tilt * v * 12;
        const y = cy - i;
        let hw;
        if (v < 0.45) hw = (4.6 + Math.sin(v / 0.45 * Math.PI) * 1.6) * scale;
        else if (v < 0.72) hw = (4.6 - (v - 0.45) / 0.27 * 2.2) * scale;
        else hw = (2.4 + Math.sin((v - 0.72) / 0.28 * Math.PI) * 1.6) * scale;
        const rx = cx + offX;
        const stripe = (v > 0.62 && v < 0.68) || (v > 0.71 && v < 0.76);
        for (let x = Math.round(rx - hw); x <= Math.round(rx + hw); x++) {
          const u = (x - rx) / Math.max(1, hw);
          if (stripe) px(x, y, K);
          else if (u > 0.42) px(x, y, bayer(x, y) < 0.48 ? K : W);
          else px(x, y, W);
        }
      }
      oval(cx + tilt * 12, cy - h, 3.6 * scale, 3.6 * scale, (x, y) => x > cx + tilt * 12 + 1 ? (bayer(x, y) < 0.45 ? K : W) : W);
    }, K, 2);
  }

  const pinBase = [
    [94, 58, 0.88],
    [106, 62, 0.90],
    [118, 67, 0.92],
    [92, 68, 0.94],
    [104, 73, 0.96],
    [88, 79, 1.00]
  ];

  const art = (t) => {
    main.set(staticLayer);

    // Ball rolls up-right along lane, gently strikes pins, pins bounce & spring upright!
    const roll = pulse(t, 3, 17, 21, 37);
    const bx = 35 + roll * 48;
    const by = 96 - roll * 19;
    const hit = pulse(t, 15, 19, 24, 34);

    // Draw subtle contact shadows under pins
    for (let i = 0; i < pinBase.length; i++) {
      const [px0, py0, sc] = pinBase[i];
      oval(px0 + 2, py0 + 2, 6 * sc, 2.5 * sc, (x, y) => bayer(x, y) < 0.62 ? K : 0);
    }

    // Draw 6 white wooden bowling pins in triangular 1-2-3 formation (back to front!)
    for (let i = 0; i < pinBase.length; i++) {
      const [px0, py0, sc] = pinBase[i];
      const wobbleDir = (i % 2 === 0 ? -1 : 1) * (i === 5 ? -1.1 : 0.85);
      const tilt = hit * wobbleDir * (0.45 + (i % 3) * 0.14);
      const bounceY = hit * (i === 5 ? -3 : -1.5);
      drawPin(px0, py0 + bounceY, tilt, sc);
    }

    // Grounded contact shadow beneath rolling bowling ball
    oval(bx + 3, by + 11, 11.5, 4.2, (x, y) => bayer(x, y) < 0.68 ? K : 0);

    // Glossy dark wooden bowling ball with crisp white specular crescent & 3 finger holes!
    part(() => {
      oval(bx, by, 12.5, 12.5, (x, y) => {
        const u = (x - bx) / 12.5, v = (y - by) / 12.5;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = clamp(-0.5 * u - 0.55 * v + 0.65 * z, 0, 1);
        if (Math.hypot(u + 0.42, v + 0.42) < 0.30) return W;
        return bayer(x, y) < clamp(0.92 - lit * 0.52, 0.38, 0.94) ? K : W;
      });
      // Three tiny finger holes rotating subtly with roll!
      const ang = roll * 2.2;
      for (const [dx, dy] of [[-2, -2], [3, -1], [0, 3]]) {
        const hx = bx + dx * Math.cos(ang) - dy * Math.sin(ang);
        const hy = by + dx * Math.sin(ang) + dy * Math.cos(ang);
        px(hx, hy, W);
      }
    }, K, 2);

    // Impact star sparkle when ball strikes front pin!
    star(86, 66, Math.round(9 * pulse(t, 15, 18, 21, 27)));
    star(114, 52, Math.round(6 * pulse(t, 18, 22, 25, 31)));
  };

  return function(frame = 0) {
    art(((frame % 41) + 41) % 41);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_bowling_mini_mono;
},
function(){
const rainbow_prism_spark_fx_mono = (() => {
  // 七色の菱形閃光が弾ける祝福光　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
      else rect(Math.round(x - w * 0.5 + 0.5), Math.round(y - w * 0.5 + 0.5), w, w, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const y0 = Math.max(2, by0 - e), y1 = Math.min(N - 3, by1 + e);
    const x0 = Math.max(2, bx0 - e), x1 = Math.min(N - 3, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.4 && temp[(y + dy) * N + (x + dx)]) {
              hit = true; break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Concave 4-point star filling with radial woodcut sheen
  function drawStarCenter(cx, cy, rOuter, rMid, phase) {
    part(() => {
      const r2 = rOuter * rOuter;
      const x0 = Math.floor(cx - rOuter), x1 = Math.ceil(cx + rOuter);
      const y0 = Math.floor(cy - rOuter), y1 = Math.ceil(cy + rOuter);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = Math.abs(x - cx) / rOuter;
          const dy = Math.abs(y - cy) / rOuter;
          // Astroid-like concave star silhouette
          const q = Math.pow(dx, 0.56) + Math.pow(dy, 0.56);
          if (q <= 1.0) {
            const dist = Math.hypot(x - cx, y - cy);
            let col = W;
            // Subtle engraved facet sheen along outer curve edge
            if (q > 0.78 && bayer(x, y) < 0.28) col = K;
            // Crisp diagonal micro-crosshair rays inside core
            if (dist > 6 && dist < rMid * 1.15 && Math.abs(Math.abs(x - cx) - Math.abs(y - cy)) < 1.0) {
              col = (Math.floor(dist + phase * 8) & 1) ? K : W;
            }
            px(x, y, col);
          }
        }
      }
      // Bright pure white heart core
      for (let y = -7; y <= 7; y++) {
        for (let x = -7; x <= 7; x++) {
          if (Math.abs(x) + Math.abs(y) <= 7) px(cx + x, cy + y, W);
        }
      }
      // Engraved inner diamond border around heart
      const hr = Math.round(rMid * 0.42);
      for (let i = -hr; i <= hr; i++) {
        const j = hr - Math.abs(i);
        if ((i & 1) === 0) {
          px(cx + i, cy - j, K);
          px(cx + i, cy + j, K);
        }
      }
    }, K, 2);
  }

  // Faceted prism diamond with distinct woodcut engraving pattern per hue index
  function drawPrism(cx, cy, rx, ry, mode, glintOn) {
    if (rx < 2.2 || ry < 2.2) return;
    part(() => {
      const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
      const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const u = (x - cx) / rx;
          const v = (y - cy) / ry;
          if (Math.abs(u) + Math.abs(v) > 1.0) continue;
          const left = u < 0;
          const top = v < 0;
          let dark = 0.0;
          if (mode === 0) {
            // Vivid red-equivalent: crisp halftone lower-right, white top-left
            dark = top && left ? 0.0 : top ? 0.35 : left ? 0.48 : 0.85;
          } else if (mode === 1) {
            // Bright gold-yellow: airy pure white with crisp diagonal crease
            dark = top && left ? 0.0 : top ? 0.08 : left ? 0.16 : 0.38;
          } else if (mode === 2) {
            // Emerald: horizontal woodcut line texture on shaded facets
            if (top && left) dark = 0.0;
            else if (top || left) dark = ((y & 3) === 0) ? 1.0 : 0.12;
            else dark = ((y & 1) === 0) ? 1.0 : 0.25;
          } else if (mode === 3) {
            // Sapphire: diagonal engraving hatch on lower facets
            if (top && left) dark = 0.0;
            else if (top) dark = 0.28;
            else if (left) dark = (((x + y) % 3) === 0) ? 1.0 : 0.22;
            else dark = (((x + y) % 2) === 0) ? 1.0 : 0.55;
          } else if (mode === 4) {
            // Violet: rich dark cross-hatch faceted jewel with crisp white ridge
            if (top && left) dark = 0.12;
            else if (top) dark = 0.55;
            else if (left) dark = 0.65;
            else dark = 0.92;
          } else {
            // Cyan-mint: bright sparkling stipple
            dark = top && left ? 0.0 : top ? 0.15 : left ? 0.25 : 0.6;
          }
          // Internal vertical/horizontal ridge separator
          if (Math.abs(u) < 0.09 && v < 0.0) px(x, y, W);
          else if (Math.abs(v) < 0.09 && u < 0.0) px(x, y, W);
          else if (Math.abs(u) < 0.07 || Math.abs(v) < 0.07) px(x, y, dark > 0.35 ? K : W);
          else px(x, y, bayer(x, y) < dark ? K : W);
        }
      }
      if (glintOn) {
        px(Math.round(cx - rx * 0.28), Math.round(cy - ry * 0.28), W);
        px(Math.round(cx - rx * 0.28) - 1, Math.round(cy - ry * 0.28), W);
        px(Math.round(cx - rx * 0.28), Math.round(cy - ry * 0.28) - 1, W);
      }
    }, K, 2);
  }

  function miniSpark(x, y, r) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(x + i, y, W);
        px(x, y + i, W);
      }
      if (r >= 3) {
        px(x - 1, y - 1, W); px(x + 1, y - 1, W);
        px(x - 1, y + 1, W); px(x + 1, y + 1, W);
      }
    }, K, 1);
  }

  // Layout inspired by approved 16bit radial constellation (native 156x156 around 78,78)
  const PRISMS = [
    { ang: -1.62, dist: 45, rx: 9.5, ry: 11, mode: 0, ph: 0.00 }, // top red
    { ang: -0.92, dist: 42, rx: 7.5, ry: 8.5, mode: 1, ph: 0.14 }, // upper-right gold
    { ang: -0.20, dist: 46, rx: 10, ry: 9.5, mode: 1, ph: 0.28 }, // right gold-amber
    { ang:  0.66, dist: 42, rx: 7.5, ry: 8.5, mode: 2, ph: 0.42 }, // lower-right green
    { ang:  1.15, dist: 47, rx: 6.5, ry: 7.5, mode: 1, ph: 0.56 }, // bottom-right yellow
    { ang:  1.66, dist: 46, rx: 8.5, ry: 10, mode: 5, ph: 0.70 }, // bottom cyan
    { ang:  2.28, dist: 43, rx: 9.5, ry: 9.5, mode: 3, ph: 0.82 }, // lower-left sapphire
    { ang:  3.04, dist: 47, rx: 10, ry: 9.5, mode: 4, ph: 0.94 }, // left violet
    { ang: -2.28, dist: 40, rx: 7.5, ry: 8.5, mode: 5, ph: 0.50 }, // upper-left aqua
    { ang: -2.62, dist: 27, rx: 5,   ry: 6,   mode: 0, ph: 0.20 }, // inner top-left accent
    { ang: -0.58, dist: 26, rx: 5,   ry: 6,   mode: 4, ph: 0.64 }, // inner top-right accent
    { ang:  0.34, dist: 28, rx: 5,   ry: 6,   mode: 0, ph: 0.12 }, // inner low-right accent
    { ang:  2.62, dist: 28, rx: 5,   ry: 6,   mode: 2, ph: 0.78 }  // inner low-left accent
  ];

  const MINIS = [
    { x: 56, y: 31, ph: 0.10 },
    { x: 104, y: 35, ph: 0.45 },
    { x: 121, y: 94, ph: 0.72 },
    { x: 69, y: 120, ph: 0.25 },
    { x: 37, y: 103, ph: 0.85 },
    { x: 30, y: 53, ph: 0.55 },
    { x: 94, y: 118, ph: 0.05 },
    { x: 91, y: 55, ph: 0.35 }
  ];

  function render(t) {
    const ph = t / 48;
    const breath = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2);

    // Subtle radial hair-lines radiating outward behind prisms
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + 0.39;
      const r0 = 19 + breath * 2.5;
      const r1 = 31 + (i & 1 ? 5 : 9) + Math.sin((ph + i * 0.125) * Math.PI * 2) * 3;
      part(() => {
        line(78 + Math.cos(a) * r0, 78 + Math.sin(a) * r0, 78 + Math.cos(a) * r1, 78 + Math.sin(a) * r1, W, 1);
      }, K, 1);
    }

    // Center dazzling white cross-star
    drawStarCenter(78, 78, 26 + breath * 3.0, 17 + breath * 2, ph);

    // Diagonal faint sub-rays popping between main star points
    const subLen = 13 + (1 - breath) * 4;
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + i * Math.PI / 2;
      part(() => {
        line(78 + Math.cos(a) * 8, 78 + Math.sin(a) * 8, 78 + Math.cos(a) * subLen, 78 + Math.sin(a) * subLen, K, 1);
      }, 0, 0);
    }

    // Orbiting / pulsing prism diamonds
    for (let i = 0; i < PRISMS.length; i++) {
      const p = PRISMS[i];
      const w = 0.5 + 0.5 * Math.sin((ph + p.ph) * Math.PI * 2);
      const scale = 0.80 + 0.32 * w;
      const rad = p.dist + (w - 0.5) * 4;
      const cx = 78 + Math.cos(p.ang) * rad;
      const cy = 78 + Math.sin(p.ang) * rad;
      drawPrism(cx, cy, p.rx * scale, p.ry * scale, p.mode, w > 0.5);
    }

    // Crisp twinkling micro cross-glints
    for (const m of MINIS) {
      const w = Math.sin((ph + m.ph) * Math.PI * 2);
      if (w > 0.15) {
        const r = Math.round(2 + (w - 0.15) * 4.5);
        miniSpark(m.x, m.y, r);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rainbow_prism_spark_fx_mono;
},
function(){
const smart_plant_soil_probe_mono = (() => {
  // 土に挿す二本針の水分センサー　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - w * 0.5 + 0.5), Math.round(y - w * 0.5 + 0.5), w, w, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
      if (w > 1) rect(Math.round(cx + Math.cos(a) * rx - w * 0.5 + 0.5), Math.round(cy + Math.sin(a) * ry - w * 0.5 + 0.5), w, w, c);
    }
  }
  function part(draw, edge = K, t = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const y0 = Math.max(2, by0 - e), y1 = Math.min(N - 3, by1 + e);
    const x0 = Math.max(2, bx0 - e), x1 = Math.min(N - 3, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.35 && temp[(y + dy) * N + (x + dx)]) {
              hit = true; break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Precompute static device shell (white head, collar, dark bezel, twin metal probes)
  const base = new Uint32Array(N * N);
  cur = main;
  main.fill(0);

  // Twin steel moisture prongs extending downward
  for (const pxCenter of [61, 95]) {
    part(() => {
      for (let y = 78; y <= 136; y++) {
        let halfW = 7.2;
        if (y > 122) halfW = 7.2 * Math.max(0.18, 1 - (y - 122) / 16.5);
        for (let x = Math.ceil(pxCenter - halfW); x <= Math.floor(pxCenter + halfW); x++) {
          const u = (x - pxCenter) / Math.max(1, halfW); // -1..1
          let dark = 0.25 + (u + 0.45) * 0.42;
          // Crisp cylindrical specular highlight strip
          if (u > -0.58 && u < -0.18) dark = 0.0;
          else if (u > 0.55) dark = 0.85;
          // Subtle horizontal depth calibration notches
          if ((y === 98 || y === 110 || y === 120) && u > -0.2 && u < 0.65) dark = 0.96;
          // Underside bevel right beneath body
          if (y < 88) dark = Math.min(1, dark + (88 - y) * 0.055);
          // Pointed chisel tip bevel
          if (y > 125 && u > 0.1) dark = Math.min(1, dark + 0.28);
          px(x, y, bayer(x, y) < dark ? K : W);
        }
      }
      // Small bright bevel collar ring at top of prong
      line(pxCenter - 6, 86, pxCenter + 6, 86, W, 1);
    }, K, 3);

    // Dark probe collar grommet
    part(() => {
      oval(pxCenter, 84, 9.5, 4.5, (x, y) => {
        const u = (x - pxCenter) / 9.5;
        return bayer(x, y) < (u > 0.2 ? 0.85 : 0.48) ? K : W;
      });
    }, K, 2);
  }

  // Lower body neck collar connecting round sensor head to prongs
  part(() => {
    for (let y = 62; y <= 84; y++) {
      const halfW = 31 - (y - 62) * 0.28;
      for (let x = Math.ceil(78 - halfW); x <= Math.floor(78 + halfW); x++) {
        const u = (x - 78) / halfW;
        const v = (y - 62) / 22;
        let dark = 0.08 + v * 0.42 + Math.max(0, u + 0.15) * 0.45;
        if (y > 79) dark += 0.35;
        if (u < -0.72) dark = 0.05; // left reflected white rim
        px(x, y, bayer(x, y) < dark ? K : W);
      }
    }
    // Engraved seam groove separating upper cap and lower mint collar
    arc(78, 56, 33, 28, 0.35, 2.79, K, 2);
    arc(78, 58, 30, 26, 0.45, 2.69, W, 1);
  }, K, 3);

  // Main rounded white dome sensor head
  part(() => {
    oval(78, 50, 35, 31, (x, y) => {
      const u = (x - 78) / 35;
      const v = (y - 50) / 31;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const lit = -0.45 * u - 0.55 * v + 0.70 * z;
      let dark = Math.max(0, (0.58 - lit) * 0.95);
      // Crisp bright sunlit plastic rim along top-left
      if (u * u + v * v > 0.74 && v < 0.15 && u < 0.25) dark = 0.0;
      // Engraved directional hatch on lower-right curve
      if (u + v > 0.62 && ((x - y) & 3) === 0) dark = Math.min(1, dark + 0.35);
      return bayer(x, y) < dark ? K : W;
    });
    // Outer ring rim groove
    arc(78, 50, 29, 26, 0, Math.PI * 2, K, 1);
    arc(78, 50, 27, 24, 3.6, 5.1, W, 1);
  }, K, 3);

  // Deep recessed circular sensor dial
  part(() => {
    oval(78, 50, 23, 21, (x, y) => {
      const u = (x - 78) / 23;
      const v = (y - 50) / 21;
      const r = Math.hypot(u, v);
      // Deep concave dark screen with subtle radial engraved shading
      let dark = 0.92 - Math.max(0, 0.65 - r) * 0.55;
      if (v > 0.35 && r > 0.55) dark = 0.62;
      if (u < -0.35 && v < -0.25 && r > 0.76) dark = 0.98;
      // Subtle horizontal scanlines in recessed dial
      if (((y & 3) === 1) && r < 0.85) dark = Math.max(0.28, dark - 0.28);
      return bayer(x, y) < dark ? K : W;
    });
    // Crisp bright white specular arc inside top-left glass
    arc(78, 50, 19, 17, 3.55, 4.60, W, 2);
    // Lower tiny glass glint dot
    px(91, 61, W); px(92, 60, W);
  }, K, 2);

  base.set(main);

  function drawDroplet(cx, cy, glow) {
    part(() => {
      for (let y = cy - 13; y <= cy + 12; y++) {
        for (let x = cx - 10; x <= cx + 10; x++) {
          const v = (y - (cy + 3)) / 9;
          let halfW = 0;
          if (y >= cy + 3 && v <= 1) {
            halfW = 8.4 * Math.sqrt(Math.max(0, 1 - v * v));
          } else if (y < cy + 3 && y >= cy - 12) {
            const t = (cy + 3 - y) / 15;
            halfW = 8.4 * Math.pow(Math.max(0, 1 - t), 0.72);
          }
          if (Math.abs(x - cx) <= halfW && halfW > 0.2) {
            const u = (x - cx) / Math.max(1, halfW);
            let dark = 0.0;
            if (glow < 0.55) {
              dark = Math.max(0, (u + 0.35) * 0.62 + (y - cy) * 0.03);
            } else {
              dark = u > 0.45 && y > cy ? 0.38 : 0.0;
            }
            if (u < -0.25 && y < cy + 4 && y > cy - 4) dark = 0.0;
            px(x, y, bayer(x, y) < dark ? K : W);
          }
        }
      }
      // Crisp bright specular crescent on droplet
      if (glow < 0.7) {
        px(cx - 3, cy + 1, W); px(cx - 3, cy + 2, W); px(cx - 2, cy + 3, W);
      }
    }, K, 1);
  }

  function render(t) {
    main.set(base);
    const ph = t / 48;
    const pulse = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2);

    // Subtle sheen gliding down metal prongs
    const sheenY = 88 + ph * 46;
    for (const cx of [57, 91]) {
      if (sheenY < 130) {
        part(() => {
          line(cx, sheenY, cx, Math.min(131, sheenY + 5), W, 2);
        }, 0, 0);
      }
    }

    // Glowing droplet LED notification
    drawDroplet(78, 50, pulse);

    // Radiating notification ticks around droplet inside bezel when pulsing
    if (pulse > 0.35) {
      const d0 = 13;
      const d1 = 15 + (pulse - 0.35) * 4;
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 - Math.PI / 6;
        line(78 + Math.cos(a) * d0, 50 + Math.sin(a) * d0, 78 + Math.cos(a) * d1, 50 + Math.sin(a) * d1, W, 1);
      }
    }

    // Animated wireless signal arcs drifting off upper-right of probe head
    const wave1 = (ph * 2) % 1;
    for (let k = 0; k < 2; k++) {
      const w = (wave1 + k * 0.5) % 1;
      const r = 10 + w * 22;
      if (w < 0.88) {
        part(() => {
          arc(105, 31, r, r, -1.25, -0.15, W, w < 0.5 ? 2 : 1);
        }, K, 1);
      }
    }
    // Cute tiny sparkle near signal arc
    if (pulse > 0.55) {
      const r = Math.round(3 + (pulse - 0.55) * 6);
      part(() => {
        for (let i = -r; i <= r; i++) {
          px(128 + i, 24, W);
          px(128, 24 + i, W);
        }
      }, K, 1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smart_plant_soil_probe_mono;
},
function(){
const desktop_paper_spike_mono = (() => {
  // 伝票を刺す真鍮の伝票差し　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - w * 0.5 + 0.5), Math.round(y - w * 0.5 + 0.5), w, w, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const y0 = Math.max(2, by0 - e), y1 = Math.min(N - 3, by1 + e);
    const x0 = Math.max(2, bx0 - e), x1 = Math.min(N - 3, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.35 && temp[(y + dy) * N + (x + dx)]) {
              hit = true; break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Draw one angled perspective receipt sheet pierced around (78, cy)
  function drawSheet(cx, cy, ang, w, h, shadeBias, hasHole, textStyle, edgeCurved = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const pt = (lx, ly) => {
      const droop = edgeCurved * (lx / w) * (lx / w);
      return [cx + lx * c - ly * s, cy + lx * s + ly * c + droop];
    };
    const p0 = pt(-w, -h), p1 = pt(w, -h), p2 = pt(w, h), p3 = pt(-w, h);
    // Paper drop shadow strip on underside
    part(() => {
      const b0 = [p3[0], p3[1]], b1 = [p2[0], p2[1]];
      const b2 = [p2[0], p2[1] + 4], b3 = [p3[0], p3[1] + 4];
      poly([b0, b1, b2, b3], (x, y) => bayer(x, y) < 0.72 ? K : W);
      poly([p0, p1, p2, p3], (x, y) => {
        const dx = x - cx, dy = y - cy;
        const lx = dx * c + dy * s;
        const ly = -dx * s + dy * c;
        let dark = shadeBias + Math.max(0, ly / h) * 0.14 + Math.max(0, lx / w) * 0.1;
        // Soft shadow near bottom edge
        if (ly > h * 0.65) dark += 0.16;
        // Bright sunlit crisp white margin along top-left
        if (ly < -h * 0.65 || lx < -w * 0.72) dark = 0.0;
        return bayer(x, y) < dark ? K : W;
      });
      // Engraved mock receipt text rows
      const rowYs = textStyle === 0 ? [-0.45, -0.05, 0.35] : [-0.38, 0.02, 0.40];
      for (let r = 0; r < rowYs.length; r++) {
        const ly = rowYs[r] * h;
        const q0 = pt(-w * 0.72, ly);
        const q1 = pt(r === 1 ? w * 0.58 : w * 0.36, ly);
        for (let seg = 0; seg < 6; seg++) {
          if (seg === 2 && r === 0) continue;
          const t0 = seg / 6, t1 = (seg + 0.68) / 6;
          line(
            q0[0] + (q1[0] - q0[0]) * t0,
            q0[1] + (q1[1] - q0[1]) * t0,
            q0[0] + (q1[0] - q0[0]) * t1,
            q0[1] + (q1[1] - q0[1]) * t1,
            K,
            r === 0 ? 2 : 1
          );
        }
      }
      // Small price dash at right
      const pr0 = pt(w * 0.50, 0.40 * h), pr1 = pt(w * 0.78, 0.40 * h);
      line(pr0[0], pr0[1], pr1[0], pr1[1], K, 2);

      // Puncture hole + torn flap shadow around spike
      if (hasHole) {
        oval(78, cy - 1, 5.2, 2.8, K);
        px(76, cy - 2, W); px(80, cy - 2, W);
      }
    }, K, 2);
  }

  function drawBrassBase() {
    // Weighted brass dome base with rich woodcut lathe finish
    part(() => {
      // Cylindrical lower rim skirt
      for (let y = 117; y <= 128; y++) {
        const rx = 47;
        for (let x = 78 - rx; x <= 78 + rx; x++) {
          const u = (x - 78) / rx;
          if (y - 117 > 11 * Math.sqrt(Math.max(0, 1 - u * u))) continue;
          let dark = 0.65 + u * 0.32;
          if (u < -0.35 && u > -0.68) dark = 0.14;
          else if (u > 0.25) dark = 0.90;
          px(x, y, bayer(x, y) < dark ? K : W);
        }
      }
      // Broad bevelled brass dome top
      oval(78, 118, 47, 17, (x, y) => {
        const u = (x - 78) / 47;
        const v = (y - 118) / 17;
        const r = Math.hypot(u, v);
        // Lathe-turned horizontal brass highlight vs dark side reflection
        let dark = 0.36 + 0.32 * u + 0.26 * v + r * 0.14;
        if (u > -0.62 && u < -0.18 && v < 0.25) dark = 0.0; // crisp mirror brass band
        else if (u > -0.12 && u < 0.15 && v > 0.2) dark = 0.12;
        if (r > 0.85 && v < -0.1) dark = 0.08;
        if (v > 0.52 && ((x + y) & 1) === 0) dark = Math.min(1, dark + 0.3);
        return bayer(x, y) < dark ? K : W;
      });
      // Soft concentric cast shadow ring from lower receipt
      oval(78, 113, 30, 8, (x, y) => bayer(x, y) < 0.78 ? K : W);
      // Raised brass collar nut holding spike
      oval(78, 111, 10, 4.5, (x, y) => {
        const u = (x - 78) / 10;
        return bayer(x, y) < (u < -0.2 ? 0.08 : 0.72) ? K : W;
      });
      // Lower skirt shadow rim accent
      for (let x = 35; x <= 121; x++) {
        const u = (x - 78) / 47;
        const yy = Math.round(118 + 16.5 * Math.sqrt(Math.max(0, 1 - u * u)));
        px(x, yy - 1, u < -0.2 ? W : K);
      }
    }, K, 3);
  }

  function drawSpikeRod(topY, botY) {
    part(() => {
      for (let y = topY; y <= botY; y++) {
        const halfW = y < topY + 12 ? 3.2 * (y - topY) / 12 : 3.2;
        for (let x = Math.ceil(78 - halfW); x <= Math.floor(78 + halfW); x++) {
          const u = (x - 78) / Math.max(0.8, halfW);
          px(x, y, u < 0.0 ? W : K);
        }
      }
      // Extra sharp point highlight
      px(78, topY, W);
    }, K, 2);
  }

  function render(t) {
    const ph = t / 48;
    // Slight breathing settle when new sheet lands
    const impact = ph > 0.50 && ph < 0.68 ? Math.sin((ph - 0.50) / 0.18 * Math.PI) * 2.5 : 0;

    drawBrassBase();

    // Three stacked pierced receipts resting on the brass base (matching 16bit crooked stack)
    drawSheet(77, 104 + impact * 0.4,  0.07, 42, 13, 0.18, true, 0);
    drawSheet(79,  91 + impact * 0.6, -0.09, 43, 13, 0.10, true, 1);
    drawSheet(76,  77 + impact * 0.9,  0.04, 41, 13, 0.02, true, 0);

    // Tall steel spike protruding cleanly through stack up to pointed tip
    drawSpikeRod(18, 77);

    // Fourth fluttering receipt floating smoothly above spike and gently touching down
    // Loop seamlessly: floats up gently on breeze [0.68..1.0], descends with sway [0.0..0.52], lands & pauses [0.52..0.68]
    let sy, sway, curl;
    if (ph < 0.52) {
      const k = ph / 0.52;
      const ease = 1 - Math.pow(1 - k, 2);
      sy = 29 + ease * 31;
      sway = Math.sin(k * Math.PI * 2) * 0.13 * (1 - k * 0.7);
      curl = (1 - ease) * 6;
    } else if (ph < 0.68) {
      sy = 60 + impact * 1.1;
      sway = -0.02 + Math.sin((ph - 0.52) / 0.16 * Math.PI) * 0.02;
      curl = 0;
    } else {
      const k = (ph - 0.68) / 0.32;
      const ease = k * k * (3 - 2 * k);
      sy = 60 - ease * 31;
      sway = -0.02 + Math.sin(k * Math.PI) * 0.10;
      curl = ease * 6;
    }

    const driftX = Math.sin(ph * Math.PI * 2) * 4 * (1 - Math.max(0, (sy - 48) / 14));
    drawSheet(78 + driftX, sy, sway, 38, 12, 0.0, sy > 36, 1, curl);

    // Re-draw very tip of steel spike poking cleanly through the descending sheet!
    if (sy > 26) {
      drawSpikeRod(18, Math.min(sy - 1, 56));
      oval(78, sy, 4, 2, K);
    }

    // Crisp speed/settle tick arcs when paper lands cleanly
    if (ph > 0.50 && ph < 0.64) {
      part(() => {
        line(32, 62, 23, 57, W, 2);
        line(124, 62, 133, 57, W, 2);
        line(35, 69, 26, 70, W, 1);
        line(121, 69, 130, 70, W, 1);
      }, K, 1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desktop_paper_spike_mono;
},
function(){
const town_bell_fire_post_mono = (() => {
  // 軒下の小さな半鐘付き通報柱　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - w * 0.5 + 0.5), Math.round(y - w * 0.5 + 0.5), w, w, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      rect(Math.round(cx + Math.cos(a) * rx - w * 0.5 + 0.5), Math.round(cy + Math.sin(a) * ry - w * 0.5 + 0.5), w, w, c);
    }
  }
  function part(draw, edge = K, t = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const y0 = Math.max(2, by0 - e), y1 = Math.min(N - 3, by1 + e);
    const x0 = Math.max(2, bx0 - e), x1 = Math.min(N - 3, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.35 && temp[(y + dy) * N + (x + dx)]) {
              hit = true; break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Static wooden post, concrete footing, alarm push-box, and shingled red-equivalent roof
  const base = new Uint32Array(N * N);
  main.fill(0);

  // Diagonal corner timber brace
  part(() => {
    poly([[46, 70], [72, 48], [62, 48], [46, 61]], (x, y) => {
      return bayer(x, y) < 0.52 ? K : W;
    });
  }, K, 2);

  // Main wooden vertical post
  part(() => {
    rect(34, 42, 16, 84, (x, y) => {
      const u = (x - 34) / 16;
      let dark = 0.28 + u * 0.48;
      // Woodgrain vertical engraved streaks
      if ((x === 39 || x === 44) && ((y % 7) !== 0)) dark = Math.min(1, dark + 0.42);
      if (u < 0.16) dark = 0.05; // crisp sunlit edge
      return bayer(x, y) < dark ? K : W;
    });
  }, K, 3);

  // Horizontal overhang beam
  part(() => {
    rect(34, 42, 74, 12, (x, y) => {
      const v = (y - 42) / 12;
      let dark = 0.34 + v * 0.52;
      if (v < 0.22) dark = 0.08;
      if (y === 47 && (x % 5) < 4) dark = 0.92;
      return bayer(x, y) < dark ? K : W;
    });
  }, K, 3);

  // Stone/concrete base block anchoring the post
  part(() => {
    rect(26, 121, 32, 16, (x, y) => {
      const u = (x - 26) / 32, v = (y - 121) / 16;
      let dark = 0.22 + v * 0.38 + u * 0.28;
      if (v < 0.22) dark = 0.04;
      return bayer(x, y) < dark ? K : W;
    });
    // Footing ledge highlight
    line(27, 123, 56, 123, W, 1);
  }, K, 3);

  // Alarm push-button box mounted on post (dark face, crisp white square frame)
  part(() => {
    rect(27, 81, 24, 24, (x, y) => {
      const edge = x < 30 || x > 47 || y < 84 || y > 101;
      if (edge) return bayer(x, y) < 0.65 ? K : W;
      return bayer(x, y) < 0.85 ? K : W;
    });
    rect(32, 86, 14, 14, W);
    rect(35, 89, 8, 8, (x, y) => bayer(x, y) < 0.78 ? K : W);
    px(37, 91, W);
  }, K, 2);

  // Curved shingled overhanging woodcut roof
  part(() => {
    // Dark underside shadow under eaves
    poly([[24, 44], [122, 44], [116, 48], [30, 48]], K);
    // Roof dome profile
    for (let y = 21; y <= 44; y++) {
      const t = (y - 21) / 23; // 0 top, 1 eaves
      const halfW = 24 + Math.pow(t, 0.75) * 28;
      for (let x = Math.round(74 - halfW); x <= Math.round(74 + halfW); x++) {
        const u = (x - 74) / halfW;
        // Bold ribbed tile grooves radiating down roof slope
        const rib = Math.abs(((u * 5.2 + 10) % 1) - 0.5);
        let dark = 0.24 + t * 0.25 + Math.max(0, u) * 0.34;
        if (rib > 0.39) dark = 0.96;
        else if (rib < 0.14 && u < 0.35) dark = 0.04;
        // Horizontal eaves shadow band
        if (y > 40) dark = 0.90;
        px(x, y, bayer(x, y) < dark ? K : W);
      }
    }
    // White-topped ridge crest cap
    rect(60, 17, 28, 7, (x, y) => {
      const v = (y - 17) / 7;
      return bayer(x, y) < (v < 0.45 ? 0.06 : 0.48) ? K : W;
    });
    // Left sunlit roof rim
    line(27, 42, 50, 22, W, 1);
  }, K, 3);

  base.set(main);

  function drawBell(cx, cy, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    part(() => {
      // Top mounting bracket hook
      oval(cx, cy - 22, 4.5, 4.5, W);
      oval(cx, cy - 22, 2.2, 2.2, K);

      // Cast-iron flaring half-bell body
      for (let ly = -19; ly <= 22; ly++) {
        const t = (ly + 19) / 41;
        // Rounded dome widening gently then flaring into thick skirt lip
        let hw = 7;
        if (t < 0.32) hw = 16.5 * Math.sqrt(Math.max(0, 1 - Math.pow((0.32 - t) / 0.32, 2)));
        else hw = 16.5 + Math.pow((t - 0.32) / 0.68, 1.8) * 10.5;
        for (let lx = -Math.ceil(hw); lx <= Math.ceil(hw); lx++) {
          const wx = cx + lx * c - ly * s;
          const wy = cy + lx * s + ly * c;
          const u = lx / Math.max(1, hw);
          let dark = 0.80 + u * 0.25;
          // Iconic bright crisp white metallic crescent reflection on left-front flank
          if (u > -0.66 && u < -0.26 && t > 0.10 && t < 0.82) dark = 0.02;
          else if (u > -0.26 && u < -0.10 && t > 0.2 && t < 0.72) dark = 0.35;
          // Subtle secondary rim gleam on right lip
          if (u > 0.74 && t > 0.55) dark = 0.22;
          // Horizontal engraved bell bands
          if (Math.abs(ly - 13) < 1.2 || Math.abs(ly - 15.5) < 1.0) dark = dark < 0.2 ? 0.85 : 0.15;
          px(wx, wy, bayer(Math.round(wx), Math.round(wy)) < dark ? K : W);
        }
      }
      // Dark concave mouth opening & clapper ball underneath
      const mx = cx - 22 * s, my = cy + 22 * c;
      oval(mx, my, 22, 5.2, K);
      oval(mx - s * 4, my + c * 4, 5.2, 4.8, W);
    }, K, 2);
  }

  function drawMallet(strikeAmt) {
    // Pivot anchored under right side of eaves beam around (106, 52)
    const ang = 0.25 + strikeAmt * 0.52; // swings inward left to hit bell!
    const px0 = 104, py0 = 51;
    const dx = -Math.sin(ang), dy = Math.cos(ang);
    const ex = px0 + dx * 34, ey = py0 + dy * 34;

    part(() => {
      // Pivot pin
      oval(px0, py0, 3.5, 3.5, W);
      // Angled wooden handle shaft
      line(px0, py0, ex, ey, (x, y) => bayer(x, y) < 0.35 ? K : W, 4);
      // Rounded chunky wood mallet head perpendicular to shaft
      const nx = Math.cos(ang), ny = Math.sin(ang);
      const h0x = ex - nx * 8, h0y = ey - ny * 8;
      const h1x = ex + nx * 8, h1y = ey + ny * 8;
      line(h0x, h0y, h1x, h1y, (x, y) => {
        return bayer(x, y) < (y < ey ? 0.22 : 0.72) ? K : W;
      }, 10);
      // Crisp bright end-grain dot on mallet head
      oval(h0x, h0y, 2.5, 2.5, W);
    }, K, 2);
  }

  function render(t) {
    main.set(base);
    const ph = t / 48;

    // Strike cycle: pulls back [0..0.22], swings in & hits [0.22..0.32], rebounds [0.32..0.48], gentle rest
    let strikeAmt = 0;
    let ringWave = -1;
    let bellSwing = 0;
    if (ph < 0.20) {
      strikeAmt = -0.35 * Math.sin(ph / 0.20 * Math.PI * 0.5);
    } else if (ph < 0.30) {
      const k = (ph - 0.20) / 0.10;
      strikeAmt = -0.35 + k * 1.15;
    } else if (ph < 0.45) {
      const k = (ph - 0.30) / 0.15;
      strikeAmt = 0.80 * (1 - k);
      ringWave = k * 0.45;
    } else {
      ringWave = 0.45 + (ph - 0.45) / 0.55 * 0.55;
    }

    if (ph >= 0.29 && ph < 0.88) {
      const dt = (ph - 0.29) / 0.59;
      bellSwing = Math.sin(dt * Math.PI * 6) * 0.13 * (1 - dt);
    }

    drawBell(74, 78, bellSwing);
    drawMallet(strikeAmt);

    // Sound waves radiating right & left after strike!
    if (ringWave >= 0 && ringWave < 0.92) {
      for (let i = 0; i < 2; i++) {
        const w = ringWave - i * 0.22;
        if (w < 0 || w > 0.72) continue;
        const r = 12 + w * 40;
        part(() => {
          arc(98, 86, r * 0.72, r * 0.88, -0.75, 0.78, W, w < 0.35 ? 3 : 2);
          arc(52, 86, r * 0.55, r * 0.75, 2.38, 3.88, W, w < 0.35 ? 2 : 1);
        }, K, 1);
      }
      // Sharp impact flash star at bell contact point
      if (ringWave < 0.20) {
        part(() => {
          const sx = 96, sy = 88, sr = 6;
          for (let i = -sr; i <= sr; i++) {
            px(sx + i, sy, W);
            px(sx, sy + i, W);
          }
          line(sx - 4, sy - 4, sx + 4, sy + 4, W, 1);
          line(sx + 4, sy - 4, sx - 4, sy + 4, W, 1);
        }, K, 1);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return town_bell_fire_post_mono;
},
function(){
const gecko_sticky_toepad_mono = (() => {
  // 細かな溝が並ぶヤモリの足裏　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const y0 = Math.max(2, by0 - e), y1 = Math.min(N - 3, by1 + e);
    const x0 = Math.max(2, bx0 - e), x1 = Math.min(N - 3, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (!hit && e >= 2 && (temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1])) hit = true;
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Draw one spatulate gecko toe radiating upward from palm center (px0, py0)
  function drawToe(baseX, baseY, ang, len, tipW, flex) {
    const dx = Math.sin(ang), dy = -Math.cos(ang);
    const nx = Math.cos(ang), ny = Math.sin(ang);
    const actualLen = len + flex * 5.0;
    const actualW = tipW + flex * 2.2;

    part(() => {
      // Sample along toe axis from root (0) to tip (actualLen)
      for (let s = 0; s <= actualLen; s += 1.0) {
        const t = s / actualLen; // 0 root -> 1 tip
        // Narrow stalk expanding into plump rounded leaf-shaped adhesive pad!
        let hw = 6.0;
        if (t < 0.36) hw = 6.0 + t * 8.2;
        else if (t < 0.78) hw = 9.0 + Math.sin((t - 0.36) / 0.42 * Math.PI * 0.5) * (actualW - 9.0);
        else {
          const u = (t - 0.78) / 0.22;
          hw = actualW * Math.sqrt(Math.max(0, 1 - u * u));
        }

        const cx = baseX + dx * s;
        const cy = baseY + dy * s;
        for (let w = -Math.ceil(hw); w <= Math.ceil(hw); w += 0.9) {
          const x = Math.round(cx + nx * w);
          const y = Math.round(cy + ny * w);
          const u = w / Math.max(0.8, hw); // -1..1 across toe width
          const absu = Math.abs(u);

          // Darker textured gecko skin border peeking around pale suction lamellae pad
          if (t < 0.24 || absu > 0.76 || t > 0.90) {
            let dark = 0.42 + Math.max(0, u) * 0.28 + (1 - t) * 0.14;
            if (u < -0.5 && t > 0.32 && t < 0.85) dark = 0.14;
            px(x, y, bayer(x, y) < dark ? K : W);
          } else {
            // Iconic pale white curved sticky suction grooves (lamellae!)
            const curveShift = (1 - absu * absu) * 2.8;
            const gCoord = (s + curveShift) / 6.2;
            const frac = gCoord - Math.floor(gCoord);
            let col = W;
            if (frac < 0.28) {
              col = (absu < 0.62) ? K : (bayer(x, y) < 0.45 ? K : W);
            } else if (frac < 0.44 && absu > 0.35) {
              col = bayer(x, y) < 0.25 ? K : W;
            }
            // Tiny central seam crease dividing lamellae into paired rows
            if (absu < 0.08 && t > 0.40 && t < 0.84) col = K;
            px(x, y, col);
          }
        }
      }
    }, K, 2);
  }

  function render(t) {
    const ph = t / 48;

    // 5 fanned toes arranged symmetrically from left to right (matches approved 16bit!)
    const toes = [
      { ang: -1.16, len: 52, tipW: 13.5, lag: 0.00 },
      { ang: -0.58, len: 63, tipW: 14.5, lag: 0.16 },
      { ang:  0.00, len: 68, tipW: 15.0, lag: 0.32 },
      { ang:  0.58, len: 63, tipW: 14.5, lag: 0.48 },
      { ang:  1.16, len: 52, tipW: 13.5, lag: 0.64 }
    ];

    // Draw wrist stalk first (underneath palm & toes)
    part(() => {
      for (let y = 92; y <= 134; y++) {
        const t = (y - 92) / 42;
        const hw = 25 - t * 6.5;
        for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
          const u = (x - 78) / hw;
          let dark = 0.30 + Math.max(0, u + 0.15) * 0.45 + t * 0.22;
          // Subtle diagonal skin scale cross-hatch
          if (Math.abs(u) > 0.35 && ((x + y) & 3) === 0) dark = Math.min(1, dark + 0.30);
          if (u < -0.60) dark = 0.06; // crisp sunlit edge highlight
          px(x, y, bayer(x, y) < dark ? K : W);
        }
      }
      // Rounded bottom cuff rim
      oval(78, 134, 18.5, 4.2, (x, y) => bayer(x, y) < 0.72 ? K : W);
    }, K, 3);

    // Draw the 5 toes radiating sequentially
    for (let i = 0; i < toes.length; i++) {
      const toe = toes[i];
      const wave = 0.5 + 0.5 * Math.sin((ph - toe.lag) * Math.PI * 2);
      const flex = Math.pow(wave, 2);
      // Tiny outward fan splay when pressing onto glass!
      const splay = (i - 2) * 0.04 * flex;
      drawToe(78, 96, toe.ang + splay, toe.len, toe.tipW, flex);
    }

    // Plump soft white central palm cushion tying the 5 toes organically together
    part(() => {
      oval(78, 102, 22, 12, (x, y) => {
        const u = (x - 78) / 22;
        const v = (y - 102) / 12;
        let dark = Math.max(0, (Math.hypot(u, v) - 0.56) * 0.65 + v * 0.22 + u * 0.16);
        if (v < -0.25 && v > -0.62 && Math.abs(u) < 0.60) dark = 0.0;
        return bayer(x, y) < dark ? K : W;
      });
      // Delicate engraved palm crease arcs
      for (const s of [-1, 1]) {
        line(78 + s * 5, 106, 78 + s * 13, 100, K);
      }
    }, K, 2);

    // Crisp adhesion sparkle ticks popping around tips as each toe grips!
    for (let i = 0; i < toes.length; i++) {
      const toe = toes[i];
      const wave = Math.sin((ph - toe.lag) * Math.PI * 2);
      if (wave > 0.70) {
        const tipDist = toe.len + 13;
        const tx = 78 + Math.sin(toe.ang) * tipDist;
        const ty = 96 - Math.cos(toe.ang) * tipDist;
        const r = Math.round(2 + (wave - 0.70) * 10);
        part(() => {
          for (let k = -r; k <= r; k++) {
            px(tx + k, ty, W);
            px(tx, ty + k, W);
          }
        }, K, 1);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gecko_sticky_toepad_mono;
}
]);
