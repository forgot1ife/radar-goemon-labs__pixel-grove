window.pixelBatch("9561-16bit",[
function(){
const terr_frozen_lake_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >>> 16) & 255)) >>> 0;
    }
    return v;
  }
  const K = rgb("#251728");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = typeof v === "number" ? v : rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const ROCK = ["#2c354c", "#42506d", "#5d7190", "#7c94b4"];
  const SNOW = ["#9eb8d6", "#cadcf0", "#e6f2fc", "#ffffff"];
  const ICE = ["#2c6fa4", "#4898c8", "#6cc4e8", "#9ee2f8", "#d4f6ff", "#ffffff"];
  const PINE = ["#1b434d", "#2c6b6e", "#46948c", "#d8eeff", "#ffffff"];

  function outerDist(x, y) {
    const dx = (x - 34) / 28, dy = (y - 35) / 18;
    const warp = Math.sin(x * 0.22 + 0.5) * 0.045 + Math.cos(y * 0.28 - 0.4) * 0.04;
    return dx * dx + dy * dy + warp;
  }
  function lakeDist(x, y) {
    const dx = (x - 35) / 18.5, dy = (y - 36.5) / 10.6;
    const warp = Math.sin(x * 0.34 - 0.8) * 0.09 + Math.cos(y * 0.45 + 1.1) * 0.07;
    return dx * dx + dy * dy + warp;
  }

  function pine(bx, by, h) {
    part(() => {
      px(bx, by, "#4a3022"); px(bx, by - 1, "#4a3022");
      for (let k = 0; k < h; k++) {
        const y = by - 2 - k;
        const tier = (k % 3 === 0) ? 1 : 0;
        const w = Math.max(0, Math.floor((h - k) * 0.42) + tier);
        for (let i = -w; i <= w; i++) {
          const isSnow = (k >= h - 2 || (i <= -w + 1 && tier) || (i >= w - 1 && tier && k > 2) || (k % 3 === 2 && Math.abs(i) <= w - 1));
          let col = isSnow ? (i < 0 ? PINE[4] : PINE[3]) : (i < 0 ? PINE[2] : i === w ? PINE[0] : PINE[1]);
          px(bx + i, y, col);
        }
      }
      px(bx, by - 2 - h, PINE[4]);
    }, K);
  }

  function stone(cx, cy, rx, ry) {
    part(() => {
      for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          if (u * u + v * v <= 1) {
            px(x, y, v < -0.25 ? SNOW[3] : pick(ROCK, 0.58 - u * 0.35 - v * 0.4, x, y, 0.35));
          }
        }
      }
    }, K);
  }

  function art(t) {
    const sweep = -14 + (t / 48) * 92;

    part(() => {
      for (let y = 16; y <= 55; y++) {
        for (let x = 5; x <= 63; x++) {
          if (outerDist(x, y) <= 1.0) {
            for (let d = 1; d <= 12; d++) {
              const sy = y + d;
              if (sy > 62) break;
              if (outerDist(x, sy) > 1.0) {
                const band = Math.sin(x * 0.38) * 1.1;
                let col;
                if (d < 3.2 + band * 0.45) col = d < 1.8 ? SNOW[1] : SNOW[0];
                else col = pick(ROCK, 0.85 - (d - 3) / 11 - (x > 38 ? 0.14 : 0) + (((x + sy * 2) % 7 === 0) ? -0.14 : 0), x, sy, 0.45);
                px(x, sy, col);
              }
            }
          }
        }
      }
      for (let y = 15; y <= 55; y++) {
        for (let x = 5; x <= 63; x++) {
          const od = outerDist(x, y);
          if (od > 1.0) continue;
          const ld = lakeDist(x, y);
          if (ld <= 1.0) {
            const topEdge = lakeDist(x, y - 2.1) > 1.0;
            const bankWall = lakeDist(x, y - 1.1) > 1.0;
            if (bankWall) {
              px(x, y, x % 3 === 0 ? ROCK[2] : SNOW[0]);
            } else if (topEdge) {
              px(x, y, ICE[0]);
            } else {
              const depth = Math.max(0, 1 - ld);
              const l = 0.25 + depth * 0.42 - (y - 36) * 0.015 - (x - 35) * 0.008;
              let col = pick(ICE.slice(0, 5), l, x, y, 0.45);
              const diag = x + y * 0.72 - sweep;
              if ((diag > -2.6 && diag < 1.0) || (diag > 6.5 && diag < 8.1)) {
                col = diag > -1.0 && diag < 0.3 ? ICE[5] : ICE[4];
              }
              px(x, y, col);
            }
          } else {
            const rim = outerDist(x, y + 1.4) > 1.0;
            const lip = lakeDist(x, y + 1.3) <= 1.0;
            const l = 0.85 - (y - 18) * 0.015 - (x - 20) * 0.006 + (lip ? 0.22 : 0) - (rim ? 0.38 : 0);
            let col = pick(SNOW, l, x, y, 0.45);
            if (rim && y > 38) col = SNOW[0];
            if (lip) col = SNOW[3];
            px(x, y, col);
          }
        }
      }

      const cracks = [
        [24, 34, 31, 37], [31, 37, 36, 33], [31, 37, 29, 43],
        [36, 33, 45, 35], [45, 35, 49, 39], [36, 33, 39, 29]
      ];
      for (const [x0, y0, x1, y1] of cracks) {
        line(x0, y0, x1, y1, "#dff8ff");
        line(x0, y0 + 1, x1, y1 + 1, "#2a76a8");
      }
      for (let x = 22; x <= 48; x++) {
        for (let y = 27; y <= 46; y++) {
          if (lakeDist(x, y) <= 0.88) {
            const diag = x + y * 0.72 - sweep;
            if (diag > -0.7 && diag < 0.5) px(x, y, "#ffffff");
          }
        }
      }
      for (const [sx, sy] of [[15, 29], [19, 46], [51, 39], [46, 26], [30, 50]]) {
        px(sx, sy, SNOW[0]); px(sx + 1, sy, SNOW[3]);
      }
    }, K);

    stone(15, 27, 3.2, 2.1);
    stone(53, 33, 2.8, 1.9);
    pine(21, 21, 9);
    pine(49, 23, 10);
    pine(54, 27, 7);

    const glints = [[27, 34, 6], [42, 36, 20], [34, 41, 34], [24, 24, 12], [50, 44, 40]];
    for (const [gx, gy, at] of glints) {
      const d = (t - at + 48) % 48;
      if (d < 6) {
        const r = d < 3 ? d : 5 - d;
        px(gx, gy, "#ffffff");
        if (r >= 1) {
          px(gx - 1, gy, "#d4f6ff"); px(gx + 1, gy, "#d4f6ff");
          px(gx, gy - 1, "#d4f6ff"); px(gx, gy + 1, "#d4f6ff");
        }
        if (r >= 2) {
          px(gx - 2, gy, "#9ee2f8"); px(gx + 2, gy, "#9ee2f8");
          px(gx, gy - 2, "#9ee2f8"); px(gx, gy + 2, "#9ee2f8");
        }
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_frozen_lake_16bit;
},
function(){
const terr_flower_meadow_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >>> 16) & 255)) >>> 0;
    }
    return v;
  }
  const K = rgb("#251728");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = typeof v === "number" ? v : rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const GRASS = ["#1f5c30", "#328638", "#5ab844", "#8cd856", "#c6f076"];
  const SOIL = ["#3b2218", "#5c3622", "#845032", "#aa6d44"];
  const PEBBLE = ["#635854", "#8b7f78", "#b4a8a0"];

  const flowers = [
    [16, 31, "R", 0], [21, 26, "Y", 1], [27, 23, "W", 2], [33, 22, "P", 3],
    [40, 23, "R", 4], [47, 26, "Y", 5], [53, 31, "P", 6], [19, 36, "W", 7],
    [25, 31, "P", 8], [31, 28, "R", 9], [37, 29, "Y", 10], [43, 31, "W", 11],
    [49, 36, "R", 12], [14, 41, "Y", 13], [22, 42, "R", 14], [29, 36, "W", 15],
    [35, 35, "P", 16], [42, 37, "Y", 17], [51, 42, "W", 18], [56, 37, "Y", 19],
    [18, 47, "P", 20], [26, 46, "Y", 21], [34, 42, "R", 22], [40, 44, "P", 23],
    [47, 46, "R", 24], [30, 50, "W", 25], [38, 49, "Y", 26], [24, 38, "Y", 27],
    [45, 29, "P", 28], [34, 26, "W", 29]
  ];
  const FC = {
    R: ["#b82838", "#f44854", "#ff8e96", "#ffe45c"],
    Y: ["#c88412", "#f6c226", "#fff078", "#8f4e18"],
    W: ["#b8cae0", "#ffffff", "#ffffff", "#ffb82e"],
    P: ["#b83d78", "#f876aa", "#ffc4dc", "#ffe868"]
  };

  function slabDist(x, y) {
    const dx = (x - 34) / 28, dy = (y - 36) / 18;
    const warp = Math.sin(x * 0.25 - 0.3) * 0.045 + Math.cos(y * 0.31 + 0.2) * 0.04;
    return dx * dx + dy * dy + warp;
  }

  function blossom(x, y, kind, sway) {
    const col = FC[kind];
    const sx = Math.round(x + sway);
    px(x, y + 1, GRASS[0]);
    px(sx, y, GRASS[1]);
    px(sx, y - 1, col[3]);
    px(sx - 1, y - 1, col[1]);
    px(sx + 1, y - 1, col[1]);
    px(sx, y - 2, col[2]);
    px(sx, y, col[0]);
    if (kind === "R" || kind === "P") {
      px(sx - 1, y - 2, col[1]);
      px(sx + 1, y - 2, col[1]);
    } else if (kind === "W") {
      px(sx - 1, y - 2, col[0]);
      px(sx + 1, y - 2, col[0]);
    } else {
      px(sx - 1, y, col[0]);
      px(sx + 1, y, col[0]);
    }
  }

  function butterfly(cx, cy, wing, bodyCol, wingCol, hiCol) {
    part(() => {
      px(cx, cy, bodyCol); px(cx, cy + 1, bodyCol);
      const lift = wing > 0 ? -1 : 1;
      px(cx - 1, cy + lift, wingCol); px(cx - 2, cy + lift, hiCol);
      px(cx - 1, cy + 1, wingCol);
      px(cx + 1, cy + lift, wingCol); px(cx + 2, cy + lift, hiCol);
      px(cx + 1, cy + 1, wingCol);
    }, K);
  }

  function art(t) {
    const a = t * TAU / 48;

    part(() => {
      for (let y = 17; y <= 55; y++) {
        for (let x = 5; x <= 63; x++) {
          if (slabDist(x, y) <= 1.0) {
            for (let d = 1; d <= 11; d++) {
              const sy = y + d;
              if (sy > 62) break;
              if (slabDist(x, sy) > 1.0) {
                const drip = Math.sin(x * 0.55) * 1.4 + Math.cos(x * 0.95) * 0.6;
                if (d < 3.1 + drip * 0.65) {
                  px(x, sy, d < 2.0 ? GRASS[2] : GRASS[1]);
                } else {
                  let col = pick(SOIL, 0.85 - (d - 3) / 10 - (x > 36 ? 0.14 : 0), x, sy, 0.5);
                  if (((x * 5 + sy * 11) % 23 === 0) && d > 5) col = PEBBLE[(x + sy) % 3];
                  px(x, sy, col);
                }
              }
            }
          }
        }
      }

      for (let y = 16; y <= 55; y++) {
        for (let x = 5; x <= 63; x++) {
          const sd = slabDist(x, y);
          if (sd > 1.0) continue;
          const hill = Math.sin((x - 12) * 0.11) * 0.12 + Math.cos((y - 24) * 0.16) * 0.1;
          const wave = Math.sin(a - x * 0.11 + y * 0.05) * 0.08;
          const rim = slabDist(x, y + 1.4) > 1.0;
          const l = 0.56 - (y - 28) * 0.012 + hill + wave - (rim ? 0.25 : 0);
          px(x, y, pick(GRASS, l, x, y, 0.5));
        }
      }

      // Soft grass blade tufts swaying subtly with the breeze
      for (let i = 0; i < 18; i++) {
        const gx = 13 + (i * 17) % 42;
        const gy = 25 + (i * 11) % 24;
        if (slabDist(gx, gy) > 0.82) continue;
        const sw = Math.round(Math.sin(a - gx * 0.14) * 0.85);
        px(gx, gy, GRASS[0]);
        px(gx + sw, gy - 1, GRASS[3]);
        px(gx + sw + (i % 2 ? 1 : -1), gy - 2, GRASS[4]);
      }

      for (const [fx, fy, kind, idx] of flowers) {
        const sw = Math.sin(a - fx * 0.12 + idx * 0.18) * 1.1;
        blossom(fx, fy, kind, sw);
      }
    }, K);

    // Two cheerful fluttering butterflies above the meadow
    const b1x = 24 + Math.cos(a) * 6;
    const b1y = 18 + Math.sin(a * 2) * 2.5;
    butterfly(Math.round(b1x), Math.round(b1y), Math.sin(t * TAU / 8), "#3c2838", "#fff068", "#ffffff");

    const b2x = 45 + Math.sin(a + 1.2) * 5;
    const b2y = 20 + Math.cos(a * 2 + 0.8) * 2.2;
    butterfly(Math.round(b2x), Math.round(b2y), Math.cos(t * TAU / 8), "#482638", "#ff9ac4", "#ffffff");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_flower_meadow_16bit;
},
function(){
const terr_wooden_fence_farm_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >>> 16) & 255)) >>> 0;
    }
    return v;
  }
  const K = rgb("#251728");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = typeof v === "number" ? v : rgb(v);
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
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const GRASS = ["#215d2f", "#38903c", "#64c042", "#96de58", "#cbf076"];
  const SOIL = ["#3c2216", "#603824", "#8a5434", "#b27248"];
  const DIRT = ["#6b472c", "#946842", "#be8e5e", "#dcae7a"];
  const FENCE = ["#8898b0", "#c2cee0", "#e6eef8", "#ffffff"];
  const HAY = ["#6e3e12", "#a2681a", "#d89e2c", "#f6ce52", "#fff09e"];

  function slabDist(x, y) {
    const dx = (x - 34) / 28, dy = (y - 38) / 16.5;
    const warp = Math.sin(x * 0.24 + 0.7) * 0.035 + Math.cos(y * 0.34) * 0.035;
    return dx * dx + dy * dy + warp;
  }

  function rail(x0, y0, x1, y1) {
    line(x0, y0, x1, y1, FENCE[3]);
    line(x0, y0 + 1, x1, y1 + 1, FENCE[2]);
    line(x0, y0 + 2, x1, y1 + 2, FENCE[0]);
  }
  function post(x, y, h) {
    rect(x - 1, y - h, 3, h + 1, FENCE[2]);
    rect(x - 1, y - h, 1, h + 1, FENCE[3]);
    rect(x + 1, y - h, 1, h + 1, FENCE[0]);
    px(x - 1, y - h - 1, FENCE[2]); px(x, y - h - 1, FENCE[3]); px(x + 1, y - h - 1, FENCE[1]);
    px(x, y - h + 3, "#6d7890");
    px(x, y - h + 7, "#6d7890");
  }

  function hayRoll(cx, cy, sheen) {
    part(() => {
      // Cast shadow on pasture
      oval(cx + 2, cy + 5, 8.5, 3.2, "#245c30");
      // Cylindrical body
      for (let x = cx - 4; x <= cx + 8; x++) {
        for (let y = cy - 6; y <= cy + 6; y++) {
          const v = (y - cy) / 6.2;
          if (Math.abs(v) > 1) continue;
          const u = (x - (cx - 4)) / 12;
          const edgeBend = Math.sqrt(Math.max(0, 1 - v * v));
          if (x > cx + 4 + edgeBend * 3.8) continue;
          const band = (x === cx - 1 || x === cx + 3);
          const ridge = Math.sin(y * 1.45 + x * 0.35) * 0.14;
          const gleam = Math.max(0, 1 - Math.abs(x - sheen) / 2.6) * 0.3;
          let col = band ? HAY[0] : pick(HAY, 0.56 - v * 0.42 + ridge - u * 0.08 + gleam, x, y, 0.42);
          px(x, y, col);
        }
      }
      // Spiral cut end face
      oval(cx - 4, cy, 4.6, 5.9, (x, y) => {
        const dx = (x - (cx - 4)) / 4.6, dy = (y - cy) / 5.9;
        const r = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const spiral = Math.sin(r * 13 + ang) * 0.25;
        return pick(HAY, 0.48 - dy * 0.28 + spiral, x, y, 0.35);
      });
      px(cx - 4, cy, HAY[0]);
      // Stray hay wisps
      px(cx + 8, cy + 5, HAY[3]); px(cx + 9, cy + 6, HAY[2]);
      px(cx - 8, cy + 6, HAY[3]); px(cx - 9, cy + 5, HAY[2]);
    }, K);
  }

  function art(t) {
    const a = t * TAU / 48;
    const sheen = 38 + ((t % 48) / 48) * 18;

    part(() => {
      // Soil cutaway slab
      for (let y = 21; y <= 55; y++) {
        for (let x = 5; x <= 63; x++) {
          if (slabDist(x, y) <= 1.0) {
            for (let d = 1; d <= 10; d++) {
              const sy = y + d;
              if (sy > 62) break;
              if (slabDist(x, sy) > 1.0) {
                const drip = Math.sin(x * 0.52 + 0.3) * 1.4;
                if (d < 3.0 + drip * 0.6) px(x, sy, d < 1.9 ? GRASS[2] : GRASS[1]);
                else px(x, sy, pick(SOIL, 0.85 - (d - 2.5) / 9 - (x > 36 ? 0.14 : 0), x, sy, 0.48));
              }
            }
          }
        }
      }
      // Top pasture turf + warm dirt corner path
      for (let y = 20; y <= 55; y++) {
        for (let x = 5; x <= 63; x++) {
          if (slabDist(x, y) > 1.0) continue;
          const rim = slabDist(x, y + 1.4) > 1.0;
          const path = Math.abs((x - 16) * 0.4 + (y - 52) * 0.9) < 3.8 && x < 44 && y > 40;
          if (path) {
            px(x, y, pick(DIRT, 0.62 - (y - 44) * 0.02, x, y, 0.45));
          } else {
            const stripe = ((x + y) % 10 < 5) ? 0.06 : -0.04;
            const wave = Math.sin(a - x * 0.12) * 0.07;
            px(x, y, pick(GRASS, 0.58 - (y - 30) * 0.012 + stripe + wave - (rim ? 0.24 : 0), x, y, 0.48));
          }
        }
      }
      // Fence ground shadow
      line(15, 34, 34, 27, GRASS[0]);
      line(34, 27, 54, 33, GRASS[0]);
      line(14, 35, 14, 43, GRASS[0]);
    }, K);

    // White wooden back fence wrapping the pasture
    part(() => {
      rail(14, 26, 26, 21); rail(14, 30, 26, 25);
      rail(26, 21, 39, 21); rail(26, 25, 39, 25);
      rail(39, 21, 52, 26); rail(39, 25, 52, 29);
      post(14, 33, 10);
      post(26, 28, 10);
      post(39, 28, 10);
      post(52, 33, 10);
    }, K);

    // Animated swaying pasture grass blades
    for (let i = 0; i < 16; i++) {
      const gx = 16 + (i * 13) % 36;
      const gy = 32 + (i * 9) % 18;
      if (slabDist(gx, gy) > 0.78) continue;
      if (gx > 39 && gx < 54 && gy > 34 && gy < 46) continue;
      const sw = Math.round(Math.sin(a - gx * 0.15) * 0.9);
      px(gx, gy, GRASS[0]);
      px(gx + sw, gy - 1, GRASS[3]);
      px(gx + sw + (i % 2 ? 1 : 0), gy - 2, GRASS[4]);
    }

    // Little daisies along the fence line
    for (const [dx, dy, c] of [[21, 31, "#ffffff"], [31, 30, "#ffe45c"], [17, 36, "#ffffff"], [36, 33, "#ff9ac4"]]) {
      const sw = Math.round(Math.sin(a - dx * 0.16) * 0.6);
      px(dx + sw, dy, c); px(dx + sw, dy + 1, GRASS[1]);
    }

    // Golden cylindrical hay roll beside the right fence
    hayRoll(45, 38, sheen);

    // Foreground left wooden corner fence section
    part(() => {
      rail(10, 36, 24, 41); rail(10, 40, 24, 45);
      post(10, 43, 9);
      post(24, 48, 9);
    }, K);

    // Warm sun sparkle floating near the hay roll
    const sp = (t + 12) % 48;
    if (sp < 7) {
      const sx = 47, sy = 31;
      px(sx, sy, "#ffffff");
      if (sp >= 1 && sp <= 5) {
        px(sx - 1, sy, "#fff09e"); px(sx + 1, sy, "#fff09e");
        px(sx, sy - 1, "#fff09e"); px(sx, sy + 1, "#fff09e");
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_wooden_fence_farm_16bit;
},
function(){
const terr_island_palm_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >>> 16) & 255)) >>> 0;
    }
    return v;
  }
  const K = rgb("#251728");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = typeof v === "number" ? v : rgb(v);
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
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const SEA = ["#104068", "#1a6c9c", "#2ca0cc", "#5ad4e6", "#d8f8ff", "#ffffff"];
  const SAND = ["#986228", "#cc9244", "#f0c86c", "#fbe49e", "#fff6cf"];
  const TRUNK = ["#4a2614", "#7c4624", "#ae6e3c", "#d4945a"];
  const LEAF = ["#144e2e", "#26823c", "#54b842", "#94e058", "#c8f882"];
  const GOLD = ["#885012", "#c8861e", "#f6c638", "#fff096"];
  const CHEST = ["#4a1e16", "#8c3820", "#c45628"];

  function seaDist(x, y) {
    const dx = (x - 34) / 28, dy = (y - 43) / 13.5;
    return dx * dx + dy * dy;
  }
  function sandDist(x, y) {
    const dx = (x - 34) / 16.5, dy = (y - 41.5) / 7.8;
    const warp = Math.sin(x * 0.35 + 0.6) * 0.05;
    return dx * dx + dy * dy + warp;
  }

  function frond(x0, y0, ang, len, droop, sw) {
    const steps = Math.round(len);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const fx = x0 + Math.cos(ang + sw * u * 0.14) * len * u;
      const fy = y0 + Math.sin(ang + sw * u * 0.14) * len * u * 0.72 + droop * u * u;
      const half = Math.max(0.5, Math.sin(u * Math.PI) * 3.1);
      for (let d = -Math.ceil(half); d <= Math.ceil(half); d++) {
        const pxX = fx - Math.sin(ang) * d * 0.55;
        const pxY = fy + Math.cos(ang) * d * 0.75;
        if (Math.abs(d) > half) continue;
        let col = d < 0 ? (u < 0.7 ? LEAF[3] : LEAF[2]) : d === 0 ? LEAF[4] : (d > half - 1 ? LEAF[0] : LEAF[1]);
        if (u > 0.86) col = LEAF[1];
        px(pxX, pxY, col);
      }
    }
  }

  function chest(x, y, glint) {
    part(() => {
      rect(x, y + 3, 9, 5, (cx, cy) => cx === x + 8 ? CHEST[0] : CHEST[1]);
      rect(x, y, 9, 3, (cx, cy) => cy === y ? CHEST[2] : CHEST[1]);
      rect(x + 1, y, 7, 1, GOLD[2]);
      rect(x, y + 3, 9, 1, GOLD[1]);
      rect(x + 1, y, 1, 8, GOLD[2]);
      rect(x + 7, y, 1, 8, GOLD[1]);
      rect(x + 3, y + 2, 3, 3, GOLD[2]);
      px(x + 4, y + 3, K);
      px(x + 4, y + 2, GOLD[3]);
      if (glint) {
        px(x + 2, y + 1, "#ffffff");
        px(x + 1, y + 1, GOLD[3]); px(x + 3, y + 1, GOLD[3]);
        px(x + 2, y, GOLD[3]); px(x + 2, y + 2, GOLD[3]);
      }
    }, K);
  }

  function art(t) {
    const a = t * TAU / 48;
    const sway = Math.sin(a) * 1.15;
    const rip = (t / 48) * 1.0;

    // Circular floating sea disk & cutaway ocean wall
    part(() => {
      for (let y = 30; y <= 57; y++) {
        for (let x = 5; x <= 63; x++) {
          if (seaDist(x, y) <= 1.0) {
            for (let d = 1; d <= 5; d++) {
              const sy = y + d;
              if (sy > 62) break;
              if (seaDist(x, sy) > 1.0) {
                px(x, sy, d < 3 ? SEA[1] : SEA[0]);
              }
            }
          }
        }
      }
      for (let y = 29; y <= 57; y++) {
        for (let x = 5; x <= 63; x++) {
          const d = seaDist(x, y);
          if (d > 1.0) continue;
          const sd = sandDist(x, y);
          if (sd <= 1.0) {
            const mound = Math.max(0, 1 - sd);
            const wet = sd > 0.82;
            const l = wet ? 0.2 : 0.45 + mound * 0.55 - (y - 40) * 0.025;
            px(x, y, pick(SAND, l, x, y, 0.45));
          } else {
            const rNorm = Math.sqrt(sd);
            let col = pick(SEA.slice(0, 4), 0.72 - (d * 0.58) + Math.sin(x * 0.35 + a) * 0.06, x, y, 0.45);
            // Expanding concentric white wave rings
            const w1 = ((rNorm - 1.05 - rip * 0.55) % 0.55 + 0.55) % 0.55;
            if (w1 < 0.075 && sd > 1.06 && d < 0.92) col = SEA[5];
            else if (w1 < 0.13 && sd > 1.06 && d < 0.94) col = SEA[4];
            if (sd <= 1.12) col = SEA[5];
            px(x, y, col);
          }
        }
      }
      // Subtle sandy mound rise
      oval(33, 39, 12.5, 4.5, (x, y) => pick(SAND, 0.75 - (y - 35) * 0.06 - (x - 30) * 0.015, x, y, 0.4));
      // Starfish shell accent
      px(23, 44, "#f46458"); px(22, 44, "#ff927c"); px(24, 44, "#f46458"); px(23, 43, "#ff927c");
      // Palm tree cast shadow on sand
      oval(34, 40, 6.2, 2.2, SAND[1]);
    }, K);

    // Little treasure chest resting on the right sand shore
    chest(39, 36, t >= 10 && t < 18);

    // Curved coconut palm trunk
    const crownX = 32 + Math.round(sway * 1.1);
    const crownY = 18;
    part(() => {
      for (let i = 0; i <= 22; i++) {
        const u = i / 22;
        const cx = 31 - Math.sin(u * 2.1) * 5 + u * 6 + sway * u * u;
        const cy = 40 - u * 22;
        const r = 2.7 - u * 1.05;
        const band = (i % 3 === 0) ? -0.18 : 0.08;
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const l = 0.55 - dx / (r * 2) * 0.65 + band;
          px(cx + dx, cy, pick(TRUNK, l, Math.round(cx + dx), Math.round(cy), 0.25));
        }
      }
    }, K);

    // Lush radiating palm fronds gently swaying
    part(() => {
      frond(crownX, crownY, -2.55, 16, 6, sway);
      frond(crownX, crownY, -1.9, 12, 3, sway);
      frond(crownX, crownY, -0.75, 14, 4, sway);
      frond(crownX, crownY, -0.15, 16, 7, sway);
      frond(crownX, crownY, 2.95, 14, 7.5, sway);
      frond(crownX, crownY, 0.45, 12, 6, sway);
      // Coconuts tucked under the fronds
      for (const [ox, oy] of [[-2, 1], [1.8, 1.5], [0, 3]]) {
        oval(crownX + ox, crownY + oy, 1.7, 1.7, (x, y) => (x < crownX + ox && y < crownY + oy) ? "#9c5c2e" : "#4a2414");
      }
    }, K);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_island_palm_16bit;
},
function(){
const bg_morning_sunrise_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const X0 = 5, Y0 = 7, W = 58, H = 54, R = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const cache = {};

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >>> 16) & 255)) >>> 0;
    }
    return v;
  }
  const K = rgb("#251728");

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * N + (X0 + i)] = 1;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = y * N + x;
    if (!mask[i]) return;
    main[i] = typeof c === "number" ? c : rgb(c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.65) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function frameBorder() {
    for (let y = Y0 - 1; y <= Y0 + H; y++) {
      for (let x = X0 - 1; x <= X0 + W; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) main[i] = K;
      }
    }
  }

  const SKY = ["#8e7ec0", "#c28cb8", "#ec98ac", "#ffae92", "#ffd27e", "#ffefa8"];
  const HILL_FAR = ["#7e6292", "#a27aa2", "#c890a8"];
  const HILL_MID = ["#3f6654", "#628e64", "#a8be6c", "#e8d67e"];
  const HILL_FG = ["#1f4e3c", "#34784a", "#66ac52", "#b8d664"];
  const CLOUD = ["#c88ea8", "#f6c2b8", "#fff0cf"];

  function drawCloud(cx, cy, s) {
    const puffs = [[-4.5 * s, 0.8 * s, 3.2 * s, 2.2 * s], [0, -0.6 * s, 4.4 * s, 3.0 * s], [4.6 * s, 1.0 * s, 3.4 * s, 2.1 * s]];
    for (const [ox, oy, rx, ry] of puffs) oval(cx + ox, cy + oy + 0.9, rx, ry, CLOUD[0]);
    for (const [ox, oy, rx, ry] of puffs) oval(cx + ox, cy + oy, rx * 0.96, ry * 0.92, CLOUD[1]);
    for (const [ox, oy, rx, ry] of puffs) oval(cx + ox, cy + oy - 0.8, rx * 0.78, ry * 0.56, CLOUD[2]);
  }

  function art(t) {
    const a = t * TAU / 48;
    const sunX = 34, sunY = 41;
    const raySpin = a * 0.5;
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);

    // Dawn gradient sky with gently radiating sunbeams
    for (let y = Y0; y < 48; y++) {
      for (let x = X0; x < X0 + W; x++) {
        const dy = y - sunY, dx = x - sunX;
        const dist = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const rayWave = Math.sin(ang * 10 - raySpin);
        const rayBoost = (rayWave > 0.35 && dist > 9 && dist < 38 + pulse * 10) ? 0.14 * (1 - dist / 52) : 0;
        const glow = Math.max(0, 1 - dist / 28) * 0.28;
        const l = (y - Y0) / 36 + glow + rayBoost;
        px(x, y, pick(SKY, l, x, y, 0.72));
      }
    }

    // Soft drifting pink-and-gold morning clouds
    const c1 = X0 + ((12 + t * 0.48) % (W + 20)) - 10;
    const c2 = X0 + ((44 + t * 0.32) % (W + 20)) - 10;
    const c3 = X0 + ((26 + t * 0.22) % (W + 20)) - 10;
    drawCloud(c1, 18, 1.0);
    drawCloud(c2, 23, 0.85);
    drawCloud(c3, 13, 0.65);

    // Rising glowing morning sun
    const sr = 9.2 + pulse * 0.4;
    oval(sunX, sunY, sr + 3.2, sr + 3.2, "#ffe692");
    oval(sunX, sunY, sr + 1.3, sr + 1.3, "#fff4b8");
    oval(sunX, sunY, sr, sr, "#fffef0");

    // Two distant soaring birds
    for (let i = 0; i < 2; i++) {
      const bx = Math.round(X0 + ((18 + i * 22 + t * 0.6) % (W - 4)));
      const by = Math.round(27 + i * 3 + Math.sin(a * 2 + i) * 1.4);
      const wing = Math.sin(a * 4 + i * 2) > 0 ? -1 : 0;
      px(bx, by, "#5c3c5c");
      px(bx - 1, by + wing, "#5c3c5c");
      px(bx + 1, by + wing, "#5c3c5c");
    }

    // Distant hazy violet-rose hills
    for (let x = X0; x < X0 + W; x++) {
      const hY = 41 - Math.sin((x - 10) * 0.11) * 4.5 - Math.cos(x * 0.22) * 1.2;
      for (let y = Math.floor(hY); y < 56; y++) {
        const rim = y - hY < 1.1;
        px(x, y, rim ? HILL_FAR[2] : pick(HILL_FAR.slice(0, 2), 0.7 - (y - hY) * 0.08, x, y, 0.45));
      }
    }

    // Midground sunlit rolling hill ridge
    for (let x = X0; x < X0 + W; x++) {
      const hY = 46 - Math.sin((x - 24) * 0.095 + 2.2) * 4.2 + Math.cos(x * 0.18) * 1.3;
      for (let y = Math.floor(hY); y < Y0 + H; y++) {
        const d = y - hY;
        const nearSun = Math.max(0, 1 - Math.abs(x - sunX) / 22);
        let col = d < 1.2 ? (nearSun > 0.3 ? HILL_MID[3] : HILL_MID[2]) : pick(HILL_MID.slice(0, 3), 0.68 - d * 0.07 + nearSun * 0.18, x, y, 0.5);
        px(x, y, col);
      }
    }

    // Foreground meadow hill slope framing the bottom
    for (let x = X0; x < X0 + W; x++) {
      const hY = 51 + Math.cos((x - 34) * 0.085) * 4.0;
      for (let y = Math.floor(hY); y < Y0 + H; y++) {
        const d = y - hY;
        let col = d < 1.3 ? HILL_FG[3] : pick(HILL_FG.slice(0, 3), 0.78 - d * 0.1, x, y, 0.5);
        px(x, y, col);
      }
    }

    // Tiny sunlit wildflower dots & fence posts on foreground hill
    for (const [fx, fy] of [[15, 55], [22, 57], [46, 56], [52, 54], [34, 58]]) {
      px(fx, fy, fx % 2 ? "#ffe868" : "#fff6e8");
    }

    frameBorder();
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_morning_sunrise_16bit;
},
function(){
const bg_twilight_town_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {};
  let cur = main, clip = null, ox = 0, oy = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const K = rgb("#251728");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x - ox, y - oy);
    if (!c) return;
    cur[i] = typeof c === "number" ? c : rgb(c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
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
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a - h, y + b - h, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const pool = [];
  function part(fn, edge = K) {
    const prev = cur, layer = pool.pop() || new Uint32Array(N * N);
    cur = layer;
    fn();
    cur = prev;
    if (edge) {
      const e = typeof edge === "number" ? edge : rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) && (!clip || clip[i])) prev[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
    pool.push(layer);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function tint(x, y, c, k) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || cur[i] === K || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], rgb(c), k > 1 ? 1 : k);
  }
  const mask = new Uint8Array(N * N);
  for (let j = 0; j < 54; j++) {
    const d = Math.min(j, 53 - j);
    const cut = d < 6 ? Math.round(6 - Math.sqrt(36 - (5.5 - d) * (5.5 - d))) : 0;
    for (let i = cut; i < 58 - cut; i++) mask[(7 + j) * N + 5 + i] = 1;
  }
  function border() {
    for (let i = N; i < N * N - N; i++) {
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N])) main[i] = K;
    }
  }

  const SKY = ["#4b3a7a", "#6e4588", "#98508a", "#c5607c", "#ea7862", "#ff9b4c", "#ffc05a", "#ffe08a"];
  const SUN_GLOW = rgb("#ffd27a");

  function cloud(cx, cy, s) {
    const puffs = [[-6 * s, 0.6, 4 * s, 1.8 * s], [-1 * s, -1.2 * s, 4.6 * s, 2.8 * s], [4 * s, -0.4, 4.2 * s, 2.2 * s], [8 * s, 0.9, 3.6 * s, 1.4 * s]];
    for (const p of puffs) oval(cx + p[0], cy + p[1] + 1, p[2], p[3], "#ffb474");
    for (const p of puffs) oval(cx + p[0], cy + p[1], p[2], p[3] * 0.9, "#d46a80");
    for (const p of puffs) oval(cx + p[0] - 0.5, cy + p[1] - 0.8, p[2] * 0.7, p[3] * 0.55, "#94528c");
  }

  function crow(x, y, up) {
    px(x, y, "#2a1632");
    const d = up ? -1 : 1;
    px(x - 1, y + (up ? 0 : -1), "#2a1632"); px(x - 2, y + (up ? d : 0), "#2a1632");
    px(x + 1, y + (up ? 0 : -1), "#2a1632"); px(x + 2, y + (up ? d : 0), "#2a1632");
  }

  // 窓は [x, y, 幅, 高さ, 消える時刻, 消えている長さ]
  const PANES = [
    [8, 47, 3, 3, 4, 14], [13, 47, 3, 3, 0, 0], [9, 54, 3, 3, 26, 10],
    [22, 51, 3, 3, 16, 12], [28, 51, 3, 3, 0, 0], [25, 56, 2, 2, 36, 9],
    [36, 43, 3, 3, 0, 0], [42, 43, 3, 3, 30, 14], [36, 50, 3, 3, 10, 8], [42, 50, 3, 3, 0, 0],
    [50, 49, 3, 3, 40, 14], [56, 49, 3, 3, 20, 8], [56, 55, 3, 2, 0, 0]
  ];

  function lamp(p, t) {
    const [x, y, w, h, off, len] = p;
    const k = (t - off + 48) % 48;
    const dark = k < len;
    const fresh = len && !dark && k - len < 3;
    rect(x - 1, y - 1, w + 2, h + 2, "#1c0f28");
    if (dark) {
      rect(x, y, w, h, "#4a2c52");
      px(x, y, "#7a4a70");
      return;
    }
    for (let j = -2; j < h + 2; j++) {
      for (let i = -2; i < w + 2; i++) {
        if (i < -1 || j < -1 || i > w || j > h) tint(x + i, y + j, "#ff9a48", fresh ? 0.45 : 0.22);
      }
    }
    rect(x, y, w, h, fresh ? "#fff0a8" : "#ffc24e");
    rect(x, y, w, 1, "#fff2b4");
    px(x, y + 1, "#ffe488");
    if (w > 2) rect(x + 1, y, 1, h, "#a85c38");
  }

  function house(body, roof, chimney) {
    part(() => {
      if (chimney) rect(chimney[0], chimney[1], 3, 7, "#3c2040");
      poly(body, "#3a2046");
      poly(roof, "#2a1634");
    }, "#180c22");
    for (let i = 0; i + 1 < roof.length; i++) {
      const a = roof[i], b = roof[i + 1];
      if (b[1] <= a[1]) line(a[0], a[1], b[0], b[1], "#c4607a");
      else line(a[0], a[1], b[0], b[1], "#6e3660");
    }
  }

  function art(t) {
    for (let y = 7; y < 61; y++) {
      for (let x = 5; x < 63; x++) {
        let c = rgb(pick(SKY, (y - 7) / 42, x, y, 0.9));
        const d = Math.hypot(x - 21, y - 36);
        if (d < 17) c = mix(c, SUN_GLOW, Math.round((1 - d / 17) * 5) / 6);
        px(x, y, c);
      }
    }
    oval(21, 36, 7.5, 7.5, "#ffd45c");
    oval(20, 35, 5.5, 5.5, "#ffec94");
    oval(19, 34, 3, 3, "#fff8cc");

    for (let k = -1; k < 3; k++) {
      const x = 5 + t + k * 48;
      cloud(x - 4, 16, 1);
      cloud(x + 22, 26, 0.7);
    }

    const bob = Math.round(Math.sin(t * TAU / 48) * 2);
    crow(33 + bob, 17 - bob, (t % 12) < 6);
    crow(40 + bob, 21, ((t + 4) % 12) < 6);

    // 遠くの家並み
    poly([[5, 44], [11, 39], [17, 44], [17, 41], [24, 41], [27, 37], [31, 42], [34, 42], [34, 35], [36, 30], [37, 24], [38, 30], [40, 35], [40, 41], [46, 38], [52, 43], [52, 40], [58, 40], [62, 43], [62, 60], [5, 60]], "#834072");
    rect(36, 33, 3, 3, "#ffd47c");
    px(37, 34, "#834072");
    path([[5, 44], [11, 39]], "#b4587a");
    path([[24, 41], [27, 37]], "#b4587a");
    path([[40, 41], [46, 38]], "#b4587a");

    house([[5, 46], [19, 46], [19, 60], [5, 60]], [[4, 47], [12, 39], [20, 47]]);
    house([[19, 50], [33, 50], [33, 60], [19, 60]], [[18, 50], [22, 45], [30, 45], [34, 50]]);
    house([[33, 41], [48, 41], [48, 60], [33, 60]], [[31, 42], [40, 33], [50, 42]], [43, 32]);
    house([[47, 47], [62, 47], [62, 60], [47, 60]], [[46, 47], [50, 43], [59, 43], [63, 47]]);

    for (const p of PANES) lamp(p, t);
    rect(39, 38, 3, 2, "#ffcf60");
    rect(5, 59, 58, 2, "#1c0f28");

    // 煙突の煙
    for (let k = 0; k < 3; k++) {
      const a = ((t + k * 16) % 48) / 48;
      const sx = 44 + a * 9 + Math.sin(a * TAU) * 1.2, sy = 30 - a * 13;
      const r = 0.6 + Math.sin(a * Math.PI) * 1.6;
      oval(sx, sy, r, r * 0.8, "#c87490");
      if (r > 1.3) oval(sx - 0.5, sy - 0.5, r * 0.55, r * 0.45, "#eea098");
    }

    // 電柱と電線
    line(54, 18, 54, 60, "#22102c", 2);
    rect(50, 21, 10, 1, "#22102c");
    rect(51, 25, 8, 1, "#22102c");
    px(50, 20, "#e890a0"); px(59, 20, "#e890a0"); px(52, 24, "#e890a0"); px(57, 24, "#e890a0");
    px(53, 19, "#c46a80"); px(53, 27, "#8a4470"); px(53, 30, "#8a4470");
    for (let x = 5; x < 50; x++) {
      const u = (x - 5) / 45;
      px(x, Math.round(25 - 4 * u + Math.sin(u * Math.PI) * 4), "#6c3464");
    }
    for (let x = 5; x < 50; x += 1) {
      const u = (x - 5) / 45;
      if (x % 4) px(x, Math.round(31 - 6 * u + Math.sin(u * Math.PI) * 3), "#8c4470");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = 0; oy = 0; clip = mask;
    art(t);
    border();
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_twilight_town_16bit;
},
function(){
const bg_mystic_forest_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {};
  let cur = main, clip = null, ox = 0, oy = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const K = rgb("#251728");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x - ox, y - oy);
    if (!c) return;
    cur[i] = typeof c === "number" ? c : rgb(c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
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
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a - h, y + b - h, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const pool = [];
  function part(fn, edge = K) {
    const prev = cur, layer = pool.pop() || new Uint32Array(N * N);
    cur = layer;
    fn();
    cur = prev;
    if (edge) {
      const e = typeof edge === "number" ? edge : rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) && (!clip || clip[i])) prev[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
    pool.push(layer);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function cyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function tint(x, y, c, k) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || cur[i] === K || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], rgb(c), k > 1 ? 1 : k);
  }
  const mask = new Uint8Array(N * N);
  for (let j = 0; j < 54; j++) {
    const d = Math.min(j, 53 - j);
    const cut = d < 6 ? Math.round(6 - Math.sqrt(36 - (5.5 - d) * (5.5 - d))) : 0;
    for (let i = cut; i < 58 - cut; i++) mask[(7 + j) * N + 5 + i] = 1;
  }
  function border() {
    for (let i = N; i < N * N - N; i++) {
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N])) main[i] = K;
    }
  }

  const DEEP = ["#0c1f2c", "#123442", "#1b4c54", "#2a6a66", "#46907a", "#74bc8c", "#b4e4a8", "#e8fccc"];
  const BARK = ["#1d121e", "#33222c", "#4e3432", "#6e4c3a", "#946c46", "#bc9460"];
  const LEAF = ["#0d2a28", "#17443a", "#26643c", "#3e8a42", "#6cb24c", "#a8d864"];
  const GROUND = ["#10302a", "#1c4a34", "#2e6a3a", "#4a8c42", "#76b04c", "#b0d466"];

  function clump(x, y, rx, ry, lift) {
    part(() => oval(x, y, rx, ry, ball(x, y, rx, ry, LEAF.slice(lift, lift + 4), 0.8)), "#0a2024");
    px(x - rx * 0.45, y - ry * 0.4, LEAF[lift + 4] || LEAF[5]);
    px(x - rx * 0.45 + 1, y - ry * 0.4, LEAF[lift + 4] || LEAF[5]);
  }

  function trunk(p, x0, x1) {
    part(() => poly(p, cyl(x0, x1, BARK, 0.9)), "#140c18");
  }

  function fern(x, y, s, sway) {
    for (const d of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const ex = x + d * (3 + k * 2.2) * s + sway, ey = y - (6 - k * 2.4) * s;
        path([[x, y], [x + d * (1.5 + k) * s, y - (5 - k * 1.6) * s], [ex, ey]], k === 0 ? "#8cd05a" : "#56a446");
      }
    }
    line(x, y, x + sway, y - 7 * s, "#b4e870");
  }

  function shroom(x, y, cap, hi) {
    part(() => {
      rect(x - 1, y - 2, 3, 3, "#f0e6d0");
      oval(x, y - 3, 3, 1.6, cap);
    });
    px(x - 1, y - 4, hi); px(x + 1, y - 3, hi);
  }

  function art(t) {
    const a = t * TAU / 48;
    for (let y = 7; y < 61; y++) {
      for (let x = 5; x < 63; x++) {
        const d = Math.hypot((x - 28) * 1.1, (y - 20) * 0.85);
        px(x, y, pick(DEEP, 0.92 - d / 44, x, y, 1));
      }
    }
    // 奥の木立
    for (const [x, w, c] of [[20, 3, "#1c4a52"], [25, 2, "#32706a"], [39, 3, "#276060"], [45, 2, "#184450"], [33, 1, "#4a8a76"]]) {
      rect(x, 7, w, 42, c);
      line(x + w, 20 + (x % 7), x + w + 3, 16 + (x % 7), c);
      line(x - 1, 27 + (x % 5), x - 4, 23 + (x % 5), c);
    }
    for (const [x, y, r] of [[22, 46, 6], [31, 45, 5], [41, 46, 7], [48, 44, 5]]) oval(x, y, r, r * 0.6, "#245c52");

    // 斜めに差し込む光の筋
    const beams = [[13, 2.6, 0], [25, 4.2, 2.1], [38, 2.2, 4.2]];
    for (let y = 7; y < 61; y++) {
      for (let x = 5; x < 63; x++) {
        const u = x - (y - 7) * 0.55;
        for (const [c, w, ph] of beams) {
          const half = w + Math.sin(a * 2 + ph) * 1.1;
          const d = Math.abs(u - c - Math.sin(a + ph) * 1.6);
          if (d < half) {
            const core = d < half * 0.5 ? 0.46 : ((x + y) % 2 ? 0.34 : 0.2);
            tint(x, y, "#e4ffc4", core * (1 - (y - 7) / 80));
          }
        }
      }
    }

    // 地面
    part(() => poly([[5, 51], [13, 47], [21, 49], [30, 46], [39, 48], [49, 46], [57, 49], [63, 47], [63, 61], [5, 61]], grad(34, 62, 30, 44, GROUND, 1.1)), "#0c2420");
    poly([[30, 47], [37, 47], [34, 51], [42, 55], [40, 60], [24, 60], [28, 55], [33, 51]], grad(34, 62, 32, 45, ["#4a4230", "#6c6040", "#908454", "#c0b872"], 0.9));
    for (let i = 0; i < 46; i++) {
      const gx = 7 + (i * 23) % 54, gy = 50 + (i * 7) % 10;
      px(gx, gy, i % 3 ? "#8cc852" : "#1a4230");
      if (i % 4 === 0) px(gx, gy - 1, "#b8e070");
    }

    // 手前の大木
    trunk([[6, 7], [15, 7], [14, 26], [16, 42], [18, 49], [23, 55], [17, 54], [14, 57], [10, 53], [5, 56], [5, 48], [7, 36]], 5, 19);
    trunk([[50, 7], [60, 7], [59, 28], [61, 44], [63, 50], [63, 57], [58, 53], [54, 57], [51, 53], [45, 55], [50, 48], [52, 36]], 47, 63);
    for (const [x, y, h] of [[9, 14, 8], [12, 24, 10], [8, 33, 7], [13, 40, 6], [54, 16, 9], [57, 27, 11], [53, 38, 8]]) {
      line(x, y, x + 1, y + h, "#2a1a26");
      line(x + 1, y + 1, x + 2, y + h - 2, "#a47c4e");
    }
    oval(56, 34, 2, 3, "#24141e"); oval(56, 35, 1, 1.6, "#6e4c3a");
    for (const [x, y, r] of [[8, 45, 3], [12, 49, 2], [59, 46, 3], [52, 51, 2]]) {
      oval(x, y, r, r * 0.6, "#3e8a42"); px(x - 1, y - 1, "#8cc852"); px(x, y - 1, "#8cc852");
    }

    // 天蓋の葉
    const s = Math.round(Math.sin(a) * 1);
    clump(9, 11, 8, 6, 0); clump(19, 8, 8, 5, 1); clump(59, 12, 8, 6, 0); clump(48, 8, 9, 5, 0);
    clump(38, 7, 7, 4, 1); clump(29, 6, 6, 3, 2); clump(14 + s, 15, 5, 3, 2); clump(54 - s, 17, 5, 3, 1);
    clump(7, 21 + s, 3, 3, 1); clump(61, 23 - s, 3, 3, 1);

    fern(20, 57, 1.1, Math.round(Math.sin(a)));
    fern(47, 59, 1, Math.round(Math.sin(a + 2)));
    fern(8, 59, 0.8, Math.round(Math.sin(a + 4)));
    shroom(15, 59, "#d8483c", "#ffe8d8");
    shroom(52, 57, "#3c9ce0", "#d8fcff");
    shroom(56, 59, "#3c9ce0", "#d8fcff");

    // ふわりと昇る青い胞子の光
    const motes = [[14, 44, 0], [20, 52, 17], [26, 40, 31], [30, 56, 8], [36, 46, 24], [42, 53, 40], [47, 41, 4], [53, 49, 27], [23, 31, 44], [40, 33, 13], [33, 24, 36], [57, 34, 20]];
    for (let i = 0; i < motes.length; i++) {
      const [bx, by, ph] = motes[i];
      const k = (t + ph) % 48;
      const x = Math.round(bx + Math.sin(k * TAU / 48 * 2 + i) * 2), y = Math.round(by - k * 0.45);
      if (k < 4 || k > 43) { px(x, y, "#5cb8d8"); continue; }
      const big = i % 3 === 0 && k > 10 && k < 36;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (big) { px(x + dx, y + dy, "#8ce8ff"); tint(x + dx * 2, y + dy * 2, "#7ce0ff", 0.55); }
        else tint(x + dx, y + dy, "#7ce0ff", 0.6);
      }
      px(x, y, "#eaffff");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = 0; oy = 0; clip = mask;
    art(t);
    border();
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_mystic_forest_16bit;
},
function(){
const bg_snowy_mountains_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {};
  let cur = main, clip = null, ox = 0, oy = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const K = rgb("#251728");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x - ox, y - oy);
    if (!c) return;
    cur[i] = typeof c === "number" ? c : rgb(c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a - h, y + b - h, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const pool = [];
  function part(fn, edge = K) {
    const prev = cur, layer = pool.pop() || new Uint32Array(N * N);
    cur = layer;
    fn();
    cur = prev;
    if (edge) {
      const e = typeof edge === "number" ? edge : rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) && (!clip || clip[i])) prev[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
    pool.push(layer);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function twinkle(t, at, x, y, c = "#ffe66d", big = 3) {
    const k = (t - at + 48) % 48;
    if (k >= 8) return;
    const r = Math.min(big, [0, 1, 2, 3, 3, 2, 1, 0][k]);
    px(x, y, "#ffffff");
    for (let i = 1; i <= r; i++) {
      const col = i === r ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
  }
  const mask = new Uint8Array(N * N);
  for (let j = 0; j < 54; j++) {
    const d = Math.min(j, 53 - j);
    const cut = d < 6 ? Math.round(6 - Math.sqrt(36 - (5.5 - d) * (5.5 - d))) : 0;
    for (let i = cut; i < 58 - cut; i++) mask[(7 + j) * N + 5 + i] = 1;
  }
  function border() {
    for (let i = N; i < N * N - N; i++) {
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N])) main[i] = K;
    }
  }

  const SKY = ["#1e4a9c", "#2c64ba", "#4384d4", "#64a4e6", "#8cc2f2", "#b8dcfa", "#e0f2ff"];
  const LIT = ["#c4d4f4", "#e2ecfc", "#ffffff"];
  const SHADE = ["#5c74ac", "#7c94ca", "#9cb4e2", "#bcd0f0"];

  function peak(apex, left, right, base, ridge) {
    const [ax, ay] = apex;
    part(() => {
      poly([apex, right, [right[0], base], [left[0], base], left], grad(ax, ay, ax - 6, base, ["#ffffff", "#f4f8ff", "#dce8fc", "#c0d2f4"], 0.8));
      poly([apex, right, [right[0], base], [ax + 6, base]].concat(ridge.slice().reverse()), grad(ax, ay, ax + 8, base, ["#a8bee8", "#8ca2d4", "#7088c0", "#5870a8"], 0.8));
    }, "#2a3864");
    path([apex].concat(ridge), "#ffffff");
  }

  function streak(x, y, len, dir) {
    for (let i = 0; i < len; i++) {
      px(x + i * dir, y + i, "#4c5c8c");
      if (i > 1) px(x + i * dir + dir, y + i, "#6878a8");
    }
  }

  function pine(x, base, h, w, dark, mid, snow) {
    part(() => {
      rect(x - 1, base - 2, 2, 3, "#4a2c28");
      for (let k = 0; k < 3; k++) {
        const top = base - h + k * h * 0.24, bot = base - 2 - (2 - k) * h * 0.24;
        const half = w * (0.55 + k * 0.23);
        poly([[x, top], [x + half, bot], [x - half, bot]], dark);
        poly([[x, top], [x - half, bot], [x - 1, bot - 1]], mid);
      }
    }, "#0e2236");
    for (let k = 0; k < 3; k++) {
      const top = base - h + k * h * 0.24, bot = base - 2 - (2 - k) * h * 0.24;
      const half = w * (0.55 + k * 0.23);
      line(x, top, x - half * 0.75, bot - (bot - top) * 0.25, snow);
      line(x, top + 1, x + half * 0.5, top + 1 + (bot - top) * 0.45, "#c4d8f4");
      px(x - half * 0.4, bot - 1, snow); px(x + half * 0.45, bot - 1, "#c4d8f4");
    }
  }

  function art(t) {
    const a = t * TAU / 48;
    for (let y = 7; y < 61; y++) {
      for (let x = 5; x < 63; x++) px(x, y, pick(SKY, (y - 7) / 36, x, y, 0.9));
    }
    const drift = Math.round(Math.sin(a) * 2);
    for (const [x, y, w] of [[8, 13, 10], [13, 15, 9], [43, 11, 12], [39, 13, 8]]) {
      rect(x + drift, y, w, 1, "#c8e2fc");
      rect(x + drift + 2, y - 1, w - 5, 1, "#a0c8f4");
    }
    // 遠くの山並み
    poly([[5, 33], [11, 25], [15, 29], [20, 26], [27, 36], [40, 30], [44, 34], [55, 22], [63, 31], [63, 44], [5, 44]], grad(34, 22, 34, 44, ["#9cbcec", "#aacaf2", "#c0dcf8"], 0.7));
    path([[5, 33], [11, 25], [15, 29], [20, 26]], "#e8f4ff");
    path([[40, 30], [44, 34], [55, 22], [63, 31]], "#e8f4ff");

    // 主峰と副峰
    peak([46, 19], [30, 40], [63, 38], 48, [[48, 25], [46, 29], [51, 35], [49, 40], [53, 48]]);
    streak(51, 30, 5, 1); streak(56, 33, 6, 1); streak(41, 30, 5, -1);
    peak([24, 13], [5, 36], [46, 39], 49, [[27, 19], [25, 24], [30, 30], [28, 36], [34, 41], [32, 49]]);
    streak(18, 26, 7, -1); streak(22, 31, 6, -1); streak(14, 33, 5, -1);
    streak(32, 27, 6, 1); streak(35, 34, 7, 1); streak(29, 40, 5, 1);
    line(23, 16, 19, 22, "#c4d4f4");

    // 雪原と針葉樹林
    part(() => poly([[5, 45], [14, 43], [24, 46], [37, 44], [49, 46], [63, 43], [63, 61], [5, 61]], "#bcd2f4"), "#4a6498");
    for (const [x, b, h] of [[9, 47, 9], [15, 46, 11], [20, 48, 8], [40, 47, 9], [46, 48, 11], [52, 46, 8], [59, 47, 12], [33, 47, 7], [27, 48, 6]]) {
      pine(x, b, h, 4, "#2c5a78", "#3e7490", "#e4f0ff");
    }
    poly([[5, 52], [17, 49], [29, 53], [42, 51], [52, 54], [63, 50], [63, 61], [5, 61]], grad(30, 49, 34, 61, ["#ffffff", "#f0f6ff", "#d8e6fc", "#c0d4f6"], 0.9));
    path([[5, 52], [17, 49], [29, 53], [42, 51], [52, 54], [63, 50]], "#ffffff");
    pine(12, 57, 17, 6, "#143c50", "#22586a", "#ffffff");
    pine(53, 58, 19, 7, "#143c50", "#22586a", "#ffffff");
    pine(44, 57, 12, 5, "#1a4658", "#2c6474", "#ffffff");
    for (const [x, y] of [[24, 59], [27, 57], [29, 58], [32, 56], [34, 57]]) { rect(x, y, 2, 1, "#9cb4e2"); }

    twinkle(t, 2, 24, 13, "#c8e8ff");
    twinkle(t, 18, 46, 19, "#c8e8ff", 2);
    twinkle(t, 34, 16, 24, "#c8e8ff", 2);

    // 斜めに舞う粉雪
    for (let i = 0; i < 40; i++) {
      const near = i % 5 === 0;
      const fall = ((i * 17) % 54 + t * 54 / 48) % 54;
      let x = ((i * 29) % 58 - fall * 0.5 + Math.sin(a * 2 + i) * 1.5) % 58;
      if (x < 0) x += 58;
      const fx = Math.round(5 + x), fy = Math.round(7 + fall);
      px(fx, fy, "#ffffff");
      if (near) {
        px(fx + 1, fy, "#ffffff"); px(fx, fy + 1, "#e0ecff"); px(fx + 1, fy + 1, "#c0d4f8");
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = 0; oy = 0; clip = mask;
    art(t);
    border();
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_snowy_mountains_16bit;
},
function(){
const bg_classroom_sunny_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {};
  let cur = main, clip = null, ox = 0, oy = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const K = rgb("#251728");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x - ox, y - oy);
    if (!c) return;
    cur[i] = typeof c === "number" ? c : rgb(c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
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
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a - h, y + b - h, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const pool = [];
  function part(fn, edge = K) {
    const prev = cur, layer = pool.pop() || new Uint32Array(N * N);
    cur = layer;
    fn();
    cur = prev;
    if (edge) {
      const e = typeof edge === "number" ? edge : rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) && (!clip || clip[i])) prev[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
    pool.push(layer);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function tint(x, y, c, k) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || cur[i] === K || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], rgb(c), k > 1 ? 1 : k);
  }
  const mask = new Uint8Array(N * N);
  for (let j = 0; j < 54; j++) {
    const d = Math.min(j, 53 - j);
    const cut = d < 6 ? Math.round(6 - Math.sqrt(36 - (5.5 - d) * (5.5 - d))) : 0;
    for (let i = cut; i < 58 - cut; i++) mask[(7 + j) * N + 5 + i] = 1;
  }
  function border() {
    for (let i = N; i < N * N - N; i++) {
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N])) main[i] = K;
    }
  }

  const WOOD = ["#7a4424", "#a46432", "#c88a48", "#e4b064", "#f8d28a"];

  function legs(x0, x1, y0, y1) {
    for (const x of [x0, x1]) {
      rect(x, y0, 2, y1 - y0, "#7a849c");
      rect(x, y0, 1, y1 - y0, "#b8c2d4");
      rect(x + 2, y0, 1, y1 - y0, "#2e2a44");
    }
  }

  function desk(x, y, w) {
    legs(x + 2, x + w - 4, y + 5, y + 14);
    part(() => {
      poly([[x + 3, y], [x + w - 3, y], [x + w, y + 4], [x, y + 4]], grad(x, y, x + w, y + 6, ["#f8d28a", "#ecbc70", "#dca05a"], 0.8));
      rect(x, y + 4, w + 1, 3, "#a46432");
      rect(x, y + 4, w + 1, 1, "#c88a48");
    });
    line(x + 5, y + 1, x + w - 8, y + 1, "#ffe6a8");
    line(x + 4, y + 3, x + w / 2, y + 3, "#c88a48");
  }

  function curtain(x, w, t, ph, dir) {
    const a = t * TAU / 48;
    part(() => {
      for (let y = 11; y < 43; y++) {
        const k = (y - 11) / 32;
        const swing = Math.sin(a + ph - k * 2.6) * 3.2 * k * k;
        const flare = k * 2.5;
        const l = Math.round(x + (dir < 0 ? swing - flare : swing * 0.3));
        const r = Math.round(x + w + (dir < 0 ? swing * 0.3 : swing + flare));
        for (let i = l; i <= r; i++) {
          const hem = 42 - Math.round(Math.sin((i - l) * 1.3 + a * 2) * 0.9 + 1);
          if (y > hem) continue;
          const fold = Math.sin((i - l) / Math.max(1, r - l) * TAU * 1.6 + Math.sin(a + ph - k * 3) * 0.8);
          px(i, y, fold > 0.45 ? "#ffffff" : fold > -0.35 ? "#e6ecfa" : "#bcc6e4");
        }
      }
    }, "#5a5480");
  }

  function art(t) {
    const a = t * TAU / 48;
    // 壁
    for (let y = 7; y < 46; y++) {
      for (let x = 5; x < 63; x++) px(x, y, pick(["#dcc09c", "#ecd4ac", "#f6e4c0"], 1 - (y - 7) / 46, x, y, 0.8));
    }
    // 大きな窓の外の景色
    rect(20, 11, 39, 27, grad(39, 11, 39, 36, ["#4a9ce8", "#6cb8f2", "#94d0fa", "#c4e8ff"], 0.8));
    for (let k = -1; k < 2; k++) {
      const x = 20 + t * 40 / 48 + k * 40;
      for (const [dx, dy, r] of [[2, 19, 3], [6, 17, 4], [10, 19, 3], [24, 25, 2.4], [28, 24, 3]]) oval(x + dx, dy, r + 0.6, r * 0.75, "#ffffff");
      for (const [dx, dy, r] of [[3, 20, 3], [8, 20, 3], [27, 26, 2.4]]) oval(x + dx, dy, r, r * 0.45, "#d4e8fc");
    }
    poly([[20, 33], [30, 30], [44, 32], [59, 29], [59, 38], [20, 38]], "#5a9c6c");
    for (const [x, y, r] of [[23, 33, 4], [28, 35, 3], [51, 33, 4], [56, 31, 4], [46, 36, 3]]) {
      oval(x, y, r, r, "#3e8450");
      oval(x - 1, y - 1, r * 0.6, r * 0.6, "#68ac5c");
    }
    rect(33, 31, 11, 7, "#f4e8d8");
    rect(32, 30, 13, 2, "#c4584c");
    for (let x = 34; x < 43; x += 3) rect(x, 33, 2, 2, "#5a80b0");
    // ガラスの反射
    for (let i = 0; i < 9; i++) { tint(33 + i, 24 - i, "#ffffff", 0.55); tint(35 + i, 24 - i, "#ffffff", 0.3); }
    // 窓枠
    part(() => {
      rect(18, 9, 43, 3, "#fffaf0");
      rect(18, 37, 43, 3, "#fffaf0");
      rect(18, 9, 3, 31, "#fffaf0");
      rect(58, 9, 3, 31, "#fffaf0");
      rect(31, 11, 2, 27, "#fffaf0");
      rect(45, 11, 2, 27, "#fffaf0");
      rect(20, 18, 39, 1, "#fffaf0");
    }, "#8a6448");
    rect(18, 39, 43, 1, "#d8c4a4");
    rect(17, 40, 45, 2, "#f4e4c4"); rect(17, 42, 45, 1, "#a8825c");

    // 黒板の端
    part(() => rect(5, 11, 11, 27, "#a46432"), "#4a2a1c");
    rect(5, 13, 9, 23, grad(5, 13, 14, 36, ["#3c8064", "#2e6a54", "#245844"], 0.9));
    rect(5, 12, 10, 1, "#e4b064");
    for (const [x, y, w] of [[6, 16, 6], [6, 19, 4], [7, 23, 5], [6, 29, 3]]) {
      for (let i = 0; i < w; i++) if ((i * 7 + y) % 5) px(x + i, y + ((i + y) % 3 === 0 ? 1 : 0), "#e4f4e8");
    }
    path([[9, 33], [11, 30], [13, 33], [9, 33]], "#ffe890");
    rect(5, 38, 12, 2, "#c88a48");
    rect(7, 37, 3, 1, "#ffffff"); rect(11, 37, 2, 1, "#ff9ca4");

    // カーテン
    curtain(20, 3, t, 1.8, 1);
    curtain(54, 6, t, 0, -1);
    rect(17, 9, 46, 1, "#8a6448"); rect(17, 8, 46, 1, "#e4b064");
    oval(17, 9, 1, 1, "#f8d28a");

    // 床
    rect(5, 43, 58, 3, "#c89c6c"); rect(5, 45, 58, 1, "#8a5a38");
    for (let y = 46; y < 61; y++) {
      for (let x = 5; x < 63; x++) px(x, y, pick(["#a86c3c", "#bc8048", "#d09458"], (y - 46) / 15, x, y, 0.8));
    }
    for (const x of [-8, 6, 20, 34, 48, 62, 76]) line(34 + (x - 34) * 0.62, 46, x, 61, "#8a522c");
    for (const [x, y] of [[13, 50], [40, 55], [55, 49], [24, 58]]) line(x, y, x + 5, y, "#8a522c");
    // 床の日だまり
    for (let y = 46; y < 61; y++) {
      const s = (y - 46) * 0.7;
      for (let x = 5; x < 63; x++) {
        const u = x + s;
        if ((u > 30 && u < 42) || (u > 45 && u < 57)) tint(x, y, "#fff4bc", 0.45 + 0.08 * Math.sin(a));
      }
    }

    desk(41, 43, 18);
    desk(9, 47, 27);
    // ノートと鉛筆と赤いりんご
    part(() => {
      poly([[15, 47], [21, 46], [22, 50], [15, 51]], "#ffffff");
      poly([[22, 46], [27, 47], [27, 51], [22, 50]], "#eef2ff");
    }, "#6a4a48");
    line(17, 48, 20, 47, "#8ca0d0"); line(17, 50, 20, 49, "#8ca0d0"); line(23, 48, 25, 49, "#8ca0d0");
    line(28, 50, 33, 48, "#f4c030"); px(34, 48, "#4a2c28"); px(27, 50, "#ff8ca0");
    part(() => { oval(47, 42, 1.6, 2.2, "#d83440"); oval(49, 42, 1.6, 2.2, "#d83440"); });
    px(46, 41, "#ff9c90"); px(46, 42, "#ff6c6c"); px(50, 43, "#a82038");
    px(48, 39, "#4a2c28"); px(48, 38, "#4a2c28"); px(49, 38, "#5cac48"); px(50, 38, "#5cac48");

    // 光の中のほこり
    for (const [x, y, ph] of [[30, 45, 0], [38, 30, 16], [47, 40, 32], [26, 34, 24], [52, 52, 8]]) {
      const k = (t + ph) % 48;
      if (k < 30) px(x - k * 0.15 + Math.sin(k * 0.3) * 1.5, y + k * 0.2, k % 8 < 4 ? "#fffef0" : "#ffeca8");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = 0; oy = 0; clip = mask;
    art(t);
    border();
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_classroom_sunny_16bit;
},
function(){
const bg_cafe_interior_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {};
  let cur = main, clip = null, ox = 0, oy = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const K = rgb("#251728");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x - ox, y - oy);
    if (!c) return;
    cur[i] = typeof c === "number" ? c : rgb(c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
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
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a - h, y + b - h, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const pool = [];
  function part(fn, edge = K) {
    const prev = cur, layer = pool.pop() || new Uint32Array(N * N);
    cur = layer;
    fn();
    cur = prev;
    if (edge) {
      const e = typeof edge === "number" ? edge : rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) && (!clip || clip[i])) prev[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
    pool.push(layer);
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function tint(x, y, c, k) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || cur[i] === K || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], rgb(c), k > 1 ? 1 : k);
  }
  function twinkle(t, at, x, y, c = "#ffe66d", big = 3) {
    const k = (t - at + 48) % 48;
    if (k >= 8) return;
    const r = Math.min(big, [0, 1, 2, 3, 3, 2, 1, 0][k]);
    px(x, y, "#ffffff");
    for (let i = 1; i <= r; i++) {
      const col = i === r ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
  }
  const mask = new Uint8Array(N * N);
  for (let j = 0; j < 54; j++) {
    const d = Math.min(j, 53 - j);
    const cut = d < 6 ? Math.round(6 - Math.sqrt(36 - (5.5 - d) * (5.5 - d))) : 0;
    for (let i = cut; i < 58 - cut; i++) mask[(7 + j) * N + 5 + i] = 1;
  }
  function border() {
    for (let i = N; i < N * N - N; i++) {
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N])) main[i] = K;
    }
  }

  const BRICK = ["#8c4034", "#a04e3a", "#b45e42", "#944636", "#a85440"];

  function cup(x, y, body, hi) {
    part(() => {
      rect(x, y, 4, 4, body);
      px(x + 4, y + 1, body); px(x + 5, y + 1, body); px(x + 5, y + 2, body); px(x + 4, y + 3, body);
    });
    rect(x, y, 1, 4, hi);
  }

  function pendant(x, len, t, ph, shade, shadeHi) {
    const sway = Math.round(Math.sin(t * TAU / 48 + ph) * 1.2);
    const flick = Math.sin(t * TAU / 16 + ph * 2) * 0.5 + Math.sin(t * TAU / 8 + ph) * 0.2;
    const bx = x + sway, by = len + 7;
    const R = 13 + flick * 1.6;
    for (let y = by - 4; y < by + 17; y++) {
      for (let i = bx - 15; i <= bx + 15; i++) {
        const d = Math.hypot(i - bx, (y - by - 2) * 0.95);
        if (d < R) tint(i, y, "#ffc460", Math.ceil((1 - d / R) * 4) * 0.14);
      }
    }
    line(x, 7, bx, len, "#2a1a22");
    part(() => {
      rect(bx - 1, len, 3, 2, "#c8a050");
      poly([[bx - 2, len + 2], [bx + 2, len + 2], [bx + 5, len + 6], [bx - 5, len + 6]], shade);
    });
    line(bx - 2, len + 2, bx - 4, len + 5, shadeHi);
    rect(bx - 5, len + 6, 11, 1, "#f4cc68");
    oval(bx, by + 1, 2.5, 1.8, "#fff0a8");
    rect(bx - 1, by, 3, 2, "#fffbe0");
  }

  function art(t) {
    const a = t * TAU / 48;
    // レンガ壁
    rect(5, 7, 58, 54, "#5c2a28");
    for (let r = 0; r < 10; r++) {
      const y = 7 + r * 4;
      for (let c = -1; c < 8; c++) {
        const x = 5 + c * 9 + (r % 2 ? 4 : 0);
        const col = BRICK[(r * 3 + c * 2 + 10) % BRICK.length];
        rect(x, y, 8, 3, col);
        rect(x, y, 8, 1, "#c47050");
        px(x + (r * 5 + c * 3 + 20) % 7, y + 2, "#6e3029");
      }
    }
    for (let y = 7; y < 46; y++) {
      for (let x = 5; x < 63; x++) {
        const d = Math.abs(x - 34) / 29;
        tint(x, y, "#2c1430", Math.max(0, d * d * 0.55 + (y < 14 ? 0.2 : 0)));
      }
    }
    // 棚と瓶
    part(() => rect(6, 32, 18, 2, "#c88a48"), "#3c1c1c");
    rect(6, 33, 18, 1, "#8a5430");
    for (const [x, h, body, lid] of [[8, 7, "#d8ecf0", "#c86048"], [13, 6, "#e8d0a0", "#506878"], [18, 8, "#c8e4d8", "#c8a050"]]) {
      part(() => { rect(x, 32 - h, 4, h - 0, body); rect(x, 31 - h, 4, 1, lid); });
      rect(x, 35 - h, 4, 29 - 32 + h - 1, "#8a5030");
      rect(x, 33 - h, 1, h - 2, "#ffffff");
    }
    // 黒板メニュー
    part(() => rect(43, 25, 16, 15, "#c88a48"), "#3c1c1c");
    rect(44, 26, 14, 13, "#27423e");
    for (let i = 0; i < 9; i++) if (i % 4 !== 3) px(46 + i, 28, "#ffffff");
    for (const y of [31, 34, 37]) {
      for (let i = 0; i < 5; i++) if ((i + y) % 4) px(46 + i, y, "#d8ece4");
      px(54, y, "#ffd878"); px(55, y, "#ffd878");
    }

    pendant(17, 15, t, 0, "#2e5c58", "#64a098");
    pendant(34, 18, t, 2.1, "#8c3440", "#d0646c");
    pendant(51, 14, t, 4.2, "#2e5c58", "#64a098");

    // 木のカウンター
    rect(5, 45, 58, 4, "#d89c58");
    rect(5, 45, 58, 1, "#f8cc88");
    rect(5, 48, 58, 1, "#8a5430");
    rect(5, 49, 58, 1, "#3c1c1c");
    for (let x = 5; x < 63; x++) {
      const k = (x - 5) % 7;
      rect(x, 50, 1, 11, k === 0 ? "#4a2420" : k === 1 ? "#a8683c" : k < 5 ? "#8c5030" : "#74402a");
    }
    rect(5, 59, 58, 2, "#3c1c1c");
    for (const x of [15, 34, 53]) tint(x, 46, "#fff4c0", 0.6);
    for (let i = -5; i <= 5; i++) { tint(17 + i, 46, "#fff0b0", 0.5); tint(34 + i, 46, "#fff0b0", 0.5); tint(51 + i, 46, "#fff0b0", 0.5); }

    // エスプレッソマシン
    part(() => {
      rect(7, 36, 13, 10, "#b83c40");
      rect(8, 34, 11, 2, "#c8d0dc");
      rect(10, 41, 7, 5, "#3a2c3c");
    });
    rect(7, 36, 13, 1, "#ec7468"); rect(7, 37, 1, 8, "#e05c54");
    rect(9, 38, 2, 2, "#ffe9b0"); rect(16, 38, 2, 2, "#ffe9b0");
    rect(12, 41, 3, 1, "#c8d0dc"); rect(12, 43, 3, 3, "#f8f4ec"); px(13, 42, "#8a5030");

    // コーヒーと湯気
    cup(30, 41, "#f4f0e8", "#ffffff");
    rect(28, 45, 9, 1, "#c8c4d8");
    rect(31, 41, 3, 1, "#7a4428");
    for (let k = 0; k < 9; k++) {
      if ((k - Math.floor(t / 3) + 16) % 8 >= 5) continue;
      px(31 + Math.sin(k * 0.8 - a * 3) * 1.3, 39 - k, k < 6 ? "#fff4ea" : "#e8c8c0");
      if (k < 5) px(33 + Math.sin(k * 0.8 - a * 3 + 2) * 1.3, 39 - k, "#e8c8c0");
    }

    // ケーキドーム
    part(() => {
      rect(44, 44, 15, 2, "#c8d0dc");
      for (let y = 36; y < 44; y++) {
        const w = Math.round(Math.sqrt(1 - ((44 - y) / 9) ** 2) * 6.5);
        rect(51 - w, y, w * 2 + 1, 1, "#d4ecf4");
      }
      oval(51, 34.5, 1.3, 1, "#c8a050");
    }, "#4a3048");
    rect(47, 41, 9, 3, "#fff0d4"); rect(47, 42, 9, 1, "#e86070");
    rect(47, 40, 9, 1, "#fffaf0");
    for (const x of [48, 51, 54]) { px(x, 39, "#d83440"); px(x, 38, "#5cac48"); }
    path([[46, 41], [47, 38], [49, 37]], "#ffffff");
    twinkle(t, 20, 47, 38, "#ffe8a0", 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = 0; oy = 0; clip = mask;
    art(t);
    border();
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_cafe_interior_16bit;
}
]);
