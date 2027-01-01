window.pixelBatch("9201-16bit",[
function(){
const ui_zoom_reset_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    B0: pack("#1a3566"), B1: pack("#2553a4"), B2: pack("#3876d8"),
    B3: pack("#5ca0f2"), B4: pack("#94c9ff"),
    G0: pack("#225086"), G1: pack("#3c7fba"), G2: pack("#6ab5e8"),
    G3: pack("#9ad8f8"), G4: pack("#d2f1ff"), W: pack("#ffffff"),
    M0: pack("#4e5a74"), M1: pack("#7d8ca8"), M2: pack("#bac8dd"), M3: pack("#eef4ff"),
    Y0: pack("#a66718"), Y1: pack("#d89626"), Y2: pack("#f7c844"), Y3: pack("#fff0a8"),
    D0: pack("#1d2b48"), C0: pack("#bceeff"), C1: pack("#fff6c4")
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dither = (x, y) => ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.22;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3 || !c) return;
    target[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function disc(cx, cy, r, fn) {
    const r2 = (r + 0.35) * (r + 0.35);
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) put(x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function capsule(ax, ay, bx, by, r, fn) {
    const vx = bx - ax, vy = by - ay, len2 = vx * vx + vy * vy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r - 1); y <= Math.ceil(Math.max(ay, by) + r + 1); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r - 1); x <= Math.ceil(Math.max(ax, bx) + r + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / len2));
        const ex = x - (ax + t * vx), ey = y - (ay + t * vy);
        const d2 = ex * ex + ey * ey;
        if (d2 <= (r + 0.35) * (r + 0.35)) put(x, y, typeof fn === "function" ? fn(x, y, ex, ey, t, r) : fn);
      }
    }
  }
  function layer(fn, edge = C.K, thick = 1) {
    target = tmp; x0 = N; y0 = N; x1 = 0; y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const e = edge ? thick : 0;
    for (let y = Math.max(3, y0 - e); y <= Math.min(N - 4, y1 + e); y++) {
      for (let x = Math.max(3, x0 - e); x <= Math.min(N - 4, x1 + e); x++) {
        const idx = y * N + x;
        if (tmp[idx]) { buf[idx] = tmp[idx]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[idx - k] || tmp[idx + k] || tmp[idx - k * N] || tmp[idx + k * N]) hit = true;
        }
        if (hit) buf[idx] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function glintStar(cx, cy, r, col) {
    if (r <= 0) return;
    for (let i = -r; i <= r; i++) {
      put(cx + i, cy, i === 0 ? C.W : col);
      put(cx, cy + i, i === 0 ? C.W : col);
    }
    if (r >= 2) {
      put(cx - 1, cy - 1, C.W); put(cx + 1, cy - 1, C.W);
      put(cx - 1, cy + 1, C.W); put(cx + 1, cy + 1, C.W);
    }
  }

  function render(f) {
    const t = f / 36;
    const bob = Math.round(Math.sin(t * Math.PI * 2) * 0.9);
    const lx = 28, ly = 28 + bob;
    const snapRaw = Math.sin(t * Math.PI * 2);
    const snapPulse = Math.max(0, Math.pow(Math.max(0, Math.sin((t - 0.15) * Math.PI * 2)), 4));
    const bracketOff = Math.round(1.6 * Math.max(0, -snapRaw) * (1 - snapPulse));
    const shine = ((f * 1.9) % 68) - 16;

    // Handle grip
    layer(() => {
      capsule(43, 43 + bob, 55, 55 + bob, 4.2, (x, y, ex, ey, s, r) => {
        const across = (-ex + ey) / (r + 0.01);
        const rib = (Math.floor(s * 10) % 3 === 0) ? -0.18 : 0.04;
        const lum = 0.56 + across * 0.42 + rib + dither(x, y);
        if (s > 0.87) return lum > 0.5 ? C.B3 : C.B0;
        if (lum > 0.82) return C.B4;
        if (lum > 0.62) return C.B3;
        if (lum > 0.4) return C.B2;
        if (lum > 0.2) return C.B1;
        return C.D0;
      });
      for (let i = 0; i < 9; i++) {
        put(46 + i, 44 + bob + i, i % 3 === 0 ? C.B2 : C.B4);
      }
    }, C.K, 2);

    // Brushed gold collar ferrule
    layer(() => {
      capsule(38, 38 + bob, 44, 44 + bob, 4.4, (x, y, ex, ey, s, r) => {
        const lum = 0.5 + (-ex - ey) / (r * 1.6) + (s < 0.25 ? 0.18 : -0.06);
        if (lum > 0.78) return C.Y3;
        if (lum > 0.5) return C.Y2;
        if (lum > 0.24) return C.Y1;
        return C.Y0;
      });
      put(42, 39 + bob, C.Y3); put(39, 43 + bob, C.Y0);
    }, C.K, 1);

    // Metallic blue lens rim
    layer(() => {
      disc(lx, ly, 19.2, (x, y, dx, dy) => {
        const d = Math.hypot(dx, dy);
        if (d < 13.8) return 0;
        const nx = dx / d, ny = dy / d;
        const rim = (-0.55 * nx - 0.68 * ny);
        const bevel = d > 17.6 ? -0.32 : d < 15.0 ? 0.18 : 0;
        const band = rim + bevel + dither(x, y);
        if (d < 14.6) return rim > 0.1 ? C.M3 : C.B0;
        if (band > 0.56) return C.B4;
        if (band > 0.22) return C.B3;
        if (band > -0.1) return C.B2;
        if (band > -0.45) return C.B1;
        return C.B0;
      });
      for (let a = 3.55; a <= 4.35; a += 0.08) {
        put(lx + Math.cos(a) * 16.5, ly + Math.sin(a) * 16.5, C.W);
      }
      for (const [rx, ry] of [[-16, -1], [16, 1], [0, -16], [0, 16]]) {
        put(lx + rx, ly + ry, C.M3);
        put(lx + rx + 1, ly + ry + 1, C.B0);
      }
    }, C.K, 2);

    // Glass lens interior with moving reflection sheen
    disc(lx, ly, 13.8, (x, y, dx, dy) => {
      const d = Math.hypot(dx, dy);
      if (d >= 13.3) return C.D0;
      const gDiag = dx * 0.65 + dy * 0.75;
      const lensLum = 0.52 - dy * 0.025 - dx * 0.015 + (d > 10.6 ? -0.18 : 0) + dither(x, y);
      let c = lensLum > 0.68 ? C.G3 : lensLum > 0.45 ? C.G2 : lensLum > 0.24 ? C.G1 : C.G0;
      if (d > 8.6 && d < 11.6 && dx < -1 && dy < -1 && (dx + dy) < -8.8) c = C.W;
      if (d > 9.4 && d < 11.8 && dx > 2 && dy > 2 && (dx + dy) > 9.4) c = C.G4;
      const sd = gDiag - (shine - 22);
      if (Math.abs(sd) < 2.0) c = C.W;
      else if (Math.abs(sd) < 3.8 && c !== C.W) c = C.G4;
      return c;
    });

    // Crisp 1:1 equal-scale corner brackets (no text)
    const fr = 6 + bracketOff;
    const arm = 3;
    const brkCol = snapPulse > 0.45 ? C.Y3 : C.W;
    const brkShd = snapPulse > 0.45 ? C.Y2 : C.G4;
    const drawCorner = (sx, sy) => {
      const cx = lx + sx * fr, cy = ly + sy * fr;
      for (let i = 0; i <= arm; i++) {
        put(cx - sx * i + 1, cy + 1, C.B0);
        put(cx + 1, cy - sy * i + 1, C.B0);
      }
      for (let i = 0; i <= arm; i++) {
        const xA = cx - sx * i, yA = cy;
        const xB = cx, yB = cy - sy * i;
        put(xA, yA, i === 0 ? C.W : brkCol);
        put(xB, yB, i === 0 ? C.W : brkCol);
        if (i < arm) {
          put(xA, yA - sy, brkShd);
          put(xB - sx, yB, brkShd);
        }
      }
    };
    drawCorner(-1, -1); drawCorner(1, -1);
    drawCorner(-1, 1); drawCorner(1, 1);

    // Center equal-size square dot
    const core = snapPulse > 0.45 ? C.Y3 : C.W;
    box(lx - 2, ly - 2, 4, 4, C.K);
    box(lx - 1, ly - 1, 2, 2, core);
    if (snapPulse > 0.3) {
      put(lx - 2, ly - 2, C.Y2); put(lx + 1, ly - 2, C.Y2);
      put(lx - 2, ly + 1, C.Y2); put(lx + 1, ly + 1, C.Y2);
    }

    // Crisp alignment sparkle pings
    if (f >= 14 && f <= 23) {
      glintStar(lx + 15, ly - 15, [1, 2, 3, 4, 4, 3, 2, 1, 1, 0][f - 14], C.C1);
    }
    if (f >= 28 || f <= 5) {
      const idx = f >= 28 ? f - 28 : f + 8;
      glintStar(lx - 15, ly + 13, idx < 8 ? [1, 2, 3, 3, 2, 2, 1, 0][idx] : 0, C.C0);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    render(f);
    px32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_zoom_reset_16bit;
},
function(){
const ui_pin_remove_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    R0: pack("#691224"), R1: pack("#a61c2e"), R2: pack("#de323c"),
    R3: pack("#ff6259"), R4: pack("#ffa094"), W: pack("#ffffff"),
    M0: pack("#485068"), M1: pack("#717d99"), M2: pack("#a4b0c9"), M3: pack("#d8e2f2"),
    S0: pack("#3b4152"), S1: pack("#5a6277"), S2: pack("#8690a8"),
    S3: pack("#bbc4d9"), S4: pack("#e8effa"),
    G0: pack("#b8cde8"), Y0: pack("#fff3b0")
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3 || !c) return;
    target[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function cap(ax, ay, bx, by, ra, rb, fn) {
    const vx = bx - ax, vy = by - ay, len2 = vx * vx + vy * vy || 1;
    const mr = Math.max(ra, rb) + 1;
    for (let y = Math.floor(Math.min(ay, by) - mr); y <= Math.ceil(Math.max(ay, by) + mr); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - mr); x <= Math.ceil(Math.max(ax, bx) + mr); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / len2));
        const r = ra + (rb - ra) * t;
        const ex = x - (ax + t * vx), ey = y - (ay + t * vy);
        if (ex * ex + ey * ey <= (r + 0.35) * (r + 0.35)) {
          put(x, y, typeof fn === "function" ? fn(x, y, ex, ey, t, r) : fn);
        }
      }
    }
  }
  function rotEll(cx, cy, rx, ry, ang, fn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1.03) put(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function layer(fn, edge = C.K, thick = 1) {
    target = tmp; x0 = N; y0 = N; x1 = 0; y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const e = edge ? thick : 0;
    for (let y = Math.max(3, y0 - e); y <= Math.min(N - 4, y1 + e); y++) {
      for (let x = Math.max(3, x0 - e); x <= Math.min(N - 4, x1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) {
            buf[i] = edge; break;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function spark(cx, cy, r, col) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      put(cx + k, cy, k === 0 ? C.W : col);
      put(cx, cy + k, k === 0 ? C.W : col);
    }
  }

  function render(f) {
    const t = f / 36;
    const bob = Math.round(Math.sin(t * Math.PI * 2) * 1.8);
    const ox = -bob * 0.35;
    const oy = bob;
    const ang = -Math.PI / 4;

    // Tapered metallic pin needle
    layer(() => {
      cap(28 + ox, 39 + oy, 13 + ox, 54 + oy, 2.3, 0.7, (x, y, ex, ey) => {
        const l = (-ex - ey) * 0.55;
        if (l > 0.7) return C.W;
        if (l > 0.1) return C.M3;
        if (l > -0.45) return C.M1;
        return C.M0;
      });
    }, C.K, 1);

    // Classic unmistakable flared red thumbtack silhouette
    layer(() => {
      // Wide lower circular flange base resting above needle
      rotEll(31 + ox, 36 + oy, 14.5, 5.2, ang, (x, y, u, v) => {
        const lum = 0.52 - 0.52 * v - 0.28 * u;
        return lum > 0.85 ? C.R4 : lum > 0.6 ? C.R3 : lum > 0.34 ? C.R2 : lum > 0.1 ? C.R1 : C.R0;
      });
      // Distinct pinched waist stem connecting flange and cap
      cap(33 + ox, 34 + oy, 43 + ox, 24 + oy, 4.7, 4.5, (x, y, ex, ey) => {
        const lum = 0.45 + (-ex - ey) / 6.0;
        return lum > 0.78 ? C.R3 : lum > 0.46 ? C.R2 : lum > 0.15 ? C.R1 : C.R0;
      });
      // Rounded dome top cap rim (flared clearly wider than waist)
      rotEll(46 + ox, 20 + oy, 12.6, 5.8, ang, (x, y, u, v, d) => {
        const lum = 0.58 - 0.55 * v - 0.25 * u + (d < 0.22 ? 0.18 : 0);
        if (lum > 0.94) return C.W;
        return lum > 0.78 ? C.R4 : lum > 0.54 ? C.R3 : lum > 0.3 ? C.R2 : lum > 0.1 ? C.R1 : C.R0;
      });
      // Crisp specular pills on flange & cap
      put(24 + ox, 32 + oy, C.W); put(25 + ox, 31 + oy, C.W);
      put(40 + ox, 16 + oy, C.W); put(41 + ox, 15 + oy, C.W); put(42 + ox, 14 + oy, C.R4);
    }, C.K, 2);

    // Subtle lift indicator ticks near needle tip when floating up
    if (bob < 0) {
      put(10, 56, C.G0); put(11, 57, C.M2);
      put(15, 59, C.G0); put(16, 58, C.M2);
    }

    // Thick beveled gray diagonal cancel bar
    const shinePos = ((f * 2.4) % 86) - 18;
    layer(() => {
      cap(13, 13, 55, 55, 3.8, 3.8, (x, y, ex, ey, s) => {
        const across = (ex - ey) / 3.9;
        const along = s * 60;
        const sd = Math.abs(along - shinePos);
        if (sd < 3.4) return C.W;
        if (sd < 6.0) return C.S4;
        if (across > 0.6) return C.S4;
        if (across > 0.15) return C.S3;
        if (across > -0.3) return C.S2;
        if (across > -0.68) return C.S1;
        return C.S0;
      });
    }, C.K, 2);

    // Sparkling accents near slash tips
    if (f >= 4 && f <= 13) spark(16, 10, [1, 2, 3, 4, 3, 2, 1, 1, 0, 0][f - 4], C.S4);
    if (f >= 20 && f <= 29) spark(52, 58, [1, 2, 3, 4, 3, 2, 1, 1, 0, 0][f - 20], C.Y0);
    if (f >= 12 && f <= 20) spark(51, 13, [0, 1, 2, 3, 2, 1, 1, 0, 0][f - 12], C.R4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    render(f);
    px32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_pin_remove_16bit;
},
function(){
const gui_auto_save_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    B0: pack("#193060"), B1: pack("#24529e"), B2: pack("#3776d8"),
    B3: pack("#5ea2f5"), B4: pack("#94c9ff"),
    M0: pack("#536078"), M1: pack("#7d8ca8"), M2: pack("#b6c4db"),
    M3: pack("#e4edf8"), W: pack("#ffffff"),
    P0: pack("#b8c2d4"), P1: pack("#e6ebf5"), P2: pack("#fffaf0"),
    A0: pack("#183c2b"), A1: pack("#26a65b"), A2: pack("#5ef289"), A3: pack("#d4ffe0"),
    R0: pack("#c83d58"), R1: pack("#6993cc"),
    S0: pack("#8da5cc"), S1: pack("#cbe0ff")
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    target[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function seg(ax, ay, bx, by, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, c);
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      const sy = y + 0.01;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, c);
      }
    }
  }
  function layer(fn, edge = C.K, thick = 1) {
    target = tmp; x0 = N; y0 = N; x1 = 0; y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const e = edge ? thick : 0;
    for (let y = Math.max(2, y0 - e); y <= Math.min(N - 3, y1 + e); y++) {
      for (let x = Math.max(2, x0 - e); x <= Math.min(N - 3, x1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) {
            buf[i] = edge; break;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  function drawArcArrow(cx, cy, rIn, rOut, startAng, span) {
    const rMid = (rIn + rOut) * 0.5;
    // Arc ribbon
    for (let y = Math.floor(cy - rOut - 2); y <= Math.ceil(cy + rOut + 2); y++) {
      for (let x = Math.floor(cx - rOut - 2); x <= Math.ceil(cx + rOut + 2); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d < rIn || d > rOut) continue;
        let a = Math.atan2(dy, dx) - startAng;
        while (a < 0) a += Math.PI * 2;
        while (a >= Math.PI * 2) a -= Math.PI * 2;
        if (a <= span) {
          const t = a / span;
          const rim = (d - rIn) / (rOut - rIn);
          if (t < 0.14) put(x, y, rim > 0.5 ? C.S1 : C.S0);
          else if (rim > 0.68 || dy < -rMid * 0.35 && t > 0.5) put(x, y, C.W);
          else if (rim > 0.32) put(x, y, C.S1);
          else put(x, y, C.S0);
        }
      }
    }
    // Arrowhead at startAng + span
    const ea = startAng + span;
    const tx = -Math.sin(ea), ty = Math.cos(ea);
    const rx = Math.cos(ea), ry = Math.sin(ea);
    const bx = cx + rx * rMid, by = cy + ry * rMid;
    poly([
      [bx + tx * 6.2 - rx * 0.8, by + ty * 6.2 - ry * 0.8],
      [bx - tx * 1.4 + rx * 6.0, by - ty * 1.4 + ry * 6.0],
      [bx - tx * 1.4 - rx * 6.0, by - ty * 1.4 - ry * 6.0]
    ], C.W);
    // Slight shadow edge on trailing side of arrowhead
    seg(bx - tx * 1.2 + rx * 5.2, by - ty * 1.2 + ry * 5.2,
        bx - tx * 1.2 - rx * 5.2, by - ty * 1.2 - ry * 5.2, C.S0);
  }

  function render(f) {
    const t = f / 48;
    const rot = t * Math.PI * 2;
    const bob = Math.round(Math.sin(t * Math.PI * 4) * 0.6);
    const ledPhase = (f % 12) / 12;
    const led = ledPhase < 0.3 ? C.A3 : ledPhase < 0.62 ? C.A2 : ledPhase < 0.82 ? C.A1 : C.A0;
    const cx = 34, cy = 34;

    // Blue floppy disk body with beveled 3D thickness
    layer(() => {
      const fx = 20, fy = 20 + bob, fw = 28, fh = 29;
      // Right/bottom side depth bevel
      for (let j = 0; j < fh; j++) {
        for (let i = 0; i < fw; i++) {
          if (i >= fw - 4 && j < 4 && (i - (fw - 4)) > j) continue; // chamfered corner
          const shade = j >= fh - 3 ? C.B0 : i >= fw - 2 ? C.B0 :
                        (i <= 1 || j <= 1) ? C.B4 :
                        (i <= 3 || j <= 3) ? C.B3 :
                        j >= fh - 6 ? C.B1 : C.B2;
          put(fx + i, fy + j, shade);
        }
      }
      // Subtle gloss corner on top-left plastic
      rect(fx + 2, fy + 2, 3, 2, C.W);

      // Metallic sliding shutter top
      const sx = fx + 5, sy = fy + 1, sw = 17, sh = 11;
      for (let j = 0; j < sh; j++) {
        for (let i = 0; i < sw; i++) {
          const band = (i + j) % 14;
          const shinePos = (f * 0.7) % 18;
          let c = j === sh - 1 ? C.M0 : (i === 0 || j === 0) ? C.W :
                  i > 11 ? C.M2 : i < 4 ? C.M1 : C.M3;
          if (Math.abs((i - j * 0.5) - (shinePos - 4)) < 1.8 && c !== C.M0) c = C.W;
          put(sx + i, sy + j, c);
        }
      }
      // Shutter slot cutout
      rect(sx + 10, sy + 2, 4, 7, C.B0);
      rect(sx + 11, sy + 3, 2, 5, C.K);
      // Shutter tab edge
      rect(sx + 2, sy + 2, 5, 7, C.M1);
      rect(sx + 2, sy + 2, 4, 1, C.M3);

      // Cream lined label at bottom
      const lx = fx + 4, ly = fy + 15, lw = 20, lh = 11;
      rect(lx, ly, lw, lh, C.P0);
      rect(lx, ly, lw, lh - 1, C.P1);
      rect(lx + 1, ly + 1, lw - 2, lh - 3, C.P2);
      // Top red header stripe on label
      rect(lx, ly, lw, 2, C.R0);
      rect(lx + 1, ly, lw - 3, 1, pack("#ff7a92"));
      // Ruled line accents (no text)
      rect(lx + 2, ly + 4, 14, 1, C.R1);
      rect(lx + 2, ly + 6, 12, 1, C.S0);
      rect(lx + 2, ly + 8, 9, 1, C.S0);

      // Save indicator LED (blinks brightly)
      rect(fx + 23, fy + 21, 3, 3, C.K);
      put(fx + 24, fy + 22, led);
      if (led === C.A3 || led === C.A2) {
        put(fx + 23, fy + 22, C.A2);
        put(fx + 25, fy + 22, C.A2);
        put(fx + 24, fy + 21, C.A2);
      }
      // Write-protect hole
      rect(fx + 2, fy + 24, 2, 2, C.K);
    }, C.K, 2);

    // Two rotating white-ice circular chase arrows encircling the floppy
    layer(() => {
      drawArcArrow(cx, cy, 20.5, 25.0, rot, 1.98);
      drawArcArrow(cx, cy, 20.5, 25.0, rot + Math.PI, 1.98);
    }, C.K, 1);

    // Crisp leading spark dot tracking one arrowhead tip
    const tipAng = rot + 1.98;
    const spx = cx + Math.cos(tipAng + 0.25) * 24;
    const spy = cy + Math.sin(tipAng + 0.25) * 24;
    if (f % 12 < 7) {
      put(spx, spy, C.W);
      put(spx - 1, spy, C.S1); put(spx + 1, spy, C.S1);
      put(spx, spy - 1, C.S1); put(spx, spy + 1, C.S1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    px32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_auto_save_16bit;
},
function(){
const gui_fast_travel_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    P0: pack("#7f5a38"), P1: pack("#b68652"), P2: pack("#dcb37b"),
    P3: pack("#f2d5a0"), P4: pack("#fff0cc"),
    G0: pack("#2e7346"), G1: pack("#4fa858"),
    R0: pack("#3a7ec4"), R1: pack("#76b8f2"),
    X0: pack("#c9303e"),
    A0: pack("#1a4088"), A1: pack("#286ad0"), A2: pack("#459ef2"),
    A3: pack("#7fd4ff"), A4: pack("#c8f0ff"), W: pack("#ffffff"),
    Y0: pack("#c97e1c"), Y1: pack("#f5b832"), Y2: pack("#ffe66d"), Y3: pack("#fff7c7")
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    target[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      const sy = y + 0.01;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function seg(ax, ay, bx, by, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, c);
  }
  function layer(fn, edge = C.K, thick = 1) {
    target = tmp; x0 = N; y0 = N; x1 = 0; y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const e = edge ? thick : 0;
    for (let y = Math.max(2, y0 - e); y <= Math.min(N - 3, y1 + e); y++) {
      for (let x = Math.max(2, x0 - e); x <= Math.min(N - 3, x1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) {
            buf[i] = edge; break;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function twinkle(cx, cy, r, col) {
    if (r <= 0) return;
    for (let i = -r; i <= r; i++) {
      put(cx + i, cy, i === 0 ? C.W : col);
      put(cx, cy + i, i === 0 ? C.W : col);
    }
  }

  function drawWing(side, flapY, tipLift) {
    const cx = 35, by = 29 + flapY * 0.4;
    const s = side;
    // Upper outer primary wing silhouette
    const p = [
      [cx + s * 4, by + 2],
      [cx + s * 13, by - 7 + tipLift],
      [cx + s * 25, by - 12 + tipLift * 1.4],
      [cx + s * 27, by - 6 + tipLift * 1.3],
      [cx + s * 20, by - 1 + tipLift * 0.9],
      [cx + s * 23, by + 2 + tipLift * 0.8],
      [cx + s * 15, by + 6 + tipLift * 0.5],
      [cx + s * 18, by + 9 + tipLift * 0.4],
      [cx + s * 9, by + 11],
      [cx + s * 4, by + 9]
    ];
    poly(p, (x, y) => {
      const dist = Math.abs(x - cx);
      const relY = y - (by - 10 + tipLift);
      if (dist > 20) return relY < 6 ? C.W : C.A4;
      if (relY < 4) return C.A4;
      if (relY < 9) return C.A3;
      if (relY < 14) return C.A2;
      if (relY < 18) return C.A1;
      return C.A0;
    });
    // Crisp sculpted feather separation lines
    seg(cx + s * 8, by + 1, cx + s * 21, by - 6 + tipLift * 1.1, C.A0);
    seg(cx + s * 7, by + 5, cx + s * 19, by + 1 + tipLift * 0.7, C.A0);
    seg(cx + s * 6, by + 8, cx + s * 14, by + 8 + tipLift * 0.3, C.A0);
    // Glowing top feather ridge
    seg(cx + s * 12, by - 6 + tipLift, cx + s * 23, by - 10 + tipLift * 1.3, C.W);
  }

  function render(f) {
    const t = f / 36;
    const wave = Math.sin(t * Math.PI * 2);
    const flap = Math.round(wave * 3.8);
    const lift = Math.round(-Math.cos(t * Math.PI * 2) * 2.2);

    // Open trifold parchment map in dynamic perspective
    layer(() => {
      // Left panel (bright lit)
      poly([[10, 44], [26, 37], [26, 55], [8, 60]], (x, y) => {
        if (y > 56 || x < 10) return C.P1;
        if (y < 43) return C.P4;
        return C.P3;
      });
      // Center panel (angled slightly shaded)
      poly([[26, 37], [44, 42], [44, 60], [26, 55]], (x, y) => {
        if (y > 57) return C.P0;
        if (x < 30) return C.P2;
        return C.P1;
      });
      // Right panel (lit warm parchment)
      poly([[44, 42], [60, 37], [62, 55], [44, 60]], (x, y) => {
        if (y > 56 || x > 59) return C.P1;
        if (y < 42) return C.P4;
        return C.P3;
      });
      // Fold crease lines
      seg(26, 38, 26, 55, C.P0);
      seg(44, 43, 44, 60, C.P0);
      // Map terrain details: trees left, river right, trail dots
      put(13, 48, C.G0); put(14, 47, C.G1); put(15, 48, C.G0);
      put(17, 51, C.G0); put(18, 50, C.G1); put(19, 51, C.G0);
      put(13, 55, C.G1); put(14, 54, C.G1);
      seg(50, 44, 54, 49, C.R0); seg(54, 49, 52, 55, C.R1);
      seg(51, 44, 55, 49, C.R1);
      // Dotted red trail to center
      for (const [dx, dy] of [[19, 45], [22, 46], [47, 53], [57, 45]]) put(dx, dy, C.X0);
      // Cute red X landmark right
      seg(56, 42, 58, 44, C.X0); seg(58, 42, 56, 44, C.X0);

      // Glowing warp ring on map center
      const ringPulse = (f % 18) / 18;
      const rr = 6 + ringPulse * 6.5;
      for (let a = 0; a < Math.PI * 2; a += 0.14) {
        const px = 35 + Math.cos(a) * rr;
        const py = 49 + Math.sin(a) * rr * 0.48;
        put(px, py, ringPulse < 0.5 ? C.A4 : C.A3);
      }
      for (let a = 0; a < Math.PI * 2; a += 0.25) {
        put(35 + Math.cos(a) * 5.2, 49 + Math.sin(a) * 2.6, C.Y2);
      }
      put(35, 49, C.W);
    }, C.K, 2);

    // Rising vertical light trail behind arrow
    for (let y = 31; y <= 48; y++) {
      const w = y > 42 ? 2 : 1;
      for (let dx = -w; dx <= w; dx++) {
        put(35 + dx, y, Math.abs(dx) === 0 ? C.W : C.A3);
      }
    }

    // Flapping azure wings attached to the arrow
    layer(() => {
      drawWing(-1, lift * 0.5, flap);
      drawWing(1, lift * 0.5, flap);
    }, C.K, 2);

    // Bold upward winged light arrow
    layer(() => {
      const ay = lift;
      // Arrowhead
      poly([
        [35, 7 + ay],
        [45, 22 + ay],
        [39, 21 + ay],
        [39, 36 + ay],
        [35, 41 + ay],
        [31, 36 + ay],
        [31, 21 + ay],
        [25, 22 + ay]
      ], (x, y) => {
        if (x < 35) return y < 22 + ay ? C.W : C.A4;
        if (x === 35) return C.W;
        return y < 22 + ay ? C.A3 : C.A2;
      });
      // Golden inner energy core chevron
      poly([
        [35, 11 + ay],
        [40, 19 + ay],
        [35, 18 + ay],
        [30, 19 + ay]
      ], C.Y2);
      put(35, 13 + ay, C.W);
      seg(35, 14 + ay, 35, 36 + ay, C.Y3);
      put(34, 24 + ay, C.A4);
      put(36, 24 + ay, C.Y1);
    }, C.K, 2);

    // Rising sparkling light motes
    const motes = [
      [18, 0.0, C.A4], [52, 0.33, C.Y2], [24, 0.6, C.W], [46, 0.8, C.A3], [35, 0.18, C.Y3]
    ];
    for (let i = 0; i < motes.length; i++) {
      const [mx, ph, col] = motes[i];
      const mt = (t + ph) % 1;
      const my = 46 - mt * 34;
      const sx = mx + Math.sin(mt * Math.PI * 2 + i) * 2;
      const r = mt < 0.15 || mt > 0.85 ? 0 : mt > 0.35 && mt < 0.65 ? 2 : 1;
      twinkle(sx, my, r, col);
      if (r === 0) put(sx, my, col);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    render(f);
    px32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_fast_travel_16bit;
},
function(){
const gui_inventory_bag_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    L0: pack("#3d1f14"), L1: pack("#69351e"), L2: pack("#944e28"),
    L3: pack("#bf6e3a"), L4: pack("#e0995c"),
    S0: pack("#522616"), S1: pack("#7f3f21"), S2: pack("#b36834"),
    Y0: pack("#9e6416"), Y1: pack("#d89624"), Y2: pack("#ffd24d"), Y3: pack("#fff3b0"),
    C0: pack("#8f6d40"), C1: pack("#c9a266"), C2: pack("#edd29b"), C3: pack("#fff4d4"),
    P0: pack("#661224"), P1: pack("#b51f36"), P2: pack("#e83848"),
    P3: pack("#ff7680"), P4: pack("#ffc4cb"),
    G0: pack("#7ab0d8"), G1: pack("#c4eaff"), W: pack("#ffffff"),
    R0: pack("#b5303c")
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    target[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.04) put(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function seg(ax, ay, bx, by, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, c);
  }
  function layer(fn, edge = C.K, thick = 1) {
    target = tmp; x0 = N; y0 = N; x1 = 0; y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const e = edge ? thick : 0;
    for (let y = Math.max(2, y0 - e); y <= Math.min(N - 3, y1 + e); y++) {
      for (let x = Math.max(2, x0 - e); x <= Math.min(N - 3, x1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) {
            buf[i] = edge; break;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function sparkle(cx, cy, r) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      put(cx + k, cy, k === 0 ? C.W : C.P4);
      put(cx, cy + k, k === 0 ? C.W : C.P4);
    }
  }

  function render(f) {
    const t = f / 36;
    // Playful hop bounce
    const bounce = Math.abs(Math.sin(t * Math.PI * 2));
    const lift = Math.round(bounce * 3.5);
    const sx = bounce < 0.16 ? 1.06 : bounce > 0.85 ? 0.96 : 1.0;
    const sy = bounce < 0.16 ? 0.93 : bounce > 0.85 ? 1.04 : 1.0;
    const by = 43 - lift;
    const cx = 31;
    const sway = Math.round(Math.sin(t * Math.PI * 2 - 0.8) * 1.8);

    // Rolled parchment scroll peeking out of left side pocket
    layer(() => {
      for (let j = 0; j < 11; j++) {
        for (let i = 0; i < 6; i++) {
          put(11 + i, by - 14 + j, i === 0 ? C.C3 : i < 3 ? C.C2 : i < 5 ? C.C1 : C.C0);
        }
      }
      rect(11, by - 9, 6, 2, C.R0);
      ell(13.5, by - 14, 3, 1.5, C.C3);
      put(13, by - 14, C.C0);
    }, C.K, 1);

    // Red glass health potion bottle peeking prominently from right side pocket
    layer(() => {
      const px = 52, py = by - 8;
      // Cork stopper
      rect(px - 2, py - 10, 5, 4, C.C1);
      rect(px - 2, py - 10, 3, 2, C.C2);
      // Glass neck
      rect(px - 3, py - 6, 6, 3, C.G1);
      rect(px - 2, py - 6, 2, 2, C.W);
      // Round glass body with vivid red potion
      ell(px, py + 3, 7.2, 7.2, (x, y, u, v, d) => {
        if (d > 0.78) return v < 0 ? C.G1 : C.G0;
        if (v < -0.35) return u < 0 ? C.W : C.G1;
        const lum = 0.52 - 0.5 * u - 0.35 * v;
        if (lum > 0.86) return C.P4;
        if (lum > 0.62) return C.P3;
        if (lum > 0.34) return C.P2;
        if (lum > 0.1) return C.P1;
        return C.P0;
      });
      // Liquid foam meniscus & bright curved highlight
      for (let i = -5; i <= 5; i++) put(px + i, py, C.P4);
      put(px - 4, py + 1, C.W); put(px - 4, py + 2, C.W); put(px - 3, py + 3, C.W);
      put(px + 2, py + 4, C.P4); // tiny bubble
    }, C.K, 2);

    // Top carry handle loop
    layer(() => {
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.1) {
        put(cx + Math.cos(a) * 6, by - 25 + Math.sin(a) * 5, Math.sin(a) < -0.7 ? C.L4 : C.L2);
        put(cx + Math.cos(a) * 7.2, by - 25 + Math.sin(a) * 6.2, C.L1);
      }
    }, C.K, 1);

    // Main plump leather backpack body + front pouches + straps + drawstring
    layer(() => {
      // Base sack rounded silhouette
      ell(cx, by + 2, 18.5 * sx, 16.5 * sy, (x, y, u, v, d) => {
        const lum = 0.52 - 0.45 * u - 0.42 * v;
        if (v > 0.62) return lum > 0.4 ? C.L1 : C.L0; // reinforced leather bottom
        if (lum > 0.84) return C.L4;
        if (lum > 0.6) return C.L3;
        if (lum > 0.34) return C.L2;
        if (lum > 0.1) return C.L1;
        return C.L0;
      });
      // Flared stitched left pocket covering scroll base
      ell(14, by + 4, 6.2, 8.2, (x, y, u, v) => {
        const lum = 0.52 - 0.4 * u - 0.4 * v;
        return lum > 0.7 ? C.L3 : lum > 0.38 ? C.L2 : lum > 0.12 ? C.L1 : C.L0;
      });
      // Right side pocket cradling the potion bottle
      ell(51, by + 6, 7.6, 8.0, (x, y, u, v) => {
        const lum = 0.5 - 0.3 * u - 0.4 * v;
        return lum > 0.68 ? C.L3 : lum > 0.36 ? C.L2 : lum > 0.1 ? C.L1 : C.L0;
      });
      // Folded stitched pocket lip on right
      rect(45, by - 1, 13, 3, C.L1);
      rect(45, by - 1, 12, 1, C.L4);

      // Front bottom pouch
      ell(cx, by + 8, 12.2 * sx, 7.2 * sy, (x, y, u, v) => {
        if (v < -0.68) return C.L4;
        const lum = 0.5 - 0.35 * u - 0.4 * v;
        return lum > 0.68 ? C.L3 : lum > 0.38 ? C.L2 : lum > 0.12 ? C.L1 : C.L0;
      });
      // Cute stitch dots across front pouch
      for (let i = -8; i <= 8; i += 3) put(cx + i, by + 3, C.C2);

      // Gathered pouch upper neck pinched by drawstring cord
      ell(cx, by - 16, 13.8 * sx, 6.2 * sy, (x, y, u, v) => {
        const fold = Math.sin(u * 9) * 0.18;
        const lum = 0.55 - 0.42 * v - 0.25 * u + fold;
        return lum > 0.78 ? C.L4 : lum > 0.52 ? C.L3 : lum > 0.26 ? C.L2 : C.L1;
      });
      // Flared ruffled cloth bag mouth above cord
      ell(cx, by - 21, 11.2, 4.4, (x, y, u, v) => {
        const pleat = Math.sin(u * 10) * 0.2;
        return (0.55 - 0.4 * v + pleat) > 0.58 ? C.L4 : C.L2;
      });
      // Dark interior pinch creases
      for (const ox of [-6, 0, 6]) seg(cx + ox, by - 22, cx + ox * 0.4, by - 15, C.L0);

      // Twin vertical leather straps & shiny brass buckles
      for (const s of [-9, 9]) {
        rect(cx + s - 1, by - 10, 3, 21, C.S0);
        rect(cx + s - 1, by - 10, 2, 21, C.S1);
        put(cx + s - 1, by - 9, C.S2);
        // Brass buckle
        rect(cx + s - 2, by + 1, 5, 5, C.Y0);
        rect(cx + s - 2, by + 1, 4, 4, C.Y2);
        put(cx + s - 2, by + 1, C.Y3);
        rect(cx + s - 1, by + 2, 2, 2, C.S0);
      }

      // Golden drawstring cord & knotted bow tied around neck
      rect(cx - 11, by - 14, 23, 3, C.Y0);
      rect(cx - 11, by - 14, 22, 2, C.Y2);
      rect(cx - 10, by - 14, 18, 1, C.Y3);
      // Center knot
      ell(cx, by - 13, 2.8, 2.3, C.Y2);
      put(cx - 1, by - 14, C.Y3);
      // Two lively swinging cord tassels
      seg(cx - 1, by - 12, cx - 5 + sway, by - 4, C.Y1);
      seg(cx, by - 12, cx - 4 + sway, by - 4, C.Y3);
      seg(cx + 1, by - 12, cx + 6 + sway, by - 3, C.Y1);
      seg(cx + 2, by - 12, cx + 7 + sway, by - 3, C.Y3);
      put(cx - 5 + sway, by - 3, C.Y2);
      put(cx + 6 + sway, by - 2, C.Y2);
    }, C.K, 2);

    // Sparkling gleam on red potion bottle
    const sp = f % 18;
    if (sp < 9) {
      const r = [0, 1, 2, 3, 4, 3, 2, 1, 0][sp];
      sparkle(48, by - 10, r);
    }
    if (f >= 18 && f <= 26) {
      sparkle(57, by - 3, [1, 2, 3, 2, 2, 1, 1, 0, 0][f - 18]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    render(f);
    px32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_inventory_bag_16bit;
},
function(){
const gui_equipment_slot_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    Y0: pack("#6e3c14"), Y1: pack("#a66318"), Y2: pack("#d99824"),
    Y3: pack("#f7cf48"), Y4: pack("#fff3ad"),
    V0: pack("#1b2142"), V1: pack("#263366"), V2: pack("#374b8c"),
    M0: pack("#47536e"), M1: pack("#7b8aa8"), M2: pack("#b6c6df"),
    M3: pack("#e8f0fc"), W: pack("#ffffff"),
    B0: pack("#193066"), B1: pack("#2252a6"), B2: pack("#3a7ee0"),
    B3: pack("#6eb2ff"), B4: pack("#b0dbff"),
    R0: pack("#7d182d"), R1: pack("#cf2d45"), R2: pack("#ff7280"),
    L0: pack("#4d281a"), L1: pack("#824829"), L2: pack("#b36d3c")
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dither = (x, y) => ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.2;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3 || !c) return;
    target[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      const sy = y + 0.01;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function disc(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= (r + 0.35) * (r + 0.35)) put(x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function seg(ax, ay, bx, by, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, c);
  }
  function layer(fn, edge = C.K, thick = 1) {
    target = tmp; x0 = N; y0 = N; x1 = 0; y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const e = edge ? thick : 0;
    for (let y = Math.max(3, y0 - e); y <= Math.min(N - 4, y1 + e); y++) {
      for (let x = Math.max(3, x0 - e); x <= Math.min(N - 4, x1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) {
            buf[i] = edge; break;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function glint(cx, cy, r, col) {
    if (r <= 0) return;
    for (let i = -r; i <= r; i++) {
      put(cx + i, cy, i === 0 ? C.W : col);
      put(cx, cy + i, i === 0 ? C.W : col);
    }
  }

  function render(f) {
    const cx = 34, cy = 34;
    const sweep = ((f * 2.5) % 90) - 22;
    const isSheen = (x, y) => Math.abs((x + y * 0.85) - (sweep + 28)) < 2.6;

    // Circular golden medallion frame with indigo interior
    layer(() => {
      disc(cx, cy, 25.8, (x, y, dx, dy) => {
        const d = Math.hypot(dx, dy);
        if (d < 20.4) {
          const v = 0.72 - d * 0.025 + dither(x, y) * 0.6;
          return v > 0.56 ? C.V2 : v > 0.34 ? C.V1 : C.V0;
        }
        const nx = dx / d, ny = dy / d;
        const rim = -0.55 * nx - 0.65 * ny + (d > 24.0 ? -0.3 : d < 21.6 ? 0.25 : 0) + dither(x, y);
        if (d < 21.3) return rim > 0 ? C.Y4 : C.Y0;
        if (isSheen(x, y) && rim > -0.2) return C.W;
        if (rim > 0.55) return C.Y4;
        if (rim > 0.22) return C.Y3;
        if (rim > -0.14) return C.Y2;
        if (rim > -0.48) return C.Y1;
        return C.Y0;
      });
      for (const [rx, ry] of [[0, -23.2], [23.2, 0], [0, 23.2], [-23.2, 0]]) {
        disc(cx + rx, cy + ry, 2.2, (x, y, dx, dy) => (dx < 0 && dy < 0 ? C.R2 : dy < 1 ? C.R1 : C.R0));
        put(cx + rx - 1, cy + ry - 1, C.W);
      }
    }, C.K, 2);

    // Royal-blue heater shield placed slightly left-center behind the crossed sword
    layer(() => {
      const sx = 30, sy = 36;
      const shieldOuter = [
        [sx - 12, sy - 11], [sx, sy - 14], [sx + 12, sy - 11],
        [sx + 12, sy - 1], [sx + 8, sy + 9], [sx, sy + 15],
        [sx - 8, sy + 9], [sx - 12, sy - 1]
      ];
      poly(shieldOuter, (x, y) => {
        if (isSheen(x, y)) return C.W;
        const d = (x - sx) * 0.45 + (y - sy) * 0.55;
        return d < -5 ? C.Y4 : d < 0 ? C.Y3 : d < 6 ? C.Y2 : C.Y0;
      });
      const shieldInner = [
        [sx - 9.2, sy - 8.2], [sx, sy - 10.6], [sx + 9.2, sy - 8.2],
        [sx + 9.2, sy - 1], [sx + 6.2, sy + 7], [sx, sy + 11.6],
        [sx - 6.2, sy + 7], [sx - 9.2, sy - 1]
      ];
      poly(shieldInner, (x, y) => {
        if (isSheen(x, y)) return C.W;
        const dx = x - sx, dy = y - sy;
        const lum = 0.56 - dx * 0.044 - dy * 0.028 + dither(x, y);
        if (dx < 0) return lum > 0.72 ? C.B4 : lum > 0.46 ? C.B3 : C.B2;
        return lum > 0.46 ? C.B2 : lum > 0.2 ? C.B1 : C.B0;
      });
      // Embossed vertical gold bar & cross emblem
      seg(sx, sy - 9, sx, sy + 10, C.Y3);
      seg(sx - 1, sy - 9, sx - 1, sy + 10, C.Y4);
      seg(sx + 1, sy - 8, sx + 1, sy + 9, C.Y1);
      seg(sx - 7, sy - 2, sx + 7, sy - 2, C.Y3);
      seg(sx - 7, sy - 3, sx + 7, sy - 3, C.Y4);
      seg(sx - 7, sy - 1, sx + 7, sy - 1, C.Y1);
      poly([[sx, sy - 5], [sx + 3, sy - 2], [sx, sy + 1], [sx - 3, sy - 2]], C.B4);
      put(sx - 1, sy - 3, C.W);
      for (const [rx, ry] of [[-10, -8], [10, -8], [0, 13]]) put(sx + rx, sy + ry, C.M3);
    }, C.K, 2);

    // Bold diagonal silver broadsword clearly crossing across the blue shield!
    layer(() => {
      // Blade spanning bottom-right hilt up across to top-left tip? Wait:
      // Bottom-right hilt [51, 51] -> top-left blade tip [17, 17] crosses perpendicularly across right/left shield!
      const blade = [
        [45, 39], [20, 14], [13, 13], [14, 20], [39, 45]
      ];
      poly(blade, (x, y) => {
        if (isSheen(x, y)) return C.W;
        const side = (x - y) > 0;
        if (Math.abs(x - y) <= 0.7) return C.W;
        return side ? C.M3 : (x - y < -2.6 ? C.M0 : C.M1);
      });
      // Center fuller line
      seg(41, 41, 17, 17, C.M1);
      seg(42, 40, 18, 16, C.W);

      // Gold crossguard
      poly([
        [36, 48], [48, 36], [51, 39], [39, 51]
      ], (x, y) => {
        if (isSheen(x, y)) return C.W;
        return (x + y < 86) ? C.Y4 : (x + y < 89) ? C.Y3 : C.Y1;
      });
      // Leather grip handle
      seg(46, 46, 51, 51, C.L2);
      seg(45, 47, 50, 52, C.L1);
      seg(47, 45, 52, 50, C.L0);
      // Faceted gold pommel
      disc(53.5, 53.5, 3.0, (x, y, dx, dy) => (dx + dy < -0.5 ? C.Y4 : dx + dy < 1.2 ? C.Y3 : C.Y1));
      put(52, 52, C.W);
    }, C.K, 2);

    // Extra blade tip crossing shimmer stars
    if (f >= 6 && f <= 15) glint(14, 14, [1, 2, 3, 4, 3, 2, 1, 1, 0, 0][f - 6], C.M3);
    if (f >= 20 && f <= 29) glint(52, 17, [1, 2, 3, 4, 3, 2, 1, 1, 0, 0][f - 20], C.Y4);
    if (f >= 13 && f <= 21) glint(29, 36, [0, 1, 2, 3, 2, 2, 1, 0, 0][f - 13], C.B4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    render(f);
    px32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_equipment_slot_16bit;
},
function(){
const gui_magic_book_ui_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    V0: pack("#2e164a"), V1: pack("#4f237d"), V2: pack("#7539ad"),
    V3: pack("#9d59d6"), V4: pack("#c893f2"),
    Y0: pack("#8f5516"), Y1: pack("#c98924"), Y2: pack("#f7c842"),
    Y3: pack("#fff09c"), W: pack("#ffffff"),
    P0: pack("#a68a6a"), P1: pack("#d1b894"), P2: pack("#edd9b8"),
    P3: pack("#fff5e0"),
    R0: pack("#7d182d"), R1: pack("#cc2944"), R2: pack("#ff667c"),
    I0: pack("#7a5a8f"), G0: pack("#ffe680"), G1: pack("#a8e6ff")
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    target[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      const sy = y + 0.01;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function seg(ax, ay, bx, by, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, c);
  }
  function layer(fn, edge = C.K, thick = 1) {
    target = tmp; x0 = N; y0 = N; x1 = 0; y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const e = edge ? thick : 0;
    for (let y = Math.max(2, y0 - e); y <= Math.min(N - 3, y1 + e); y++) {
      for (let x = Math.max(2, x0 - e); x <= Math.min(N - 3, x1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) {
            buf[i] = edge; break;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function drawStar(cx, cy, r, col) {
    if (r <= 0.5) { put(cx, cy, col); return; }
    const ri = Math.max(1, Math.round(r));
    for (let i = -ri; i <= ri; i++) {
      put(cx + i, cy, Math.abs(i) <= ri * 0.45 ? C.W : col);
      put(cx, cy + i, Math.abs(i) <= ri * 0.45 ? C.W : col);
    }
    if (ri >= 3) {
      put(cx - 1, cy - 1, C.W); put(cx + 1, cy - 1, C.W);
      put(cx - 1, cy + 1, C.W); put(cx + 1, cy + 1, C.W);
      put(cx - 2, cy - 2, col); put(cx + 2, cy - 2, col);
      put(cx - 2, cy + 2, col); put(cx + 2, cy + 2, col);
    } else if (ri === 2) {
      put(cx - 1, cy - 1, col); put(cx + 1, cy - 1, col);
      put(cx - 1, cy + 1, col); put(cx + 1, cy + 1, col);
    }
  }

  function render(f) {
    const t = f / 48;
    const bob = Math.round(Math.sin(t * Math.PI * 2) * 1.2);
    const by = 43 + bob;
    const cx = 35;

    // Soft golden radiant aura rising out of open crease
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI * (0.2 + i * 0.12) + Math.sin(t * Math.PI * 2 + i) * 0.08;
      const len = 16 + (i % 2) * 5;
      for (let d = 5; d <= len; d += 2) {
        if ((d + f) % 6 < 3) continue;
        put(cx + Math.cos(a) * d, by - 4 + Math.sin(a) * d, d < 12 ? C.Y3 : C.Y2);
      }
    }

    // Open purple leather grimoire covers + gold corner clasps + ribbon bookmark
    layer(() => {
      // Bottom purple cover slab
      poly([
        [7, by - 4], [35, by + 5], [63, by - 4],
        [63, by + 10], [35, by + 18], [7, by + 10]
      ], (x, y) => {
        if (y > by + 12) return C.V0;
        if (x < 35) return x < 14 ? C.V2 : C.V1;
        return x > 56 ? C.V0 : C.V1;
      });
      // Left cover gold bevel corner brackets
      poly([[7, by + 5], [14, by + 8], [14, by + 12], [7, by + 10]], C.Y2);
      seg(7, by + 5, 14, by + 8, C.Y3);
      put(10, by + 9, C.V3);
      // Right cover gold bevel corner brackets
      poly([[63, by + 5], [56, by + 8], [56, by + 12], [63, by + 10]], C.Y1);
      seg(56, by + 8, 63, by + 5, C.Y2);
      put(60, by + 9, C.V3);
      // Center gold spine clasp plate
      poly([[31, by + 11], [39, by + 11], [39, by + 18], [31, by + 18]], C.Y2);
      seg(32, by + 12, 38, by + 12, C.Y3);
      put(35, by + 15, C.R1);

      // Stacked parchment page edges along front
      poly([
        [10, by - 4], [35, by + 4], [60, by - 4],
        [60, by + 6], [35, by + 13], [10, by + 6]
      ], (x, y) => {
        const stripe = ((y - by) & 1) ? C.P1 : C.P0;
        return x < 35 ? (stripe === C.P1 ? C.P2 : C.P1) : stripe;
      });

      // Curved open left parchment page
      poly([
        [10, by - 8], [21, by - 12], [34, by - 4],
        [34, by + 8], [21, by + 2], [10, by + 1]
      ], (x, y) => {
        const u = (x - 10) / 24;
        if (u > 0.86) return C.P1;
        if (u < 0.25 && y < by - 4) return C.W;
        return u > 0.6 ? C.P2 : C.P3;
      });
      // Curved open right parchment page
      poly([
        [36, by - 4], [49, by - 12], [60, by - 8],
        [60, by + 1], [49, by + 2], [36, by + 8]
      ], (x, y) => {
        const u = (x - 36) / 24;
        if (u < 0.14) return C.P1;
        if (u > 0.72) return C.P2;
        return y < by - 3 ? C.P3 : C.P2;
      });
      // Center deep spine crease
      seg(35, by - 3, 35, by + 9, C.P0);
      // Decorative squiggle rune lines & arcane glyphs (no text)
      for (let i = 0; i < 3; i++) {
        seg(15, by - 5 + i * 3, 27, by - 2 + i * 3, C.I0);
        seg(43, by - 2 + i * 3, 55, by - 5 + i * 3, C.I0);
      }
      put(21, by - 7, C.V3);
      put(49, by - 7, C.Y2);

      // Animated turning page arching smoothly right -> center -> left
      const pt = (f % 24) / 24;
      const pAng = Math.PI * pt; // 0 = right, PI = left
      const tx = cx + Math.cos(pAng) * 20;
      const ty = by - 5 - Math.sin(pAng) * 14;
      const bx = cx + Math.cos(pAng) * 18;
      const by2 = by + 6 - Math.sin(pAng) * 10;
      poly([
        [cx, by - 3], [tx, ty], [bx, by2], [cx, by + 7]
      ], (x, y) => {
        if (pt > 0.45 && pt < 0.55) return C.W;
        return x < cx ? C.P3 : C.P2;
      });
      seg(tx, ty, bx, by2, C.P1);
      seg(cx, by - 3, tx, ty, C.W);

      // Crimson silk ribbon bookmark fluttering below spine
      const sway = Math.round(Math.sin(t * Math.PI * 2) * 2);
      poly([
        [33, by + 11], [37, by + 11],
        [38 + sway, by + 20], [35 + sway, by + 17], [32 + sway, by + 20]
      ], (x, y) => (x < 35 + sway * 0.4 ? C.R2 : C.R1));
    }, C.K, 2);

    // Floating golden stars & sparkles ascending from the magic book
    const stars = [
      [35, 0.0, 4, C.Y3],
      [21, 0.22, 3, C.Y2],
      [50, 0.4, 3, C.Y3],
      [28, 0.62, 2, C.G1],
      [43, 0.78, 3, C.Y2],
      [14, 0.5, 2, C.Y3],
      [56, 0.14, 2, C.V4]
    ];
    for (let i = 0; i < stars.length; i++) {
      const [bx0, ph, maxR, col] = stars[i];
      const u = (t + ph) % 1;
      const sy = by - 8 - u * 31;
      const sx = bx0 + Math.sin(u * Math.PI * 2 + i * 1.4) * 2.5;
      const r = u < 0.18 ? u / 0.18 * maxR : u > 0.78 ? (1 - u) / 0.22 * maxR : maxR;
      if (r >= 2) {
        layer(() => drawStar(sx, sy, r, col), C.K, 1);
      } else if (r >= 0.7) {
        put(sx, sy, C.W);
        put(sx - 1, sy, col); put(sx + 1, sy, col);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    px32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_magic_book_ui_16bit;
},
function(){
const gui_map_compass_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    P0: pack("#8a6139"), P1: pack("#b88852"), P2: pack("#dcb378"),
    P3: pack("#f2d59c"), P4: pack("#fff0c8"),
    G0: pack("#276b3e"), G1: pack("#469e54"), G2: pack("#70c46c"),
    W0: pack("#2f6fb0"), W1: pack("#5ea7e8"), W2: pack("#a6d9ff"),
    M0: pack("#5a4f4a"), M1: pack("#8a7e77"), W: pack("#ffffff"),
    R0: pack("#7a1426"), R1: pack("#cc2938"), R2: pack("#ff666d"),
    Y0: pack("#875214"), Y1: pack("#c28422"), Y2: pack("#f5c43d"), Y3: pack("#fff09e"),
    D0: pack("#e8e0cf"), D1: pack("#fff9eb"),
    S0: pack("#7b88a3"), S1: pack("#c8d3e8")
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    target[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      const sy = y + 0.01;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function disc(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= (r + 0.35) * (r + 0.35)) put(x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function seg(ax, ay, bx, by, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, c);
  }
  function layer(fn, edge = C.K, thick = 1) {
    target = tmp; x0 = N; y0 = N; x1 = 0; y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const e = edge ? thick : 0;
    for (let y = Math.max(2, y0 - e); y <= Math.min(N - 3, y1 + e); y++) {
      for (let x = Math.max(2, x0 - e); x <= Math.min(N - 3, x1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) {
            buf[i] = edge; break;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function glint(cx, cy, r) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      put(cx + k, cy, k === 0 ? C.W : C.Y3);
      put(cx, cy + k, k === 0 ? C.W : C.Y3);
    }
  }

  function render(f) {
    const t = f / 48;
    const shine = ((f * 2.1) % 90) - 20;
    const isShine = (x, y) => Math.abs((x + y * 0.5) - (shine + 14)) < 2.2;

    // Three-fold accordion parchment map
    layer(() => {
      // Left lit panel
      poly([[7, 17], [24, 12], [24, 51], [7, 56]], (x, y) => {
        if (isShine(x, y)) return C.W;
        if (x < 9 || y > 53) return C.P1;
        if (y < 18) return C.P4;
        return C.P3;
      });
      // Center shaded angled fold
      poly([[24, 12], [41, 18], [41, 57], [24, 51]], (x, y) => {
        if (isShine(x, y)) return C.P4;
        if (y > 54) return C.P0;
        if (x < 27) return C.P2;
        return C.P1;
      });
      // Right lit panel
      poly([[41, 18], [59, 12], [59, 51], [41, 57]], (x, y) => {
        if (isShine(x, y)) return C.W;
        if (x > 56 || y > 53) return C.P1;
        if (y < 18) return C.P4;
        return C.P3;
      });
      // Fold crease dividers
      seg(24, 13, 24, 50, C.P0);
      seg(41, 19, 41, 56, C.P0);

      // Cute terrain illustrations: mountains, pine trees, river, dashed trail, red X
      // Pine cluster left panel
      for (const [tx, ty] of [[12, 27], [17, 23], [14, 42], [19, 36]]) {
        poly([[tx, ty - 4], [tx + 3, ty + 2], [tx - 3, ty + 2]], (x) => (x < tx ? C.G2 : C.G0));
        put(tx, ty + 3, C.P0);
      }
      // Winding blue river across center and left-bottom
      seg(11, 36, 23, 31, C.W1); seg(12, 37, 24, 32, C.W0);
      seg(25, 32, 33, 38, C.W0); seg(26, 32, 34, 38, C.W1);
      seg(33, 38, 30, 49, C.W0); seg(34, 38, 31, 49, C.W2);
      // Mountain peaks upper-right
      poly([[45, 30], [50, 21], [55, 30]], (x) => (x < 50 ? C.M1 : C.M0));
      poly([[48, 24], [50, 21], [52, 24]], C.W);
      poly([[51, 31], [55, 24], [58, 31]], (x) => (x < 55 ? C.M1 : C.M0));
      put(55, 25, C.W);
      // Dashed brown trail toward compass & red X
      for (const [dx, dy] of [[13, 22], [16, 21], [19, 21], [22, 22], [28, 24], [32, 26], [36, 27], [46, 33]]) {
        put(dx, dy, C.R1);
      }
      // Landmark red X at upper-right coast
      seg(47, 27, 49, 29, C.R1); seg(49, 27, 47, 29, C.R1);
      put(48, 28, C.R2);
    }, C.K, 2);

    // Ornate brass pocket compass overlapping bottom-right of map
    const cx = 48, cy = 44;
    // Top bail ring of compass
    layer(() => {
      for (let a = 0; a < Math.PI * 2; a += 0.14) {
        const px = cx + Math.cos(a) * 3.8;
        const py = cy - 16.5 + Math.sin(a) * 3.4;
        put(px, py, Math.sin(a) < 0 ? C.Y3 : C.Y1);
      }
      poly([[cx - 2, cy - 14], [cx + 2, cy - 14], [cx + 2, cy - 11], [cx - 2, cy - 11]], C.Y2);
    }, C.K, 1);

    layer(() => {
      // Brass compass outer rim
      disc(cx, cy, 13.8, (x, y, dx, dy) => {
        const d = Math.hypot(dx, dy);
        if (d < 10.6) return 0;
        const nx = dx / d, ny = dy / d;
        const lum = -0.5 * nx - 0.65 * ny + (d > 12.6 ? -0.25 : 0.08);
        if (lum > 0.5) return C.Y3;
        if (lum > 0.1) return C.Y2;
        if (lum > -0.3) return C.Y1;
        return C.Y0;
      });
      // Ivory compass dial face
      disc(cx, cy, 10.6, (x, y, dx, dy) => {
        const d = Math.hypot(dx, dy);
        if (d > 9.4) return C.P1;
        return dx + dy < -2 ? C.W : dy > 4 ? C.D0 : C.D1;
      });
      // Subtle 4 cardinal tick marks (no letters)
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2;
        seg(cx + Math.cos(a) * 7.2, cy + Math.sin(a) * 7.2,
            cx + Math.cos(a) * 9.0, cy + Math.sin(a) * 9.0, k === 3 ? C.R1 : C.P0);
      }

      // Pivoting red/silver compass needle swinging smoothly around
      const swing = -0.95 + Math.sin(t * Math.PI * 2) * 1.15 + Math.sin(t * Math.PI * 4) * 0.25;
      const dx = Math.sin(swing), dy = -Math.cos(swing);
      const px = -dy, py = dx;
      // North red pointer half
      poly([
        [cx + dx * 8.6, cy + dy * 8.6],
        [cx + px * 2.8, cy + py * 2.8],
        [cx - px * 2.8, cy - py * 2.8]
      ], (x, y) => ((x - cx) * px + (y - cy) * py < 0 ? C.R2 : C.R1));
      // South silver pointer half
      poly([
        [cx - dx * 8.2, cy - dy * 8.2],
        [cx + px * 2.8, cy + py * 2.8],
        [cx - px * 2.8, cy - py * 2.8]
      ], (x, y) => ((x - cx) * px + (y - cy) * py < 0 ? C.S1 : C.S0));
      // Brass pivot cap center
      disc(cx, cy, 2.0, C.Y2);
      put(cx - 1, cy - 1, C.W);
      // Curved glass gleam on compass dial
      put(cx - 6, cy - 5, C.W); put(cx - 5, cy - 6, C.W);
    }, C.K, 2);

    // Sparkle pings on map corner and compass brass rim
    if (f >= 8 && f <= 16) glint(12, 17, [1, 2, 3, 3, 2, 1, 1, 0, 0][f - 8]);
    if (f >= 28 && f <= 36) glint(58, 35, [1, 2, 3, 3, 2, 1, 1, 0, 0][f - 28]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    px32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_map_compass_16bit;
},
function(){
const gui_daily_mission_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    B0: pack("#193066"), B1: pack("#2452a2"), B2: pack("#3878d8"),
    B3: pack("#61a5f5"), B4: pack("#a0d0ff"),
    P0: pack("#b3bdcf"), P1: pack("#dce3f0"), P2: pack("#f4f7fc"), P3: pack("#fffdf7"),
    M0: pack("#4b5873"), M1: pack("#7a8aa8"), M2: pack("#b8c8df"), M3: pack("#eaf2fc"),
    Y0: pack("#8c5514"), Y1: pack("#cc8a22"), Y2: pack("#f7c83e"), Y3: pack("#fff29e"),
    U0: pack("#94a3bd"), U1: pack("#c5d1e3"),
    L0: pack("#6a8ec2"), L1: pack("#a4c0e6"),
    W: pack("#ffffff")
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3 || !c) return;
    target[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function roundRect(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(0, r - i, i - (w - 1 - r));
        const dy = Math.max(0, r - j, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + 0.3) put(x + i, y + j, typeof fn === "function" ? fn(i, j, w, h) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      const sy = y + 0.01;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function layer(fn, edge = C.K, thick = 1) {
    target = tmp; x0 = N; y0 = N; x1 = 0; y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const e = edge ? thick : 0;
    for (let y = Math.max(3, y0 - e); y <= Math.min(N - 4, y1 + e); y++) {
      for (let x = Math.max(3, x0 - e); x <= Math.min(N - 4, x1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) {
            buf[i] = edge; break;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function star5(cx, cy, ro, ri, colLit, colShd, colCore) {
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5;
      const r = (k & 1) ? ri : ro;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    poly(pts, (x, y) => {
      if (Math.hypot(x - cx, y - cy) < 1.3 && colCore) return colCore;
      return (x - cx + y - cy < 0.8) ? colLit : colShd;
    });
  }
  function burst(cx, cy, r) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      put(cx + k, cy, k === 0 ? C.W : C.Y3);
      put(cx, cy + k, k === 0 ? C.W : C.Y3);
    }
  }

  function render(f) {
    const bob = Math.round(Math.sin(f / 48 * Math.PI * 2) * 0.7);
    const bx = 13, by = 13 + bob, bw = 42, bh = 48;
    const px = bx + 5, py = by + 6, pw = bw - 10, ph = bh - 12;

    // Pass 1: Blue beveled clipboard board + cream sheet + progress bars (no nested layer!)
    layer(() => {
      roundRect(bx, by, bw, bh, 5, (i, j, w, h) => {
        if (j >= h - 3) return C.B0;
        if (i >= w - 2) return C.B0;
        if (i <= 1 || j <= 1) return C.B4;
        if (i <= 3 || j <= 3) return C.B3;
        if (j >= h - 6) return C.B1;
        return C.B2;
      });
      for (const [rx, ry] of [[3, bh - 6], [bw - 4, bh - 6]]) {
        put(bx + rx, by + ry, C.M3);
        put(bx + rx + 1, by + ry + 1, C.B0);
      }

      // Cream lined sheet with curled dog-ear corner
      poly([
        [px, py], [px + pw, py],
        [px + pw, py + ph - 6], [px + pw - 6, py + ph],
        [px, py + ph]
      ], (x, y) => {
        if (y === py + ph - 1 || x === px + pw - 1) return C.P0;
        if (y < py + 5) return C.P1;
        return x + y < px + py + 24 ? C.P3 : C.P2;
      });
      rect(px + 2, py + ph, pw - 8, 2, C.B0);
      poly([
        [px + pw - 6, py + ph - 6],
        [px + pw, py + ph - 6],
        [px + pw - 6, py + ph]
      ], C.P0);
      poly([
        [px + pw - 6, py + ph - 6],
        [px + pw - 1, py + ph - 6],
        [px + pw - 6, py + ph - 1]
      ], C.W);
    }, C.K, 2);

    // Pass 2: Three star checklist rows drawn cleanly AFTER clipboard layer
    const starts = [4, 15, 26];
    for (let row = 0; row < 3; row++) {
      const sy = py + 10 + row * 10;
      const sx = px + 7;
      const age = (f - starts[row] + 48) % 48;
      const lit = age < 34;
      const pop = age < 6;

      layer(() => {
        if (lit) {
          star5(sx, sy, pop ? 4.8 : 4.2, 2.1,
            pop ? C.W : C.Y3,
            pop ? C.Y2 : C.Y1,
            pop ? C.W : C.Y3);
        } else {
          star5(sx, sy, 4.0, 2.0, C.U1, C.U0, null);
        }
      }, lit ? C.Y0 : C.M0, 1);

      // Progress bar lines right of star (no text)
      const barCol = lit ? C.B2 : C.L1;
      const barHi = lit ? C.B3 : C.P1;
      rect(sx + 7, sy - 2, 14, 2, barCol);
      rect(sx + 7, sy - 2, 11, 1, barHi);
      rect(sx + 7, sy + 1, 10, 2, lit ? C.L0 : C.P0);
      if (lit) {
        rect(sx + 22, sy - 2, 2, 2, C.Y2);
        put(sx + 22, sy - 2, C.Y3);
      }
      if (age >= 0 && age < 6) {
        burst(sx - 5, sy - 4, [1, 2, 3, 2, 1, 0][age]);
      }
    }

    // Pass 3: Top metallic spring clip clasp with moving sheen
    const clipX = 24, clipY = 7 + bob;
    const sheen = (f * 1.4) % 34;
    layer(() => {
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.1) {
        const ax = 34 + Math.cos(a) * 5.2;
        const ay = clipY + 4 + Math.sin(a) * 4.5;
        put(ax, ay, Math.sin(a) < -0.6 ? C.W : C.M2);
        put(ax, ay + 1, C.M1);
      }
      roundRect(clipX, clipY + 3, 20, 8, 2, (i, j) => {
        if (Math.abs(i - sheen) < 2) return C.W;
        if (j === 0 || j === 1) return C.M3;
        if (j >= 6) return C.M0;
        return j < 4 ? C.M2 : C.M1;
      });
      put(clipX + 2, clipY + 6, C.M0); put(clipX + 17, clipY + 6, C.M0);
      put(clipX + 2, clipY + 5, C.W); put(clipX + 17, clipY + 5, C.W);
    }, C.K, 2);

    if (f >= 28 && f <= 40) {
      const idx = f - 28;
      burst(53, 18, idx < 7 ? [0, 1, 2, 3, 2, 1, 0][idx] : 0);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    px32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_daily_mission_16bit;
},
function(){
const gui_event_banner_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    R0: pack("#691224"), R1: pack("#a61e2e"), R2: pack("#de323c"),
    R3: pack("#ff6259"), R4: pack("#ffa094"),
    C0: pack("#8c99b5"), C1: pack("#cbd5e8"), C2: pack("#eef3fa"), W: pack("#ffffff"),
    Y0: pack("#945814"), Y1: pack("#cf8f22"), Y2: pack("#f9cb3e"), Y3: pack("#fff3a3"),
    H0: pack("#222b45"), H1: pack("#3d4d75"), H2: pack("#687da8"),
    A0: pack("#40b8ff"), M0: pack("#4fe08c"), P0: pack("#ff66a3")
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    target[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      const sy = y + 0.01;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function rotEll(cx, cy, rx, ry, ang, fn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1.04) put(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function seg(ax, ay, bx, by, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) put(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, c);
  }
  function layer(fn, edge = C.K, thick = 1) {
    target = tmp; x0 = N; y0 = N; x1 = 0; y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const e = edge ? thick : 0;
    for (let y = Math.max(2, y0 - e); y <= Math.min(N - 3, y1 + e); y++) {
      for (let x = Math.max(2, x0 - e); x <= Math.min(N - 3, x1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) {
            buf[i] = edge; break;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function star5(cx, cy, ro, ri, rot) {
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = rot + k * Math.PI / 5;
      const r = (k & 1) ? ri : ro;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    poly(pts, (x, y) => {
      if (Math.hypot(x - cx, y - cy) < 1.3) return C.W;
      return (x - cx + y - cy < 0.5) ? C.Y3 : (y - cy > 1 ? C.Y1 : C.Y2);
    });
  }

  function render(f) {
    const t = f / 36;
    // Energetic pump bounce synchronized with bursts
    const pulse = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2)), 2);
    const ox = Math.round(pulse * 1.5);
    const oy = -Math.round(pulse * 2);

    // Flying golden stars & colorful confetti bursting upper-right from megaphone bell
    const conf = [
      [0.0, 0.72, -0.58, C.A0, 3, 2],
      [0.18, 0.85, -0.25, C.P0, 4, 2],
      [0.36, 0.48, -0.82, C.M0, 3, 2],
      [0.54, 0.92, -0.05, C.Y2, 3, 2],
      [0.72, 0.60, -0.74, C.P0, 3, 2],
      [0.86, 0.82, -0.45, C.M0, 4, 2]
    ];
    for (let i = 0; i < conf.length; i++) {
      const [ph, vx, vy, col, w, h] = conf[i];
      const u = (t + ph) % 1;
      const px = 38 + vx * (6 + u * 23);
      const py = 27 + vy * (4 + u * 18) + u * u * 7;
      const spin = u * Math.PI * 4 + i;
      const ca = Math.cos(spin), sa = Math.sin(spin);
      layer(() => {
        poly([
          [px - ca * w * 0.5 - sa * h * 0.5, py - sa * w * 0.5 + ca * h * 0.5],
          [px + ca * w * 0.5 - sa * h * 0.5, py + sa * w * 0.5 + ca * h * 0.5],
          [px + ca * w * 0.5 + sa * h * 0.5, py + sa * w * 0.5 - ca * h * 0.5],
          [px - ca * w * 0.5 + sa * h * 0.5, py - sa * w * 0.5 - ca * h * 0.5]
        ], (x, y) => (y < py ? col : col));
        put(px, py, C.W);
      }, C.K, 1);
    }

    // Two bold golden shooting stars bursting out
    const starList = [
      [0.05, 0.78, -0.58, 5.8],
      [0.52, 0.56, -0.82, 4.6],
      [0.75, 0.94, -0.22, 4.2]
    ];
    for (let i = 0; i < starList.length; i++) {
      const [ph, vx, vy, mr] = starList[i];
      const u = (t + ph) % 1;
      const sx = 39 + vx * (6 + u * 22);
      const sy = 26 + vy * (4 + u * 17) + u * u * 4;
      const r = mr * (u < 0.2 ? 0.55 + u * 2.25 : u > 0.78 ? (1 - u) / 0.22 * 0.95 : 1.0);
      if (r > 1.8) {
        layer(() => star5(sx, sy, r, r * 0.45, -Math.PI / 2 + u * Math.PI), C.K, 1);
      }
    }

    // Dynamic pistol grip handle descending below megaphone
    layer(() => {
      poly([
        [20 + ox, 40 + oy], [26 + ox, 37 + oy],
        [33 + ox, 54 + oy], [26 + ox, 57 + oy]
      ], (x, y) => {
        if (x < 25 + ox) return C.H2;
        if (x < 29 + ox) return C.H1;
        return C.H0;
      });
      // Grip finger ridges
      for (const ry of [43, 47, 51]) {
        seg(22 + ox, ry + oy, 29 + ox, ry - 2 + oy, C.H0);
      }
    }, C.K, 2);

    // Chunky sculpted red-and-cream megaphone tilted upper-right
    layer(() => {
      // Rear rounded mouthpiece cap
      rotEll(13 + ox, 43 + oy, 4.5, 6.2, -0.58, (x, y, u, v) => {
        return v < -0.3 ? C.C2 : v < 0.35 ? C.C1 : C.C0;
      });

      // Conical flared red body
      poly([
        [12 + ox, 38 + oy], [31 + ox, 16 + oy],
        [45 + ox, 40 + oy], [17 + ox, 47 + oy]
      ], (x, y) => {
        const dx = x - (13 + ox), dy = y - (43 + oy);
        const along = dx * 0.84 - dy * 0.54;
        const perp = dx * 0.54 + dy * 0.84;
        // Bold cream stripe band near front
        if (along > 18.5 && along < 23.0) {
          return perp < -4 ? C.W : perp < 2 ? C.C2 : C.C0;
        }
        if (perp < -5.5) return C.R4;
        if (perp < -1.5) return C.R3;
        if (perp < 3.5) return C.R2;
        if (perp < 7.5) return C.R1;
        return C.R0;
      });

      // Flared cream bell lip oval opening
      rotEll(38 + ox, 28 + oy, 7.6, 14.5, -0.58, (x, y, u, v, d) => {
        if (d > 0.72) return v < -0.2 ? C.W : v < 0.3 ? C.C2 : C.C0;
        // Hollow interior glowing warm gold/dark wine shadow
        return (u < 0.15 && d < 0.55) ? C.R0 : (u > 0.2 ? C.Y2 : C.R1);
      });
      // Inner speaker cone center dot
      rotEll(37 + ox, 29 + oy, 2.8, 4.5, -0.58, C.Y3);
      put(36 + ox, 28 + oy, C.W);

      // Glossy white highlight streak along upper horn ridge
      seg(16 + ox, 35 + oy, 28 + ox, 21 + oy, C.W);
      seg(17 + ox, 36 + oy, 28 + ox, 22 + oy, C.R4);
    }, C.K, 2);

    // Crisp action sound lines puffing near bell rim on peak pump
    if (pulse > 0.45) {
      seg(47 + ox, 24 + oy, 52 + ox, 22 + oy, C.Y3);
      seg(48 + ox, 31 + oy, 53 + ox, 32 + oy, C.W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    render(f);
    px32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_event_banner_16bit;
}
]);
