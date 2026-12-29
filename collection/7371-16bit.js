window.pixelBatch("7371-16bit",[
function(){
const sand_whirl_shield_fx_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const grainLayer = [];
  const cache = {};

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  const OUTLINE = col("#5c3718");
  const EDGE_SOFT = col("#7a4b1f");
  const GOLD = ["#8a5414", "#bd7e1e", "#e3ab32", "#f7d460", "#fff2a8"].map(col);
  const OCHRE = ["#703c17", "#9e5e22", "#c78632", "#ebb452", "#ffe391"].map(col);
  const DUST_BACK = ["#5e3819", "#824f21", "#ab702d", "#cf9142"].map(col);
  const W = col("#fffce0");

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) base[iy * S + ix] = c;
  }

  function stampDisc(cx, cy, r, c) {
    const R = Math.ceil(r);
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        if (dx * dx + dy * dy <= r * r) px(cx + dx, cy + dy, c);
      }
    }
  }

  function drawRibbonHalf(cx, cy, rx, ry, tilt, phase, front, ramp, seed) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const steps = 160;
    for (let i = 0; i < steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const z = Math.sin(t);
      if (front ? z < 0 : z >= 0) continue;

      const u = Math.cos(t) * rx;
      const v = z * ry;
      const x = cx + u * ca - v * sa;
      const y = cy + u * sa + v * ca;

      // Smooth continuous swirling sand ribbon with surging thickness (NO broken pretzel gaps!)
      const gust = Math.sin(t * 2 + phase + seed) * 0.55 + Math.sin(t * 3 - phase * 1.5 + seed) * 0.25;
      const depthScale = front ? (0.85 + Math.abs(z) * 0.35) : (0.55 + Math.abs(z) * 0.2);
      const thick = Math.max(0.85, (1.55 + gust * 0.95) * depthScale);

      const normX = -Math.sin(t) * ca - Math.cos(t) * sa;
      const bright = front
        ? Math.max(0, Math.min(1, 0.45 + gust * 0.28 - normX * 0.14 + z * 0.26))
        : Math.max(0, Math.min(0.85, 0.18 + gust * 0.26));

      const ci = Math.max(0, Math.min(ramp.length - 1, Math.floor(bright * ramp.length)));
      stampDisc(x, y, thick, ramp[ci]);

      // Sharp swirling wind crest line curving gracefully along the front band
      if (front && gust > 0.08) {
        const innerOff = -1.0;
        const rx2 = x - sa * innerOff;
        const ry2 = y + ca * innerOff;
        px(rx2, ry2, gust > 0.48 ? W : ramp[ramp.length - 1]);
      }

      // Secondary airy fine sand stream running parallel just outside the ribbon
      if (front && (i % 3 === 0) && gust > -0.22) {
        const off = 2.6 + Math.sin(t * 5 + phase) * 0.9;
        const nx = u / (rx || 1);
        const ny = v / (ry || 1);
        const sx = cx + (u + nx * off * 1.15) * ca - (v + ny * off) * sa;
        const sy = cy + (u + nx * off * 1.15) * sa + (v + ny * off) * ca;
        grainLayer.push([Math.round(sx), Math.round(sy), ramp[Math.min(ramp.length - 1, ci + 1)], false]);
      }
    }
  }

  function drawScene(f) {
    const cx = 34, cy = 34;
    const pA = (f / 48) * Math.PI * 4;
    const pB = -(f / 48) * Math.PI * 4;
    const tiltA = -0.44 + Math.sin(f * Math.PI / 24) * 0.06;
    const tiltB = 0.44 + Math.cos(f * Math.PI / 24) * 0.06;

    // 1. Continuous back halves of both crossing sand rings (warm shaded ochre/amber)
    drawRibbonHalf(cx, cy, 22.8, 10.2, tiltA, pA, false, DUST_BACK, 0.3);
    drawRibbonHalf(cx, cy, 22.0, 9.8, tiltB, pB, false, DUST_BACK, 1.9);

    // 2. Subtle inner protective sand swirl halo wisps orbiting the core
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2 + pA * 0.5;
      const r = 11.2 + Math.sin(i * 3 + f * 0.28) * 1.6;
      const sx = cx + Math.cos(a) * r;
      const sy = cy + Math.sin(a) * r * 0.88;
      if ((i + Math.floor(f / 2)) % 3 !== 0) {
        grainLayer.push([Math.round(sx), Math.round(sy), i % 2 === 0 ? OCHRE[3] : GOLD[4], false]);
      }
    }

    // 3. Continuous bright front halves crossing gracefully!
    drawRibbonHalf(cx, cy, 22.0, 9.8, tiltB, pB, true, OCHRE, 1.9);
    drawRibbonHalf(cx, cy, 22.8, 10.2, tiltA, pA, true, GOLD, 0.3);

    // 4. Crisp swirling sand grains shooting outward around both orbits
    const totalGrains = 30;
    for (let i = 0; i < totalGrains; i++) {
      const life = ((f * 1.5 + i * 1.6) % 24) / 24;
      const angle = (i / totalGrains) * Math.PI * 2 + (i % 3) * 0.38 + (f / 48) * Math.PI * 2;
      const baseR = 13.0 + life * 13.5;
      const gx = cx + Math.cos(angle) * baseR;
      const gy = cy + Math.sin(angle) * baseR * 0.86;
      if (gx < 6 || gy < 6 || gx > S - 7 || gy > S - 7) continue;
      const ix = Math.round(gx), iy = Math.round(gy);
      const isBig = (i % 5 === 0) && life < 0.65;
      const c = life > 0.72 ? OCHRE[2] : (i % 3 === 0 ? W : (i % 2 === 0 ? GOLD[3] : OCHRE[3]));
      grainLayer.push([ix, iy, c, isBig]);
      if (isBig) grainLayer.push([ix + 1, iy, GOLD[2], true]);
      // Crisp tiny tangential tail streak
      if (life > 0.18 && life < 0.72 && i % 3 === 0) {
        const tx = Math.round(gx - Math.cos(angle) * 2.0);
        const ty = Math.round(gy - Math.sin(angle) * 1.8);
        grainLayer.push([tx, ty, GOLD[1], false]);
      }
    }

    // 5. Sparkles where the two bright ribbons cross!
    for (const [sx, sy, off] of [[34, 24, 0], [34, 44, 12], [18, 34, 6], [50, 34, 18]]) {
      const t = (f + off) % 24;
      if (t < 7) {
        const r = [0, 1, 2, 2, 1, 0, 0][t];
        grainLayer.push([sx, sy, W, false]);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? GOLD[3] : W;
          grainLayer.push([sx - k, sy, c, false], [sx + k, sy, c, false], [sx, sy - k, c, false], [sx, sy + k, c, false]);
        }
      }
    }
  }

  function flush() {
    screen.set(base);
    // Warm golden-brown outline so swirling sand looks airy and glowing rather than solid dark ink
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) {
          screen[i] = (base[i - S] || base[i - 1]) ? OUTLINE : EDGE_SOFT;
        }
      }
    }
    for (const g of grainLayer) {
      if (!g[3]) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = g[0] + dx, y = g[1] + dy;
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && !screen[y * S + x]) screen[y * S + x] = EDGE_SOFT;
      }
    }
    for (const g of grainLayer) {
      if (g[0] > 1 && g[1] > 1 && g[0] < S - 2 && g[1] < S - 2) screen[g[1] * S + g[0]] = g[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    grainLayer.length = 0;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return sand_whirl_shield_fx_16bit;
},
function(){
const eye_chart_occluder_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const fx = [];
  const cache = {};

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  const K = col("#191421");
  const BLK = ["#181826", "#26283d", "#3a3e59", "#555a7d", "#848cb0"].map(col);
  const INNER_CUP = ["#11111c", "#1d1f30", "#2f334c"].map(col);
  const WHT = ["#9aa7bf", "#c4cfe3", "#e3eaf5", "#f5f8fc", "#ffffff"].map(col);
  const METAL = ["#63718a", "#8f9eb8", "#c2cde0", "#eef3fa"].map(col);
  const ACC = col("#5cc5eb");
  const SPARK = col("#bff0ff");
  const W = col("#ffffff");

  function drawScene(f) {
    // Graceful left-right swaying tilt pivoting near bottom of handle
    const ang = -0.14 + Math.sin((f / 48) * Math.PI * 2) * 0.36;
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const pivX = 34, pivY = 55;

    // Gentle light-slate shadow under handle pivot
    for (let x = 25; x <= 43; x++) {
      const d = Math.abs(x - 34) / 9;
      if (d < 1) {
        base[60 * S + x] = col("#4f465e");
      }
    }

    // 1. White slender handle & silver ferrule collar & dark spoon head sampled cleanly per pixel
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const dx = x - pivX, dy = y - pivY;
        const u = dx * ca - dy * sa;
        const v = dx * sa + dy * ca;

        // Spoon/paddle head (v from -46 to -21, plump rounded ladle oval!)
        const hv = (v + 34.5) / 12.2;
        const hu = u / 13.0;
        const hd = hu * hu + hv * hv;
        if (hd <= 1.0) {
          // Outer beveled lip vs gently concave inner cup
          const cupDist = (u / 9.2) * (u / 9.2) + ((v + 34.8) / 8.8) * ((v + 34.8) / 8.8);
          if (cupDist < 1.0) {
            // Concave cup shading (upper-left lit softly, bottom-right shaded inside cup)
            const light = 0.45 * (u / 9.2) + 0.55 * ((v + 34.8) / 8.8) + (1 - cupDist) * 0.15;
            const ci = Math.max(0, Math.min(INNER_CUP.length - 1, Math.floor((light + 0.6) / 1.4 * INNER_CUP.length)));
            base[y * S + x] = INNER_CUP[ci];
            // Soft clean rim sheen along inner curved edge
            if (cupDist > 0.74 && cupDist < 0.94 && u < -1 && v < -32) {
              base[y * S + x] = BLK[4];
            }
          } else {
            // Smooth satin-black outer rim bevel
            const l = -0.48 * hu - 0.56 * hv + 0.62 * Math.sqrt(Math.max(0, 1 - hd));
            const ci = Math.max(0, Math.min(BLK.length - 1, Math.floor((l + 0.35) / 1.3 * BLK.length)));
            base[y * S + x] = BLK[ci];
            // Glossy satin highlight sweep upper-left
            if (hu < -0.25 && hv < -0.25 && hd > 0.6 && hd < 0.85) {
              base[y * S + x] = WHT[3];
            }
          }
          continue;
        }

        // Sleek tapered black neck joint bridging cup to collar (v from -23 to -18)
        if (v >= -23.5 && v <= -18.5) {
          const t = (v + 23.5) / 5.0;
          const hw = 4.6 - t * 1.4;
          if (Math.abs(u) <= hw) {
            const nu = u / (hw || 1);
            const ci = Math.max(0, Math.min(BLK.length - 1, Math.floor((-0.45 * nu + 0.55) * BLK.length)));
            base[y * S + x] = BLK[ci];
            continue;
          }
        }

        // Clean silver ferrule ring collar (v from -18.5 to -15.5)
        if (v >= -18.5 && v <= -15.2) {
          if (Math.abs(u) <= 3.3) {
            const nu = u / 3.3;
            const ci = Math.max(0, Math.min(METAL.length - 1, Math.floor((-0.5 * nu + 0.58) * METAL.length)));
            base[y * S + x] = METAL[ci];
            continue;
          }
        }

        // Clean slim white handle (v from -15.2 to +4.2 with gently rounded cap)
        if (v >= -15.2 && v <= 4.0) {
          const hw = v > 1.2 ? Math.sqrt(Math.max(0, 1 - Math.pow((v - 1.2) / 2.9, 2))) * 2.75 : 2.75;
          if (Math.abs(u) <= hw) {
            // Subtle hanging-cord slot dot near bottom
            if (Math.abs(u) < 0.85 && Math.abs(v - 1.2) < 0.9) {
              base[y * S + x] = METAL[1];
              continue;
            }
            // Tiny clean medical blue stripe band near top of handle
            if (v > -13.5 && v < -11.8) {
              base[y * S + x] = u < 0 ? SPARK : ACC;
              continue;
            }
            const nu = u / (hw || 1);
            const ci = Math.max(0, Math.min(WHT.length - 1, Math.floor((-0.55 * nu + 0.62) * WHT.length)));
            base[y * S + x] = WHT[ci];
          }
        }
      }
    }

    // Traveling clean gleam along the satin-black spoon rim
    const gx = Math.round(pivX + (-6.5) * Math.cos(ang) - (-39) * Math.sin(ang));
    const gy = Math.round(pivY + (-6.5) * Math.sin(ang) + (-39) * Math.cos(ang));
    if (f % 24 < 10) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][f % 24];
      fx.push([gx, gy, W]);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? SPARK : W;
        fx.push([gx - k, gy, c], [gx + k, gy, c], [gx, gy - k, c], [gx, gy + k, c]);
      }
    }

    // Second clean sparkle on the white handle side
    const hx = Math.round(pivX + (9) * Math.cos(ang) - (-27) * Math.sin(ang));
    const hy = Math.round(pivY + (9) * Math.sin(ang) + (-27) * Math.cos(ang));
    const t2 = (f + 16) % 32;
    if (t2 < 6) {
      const r = [0, 1, 2, 1, 1, 0][t2];
      fx.push([hx, hy, W]);
      for (let k = 1; k <= r; k++) {
        fx.push([hx - k, hy, SPARK], [hx + k, hy, SPARK], [hx, hy - k, SPARK], [hx, hy + k, SPARK]);
      }
    }

    // Subtle crisp directional sway arcs near head on swing peaks
    if (Math.abs(Math.sin((f / 48) * Math.PI * 2)) > 0.72) {
      const side = Math.sin((f / 48) * Math.PI * 2) > 0 ? 1 : -1;
      const ax = Math.round(34 + side * 21);
      fx.push([ax, 18, SPARK], [ax + side, 21, W], [ax + side, 24, SPARK]);
    }
  }

  function flush() {
    screen.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) screen[i] = K;
      }
    }
    for (const q of fx) {
      if (q[0] > 1 && q[1] > 1 && q[0] < S - 2 && q[1] < S - 2) screen[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    tmp.fill(0);
    fx.length = 0;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return eye_chart_occluder_16bit;
},
function(){
const persimmon_smoothie_cup_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const fx = [];
  const cache = {};
  let g = base;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  const K = col("#251728");
  const GLASS = ["#7d9cb8", "#b3d0e8", "#e3f2fc", "#ffffff"].map(col);
  const PERS = ["#9c3008", "#c7480e", "#e86a17", "#ff922e", "#ffc457"].map(col);
  const SURF = ["#e06314", "#f78820", "#ffb23d", "#ffdc78"].map(col);
  const LEAF = ["#1b4724", "#2b6b31", "#49943d", "#74bd51", "#a3e072"].map(col);
  const STEM = ["#4a2c15", "#734622", "#9c6633"].map(col);
  const SPARK = col("#fff6b5");
  const W = col("#ffffff");

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) g[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof ramp === "number") { px(x, y, ramp); continue; }
        const l = -0.45 * u - 0.55 * v + 0.65 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.4) / 1.4 * ramp.length)))]);
      }
    }
  }
  function part(fn, line) {
    tmp.fill(0);
    const prev = g;
    g = tmp;
    fn();
    g = prev;
    if (line) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function glassHW(y) {
    // Plump rounded belly glass profile (y=19 rim to y=57 base)
    if (y < 19 || y > 57) return 0;
    const t = (y - 19) / 38;
    if (t < 0.14) return 17.2 - Math.sin(t / 0.14 * Math.PI * 0.5) * 1.4;
    if (t < 0.55) return 15.8 + Math.sin((t - 0.14) / 0.41 * Math.PI * 0.5) * 4.8;
    if (t < 0.88) return 20.6 - Math.pow((t - 0.55) / 0.33, 1.8) * 6.0;
    return 14.6 - (t - 0.88) / 0.12 * 1.8;
  }

  function drawScene(f) {
    const cx = 32;
    const ph = (f / 24) * Math.PI * 2;
    const jiggle = Math.sin(ph);
    const wobble = Math.cos(ph);

    // Soft ground contact shadow
    ell(cx, 59, 15.5, 2.0, col("#5c4e66"));

    // Cute fresh persimmon slice wedge sitting on right glass rim!
    part(() => {
      for (let y = 11; y <= 25; y++) {
        for (let x = 42; x <= 57; x++) {
          const dx = x - 46, dy = y - 20;
          const r = Math.sqrt(dx * dx + dy * dy);
          if (r > 9.8 || dx < -2 || dy > 3) continue;
          const ci = r > 8.2 ? 1 : (r > 5.2 ? 3 : 4);
          px(x, y, PERS[ci]);
          if (r < 5.0 && (x + y) % 5 === 0) px(x, y, W);
        }
      }
      for (let a = -1.4; a <= 0.35; a += 0.12) {
        px(46 + Math.cos(a) * 9.1, 20 + Math.sin(a) * 9.1, PERS[4]);
      }
    }, K);

    // Plump transparent glass + rich orange persimmon smoothie
    part(() => {
      // Thick clear glass base
      for (let y = 52; y <= 57; y++) {
        const hw = glassHW(y);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / (hw || 1);
          const ci = Math.abs(u) > 0.72 ? 1 : (y > 55 ? 0 : (u < -0.1 ? 3 : 2));
          px(x, y, GLASS[ci]);
        }
      }
      // Subtle translucent back glass rim curve above smoothie
      for (let x = Math.round(cx - 17.0); x <= Math.round(cx + 17.0); x++) {
        const u = (x - cx) / 17.0;
        const rimY = Math.round(20 - Math.sqrt(Math.max(0, 1 - u * u)) * 3.8);
        px(x, rimY, GLASS[2]);
        px(x, rimY + 1, GLASS[1]);
      }

      // Inner rich persimmon-orange smoothie body
      for (let y = 22; y <= 52; y++) {
        const hw = glassHW(y);
        const innerHW = hw - 2.2;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / (hw || 1);
          if (Math.abs(x - cx) > innerHW) {
            const c = x < cx ? (Math.abs(u) > 0.9 ? GLASS[3] : GLASS[2]) : (Math.abs(u) > 0.92 ? GLASS[1] : GLASS[0]);
            px(x, y, c);
            continue;
          }
          const wave = Math.sin((x - cx) * 0.22 + ph) * 1.15 * jiggle + (u * 0.9 * wobble);
          if (y < 23.5 + wave) {
            px(x, y, Math.abs(u) > 0.65 ? GLASS[1] : GLASS[2]);
            continue;
          }
          const vGrad = (y - 23) / 29;
          const l = -0.45 * u - 0.35 * vGrad + 0.68;
          const sw = Math.sin(y * 0.42 + u * 2.5 + ph * 0.5) * 0.08;
          const ci = Math.max(0, Math.min(PERS.length - 1, Math.floor((l + sw) * PERS.length)));
          px(x, y, PERS[ci]);
        }
      }

      // Glossy jiggly smoothie top oval surface
      const sy = 23.2 + jiggle * 0.6;
      for (let dy = -4; dy <= 5; dy++) {
        for (let dx = -15; dx <= 15; dx++) {
          const u = dx / 14.8;
          const v = dy / 4.4;
          const wave = Math.sin(u * 3.1 + ph) * 0.14;
          const d = u * u + (v + wave) * (v + wave);
          if (d > 1.0) continue;
          const l = -0.4 * u - 0.55 * v + 0.58;
          const ci = Math.max(0, Math.min(SURF.length - 1, Math.floor(l * SURF.length)));
          px(cx + dx, sy + dy, SURF[ci]);
        }
      }
      const glOff = Math.round(jiggle * 1.8);
      for (let dx = -8; dx <= -2; dx++) {
        px(cx + dx + glOff, sy - 1, W);
        if (dx > -7 && dx < -3) px(cx + dx + glOff, sy - 2, SURF[3]);
      }

      // Sweeping glossy glass side highlights over orange smoothie
      for (let y = 26; y <= 50; y++) {
        const hw = glassHW(y);
        const hx = Math.round(cx - hw * 0.62);
        if (y % 7 !== 0) {
          px(hx, y, W);
          px(hx + 1, y, y < 38 ? GLASS[2] : GLASS[1]);
        }
        const rx = Math.round(cx + hw * 0.72);
        if (y >= 28 && y <= 47 && (y % 3 !== 0)) px(rx, y, GLASS[2]);
      }

      // Front glass rim lip arc
      for (let x = Math.round(cx - 17.2); x <= Math.round(cx + 17.2); x++) {
        const u = (x - cx) / 17.2;
        const rimY = Math.round(20 + Math.sqrt(Math.max(0, 1 - u * u)) * 3.8);
        px(x, rimY, GLASS[3]);
        if (Math.abs(u) < 0.8) px(x, rimY + 1, GLASS[2]);
      }
    }, K);

    // Crisp 4-petal persimmon calyx leaf garnish resting & bobbing smoothly on top!
    const bobY = Math.round(jiggle * 0.8);
    const tilt = wobble * 0.08;
    part(() => {
      const angles = [-2.52, -0.62, 0.56, 2.58];
      for (let i = 0; i < angles.length; i++) {
        const a = angles[i] + tilt;
        const len = i < 2 ? 10.5 : 11.2;
        for (let t = 0; t <= len; t += 0.5) {
          const w = Math.sin((t / len) * Math.PI) * 3.0 * (1 - t / (len * 1.9));
          const lx = cx + Math.cos(a) * t;
          const ly = 19.5 + bobY + Math.sin(a) * t * 0.56 - Math.sin((t / len) * Math.PI) * 1.7;
          ell(lx, ly, Math.max(0.7, w), Math.max(0.7, w * 0.75), LEAF);
          if (t > 2 && t < len - 2) {
            px(lx, ly - 1, LEAF[4]);
          }
        }
      }
      // Small woody central stem stub rising up from the calyx
      px(cx - 1, 16 + bobY, STEM[2]);
      px(cx, 16 + bobY, STEM[1]);
      px(cx + 1, 16 + bobY, STEM[0]);
      px(cx, 14 + bobY, STEM[2]);
      px(cx, 15 + bobY, STEM[1]);
      px(cx + 1, 14 + bobY, STEM[0]);
      px(cx + 1, 13 + bobY, STEM[2]);
      px(cx + 2, 13 + bobY, STEM[1]);
    }, col("#14331a"));

    // Sparkly glossy highlights twinkling on smoothie & glass
    const t1 = f % 24;
    if (t1 < 8) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][t1];
      fx.push([25, 36, W]);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? SPARK : W;
        fx.push([25 - k, 36, c], [25 + k, 36, c], [25, 36 - k, c], [25, 36 + k, c]);
      }
    }
    const t2 = (f + 12) % 24;
    if (t2 < 6) {
      const r = [0, 1, 2, 1, 0, 0][t2];
      fx.push([41, 26 + bobY, W]);
      for (let k = 1; k <= r; k++) {
        fx.push([41 - k, 26 + bobY, SPARK], [41 + k, 26 + bobY, SPARK], [41, 26 + bobY - k, SPARK], [41, 26 + bobY + k, SPARK]);
      }
    }
  }

  function flush() {
    screen.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) screen[i] = K;
      }
    }
    for (const q of fx) {
      if (q[0] > 1 && q[1] > 1 && q[0] < S - 2 && q[1] < S - 2) screen[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    fx.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return persimmon_smoothie_cup_16bit;
},
function(){
const alpine_cowbell_pasture_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);
  const cache = {};

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  const K = col("#251728");
  const FRAME_HI = col("#82664a");
  const FRAME_MID = col("#5e432c");
  const SKY = ["#4394d6", "#64b2eb", "#91d1f7", "#bfe8fc", "#e0f6ff"].map(col);
  const CLOUD_W = col("#ffffff");
  const CLOUD_S = col("#c4dcf2");
  const MTN_LIT = ["#9eb4c9", "#c7d6e6", "#e6eef5", "#ffffff"].map(col);
  const MTN_SH = ["#475e7d", "#5e7a9e", "#7a97b8"].map(col);
  const PINE = ["#1f4f32", "#2d6b41", "#3e8750"].map(col);
  const HILL = ["#2c7031", "#41943a", "#67bf49", "#94e060", "#bff280"].map(col);
  const HILL_SHADOW = ["#205428", "#317030", "#4b913b", "#6cb34b"].map(col);
  const WOOD_HI = col("#ba7a43");
  const WOOD_MD = col("#8a5128");
  const WOOD_DK = col("#573018");
  const BELL = col("#f5c84c");
  const BELL_HI = col("#fff2a6");
  const BELL_DK = col("#a37014");
  const FLOWER_W = col("#fffef5");
  const FLOWER_Y = col("#ffe25c");

  // Clean rounded diorama vignette frame (54x48 inside transparent padding on all 4 sides!)
  const X0 = 7, X1 = 60, Y0 = 10, Y1 = 57, R = 9;
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      let dx = 0, dy = 0;
      if (x < X0 + R) dx = X0 + R - x;
      else if (x > X1 - R) dx = x - (X1 - R);
      if (y < Y0 + R) dy = Y0 + R - y;
      else if (y > Y1 - R) dy = y - (Y1 - R);
      if (dx * dx + dy * dy <= R * R) {
        mask[y * S + x] = 1;
      }
    }
  }

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= X0 && iy >= Y0 && ix <= X1 && iy <= Y1 && mask[iy * S + ix]) {
      base[iy * S + ix] = c;
    }
  }

  function drawCloud(cx, cy, w, h) {
    const bumps = [
      [cx - w * 0.3, cy + 1, w * 0.28, h * 0.65],
      [cx, cy - 1, w * 0.35, h * 0.85],
      [cx + w * 0.32, cy + 1, w * 0.26, h * 0.62]
    ];
    for (const [bx, by, rx, ry] of bumps) {
      for (let y = Math.floor(by - ry); y <= Math.ceil(by + ry); y++) {
        for (let x = Math.floor(bx - rx); x <= Math.ceil(bx + rx); x++) {
          const u = (x - bx) / rx, v = (y - by) / ry;
          if (u * u + v * v <= 1.0 && y <= cy + 2.2) {
            px(x, y, y >= cy + 1 ? CLOUD_S : CLOUD_W);
          }
        }
      }
    }
  }

  function drawPeak(peakX, peakY, baseL, baseR, baseY, snowRatio) {
    for (let y = peakY; y <= baseY; y++) {
      const t = (y - peakY) / (baseY - peakY || 1);
      const lx = peakX - (peakX - baseL) * t;
      const rx = peakX + (baseR - peakX) * t;
      // jagged ridge dividing sunlit left & shaded right facets
      const ridgeX = peakX + Math.sin(t * 7.5 + peakX * 0.2) * 1.4;
      const isSnowLine = t < snowRatio + Math.sin((peakX + y) * 0.9) * 0.05;
      for (let x = Math.floor(lx); x <= Math.ceil(rx); x++) {
        if (x < ridgeX) {
          if (isSnowLine) {
            px(x, y, (x - lx) < 2.2 ? MTN_LIT[3] : MTN_LIT[2]);
          } else {
            px(x, y, (x - lx) < 2.5 ? MTN_LIT[1] : MTN_LIT[0]);
          }
        } else {
          if (isSnowLine) {
            px(x, y, (x - ridgeX) < 2.2 ? MTN_LIT[1] : MTN_SH[2]);
          } else {
            px(x, y, (x - ridgeX) < 3.0 ? MTN_SH[1] : MTN_SH[0]);
          }
        }
      }
    }
  }

  function drawScene(f) {
    const tLoop = f / 48;

    // 1. Crisp alpine sky gradient
    for (let y = Y0; y <= 38; y++) {
      const ci = Math.min(SKY.length - 1, Math.floor((y - Y0) / (38 - Y0) * SKY.length));
      for (let x = X0; x <= X1; x++) px(x, y, SKY[ci]);
    }

    // 2. Drifting white alpine clouds (looping smoothly!)
    const c1x = ((tLoop * 72 + 12) % 72) - 4;
    const c2x = ((tLoop * 72 + 48) % 72) - 4;
    drawCloud(c1x, 18, 15, 5);
    drawCloud(c2x, 15, 11, 4);

    // 3. Sharp snow-capped silver-white alpine peaks!
    drawPeak(16, 20, 2, 30, 40, 0.56);
    drawPeak(46, 21, 30, 62, 41, 0.52);
    drawPeak(32, 16, 15, 49, 41, 0.60);

    // 4. Distant pine tree grove along foothill ridge
    for (let x = X0; x <= X1; x += 4) {
      const py = 36 + Math.round(Math.sin(x * 0.16) * 2.2);
      const h = 4 + ((x * 7) % 3);
      for (let j = 0; j < h; j++) {
        const hw = Math.floor(j * 0.55);
        for (let dx = -hw; dx <= hw; dx++) {
          px(x + dx, py - h + j, dx < 0 ? PINE[2] : (dx === 0 ? PINE[1] : PINE[0]));
        }
      }
    }

    // 5. Rolling midground hill (back meadow)
    for (let x = X0; x <= X1; x++) {
      const hTop = Math.round(39 + Math.sin(x * 0.12 - 0.5) * 2.5);
      for (let y = hTop; y <= Y1; y++) {
        const v = (y - hTop) / 14;
        const ci = v < 0.25 ? 2 : (v < 0.6 ? 1 : 0);
        px(x, y, HILL[ci]);
      }
    }

    // 6. Bright green foreground pasture hill with slow drifting cloud shadow!
    const shCenter1 = ((tLoop * 76 + 10) % 76) - 8;
    const shCenter2 = ((tLoop * 76 + 48) % 76) - 8;
    for (let x = X0; x <= X1; x++) {
      const hTop = Math.round(43 + Math.sin(x * 0.10 + 1.8) * 3.8 + (x - 34) * 0.06);
      for (let y = hTop; y <= Y1; y++) {
        const depth = (y - hTop) / (Y1 - hTop + 1);
        const lit = 1.0 - depth * 0.72 - (x - X0) / 120;
        // Soft curved cloud shadow patch gliding steadily across the meadow
        const d1 = Math.abs(x - shCenter1 - (y - 46) * 0.35);
        const d2 = Math.abs(x - shCenter2 - (y - 46) * 0.35);
        const inShadow = (d1 < 10.5 && y > hTop - 1) || (d2 < 7.0 && y > hTop + 2);
        if (inShadow) {
          const ci = Math.max(0, Math.min(HILL_SHADOW.length - 1, Math.floor(lit * HILL_SHADOW.length)));
          px(x, y, HILL_SHADOW[ci]);
        } else {
          const ci = Math.max(0, Math.min(HILL.length - 1, Math.floor(lit * HILL.length)));
          px(x, y, HILL[ci]);
        }
      }
    }

    // 7. Gentle swaying alpine grass tufts & tiny white/yellow wildflowers
    const sway = Math.round(Math.sin(tLoop * Math.PI * 4));
    const flowers = [[15, 51, 0], [22, 54, 1], [31, 52, 0], [42, 53, 1], [50, 50, 0], [54, 54, 1]];
    for (const [fx, fy, kind] of flowers) {
      const d1 = Math.abs(fx - shCenter1 - (fy - 46) * 0.35);
      const grassC = d1 < 10 ? HILL_SHADOW[2] : HILL[3];
      px(fx, fy + 1, HILL[0]);
      px(fx + (sway > 0 ? 1 : 0), fy, grassC);
      px(fx + (sway > 0 ? 1 : 0), fy - 1, kind === 0 ? FLOWER_W : FLOWER_Y);
    }
    // Crisp moving wind shimmer blade dots
    for (let i = 0; i < 6; i++) {
      const gx = 12 + i * 8 + (sway > 0 ? 1 : 0);
      const gy = 48 + (i % 3) * 2;
      px(gx, gy, HILL[4]);
    }

    // 8. Charming small wooden pasture fence curving across the foreground hill
    const posts = [[14, 48], [24, 46], [34, 45], [44, 46], [53, 48]];
    // Horizontal rails
    for (let i = 0; i < posts.length - 1; i++) {
      const [x0, y0] = posts[i], [x1, y1] = posts[i + 1];
      for (let x = x0; x <= x1; x++) {
        const t = (x - x0) / (x1 - x0);
        const y = Math.round(y0 + (y1 - y0) * t);
        px(x, y - 5, WOOD_HI);
        px(x, y - 4, WOOD_DK);
        px(x, y - 2, WOOD_MD);
        px(x, y - 1, WOOD_DK);
      }
    }
    // Fence posts
    for (const [px0, py0] of posts) {
      for (let j = -7; j <= 1; j++) {
        px(px0 - 1, py0 + j, WOOD_HI);
        px(px0, py0 + j, WOOD_MD);
        px(px0 + 1, py0 + j, WOOD_DK);
      }
      px(px0 - 1, py0 - 7, WOOD_HI);
      px(px0, py0 - 7, WOOD_HI);
    }

    // 9. Cute tiny golden Swiss cowbell hanging & swaying gently from middle post!
    const bellSway = Math.round(Math.sin(tLoop * Math.PI * 4));
    const bx = 34 + bellSway;
    const by = 41;
    px(34, 40, WOOD_DK);
    px(bx - 1, by, BELL_HI);
    px(bx, by, BELL);
    px(bx + 1, by, BELL_DK);
    px(bx - 1, by + 1, BELL);
    px(bx, by + 1, BELL);
    px(bx + 1, by + 1, BELL_DK);
    px(bx, by + 2, K);

    // 10. Clean wooden diorama rim border framing the rounded vignette island!
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const i = y * S + x;
        if (!mask[i]) continue;
        const onEdge = !mask[i - 1] || !mask[i + 1] || !mask[i - S] || !mask[i + S];
        const onInner = !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * S] || !mask[i + 2 * S];
        if (onEdge) {
          base[i] = K;
        } else if (onInner) {
          base[i] = (x + y < 65) ? FRAME_HI : FRAME_MID;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    drawScene(f);
    screen.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return alpine_cowbell_pasture_16bit;
},
function(){
const tin_shadow_candle_cone_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const fx = [];
  const cache = {};
  let g = base;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  const K = col("#191424");
  const NAVY = ["#10162e", "#1b264d", "#29396e", "#3f5699", "#6982c7"].map(col);
  const BRASS = ["#6b4714", "#9e6d20", "#d4a035", "#f5ce62", "#fff0a3"].map(col);
  const GLOW = ["#bf5c0d", "#ed9418", "#ffcb3d", "#ffeb82", "#fffde0"].map(col);
  const RIM_SHADOW = col("#14192e");
  const W = col("#fffde8");

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) g[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof ramp === "number") { px(x, y, ramp); continue; }
        const l = -0.45 * u - 0.55 * v + 0.65 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.4) / 1.4 * ramp.length)))]);
      }
    }
  }
  function part(fn, line) {
    tmp.fill(0);
    const prev = g;
    g = tmp;
    fn();
    g = prev;
    if (line) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }

  // Hand-arranged star & pinhole pattern on the conical tin shade
  const holes = [
    [34, 24, 1.3, 0],
    [29, 31, 1.1, 1], [38, 30, 1.2, 2],
    [34, 37, 2.0, 3], // hero star punchout!
    [24, 41, 1.2, 4], [43, 40, 1.2, 5],
    [29, 46, 1.3, 6], [39, 46, 1.3, 7],
    [19, 49, 1.0, 8], [48, 49, 1.0, 9],
    [34, 50, 1.1, 10]
  ];

  function drawScene(f) {
    const cx = 34;
    const flickMain = Math.sin(f * Math.PI / 6) * 0.5 + Math.sin(f * Math.PI / 3.5 + 1.1) * 0.5;

    // Warm golden ambient ground glow under candle cone base
    ell(cx, 57, 24, 3.2, col("#382b24"));
    ell(cx, 56, 17, 2.0, flickMain > 0 ? col("#6e4c21") : col("#593c1b"));

    // Bottom dark/brass saucer tray beneath cone
    part(() => {
      ell(cx, 55, 22, 4.2, BRASS);
      ell(cx, 54, 20.5, 3.3, flickMain > 0.1 ? GLOW[2] : GLOW[1]);
      ell(cx, 54, 18.0, 2.6, GLOW[0]);
    }, K);

    // Top cute brass ring finial loop (candle cover carrying handle)
    part(() => {
      for (let a = 0; a < Math.PI * 2; a += 0.15) {
        const rx = cx + Math.cos(a) * 3.8;
        const ry = 10.5 + Math.sin(a) * 3.2;
        px(rx, ry, Math.sin(a) < 0 ? BRASS[3] : BRASS[1]);
        px(rx + (Math.cos(a) < 0 ? -0.7 : 0.7), ry, BRASS[2]);
      }
      // small brass neck collar
      ell(cx, 15, 3.8, 1.6, BRASS);
    }, K);

    // Deep navy conical stamped-tin candle shade!
    part(() => {
      for (let y = 15; y <= 53; y++) {
        const t = (y - 15) / 38;
        const hw = 2.6 + t * 19.6;
        // curved elliptical bottom skirt rim
        const maxCurve = Math.round(t * 2.5);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / (hw || 1);
          const rimDip = Math.sqrt(Math.max(0, 1 - u * u)) * 2.8;
          if (y > 51 + rimDip && t > 0.9) continue;
          // Cylindrical metallic cone shading lit from upper-left
          const l = Math.cos((u + 0.38) * 1.32);
          let ci = Math.floor(Math.max(0, l) * NAVY.length);
          // subtle crisp vertical tin reflection glint
          if (u > -0.52 && u < -0.34 && y % 2 === 0) ci = Math.min(NAVY.length - 1, ci + 1);
          // scalloped bottom warm candle glow vents!
          if (y >= 51 + Math.round(rimDip) - 1 && (Math.abs(x - cx) % 7 < 3)) {
            px(x, y, flickMain > 0 ? GLOW[3] : GLOW[2]);
            continue;
          }
          px(x, y, NAVY[Math.max(0, Math.min(NAVY.length - 1, ci))]);
        }
        // Subtle brass embossed bottom trim edge band
        if (y === 50) {
          for (let x = Math.round(cx - hw + 1); x <= Math.round(cx + hw - 1); x++) {
            const u = (x - cx) / (hw || 1);
            px(x, y + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 1.5), u < 0 ? BRASS[3] : BRASS[1]);
          }
        }
      }
      // Subtle top tin cap rim highlight
      for (let x = cx - 4; x <= cx + 4; x++) px(x, 16, NAVY[4]);
      // Subtle warm reflected brass tint on inner cone rim edge
      for (let x = cx - 18; x <= cx + 18; x++) {
        const u = (x - cx) / 18;
        if (Math.abs(u) < 0.95) px(x, 53 + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 1.2), RIM_SHADOW);
      }
    }, K);

    // Pinhole & starlight punchouts crackling warmly from candlelight inside!
    for (const [hx, hy, rad, seed] of holes) {
      const tw = Math.sin(f * Math.PI / 5 + seed * 1.7) * 0.55 + Math.cos(f * Math.PI / 3 + seed * 2.9) * 0.45;
      const lvl = tw > 0.35 ? 4 : (tw > 0.0 ? 3 : (tw > -0.35 ? 2 : 1));
      const cCore = GLOW[lvl];
      const cRim = GLOW[Math.max(0, lvl - 2)];

      // Recessed dark stamped tin halo right around hole
      if (rad >= 1.5) {
        // Larger star-shaped punchout hole (hero center star!)
        for (const [dx, dy] of [[0, -2], [0, 2], [-2, 0], [2, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          px(hx + dx, hy + dy, Math.abs(dx) + Math.abs(dy) <= 2 ? cRim : NAVY[0]);
        }
        px(hx, hy, cCore);
        px(hx - 1, hy, cCore); px(hx + 1, hy, cCore);
        px(hx, hy - 1, cCore); px(hx, hy + 1, cCore);
        if (lvl === 4) {
          fx.push([hx, hy, W]);
          fx.push([hx - 3, hy, GLOW[2]], [hx + 3, hy, GLOW[2]], [hx, hy - 3, GLOW[2]], [hx, hy + 3, GLOW[2]]);
        }
      } else {
        // Small circular stamped star pinhole
        px(hx - 1, hy, cRim);
        px(hx + 1, hy, cRim);
        px(hx, hy - 1, cRim);
        px(hx, hy + 1, cRim);
        px(hx, hy, cCore);
        // Tiny warm rays twinkling out of bright holes
        if (lvl === 4 && ((f + seed * 5) % 12 < 6)) {
          fx.push([hx, hy, W]);
          fx.push([hx - 1, hy, GLOW[3]], [hx + 1, hy, GLOW[3]], [hx, hy - 1, GLOW[3]], [hx, hy + 1, GLOW[3]]);
          if (seed % 2 === 0) {
            fx.push([hx - 2, hy, GLOW[1]], [hx + 2, hy, GLOW[1]], [hx, hy - 2, GLOW[1]], [hx, hy + 2, GLOW[1]]);
          }
        }
      }
    }

    // Playful tiny floating golden light spark outside shade when flame flickers bright
    if (flickMain > 0.25) {
      fx.push([14, 34 - Math.floor(f % 6), GLOW[3]]);
    }
    if (Math.sin(f * Math.PI / 8 + 2) > 0.45) {
      fx.push([53, 38 - Math.floor((f + 3) % 6), GLOW[3]]);
    }
  }

  function flush() {
    screen.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) screen[i] = K;
      }
    }
    for (const q of fx) {
      if (q[0] > 1 && q[1] > 1 && q[0] < S - 2 && q[1] < S - 2) screen[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    fx.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return tin_shadow_candle_cone_16bit;
},
function(){
const wooden_shoe_carousel_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};
  let g = base;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  const K = col("#251728");
  const WOOD_DK = col("#4f2c16");
  const WOOD_MD = col("#7d4925");
  const WOOD_NM = col("#ab6d3d");
  const WOOD_HI = col("#d4975c");
  const WOOD_LT = col("#edbe85");
  const WOOD_RAMP = [WOOD_DK, WOOD_MD, WOOD_NM, WOOD_HI, WOOD_LT];
  const SHOES_TOP = [
    [col("#8c1e2e"), col("#cf3848"), col("#f7727c")], // red sneaker
    [col("#1e447d"), col("#316fc2"), col("#6cb0f5")], // blue shoe
    [col("#8c6514"), col("#d49e26"), col("#f7d565")], // mustard flat
    [col("#23593a"), col("#3b8c58"), col("#73c785")]  // green slip-on
  ];
  const SHOES_BOT = [
    [col("#6e3e1e"), col("#a86435"), col("#d99962")], // tan loafer
    [col("#4b2c6b"), col("#7c4eb0"), col("#b487e3")], // plum bootie
    [col("#1c5e66"), col("#32939c"), col("#6bd0d6")], // teal sneaker
    [col("#9e8c78"), col("#d4c5b2"), col("#f5ede1")]  // cream pump
  ];
  const SOLE = col("#ede6d8");
  const W = col("#ffffff");

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) g[iy * S + ix] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        if (typeof ramp === "number") { px(x, y, ramp); continue; }
        const l = -0.35 * u - 0.5 * v + 0.65;
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))]);
      }
    }
  }
  function part(fn, line) {
    tmp.fill(0);
    const prev = g;
    g = tmp;
    fn();
    g = prev;
    if (line) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }

  function drawDisc(cy, rx, ry, thick, angle) {
    part(() => {
      // Disc vertical side rim
      for (let j = thick; j >= 0; j--) {
        for (let x = Math.round(34 - rx); x <= Math.round(34 + rx); x++) {
          const u = (x - 34) / rx;
          if (Math.abs(u) > 1) continue;
          const yy = Math.round(cy + j + Math.sqrt(1 - u * u) * ry);
          const ci = u < -0.35 ? 2 : (u < 0.25 ? 1 : 0);
          px(x, yy, WOOD_RAMP[ci]);
        }
      }
      // Disc top warm wooden face
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const u = dx / rx, v = dy / ry;
          if (u * u + v * v > 1) continue;
          const l = -0.32 * u - 0.35 * v + 0.62;
          // Subtle rotating radial plank grain lines
          const ang = Math.atan2(v, u) - angle;
          const grain = Math.sin(ang * 4) * 0.08 + Math.sin(Math.sqrt(u * u + v * v) * 14) * 0.06;
          const ci = Math.max(1, Math.min(WOOD_RAMP.length - 1, Math.floor((l + grain) * WOOD_RAMP.length)));
          px(34 + dx, cy + dy, WOOD_RAMP[ci]);
        }
      }
      // Crisp bright bevel edge highlight on front rim
      for (let x = Math.round(34 - rx + 1); x <= Math.round(34 + rx - 1); x++) {
        const u = (x - 34) / rx;
        if (Math.abs(u) < 0.92 && u < 0.55) {
          px(x, Math.round(cy + Math.sqrt(1 - u * u) * ry), WOOD_LT);
        }
      }
    }, K);
  }

  function drawDivider(cy, rx, ry, h, a) {
    const x0 = 34 + Math.cos(a) * 3.2;
    const y0 = cy + Math.sin(a) * 1.4;
    const x1 = 34 + Math.cos(a) * (rx - 1.5);
    const y1 = cy + Math.sin(a) * (ry - 0.8);
    const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
    part(() => {
      for (let i = 0; i <= steps; i++) {
        const t = i / (steps || 1);
        const x = x0 + (x1 - x0) * t;
        const y = y0 + (y1 - y0) * t;
        const cSide = Math.sin(a) >= 0 ? (t < 0.6 ? WOOD_NM : WOOD_MD) : WOOD_MD;
        for (let j = 0; j < h; j++) px(x, y - j, j === h - 1 ? WOOD_LT : cSide);
      }
    }, WOOD_DK);
  }

  function drawShoe(cx, cy, dir, pal) {
    // Charming miniature pixel shoe resting on shelf facing tangentially
    const x = Math.round(cx), y = Math.round(cy);
    part(() => {
      // white sole
      rect(x - 4, y - 1, 9, 2, SOLE);
      // shoe upper body
      rect(x - 3, y - 4, 7, 3, pal[1]);
      if (dir >= 0) {
        rect(x - 3, y - 6, 4, 2, pal[1]); // heel collar
        rect(x + 2, y - 3, 3, 2, pal[2]); // toe box
        px(x - 2, y - 6, pal[2]);
        px(x + 1, y - 4, W); // lace highlight
      } else {
        rect(x, y - 6, 4, 2, pal[1]);
        rect(x - 4, y - 3, 3, 2, pal[2]);
        px(x + 1, y - 6, pal[2]);
        px(x - 1, y - 4, W);
      }
      px(x + (dir >= 0 ? -2 : 2), y - 2, pal[0]);
    }, K);
  }

  function drawTierItems(cy, rx, ry, divH, angle, shoes, isFront) {
    const items = [];
    for (let i = 0; i < 4; i++) {
      const aDiv = angle + i * (Math.PI / 2);
      items.push({ kind: 0, z: Math.sin(aDiv) - 0.05, a: aDiv });
      const aShoe = aDiv + Math.PI / 4;
      items.push({ kind: 1, z: Math.sin(aShoe), a: aShoe, idx: i });
    }
    items.sort((p, q) => p.z - q.z);
    for (const it of items) {
      if (isFront ? it.z < 0 : it.z >= 0) continue;
      if (it.kind === 0) {
        drawDivider(cy, rx, ry, divH, it.a);
      } else {
        const sx = 34 + Math.cos(it.a) * (rx * 0.62);
        const sy = cy + Math.sin(it.a) * (ry * 0.62);
        const dir = -Math.sin(it.a);
        drawShoe(sx, sy, dir, shoes[it.idx]);
      }
    }
  }

  function drawPole(y0, y1) {
    part(() => {
      for (let y = y0; y <= y1; y++) {
        px(31, y, WOOD_HI);
        px(32, y, WOOD_LT);
        px(33, y, WOOD_NM);
        px(34, y, WOOD_NM);
        px(35, y, WOOD_MD);
        px(36, y, WOOD_DK);
      }
    }, K);
  }

  function drawScene(f) {
    // Upper tier rotates clockwise (+), lower tier rotates counter-clockwise (-)
    const angTop = (f / 48) * Math.PI * 2;
    const angBot = -(f / 48) * Math.PI * 2 + 0.4;

    // Ground soft oval contact shadow
    ell(34, 59, 19, 2.5, col("#30253a"));

    // Sturdy circular wooden pedestal base
    part(() => {
      for (let j = 3; j >= 0; j--) ell(34, 54 + j, 13.5, 4.4, j === 0 ? WOOD_RAMP : WOOD_MD);
      ell(34, 54, 13.5, 4.4, WOOD_RAMP);
    }, K);
    drawPole(46, 55);

    // Lower tier disc (wide!) + back items -> central pole -> front items
    drawDisc(46, 22.5, 8.2, 3, angBot);
    drawTierItems(45, 22.5, 8.2, 8, angBot, SHOES_BOT, false);
    drawPole(29, 46);
    drawTierItems(45, 22.5, 8.2, 8, angBot, SHOES_BOT, true);

    // Upper tier disc (slightly smaller) + back items -> central finial pole -> front items
    drawDisc(28, 19.5, 7.2, 3, angTop);
    drawTierItems(27, 19.5, 7.2, 7, angTop, SHOES_TOP, false);
    drawPole(13, 28);
    drawTierItems(27, 19.5, 7.2, 7, angTop, SHOES_TOP, true);

    // Top turned wooden finial knob
    part(() => {
      ell(34, 12, 3.8, 3.2, WOOD_RAMP);
      px(33, 10, WOOD_LT);
    }, K);
  }

  function flush() {
    screen.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) screen[i] = K;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return wooden_shoe_carousel_16bit;
},
function(){
const sun_brim_gardening_hat_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const fx = [];
  const cache = {};
  let g = base;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  const K = col("#251728");
  const BEIGE = ["#7d6143", "#a88760", "#cca97e", "#ebcfa2", "#faf0d2"].map(col);
  const UNDER = ["#5e4630", "#7d5e41", "#997654"].map(col);
  const FLAP = ["#316b8f", "#4a92b8", "#74bddb", "#a6def2", "#d6f5ff"].map(col);
  const RIBBON = ["#2d5e42", "#44875d", "#6eb582", "#a2deb0"].map(col);
  const STITCH = col("#8f6f4d");
  const BREEZE = col("#e8f8ff");
  const BREEZE_B = col("#8ecde8");

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) g[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, ramp, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx;
        const v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof ramp === "number") { px(x, y, ramp); continue; }
        const l = -0.42 * u - 0.52 * v + 0.65 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.35) / 1.35 * ramp.length)))]);
      }
    }
  }
  function part(fn, line) {
    tmp.fill(0);
    const prev = g;
    g = tmp;
    fn();
    g = prev;
    if (line) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }

  function drawScene(f) {
    const ph = (f / 48) * Math.PI * 4;
    const hatBob = Math.sin(ph * 0.5) * 0.9;

    // 1. Light-blue neck sun-shade cloth flap billowing in the breeze behind the hat!
    part(() => {
      for (let y = 28; y <= 51; y++) {
        const t = (y - 28) / 23;
        const wave = Math.sin(ph - t * 3.6) * (1.0 + t * 4.2) + t * 2.8;
        const leftEdge = 15 + t * 0.5 - wave * 0.55;
        const rightEdge = 36 - t * 4.0 - wave * 0.42;
        const swayY = Math.round(y + hatBob + Math.sin(ph - t * 3.0) * t * 0.9);
        for (let x = Math.round(leftEdge); x <= Math.round(rightEdge); x++) {
          const u = (x - leftEdge) / (rightEdge - leftEdge || 1);
          const pleat = Math.sin(u * Math.PI * 3.0 + Math.sin(ph - t * 2.5) * 0.8);
          const l = 0.44 - t * 0.22 + pleat * 0.28 + (u > 0.72 ? -0.25 : 0);
          let ci = Math.max(0, Math.min(FLAP.length - 1, Math.floor(l * FLAP.length)));
          if (y >= 49) ci = Math.max(1, ci - 1);
          if (y === 48 && (x % 3 !== 0)) {
            px(x, swayY, FLAP[4]);
            continue;
          }
          px(x, swayY, FLAP[ci]);
        }
      }
      for (let x = 16; x <= 33; x += 4) {
        px(x, Math.round(31 + hatBob), FLAP[0]);
        px(x, Math.round(32 + hatBob), FLAP[0]);
      }
    }, col("#224963"));

    // 2. Underside shadow curve of wide beige sun brim
    part(() => {
      ell(38, 30 + hatBob, 21.0, 8.2, UNDER, 0.14);
    }, K);

    // 3. Soft wide floppy beige top sun brim!
    part(() => {
      ell(38, 28.5 + hatBob, 21.2, 8.0, BEIGE, 0.14);
      // Concentric woven straw/cotton brim stitching rings
      for (let k = 0; k < 2; k++) {
        const rr = k === 0 ? 0.74 : 0.88;
        for (let a = 0; a < Math.PI * 2; a += 0.18) {
          const sx = 38 + Math.cos(a) * 21.2 * rr * Math.cos(0.14) - Math.sin(a) * 8.0 * rr * Math.sin(0.14);
          const sy = 28.5 + hatBob + Math.cos(a) * 21.2 * rr * Math.sin(0.14) + Math.sin(a) * 8.0 * rr * Math.cos(0.14);
          if (sy > 27 + hatBob) px(sx, sy, STITCH);
        }
      }
      for (let a = 0.25; a < 2.2; a += 0.08) {
        const sx = 38 + Math.cos(a) * 20.5;
        const sy = 28.5 + hatBob + Math.sin(a) * 7.8 + Math.cos(a) * 2.2;
        px(sx, sy, BEIGE[4]);
      }
    }, K);

    // 4. Rounded soft beige hat crown sitting atop the brim
    part(() => {
      for (let y = 13; y <= 27; y++) {
        const t = (y - 13) / 14;
        const hw = Math.sin(Math.pow(t, 0.62) * Math.PI * 0.5) * 14.0;
        const cx = 37 + t * 0.8;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / (hw || 1);
          const l = -0.45 * u - 0.35 * t + 0.78;
          let ci = Math.max(0, Math.min(BEIGE.length - 1, Math.floor(l * BEIGE.length)));
          // Subtle horizontal braided crown texture
          if (y % 3 === 0 && Math.abs(u) < 0.85) ci = Math.max(0, ci - 1);
          px(x, y + hatBob, BEIGE[ci]);
        }
      }
      // Soft crown top sunlight highlight patch
      ell(33, 16 + hatBob, 4.5, 2.0, BEIGE[4]);
    }, K);

    // 5. Sage-green ribbon hatband with a cute side bow!
    part(() => {
      for (let x = 23; x <= 51; x++) {
        const u = (x - 37) / 14.0;
        if (Math.abs(u) > 1.0) continue;
        const by = Math.round(25.2 + hatBob + Math.sqrt(1 - u * u) * 3.0);
        const ci = u < -0.3 ? 3 : (u < 0.25 ? 2 : (u < 0.65 ? 1 : 0));
        px(x, by, RIBBON[ci]);
        px(x, by + 1, RIBBON[Math.max(0, ci - 1)]);
        px(x, by + 2, RIBBON[Math.max(0, ci - 1)]);
      }
      // Cute side bow knot & loops at right-front of ribbon
      ell(47, 26 + hatBob, 2.6, 1.8, RIBBON[2]);
      ell(51, 25.5 + hatBob, 2.8, 1.8, RIBBON[3]);
      ell(49, 26.5 + hatBob, 1.3, 1.5, RIBBON[0]);
      // short cute ribbon tails
      px(48, 28 + hatBob, RIBBON[1]); px(47, 29 + hatBob, RIBBON[1]);
      px(50, 28 + hatBob, RIBBON[2]); px(51, 29 + hatBob, RIBBON[2]);
    }, K);

    // 6. Gentle breeze swirl lines dancing beside the billowing blue neck flap!
    const b1x = ((f * 1.4) % 18) + 6;
    if (b1x >= 7 && b1x <= 18) {
      fx.push([Math.round(b1x), 42, BREEZE], [Math.round(b1x) + 1, 41, BREEZE], [Math.round(b1x) + 2, 41, BREEZE_B]);
    }
    const b2x = (((f + 16) * 1.4) % 18) + 6;
    if (b2x >= 7 && b2x <= 19) {
      fx.push([Math.round(b2x), 51, BREEZE_B], [Math.round(b2x) + 1, 50, BREEZE], [Math.round(b2x) + 2, 50, BREEZE]);
    }
  }

  function flush() {
    screen.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) screen[i] = K;
      }
    }
    for (const q of fx) {
      if (q[0] > 1 && q[1] > 1 && q[0] < S - 2 && q[1] < S - 2) screen[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    fx.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return sun_brim_gardening_hat_16bit;
},
function(){
const coral_seahorse_drake_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const fx = [];
  const cache = {};
  let g = base;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  const K = col("#1c1428");
  const BLUE = ["#123469", "#1d58a3", "#3085d4", "#61b6f0", "#a6e2ff"].map(col);
  const BELLY = ["#8f7e60", "#c7b691", "#f0e3c2", "#fff8e0"].map(col);
  const CORAL = ["#7a1917", "#b82e23", "#eb5538", "#ff8e61", "#ffc79e"].map(col);
  const FIN = ["#247b96", "#42b8d4", "#8ce7f7", "#d9faff"].map(col);
  const BUBBLE = col("#e8faff");
  const BUBBLE_RIM = col("#4da8db");
  const W = col("#ffffff");

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) g[iy * S + ix] = c;
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w) continue;
        if (typeof ramp === "number") { px(x, y, ramp); continue; }
        const nz = Math.sqrt(Math.max(0, 1 - d2 / (w * w + 0.001)));
        const l = (-0.42 * ex - 0.56 * ey) / (w || 1) * 0.65 + nz * 0.58;
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.35) / 1.3 * ramp.length)))]);
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof ramp === "number") { px(x, y, ramp); continue; }
        const l = -0.42 * u - 0.52 * v + 0.68 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.35) / 1.35 * ramp.length)))]);
      }
    }
  }
  function part(fn, line) {
    tmp.fill(0);
    const prev = g;
    g = tmp;
    fn();
    g = prev;
    if (line) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }

  function drawScene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.8;
    const flutter = Math.sin(f * Math.PI / 3); // brisk cute dorsal fin flutter!
    const blink = (f === 40 || f === 41);

    // 1. Fluttering shimmering aqua dorsal fin behind back!
    part(() => {
      for (let j = 0; j < 7; j++) {
        const t = j / 6;
        const bx = 42 + Math.sin(t * 2.2) * 2.5;
        const by = 32 + t * 11 + bob;
        const w = 6.5 + Math.sin(t * Math.PI) * 3.8 + flutter * (j % 2 === 0 ? 1.3 : -0.9);
        for (let dx = 0; dx <= Math.round(w); dx++) {
          const fy = Math.round(by - dx * 0.16 + Math.sin(f * 0.9 + j) * 0.7);
          const ci = dx < 2 ? 0 : (dx < w - 2.2 ? (j % 2 === 0 ? 1 : 2) : 3);
          px(bx + dx, fy, FIN[ci]);
          if (dx > 2) px(bx + dx, fy + 1, FIN[Math.max(0, ci - 1)]);
        }
      }
    }, K);

    // 2. Branching vivid vermilion coral horns (back horn first)
    part(() => {
      cap(39, 18 + bob, 46, 11 + bob, 2.2, 1.3, CORAL);
      cap(42, 14 + bob, 48, 13 + bob, 1.5, 1.0, CORAL);
      px(47, 10 + bob, CORAL[4]);
    }, K);

    // 3. Blue scaled seahorse-drake S-curved body & curled spiral tail!
    part(() => {
      // Curled spiral tail coiling charmingly at bottom
      const tailPts = [];
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        const ang = -0.3 + t * Math.PI * 1.95;
        const rad = 10.6 * (1 - t * 0.56);
        const tx = 36 + Math.cos(ang) * rad * 0.92;
        const ty = 48.5 + Math.sin(ang) * rad * 0.68 + bob * 0.5;
        tailPts.push([tx, ty, 5.0 - t * 3.1]);
      }
      for (let i = 0; i < tailPts.length - 1; i++) {
        cap(tailPts[i][0], tailPts[i][1], tailPts[i + 1][0], tailPts[i + 1][1], tailPts[i][2], tailPts[i + 1][2], BLUE);
      }

      // Rounded dragon neck & plump torso
      cap(35, 22 + bob, 40, 34 + bob, 5.8, 7.6, BLUE);
      ell(38, 36 + bob, 8.6, 9.6, BLUE);

      // Cute crisp diamond blue scale highlights across back & flank
      for (const [sx, sy] of [[40, 30], [43, 33], [39, 36], [43, 38], [41, 42], [44, 46]]) {
        px(sx, sy + bob, BLUE[4]);
        px(sx + 1, sy + 1 + bob, BLUE[0]);
      }
    }, K);

    // 4. Warm cream segmented belly plates (seahorse hatchling charm!)
    part(() => {
      for (let i = 0; i < 6; i++) {
        const by = 29 + i * 3.4 + bob * 0.85;
        const bx = 32.5 - Math.sin(i * 0.55) * 1.6;
        const bw = 4.2 - Math.abs(i - 2.2) * 0.65;
        ell(bx, by, bw, 2.0, BELLY);
        px(bx - 1, by + 1, BELLY[0]);
      }
    }, col("#5c4a34"));

    // 5. Adorable small side flipper-wing fluttering gently
    part(() => {
      const fUp = Math.round(flutter * 1.2);
      cap(41, 31 + bob, 48, 28 + bob + fUp, 2.8, 1.5, CORAL);
      cap(42, 33 + bob, 47, 32 + bob + fUp, 2.2, 1.2, FIN);
    }, K);

    // 6. Cute rounded blue sea-dragon head & snout facing left!
    part(() => {
      ell(34, 21 + bob, 8.2, 6.8, BLUE);
      // Tapered cute seahorse snout pointing left
      cap(28, 22 + bob, 19.5, 22.8 + bob, 3.8, 2.2, BLUE);
      // Slight cute flared snout tip rim
      ell(19.5, 22.8 + bob, 1.9, 2.6, BLUE);
      px(18.5, 22.5 + bob, K); // tiny mouth opening puff!
      // Soft cheek blush pixel
      px(29, 24 + bob, CORAL[3]);
      px(30, 24 + bob, CORAL[3]);
    }, K);

    // 7. Big glossy cute dragon eye!
    if (blink) {
      px(30, 20 + bob, K); px(31, 20 + bob, K); px(32, 20 + bob, K);
    } else {
      ell(31, 20 + bob, 2.4, 2.6, W);
      ell(30.5, 20 + bob, 1.5, 1.9, col("#1b2142"));
      px(30, 19 + bob, W);
      px(31, 21 + bob, BLUE[4]);
    }

    // 8. Front heroic branching vivid coral antler-horn!
    part(() => {
      cap(33, 16 + bob, 28, 10 + bob, 2.3, 1.4, CORAL);
      cap(31, 13 + bob, 34, 9 + bob, 1.6, 1.1, CORAL);
      cap(29, 12 + bob, 24, 13 + bob, 1.4, 1.0, CORAL);
      px(28, 9 + bob, CORAL[4]);
      px(34, 8 + bob, CORAL[4]);
    }, K);

    // 9. Cute coral cheek-frill crest spine
    px(41, 21 + bob, CORAL[2]); px(42, 20 + bob, CORAL[3]);
    px(42, 23 + bob, CORAL[2]); px(43, 23 + bob, CORAL[3]);

    // 10. Floating pale-blue bubbles blown continuously from its snout!
    for (let i = 0; i < 4; i++) {
      const life = ((f * 1.5 + i * 12) % 48) / 48;
      const bx = Math.round(17.5 - life * 8.0 + Math.sin(life * 8 + i) * 1.4);
      const by = Math.round(21.5 + bob - life * 9.0);
      const r = life < 0.25 ? 1.4 : (life < 0.65 ? 2.2 : 2.6);
      if (bx < 7 || by < 8) continue;
      // Draw crisp hollow-feeling bubble with dark-blue rim, pale cyan body, bright white dot
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d <= r + 0.25) {
            if (d > r - 0.85) fx.push([bx + dx, by + dy, BUBBLE_RIM]);
            else fx.push([bx + dx, by + dy, BUBBLE]);
          }
        }
      }
      fx.push([bx - Math.round(r * 0.35), by - Math.round(r * 0.35), W]);
    }
  }

  function flush() {
    screen.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) screen[i] = K;
      }
    }
    for (const q of fx) {
      if (q[0] > 1 && q[1] > 1 && q[0] < S - 2 && q[1] < S - 2) screen[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    fx.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return coral_seahorse_drake_16bit;
},
function(){
const double_reed_oboe_case_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const fx = [];
  const cache = {};

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  const K = col("#251728");
  const CORK = ["#6b401e", "#9c6734", "#c98f51", "#e3b67a", "#f5d49f"].map(col);
  const THREAD = ["#5e0d20", "#961830", "#cc2d47", "#f25a6c", "#ff9ea8"].map(col);
  const CANE = ["#876734", "#b5904f", "#dbc07b", "#f5e3b0", "#fff9e0"].map(col);
  const BRASS = ["#594318", "#947129", "#d4ae4f", "#fff0a6"].map(col);
  const BORE = col("#140d14");
  const WAVE = col("#b8f0ff");
  const WAVE_W = col("#f7fdff");
  const GOLD = col("#ffe885");
  const W = col("#ffffff");

  function drawScene(f) {
    // Diagonal oboe double reed oriented from bottom-left (cork base) to upper-right (vibrating cane tip)
    const cx = 34, cy = 34;
    const ang = -0.74; // ~ -42 deg diagonal for luscious ~80% occupancy!
    const ca = Math.cos(-ang), sa = Math.sin(-ang);

    // Rapid delicate tip buzz vibration ("先端の薄い葦が細かくぶるぶる震えて")
    const vib = Math.sin(f * Math.PI * 0.95) * 1.15;

    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const dx = x - cx, dy = y - cy;
        // v along reed axis (-28 bottom cork base to +28 delicate cane tip)
        // u across reed width
        const v = dx * ca - dy * sa;
        const rawU = dx * sa + dy * ca;

        if (v < -28.5 || v > 28.5) continue;

        // Progressive tip buzz flex increasing steeply on the thin cane blades!
        const tipFlex = v > 2 ? Math.pow((v - 2) / 26, 1.8) * vib : 0;
        const u = rawU - tipFlex;

        // 1. Cork staple tube (v from -28 to -7)
        if (v <= -7) {
          const t = (v + 28) / 21;
          const hw = 6.2 - t * 0.5;
          if (Math.abs(u) <= hw) {
            // Visible hollow dark metal opening bore at very bottom end
            if (v < -25.2) {
              const bd = (u / 4.2) * (u / 4.2) + ((v + 26.8) / 2.2) * ((v + 26.8) / 2.2);
              if (bd < 0.72) { base[y * S + x] = BORE; continue; }
              if (bd < 1.05) { base[y * S + x] = BRASS[u < 0 ? 3 : 1]; continue; }
            }
            const nu = u / (hw || 1);
            let ci = Math.floor((-0.55 * nu + 0.58) * CORK.length);
            // Natural porous cork speckle pattern
            const speck = ((x * 13 + y * 7) % 11);
            if (speck === 0) ci -= 1;
            else if (speck === 3) ci += 1;
            base[y * S + x] = CORK[Math.max(0, Math.min(CORK.length - 1, ci))];
          }
          continue;
        }

        // 2. Crimson red silk thread winding (v from -7 to +7.5)
        if (v <= 7.5) {
          const t = (v + 7) / 14.5;
          const hw = 6.1 - t * 1.1;
          if (Math.abs(u) <= hw) {
            const nu = u / (hw || 1);
            let l = -0.58 * nu + 0.56;
            // Crisp parallel wrapped silk thread coils!
            const coil = Math.sin((v + 7) * 3.1);
            l += coil * 0.14;
            if (v > 6.3) l -= 0.12; // dark top whip-knot rim
            const ci = Math.max(0, Math.min(THREAD.length - 1, Math.floor(l * THREAD.length)));
            base[y * S + x] = THREAD[ci];
            // Glossy silk highlight sheen down upper-left ridge
            if (nu > -0.45 && nu < -0.18 && coil > 0.3) base[y * S + x] = THREAD[4];
          }
          continue;
        }

        // 3. Slender twin flat cane blades flaring gently toward the delicate tip (v from +7.5 to +28)
        const t = (v - 7.5) / 20.5;
        const hw = 4.6 + Math.pow(t, 0.72) * 3.4;
        if (Math.abs(u) <= hw) {
          const nu = u / (hw || 1);
          // Thin translucent scraping toward the tip (brighter pale golden cane at tip!)
          let l = -0.48 * nu + 0.45 + t * 0.28;
          // Iconic heart-shape scraped center spine slightly brighter/deeper contrast
          const inScrape = t > 0.28 && Math.abs(nu) < 0.72;
          if (inScrape) l += 0.12;
          // Fine vertical bamboo/cane wood fiber lines
          if (Math.abs(Math.round(u * 2.2) - u * 2.2) < 0.22 && t > 0.15) l -= 0.08;
          // Dark razor-thin slit line between the two flat reed blades on the very edge tip!
          if (t > 0.92 && Math.abs(nu) < 0.85) {
            base[y * S + x] = Math.abs(nu) < 0.25 ? CANE[0] : CANE[4];
            continue;
          }
          const ci = Math.max(0, Math.min(CANE.length - 1, Math.floor(l * CANE.length)));
          base[y * S + x] = CANE[ci];
          // Crisp tiny side edge glimmer separating upper & lower blade
          if (Math.abs(Math.abs(nu) - 0.92) < 0.12 && t > 0.45) {
            base[y * S + x] = CANE[4];
          }
        }
      }
    }

    // Soft crisp shimmering sound vibration rings & clear light around the vibrating tip!
    const tipX = 52, tipY = 16;
    const waveR = (f % 16) * 0.6;
    for (const side of [-1, 1]) {
      const rx = Math.round(tipX + side * (5 + waveR * 0.52) - (side < 0 ? 6 : -1));
      const ry = Math.round(tipY + side * (4 + waveR * 0.44) + (side < 0 ? -1 : 5));
      if (waveR < 8.5) {
        const c = waveR < 4.5 ? WAVE_W : WAVE;
        fx.push([rx, ry, c]);
        fx.push([rx - side, ry + side, WAVE]);
        fx.push([rx + side, ry - side, WAVE]);
        if (waveR < 5.2) fx.push([rx - side * 2, ry + side * 2, GOLD]);
      }
    }

    // Tiny vibration buzz arc marks hugging the reed tip
    if (Math.abs(vib) > 0.6) {
      fx.push([46, 10, WAVE_W], [49, 9, WAVE], [58, 20, WAVE_W], [57, 23, WAVE]);
    }

    // Crisp clear musical glints twinkling around the vibrant reed
    for (const [sx, sy, off, colStar] of [[43, 12, 0, W], [58, 12, 16, GOLD], [26, 28, 30, W]]) {
      const t = (f + off) % 48;
      if (t < 8) {
        const r = [0, 1, 2, 3, 2, 1, 0, 0][t];
        fx.push([sx, sy, W]);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? colStar : WAVE_W;
          fx.push([sx - k, sy, c], [sx + k, sy, c], [sx, sy - k, c], [sx, sy + k, c]);
        }
      }
    }
  }

  function flush() {
    screen.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) screen[i] = K;
      }
    }
    for (const q of fx) {
      if (q[0] > 1 && q[1] > 1 && q[0] < S - 2 && q[1] < S - 2) screen[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    fx.length = 0;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return double_reed_oboe_case_16bit;
},
function(){
const regal_blue_tang_fish_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const fx = [];
  const cache = {};
  let g = base;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  const K = col("#131326");
  const BLUE = ["#0c2366", "#1442ab", "#206ae3", "#4b9bff", "#91ccff"].map(col);
  const MARK = ["#0d0f1c", "#1a1e33", "#2d3452"].map(col);
  const YEL = ["#ad7207", "#de9f0f", "#ffd32b", "#fff06b", "#fffad1"].map(col);
  const BUBBLE = col("#e0f7ff");
  const BUBBLE_RIM = col("#4aa8e0");
  const W = col("#ffffff");

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) g[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof ramp === "number") { px(x, y, ramp); continue; }
        const l = -0.35 * u - 0.55 * v + 0.65 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.35) / 1.35 * ramp.length)))]);
      }
    }
  }
  function part(fn, line) {
    tmp.fill(0);
    const prev = g;
    g = tmp;
    fn();
    g = prev;
    if (line) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }

  function drawScene(f) {
    const ph = (f / 24) * Math.PI * 2;
    const swimY = Math.sin(ph) * 2.1;
    const wag = Math.sin(ph * 2.0); // lively crisp tail flutter!
    const pecWag = Math.cos(ph * 2.0);
    const blink = (f === 36 || f === 37);

    // 1. Bright canary-yellow triangular tail fin fluttering smoothly at back!
    part(() => {
      const xStart = 44;
      const tailLen = 14 + wag * 1.4;
      for (let dx = 0; dx <= Math.ceil(tailLen); dx++) {
        const t = dx / tailLen;
        const hw = 3.2 + t * 9.8;
        const waveY = Math.sin(t * 2.4 - ph * 2) * (1.2 + t * 2.0);
        const cy = 34 + swimY + waveY;
        for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
          const u = dy / (hw || 1);
          // Classic black top & bottom triangular edging of a regal blue tang tail!
          if (Math.abs(u) > 0.84) {
            px(xStart + dx, cy + dy, MARK[0]);
            continue;
          }
          // Subtle translucent scalloped trailing edge notch
          if (t > 0.92 && Math.abs(u) < 0.28) continue;
          const ray = Math.sin(dy * 1.6) * 0.14;
          const l = 0.65 - Math.abs(u) * 0.35 + (1 - t) * 0.18 + ray;
          px(xStart + dx, cy + dy, YEL[Math.max(0, Math.min(YEL.length - 1, Math.floor(l * YEL.length)))]);
        }
      }
      // Subtle yellow spine thorn accent near tail base (tang "surgeon" blade!)
      px(45, 34 + swimY, YEL[3]);
      px(46, 34 + swimY, W);
    }, K);

    // 2. Crisp vivid cobalt dorsal & anal fins trimmed neatly with iconic dark edges!
    part(() => {
      // Dorsal fin sweeping across top of oval body
      for (let x = 19; x <= 44; x++) {
        const t = (x - 19) / 25;
        const h = Math.sin(Math.pow(t, 0.72) * Math.PI) * 5.8 + (t > 0.5 ? 2.0 : 0);
        const baseY = 23.5 + swimY + (t - 0.4) * (t - 0.4) * 14;
        const swayX = Math.round(Math.sin(t * 4 - ph * 2) * 0.6);
        for (let j = 0; j <= Math.ceil(h); j++) {
          const c = j >= h - 1.3 ? MARK[0] : (j >= h - 2.6 ? BLUE[4] : BLUE[2]);
          px(x + swayX, baseY - j, c);
        }
      }
      // Anal fin sweeping gracefully along bottom
      for (let x = 23; x <= 43; x++) {
        const t = (x - 23) / 20;
        const h = Math.sin(t * Math.PI) * 5.2 + 1.0;
        const baseY = 44.5 + swimY - (t - 0.4) * (t - 0.4) * 12;
        const swayX = Math.round(Math.sin(t * 4 - ph * 2) * 0.6);
        for (let j = 0; j <= Math.ceil(h); j++) {
          const c = j >= h - 1.3 ? MARK[0] : (j >= h - 2.6 ? BLUE[4] : BLUE[1]);
          px(x + swayX, baseY + j, c);
        }
      }
    }, K);

    // 3. Vibrant deep cobalt-blue oval body facing left!
    part(() => {
      for (let y = 18; y <= 50; y++) {
        for (let x = 10; x <= 48; x++) {
          const u = (x - 28.5) / 18.2;
          const v = (y - (34 + swimY)) / 13.0;
          // Slightly pinched graceful nose & peduncle taper
          const taper = u > 0.35 ? 1 - (u - 0.35) * 0.92 : (u < -0.55 ? 1 - (-u - 0.55) * 0.42 : 1);
          const tv = v / Math.max(0.28, taper);
          const d = u * u + tv * tv;
          if (d > 1.0) continue;

          // Classic iconic black "palette" curved marking of Regal Blue Tang!
          const inTailSweep = u > 0.14 && v > -0.68 && v < 0.14 && (u + v * 0.45) > 0.18;
          const inUpperBand = v > -0.78 && v < -0.22 && u > -0.58 && u < 0.45 && Math.abs(v + 0.48 - Math.sin(u * 2.1) * 0.12) < 0.24;
          const inEyeMask = (x - 16) * (x - 16) + (y - (31.5 + swimY)) * (y - (31.5 + swimY)) < 16;
          // Cut out the bright royal blue oval "hole" inside the black palette loop!
          const inCenterHole = ((x - 32.0) / 7.2) * ((x - 32.0) / 7.2) + ((y - (31.5 + swimY)) / 3.7) * ((y - (31.5 + swimY)) / 3.7) < 1.0;

          if ((inTailSweep || inUpperBand || inEyeMask) && !inCenterHole) {
            const ml = -0.3 * u - 0.5 * v + 0.5;
            px(x, y, MARK[Math.max(0, Math.min(MARK.length - 1, Math.floor(ml * MARK.length)))]);
            continue;
          }

          // Multi-step vivid cobalt blue shading
          const l = -0.35 * u - 0.58 * v + 0.65 * Math.sqrt(Math.max(0, 1 - d));
          let ci = Math.max(0, Math.min(BLUE.length - 1, Math.floor((l + 0.18) / 1.18 * BLUE.length)));
          // Crisp sparkling blue scale clusters
          if (((x + y) % 5 === 0) && u > -0.2 && v > 0.05 && d < 0.72) ci = Math.min(BLUE.length - 1, ci + 1);
          px(x, y, BLUE[ci]);
        }
      }
      // Cute subtle puckered little blue lips facing left
      px(10, 34 + swimY, BLUE[3]);
      px(9, 34 + swimY, BLUE[4]);
      px(10, 35 + swimY, BLUE[1]);
      px(9, 35 + swimY, BLUE[2]);
      // Subtle gill arc line
      for (let j = -3; j <= 4; j++) {
        px(21 + Math.abs(j) * 0.25, 34 + swimY + j, BLUE[0]);
      }
      // Crisp bright oval dorsal shine
      for (let x = 23; x <= 31; x++) px(x, 23 + swimY + (x > 28 ? 1 : 0), BLUE[4]);
    }, K);

    // 4. Cute bright expressive eye sitting neatly inside the black mask!
    if (blink) {
      px(14, 31 + swimY, W); px(15, 31 + swimY, W); px(16, 31 + swimY, W);
    } else {
      ell(15.5, 31.5 + swimY, 2.5, 2.7, W);
      ell(15.0, 31.5 + swimY, 1.5, 1.8, MARK[0]);
      px(14.5, 30.5 + swimY, W);
      px(16.0, 32.2 + swimY, BLUE[4]);
    }

    // 5. Cheerful fluttering yellow-tipped pectoral fin on flank!
    part(() => {
      const fy = Math.round(37 + swimY + pecWag * 1.1);
      for (let dx = 0; dx <= 8; dx++) {
        const hw = Math.sin((dx / 8) * Math.PI * 0.85) * 3.1;
        for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
          const c = dx > 5 ? YEL[3] : (dx > 2 ? YEL[2] : BLUE[2]);
          px(24 + dx, fy + dy + dx * 0.35, c);
        }
      }
    }, K);

    // 6. Drifting tiny clear ocean bubbles ahead of nose!
    for (let i = 0; i < 3; i++) {
      const life = ((f * 1.5 + i * 16) % 48) / 48;
      const bx = Math.round(9.5 - life * 2.0 + Math.sin(life * 8 + i) * 1.2);
      const by = Math.round(31 + swimY - life * 14.5);
      const r = i === 0 ? 2.0 : 1.4;
      if (bx < 6 || by < 9) continue;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d <= r + 0.2) fx.push([bx + dx, by + dy, d > r - 0.85 ? BUBBLE_RIM : BUBBLE]);
        }
      }
      fx.push([bx - 1, by - 1, W]);
    }
  }

  function flush() {
    screen.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) screen[i] = K;
      }
    }
    for (const q of fx) {
      if (q[0] > 1 && q[1] > 1 && q[0] < S - 2 && q[1] < S - 2) screen[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    fx.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return regal_blue_tang_fish_16bit;
}
]);
