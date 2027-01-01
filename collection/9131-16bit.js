window.pixelBatch("9131-16bit",[
function(){
const ani_scottish_fold_16bit = (() => {
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#261922");
  const W = rgb("#ffffff");
  const CR = [rgb("#8a5735"), rgb("#b8804e"), rgb("#d9ab75"), rgb("#f0cf9e"), rgb("#fff0cf")];
  const ST = [rgb("#633820"), rgb("#8c5432"), rgb("#ad7045")];
  const WH = [rgb("#a89f9b"), rgb("#d9d0c7"), rgb("#f5efe6"), rgb("#ffffff")];
  const EY = [rgb("#5c2808"), rgb("#a65414"), rgb("#e08b24"), rgb("#ffd15c")];
  const PK = [rgb("#b85d70"), rgb("#eb8fa1"), rgb("#ffc4cf")];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bd(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }

  function part(fn, edge, thick) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const e = edge ? (thick || 1) : 0;
    const sy0 = Math.max(1, y0b - e), sy1 = Math.min(N - 2, y1b + e);
    const sx0 = Math.max(1, x0b - e), sx1 = Math.min(N - 2, x1b + e);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const idx = y * N + x;
        if (temp[idx]) { main[idx] = temp[idx]; continue; }
        if (!e) continue;
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - N] || temp[idx + N]) main[idx] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) temp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function sphere(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.24 + 0.76 * Math.max(0, -0.42 * u - 0.56 * v + 0.7 * z);
      return pick(ramp, l, x, y, d === undefined ? 0.45 : d);
    };
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    const purr = Math.sin(ph) * 0.75;
    const tailSw = Math.sin(ph) * 4.8;
    const blink = (f >= 26 && f <= 28);
    const whiskTw = (f >= 12 && f <= 16) ? 1 : 0;

    // Fluffy striped cream tabby tail curving lazily beside body
    part(() => {
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const tx = 18 - Math.sin(t * 2.1) * 7.5 + tailSw * t;
        const ty = 54 - t * 23;
        const r = 4.2 - t * 0.6;
        ell(tx, ty, r, r * 0.92, (x, y) => {
          const stripe = ((i % 6) < 2) && i > 2;
          const lum = 0.72 - (x - tx) * 0.08 - (y - ty) * 0.05;
          return pick(stripe ? ST : CR, lum, x, y, 0.35);
        });
      }
    }, K, 1);

    // Chubby round mochi sitting cat body with cream-caramel tabby stripes
    part(() => {
      ell(35, 46 + purr * 0.4, 15.8, 13.8, (x, y) => {
        const u = (x - 35) / 15.8, v = (y - 46) / 13.8;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.24 + 0.76 * Math.max(0, -0.42 * u - 0.56 * v + 0.7 * z);
        // Fluffy white chest bib
        if (Math.pow((x - 36.5) / 7.8, 2) + Math.pow((y - 45) / 9.2, 2) < 1) {
          return pick(WH, l, x, y, 0.35);
        }
        // Soft curved tabby flank stripes
        const stripe = Math.sin((y - 35) * 0.72 + Math.abs(x - 36) * 0.28) > 0.62;
        return pick(stripe ? ST : CR, l, x, y, 0.45);
      });
    }, K, 1);

    // Two adorable neatly-aligned round white front paws!
    part(() => {
      ell(31, 58.5, 4.6, 3.4, sphere(31, 58.5, 4.6, 3.4, WH, 0.3));
      px(29, 59, K); px(32, 59, K);
    }, K, 1);
    part(() => {
      ell(41.5, 58.5, 4.6, 3.4, sphere(41.5, 58.5, 4.6, 3.4, WH, 0.3));
      px(39, 59, K); px(42, 59, K);
    }, K, 1);

    // Giant round iconic dumpling Scottish Fold head
    const hy = Math.round(purr * 0.6);
    part(() => {
      ell(36, 26 + hy, 16.5, 13.4, (x, y) => {
        const u = (x - 36) / 16.5, v = (y - (26 + hy)) / 13.4;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.24 + 0.76 * Math.max(0, -0.44 * u - 0.54 * v + 0.72 * z);
        // White muzzle & plump lower cheeks
        if (y > 27 + hy && Math.pow((x - 36.5) / 10.5, 2) + Math.pow((y - (32.5 + hy)) / 6.2, 2) < 1) {
          return pick(WH, l, x, y, 0.35);
        }
        // Classic tabby side cheek stripes
        const cheekStripe = (Math.abs(y - (29 + hy)) < 1.0 || Math.abs(y - (32 + hy)) < 0.9) && (x < 26 || x > 46);
        // Classic forehead tabby "M" mark
        const fy = y - (16.5 + hy), fx = Math.abs(x - 36);
        const mMark = (fy >= 0 && fy <= 5.5) && (Math.abs(fx - 0) < 0.9 || Math.abs(fx - (2.2 + fy * 0.35)) < 0.85 || (fy < 3.5 && Math.abs(fx - 5.2) < 0.9));
        return pick(cheekStripe || mMark ? ST : CR, l, x, y, 0.45);
      });

      // Soft rosy cheek blush
      ell(25.5, 30.5 + hy, 2.5, 1.3, PK[2]);
      ell(46.5, 30.5 + hy, 2.5, 1.3, PK[2]);

      // Huge round lustrous amber-copper Scottish Fold eyes
      if (blink) {
        for (let i = -3; i <= 3; i++) {
          const arch = Math.abs(i) >= 2 ? 1 : 0;
          px(29.5 + i, 26 + hy + arch, K);
          px(42.5 + i, 26 + hy + arch, K);
        }
      } else {
        for (const ex of [29.5, 42.5]) {
          ell(ex, 26 + hy, 3.6, 3.8, (x, y) => {
            const dx = x - ex, dy = y - (26 + hy);
            const d = Math.hypot(dx, dy);
            if (d > 3.2) return K;
            if (Math.hypot(dx, dy) < 1.9) return rgb("#1a0e14");
            return pick(EY, 0.35 + (dy + 3) / 6 * 0.65, x, y, 0.25);
          });
          px(ex - 1.5, 24.5 + hy, W); px(ex - 0.5, 24 + hy, W);
          px(ex + 1.5, 27.5 + hy, EY[3]);
        }
      }

      // Tiny sweet pink triangle nose & cute "w" smile mouth
      ell(36, 29.8 + hy, 1.9, 1.2, PK[1]);
      px(35, 29 + hy, PK[2]);
      px(36, 31 + hy, K);
      px(34, 32 + hy, K); px(35, 32 + hy, K); px(33, 31 + hy, K);
      px(37, 32 + hy, K); px(38, 32 + hy, K); px(39, 31 + hy, K);

      // Cute delicate whiskers (tiny subtle twitch)
      const wy = hy + whiskTw;
      px(21, 29 + wy, K); px(20, 29 + wy, K);
      px(21, 32 + hy, K); px(20, 33 + hy, K);
      px(51, 29 + wy, K); px(52, 29 + wy, K);
      px(51, 32 + hy, K); px(52, 33 + hy, K);
    }, K, 1);

    // Signature tiny FOLDED-FORWARD rounded owl-like ears (separate non-nested parts!)
    part(() => {
      ell(22.5, 17 + hy, 5.2, 4.4, (x, y) => {
        const isTip = y > 18 + hy && x < 23;
        return pick(isTip ? ST : CR, 0.65 - (y - (14 + hy)) * 0.08, x, y, 0.35);
      }, -0.65);
      px(20, 19 + hy, PK[1]);
    }, K, 1);

    part(() => {
      ell(49.5, 17 + hy, 5.2, 4.4, (x, y) => {
        const isTip = y > 18 + hy && x > 49;
        return pick(isTip ? ST : CR, 0.62 - (y - (14 + hy)) * 0.08, x, y, 0.35);
      }, 0.65);
      px(52, 19 + hy, PK[1]);
    }, K, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    temp.fill(0);
    cur = main;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_scottish_fold_16bit;
},
function(){
const ani_russian_blue_16bit = (() => {
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#191e2e");
  const W = rgb("#ffffff");
  const RB = [rgb("#2f3b52"), rgb("#4c5c7a"), rgb("#7185a6"), rgb("#9eb2d1"), rgb("#cedcf0")];
  const EAR_IN = [rgb("#4f4663"), rgb("#7b6d8f"), rgb("#ab9bbf")];
  const EM = [rgb("#0a4a2c"), rgb("#188f4c"), rgb("#46d67a"), rgb("#aaffc2")];
  const NOSE = rgb("#32394f");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bd(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }

  function part(fn, edge, thick) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const e = edge ? (thick || 1) : 0;
    const sy0 = Math.max(1, y0b - e), sy1 = Math.min(N - 2, y1b + e);
    const sx0 = Math.max(1, x0b - e), sx1 = Math.min(N - 2, x1b + e);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const idx = y * N + x;
        if (temp[idx]) { main[idx] = temp[idx]; continue; }
        if (!e) continue;
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - N] || temp[idx + N]) main[idx] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) temp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function sphere(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.72 * z);
      return pick(ramp, l, x, y, d === undefined ? 0.4 : d);
    };
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    const breath = Math.sin(ph) * 0.6;
    const tailWave = Math.sin(ph) * 3.8;
    const blink = (f >= 18 && f <= 20) || (f >= 41 && f <= 42);

    // Graceful long S-curve Russian Blue tail flowing up behind
    part(() => {
      for (let i = 0; i <= 32; i++) {
        const t = i / 32;
        const tx = 20 - Math.sin(t * Math.PI * 1.15) * 9.5 + tailWave * t * t;
        const ty = 56 - t * 34;
        const r = 3.0 - t * 1.0;
        ell(tx, ty, r, r, (x, y) => {
          const edgeRim = (x - tx) < -0.5 ? 0.22 : 0;
          return pick(RB, 0.56 - (x - tx) * 0.14 + edgeRim, x, y, 0.35);
        });
      }
    }, K, 1);

    // Poised slender seated hind haunch
    part(() => {
      ell(27, 49, 9.2, 10.6, sphere(27, 49, 9.2, 10.6, RB, 0.4));
      ell(25, 59, 4.4, 2.8, sphere(25, 59, 4.4, 2.8, RB, 0.3));
    }, K, 1);

    // Sleek refined upright torso with characteristic silvery frost rim light
    part(() => {
      ell(35, 45 + breath * 0.4, 10.6, 13.8, (x, y) => {
        const u = (x - 35) / 10.6, v = (y - 45) / 13.8;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        let l = 0.2 + 0.8 * Math.max(0, -0.46 * u - 0.54 * v + 0.72 * z);
        // Russian Blue silver-tip sheen along edge
        if (Math.abs(u) > 0.75) l += 0.24;
        return pick(RB, l, x, y, 0.45);
      });
      // Slender proud upright neck
      poly([[33, 27], [43, 27], [42, 39], [31, 39]], (x, y) => {
        const u = (x - 37) / 6;
        return pick(RB, 0.65 - u * 0.28 + (Math.abs(u) > 0.72 ? 0.2 : 0), x, y, 0.35);
      });
    }, K, 1);

    // Graceful slender front legs & dainty paws aligned neatly
    part(() => {
      poly([[33, 40], [38.5, 40], [38.5, 59], [33.5, 59]], (x, y) => {
        const u = (x - 36) / 3;
        return pick(RB, 0.68 - u * 0.25 + (u < -0.5 ? 0.16 : 0), x, y, 0.3);
      });
      ell(36.5, 59.5, 3.8, 2.5, sphere(36.5, 59.5, 3.8, 2.5, RB, 0.25));
      px(35, 60, K); px(37, 60, K);
    }, K, 1);

    part(() => {
      poly([[40.5, 40], [45.5, 40], [45, 59], [40.5, 59]], (x, y) => {
        const u = (x - 43) / 3;
        return pick(RB, 0.6 - u * 0.28, x, y, 0.3);
      });
      ell(43.5, 59.5, 3.8, 2.5, sphere(43.5, 59.5, 3.8, 2.5, RB, 0.25));
      px(42, 60, K); px(44, 60, K);
    }, K, 1);

    const hy = Math.round(breath * 0.5);

    // Large elegant tall pointed triangular Russian Blue ears
    part(() => {
      poly([[29, 20 + hy], [25, 7 + hy], [37, 14 + hy]], (x, y) => {
        return pick(RB, 0.72 - (y - (7 + hy)) * 0.04, x, y, 0.35);
      });
      poly([[30.2, 18 + hy], [27.5, 10 + hy], [34.5, 14.5 + hy]], (x, y) => {
        return pick(EAR_IN, 0.7 - (y - (10 + hy)) * 0.05, x, y, 0.3);
      });
    }, K, 1);

    part(() => {
      poly([[41, 14 + hy], [52, 7 + hy], [50, 20 + hy]], (x, y) => {
        return pick(RB, 0.65 - (y - (7 + hy)) * 0.04, x, y, 0.35);
      });
      poly([[43.5, 14.5 + hy], [49.8, 10 + hy], [48.5, 18 + hy]], (x, y) => {
        return pick(EAR_IN, 0.66 - (y - (10 + hy)) * 0.05, x, y, 0.3);
      });
    }, K, 1);

    // Refined wedge-shaped elegant head with famous gentle "Mona Lisa" smile
    part(() => {
      ell(40, 22.5 + hy, 11.4, 9.8, (x, y) => {
        const u = (x - 40) / 11.4, v = (y - (22.5 + hy)) / 9.8;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        let l = 0.24 + 0.76 * Math.max(0, -0.45 * u - 0.52 * v + 0.72 * z);
        if (Math.abs(u) > 0.72 && v < 0.25) l += 0.22;
        return pick(RB, l, x, y, 0.4);
      });
      // Delicate prominent silver-blue cheek pads
      ell(41, 26.5 + hy, 6.2, 4.2, sphere(41, 26.5 + hy, 6.2, 4.2, RB.slice(1), 0.3));
      ell(42, 28.5 + hy, 4.4, 3.0, sphere(42, 28.5 + hy, 4.4, 3.0, RB.slice(2), 0.25));

      // Luminous EMERALD GREEN almond eyes!
      if (blink) {
        for (let i = -3; i <= 2; i++) {
          px(35 + i, 22 + hy, K);
          px(45 + i, 22 + hy, K);
        }
      } else {
        for (const [ex, flip] of [[35, -1], [45.5, 1]]) {
          ell(ex, 21.8 + hy, 2.9, 2.2, (x, y) => {
            const dx = x - ex, dy = y - (21.8 + hy);
            if (Math.abs(dx) < 0.85 && Math.abs(dy) < 1.8) return K;
            return pick(EM, 0.35 + (dy + 2) * 0.16, x, y, 0.2);
          }, flip * 0.16);
          px(ex - 1, 20.8 + hy, W);
          px(ex + 1, 22.8 + hy, EM[3]);
        }
      }

      // Sleek slate nose & subtle graceful cat smile
      ell(41, 25.5 + hy, 1.8, 1.2, NOSE);
      px(40, 25 + hy, RB[4]);
      px(41, 27 + hy, K);
      px(39, 28 + hy, K); px(40, 28 + hy, K); px(38, 27 + hy, K);
      px(42, 28 + hy, K); px(43, 28 + hy, K); px(44, 27 + hy, K);

      // Fine whiskers
      px(30, 26 + hy, RB[4]); px(28, 26 + hy, RB[3]);
      px(30, 28 + hy, RB[4]); px(28, 29 + hy, RB[3]);
      px(50, 26 + hy, RB[4]); px(52, 26 + hy, RB[3]);
      px(50, 28 + hy, RB[4]); px(52, 29 + hy, RB[3]);
    }, K, 1);

    // Subtle shimmering emerald glint when eyes open bright
    const st = (f + 4) % P;
    if (st < 8 && !blink) {
      const r = [0, 1, 2, 1, 1, 0, 0, 0][st];
      if (r > 0) {
        px(54, 17, W);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? EM[3] : W;
          px(54 - k, 17, c); px(54 + k, 17, c); px(54, 17 - k, c); px(54, 17 + k, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_russian_blue_16bit;
},
function(){
const ani_lop_eared_rabbit_16bit = (() => {
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#2b1c20");
  const W = rgb("#ffffff");
  const BR = [rgb("#6e432c"), rgb("#9c6844"), rgb("#c79163"), rgb("#e3ba8f"), rgb("#f5dab8")];
  const WH = [rgb("#a89f9b"), rgb("#d6cec7"), rgb("#f2ece4"), rgb("#ffffff")];
  const PK = [rgb("#b85f70"), rgb("#e88c9e"), rgb("#ffc4cf")];
  const EYE = rgb("#1f1117");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bd(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }

  function part(fn, edge, thick) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const e = edge ? (thick || 1) : 0;
    const sy0 = Math.max(1, y0b - e), sy1 = Math.min(N - 2, y1b + e);
    const sx0 = Math.max(1, x0b - e), sx1 = Math.min(N - 2, x1b + e);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const idx = y * N + x;
        if (temp[idx]) { main[idx] = temp[idx]; continue; }
        if (!e) continue;
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - N] || temp[idx + N]) main[idx] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) temp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function sphere(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.24 + 0.76 * Math.max(0, -0.42 * u - 0.56 * v + 0.7 * z);
      return pick(ramp, l, x, y, d === undefined ? 0.45 : d);
    };
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    const breath = Math.sin(ph) * 0.85;
    const earSw = Math.sin(ph) * 0.14;
    // Fast adorable bunny nose sniff twitch!
    const sniff = Math.round(Math.max(0, Math.sin(ph * 6)) * -1);
    const blink = (f === 22 || f === 23);

    // Cute fluffy snowy cotton puff tail behind haunch
    part(() => {
      const tx = 16, ty = 48 + Math.sin(ph * 2) * 0.6;
      ell(tx, ty, 6.2, 5.8, sphere(tx, ty, 6.2, 5.8, WH, 0.35));
      ell(tx - 2, ty - 2, 3.2, 3.0, WH[3]);
    }, K, 1);

    // Plump fluffy sitting brown-and-white bunny body
    part(() => {
      ell(33, 47 + breath * 0.4, 15.8, 12.6, (x, y) => {
        const u = (x - 33) / 15.8, v = (y - 47) / 12.6;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.24 + 0.76 * Math.max(0, -0.42 * u - 0.55 * v + 0.7 * z);
        // Snowy white chest/belly patch & cute white shoulder spot
        const whiteBelly = Math.pow((x - 39) / 9.2, 2) + Math.pow((y - 49) / 9.8, 2) < 1;
        const whitePatch = Math.pow((x - 24) / 6.0, 2) + Math.pow((y - 45) / 5.2, 2) < 1;
        return pick(whiteBelly || whitePatch ? WH : BR, l, x, y, 0.45);
      });
    }, K, 1);

    // Soft big fluffy hind foot peeking & cute tucked front mittens
    part(() => {
      ell(24, 57.5, 6.6, 3.6, sphere(24, 57.5, 6.6, 3.6, WH, 0.3));
      px(21, 58, K); px(24, 58, K);
    }, K, 1);
    part(() => {
      ell(35, 57.5, 4.4, 3.5, sphere(35, 57.5, 4.4, 3.5, WH, 0.3));
      ell(43, 57.5, 4.4, 3.5, sphere(43, 57.5, 4.4, 3.5, WH, 0.3));
      px(34, 58, K); px(42, 58, K);
    }, K, 1);

    const hy = Math.round(breath * 0.5);

    // Plump soft bunny head with brown-and-white Dutch/patched pattern
    part(() => {
      ell(37, 27 + hy, 14.2, 12.2, (x, y) => {
        const u = (x - 37) / 14.2, v = (y - (27 + hy)) / 12.2;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.25 + 0.75 * Math.max(0, -0.44 * u - 0.54 * v + 0.72 * z);
        // Classic white forehead blaze widening to fluffy cheeks/muzzle!
        const whiteBlaze = (Math.abs(x - 38.5) < (y - (18 + hy)) * 0.65 + 2.2) && y > 20 + hy;
        return pick(whiteBlaze ? WH : BR, l, x, y, 0.45);
      });
      // Chubby fluffy white cheeks
      ell(29, 32 + hy, 5.2, 4.6, sphere(29, 32 + hy, 5.2, 4.6, WH, 0.3));
      ell(45, 32 + hy, 5.2, 4.6, sphere(45, 32 + hy, 5.2, 4.6, WH, 0.3));

      // Soft rosy cheek glow
      ell(28, 30.5 + hy, 2.2, 1.3, PK[2]);
      ell(46, 30.5 + hy, 2.2, 1.3, PK[2]);

      // Big glossy dark chocolate eyes (shifted slightly inward clear of ears)
      if (blink) {
        for (let i = -2; i <= 2; i++) {
          px(33 + i, 26 + hy, K);
          px(43 + i, 26 + hy, K);
        }
      } else {
        ell(33.2, 26 + hy, 2.6, 2.8, EYE);
        ell(43.2, 26 + hy, 2.6, 2.8, EYE);
        px(32, 25 + hy, W); px(33, 24.5 + hy, W);
        px(42, 25 + hy, W); px(43, 24.5 + hy, W);
        px(34.2, 27.5 + hy, BR[3]);
        px(44.2, 27.5 + hy, BR[3]);
      }

      // Adorable twitching pink Y-nose!
      ell(38.5, 29.8 + hy + sniff, 2.0, 1.4, PK[1]);
      px(38, 29 + hy + sniff, PK[2]);
      px(38.5, 31 + hy, K);
      px(36.5, 32.5 + hy, K); px(37.5, 32.5 + hy, K);
      px(39.5, 32.5 + hy, K); px(40.5, 32.5 + hy, K);
    }, K, 1);

    // Long velvety DROOPING LOP EARS framing both sides of the cheeks (gently swaying!)
    part(() => {
      const ang = 0.28 + earSw;
      const pivotX = 24, pivotY = 19 + hy;
      const ex = pivotX - Math.sin(ang) * 14;
      const ey = pivotY + Math.cos(ang) * 14;
      ell(ex, ey, 6.2, 16.5, (x, y) => {
        const dy = y - pivotY;
        const lum = 0.72 - dy * 0.015 - (x - ex) * 0.05;
        return pick(BR, lum, x, y, 0.45);
      }, ang);
      // Soft slightly lighter edge highlight along outer ear fur
      for (let t = 0; t <= 1; t += 0.08) {
        const hx = pivotX - Math.sin(ang) * (t * 24) - Math.cos(ang) * 3.8;
        const hy2 = pivotY + Math.cos(ang) * (t * 24) - Math.sin(ang) * 3.8;
        px(hx, hy2, BR[3]);
      }
      // Rounded silky plush ear base cap
      ell(pivotX, pivotY + 2, 5.2, 4.6, sphere(pivotX, pivotY + 2, 5.2, 4.6, BR, 0.35));
    }, K, 1);

    part(() => {
      const ang = -0.28 - earSw * 0.9;
      const pivotX = 50, pivotY = 19 + hy;
      const ex = pivotX - Math.sin(ang) * 14;
      const ey = pivotY + Math.cos(ang) * 14;
      ell(ex, ey, 6.0, 16.2, (x, y) => {
        const dy = y - pivotY;
        const lum = 0.62 - dy * 0.016 - (x - ex) * 0.05;
        return pick(BR, lum, x, y, 0.45);
      }, ang);
      // Inner soft rosy-brown ear fold hint near bottom curve
      ell(ex - 1, ey + 7, 2.2, 4.5, PK[0], ang);
      ell(pivotX, pivotY + 2, 5.0, 4.5, sphere(pivotX, pivotY + 2, 5.0, 4.5, BR, 0.35));
    }, K, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_lop_eared_rabbit_16bit;
},
function(){
const ani_djungarian_hamster_16bit = (() => {
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#211a26");
  const W = rgb("#ffffff");
  const GR = [rgb("#5d6378"), rgb("#878fa6"), rgb("#b8c0d4"), rgb("#dee3f0")];
  const ST = [rgb("#2e2e40"), rgb("#46475c"), rgb("#62637a")];
  const WH = [rgb("#adb3c4"), rgb("#d9dde8"), rgb("#f5f7fc"), rgb("#ffffff")];
  const PK = [rgb("#b35f73"), rgb("#e38b9f"), rgb("#ffc4d2")];
  const SD = [rgb("#1f1e29"), rgb("#3e3c4d"), rgb("#d1cfdb"), rgb("#f7f5f0")];
  const EYE = rgb("#120d17");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bd(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }

  function part(fn, edge, thick) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const e = edge ? (thick || 1) : 0;
    const sy0 = Math.max(1, y0b - e), sy1 = Math.min(N - 2, y1b + e);
    const sx0 = Math.max(1, x0b - e), sx1 = Math.min(N - 2, x1b + e);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const idx = y * N + x;
        if (temp[idx]) { main[idx] = temp[idx]; continue; }
        if (!e) continue;
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - N] || temp[idx + N]) main[idx] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) temp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function sphere(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.24 + 0.76 * Math.max(0, -0.42 * u - 0.56 * v + 0.7 * z);
      return pick(ramp, l, x, y, d === undefined ? 0.45 : d);
    };
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    // Adorable rapid nibbling munch cycle!
    const munch = Math.round(Math.sin(ph * 8));
    const cheekPuff = Math.sin(ph * 8) * 0.9;
    const earWig = (f >= 14 && f <= 18) ? -1 : 0;
    const blink = (f === 28 || f === 29);

    // Teeny fluffy cotton nub tail at bottom back
    part(() => {
      ell(17, 52, 3.6, 3.2, sphere(17, 52, 3.6, 3.2, WH, 0.3));
    }, K, 1);

    // Cute teensy pink round ears peeking behind crown
    part(() => {
      ell(22, 19 + earWig, 5.2, 5.0, (x, y) => pick(GR, 0.62 - (y - 14) * 0.05, x, y, 0.35));
      ell(22.5, 20 + earWig, 3.2, 3.0, (x, y) => pick(PK, 0.7 - (y - 17) * 0.07, x, y, 0.25));
    }, K, 1);
    part(() => {
      ell(46, 19, 5.2, 5.0, (x, y) => pick(GR, 0.56 - (y - 14) * 0.05, x, y, 0.35));
      ell(45.5, 20, 3.2, 3.0, (x, y) => pick(PK, 0.65 - (y - 17) * 0.07, x, y, 0.25));
    }, K, 1);

    // Ultra-plump mochi egg-shaped Djungarian hamster body
    part(() => {
      ell(34, 39, 19.5 + cheekPuff * 0.4, 21.2, (x, y) => {
        const u = (x - 34) / 19.5, v = (y - 39) / 21.2;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.24 + 0.76 * Math.max(0, -0.44 * u - 0.52 * v + 0.72 * z);
        // Classic crisp dark charcoal DORSAL STRIPE running down crown and spine!
        const inStripe = (Math.abs(x - 34) < (y < 24 ? 2.4 : 3.2)) && y < 32;
        const backStripe = x < 24 && Math.abs(y - 34) < 3.6 && y > 24;
        if (inStripe || backStripe) return pick(ST, l, x, y, 0.35);
        // Crisp scalloped side-arc dividing pearl gray top fur from snowy white belly!
        const whiteBoundary = 26 + Math.pow((x - 35) / 12, 2) * 10 - Math.sin((x - 20) * 0.4) * 1.4;
        if (y > whiteBoundary) return pick(WH, l, x, y, 0.35);
        return pick(GR, l, x, y, 0.45);
      });

      // Huge stuffed rounded hamster cheek pouches!
      ell(23 - cheekPuff * 0.4, 34, 8.2 + cheekPuff * 0.5, 6.8, sphere(23, 34, 8.5, 6.8, WH, 0.35));
      ell(45 + cheekPuff * 0.4, 34, 8.2 + cheekPuff * 0.5, 6.8, sphere(45, 34, 8.5, 6.8, WH, 0.35));

      // Rosy soft cheeks
      ell(21, 34, 3.0, 1.8, PK[2]);
      ell(47, 34, 3.0, 1.8, PK[2]);

      // Shiny glossy black bead eyes!
      if (blink) {
        for (let i = -2; i <= 2; i++) {
          px(26 + i, 27, K);
          px(42 + i, 27, K);
        }
      } else {
        ell(26, 27, 2.7, 2.9, EYE);
        ell(42, 27, 2.7, 2.9, EYE);
        px(25, 26, W); px(26, 25.5, W);
        px(41, 26, W); px(42, 25.5, W);
      }

      // Cute tiny pink nose
      ell(34, 31.5, 1.9, 1.3, PK[1]);
      px(33, 31, PK[2]);

      // Cute delicate whiskers
      px(17, 32, K); px(16, 31, K);
      px(17, 34, K); px(16, 35, K);
      px(51, 32, K); px(52, 31, K);
      px(51, 34, K); px(52, 35, K);
    }, K, 1);

    // Classic cute tiny pink hind feet anchored at bottom
    part(() => {
      ell(26, 59, 4.4, 2.6, sphere(26, 59, 4.4, 2.6, PK, 0.25));
      px(24, 59, K); px(26, 59, K); px(28, 59, K);
    }, K, 1);
    part(() => {
      ell(42, 59, 4.4, 2.6, sphere(42, 59, 4.4, 2.6, PK, 0.25));
      px(40, 59, K); px(42, 59, K); px(44, 59, K);
    }, K, 1);

    // Classic striped black-and-white sunflower seed held up to mouth (tilting as it nibbles!)
    const sx = 34, sy = 40 + munch * 0.6;
    const sAng = -0.35 + Math.sin(ph * 4) * 0.14;
    part(() => {
      ell(sx, sy, 4.6, 8.2, (x, y) => {
        const dx = x - sx, dy = y - sy;
        const ca = Math.cos(sAng), sa = Math.sin(sAng);
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        // Classic crisp black/white sunflower seed vertical stripes!
        const stripe = Math.abs(lx) < 0.9 || Math.abs(lx - 2.6) < 0.7 || Math.abs(lx + 2.6) < 0.7;
        if (ly < -5.8) return SD[3]; // Tapered white tip
        return stripe ? SD[3] : (lx < 0 ? SD[1] : SD[0]);
      }, sAng);
      px(sx - 1, sy - 3, W);
    }, K, 1);

    // Adorable teensy pink front paws clutching BOTH sides of the sunflower seed!
    part(() => {
      ell(29.5, 41 + munch * 0.5, 3.0, 2.4, sphere(29.5, 41 + munch * 0.5, 3.0, 2.4, PK, 0.25));
      px(31, 41 + munch * 0.5, PK[0]);
    }, K, 1);
    part(() => {
      ell(38.5, 41 - munch * 0.5, 3.0, 2.4, sphere(38.5, 41 - munch * 0.5, 3.0, 2.4, PK, 0.25));
      px(37, 41 - munch * 0.5, PK[0]);
    }, K, 1);

    // Flying tiny seed-crumb specks when crunching!
    if ((f % 12) < 5) {
      const k = f % 12;
      px(26 - k, 35 - k, SD[3]);
      px(43 + k, 36 - Math.floor(k * 0.5), SD[3]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_djungarian_hamster_16bit;
},
function(){
const ani_lovebird_green_16bit = (() => {
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#211a26");
  const W = rgb("#ffffff");
  const GR = [rgb("#195922"), rgb("#2e8c2b"), rgb("#5cc433"), rgb("#9beb52"), rgb("#d1ff8a")];
  const RD = [rgb("#7a141c"), rgb("#bd262c"), rgb("#eb463b"), rgb("#ff7f66"), rgb("#ffc4a8")];
  const BL = [rgb("#143173"), rgb("#255cc4"), rgb("#4c98f2"), rgb("#9cd6ff")];
  const BK = [rgb("#ab7b67"), rgb("#d9ab8f"), rgb("#f7d8c1")];
  const FT = [rgb("#5c6375"), rgb("#8790a6"), rgb("#bcc4d6")];
  const TW = [rgb("#3b2116"), rgb("#633b24"), rgb("#8f5934"), rgb("#b87c4f")];
  const LF = [rgb("#1e5427"), rgb("#3c8c32"), rgb("#75cf4a")];
  const EYE = rgb("#120d17");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bd(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }

  function seg(x0, y0, x1, y1, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      ell(x, y, r, r, c);
    }
  }

  function part(fn, edge, thick) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const e = edge ? (thick || 1) : 0;
    const sy0 = Math.max(1, y0b - e), sy1 = Math.min(N - 2, y1b + e);
    const sx0 = Math.max(1, x0b - e), sx1 = Math.min(N - 2, x1b + e);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const idx = y * N + x;
        if (temp[idx]) { main[idx] = temp[idx]; continue; }
        if (!e) continue;
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - N] || temp[idx + N]) main[idx] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) temp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 0.9);
    const headTilt = Math.sin(ph) * 0.14;
    const flap = Math.sin(ph * 4) * 3.2;
    const tailBob = Math.sin(ph * 2) * 2.0;
    const blink = (f === 22 || f === 23);

    // Natural bark twig perch with tiny sprout leaf
    part(() => {
      seg(10, 56, 56, 52, (x, y) => {
        const bark = ((x + y) % 5 === 0) ? -0.16 : 0;
        return pick(TW, 0.72 - (y - 52) * 0.15 + bark, x, y, 0.35);
      }, 2.6);
      // Tiny spring leaf on right end of twig
      ell(53, 47, 4.4, 2.2, (x, y) => pick(LF, 0.72 - (y - 45) * 0.16, x, y, 0.25), -0.6);
      px(52, 47, LF[2]);
    }, K, 1);

    // Electric cobalt-blue tail feathers fanned behind body (bobbing cleanly!)
    part(() => {
      const tx = 16, ty = 46 + tailBob;
      poly([[29, 39 + bob], [13, ty - 2], [11, ty + 3], [16, ty + 7], [29, 46 + bob]], (x, y) => {
        const u = (x - 11) / 18;
        const seam = Math.abs((y - ty) - (x - 16) * 0.15) < 0.7;
        return seam ? BL[0] : pick(BL, 0.42 + u * 0.48 - (y - (ty - 2)) * 0.04, x, y, 0.35);
      });
      // Cobalt rump feather highlight
      ell(24, 41 + bob, 5.2, 4.2, (x, y) => pick(BL, 0.8 - (y - 38) * 0.08, x, y, 0.3), 0.3);
    }, K, 1);

    // Cute plump yellow-green lovebird body
    part(() => {
      ell(34, 38 + bob, 13.5, 13.5, (x, y) => {
        const u = (x - 34) / 13.5, v = (y - (38 + bob)) / 13.5;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.22 + 0.78 * Math.max(0, -0.42 * u - 0.56 * v + 0.7 * z);
        // Subtle peach-red chest blend under throat
        if (y < 33 + bob && x > 31) return pick(RD, l, x, y, 0.55);
        return pick(GR, l, x, y, 0.45);
      });
    }, K, 1);

    // Cute little fluttering green wing with feather scallops
    part(() => {
      const wx = 26, wy = 37 + bob - Math.abs(flap) * 0.6;
      const wAng = -0.35 - flap * 0.11;
      ell(wx, wy, 10.6, 6.2, (x, y) => {
        const dx = x - wx, dy = y - wy;
        const ca = Math.cos(wAng), sa = Math.sin(wAng);
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        const l = 0.68 - ly * 0.07 + lx * 0.03;
        // Darker emerald-teal primary flight feather tips
        if (lx < -5.2) return pick(GR, l - 0.25, x, y, 0.35);
        // Subtle scalloped feather arcs
        if (Math.abs(Math.sin(lx * 1.1) * 1.8 - ly) < 0.7 && lx < 3 && ly > -1) return GR[0];
        return pick(GR, l, x, y, 0.4);
      }, wAng);
    }, K, 1);

    // Slate-gray zygodactyl bird feet gripping the twig
    part(() => {
      ell(31, 52, 2.8, 2.0, FT[1]);
      px(30, 53, FT[0]); px(32, 53, FT[0]); px(31, 50, FT[2]);
    }, K, 1);
    part(() => {
      ell(39, 51, 2.8, 2.0, FT[1]);
      px(38, 52, FT[0]); px(40, 52, FT[0]); px(39, 49, FT[2]);
    }, K, 1);

    // Cheerful tilting head with signature bright RED face mask & lime crown!
    const hcx = 36, hcy = 25 + bob;
    const ca = Math.cos(headTilt), sa = Math.sin(headTilt);
    function rot(x, y) {
      const dx = x - hcx, dy = y - hcy;
      return [hcx + dx * ca - dy * sa, hcy + dx * sa + dy * ca];
    }

    part(() => {
      const hc = rot(38, 21 + bob);
      ell(hc[0], hc[1], 11.4, 10.6, (x, y) => {
        const dx = x - hcx, dy = y - hcy;
        const lx = hcx + dx * ca + dy * sa;
        const ly = hcy - dx * sa + dy * ca;
        const u = (lx - 38) / 11.4, v = (ly - (21 + bob)) / 10.6;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.24 + 0.76 * Math.max(0, -0.42 * u - 0.54 * v + 0.72 * z);
        // Classic bright rosy-red lovebird face mask covering forehead, eyes, cheeks & throat!
        const redMask = (lx > 33 - (ly - (16 + bob)) * 0.15) || (ly < 18 + bob && lx > 30);
        return pick(redMask ? RD : GR, l, x, y, 0.45);
      }, headTilt);

      // Cute hooked pale peach-horn lovebird beak!
      const b1 = rot(47.5, 22.5 + bob);
      const b2 = rot(54.5, 25.5 + bob);
      const b3 = rot(48.5, 28 + bob);
      poly([b1, b2, b3], (x, y) => {
        const v = (y - (b1[1])) / 6;
        return pick(BK, 0.85 - v * 0.55, x, y, 0.25);
      });
      // Lower beak hint
      px(b3[0] + 1, b3[1] - 1, BK[0]);
      px(b1[0] + 2, b1[1] + 1, W);

      // Crisp white eye-ring & bright glossy black bird eye
      const ep = rot(42.5, 19.8 + bob);
      ell(ep[0], ep[1], 3.1, 3.1, W);
      if (blink) {
        for (let i = -2; i <= 2; i++) px(ep[0] + i, ep[1], K);
      } else {
        ell(ep[0], ep[1], 2.1, 2.2, EYE);
        px(ep[0] - 0.8, ep[1] - 0.8, W);
      }
    }, K, 1);

    // Cute tiny happy musical note / chirp sparkle pulsing!
    const st = (f + 12) % P;
    if (st < 14) {
      const my = 15 - Math.floor(st * 0.45);
      px(57, my, RD[3]); px(58, my, RD[3]);
      px(58, my - 1, RD[2]); px(58, my - 2, RD[2]); px(58, my - 3, RD[2]);
      px(59, my - 3, RD[2]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_lovebird_green_16bit;
},
function(){
const ani_moon_jellyfish_16bit = (() => {
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#172447");
  const W = rgb("#ffffff");
  const JEL = [rgb("#295c99"), rgb("#4a96cf"), rgb("#7ec9ed"), rgb("#b8eaff"), rgb("#e3f8ff"), rgb("#ffffff")];
  const CLV = [rgb("#7d4c91"), rgb("#b875c7"), rgb("#e3a6ed"), rgb("#fcd9ff")];
  const ARM = [rgb("#5c85b8"), rgb("#91bce3"), rgb("#c9e8ff"), rgb("#f0faff")];
  const BUB = [rgb("#4f8ec4"), rgb("#a8e3ff"), rgb("#ffffff")];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bd(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }

  function part(fn, edge, thick) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const e = edge ? (thick || 1) : 0;
    const sy0 = Math.max(1, y0b - e), sy1 = Math.min(N - 2, y1b + e);
    const sx0 = Math.max(1, x0b - e), sx1 = Math.min(N - 2, x1b + e);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const idx = y * N + x;
        if (temp[idx]) { main[idx] = temp[idx]; continue; }
        if (!e) continue;
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - N] || temp[idx + N]) main[idx] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) temp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    // Hypnotic jellyfish pulsing swim cycle!
    const pulse = Math.sin(ph);
    const rx = 20.5 + pulse * 3.8;
    const ry = 14.5 - pulse * 2.4;
    const cx = 34;
    const cy = 26 - Math.round(pulse * 2.6);

    // Trailing slender outer tentacles waving smoothly in delayed sine phase
    part(() => {
      const anchors = [-0.82, -0.58, -0.35, -0.1, 0.14, 0.38, 0.62, 0.84];
      for (let i = 0; i < anchors.length; i++) {
        const ax = cx + anchors[i] * (rx - 2.0);
        const ay = cy + 6;
        const len = 24 + (i % 3) * 4;
        for (let k = 0; k < len; k++) {
          const t = k / len;
          const sway = Math.sin(t * 4.5 - ph * 1.0 + i * 0.9) * (2.6 + t * 2.8);
          const x = ax + sway;
          const y = ay + k;
          if (y > 62) break;
          const col = k < 6 ? JEL[2] : (k % 3 === 0 ? JEL[4] : JEL[3]);
          px(x, y, col);
          if (k < 12 && (i % 2 === 0)) px(x + 1, y, JEL[1]);
        }
      }
    }, rgb("#284f8a"), 1);

    // Four lush frilly lacy oral arms dangling gracefully below center
    part(() => {
      const arms = [[-6.5, 22, 0.4], [-2.2, 27, 1.5], [2.4, 26, 2.7], [6.8, 21, 3.8]];
      for (const a of arms) {
        for (let k = 0; k < a[1]; k++) {
          const t = k / a[1];
          const w = (1 - t * 0.65) * 3.0 + Math.sin(k * 0.9 - ph * 2) * 0.9;
          const ax = cx + a[0] + Math.sin(t * 3.6 - ph + a[2]) * (2.2 + t * 2.6);
          const ay = cy + 5 + k;
          if (ay > 61) break;
          for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
            const u = dx / Math.max(1, w);
            px(ax + dx, ay, pick(ARM, 0.72 - Math.abs(u) * 0.45 - t * 0.15, ax + dx, ay, 0.35));
          }
        }
      }
    }, K, 1);

    // Glowing translucent-illusion opaque Moon Jellyfish umbrella dome bell
    part(() => {
      // Soft glowing inner underside curve peeking behind rim
      ell(cx, cy + 5.5, rx * 0.92, 5.2, (x, y) => {
        const u = (x - cx) / rx;
        return pick(JEL, 0.18 + (1 - Math.abs(u)) * 0.25, x, y, 0.3);
      });

      // Main scalloped dome bell (opaque multi-tone cyan/ice-blue!)
      for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + 8); y++) {
        for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
          const u = (x - cx) / rx;
          const v = (y - cy) / ry;
          // Scalloped waving lower bell skirt margin
          const skirt = 4.2 + Math.sin(u * 9.5 + ph * 0.5) * 1.1 - u * u * 1.6;
          if (y > cy + skirt) continue;
          if (v < 0 && u * u + v * v > 1.0) continue;
          if (v >= 0 && Math.abs(u) > 1.0 + v * 0.15) continue;

          // Edge glow + upper dome highlight create convincing translucent aquarium feel!
          const dEdge = v < 0 ? 1 - Math.sqrt(u * u + v * v) : 1 - Math.abs(u);
          let lum = 0.28 + Math.pow(1 - dEdge, 1.8) * 0.58;
          if (v < -0.35 && u < 0.2 && u > -0.7) lum += 0.32;
          // Bright rim along bottom scalloped fringe
          if (y > cy + skirt - 2.0) lum = 0.85 - Math.abs(u) * 0.2;
          // Subtle inner radial veins for organic moon jelly texture
          const vein = Math.abs(Math.sin(Math.atan2(v, u) * 8)) < 0.08;
          if (vein && v < 0.1 && dEdge > 0.18) lum += 0.18;

          px(x, y, pick(JEL, lum, x, y, 0.55));
        }
      }

      // Signature luminous FOUR-LEAF CLOVER gonad pattern clearly visible inside dome!
      const cloverOff = [[-4.8, -1.6, 0.7], [4.8, -1.6, -0.7], [-3.2, -5.2, 2.3], [3.2, -5.2, -2.3]];
      for (const c of cloverOff) {
        const lx = cx + c[0] * (rx / 21);
        const ly = cy + c[1] * (ry / 15) + 1.5;
        ell(lx, ly, 4.1, 3.2, (x, y) => {
          const du = (x - lx) / 4.1, dv = (y - ly) / 3.2;
          const d = Math.hypot(du, dv);
          if (d < 0.38) return JEL[3]; // Hollow horseshoe ring!
          return pick(CLV, 0.85 - d * 0.35 - dv * 0.22, x, y, 0.35);
        });
      }

      // Crisp glossy top-left ice-blue/white crescent rim highlight
      for (let a = 3.55; a <= 4.7; a += 0.04) {
        const hx = cx + Math.cos(a) * (rx - 2.8);
        const hy = cy + Math.sin(a) * (ry - 2.4);
        px(hx, hy, W);
        px(hx, hy + 1, JEL[4]);
      }
      ell(cx - rx * 0.42, cy - ry * 0.52, 2.4, 1.5, W);
    }, K, 1);

    // Floating crisp aquarium micro-bubbles rising past the jellyfish
    const bubs = [[10, 44, 0], [56, 36, 16], [52, 56, 30], [15, 22, 38]];
    for (const b of bubs) {
      const bt = (f + b[2]) % P;
      const by = b[1] - Math.floor(bt / 3);
      const bx = b[0] + Math.round(Math.sin(bt * 0.25) * 1.1);
      if (by > 4 && by < 63) {
        part(() => {
          ell(bx, by, 2.1, 2.1, (x, y) => (x < bx && y < by) ? BUB[2] : BUB[1]);
        }, BUB[0], 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_moon_jellyfish_16bit;
},
function(){
const ani_spiny_lobster_16bit = (() => {
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#240c14");
  const W = rgb("#ffffff");
  const SH = [rgb("#4a0e16"), rgb("#7d181e"), rgb("#b82c24"), rgb("#e04f31"), rgb("#ff8547"), rgb("#ffc473")];
  const CR = [rgb("#bfa475"), rgb("#ebd29b"), rgb("#fff2cc")];
  const LEG = [rgb("#591319"), rgb("#96261f"), rgb("#d14d2e"), rgb("#f28b46")];
  const EYE = rgb("#12090e");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bd(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }

  function seg(x0, y0, x1, y1, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      ell(x, y, r, r, c);
    }
  }

  function part(fn, edge, thick) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const e = edge ? (thick || 1) : 0;
    const sy0 = Math.max(1, y0b - e), sy1 = Math.min(N - 2, y1b + e);
    const sx0 = Math.max(1, x0b - e), sx1 = Math.min(N - 2, x1b + e);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const idx = y * N + x;
        if (temp[idx]) { main[idx] = temp[idx]; continue; }
        if (!e) continue;
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - N] || temp[idx + N]) main[idx] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) temp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    const wave1 = Math.sin(ph) * 6.5;
    const wave2 = Math.sin(ph + 1.1) * 5.8;
    const tailFlex = Math.sin(ph * 2) * 1.8;
    const legShift = Math.sin(ph * 2) * 1.0;

    // Two HUGE sweeping iconic armored antennae waving grandly across upper canvas!
    part(() => {
      // Upper/far antenna sweeping up-left then arching right
      for (let i = 0; i <= 44; i++) {
        const t = i / 44;
        const ax = 48 - t * 34 + Math.sin(t * 2.5) * 3;
        const ay = 26 - Math.pow(t, 0.72) * 18 + wave1 * t * t * 0.65;
        const r = 1.9 - t * 1.1;
        ell(ax, ay, Math.max(0.7, r), Math.max(0.7, r), (x, y) => {
          return (i % 4 === 0) ? CR[1] : pick(SH, 0.72 - t * 0.25, x, y, 0.2);
        });
      }
    }, K, 1);

    part(() => {
      // Lower/near hero antenna curving powerfully forward & high!
      for (let i = 0; i <= 48; i++) {
        const t = i / 48;
        const ax = 51 - t * 41;
        const ay = 29 - Math.sin(t * 2.4) * 15 - t * 5 + wave2 * t * t;
        const r = 2.2 - t * 1.3;
        ell(ax, ay, Math.max(0.7, r), Math.max(0.7, r), (x, y) => {
          return (i % 5 === 0) ? SH[5] : pick(SH, 0.78 - t * 0.2, x, y, 0.2);
        });
      }
    }, K, 1);

    // Ornate jointed armored walking legs (far + near pairs)
    const legs = [
      [42, 41, 47, 50, 52 + legShift, 58],
      [35, 43, 39, 53, 42 - legShift, 60],
      [29, 44, 30, 54, 31 + legShift, 60],
      [23, 43, 21, 53, 19 - legShift, 59]
    ];
    for (let i = 0; i < legs.length; i++) {
      const L = legs[i];
      part(() => {
        seg(L[0], L[1], L[2], L[3], (x, y) => pick(LEG, 0.65 - (y - L[1]) * 0.04, x, y, 0.25), 1.9);
        // Cream joint band accent
        ell(L[2], L[3], 1.8, 1.4, CR[1]);
        seg(L[2], L[3], L[4], L[5], (x, y) => pick(LEG, 0.52 - (y - L[3]) * 0.05, x, y, 0.25), 1.4);
        px(L[4], L[5], CR[0]);
      }, K, 1);
    }

    // Grand fanned tail-fin (telson & uropods) flexing gently at left-back!
    part(() => {
      const fanCx = 16, fanCy = 46 + tailFlex;
      const blades = [[-0.55, 11], [-0.18, 12.5], [0.22, 12.5], [0.6, 10.5]];
      for (const b of blades) {
        const ang = Math.PI + b[0] - 0.18 + tailFlex * 0.05;
        const bx = fanCx + Math.cos(ang) * (b[1] * 0.45);
        const by = fanCy + Math.sin(ang) * (b[1] * 0.45);
        ell(bx, by, 5.2, 3.0, (x, y) => {
          const d = Math.hypot(x - fanCx, y - fanCy);
          if (d > b[1] - 2.6) return pick(CR, 0.72 - (y - fanCy) * 0.08, x, y, 0.25);
          return pick(SH, 0.68 - (y - fanCy) * 0.06, x, y, 0.35);
        }, ang);
      }
      // Subtle cream fan dots
      px(12, 46 + tailFlex, CR[2]); px(15, 50 + tailFlex, CR[2]); px(15, 42 + tailFlex, CR[2]);
    }, K, 1);

    // Segmented curving armored abdomen tail plates with cream-gold bands!
    for (let s = 4; s >= 0; s--) {
      const sx = 20 + s * 4.5;
      const sy = 42 - Math.sin(s / 4 * 1.1) * 4.5 + (4 - s) * 0.3 * tailFlex;
      const rx = 5.4 + s * 0.65;
      const ry = 6.2 + s * 0.7;
      part(() => {
        ell(sx, sy, rx, ry, (x, y) => {
          const u = (x - sx) / rx, v = (y - sy) / ry;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const l = 0.22 + 0.8 * Math.max(0, -0.45 * u - 0.55 * v + 0.72 * z);
          // Iconic cream-yellow articulated spot on each spiny lobster tail segment
          if (Math.abs(u - 0.25) < 0.3 && Math.abs(v - 0.45) < 0.28) return pick(CR, 0.8, x, y, 0.2);
          if (Math.abs(u - 0.55) < 0.24 && v < -0.1) return pick(SH, l + 0.15, x, y, 0.2);
          return pick(SH, l, x, y, 0.4);
        }, -0.25);
        // Glossy top shell specular pixel ridge
        px(sx - 1, sy - ry + 2.5, SH[5]);
        px(sx, sy - ry + 2.5, W);
      }, K, 1);
    }

    // Thick armored vermilion cephalothorax (spiny head/chest carapace)
    part(() => {
      ell(45, 34, 11.8, 9.6, (x, y) => {
        const u = (x - 45) / 11.8, v = (y - 34) / 9.6;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.2 + 0.82 * Math.max(0, -0.42 * u - 0.58 * v + 0.72 * z);
        // Subtle cream marbled speckles on spiny carapace
        const speck = ((x * 7 + y * 13) % 29 === 0) && v > -0.2;
        if (speck) return CR[1];
        return pick(SH, l, x, y, 0.45);
      }, -0.18);

      // Spiky dorsal horns & rostral armor crest
      const spines = [[40, 26], [44, 24], [48, 24], [52, 26], [55, 29]];
      for (const sp of spines) {
        px(sp[0], sp[1], CR[1]);
        px(sp[0] + 1, sp[1] - 1, SH[5]);
      }

      // Glossy specular sheen traveling smoothly across lacquered carapace!
      const glX = 41 + Math.round((Math.sin(ph) * 0.5 + 0.5) * 6);
      px(glX, 29, W); px(glX + 1, 29, SH[5]); px(glX - 1, 30, SH[5]);

      // Iconic spiky antennal base & glossy stalked black eyes!
      ell(54, 30, 3.2, 2.6, (x, y) => pick(SH, 0.72 - (y - 28) * 0.12, x, y, 0.25));
      ell(54, 27, 2.1, 2.2, EYE);
      px(53, 26, W);
      ell(58, 30, 1.9, 1.9, EYE);
      px(57, 29, W);
    }, K, 1);

    // Pair of shorter inner forked antennules sensing gently in front
    const aWig = Math.sin(ph * 2) * 1.4;
    seg(56, 34, 62, 33 + aWig, SH[3], 0.5);
    seg(56, 35, 62, 37 - aWig * 0.6, SH[2], 0.5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_spiny_lobster_16bit;
},
function(){
const ani_rainbow_trout_16bit = (() => {
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#16232e");
  const W = rgb("#ffffff");
  const DK = [rgb("#1f3b36"), rgb("#365e54"), rgb("#5d877a"), rgb("#8fb0a5")];
  const SL = [rgb("#6e8b99"), rgb("#9ebac4"), rgb("#cfdfe3"), rgb("#edf6f7"), rgb("#ffffff")];
  const RB = [rgb("#c93e7a"), rgb("#f2689c"), rgb("#ffa6be"), rgb("#c585e8")];
  const FIN = [rgb("#385957"), rgb("#638c84"), rgb("#9ac2b5"), rgb("#e899ac")];
  const EYE_G = [rgb("#b88a28"), rgb("#f2c94c"), rgb("#fff099")];
  const SPOT = rgb("#1c2b29");
  const BUB = [rgb("#3d82ab"), rgb("#9ee2ff"), rgb("#ffffff")];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bd(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }

  function part(fn, edge, thick) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const e = edge ? (thick || 1) : 0;
    const sy0 = Math.max(1, y0b - e), sy1 = Math.min(N - 2, y1b + e);
    const sx0 = Math.max(1, x0b - e), sx1 = Math.min(N - 2, x1b + e);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const idx = y * N + x;
        if (temp[idx]) { main[idx] = temp[idx]; continue; }
        if (!e) continue;
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - N] || temp[idx + N]) main[idx] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) temp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    // Fluid undulating swim motion!
    const swimY = (x) => Math.sin((x - 50) * 0.14 + ph * 2) * (1.2 + Math.max(0, (44 - x) / 30) * 2.4);
    const tailWag = Math.sin(ph * 2) * 3.8;
    const bob = Math.sin(ph) * 1.4;
    const finFlap = Math.sin(ph * 4) * 1.4;

    // Dorsal fin + tiny iconic salmonid adipose fin!
    part(() => {
      const dy0 = swimY(34) + bob;
      poly([[29, 25 + dy0], [34, 15 + dy0], [41, 18 + dy0], [39, 26 + dy0]], (x, y) => {
        const ray = (Math.floor(x) % 2 === 0);
        if (y < 19 + dy0 && ((x * 5 + y * 3) % 7 === 0)) return SPOT;
        return pick(FIN, (ray ? 0.65 : 0.42) - (y - 16) * 0.03, x, y, 0.25);
      });
      // Tiny cute adipose fin near tail peduncle
      const adY = swimY(21) + bob;
      ell(21, 27 + adY, 2.8, 2.1, FIN[1]);
    }, K, 1);

    // Ventral pelvic & anal fins (delicate rosy-edge sheen!)
    part(() => {
      const py0 = swimY(27) + bob;
      poly([[22, 41 + py0], [26, 48 + py0], [30, 46 + py0], [28, 40 + py0]], (x, y) => {
        return pick(FIN, 0.65 + (y > 44 + py0 ? 0.22 : 0), x, y, 0.25);
      });
      const vy0 = swimY(37) + bob;
      poly([[33, 43 + vy0], [37, 50 + vy0], [42, 47 + vy0], [39, 42 + vy0]], (x, y) => {
        return y > 47 + vy0 ? FIN[3] : pick(FIN, 0.62, x, y, 0.25);
      });
    }, K, 1);

    // Broad forked spotted Rainbow Trout tail fin flexing left & right!
    part(() => {
      const tx = 18;
      const ty = 34 + swimY(tx) + bob;
      const wTop = tailWag * 0.65;
      const wBot = tailWag * 0.85;
      poly([
        [20, ty - 4],
        [7, ty - 11 + wTop],
        [10, ty + wTop * 0.4],
        [7, ty + 11 + wBot],
        [20, ty + 4]
      ], (x, y) => {
        const ray = Math.abs(Math.sin((y - ty) * 0.9)) < 0.25;
        const spot = ((x * 7 + Math.round(y) * 11) % 13 === 0) && x < 17;
        if (spot) return SPOT;
        return pick(FIN, ray ? 0.72 : 0.46, x, y, 0.3);
      });
    }, K, 1);

    // Sleek sculpted metallic Rainbow Trout body with rainbow lateral stripe & speckles!
    part(() => {
      for (let x = 16; x <= 57; x++) {
        const t = (x - 16) / 41; // 0 = tail, 1 = snout
        // Classic fusiform streamlined trout silhouette
        const hh = t < 0.14 ? 4.2 + t * 28 : Math.sin(Math.pow((t - 0.05) / 0.95, 0.82) * Math.PI) * 11.2 + (t > 0.88 ? 0 : 1.0);
        const cy = 34 + swimY(x) + bob + (t > 0.7 ? (t - 0.7) * 2.5 : 0);
        for (let y = Math.floor(cy - hh); y <= Math.ceil(cy + hh); y++) {
          const v = (y - cy) / Math.max(1, hh); // -1 dorsal, +1 belly
          const lBase = 0.76 - v * 0.25 - Math.abs(v) * 0.2;
          // Iridescent pink-rose-violet RAINBOW STRIPE along lateral line!
          const stripeCenter = 0.06 + Math.sin(t * 2.5) * 0.05;
          const distS = Math.abs(v - stripeCenter);
          if (distS < 0.28 && t > 0.08 && t < 0.84) {
            const shimmer = Math.sin(t * 8 - ph * 2) * 0.15;
            const colIdx = distS < 0.11 ? (t > 0.65 ? 2 : 1) : (v < stripeCenter ? 3 : 0);
            const rCol = (shimmer > 0.12 && distS < 0.14) ? W : RB[colIdx];
            px(x, y, rCol);
            continue;
          }
          // Olive-steel dorsal back vs gleaming silver-white belly
          if (v < -0.18) {
            // Crisp black dorsal trout speckles!
            const sp = ((x * 13 + y * 7) % 19 === 0) && t > 0.05 && t < 0.78;
            if (sp) { px(x, y, SPOT); continue; }
            px(x, y, pick(DK, 0.55 - (v + 1) * -0.45 + (v < -0.7 ? -0.18 : 0), x, y, 0.45));
          } else {
            px(x, y, pick(SL, lBase + (v > 0.5 ? 0.15 : 0), x, y, 0.45));
          }
        }
      }

      // Glossy top-back stream light specular line
      for (let x = 25; x <= 48; x++) {
        const t = (x - 16) / 41;
        const hh = Math.sin(Math.pow((t - 0.05) / 0.95, 0.82) * Math.PI) * 11.2 + 1.0;
        const cy = 34 + swimY(x) + bob;
        px(x, Math.round(cy - hh * 0.68), SL[3]);
      }

      // Curved gill plate line & crisp smiling trout jaw
      const gy0 = swimY(46) + bob;
      for (let a = -1.1; a <= 1.2; a += 0.12) {
        px(47 - Math.cos(a) * 3.8, 34 + gy0 + Math.sin(a) * 6.8, DK[0]);
      }
      const my0 = swimY(55) + bob;
      px(56, 36 + my0, K); px(55, 36 + my0, K); px(54, 37 + my0, K); px(53, 37 + my0, K);

      // Golden-ringed bright trout eye!
      const ey0 = swimY(51) + bob;
      ell(50.5, 31.8 + ey0, 2.7, 2.7, (x, y) => {
        const d = Math.hypot(x - 50.5, y - (31.8 + ey0));
        if (d < 1.45) return K;
        return pick(EYE_G, 0.72 - (y - (31.8 + ey0)) * 0.2, x, y, 0.2);
      });
      px(49.5, 30.8 + ey0, W);

      // Fluttering rosy-edged pectoral fin
      const pfY = swimY(43) + bob;
      ell(42, 39 + pfY + finFlap * 0.5, 5.2, 2.6, (x, y) => {
        return x < 39 ? FIN[3] : pick(FIN, 0.72 - (y - (39 + pfY)) * 0.1, x, y, 0.25);
      });
    }, K, 1);

    // Sparkling clear stream water bubbles rising behind & above fish
    const bubs = [[14, 24, 0], [11, 18, 18], [58, 22, 30], [24, 14, 40]];
    for (const b of bubs) {
      const bt = (f + b[2]) % P;
      const by = b[1] - Math.floor(bt / 5);
      const bx = b[0] + Math.round(Math.sin(bt * 0.3));
      if (by > 4 && by < 62) {
        const r = b[2] % 2 === 0 ? 2.2 : 1.5;
        part(() => {
          ell(bx, by, r, r, (x, y) => (x <= bx && y <= by) ? BUB[2] : BUB[1]);
        }, BUB[0], 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_rainbow_trout_16bit;
},
function(){
const ani_cabbage_butterfly_16bit = (() => {
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#212233");
  const W = rgb("#ffffff");
  const WG = [rgb("#8e9cb8"), rgb("#c2cde0"), rgb("#e8eef7"), rgb("#fafcff"), rgb("#ffffff")];
  const CR = [rgb("#d9cfa8"), rgb("#f2ebd0"), rgb("#fff9e8")];
  const SP = [rgb("#1f1e2e"), rgb("#36354a"), rgb("#585770")];
  const BD = [rgb("#292b36"), rgb("#454857"), rgb("#6e7382"), rgb("#9da3b0")];
  const PL = [rgb("#ffcf59"), rgb("#fff19e")];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bd(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }

  function part(fn, edge, thick) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const e = edge ? (thick || 1) : 0;
    const sy0 = Math.max(1, y0b - e), sy1 = Math.min(N - 2, y1b + e);
    const sx0 = Math.max(1, x0b - e), sx1 = Math.min(N - 2, x1b + e);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const idx = y * N + x;
        if (temp[idx]) { main[idx] = temp[idx]; continue; }
        if (!e) continue;
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - N] || temp[idx + N]) main[idx] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) temp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function drawWing(side, scaleX, bobY, isFore) {
    // side = -1 (left) or +1 (right)
    const bx = 34, by = (isFore ? 34 : 38) + bobY;
    const rx = (isFore ? 16.0 : 12.2) * scaleX;
    const ry = isFore ? 12.4 : 10.6;
    const ox = bx + side * rx * 0.78;
    const oy = by + (isFore ? -7.2 : 6.8);
    const tilt = side * (isFore ? -0.52 : 0.48);
    part(() => {
      ell(ox, oy, Math.max(3.0, rx * 0.94), ry * 0.86, (x, y) => {
        const dx = (x - bx) * side;
        const dy = y - by;
        const u = dx / Math.max(4, rx * 1.45);
        const v = dy / (ry * 1.25);
        // Classic bold charcoal-black apical corner tip on Cabbage White forewings!
        if (isFore && u > 0.62 && v < -0.58) {
          return pick(SP, 0.45 - v * 0.25, x, y, 0.35);
        }
        // Subtle tiny dark margin tick on hindwing upper edge
        if (!isFore && u > 0.7 && v < -0.05 && v > -0.3) return SP[2];
        // Iconic pair of crisp BLACK POLKA SPOTS on forewing!
        if (isFore) {
          const s1 = Math.pow((u - 0.6) / 0.16, 2) + Math.pow((v + 0.34) / 0.16, 2) < 1;
          const s2 = Math.pow((u - 0.54) / 0.15, 2) + Math.pow((v + 0.04) / 0.14, 2) < 1;
          if (s1 || s2) return pick(SP, 0.3 + Math.abs(v) * 0.2, x, y, 0.2);
        }
        // Soft creamy-butter underside glow near thorax base
        if (u < 0.24) return pick(CR, 0.72 - v * 0.22, x, y, 0.45);
        // Delicate slate-blue radiating wing veins so white wings feel richly 16-bit!
        const ang = Math.atan2(dy, dx);
        const vein = Math.abs(Math.sin(ang * 7.5)) < 0.065;
        if (vein && u > 0.15 && u < 0.88) return WG[1];
        const lum = 0.86 - u * 0.18 - Math.abs(v) * 0.12 + (scaleX < 0.65 ? -0.15 : 0);
        return pick(WG, lum, x, y, 0.4);
      }, tilt);
      // Soft sparkling bright highlight edge
      if (isFore && scaleX > 0.6) {
        px(ox - side * 2, oy - 5, W);
        px(ox - side * 1, oy - 6, W);
      }
    }, K, 1);
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    // Graceful continuous airy butterfly wing-beat cycle (2 full beats per 48f!)
    const flap = Math.sin(ph * 2);
    const scaleX = 0.44 + (flap * 0.5 + 0.5) * 0.58; // 0.44 .. 1.02
    const bobY = Math.round(-Math.cos(ph * 2) * 2.2);

    // Floating spring sunshine pollen specks staying well inside ideal canvas margin!
    const motes = [[14, 22, 0], [54, 21, 16], [16, 49, 28], [52, 47, 38]];
    for (const m of motes) {
      const mt = (f + m[2]) % P;
      const mx = m[0] + Math.round(Math.sin(mt / P * Math.PI * 2) * 1.5);
      const my = m[1] - Math.round(Math.cos(mt / P * Math.PI * 2) * 1.8);
      px(mx, my, PL[mt % 2]);
      if (mt < 18) { px(mx + 1, my, W); px(mx - 1, my, W); px(mx, my - 1, W); px(mx, my + 1, W); }
    }

    // Hindwings drawn behind forewings
    drawWing(-1, scaleX * 0.96, bobY, false);
    drawWing(1, scaleX * 0.96, bobY, false);

    // Forewings sweeping grandly with bold black wingtips & twin black spots
    drawWing(-1, scaleX, bobY, true);
    drawWing(1, scaleX, bobY, true);

    // Delicate curved clubbed antennae reaching gracefully ahead!
    part(() => {
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        const lx = 33 - t * 5.8 - Math.sin(t * 1.8) * 1.4;
        const ly = 23 + bobY - t * 9.5;
        px(lx, ly, BD[0]);
        const rx = 35 + t * 5.8 + Math.sin(t * 1.8) * 1.4;
        px(rx, ly, BD[0]);
      }
      // Little club tips
      ell(26, 13.5 + bobY, 1.4, 1.2, BD[1]);
      ell(42, 13.5 + bobY, 1.4, 1.2, BD[1]);
    }, K, 1);

    // Fuzzy slender olive-charcoal segmented thorax, abdomen & head
    part(() => {
      // Segmented slender abdomen
      ell(34, 42 + bobY, 2.5, 8.6, (x, y) => {
        const seg = (Math.floor(y) % 3 === 0) ? -0.15 : 0;
        return pick(BD, 0.65 - (x - 32) * 0.14 + seg, x, y, 0.35);
      });
      // Soft fuzzy thorax center
      ell(34, 32 + bobY, 3.3, 4.9, (x, y) => {
        const u = (x - 34) / 3.3;
        return pick(BD, 0.72 - u * 0.3, x, y, 0.4);
      });
      // Cute small butterfly head & shiny black eyes
      ell(34, 24.5 + bobY, 2.6, 2.3, (x, y) => pick(BD, 0.65 - (x - 32) * 0.12, x, y, 0.3));
      px(31, 24 + bobY, K); px(37, 24 + bobY, K);
      px(31, 23 + bobY, W); px(37, 23 + bobY, W);
    }, K, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_cabbage_butterfly_16bit;
},
function(){
const ani_sawtooth_stag_16bit = (() => {
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#210c12");
  const W = rgb("#ffffff");
  const SH = [rgb("#380e0e"), rgb("#631814"), rgb("#962b1c"), rgb("#cc4c29"), rgb("#f07f43"), rgb("#ffbe78")];
  const JAW = [rgb("#2e0a0b"), rgb("#591512"), rgb("#8c271a"), rgb("#c44624"), rgb("#ed7e47")];
  const LEG = [rgb("#2b0d0e"), rgb("#571c16"), rgb("#8f3422"), rgb("#c75a36")];
  const EYE = rgb("#12090d");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bd(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }

  function seg(x0, y0, x1, y1, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      ell(x, y, r, r, c);
    }
  }

  function part(fn, edge, thick) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const e = edge ? (thick || 1) : 0;
    const sy0 = Math.max(1, y0b - e), sy1 = Math.min(N - 2, y1b + e);
    const sx0 = Math.max(1, x0b - e), sx1 = Math.min(N - 2, x1b + e);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const idx = y * N + x;
        if (temp[idx]) { main[idx] = temp[idx]; continue; }
        if (!e) continue;
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - N] || temp[idx + N]) main[idx] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) temp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function drawMandible(side, openAng, bodyY) {
    // Iconic dramatically curved "water-buffalo" serrated stag mandible!
    // side = -1 (left) or +1 (right)
    const bx = 34 + side * 7.8;
    const by = 29 + bodyY;
    part(() => {
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        // Classic S-wave sawtooth arch curving outward then sweeping strongly inward at tips!
        const reach = t * 21.5;
        const archOut = Math.sin(t * Math.PI * 1.15) * (6.2 + openAng * 3.8);
        const curveIn = Math.pow(t, 2.2) * (9.5 - openAng * 4.5);
        const x = bx + side * (archOut - curveIn + openAng * 4.0 * t);
        const y = by - reach;
        const thick = 2.5 - t * 1.45;
        ell(x, y, Math.max(0.7, thick), Math.max(0.7, thick), (px0, py0) => {
          const lum = 0.78 - t * 0.22 - (px0 - x) * side * 0.14;
          return pick(JAW, lum, px0, py0, 0.25);
        });
        // Iconic sharp SAWTOOTH serrations lining the inner curve!
        if (i === 6 || i === 10 || i === 14 || i === 18 || i === 22) {
          const toothLen = i === 14 ? 3.2 : 2.1;
          seg(x, y, x - side * toothLen, y + (i > 16 ? 0.5 : -0.6), JAW[1], 0.55);
        }
        // Glossy specular ridge pixel along outer curve
        if (i % 3 === 1 && i < 20) px(x + side * 1.1, y, SH[5]);
      }
    }, K, 1);
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    // Powerful feisty mandible clamp cycle: open wide -> snap shut -> hold -> reopen!
    const raw = Math.sin(ph);
    const clamp = raw > 0.35 ? -0.35 : (raw < -0.4 ? 0.45 : raw * 0.8);
    const rockY = Math.round(clamp < 0 ? -1 : 0);
    const legFlex = Math.round(Math.sin(ph * 2) * 0.9);

    // 6 jointed spiky armored tarsus beetle legs symmetrically splayed outward!
    const legPairs = [
      // Front legs (strong spiked tibiae reaching forward!)
      [25, 34 + rockY, 15, 29 + rockY, 12, 20 + rockY - legFlex],
      [43, 34 + rockY, 53, 29 + rockY, 56, 20 + rockY + legFlex],
      // Middle legs
      [23, 41 + rockY, 12, 41 + rockY, 9, 46 + rockY + legFlex],
      [45, 41 + rockY, 56, 41 + rockY, 59, 46 + rockY - legFlex],
      // Rear strong pushing legs
      [25, 48 + rockY, 15, 53 + rockY, 12, 60 + rockY - legFlex],
      [43, 48 + rockY, 53, 53 + rockY, 56, 60 + rockY + legFlex]
    ];
    for (const L of legPairs) {
      part(() => {
        seg(L[0], L[1], L[2], L[3], (x, y) => pick(LEG, 0.72 - (y - L[1]) * 0.03, x, y, 0.25), 1.8);
        seg(L[2], L[3], L[4], L[5], (x, y) => pick(LEG, 0.56 - (y - L[3]) * 0.04, x, y, 0.25), 1.2);
        // Tiny iconic leg spikes & tarsus claw tip
        px(Math.round((L[2] + L[4]) * 0.5), Math.round((L[3] + L[5]) * 0.5) - 1, LEG[3]);
        px(L[4], L[5], LEG[0]);
      }, K, 1);
    }

    // Little angled elbowed clubbed antennae peeking beside head
    part(() => {
      seg(24, 30 + rockY, 19, 26 + rockY, LEG[1], 0.55);
      seg(19, 26 + rockY, 17, 22 + rockY, LEG[2], 0.55);
      seg(44, 30 + rockY, 49, 26 + rockY, LEG[1], 0.55);
      seg(49, 26 + rockY, 51, 22 + rockY, LEG[2], 0.55);
    }, K, 1);

    // Glossy domed oval chestnut wing-covers (elytra)
    part(() => {
      ell(34, 48 + rockY, 11.4, 13.8, (x, y) => {
        const u = (x - 34) / 11.4, v = (y - (48 + rockY)) / 13.8;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        let l = 0.16 + 0.84 * Math.max(0, -0.45 * u - 0.52 * v + 0.72 * z);
        // Crisp dark center seam separating left & right wing covers!
        if (Math.abs(x - 34) < 0.7 && y > 39 + rockY) return SH[0];
        return pick(SH, l, x, y, 0.4);
      });
      // Dramatic razor-sharp lacquered beetle specular reflection arcs!
      const glShift = Math.round(Math.sin(ph) * 0.8);
      for (let i = 0; i <= 10; i++) {
        const y = 41 + rockY + i;
        const x = 28 + Math.round(Math.sin(i / 10 * Math.PI) * -1.4) + glShift;
        px(x, y, i < 4 ? W : SH[5]);
        if (i >= 1 && i <= 5) px(x + 1, y, SH[5]);
      }
      px(38, 43 + rockY, SH[5]); px(39, 44 + rockY, SH[4]);
    }, K, 1);

    // Broad armored pronotum (chest shield plate)
    part(() => {
      ell(34, 36.5 + rockY, 12.2, 6.2, (x, y) => {
        const u = (x - 34) / 12.2, v = (y - (36.5 + rockY)) / 6.2;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.18 + 0.82 * Math.max(0, -0.42 * u - 0.55 * v + 0.72 * z);
        return pick(SH, l, x, y, 0.4);
      });
      // Subtle glossy highlight band across upper shield edge
      for (let x = 26; x <= 38; x++) px(x, 33 + rockY, x < 31 ? W : SH[5]);
    }, K, 1);

    // Fierce wide stag head with shiny bead eyes tucked flanking jaws
    part(() => {
      ell(34, 30.5 + rockY, 9.6, 5.0, (x, y) => {
        const u = (x - 34) / 9.6, v = (y - (30.5 + rockY)) / 5.0;
        return pick(SH, 0.72 - u * 0.25 - v * 0.35, x, y, 0.35);
      });
      ell(25, 31 + rockY, 1.8, 1.9, EYE); px(24.5, 30.3 + rockY, W);
      ell(43, 31 + rockY, 1.8, 1.9, EYE); px(42.5, 30.3 + rockY, W);
    }, K, 1);

    // Mighty curved serrated water-buffalo mandibles (大アゴ) clamping & opening!
    drawMandible(-1, clamp, rockY);
    drawMandible(1, clamp, rockY);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_sawtooth_stag_16bit;
}
]);
