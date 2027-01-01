window.pixelBatch("9151-hi",[
function(){
const char_tennis_player_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = buf, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function darkInk(c, tr = 18, tg = 16, tb = 32, k = 0.28) {
    return pack((tr + (c & 255) * k) | 0, (tg + ((c >> 8) & 255) * k) | 0, (tb + ((c >> 16) & 255) * k) | 0);
  }
  function dim(c, f) {
    return pack(((c & 255) * f) | 0, (((c >> 8) & 255) * f) | 0, (((c >> 16) & 255) * f) | 0);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, t, x, y, d = 0.3) {
    const b = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const k = Math.floor((t + b * d / ramp.length) * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }

  const R = {
    skin: ["#b9705b", "#da927a", "#f2b69a", "#ffd6bc", "#fff0e2"].map(hex),
    cheek: hex("#f48fa0"),
    hair: ["#3e1e10", "#6c391a", "#a25e2c", "#d28c42", "#f4be70", "#ffe4a8"].map(hex),
    white: ["#96a6c4", "#bccae2", "#e0e8f6", "#f8fbff", "#ffffff"].map(hex),
    blue: ["#122c6a", "#1e4aa4", "#3270d6", "#5ea0f4", "#a2d0ff"].map(hex),
    racket: ["#5a1024", "#981c36", "#d8324c", "#ff7486"].map(hex),
    ball: ["#8ea812", "#c6dc22", "#eaf63c", "#ffff9a"].map(hex),
    grip: ["#4a5268", "#8896b0", "#ced8ea"].map(hex),
    eye: hex("#221828"),
    iris: hex("#3268c8"),
    w: hex("#fffdf8")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / a, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const Rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - Rm); y <= Math.ceil(Math.max(y0, y1) + Rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Rm); x <= Math.ceil(Math.max(x0, x1) + Rm); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        if (s < 0) s = 0; else if (s > 1) s = 1;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const rad = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= rad * rad) px(x, y, typeof fn === "function" ? fn(x, y, ex / rad, ey / rad, s) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function curvePts(ctrl, steps = 6) {
    const pts = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([
          0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    pts.push(ctrl[ctrl.length - 1]);
    return pts;
  }
  function part(fn, edge = "sel", shadow = true) {
    dst = lay; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0), x1 = Math.min(N - 5, bx1);
    const y0 = Math.max(4, by0), y1 = Math.min(N - 5, by1);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge) {
          const nb = lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N];
          if (nb) buf[i] = edge === "sel" ? darkInk(nb) : edge;
          else if (shadow && buf[i] && (lay[i - N * 2] || lay[i - N - 1])) buf[i] = dim(buf[i], 0.74);
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const hop = Math.round(Math.abs(Math.sin(ph * 2)) * -7);
    const footY = Math.round(hop * 0.35);
    const swing = Math.sin(ph) * 0.42;
    const pw = Math.sin(ph * 2 - 0.5) * 4.5;
    const blink = (f >= 30 && f <= 32);

    buf.fill(0);

    // Athletic bent legs with ribbed white socks & blue-accented sneakers
    part(() => {
      cap(56, 108 + hop, 51, 125 + hop * 0.5, 6.2, 4.8, (x, y, nx) => pick(R.skin, 0.72 - nx * 0.32, x, y));
      cap(51, 125 + hop * 0.5, 48, 138 + footY, 4.6, 4.0, (x, y, nx, ny, s) => {
        if (s > 0.35) return pick(R.white, 0.8 - nx * 0.3, x, y);
        return pick(R.skin, 0.68 - nx * 0.3, x, y);
      });
      ell(45, 141 + footY, 10.5, 5.2, (x, y, u, v) => v > 0.3 ? R.blue[1] : pick(R.white, 0.85 - u * 0.25 - v * 0.25, x, y));
      seg(39, 140 + footY, 51, 140 + footY, R.blue[2], 1.5);
    });
    part(() => {
      cap(76, 108 + hop, 84, 125 + hop * 0.5, 6.2, 4.8, (x, y, nx) => pick(R.skin, 0.66 - nx * 0.32, x, y));
      cap(84, 125 + hop * 0.5, 89, 138 + footY, 4.6, 4.0, (x, y, nx, ny, s) => {
        if (s > 0.35) return pick(R.white, 0.72 - nx * 0.3, x, y);
        return pick(R.skin, 0.62 - nx * 0.3, x, y);
      });
      ell(93, 141 + footY, 10.8, 5.2, (x, y, u, v) => v > 0.3 ? R.blue[0] : pick(R.white, 0.78 - u * 0.25 - v * 0.25, x, y));
      seg(87, 140 + footY, 99, 140 + footY, R.blue[2], 1.5);
    });

    // Crisp flaring pleated tennis skirt & fitted athletic polo shirt
    part(() => {
      const flare = Math.abs(Math.sin(ph * 2)) * 2;
      poly(curvePts([
        [49, 91 + hop], [83, 91 + hop], [96 + flare, 114 + hop],
        [78, 117 + hop], [66, 115 + hop], [52, 117 + hop], [36 - flare, 114 + hop]
      ], 3), (x, y) => {
        const ny = (y - 91 - hop) / 26;
        const u = (x - 66) / (18 + ny * 12);
        const pleat = Math.sin((u * 3.8) * Math.PI);
        if (ny > 0.84) return pick(R.blue, 0.68 - u * 0.28 + pleat * 0.08, x, y);
        return pick(R.white, 0.74 - u * 0.26 + pleat * 0.2, x, y);
      });
      // Tapered athletic white polo torso
      poly(curvePts([
        [48, 67 + hop], [82, 67 + hop], [79, 82 + hop], [84, 93 + hop],
        [48, 93 + hop], [52, 82 + hop]
      ], 4), (x, y) => {
        const u = (x - 48) / 36;
        if (y > 88 + hop) return pick(R.blue, 0.68 - u * 0.35, x, y);
        return pick(R.white, 0.84 - u * 0.42 + (Math.sin(u * 6) * 0.05), x, y);
      });
      // Blue polo collar & V placket
      poly([[56, 66 + hop], [74, 66 + hop], [66, 77 + hop]], (x, y) => pick(R.blue, 0.72 - (x - 56) * 0.02, x, y));
      seg(55, 67 + hop, 65, 76 + hop, R.white[4], 1.5);
    });

    // Left arm balancing out with blue terry wristband
    part(() => {
      cap(49, 71 + hop, 32, 84 + hop, 5.0, 3.8, (x, y, nx, ny, s) => {
        if (s > 0.68 && s < 0.92) return pick(R.blue, 0.72 - ny * 0.3, x, y);
        return pick(R.skin, 0.74 - ny * 0.3, x, y);
      });
      ell(29, 87 + hop, 4.8, 4.2, (x, y, u, v) => pick(R.skin, 0.72 - u * 0.2 - v * 0.3, x, y));
    });

    // Bouncy golden-brown ponytail sweeping behind head
    part(() => {
      poly(curvePts([
        [52, 36 + hop], [37, 32 + hop + pw * 0.5], [24, 43 + hop + pw],
        [34, 49 + hop + pw * 0.8], [32, 57 + hop + pw], [45, 50 + hop + pw * 0.4],
        [53, 43 + hop]
      ], 4), (x, y) => pick(R.hair, 0.7 - (y - 33 - hop) * 0.02 + Math.sin(x * 0.3) * 0.08, x, y));
      ell(51, 38 + hop, 3.8, 4.2, R.blue[3]);
    });

    // Head with sculpted jawline, warm grin & blue sun visor
    part(() => {
      poly([[60, 57 + hop], [70, 57 + hop], [70, 67 + hop], [60, 67 + hop]], (x, y) => pick(R.skin, 0.42 - (x - 60) * 0.03, x, y));
      poly(curvePts([
        [50, 34 + hop], [80, 34 + hop], [82, 48 + hop], [76, 58 + hop],
        [66, 61 + hop], [55, 58 + hop], [48, 48 + hop]
      ], 4), (x, y) => pick(R.skin, 0.68 - (x - 50) * 0.012 - (y - 34 - hop) * 0.01, x, y));
      ell(54, 52 + hop, 3.8, 2.2, R.cheek);
      ell(76, 52 + hop, 3.8, 2.2, R.cheek);
      if (blink) {
        seg(55, 47 + hop, 61, 47 + hop, R.eye, 2);
        seg(69, 47 + hop, 75, 47 + hop, R.eye, 2);
      } else {
        for (const ex of [59, 72]) {
          ell(ex, 46 + hop, 3.3, 4.3, R.w);
          ell(ex + 0.5, 46 + hop, 2.3, 3.4, (x, y, u, v) => v < -0.25 ? R.eye : R.iris);
          seg(ex - 3, 42 + hop, ex + 3, 42 + hop, R.eye, 1.5);
          px(ex - 1, 44 + hop, R.w);
        }
      }
      poly([[62, 54 + hop], [71, 54 + hop], [69, 57 + hop], [64, 57 + hop]], R.w);
      seg(61, 53 + hop, 72, 53 + hop, R.eye, 1.2);
      // Sunlit golden-brown hair crown poking through open visor
      poly(curvePts([
        [46, 36 + hop], [46, 21 + hop], [58, 15 + hop], [74, 15 + hop],
        [84, 24 + hop], [83, 35 + hop], [73, 32 + hop], [65, 35 + hop],
        [55, 31 + hop]
      ], 4), (x, y) => {
        const strand = Math.sin(x * 0.4) * 0.1;
        return pick(R.hair, 0.72 - (x - 46) * 0.008 - (y - 15 - hop) * 0.015 + strand, x, y);
      });
      // Royal blue open sun visor headband & curved peak
      poly([[45, 29 + hop], [83, 29 + hop], [83, 35 + hop], [45, 35 + hop]], (x, y) => pick(R.blue, 0.72 - (x - 45) * 0.014, x, y));
      poly([[49, 34 + hop], [94, 34 + hop], [90, 41 + hop], [54, 41 + hop]], (x, y) => pick(R.blue, 0.76 - (y - 34 - hop) * 0.1 - (x - 49) * 0.008, x, y));
      seg(51, 35 + hop, 91, 35 + hop, R.blue[4], 1.5);
    });

    // Right arm swinging smooth red-framed tournament tennis racket!
    const hx = 97, hy = 79 + hop;
    const ang = -0.82 + swing;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      cap(80, 71 + hop, hx, hy, 5.0, 4.0, (x, y, nx, ny, s) => {
        if (s > 0.65 && s < 0.9) return pick(R.blue, 0.68 - ny * 0.3, x, y);
        return pick(R.skin, 0.68 - ny * 0.3, x, y);
      });
      // Tapered white-taped handle + forked throat
      const rx0 = hx + ca * 17, ry0 = hy + sa * 17;
      const rcx = hx + ca * 44, rcy = hy + sa * 44;
      seg(hx, hy, rx0, ry0, R.white[3], 5);
      seg(hx, hy, rx0, ry0, R.grip[1], 1.5);
      seg(rx0, ry0, rcx - ca * 14 - sa * 10, rcy - sa * 14 + ca * 10, R.racket[2], 3.5);
      seg(rx0, ry0, rcx - ca * 14 + sa * 10, rcy - sa * 14 - ca * 10, R.racket[2], 3.5);
      // Crisscross string bed inside oval head
      for (let i = -16; i <= 16; i += 4) {
        for (let j = -12; j <= 12; j += 4) {
          if ((i / 19) ** 2 + (j / 14) ** 2 < 0.85) {
            const sx = rcx + ca * i - sa * j, sy = rcy + sa * i + ca * j;
            px(sx, sy, R.white[2]);
            px(sx + ca * 1.5, sy + sa * 1.5, R.grip[2]);
          }
        }
      }
      // Smooth tubular crimson racket rim built from ring segments
      const outer = [];
      for (let k = 0; k < 44; k++) {
        const a = k * Math.PI * 2 / 44;
        const li = Math.cos(a) * 19.5, lj = Math.sin(a) * 14.5;
        outer.push([rcx + ca * li - sa * lj, rcy + sa * li + ca * lj, lj]);
      }
      for (let k = 0; k < 44; k++) {
        const a = outer[k], b = outer[(k + 1) % 44];
        seg(a[0], a[1], b[0], b[1], a[2] < -4 ? R.racket[3] : (a[2] > 6 ? R.racket[0] : R.racket[2]), 3.5);
      }
      // Hand gripping handle
      ell(hx, hy, 5.2, 4.8, (x, y, u, v) => pick(R.skin, 0.7 - u * 0.2 - v * 0.3, x, y));
    });

    // Fuzzy bouncing neon-yellow tennis ball with crisp white curved seam
    const bx = 132, by = Math.round(28 + Math.sin(ph * 2) * 9);
    part(() => {
      ell(bx, by, 9.2, 9.2, (x, y, u, v) => pick(R.ball, 0.72 - u * 0.38 - v * 0.38, x, y));
      const spin = ph * 2;
      for (let k = -8; k <= 8; k++) {
        const sx = bx + Math.cos(spin + k * 0.16) * 5.2;
        const sy = by + k * 0.88;
        if ((sx - bx) ** 2 + (sy - by) ** 2 < 68) px(sx, sy, R.w);
      }
    }, R.ball[0]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_tennis_player_hi;
},
function(){
const char_painter_artist_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = buf, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function darkInk(c, tr = 22, tg = 12, tb = 22, k = 0.28) {
    return pack((tr + (c & 255) * k) | 0, (tg + ((c >> 8) & 255) * k) | 0, (tb + ((c >> 16) & 255) * k) | 0);
  }
  function dim(c, f) {
    return pack(((c & 255) * f) | 0, (((c >> 8) & 255) * f) | 0, (((c >> 16) & 255) * f) | 0);
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, t, x, y, d = 0.34) {
    const b = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const k = Math.floor((t + b * d / ramp.length) * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }

  const R = {
    beret: ["#4d0e20", "#7c182e", "#b42438", "#e23e44", "#ff7466", "#ffa896"].map(hex),
    hair: ["#211110", "#3f221a", "#663a28", "#8f5638", "#bc7c54"].map(hex),
    skin: ["#b9705b", "#da927a", "#f2b69a", "#ffd6bc", "#fff0e2"].map(hex),
    cheek: hex("#f48fa0"),
    smock: ["#a2a9bf", "#c6cde0", "#e6eaf5", "#fcfdff"].map(hex),
    cravat: ["#122e68", "#2050a8", "#3676d8", "#74b0f6"].map(hex),
    pants: ["#1d192c", "#322b4a", "#4e4470"].map(hex),
    wood: ["#3b1f0f", "#663a1c", "#985c2c", "#c8884c", "#e8b474"].map(hex),
    metal: ["#5c6882", "#9aa8c2", "#d8e4f6", "#ffffff"].map(hex),
    ptR: hex("#f03c4c"),
    ptY: hex("#ffd438"),
    ptB: hex("#388cf2"),
    ptG: hex("#46cc64"),
    eye: hex("#261822"),
    w: hex("#fffdf8")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / a, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const Rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - Rm); y <= Math.ceil(Math.max(y0, y1) + Rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Rm); x <= Math.ceil(Math.max(x0, x1) + Rm); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        if (s < 0) s = 0; else if (s > 1) s = 1;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const rad = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= rad * rad) px(x, y, typeof fn === "function" ? fn(x, y, ex / rad, ey / rad) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function curvePts(ctrl, steps = 6) {
    const pts = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([
          0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    pts.push(ctrl[ctrl.length - 1]);
    return pts;
  }
  function part(fn, edge = "sel", shadow = true) {
    dst = lay; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0), x1 = Math.min(N - 5, bx1);
    const y0 = Math.max(4, by0), y1 = Math.min(N - 5, by1);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge) {
          const nb = lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N];
          if (nb) buf[i] = edge === "sel" ? darkInk(nb) : edge;
          else if (shadow && buf[i] && (lay[i - N * 2] || lay[i - N - 1])) buf[i] = dim(buf[i], 0.74);
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn, edge = "sel") {
    const prev = buf.slice(); buf.fill(0);
    part(fn, edge, false);
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    buf.set(prev);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(spr, dx = 0, dy = 0) {
    const d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < spr.idx.length; i++) {
      const j = spr.idx[i] + d;
      if (j >= 0 && j < N * N) buf[j] = spr.col[i];
    }
  }

  const legsSpr = bake(() => {
    for (const [lx, sx] of [[57, 53], [83, 84]]) {
      poly([[lx, 114], [lx + 15, 114], [lx + 14, 138], [lx + 1, 138]], (x, y) => pick(R.pants, 0.62 - (x - lx) * 0.03, x, y));
      ell(sx + 9, 141, 11.4, 5.8, (x, y, u, v) => v > 0.3 ? R.wood[0] : pick(R.wood, 0.62 - u * 0.25 - v * 0.3, x, y));
    }
  });

  const smockSpr = bake(() => {
    poly(curvePts([
      [54, 68], [100, 68], [108, 102], [112, 121], [94, 124],
      [77, 120], [58, 124], [43, 121], [47, 102]
    ], 4), (x, y) => {
      const ny = (y - 68) / 56;
      const u = (x - 77) / (23 + ny * 11);
      const fold = Math.sin(u * 3.4 * Math.PI) * 0.12;
      return pick(R.smock, 0.72 - u * 0.36 + fold + (hash2(x, y) - 0.5) * 0.03, x, y);
    });
    // Colorful organic oil-paint splatters on smock
    ell(57, 103, 4.2, 3.0, R.ptR); px(59, 108, R.ptR);
    ell(64, 109, 2.5, 2.2, R.ptY);
    ell(89, 105, 4.0, 3.2, R.ptB); px(92, 110, R.ptB);
    ell(79, 112, 3.0, 2.2, R.ptG);
    ell(95, 94, 2.4, 2.2, R.ptR);
    // Satin cerulean bow cravat tie
    ell(69, 73, 6.2, 4.2, (x, y, u, v) => pick(R.cravat, 0.74 - u * 0.2 - v * 0.3, x, y));
    ell(84, 73, 6.2, 4.2, (x, y, u, v) => pick(R.cravat, 0.62 - u * 0.25 - v * 0.3, x, y));
    poly([[74, 74], [79, 74], [83, 89], [77, 86], [71, 89]], (x, y) => pick(R.cravat, 0.68 - (y - 74) * 0.02, x, y));
    ell(77, 73, 3.2, 3.0, R.cravat[3]);
    // Puffy artist shoulder sleeves
    ell(50, 81, 9.5, 11.5, (x, y, u, v) => pick(R.smock, 0.8 - u * 0.28 - v * 0.22, x, y));
    ell(104, 81, 9.5, 11.5, (x, y, u, v) => pick(R.smock, 0.62 - u * 0.3 - v * 0.22, x, y));
  });

  const paletteSpr = bake(() => {
    // Kidney-shaped walnut wood palette with organic wood grain
    part(() => {
      ell(41, 96, 21.5, 14.5, (x, y, u, v) => {
        const grain = Math.sin((y * 0.35 + snoise(x * 0.08, y * 0.08) * 4.5)) * 0.12;
        return pick(R.wood, 0.68 - u * 0.3 - v * 0.34 + grain, x, y);
      });
      // Thumb hole cutout
      ell(49, 98, 4.2, 3.4, R.wood[0]);
      // Glossy wet oil paint mounds
      for (const [ox, oy, c] of [[29, 90, R.ptR], [39, 87, R.ptY], [49, 89, R.ptB], [31, 101, R.ptG], [40, 104, R.w]]) {
        ell(ox, oy, 4.0, 3.2, c);
        px(ox - 1, oy - 1, R.w);
      }
    }, R.wood[0]);
    part(() => {
      ell(50, 99, 5.2, 4.5, (x, y, u, v) => pick(R.skin, 0.7 - u * 0.2 - v * 0.3, x, y));
    });
  });

  function drawHead(bob, blink) {
    part(() => {
      ell(77, 49 + bob, 25.5, 22.0, (x, y, u, v) => pick(R.hair, 0.42 - u * 0.24 - v * 0.24, x, y));
      // Soft rounded artist face
      poly(curvePts([
        [60, 37 + bob], [94, 37 + bob], [96, 51 + bob], [88, 63 + bob],
        [77, 67 + bob], [66, 63 + bob], [58, 51 + bob]
      ], 4), (x, y) => pick(R.skin, 0.66 - (x - 60) * 0.008 - (y - 37 - bob) * 0.008, x, y));
      ell(63, 55 + bob, 4.4, 2.5, R.cheek);
      ell(91, 55 + bob, 4.4, 2.5, R.cheek);
      if (blink) {
        seg(65, 50 + bob, 72, 50 + bob, R.eye, 2);
        seg(82, 50 + bob, 89, 50 + bob, R.eye, 2);
      } else {
        for (const ex of [69, 85]) {
          ell(ex, 49 + bob, 3.6, 4.8, R.w);
          ell(ex, 50 + bob, 2.6, 3.8, R.eye);
          px(ex - 1, 47 + bob, R.w);
        }
      }
      seg(72, 58 + bob, 82, 58 + bob, R.eye, 1.5);
      // Soft chestnut curls peeking beneath beret
      ell(56, 48 + bob, 6.5, 8.2, (x, y, u, v) => pick(R.hair, 0.62 - u * 0.25 - v * 0.25, x, y));
      ell(98, 48 + bob, 6.5, 8.2, (x, y, u, v) => pick(R.hair, 0.45 - u * 0.25 - v * 0.25, x, y));
      poly(curvePts([[58, 42 + bob], [68, 34 + bob], [77, 40 + bob], [87, 34 + bob], [96, 42 + bob], [91, 31 + bob], [63, 31 + bob]], 3), (x, y) => pick(R.hair, 0.68 - (x - 58) * 0.01, x, y));
      // Jaunty plush crimson wool beret tilted across crown
      poly(curvePts([
        [44, 34 + bob], [50, 20 + bob], [72, 15 + bob], [97, 20 + bob],
        [106, 32 + bob], [96, 39 + bob], [68, 35 + bob], [48, 38 + bob]
      ], 4), (x, y) => {
        const u = (x - 44) / 62;
        const v = (y - 15 - bob) / 24;
        const felt = (hash2(x, y) - 0.5) * 0.06;
        return pick(R.beret, 0.78 - u * 0.38 - v * 0.24 + felt, x, y);
      });
      // Cute top beret stem nub
      cap(71, 15 + bob, 67, 10 + bob, 2.2, 1.8, R.beret[2]);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 2.2);
    const dx = Math.round(Math.sin(ph) * 9.5);
    const dy = Math.round(Math.cos(ph * 2) * 6.5);
    const blink = (f >= 32 && f <= 34);
    const pCols = [R.ptR, R.ptY, R.ptB, R.ptG];
    const tipCol = pCols[Math.floor(f / 12) % 4];

    buf.fill(0);
    stamp(legsSpr, 0, 0);
    stamp(smockSpr, 0, bob);
    drawHead(bob, blink);
    stamp(paletteSpr, 0, bob);

    // Right arm gracefully sweeping long paintbrush in figure-8
    const bx = 115 + Math.round(dx * 0.45), by = 86 + bob + Math.round(dy * 0.45);
    const tx = 132 + dx, ty = 54 + dy;
    part(() => {
      cap(101, 84 + bob, bx, by, 5.2, 4.4, (x, y, nx, ny) => pick(R.smock, 0.74 - ny * 0.32, x, y));
      // Turned wooden brush shaft
      seg(bx - 4, by + 11, tx - 4, ty + 6, R.wood[3], 3.5);
      seg(bx - 5, by + 10, tx - 5, ty + 5, R.wood[4], 1);
      // Shiny silver ferrule
      seg(tx - 4, ty + 6, tx, ty, R.metal[2], 4);
      seg(tx - 4, ty + 5, tx, ty - 1, R.metal[3], 1.5);
      // Wet glossy colored brush bristles
      poly([[tx - 2, ty], [tx + 6, ty - 10], [tx + 7, ty - 2], [tx + 2, ty + 2]], tipCol);
      px(tx + 3, ty - 6, R.w);
      ell(bx, by, 5.4, 5.0, (x, y, u, v) => pick(R.skin, 0.7 - u * 0.22 - v * 0.3, x, y));
    });

    // Sparkling orbiting pigment droplets near brush tip
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const px0 = 128 + dx * 0.5 + Math.cos(u * Math.PI * 2 + i) * 12;
      const py0 = 40 + i * 11 + Math.sin(u * Math.PI * 2) * 5;
      const c = pCols[(i + Math.floor(f / 12)) % 4];
      part(() => {
        ell(px0, py0, 2.5, 3.0, c);
        px(px0 - 1, py0 - 1, R.w);
      }, darkInk(c), false);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_painter_artist_hi;
},
function(){
const mon_blue_slime_drop_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = buf, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, t, x, y, d = 0.28) {
    const b = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const k = Math.floor((t + b * d / ramp.length) * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }

  const R = {
    slime: ["#07245e", "#0c4296", "#1668cc", "#2692ed", "#50befc", "#8be0ff", "#cbf4ff", "#f2fcff"].map(hex),
    cheek: hex("#ff88ab"),
    eye: hex("#14152b"),
    mouthD: hex("#661238"),
    mouthL: hex("#eb4e7e"),
    w: hex("#ffffff"),
    ink: hex("#072258")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / a, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = R.ink) {
    dst = lay; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0), x1 = Math.min(N - 5, bx1);
    const y0 = Math.max(4, by0), y1 = Math.min(N - 5, by1);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const sCycle = Math.sin(ph * 2);
    const hop = Math.round(Math.max(0, Math.sin(ph)) * -15);
    const squish = sCycle * 0.14;
    const rx = 49 * (1 + squish);
    const ry = 46 * (1 - squish * 0.86);
    const cx = 82;
    const baseY = 136 + hop;
    const tipLean = Math.sin(ph - 0.6) * 9.5;
    const squint = (sCycle > 0.62);

    buf.fill(0);

    // Translucent water-drop slime dome with internal caustics & sky reflections!
    part(() => {
      const topH = ry * 2.08;
      for (let y = Math.floor(baseY - topH); y <= Math.ceil(baseY); y++) {
        const t = (baseY - y) / topH;
        if (t < 0 || t > 1.0) continue;
        let half;
        if (t < 0.34) {
          half = rx * Math.sqrt(Math.max(0, 1 - Math.pow((0.34 - t) / 0.34, 2) * 0.82));
        } else {
          const u = (t - 0.34) / 0.66;
          half = rx * Math.pow(Math.max(0, 1 - u), 1.3) * (1 + Math.sin(u * Math.PI) * 0.24);
        }
        const ox = Math.pow(Math.max(0, t - 0.44) / 0.56, 1.75) * tipLean;
        const left = Math.round(cx + ox - half), right = Math.round(cx + ox + half);
        for (let x = left; x <= right; x++) {
          const u = (x - (cx + ox)) / (half || 1);
          const ed = 1 - Math.abs(u);
          // Multi-layered refractive liquid shading
          let l = 0.48 - u * 0.24 + (t - 0.3) * 0.22;
          // Deep outer Fresnel dark blue thickness rim
          if (ed < 0.14) l -= (0.14 - ed) * 2.2;
          // Glowing turquoise caustic floor-bounce light inside lower belly!
          if (t > 0.08 && t < 0.28 && Math.abs(u) < 0.72) {
            const caustic = Math.sin(u * 6 + ph * 2) * 0.08 + (1 - Math.abs(t - 0.17) / 0.11) * 0.28;
            l = Math.max(l, 0.55 + caustic);
          }
          if (t < 0.06) l = 0.08;
          // Bright translucent upper-left edge rim
          if (u < -0.58 && u > -0.88 && t > 0.32 && t < 0.78) l += 0.2;
          px(x, y, pick(R.slime, l, x, y));
        }
      }

      // Crisp curved dual sky-reflection specular highlight on upper-left dome
      const hlX = cx - rx * 0.36, hlY = baseY - ry * 0.94;
      ell(hlX, hlY, 11.2, 6.8, R.slime[6]);
      ell(hlX - 2, hlY - 1.5, 6.8, 3.8, R.w);
      ell(cx - rx * 0.56, baseY - ry * 0.62, 4.2, 4.2, R.w);
      ell(cx + rx * 0.48, baseY - ry * 0.52, 2.8, 2.2, R.slime[6]);

      // Slowly rising internal translucent air bubbles
      for (let i = 0; i < 4; i++) {
        const bu = ((f + i * 12) % 48) / 48;
        const bx = cx + [-24, 21, -11, 29][i] + Math.sin(bu * Math.PI * 2 + i) * 3;
        const by = baseY - 16 - bu * (ry * 1.1);
        const br = [4.6, 5.2, 3.2, 3.8][i];
        if (by > baseY - topH + 22) {
          ell(bx, by, br, br, (x, y, u, v) => Math.hypot(u, v) > 0.68 ? R.slime[5] : R.slime[4]);
          px(bx - br * 0.4, by - br * 0.4, R.w);
        }
      }

      // Adorable round glossy eyes, rosy subsurface cheeks & cheerful smile
      const faceY = Math.round(baseY - ry * 0.6);
      ell(cx - 28, faceY + 7, 7.2, 3.8, R.cheek);
      ell(cx + 28, faceY + 7, 7.2, 3.8, R.cheek);
      if (squint) {
        seg(cx - 22, faceY + 1, cx - 16, faceY - 5, R.eye, 3);
        seg(cx - 16, faceY - 5, cx - 10, faceY + 1, R.eye, 3);
        seg(cx + 10, faceY + 1, cx + 16, faceY - 5, R.eye, 3);
        seg(cx + 16, faceY - 5, cx + 22, faceY + 1, R.eye, 3);
      } else {
        for (const ex of [cx - 16, cx + 16]) {
          ell(ex, faceY, 6.2, 8.2, R.eye);
          ell(ex - 2.0, faceY - 3.2, 2.5, 3.0, R.w);
          px(ex + 2.0, faceY + 3.2, R.slime[6]);
        }
      }
      // Happy wide open RPG slime smile
      ell(cx, faceY + 12, 10.5, 6.2, (x, y, u, v) => v < -0.5 ? R.eye : (v > 0.25 ? R.mouthL : R.mouthD));
      seg(cx - 11, faceY + 9, cx + 11, faceY + 9, R.eye, 2);
    }, R.ink);

    // Splashing glossy water droplets leaping symmetrically off sides!
    for (let i = 0; i < 4; i++) {
      const side = i < 2 ? -1 : 1;
      const t = (f + (i & 1) * 18) % 48;
      if (t >= 28) continue;
      const u = t / 28;
      const dx = Math.round(cx + side * (42 + u * ((i & 1) ? 20 : 12)));
      const dy = Math.round(108 - Math.sin(u * Math.PI) * ((i & 1) ? 38 : 24) + u * 12);
      const r = u < 0.65 ? 4.8 : 3.0;
      part(() => {
        ell(dx, dy, r, r * 1.25, (x, y, ux, vy) => pick(R.slime, 0.72 - ux * 0.2 - vy * 0.35, x, y));
        px(dx - r * 0.35, dy - r * 0.4, R.w);
      }, R.ink);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_blue_slime_drop_hi;
},
function(){
const mon_goblin_archer_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = buf, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function darkInk(c, tr = 18, tg = 16, tb = 16, k = 0.27) {
    return pack((tr + (c & 255) * k) | 0, (tg + ((c >> 8) & 255) * k) | 0, (tb + ((c >> 16) & 255) * k) | 0);
  }
  function dim(c, f) {
    return pack(((c & 255) * f) | 0, (((c >> 8) & 255) * f) | 0, (((c >> 16) & 255) * f) | 0);
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, t, x, y, d = 0.34) {
    const b = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const k = Math.floor((t + b * d / ramp.length) * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }

  const R = {
    skin: ["#173014", "#28541e", "#447e2c", "#68aa3c", "#94d258", "#c4ee82"].map(hex),
    leather: ["#24130d", "#422416", "#643a21", "#8c5630", "#b87a46", "#dba268"].map(hex),
    wood: ["#33190c", "#5c3018", "#884d25", "#b6723a"].map(hex),
    eye: ["#d66e0a", "#ffbe22", "#fff688"].map(hex),
    red: ["#7c1a24", "#c63238", "#f06256"].map(hex),
    gold: ["#7a5214", "#c48c24", "#f8d452"].map(hex),
    steel: ["#4e5a72", "#8ea0be", "#d6e2f4", "#ffffff"].map(hex),
    str: hex("#e4dfd0"),
    stitch: hex("#f0e8d4"),
    w: hex("#fffdf8"),
    ink: hex("#1a1518")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / a, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const Rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - Rm); y <= Math.ceil(Math.max(y0, y1) + Rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Rm); x <= Math.ceil(Math.max(x0, x1) + Rm); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        if (s < 0) s = 0; else if (s > 1) s = 1;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const rad = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= rad * rad) px(x, y, typeof fn === "function" ? fn(x, y, ex / rad, ey / rad, s) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function curvePts(ctrl, steps = 5) {
    const pts = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([
          0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    pts.push(ctrl[ctrl.length - 1]);
    return pts;
  }
  function part(fn, edge = "sel", shadow = true) {
    dst = lay; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0), x1 = Math.min(N - 5, bx1);
    const y0 = Math.max(4, by0), y1 = Math.min(N - 5, by1);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge) {
          const nb = lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N];
          if (nb) buf[i] = edge === "sel" ? darkInk(nb) : edge;
          else if (shadow && buf[i] && (lay[i - N * 2] || lay[i - N - 1])) buf[i] = dim(buf[i], 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const stepL = Math.round(Math.max(0, Math.sin(ph * 4)) * -7);
    const stepR = Math.round(Math.max(0, -Math.sin(ph * 4)) * -7);
    const crouch = Math.round(Math.sin(ph * 2) * 2.5);
    const draw = 0.5 + 0.5 * Math.sin(ph - 0.6);
    const pull = Math.round(draw * 12);
    const ear = Math.sin(ph * 3) * 3.5;

    buf.fill(0);

    // Back quiver bristling with arrows
    part(() => {
      poly([[42, 66 + crouch], [54, 62 + crouch], [62, 98 + crouch], [49, 102 + crouch]], (x, y) => pick(R.leather, 0.55 - (x - 42) * 0.025, x, y));
      seg(43, 66 + crouch, 35, 48 + crouch, R.wood[3], 2.5);
      poly([[33, 45 + crouch], [39, 44 + crouch], [40, 52 + crouch], [34, 52 + crouch]], R.red[1]);
      seg(49, 64 + crouch, 45, 45 + crouch, R.wood[3], 2.5);
      poly([[43, 42 + crouch], [49, 41 + crouch], [50, 49 + crouch], [44, 49 + crouch]], R.str);
    });

    // Sneaky bent goblin legs & wrapped leather foot bindings
    part(() => {
      cap(60, 107 + crouch, 52, 124 + stepL, 7.2, 5.5, (x, y, nx) => pick(R.skin, 0.58 - nx * 0.3, x, y));
      cap(52, 124 + stepL, 50, 138 + stepL, 5.8, 4.8, (x, y, nx, ny, s) => pick(s > 0.25 ? R.leather : R.skin, 0.54 - nx * 0.28, x, y));
      ell(53, 140 + stepL, 10.5, 5.0, (x, y, u, v) => pick(R.skin, 0.56 - u * 0.2 - v * 0.3, x, y));
      px(62, 142 + stepL, R.w);
    });
    part(() => {
      cap(80, 107 + crouch, 90, 124 + stepR, 7.2, 5.5, (x, y, nx) => pick(R.skin, 0.52 - nx * 0.3, x, y));
      cap(90, 124 + stepR, 94, 138 + stepR, 5.8, 4.8, (x, y, nx, ny, s) => pick(s > 0.25 ? R.leather : R.skin, 0.48 - nx * 0.28, x, y));
      ell(98, 140 + stepR, 10.5, 5.0, (x, y, u, v) => pick(R.skin, 0.5 - u * 0.2 - v * 0.3, x, y));
      px(107, 142 + stepR, R.w);
    });

    // Tattered leather jerkin + stitched belt
    part(() => {
      poly(curvePts([
        [52, 76 + crouch], [90, 76 + crouch], [94, 110 + crouch],
        [81, 116 + crouch], [71, 109 + crouch], [59, 116 + crouch], [48, 110 + crouch]
      ], 3), (x, y) => {
        const u = (x - 48) / 46;
        return pick(R.leather, 0.62 - u * 0.38 + (hash2(x, y) - 0.5) * 0.08, x, y);
      });
      // Green goblin chest peeking inside V-neck
      poly([[63, 76 + crouch], [79, 76 + crouch], [72, 92 + crouch]], (x, y) => pick(R.skin, 0.62 - (x - 63) * 0.02, x, y));
      // Belted waist with brass buckle
      poly([[50, 99 + crouch], [92, 99 + crouch], [92, 106 + crouch], [50, 106 + crouch]], (x, y) => pick(R.leather, 0.38 - (y - 99 - crouch) * 0.04, x, y));
      poly([[68, 97 + crouch], [78, 97 + crouch], [78, 108 + crouch], [68, 108 + crouch]], (x, y) => pick(R.gold, 0.78 - (x - 68) * 0.04, x, y));
    });

    // Long pointed twitching goblin ears + gold hoop earring!
    part(() => {
      poly([[52, 55 + crouch], [20, 44 + crouch + ear], [35, 63 + crouch + ear], [51, 66 + crouch]], (x, y) => pick(R.skin, 0.68 - (y - 44 - crouch) * 0.02, x, y));
      seg(25, 49 + crouch + ear, 46, 61 + crouch, R.skin[1], 2);
      ell(38, 65 + crouch + ear, 4.2, 4.2, R.gold[2]);
      ell(38, 65 + crouch + ear, 2.0, 2.0, R.ink);
    });
    part(() => {
      poly([[88, 55 + crouch], [112, 43 + crouch - ear], [104, 59 + crouch - ear], [89, 65 + crouch]], (x, y) => pick(R.skin, 0.56 - (y - 43 - crouch) * 0.02, x, y));
    });

    // Goblin head with glowing amber eyes, hooked nose, toothy grin & stitched leather cap
    part(() => {
      ell(71, 60 + crouch, 21.5, 19.5, (x, y, u, v) => pick(R.skin, 0.62 + u * 0.14 - v * 0.28 + (hash2(x, y) - 0.5) * 0.06, x, y));
      // Glowing mischievous eyes
      for (const ex of [64, 80]) {
        ell(ex, 55 + crouch, 5.2, 4.8, R.ink);
        ell(ex + 0.5, 55 + crouch, 3.4, 3.2, (x, y, u, v) => v < 0 ? R.eye[2] : R.eye[1]);
        px(ex - 1, 53 + crouch, R.w);
      }
      // Mischievous furrowed brow
      seg(58, 49 + crouch, 69, 53 + crouch, R.skin[0], 2);
      seg(74, 53 + crouch, 86, 49 + crouch, R.skin[0], 2);
      // Prominent hooked goblin nose
      poly([[73, 56 + crouch], [90, 62 + crouch], [77, 67 + crouch]], (x, y) => pick(R.skin, 0.72 - (y - 56 - crouch) * 0.04, x, y));
      // Jagged toothy grin
      seg(60, 69 + crouch, 83, 69 + crouch, R.ink, 2);
      poly([[64, 70 + crouch], [67, 70 + crouch], [65, 74 + crouch]], R.w);
      poly([[77, 70 + crouch], [80, 70 + crouch], [78, 74 + crouch]], R.w);
      // Patched stitched brown leather ranger cap
      poly(curvePts([
        [47, 51 + crouch], [50, 32 + crouch], [68, 22 + crouch], [88, 25 + crouch],
        [98, 41 + crouch], [95, 51 + crouch], [80, 46 + crouch], [58, 46 + crouch]
      ], 4), (x, y) => pick(R.leather, 0.72 - (x - 47) * 0.008 - (y - 22 - crouch) * 0.01 + (hash2(x, y) - 0.5) * 0.07, x, y));
      // Lighter patch & pale stitches
      poly([[62, 31 + crouch], [75, 31 + crouch], [75, 41 + crouch], [62, 41 + crouch]], (x, y) => pick(R.leather, 0.82 - (y - 31 - crouch) * 0.02, x, y));
      for (const [sx, sy] of [[63, 31], [69, 31], [75, 36], [62, 36], [69, 41]]) px(sx, sy + crouch, R.stitch);
      seg(47, 48 + crouch, 95, 48 + crouch, R.leather[4], 2.5);
    });

    // Left arm & crooked twig bow drawn tight!
    const midX = 122, tipX = 107 - Math.round(draw * 5), strX = tipX - 11 - pull;
    const topY = 39 + crouch, botY = 126 + crouch, ay = 83 + crouch;
    part(() => {
      cap(84, 83 + crouch, midX - 4, ay, 5.4, 4.4, (x, y, nx, ny) => pick(R.skin, 0.62 - ny * 0.3, x, y));
      ell(midX - 2, ay, 5.0, 4.6, (x, y, u, v) => pick(R.skin, 0.66 - u * 0.2 - v * 0.3, x, y));
    });
    part(() => {
      seg(tipX, topY, strX, ay, R.str, 1);
      seg(tipX, botY, strX, ay, R.str, 1);
      let prev = null;
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const y = topY + u * (botY - topY);
        const b = Math.sin(u * Math.PI);
        const x = tipX + Math.pow(b, 0.72) * (midX - tipX) + Math.sin(u * 14) * 1.4;
        if (prev) cap(prev[0], prev[1], x, y, 2.8, 2.8, (px0, py0, nx) => pick(u > 0.44 && u < 0.56 ? R.leather : R.wood, 0.62 - nx * 0.35, px0, py0));
        prev = [x, y];
      }
    });

    // Notched goblin arrow & steel arrowhead
    const headX = strX + 54;
    part(() => {
      seg(strX, ay, headX, ay, R.wood[3], 2.5);
      poly([[strX + 2, ay - 1], [strX + 10, ay - 5], [strX + 12, ay - 1]], R.red[1]);
      poly([[strX + 2, ay + 1], [strX + 10, ay + 5], [strX + 12, ay + 1]], R.red[2]);
      poly([[headX - 1, ay - 6], [headX + 12, ay], [headX - 1, ay + 6]], (x, y) => pick(R.steel, y <= ay ? 0.78 : 0.32, x, y));
      px(headX + 7, ay - 1, R.w);
    });

    // Pulling right arm
    part(() => {
      cap(64, 83 + crouch, strX + 4, ay, 5.2, 4.2, (x, y, nx, ny) => pick(R.skin, 0.66 - ny * 0.3, x, y));
      ell(strX + 3, ay, 4.8, 4.4, (x, y, u, v) => pick(R.skin, 0.7 - u * 0.2 - v * 0.3, x, y));
    });

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_goblin_archer_hi;
},
function(){
const mon_skeleton_mage_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = buf, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function darkInk(c, tr = 20, tg = 10, tb = 28, k = 0.27) {
    return pack((tr + (c & 255) * k) | 0, (tg + ((c >> 8) & 255) * k) | 0, (tb + ((c >> 16) & 255) * k) | 0);
  }
  function dim(c, f) {
    return pack(((c & 255) * f) | 0, (((c >> 8) & 255) * f) | 0, (((c >> 16) & 255) * f) | 0);
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, t, x, y, d = 0.34) {
    const b = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const k = Math.floor((t + b * d / ramp.length) * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }

  const R = {
    robe: ["#140a24", "#281344", "#3f1f6b", "#5d3194", "#8252bd", "#b082e4"].map(hex),
    gold: ["#523810", "#8a621c", "#c49430", "#ebd064", "#fff4b0"].map(hex),
    bone: ["#6e6150", "#a2927c", "#ccc0a8", "#ebe2cf", "#fffbf2"].map(hex),
    ruby: ["#450516", "#800c22", "#be1a30", "#ee364a", "#ff8090", "#ffe0e6"].map(hex),
    voidD: hex("#0c0616"),
    ember: ["#ff5818", "#ffbb24", "#fff6a8"].map(hex),
    w: hex("#ffffff"),
    inkR: hex("#4a0618")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / a, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const Rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - Rm); y <= Math.ceil(Math.max(y0, y1) + Rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Rm); x <= Math.ceil(Math.max(x0, x1) + Rm); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        if (s < 0) s = 0; else if (s > 1) s = 1;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const rad = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= rad * rad) px(x, y, typeof fn === "function" ? fn(x, y, ex / rad, ey / rad) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function curvePts(ctrl, steps = 5) {
    const pts = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([
          0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    pts.push(ctrl[ctrl.length - 1]);
    return pts;
  }
  function part(fn, edge = "sel", shadow = true) {
    dst = lay; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0), x1 = Math.min(N - 5, bx1);
    const y0 = Math.max(4, by0), y1 = Math.min(N - 5, by1);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge) {
          const nb = lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N];
          if (nb) buf[i] = edge === "sel" ? darkInk(nb) : edge;
          else if (shadow && buf[i] && (lay[i - N * 2] || lay[i - N - 1])) buf[i] = dim(buf[i], 0.72);
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function drawSpark(cx, cy, r, c1, c2) {
    if (r <= 0) return;
    part(() => {
      px(cx, cy, R.w);
      for (let i = 1; i <= r; i++) {
        const c = i === r ? c2 : c1;
        px(cx - i, cy, c); px(cx + i, cy, c); px(cx, cy - i, c); px(cx, cy + i, c);
      }
    }, R.inkR, false);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph) * 4.5);
    const hem = Math.sin(ph * 2 - 0.7) * 4.5;
    const pulse = (Math.sin(ph * 3) + 1) * 0.5;
    const sb = Math.round(Math.sin(ph + 0.5) * 3.0);

    buf.fill(0);

    // Tattered flowing royal-purple robe with ragged notched bottom hem
    part(() => {
      poly([
        [54, 77 + bob], [104, 77 + bob], [116 + hem, 114 + bob],
        [119 + hem, 138], [106 + hem, 130], [99 + hem, 144],
        [87, 131], [77, 145], [66, 130], [53 - hem, 142],
        [47 - hem, 129], [38, 139], [46, 108 + bob]
      ], (x, y) => {
        const u = (x - 42) / 76;
        const ny = (y - 77 - bob) / 68;
        const fold = Math.sin(u * 12 + Math.sin(ny * 3) * 0.4) * 0.16;
        const wear = (snoise(x * 0.2, y * 0.2) - 0.5) * 0.08;
        return pick(R.robe, 0.54 - u * 0.36 - ny * 0.16 + fold + wear, x, y);
      });
      // Torn chest opening showing curved ivory ribcage over void!
      poly([[71, 82 + bob], [89, 82 + bob], [87, 107 + bob], [73, 107 + bob]], R.voidD);
      seg(80, 83 + bob, 80, 105 + bob, R.bone[2], 3);
      for (let k = 0; k < 4; k++) {
        seg(73, 87 + k * 5 + bob, 87, 87 + k * 5 + bob, R.bone[3], 2);
      }
      // Tarnished gold sash belt
      poly([[50, 106 + bob], [109, 106 + bob], [110, 112 + bob], [49, 112 + bob]], (x, y) => pick(R.gold, 0.68 - (x - 50) * 0.008, x, y));
    });

    // Left ragged sleeve & gesturing skeletal hand
    part(() => {
      poly([[55, 79 + bob], [35, 91 + bob], [31, 114 + bob], [44, 106 + bob], [55, 99 + bob]], (x, y) => pick(R.robe, 0.6 - (y - 79 - bob) * 0.015, x, y));
      cap(34, 96 + bob, 22, 101 + bob, 2.6, 2.2, (x, y, nx, ny) => pick(R.bone, 0.72 - ny * 0.3, x, y));
      seg(22, 101 + bob, 16, 97 + bob, R.bone[4], 1.5);
      seg(22, 102 + bob, 15, 103 + bob, R.bone[3], 1.5);
      seg(23, 103 + bob, 18, 108 + bob, R.bone[2], 1.5);
    });

    // Pointed ragged dungeon hood framing dark interior depth
    part(() => {
      poly(curvePts([
        [43, 79 + bob], [42, 48 + bob], [58, 22 + bob], [82, 16 + bob],
        [102 + hem * 0.4, 24 + bob], [112, 45 + bob], [115, 79 + bob],
        [103, 84 + bob], [55, 84 + bob]
      ], 4), (x, y) => {
        const u = (x - 42) / 72;
        const v = (y - 16 - bob) / 68;
        return pick(R.robe, 0.68 - u * 0.42 - v * 0.16 + Math.sin(v * 9) * 0.08, x, y);
      });
      // Deep interior shadow cavity
      ell(79, 59 + bob, 24.5, 22.5, R.voidD);
      // Tarnished gold hood border trim
      const bpts = curvePts([[52, 78 + bob], [54, 46 + bob], [74, 28 + bob], [99, 41 + bob], [105, 76 + bob]], 5);
      for (let i = 0; i < bpts.length - 1; i++) seg(bpts[i][0], bpts[i][1], bpts[i + 1][0], bpts[i + 1][1], i < bpts.length * 0.55 ? R.gold[3] : R.gold[1], 3);
    });

    // Sculpted ivory skull with brow ridges, deep sockets, glowing embers & grinning jaw
    part(() => {
      ell(79, 57 + bob, 18.0, 16.0, (x, y, u, v) => pick(R.bone, 0.72 - u * 0.28 - v * 0.28 + (hash2(x, y) - 0.5) * 0.06, x, y));
      // Sculpted grinning jaw & individual teeth
      poly([[67, 67 + bob], [91, 67 + bob], [88, 79 + bob], [70, 79 + bob]], (x, y) => pick(R.bone, 0.58 - (x - 67) * 0.015, x, y));
      poly([[69, 71 + bob], [89, 71 + bob], [87, 77 + bob], [71, 77 + bob]], R.bone[4]);
      for (let tx = 72; tx <= 86; tx += 3.5) seg(tx, 71 + bob, tx, 77 + bob, R.voidD, 1);
      // Deep eye sockets + eerie flickering ember sparks
      ell(71, 56 + bob, 5.4, 6.2, R.voidD);
      ell(87, 56 + bob, 5.4, 6.2, R.voidD);
      ell(71, 56 + bob, pulse > 0.5 ? 2.4 : 1.7, 2.0, pulse > 0.5 ? R.ember[2] : R.ember[1]);
      ell(87, 56 + bob, pulse > 0.5 ? 2.4 : 1.7, 2.0, pulse > 0.5 ? R.ember[2] : R.ember[1]);
      // Nasal cavity
      poly([[79, 61 + bob], [82, 67 + bob], [76, 67 + bob]], R.voidD);
      // Tiny skull crack line
      seg(67, 45 + bob, 71, 49 + bob, R.bone[0], 1);
    });

    // Bleached-bone staff crowned with skeletal rib-claws!
    const sx = 127, sy = 44 + sb;
    part(() => {
      cap(sx, sy + 24, sx - 5, 144, 3.8, 3.4, (x, y, nx) => pick(R.bone, 0.72 - nx * 0.36 + (hash2(x, y) - 0.5) * 0.06, x, y));
      // Knobby joint vertebra rings
      ell(sx - 2, sy + 44, 5.8, 3.8, (x, y, u, v) => pick(R.bone, 0.75 - u * 0.3 - v * 0.3, x, y));
      ell(sx - 4, 127, 5.4, 3.6, (x, y, u, v) => pick(R.bone, 0.65 - u * 0.3 - v * 0.3, x, y));
      // Curved skeletal claw prongs cradling crimson ruby
      for (const side of [-1, 1]) {
        const claw = curvePts([[sx, sy + 25], [sx + side * 14, sy + 13], [sx + side * 13, sy - 6]], 5);
        for (let i = 0; i < claw.length - 1; i++) {
          cap(claw[i][0], claw[i][1], claw[i + 1][0], claw[i + 1][1], 3.0 - i * 0.14, 2.6 - i * 0.14, (x, y, nx) => pick(R.bone, 0.76 - nx * 0.3, x, y));
        }
      }
      poly([[sx - 6, sy + 20], [sx + 6, sy + 20], [sx + 6, sy + 25], [sx - 6, sy + 25]], (x, y) => pick(R.gold, 0.72 - (x - sx) * 0.04, x, y));
    });

    // Right sleeve & skeletal hand gripping staff
    part(() => {
      poly([[102, 79 + bob], [122, 86 + sb], [124, 102 + sb], [105, 100 + bob]], (x, y) => pick(R.robe, 0.45 - (x - 102) * 0.015, x, y));
      ell(sx - 2, sy + 51, 6.2, 5.4, (x, y, u, v) => pick(R.bone, 0.72 - u * 0.25 - v * 0.3, x, y));
      seg(sx - 6, sy + 49, sx + 2, sy + 49, R.voidD, 1);
      seg(sx - 6, sy + 52, sx + 2, sy + 52, R.voidD, 1);
    });

    // Pulsing eerie crimson ruby gem at staff apex!
    const gx = sx, gy = sy + 2;
    const gr = 10.2 + pulse * 2.2;
    part(() => {
      ell(gx, gy, gr, gr * 1.15, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d < 0.3 && u < 0.18) return R.ruby[5];
        if (d < 0.54) return R.ruby[4];
        if (d < 0.78) return R.ruby[3];
        return R.ruby[2];
      });
      ell(gx - 3.2, gy - 3.5, 2.8, 2.2, R.w);
    }, R.inkR, false);

    // Sinister rising dark-ruby wisp motes & sparkle
    const s1 = (f + 4) % 48;
    if (s1 < 12) drawSpark(gx + 15, gy - 11, [0, 2, 4, 5, 4, 3, 2, 1, 0, 0, 0, 0][s1], R.ruby[4], R.ruby[2]);
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const wx = gx - 10 + i * 10 + Math.sin(u * Math.PI * 2 + i) * 6;
      const wy = gy - 14 - u * 20;
      if (wy > 8) {
        part(() => {
          ell(wx, wy, 2.2, 2.6, u < 0.5 ? R.ruby[4] : R.ruby[2]);
        }, R.inkR, false);
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_skeleton_mage_hi;
},
function(){
const mon_sand_golem_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = buf, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, t, x, y, d = 0.34) {
    const b = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const k = Math.floor((t + b * d / ramp.length) * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }

  const R = {
    sand: ["#3d2310", "#5d3918", "#885928", "#b47f3b", "#d9a858", "#f1cb7e", "#fde7ac"].map(hex),
    rune: ["#0a4a73", "#1584bd", "#34bdf4", "#8ce4ff", "#e8fbff"].map(hex),
    crack: hex("#301a0c"),
    grain0: hex("#e4ba68"),
    grain1: hex("#fff0b8"),
    ink: hex("#2e180a")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / a, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = R.ink) {
    dst = lay; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0), x1 = Math.min(N - 5, bx1);
    const y0 = Math.max(4, by0), y1 = Math.min(N - 5, by1);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }

  function stoneShade(x, y, x0, y0, w, h, seed) {
    const fx = (x - x0) / w, fy = (y - y0) / h;
    const strata = Math.sin(y * 0.28 + snoise(x * 0.08 + seed, y * 0.1) * 2.4) * 0.08;
    const grit = (hash2(x, y) - 0.5) * 0.11;
    let l = 0.56 - fx * 0.2 - fy * 0.22 + strata + grit;
    // Beveled sunlit top-left chamfer vs deep bottom-right carved shadow
    if (fy < 0.14) l += 0.28;
    else if (fx < 0.12) l += 0.18;
    if (fy > 0.86) l -= 0.34;
    else if (fx > 0.86) l -= 0.26;
    return pick(R.sand, l, x, y);
  }

  function stoneBlock(x0, y0, w, h, seed, cut = 3) {
    part(() => {
      poly([
        [x0 + cut, y0], [x0 + w - cut, y0], [x0 + w, y0 + cut],
        [x0 + w, y0 + h - cut], [x0 + w - cut, y0 + h],
        [x0 + cut, y0 + h], [x0, y0 + h - cut], [x0, y0 + cut]
      ], (x, y) => stoneShade(x, y, x0, y0, w, h, seed));
      // Weathered fracture cracks
      seg(x0 + w * 0.24, y0 + h * 0.25, x0 + w * 0.42, y0 + h * 0.48, R.crack, 1);
      seg(x0 + w * 0.42, y0 + h * 0.48, x0 + w * 0.35, y0 + h * 0.65, R.crack, 1);
      if (w >= 24) {
        seg(x0 + 4, y0 + h * 0.68, x0 + w - 5, y0 + h * 0.68, R.crack, 1);
        seg(x0 + 4, y0 + h * 0.68 + 1, x0 + w - 5, y0 + h * 0.68 + 1, R.sand[5], 1);
      }
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const breath = Math.round(Math.sin(ph) * 2.5);
    const armL = Math.round(Math.sin(ph) * 6.0);
    const armR = Math.round(Math.sin(ph + 0.9) * 6.0);
    const glow = (Math.sin(ph * 3) + 1) * 0.5;
    const rc0 = glow > 0.5 ? R.rune[2] : R.rune[1];
    const rc1 = glow > 0.55 ? R.rune[3] : R.rune[2];
    const rc2 = glow > 0.6 ? R.rune[4] : R.rune[3];

    buf.fill(0);

    // Massive carved sandstone pillar legs
    stoneBlock(47, 114, 28, 30, 1, 4);
    stoneBlock(89, 114, 28, 30, 2, 4);

    // Carved pelvis slab
    part(() => {
      poly([[55, 96 + breath], [109, 96 + breath], [102, 119 + breath], [62, 119 + breath]], (x, y) => stoneShade(x, y, 55, 96 + breath, 54, 23, 3));
      seg(60, 104 + breath, 104, 104 + breath, R.crack, 2);
      poly([[75, 100 + breath], [89, 100 + breath], [89, 110 + breath], [75, 110 + breath]], (x, y) => stoneShade(x, y, 75, 100 + breath, 14, 10, 4));
      ell(82, 105 + breath, 3.2, 3.2, rc1);
    });

    // Monumental ancient carved sandstone chest monolith with glowing cyan diamond rune!
    part(() => {
      poly([
        [43, 47 + breath], [121, 47 + breath], [113, 100 + breath], [51, 100 + breath]
      ], (x, y) => stoneShade(x, y, 43, 47 + breath, 78, 53, 5));
      // Masonry block seams
      seg(47, 67 + breath, 67, 67 + breath, R.crack, 1.5);
      seg(97, 69 + breath, 116, 69 + breath, R.crack, 1.5);
      seg(68, 49 + breath, 68, 60 + breath, R.crack, 1.5);
      // Recessed ancient turquoise diamond rune casting subtle glow
      poly([[82, 56 + breath], [102, 74 + breath], [82, 92 + breath], [62, 74 + breath]], R.rune[0]);
      poly([[82, 60 + breath], [98, 74 + breath], [82, 88 + breath], [66, 74 + breath]], rc0);
      poly([[82, 64 + breath], [92, 74 + breath], [82, 84 + breath], [72, 74 + breath]], rc1);
      // Ancient cross glyph inside diamond
      poly([[79, 66 + breath], [85, 66 + breath], [85, 82 + breath], [79, 82 + breath]], rc2);
      poly([[74, 71 + breath], [90, 71 + breath], [90, 77 + breath], [74, 77 + breath]], rc2);
      ell(82, 74 + breath, 2.5, 2.5, R.rune[4]);
    });

    // Ancient crown battlements
    stoneBlock(65, 16 + breath, 12, 8, 7, 2);
    stoneBlock(87, 16 + breath, 12, 8, 8, 2);
    // Crowned sandstone head block & glowing visor eyes
    part(() => {
      poly([[60, 22 + breath], [104, 22 + breath], [106, 49 + breath], [58, 49 + breath]], (x, y) => stoneShade(x, y, 60, 22 + breath, 46, 27, 6));
      // Dark recessed visor slit & glowing cyan eyes
      poly([[64, 32 + breath], [100, 32 + breath], [100, 42 + breath], [64, 42 + breath]], R.crack);
      ell(73, 37 + breath, 4.4, 3.0, rc1); px(72, 36 + breath, R.rune[4]);
      ell(91, 37 + breath, 4.4, 3.0, rc1); px(90, 36 + breath, R.rune[4]);
    });

    // Heavy left shoulder boulder & colossal block fist with rune band
    stoneBlock(19, 49 + armL, 28, 27, 9, 5);
    stoneBlock(14, 80 + armL, 31, 36, 10, 5);
    part(() => {
      poly([[18, 89 + armL], [41, 89 + armL], [41, 95 + armL], [18, 95 + armL]], R.rune[0]);
      seg(20, 92 + armL, 39, 92 + armL, rc1, 3);
      seg(24, 92 + armL, 34, 92 + armL, rc2, 1.5);
    }, null);

    // Heavy right shoulder boulder & colossal block fist with rune band
    stoneBlock(117, 49 + armR, 28, 27, 11, 5);
    stoneBlock(119, 80 + armR, 31, 36, 12, 5);
    part(() => {
      poly([[123, 89 + armR], [146, 89 + armR], [146, 95 + armR], [123, 95 + armR]], R.rune[0]);
      seg(125, 92 + armR, 144, 92 + armR, rc1, 3);
      seg(129, 92 + armR, 139, 92 + armR, rc2, 1.5);
    }, null);

    // Falling golden sand grain streams trickling from shoulders, chest & fists!
    const spouts = [
      [33, 77 + armL], [28, 117 + armL], [131, 77 + armR], [135, 117 + armR],
      [58, 102 + breath], [105, 102 + breath], [22, 117 + armL], [142, 117 + armR]
    ];
    for (let i = 0; i < spouts.length; i++) {
      const t = (f + i * 7) % 24;
      const u = t / 24;
      const sx = spouts[i][0] + ((i & 1) ? 1 : -1) * Math.round(u * 4);
      const sy = Math.round(spouts[i][1] + u * 26);
      if (sy < N - 6 && sx > 6 && sx < N - 6) {
        part(() => {
          px(sx, sy, (t & 1) ? R.grain1 : R.grain0);
          px(sx + 1, sy + 1, R.grain0);
          if (t < 15) px(sx, sy + 3, R.sand[3]);
        }, null);
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_sand_golem_hi;
},
function(){
const mon_poison_spider_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = buf, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, t, x, y, d = 0.3) {
    const b = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const k = Math.floor((t + b * d / ramp.length) * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }

  const R = {
    chitin: ["#140a1e", "#241338", "#3a2058", "#583282", "#7e4fb0", "#b282de", "#e2cbff"].map(hex),
    acid: ["#285a10", "#56a81c", "#8be430", "#c8ff64", "#f2ffc4"].map(hex),
    eye: ["#680614", "#d01a2e", "#ff4a5c", "#ffc4ca"].map(hex),
    venom: ["#4b0a73", "#881cc4", "#c654f8", "#eebdff", "#ffffff"].map(hex),
    w: hex("#ffffff"),
    ink: hex("#150b20"),
    inkV: hex("#3b065e")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / a, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const Rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - Rm); y <= Math.ceil(Math.max(y0, y1) + Rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Rm); x <= Math.ceil(Math.max(x0, x1) + Rm); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        if (s < 0) s = 0; else if (s > 1) s = 1;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const rad = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= rad * rad) px(x, y, typeof fn === "function" ? fn(x, y, ex / rad, ey / rad, s) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function part(fn, edge = R.ink) {
    dst = lay; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0), x1 = Math.min(N - 5, bx1);
    const y0 = Math.max(4, by0), y1 = Math.min(N - 5, by1);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function leg(side, sx, sy, kx, ky, fx, fy) {
    part(() => {
      // Articulated femur & tapered clawed tibia
      cap(sx, sy, kx, ky, 4.6, 3.8, (x, y, nx, ny) => pick(R.chitin, 0.56 - nx * 0.25 - ny * 0.34, x, y));
      cap(kx, ky, fx, fy, 3.6, 1.8, (x, y, nx, ny) => pick(R.chitin, 0.44 - nx * 0.22 - ny * 0.28, x, y));
      // Glossy armored knee joint spike
      ell(kx, ky, 4.6, 4.4, (x, y, u, v) => pick(R.chitin, 0.68 - u * 0.3 - v * 0.32, x, y));
      px(kx - side * 1, ky - 2, R.chitin[5]);
      // Subtle acid venom ring band on leg
      const mx = (kx + fx) * 0.5, my = (ky + fy) * 0.5;
      ell(mx, my, 2.5, 2.0, R.acid[2]);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 3.0);
    const pulse = (Math.sin(ph * 2) + 1) * 0.5;
    const lA = Math.round(Math.sin(ph * 3) * 5.0);
    const lB = Math.round(Math.sin(ph * 3 + Math.PI) * 5.0);

    buf.fill(0);

    // 4 left articulated scuttling chitin legs
    leg(-1, 63, 79 + bob, 37, 46 + lA, 22, 68 + lA);
    leg(-1, 58, 86 + bob, 31, 67 + lB, 16, 95 + lB);
    leg(-1, 58, 94 + bob, 34, 92 + lA, 22, 121 + lA);
    leg(-1, 63, 102 + bob, 42, 112 + lB, 38, 138 + lB);

    // 4 right articulated scuttling chitin legs
    leg(1, 101, 79 + bob, 127, 46 + lB, 142, 68 + lB);
    leg(1, 106, 86 + bob, 133, 67 + lA, 148, 95 + lA);
    leg(1, 106, 94 + bob, 130, 92 + lB, 142, 121 + lB);
    leg(1, 101, 102 + bob, 122, 112 + lA, 126, 138 + lA);

    // Plump glossy purple-black abdomen with bioluminescent lime-green hourglass hazard!
    part(() => {
      ell(82, 57 + bob, 39, 33, (x, y, u, v) => {
        const l = 0.44 - u * 0.28 - v * 0.32;
        return pick(R.chitin, l, x, y);
      });
      // Glossy top-left carapace reflection crescent
      ell(63, 39 + bob, 11.5, 6.2, R.chitin[5]);
      ell(60, 36 + bob, 6.2, 3.0, R.chitin[6]);
      px(56, 35 + bob, R.w);
      // Glowing acid lime-green chevron & hourglass markings
      const glow = pulse * 0.22;
      poly([[82, 33 + bob], [100, 50 + bob], [82, 60 + bob], [64, 50 + bob]], (x, y) => pick(R.acid, 0.72 + glow - (y - 33 - bob) * 0.02, x, y));
      poly([[82, 59 + bob], [94, 72 + bob], [82, 81 + bob], [70, 72 + bob]], (x, y) => pick(R.acid, 0.65 + glow - (y - 59 - bob) * 0.025, x, y));
      ell(57, 63 + bob, 6.2, 4.6, (x, y, u, v) => pick(R.acid, 0.68 + glow - v * 0.2, x, y));
      ell(107, 63 + bob, 6.2, 4.6, (x, y, u, v) => pick(R.acid, 0.56 + glow - v * 0.2, x, y));
      ell(82, 44 + bob, 3.2, 3.0, R.acid[4]);
    });

    // Armored cephalothorax head + cluster of 6 glowing ruby-red eyes!
    part(() => {
      ell(82, 99 + bob, 27, 21, (x, y, u, v) => pick(R.chitin, 0.52 - u * 0.28 - v * 0.3, x, y));
      // Main front ruby eyes
      for (const ex of [72, 92]) {
        ell(ex, 97 + bob, 6.0, 6.2, (x, y, u, v) => pick(R.eye, 0.72 - u * 0.3 - v * 0.3, x, y));
        ell(ex - 1.8, 94.5 + bob, 2.0, 2.0, R.w);
      }
      // Secondary outer & upper eyes
      for (const [ex, ey, r] of [[59, 99, 3.5], [105, 99, 3.5], [65, 89, 2.6], [99, 89, 2.6]]) {
        ell(ex, ey + bob, r, r, (x, y, u, v) => pick(R.eye, 0.72 - u * 0.25 - v * 0.25, x, y));
        px(ex - 1, ey - 1 + bob, R.eye[3]);
      }
    });

    // Curved venomous dark fangs (chelicerae)
    part(() => {
      poly([[66, 113 + bob], [76, 113 + bob], [79, 128 + bob], [72, 134 + bob], [65, 124 + bob]], (x, y) => pick(R.chitin, 0.62 - (x - 65) * 0.04, x, y));
      poly([[88, 113 + bob], [98, 113 + bob], [99, 124 + bob], [92, 134 + bob], [85, 128 + bob]], (x, y) => pick(R.chitin, 0.54 - (x - 85) * 0.04, x, y));
      px(72, 131 + bob, R.venom[2]); px(92, 131 + bob, R.venom[2]);
    });

    // Twin glistening purple venom droplets swelling & dripping down!
    const d1 = (f % 24) / 24;
    if (d1 < 0.84) {
      const dx = 72;
      const dy = Math.round(133 + bob + (d1 > 0.45 ? (d1 - 0.45) * 34 : 0));
      if (dy < N - 7) {
        const r = d1 < 0.45 ? 2.6 + d1 * 5.2 : 3.8;
        part(() => {
          ell(dx, dy, r, r * 1.25, (x, y, ux, vy) => pick(R.venom, 0.72 - ux * 0.2 - vy * 0.35, x, y));
          px(dx - 1, dy - 1, R.w);
        }, R.inkV);
      }
    }
    const d2 = ((f + 12) % 24) / 24;
    if (d2 < 0.62) {
      part(() => {
        const r = 2.6 + d2 * 3.8;
        ell(92, 133 + bob, r, r * 1.25, (x, y, ux, vy) => pick(R.venom, 0.72 - ux * 0.2 - vy * 0.35, x, y));
        px(91, 132 + bob, R.w);
      }, R.inkV);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_poison_spider_hi;
},
function(){
const mon_frost_spirit_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = buf, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, t, x, y, d = 0.3) {
    const b = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const k = Math.floor((t + b * d / ramp.length) * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }

  const R = {
    ice: ["#264e8e", "#447ec7", "#6fb4ee", "#a6dcff", "#d8f2ff", "#f6fcff"].map(hex),
    hair: ["#2f5e9e", "#5694d8", "#88c6f8", "#c2e8ff", "#edfaff"].map(hex),
    skin: ["#b2d0ea", "#d6eaf9", "#f0f8ff", "#ffffff"].map(hex),
    cheek: hex("#a8ccf4"),
    crown: ["#1d68b8", "#48b0f0", "#8ee2ff", "#e8fbff"].map(hex),
    eye: hex("#1a2f64"),
    iris: hex("#4296f0"),
    w: hex("#ffffff"),
    ink: hex("#1c346a"),
    inkC: hex("#266fb8")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / a, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function curvePts(ctrl, steps = 6) {
    const pts = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([
          0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    pts.push(ctrl[ctrl.length - 1]);
    return pts;
  }
  function part(fn, edge = R.ink) {
    dst = lay; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0), x1 = Math.min(N - 5, bx1);
    const y0 = Math.max(4, by0), y1 = Math.min(N - 5, by1);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function snowflake(cx, cy, r, rot) {
    part(() => {
      ell(cx, cy, 1.5, 1.5, R.w);
      for (let k = 0; k < 6; k++) {
        const a = rot + k * Math.PI / 3;
        const ex = cx + Math.cos(a) * r, ey = cy + Math.sin(a) * r;
        seg(cx, cy, ex, ey, (k & 1) ? R.crown[2] : R.w, 1.5);
        const mx = cx + Math.cos(a) * r * 0.58, my = cy + Math.sin(a) * r * 0.58;
        seg(mx, my, mx + Math.cos(a + 0.85) * r * 0.35, my + Math.sin(a + 0.85) * r * 0.35, R.w, 1);
        seg(mx, my, mx + Math.cos(a - 0.85) * r * 0.35, my + Math.sin(a - 0.85) * r * 0.35, R.w, 1);
      }
    }, R.inkC);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph) * 5.8);
    const wave = Math.sin(ph * 2 - 0.6) * 5.8;
    const blink = (f >= 30 && f <= 32);

    buf.fill(0);

    const flakes = [
      { a: ph, rx: 46, ry: 16, yOff: 78, r: 9.5 },
      { a: ph + 2.094, rx: 48, ry: 14, yOff: 52, r: 7.5 },
      { a: ph + 4.188, rx: 44, ry: 18, yOff: 105, r: 9.5 }
    ];

    // Back orbiting snowflakes (Z < 0)
    for (const fl of flakes) {
      if (Math.sin(fl.a) < 0) {
        snowflake(82 + Math.cos(fl.a) * fl.rx, fl.yOff + bob + Math.sin(fl.a) * fl.ry, fl.r, ph * 1.5);
      }
    }

    // Weightless floating icy hair fanning gracefully behind
    part(() => {
      poly(curvePts([
        [56, 56 + bob], [38 - wave * 0.4, 72 + bob], [42, 99 + bob],
        [60, 86 + bob], [104, 86 + bob], [122, 99 + bob],
        [126 + wave * 0.4, 72 + bob], [108, 56 + bob]
      ], 4), (x, y) => {
        const v = (y - 56 - bob) / 44;
        const u = (x - 82) / 44;
        return pick(R.hair, 0.78 - v * 0.42 - u * 0.16, x, y);
      });
    });

    // Translucent ice-blue ethereal gown tapering into curling frost mist wisps
    part(() => {
      poly(curvePts([
        [64, 78 + bob], [100, 78 + bob], [112, 108 + bob],
        [105 + wave, 126 + bob], [92 + wave, 141 + bob], [82 + wave, 130 + bob],
        [71 + wave, 143 + bob], [58 + wave, 126 + bob], [51, 108 + bob]
      ], 4), (x, y) => {
        const ny = (y - 78 - bob) / 65;
        const u = (x - 82) / 30;
        const fold = Math.sin(u * 5.2 + Math.sin(ny * 3) * 0.4) * 0.12;
        return pick(R.ice, 0.46 + ny * 0.44 - u * 0.22 + fold, x, y);
      });
      // Frost crystal sash & diamond brooch
      seg(60, 91 + bob, 104, 91 + bob, R.ice[5], 2.5);
      poly([[82, 82 + bob], [90, 92 + bob], [82, 102 + bob], [74, 92 + bob]], (x, y) => pick(R.crown, 0.78 - (x - 74) * 0.03, x, y));
      px(81, 88 + bob, R.w);
      // Graceful billowing sleeves & slender porcelain hands
      poly(curvePts([[65, 79 + bob], [38, 92 + bob - wave * 0.4], [45, 104 + bob], [66, 94 + bob]], 4), (x, y) => pick(R.ice, 0.65 + (y - 79 - bob) * 0.012, x, y));
      poly(curvePts([[99, 79 + bob], [126, 92 + bob + wave * 0.4], [119, 104 + bob], [98, 94 + bob]], 4), (x, y) => pick(R.ice, 0.5 + (y - 79 - bob) * 0.012, x, y));
      ell(38, 95 + bob - wave * 0.4, 5.2, 4.8, (x, y, u, v) => pick(R.skin, 0.78 - u * 0.2 - v * 0.3, x, y));
      ell(126, 95 + bob + wave * 0.4, 5.2, 4.8, (x, y, u, v) => pick(R.skin, 0.72 - u * 0.25 - v * 0.3, x, y));
    });

    // Serene porcelain face & shimmering swept hair
    part(() => {
      poly(curvePts([
        [63, 45 + bob], [101, 45 + bob], [103, 62 + bob], [94, 74 + bob],
        [82, 78 + bob], [70, 74 + bob], [61, 62 + bob]
      ], 4), (x, y) => pick(R.skin, 0.76 - (x - 63) * 0.008 - (y - 45 - bob) * 0.008, x, y));
      ell(68, 66 + bob, 4.4, 2.5, R.cheek);
      ell(96, 66 + bob, 4.4, 2.5, R.cheek);
      if (blink) {
        seg(70, 61 + bob, 77, 61 + bob, R.eye, 2);
        seg(87, 61 + bob, 94, 61 + bob, R.eye, 2);
      } else {
        for (const ex of [74, 90]) {
          ell(ex, 60 + bob, 3.8, 5.0, R.w);
          ell(ex, 61 + bob, 2.7, 3.8, (x, y, u, v) => v < -0.2 ? R.eye : R.iris);
          seg(ex - 4, 56 + bob, ex + 4, 56 + bob, R.eye, 2);
          px(ex - 1, 58 + bob, R.w);
        }
      }
      seg(78, 70 + bob, 86, 70 + bob, R.eye, 1.2);
      poly(curvePts([
        [58, 57 + bob], [58, 39 + bob], [72, 31 + bob], [92, 31 + bob],
        [106, 39 + bob], [106, 57 + bob], [96, 48 + bob], [87, 54 + bob],
        [80, 44 + bob], [72, 54 + bob], [64, 48 + bob]
      ], 4), (x, y) => pick(R.hair, 0.82 - (x - 58) * 0.008 - (y - 31 - bob) * 0.012 + Math.sin(x * 0.35) * 0.08, x, y));
    });

    // Intricate faceted glacial ice-crystal crown tiara!
    part(() => {
      poly([
        [62, 41 + bob], [56, 23 + bob], [68, 32 + bob], [82, 14 + bob],
        [96, 32 + bob], [108, 23 + bob], [102, 41 + bob]
      ], (x, y) => {
        const u = (x - 82) / 26;
        const v = (y - 14 - bob) / 28;
        return pick(R.crown, 0.9 - v * 0.45 - Math.abs(u) * 0.25 + (x < 82 ? 0.14 : -0.1), x, y);
      });
      seg(82, 15 + bob, 82, 38 + bob, R.w, 1.5);
      px(57, 25 + bob, R.w); px(107, 25 + bob, R.w);
    });

    // Front orbiting hexagonal snowflakes (Z >= 0)
    for (const fl of flakes) {
      if (Math.sin(fl.a) >= 0) {
        snowflake(82 + Math.cos(fl.a) * fl.rx, fl.yOff + bob + Math.sin(fl.a) * fl.ry, fl.r, ph * 1.5);
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_frost_spirit_hi;
},
function(){
const mon_baby_dragon_blue_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = buf, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function darkInk(c, tr = 12, tg = 20, tb = 42, k = 0.28) {
    return pack((tr + (c & 255) * k) | 0, (tg + ((c >> 8) & 255) * k) | 0, (tb + ((c >> 16) & 255) * k) | 0);
  }
  function dim(c, f) {
    return pack(((c & 255) * f) | 0, (((c >> 8) & 255) * f) | 0, (((c >> 16) & 255) * f) | 0);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, t, x, y, d = 0.3) {
    const b = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const k = Math.floor((t + b * d / ramp.length) * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }

  const R = {
    scale: ["#122e64", "#1f4e94", "#3278c6", "#5aa8e8", "#94d4fc", "#cff0ff"].map(hex),
    belly: ["#8cb0cf", "#bfd8ec", "#e2f2fc", "#fafdff"].map(hex),
    wing: ["#3674b8", "#68b4ec", "#a6e0ff", "#e2f8ff"].map(hex),
    horn: ["#807462", "#b8ac98", "#e8e0cc", "#fffaf0"].map(hex),
    puff: ["#9ecdf0", "#d4efff", "#f4fcff"].map(hex),
    cheek: hex("#8bc4f8"),
    eye: hex("#18162c"),
    iris: hex("#267ae0"),
    irisL: hex("#7cd8ff"),
    w: hex("#ffffff"),
    ink: hex("#16264a")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / a, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const Rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - Rm); y <= Math.ceil(Math.max(y0, y1) + Rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Rm); x <= Math.ceil(Math.max(x0, x1) + Rm); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        if (s < 0) s = 0; else if (s > 1) s = 1;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const rad = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= rad * rad) px(x, y, typeof fn === "function" ? fn(x, y, ex / rad, ey / rad, s) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function curvePts(ctrl, steps = 6) {
    const pts = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([
          0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    pts.push(ctrl[ctrl.length - 1]);
    return pts;
  }
  function scaleTex(x, y) {
    const row = Math.floor(y / 6);
    const ux = ((x + (row & 1) * 4) % 8) / 8 - 0.5;
    const uy = (y % 6) / 6;
    return (ux * ux * 3 + uy * uy > 0.88) ? -0.14 : 0.04;
  }
  function part(fn, edge = R.ink, shadow = true) {
    dst = lay; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0), x1 = Math.min(N - 5, bx1);
    const y0 = Math.max(4, by0), y1 = Math.min(N - 5, by1);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge) {
          const nb = lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N];
          if (nb) buf[i] = edge === "sel" ? darkInk(nb) : edge;
          else if (shadow && buf[i] && (lay[i - N * 2] || lay[i - N - 1])) buf[i] = dim(buf[i], 0.78);
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const flap = Math.sin(ph * 4) * 14;
    const bob = Math.round(Math.sin(ph * 2) * 2.5);
    const wag = Math.sin(ph * 2 - 0.8) * 4.5;
    const blink = (f >= 32 && f <= 34);

    buf.fill(0);

    // Flapping back translucent frost-blue wing
    part(() => {
      poly(curvePts([
        [71, 75 + bob], [38, 41 + bob + flap * 0.75], [22, 60 + bob + flap],
        [36, 72 + bob + flap * 0.6], [47, 84 + bob + flap * 0.3], [67, 92 + bob]
      ], 4), (x, y) => {
        const v = (y - 40 - bob - flap * 0.6) / 52;
        return pick(R.wing, 0.85 - v * 0.45, x, y);
      });
      seg(69, 77 + bob, 38, 41 + bob + flap * 0.75, R.scale[2], 3);
      seg(69, 80 + bob, 27, 61 + bob + flap, R.scale[1], 2);
      seg(68, 84 + bob, 40, 74 + bob + flap * 0.6, R.scale[1], 1.5);
      ell(37, 39 + bob + flap * 0.75, 2.8, 2.8, R.horn[2]);
    });

    // Curled icy tail sweeping left with crystal spines
    part(() => {
      const tpts = curvePts([
        [69, 120 + bob], [48, 122 + bob], [32, 110 + bob + wag * 0.5],
        [26, 94 + bob + wag]
      ], 6);
      for (let i = 0; i < tpts.length - 1; i++) {
        const u = i / (tpts.length - 1);
        const r = 11.2 * (1 - u * 0.68);
        cap(tpts[i][0], tpts[i][1], tpts[i + 1][0], tpts[i + 1][1], r, r * 0.96, (x, y, nx, ny) => {
          return pick(R.scale, 0.58 - ny * 0.36 + scaleTex(x, y), x, y);
        });
      }
      poly([[34, 102 + bob + wag * 0.6], [24, 90 + bob + wag], [30, 108 + bob + wag * 0.6]], R.wing[3]);
    });

    // Plump sitting dragon body + layered overlapping ice scales + segmented cream belly scutes
    part(() => {
      ell(78, 108 + bob, 27, 27, (x, y, u, v) => {
        return pick(R.scale, 0.58 - u * 0.3 - v * 0.25 + scaleTex(x, y), x, y);
      });
      // Segmented cream-white belly plates
      ell(90, 109 + bob, 14.5, 21.5, (x, y, u, v) => {
        const ridge = ((y - bob) % 8 === 0) ? -0.28 : 0.05;
        return pick(R.belly, 0.72 - u * 0.2 - v * 0.2 + ridge, x, y);
      });
      // Translucent dorsal ice fins along back
      poly([[56, 90 + bob], [46, 82 + bob], [56, 100 + bob]], R.wing[3]);
      poly([[52, 102 + bob], [42, 97 + bob], [54, 112 + bob]], R.wing[2]);
    });

    // Cute chubby hind leg & clawed ivory toes
    part(() => {
      ell(69, 129 + bob * 0.3, 13.5, 10.5, (x, y, u, v) => pick(R.scale, 0.62 - u * 0.25 - v * 0.3 + scaleTex(x, y), x, y));
      ell(82, 137, 12.2, 6.2, (x, y, u, v) => pick(R.scale, 0.56 - u * 0.2 - v * 0.35, x, y));
      for (const tx of [86, 91]) poly([[tx, 139], [tx + 5, 142], [tx, 143]], R.horn[3]);
    });
    // Tiny cute front arm tucked beside belly
    part(() => {
      ell(96, 110 + bob, 8.8, 6.8, (x, y, u, v) => pick(R.scale, 0.68 - u * 0.25 - v * 0.3, x, y));
      for (const ty of [109, 112]) poly([[102, ty + bob], [107, ty + 2 + bob], [102, ty + 3 + bob]], R.horn[3]);
    });

    // Expressive big baby dragon head + sculpted muzzle + pearlescent ivory horns!
    part(() => {
      // Swept ivory horns
      poly(curvePts([[72, 38 + bob], [56, 19 + bob], [80, 31 + bob]], 3), (x, y) => pick(R.horn, 0.85 - (x - 56) * 0.025, x, y));
      poly(curvePts([[94, 35 + bob], [91, 18 + bob], [104, 38 + bob]], 3), (x, y) => pick(R.horn, 0.8 - (x - 91) * 0.03, x, y));
      // Sculpted neck connecting smoothly
      cap(78, 86 + bob, 86, 65 + bob, 14, 15, (x, y, nx) => pick(R.scale, 0.62 - nx * 0.3 + scaleTex(x, y), x, y));
      // Main head & snout
      ell(89, 61 + bob, 26.5, 22.5, (x, y, u, v) => pick(R.scale, 0.66 - u * 0.24 - v * 0.28 + scaleTex(x, y), x, y));
      ell(109, 68 + bob, 14.5, 11.8, (x, y, u, v) => pick(R.scale, 0.64 - u * 0.2 - v * 0.32, x, y));
      // Nostril & sweet happy smile
      ell(116, 64 + bob, 2.0, 1.5, R.scale[0]);
      seg(106, 73 + bob, 118, 72 + bob, R.ink, 1.8);
      ell(83, 69 + bob, 5.2, 3.0, R.cheek);
      // Sparkling sapphire dragon eye
      if (blink) {
        seg(89, 59 + bob, 101, 59 + bob, R.eye, 2.5);
      } else {
        ell(94, 59 + bob, 7.2, 8.4, R.eye);
        ell(95, 60 + bob, 4.6, 6.2, (x, y, u, v) => v > 0.35 ? R.irisL : R.iris);
        ell(91.5, 55.5 + bob, 2.6, 2.8, R.w);
        px(97, 64 + bob, R.w);
      }
      // Subtle forehead scale highlight spots
      ell(72, 48 + bob, 3.0, 2.0, R.scale[5]);
      ell(79, 44 + bob, 2.4, 1.8, R.scale[5]);
    });

    // Flapping front wing overlapping side shoulder
    part(() => {
      poly(curvePts([
        [71, 90 + bob], [44, 58 + bob - flap * 0.68], [30, 77 + bob - flap],
        [43, 87 + bob - flap * 0.58], [55, 97 + bob - flap * 0.28], [73, 104 + bob]
      ], 4), (x, y) => {
        const v = (y - 58 - bob + flap * 0.6) / 48;
        return pick(R.wing, 0.88 - v * 0.42, x, y);
      });
      seg(71, 91 + bob, 44, 58 + bob - flap * 0.68, R.scale[2], 3.2);
      seg(71, 93 + bob, 36, 77 + bob - flap, R.scale[1], 2);
      seg(70, 96 + bob, 49, 87 + bob - flap * 0.55, R.scale[1], 1.5);
      ell(43, 56 + bob - flap * 0.68, 3.0, 3.0, R.horn[3]);
    });

    // Cute exhaled cold-breath white frost puffs!
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48;
      if (t >= 28) continue;
      const u = t / 28;
      const px0 = 123 + u * 21;
      const py0 = 72 + bob - u * 10 + Math.sin(u * Math.PI * 2) * 3.5;
      const r = u < 0.45 ? 4.2 + u * 6.5 : (1 - u) * 11;
      if (r >= 1.5 && px0 < N - 7) {
        part(() => {
          ell(px0, py0, r, r * 0.9, (x, y, ux, vy) => pick(R.puff, 0.78 - vy * 0.3, x, y));
          px(px0 - 1, py0 - 1, R.w);
        }, R.scale[2], false);
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_baby_dragon_blue_hi;
},
function(){
const mon_treasure_ghost_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = buf, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, t, x, y, d = 0.3) {
    const b = (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const k = Math.floor((t + b * d / ramp.length) * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }

  const R = {
    gold: ["#4c2808", "#7e480f", "#b47418", "#e0a528", "#f7cc48", "#ffec94", "#fffce0"].map(hex),
    ghost: ["#6c7ead", "#9cb0d8", "#cad8f2", "#eaf1fc", "#ffffff"].map(hex),
    ruby: ["#5c081e", "#a81430", "#e83450", "#ff8c9e", "#ffe0e6"].map(hex),
    em: ["#0c4d30", "#18965c", "#3ad48a", "#b4ffd8"].map(hex),
    cheek: hex("#f296ac"),
    eye: hex("#1d162c"),
    eyeG: hex("#ffd438"),
    w: hex("#ffffff"),
    inkG: hex("#3d2006"),
    inkGh: hex("#263058"),
    inkR: hex("#50061a"),
    inkE: hex("#083822")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / a, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function curvePts(ctrl, steps = 5) {
    const pts = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([
          0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    pts.push(ctrl[ctrl.length - 1]);
    return pts;
  }
  function part(fn, edge = R.inkG) {
    dst = lay; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0), x1 = Math.min(N - 5, bx1);
    const y0 = Math.max(4, by0), y1 = Math.min(N - 5, by1);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn, edge = R.inkG) {
    const prev = buf.slice(); buf.fill(0);
    part(fn, edge);
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    buf.set(prev);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(spr) {
    for (let i = 0; i < spr.idx.length; i++) buf[spr.idx[i]] = spr.col[i];
  }
  function coin(cx, cy, rx, ry) {
    part(() => {
      // Milled gold coin thickness edge
      ell(cx, cy + 3.8, rx, ry, (x, y, u) => pick(R.gold, 0.28 - u * 0.22 + (((x & 1) === 0) ? 0.08 : 0), x, y));
      // Stamped coin face & raised bevel rim
      ell(cx, cy, rx, ry, (x, y, u, v) => {
        const r2 = u * u + v * v;
        if (r2 > 0.68) return pick(R.gold, (u < 0.2 && v < 0.2) ? 0.88 : 0.45, x, y);
        return pick(R.gold, 0.62 - u * 0.25 - v * 0.28, x, y);
      });
      px(cx - rx * 0.35, cy - ry * 0.3, R.gold[6]);
      px(cx, cy, R.gold[4]);
    }, R.inkG);
  }
  function drawSpark(cx, cy, r) {
    if (r <= 0) return;
    part(() => {
      px(cx, cy, R.w);
      for (let i = 1; i <= r; i++) {
        const c = i === r ? R.gold[4] : R.w;
        px(cx - i, cy, c); px(cx + i, cy, c); px(cx, cy - i, c); px(cx, cy + i, c);
      }
      if (r >= 3) {
        px(cx - 1, cy - 1, R.gold[5]); px(cx + 1, cy - 1, R.gold[5]);
        px(cx - 1, cy + 1, R.gold[5]); px(cx + 1, cy + 1, R.gold[5]);
      }
    }, R.inkG);
  }

  // Pre-bake back mound of gold coins
  const backMound = bake(() => {
    poly([[20, 134], [42, 95], [82, 82], [122, 95], [144, 134]], (x, y) => {
      const glint = ((x + y) % 9 === 0) ? 0.25 : 0;
      return pick(R.gold, 0.46 - (y - 82) * 0.008 + glint + (hash2(x, y) - 0.5) * 0.08, x, y);
    });
  }, R.inkG);

  // Pre-bake lush overlapping front treasure coin pile + tucked faceted ruby & emerald!
  const frontPile = bake(() => {
    const coins = [
      [34, 122, 12.2, 7.6], [56, 114, 13.0, 8.0], [82, 116, 13.2, 8.2],
      [108, 114, 13.0, 8.0], [130, 122, 12.2, 7.6],
      [26, 134, 13.0, 7.8], [49, 129, 13.5, 8.2], [74, 131, 13.8, 8.4],
      [99, 129, 13.5, 8.2], [122, 132, 13.5, 8.2], [139, 136, 11.4, 7.2],
      [40, 141, 12.5, 7.2], [66, 141, 13.2, 7.4], [91, 141, 13.2, 7.4], [116, 141, 12.5, 7.2]
    ];
    for (const c of coins) coin(c[0], c[1], c[2], c[3]);
    // Faceted ruby gem tucked right
    part(() => {
      poly([[112, 108], [123, 100], [133, 108], [123, 118]], (x, y) => pick(R.ruby, 0.78 - (y - 100) * 0.035 - (x - 112) * 0.015, x, y));
      seg(114, 107, 123, 101, R.w, 1);
    }, R.inkR);
    // Faceted emerald gem tucked left
    part(() => {
      poly([[35, 112], [44, 106], [51, 112], [44, 120]], (x, y) => pick(R.em, 0.78 - (y - 106) * 0.04, x, y));
      px(41, 110, R.w);
    }, R.inkE);
  }, R.inkG);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const floatY = Math.round(Math.sin(ph) * 9.0);
    const arm = Math.sin(ph * 2) * 6.0;
    const tail = Math.sin(ph * 2 - 0.8) * 3.8;
    const gy = 62 + floatY;

    buf.fill(0);
    stamp(backMound);

    // Translucent-feeling silky white ghost popping cheerfully out of treasure!
    part(() => {
      // Cute waving wispy arms
      poly(curvePts([[52, gy + 7], [28, gy - 3 + arm], [24, gy + 12 + arm], [49, gy + 26]], 4), (x, y) => pick(R.ghost, 0.86 - (y - gy) * 0.012, x, y));
      poly(curvePts([[112, gy + 7], [136, gy - 3 - arm], [140, gy + 12 - arm], [115, gy + 26]], 4), (x, y) => pick(R.ghost, 0.68 - (y - gy) * 0.015, x, y));
      // Plump rounded ghost head & scalloped rippling sheet tail
      poly(curvePts([
        [46, gy + 45], [46, gy + 5], [54, gy - 21], [70, gy - 34],
        [94, gy - 34], [110, gy - 21], [118, gy + 5], [118, gy + 45],
        [104 + tail, gy + 36], [92, gy + 50], [80 + tail, gy + 36],
        [68, gy + 50], [56 - tail, gy + 36]
      ], 4), (x, y) => {
        const u = (x - 82) / 36;
        const v = (y - (gy - 34)) / 84;
        const fold = Math.sin(u * 5.2) * 0.06;
        return pick(R.ghost, 0.82 - u * 0.28 - v * 0.26 + fold, x, y);
      });
      // Glossy curved crown highlight
      ell(67, gy - 19, 8.2, 4.8, R.w);
      px(61, gy - 15, R.w);
      // Soft rosy cheeks
      ell(56, gy + 6, 5.2, 3.0, R.cheek);
      ell(108, gy + 6, 5.2, 3.0, R.cheek);
      // Mischievous twinkling golden-pinpoint eyes
      for (const ex of [68, 96]) {
        ell(ex, gy - 3, 6.2, 7.6, R.eye);
        px(ex - 2, gy - 7, R.eyeG);
        ell(ex + 1, gy - 1, 1.8, 2.0, R.w);
      }
      // Wide cheeky crescent grin!
      poly([
        [63, gy + 12], [82, gy + 17], [101, gy + 12],
        [98, gy + 22], [82, gy + 28], [66, gy + 22]
      ], R.eye);
      seg(67, gy + 14, 97, gy + 14, R.w, 2.5);
    }, R.inkGh);

    stamp(frontPile);

    // Glittering 4-point star sparkles dancing across coin hoard
    const s1 = (f + 2) % 48;
    if (s1 < 12) drawSpark(35, 113, [0, 2, 4, 5, 4, 3, 2, 1, 0, 0, 0, 0][s1]);
    const s2 = (f + 20) % 48;
    if (s2 < 12) drawSpark(128, 102, [0, 2, 4, 5, 4, 3, 2, 1, 0, 0, 0, 0][s2]);
    const s3 = (f + 36) % 48;
    if (s3 < 10) drawSpark(78, 129, [0, 2, 3, 4, 3, 2, 1, 0, 0, 0][s3]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_treasure_ghost_hi;
}
]);
