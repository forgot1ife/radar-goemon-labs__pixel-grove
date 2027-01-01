window.pixelBatch("9391-16bit",[
function(){
const body_wink_eye_16bit = (() => {
  const N = 68;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#2b171b"),
    BR0: rgb("#422014"),
    BR1: rgb("#6e381f"),
    BR2: rgb("#a35c2c"),
    BR3: rgb("#d48b48"),
    BR4: rgb("#f2be79"),
    IR0: rgb("#3b1c12"),
    IR1: rgb("#70381e"),
    IR2: rgb("#b0632c"),
    IR3: rgb("#e69b49"),
    IR4: rgb("#ffd17d"),
    SCL0: rgb("#d6dce8"),
    SCL1: rgb("#f2f6fc"),
    WHT: rgb("#ffffff"),
    PK0: rgb("#cf5e79"),
    PK1: rgb("#f2859d"),
    PK2: rgb("#ffb5c4"),
    PK3: rgb("#ffe0e6"),
    SK0: rgb("#e8a890"),
    SK1: rgb("#ffd1ba"),
    GLD0: rgb("#eb9a28"),
    GLD1: rgb("#ffd84d"),
    GLD2: rgb("#fff5bd")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) layer[y * N + x] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function thickCurve(pts, halfW, fn) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const cx = a[0] + (b[0] - a[0]) * u;
        const cy = a[1] + (b[1] - a[1]) * u;
        const r = (a[2] !== undefined && b[2] !== undefined) ? (a[2] + (b[2] - a[2]) * u) : halfW;
        ell(cx, cy, r, r, (x, y, ux, vy) => fn(x, y, ux, vy, (i + u) / (pts.length - 1)));
      }
    }
  }

  function flush(edgeCol) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          main[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? C.GLD1 : C.GLD2);
      px(cx, cy + i, Math.abs(i) === r ? C.GLD1 : C.GLD2);
    }
    if (r >= 3) {
      px(cx - 1, cy - 1, C.GLD1); px(cx + 1, cy - 1, C.GLD1);
      px(cx - 1, cy + 1, C.GLD1); px(cx + 1, cy + 1, C.GLD1);
    }
    px(cx, cy, C.WHT);
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const bounce = Math.sin(ph * 2) * 1.6;
    const by = Math.round(bounce);

    // Subtle open-to-wink expression cycle:
    // Frames 0..17 & 38..47: big cheerful warm-brown winking smile arc!
    // Frames 18..37: smoothly blinks open to reveal a sparkling cute light-brown round eye, then winks shut again!
    let open = 0;
    if (t >= 18 && t < 24) {
      open = (t - 18) / 6;
    } else if (t >= 24 && t < 31) {
      open = 1;
    } else if (t >= 31 && t < 37) {
      open = 1 - (t - 31) / 6;
    }
    // Smooth ease
    open = open * open * (3 - 2 * open);

    const cx = 34;
    const eyeY = 36 + by;

    // 1. Soft rosy cheek blush cushion tucked beneath the eye (soft rose rim instead of harsh dark line!)
    const blushY = 50 + Math.round(by * 0.7 - open * 1.5);
    ell(cx, blushY, 15.5, 5.4, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      if (d < 0.45) return C.PK3;
      if (d < 0.78) return C.PK2;
      return C.PK1;
    });
    // Cute soft diagonal blush sheen stripes
    ell(cx - 5, blushY - 1.2, 2.5, 1.2, C.WHT);
    px(cx, blushY - 1, C.PK3); px(cx + 5, blushY - 1, C.WHT);
    flush(C.PK0);

    // 2. Soft curved warm-brown eyebrow floating gracefully above
    const browLift = Math.round(open * 4 + (1 - open) * Math.sin(ph * 2) * 1.2);
    const browPts = [
      [18, 22 + by - browLift, 1.4],
      [27, 16 + by - browLift, 2.4],
      [39, 16 + by - browLift, 2.2],
      [49, 21 + by - browLift, 1.2]
    ];
    thickCurve(browPts, 2.0, (x, y, ux, vy) => vy < -0.25 ? C.BR3 : vy < 0.35 ? C.BR2 : C.BR1);
    for (let x = 25; x <= 39; x++) px(x, 14 + by - browLift, C.BR4);
    flush(C.K);

    // 3. Main eye area: either adorable smiling warm-brown wink arc OR sparkling open light-brown eye!
    if (open > 0.25) {
      // Open bright warm-brown expressive eye
      const ry = 3 + open * 11.5;
      const rx = 19;
      const cyOpen = eyeY - Math.round(open * 2);
      ell(cx, cyOpen, rx, ry, (x, y, u, v) => {
        if (v < -0.55) return C.SCL0;
        return C.SCL1;
      });
      const irRx = 10.2, irRy = Math.min(ry, 11.0);
      for (let y = Math.floor(cyOpen - irRy); y <= Math.ceil(cyOpen + irRy); y++) {
        for (let x = Math.floor(cx - irRx); x <= Math.ceil(cx + irRx); x++) {
          const u = (x - cx) / irRx, v = (y - cyOpen) / irRy;
          const sclCheck = Math.hypot((x - cx) / rx, (y - cyOpen) / ry);
          if (u * u + v * v <= 1 && sclCheck <= 0.96) {
            const d = Math.hypot(u, v);
            let col = C.IR2;
            if (d > 0.85) col = C.IR0;
            else if (v < -0.28) col = C.IR1;
            else if (v > 0.28) col = d < 0.65 ? C.IR4 : C.IR3;
            else if (d < 0.38) col = C.IR0;
            else col = C.IR2;
            px(x, y, col);
          }
        }
      }
      if (ry > 6) {
        ell(cx - 4.2, cyOpen - 3.4, 2.9, 2.6, C.WHT);
        ell(cx + 4.5, cyOpen + 3.0, 1.5, 1.4, C.WHT);
        px(cx + 2, cyOpen - 4, C.IR4);
      }
      const arch = [
        [13, cyOpen + 1, 2.0],
        [21, cyOpen - ry * 0.82, 3.0],
        [34, cyOpen - ry * 1.0, 3.5],
        [47, cyOpen - ry * 0.8, 3.0],
        [55, cyOpen + 1, 1.8]
      ];
      thickCurve(arch, 2.6, (x, y, ux, vy) => vy < -0.35 ? C.BR2 : vy < 0.35 ? C.BR1 : C.BR0);
      thickCurve([[49, cyOpen - ry * 0.52, 1.5], [56, cyOpen - ry * 0.92, 0.8]], 1.2, () => C.BR1);
      thickCurve([[52, cyOpen - ry * 0.16, 1.3], [58, cyOpen - ry * 0.36, 0.7]], 1.0, () => C.BR0);
      flush(C.K);
    } else {
      // Sleek, adorable, smiling warm-chocolate-brown winking crescent (no detached mouth line!)
      const arch = [
        [14, eyeY + 5, 2.0],
        [22, eyeY - 4, 3.5],
        [34, eyeY - 8, 4.1],
        [46, eyeY - 4, 3.5],
        [54, eyeY + 5, 2.0]
      ];
      thickCurve(arch, 3.4, (x, y, ux, vy, u) => {
        if (vy < -0.42 && u > 0.18 && u < 0.82) return C.BR4;
        if (vy < -0.05) return C.BR3;
        if (vy < 0.4) return C.BR2;
        if (vy < 0.76) return C.BR1;
        return C.BR0;
      });
      // Delicate silky flared corner lashes sweeping gracefully up-right (cute, not twiggy!)
      thickCurve([[48, eyeY - 3.5, 1.8], [56, eyeY - 9.5, 0.9]], 1.4, (x, y, ux, vy) => vy < 0 ? C.BR2 : C.BR1);
      thickCurve([[52, eyeY + 0.5, 1.5], [59, eyeY - 2.5, 0.8]], 1.2, () => C.BR1);
      // Soft tiny left-side curl lash
      thickCurve([[17, eyeY - 1.0, 1.4], [12, eyeY - 5.5, 0.8]], 1.1, () => C.BR1);
      // Glossy warm highlight pill on upper crest
      ell(27, eyeY - 7.5, 3.2, 1.3, C.BR4);
      px(25, eyeY - 8, C.WHT); px(26, eyeY - 8, C.WHT);
      // Soft inner warm lid shadow crease nestled gently directly beneath arch (no outline!)
      flush(C.K);
      // Subtle translucent-feel peach lower blush highlight under center of smile
      for (let x = 23; x <= 45; x++) {
        const dy = Math.round(Math.pow((x - 34) / 14, 2) * 3);
        px(x, eyeY + 1 + dy, C.SK0);
      }
      layer.fill(0);
    }

    // 4. Twinkling golden cute wink star glints!
    const sp1 = [1, 2, 3, 4, 3, 2, 1, 0][Math.floor(((t + 2) % 48) / 6)];
    const sp2 = [0, 0, 1, 2, 3, 2, 1, 0][Math.floor(((t + 28) % 48) / 6)];
    if (sp1 > 0) { drawStar(57, 13 + by, sp1); flush(C.K); }
    if (sp2 > 0) { drawStar(11, 47 - by, sp2); flush(C.K); }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_wink_eye_16bit;
},
function(){
const body_thumbs_up_16bit = (() => {
  const N = 68;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#26171d"),
    SK0: rgb("#9e4a44"),
    SK1: rgb("#cc725b"),
    SK2: rgb("#ed9d7a"),
    SK3: rgb("#ffc7a3"),
    SK4: rgb("#ffe4cc"),
    SK5: rgb("#fff4e8"),
    NL0: rgb("#e6b0aa"),
    NL1: rgb("#ffe6e3"),
    WHT: rgb("#ffffff"),
    BL0: rgb("#13366e"),
    BL1: rgb("#235cab"),
    BL2: rgb("#3b85db"),
    BL3: rgb("#7cbbf5"),
    CF0: rgb("#bdcbd9"),
    CF1: rgb("#e3ecf5"),
    GLD0: rgb("#eb9528"),
    GLD1: rgb("#ffd94a"),
    GLD2: rgb("#fff6bf")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) layer[y * N + x] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, fn(x, y, ex / Math.max(0.5, w), ey / Math.max(0.5, w), t));
      }
    }
  }

  function rrect(x0, y0, w, h, r, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        let ok = true;
        if (x < x0 + r && y < y0 + r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x >= x0 + w - r && y < y0 + r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x < x0 + r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        else if (x >= x0 + w - r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        if (ok) px(x, y, fn(x, y, x - x0, y - y0));
      }
    }
  }

  function flush(edgeCol) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          main[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? C.GLD1 : C.GLD2);
      px(cx, cy + i, Math.abs(i) === r ? C.GLD1 : C.GLD2);
    }
    px(cx, cy, C.WHT);
  }

  function ray(x, y, ang, len, col) {
    for (let k = 0; k < len; k++) {
      px(x + Math.cos(ang) * k, y + Math.sin(ang) * k, col);
    }
  }

  function skinShade(u, v) {
    const l = -0.45 * u - 0.55 * v + 0.35;
    if (l > 0.72) return C.SK4;
    if (l > 0.42) return C.SK3;
    if (l > 0.08) return C.SK2;
    if (l > -0.28) return C.SK1;
    return C.SK0;
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    // Energetic upward thumbs-up bounce!
    let lift = 0, flash = 0;
    if (t >= 10 && t < 15) {
      lift = ((t - 10) / 5) * 2.5;
    } else if (t >= 15 && t < 24) {
      const u = (t - 15) / 9;
      lift = 2.5 - Math.sin(u * Math.PI * 0.5) * 7.0;
      flash = Math.sin(u * Math.PI);
    } else if (t >= 24 && t < 36) {
      const u = (t - 24) / 12;
      lift = -4.5 + u * 4.5 - Math.sin(u * Math.PI * 2) * 1.2 * (1 - u);
      flash = Math.max(0, 0.5 * (1 - u * 1.5));
    } else {
      lift = Math.sin((t / FRAMES) * Math.PI * 2) * 0.9;
    }
    const oy = Math.round(lift);

    // 1. Proud heroic upward-pointing THUMB!
    cap(30, 31 + oy, 33, 14 + oy, 7.2, 5.6, (x, y, u, v) => {
      return skinShade(u, v);
    });
    // Cute glossy side thumbnail facing right
    ell(35.8, 15 + oy, 2.0, 3.0, (x, y, u, v) => v < -0.25 ? C.WHT : u < 0 ? C.NL1 : C.NL0);
    // Warm thumb knuckle crease
    for (let x = 27; x <= 33; x++) px(x, 23 + oy, C.SK1);
    px(28, 22 + oy, C.SK4); px(29, 22 + oy, C.SK4);
    flush(C.K);

    // 2. Plump friendly palm & wrist body
    rrect(19, 29 + oy, 28, 26, 9, (x, y, i, j) => {
      const u = (i - 14) / 14, v = (j - 13) / 13;
      if (j < 4 && i < 16) return C.SK4;
      if (j > 21 || i > 24) return C.SK0;
      if (j > 17) return C.SK1;
      return skinShade(u, v);
    });
    // Warm fleshy palm highlight
    ell(26, 36 + oy, 5.5, 5.0, (x, y, u, v) => -u - v > 0.2 ? C.SK4 : C.SK3);
    flush(C.K);

    // 3. Four chunky curled fingers stacked cleanly on the right side!
    const fingers = [
      { y: 29, len: 13, r: 4.5, tint: 0 },
      { y: 37, len: 14, r: 4.6, tint: 0 },
      { y: 45, len: 13, r: 4.4, tint: -0.08 },
      { y: 52, len: 11, r: 3.9, tint: -0.15 }
    ];
    for (const f of fingers) {
      const fy = f.y + oy;
      cap(39, fy, 39 + f.len, fy, f.r, f.r - 0.3, (x, y, u, v, tt) => {
        if (tt > 0.72 && v > 0.2) return C.SK0;
        return skinShade(u - 0.15, v - f.tint);
      });
      // Soft bright top highlight on each curled knuckle
      for (let x = 40; x <= 38 + f.len - 2; x++) {
        px(x, fy - f.r + 1.5, C.SK4);
      }
      // Deep shadow groove separating fingers
      flush(C.K);
    }

    // 4. Crisp blue jacket sleeve & white shirt cuff on the left wrist!
    // White shirt cuff strip
    rrect(13, 31 + oy, 7, 23, 2, (x, y, i, j) => j < 5 ? C.WHT : j < 15 ? C.CF1 : C.CF0);
    flush(C.K);
    // Blue jacket cuff
    rrect(6, 30 + oy, 9, 26, 2, (x, y, i, j) => {
      if (j < 4) return C.BL3;
      if (j < 12) return C.BL2;
      if (j < 20) return C.BL1;
      return C.BL0;
    });
    // Cute golden jacket cuff button
    ell(10, 50 + oy, 1.8, 1.8, (x, y, u, v) => -u - v > 0 ? C.GLD2 : C.GLD0);
    flush(C.K);

    // 5. Crisp golden pop flash rays & sparkles around the proud thumb!
    if (flash > 0.2 || (t % 24 < 6)) {
      const len = flash > 0.6 ? 6 : 4;
      const col = flash > 0.6 ? C.GLD2 : C.GLD1;
      ray(33, 6 + oy, -Math.PI * 0.5, len, col);
      ray(23, 10 + oy, -Math.PI * 0.78, len - 1, col);
      ray(44, 10 + oy, -Math.PI * 0.22, len - 1, col);
      ray(47, 17 + oy, -Math.PI * 0.05, len - 2, C.GLD0);
      flush(C.K);
    }
    const spR = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((t + 34) % 48) / 6)];
    if (spR > 0) {
      drawStar(50, 12 + oy, spR);
      flush(C.K);
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_thumbs_up_16bit;
},
function(){
const body_pointing_finger_16bit = (() => {
  const N = 68;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#26171d"),
    SK0: rgb("#9e4a44"),
    SK1: rgb("#cc725b"),
    SK2: rgb("#ed9d7a"),
    SK3: rgb("#ffc7a3"),
    SK4: rgb("#ffe4cc"),
    NL0: rgb("#e6b0aa"),
    NL1: rgb("#ffe8e5"),
    WHT: rgb("#ffffff"),
    TL0: rgb("#113c4f"),
    TL1: rgb("#1f647d"),
    TL2: rgb("#3692ab"),
    TL3: rgb("#70c4d4"),
    CF0: rgb("#bdcbd9"),
    CF1: rgb("#e6eef5"),
    GLD0: rgb("#eb9528"),
    GLD1: rgb("#ffd94a"),
    GLD2: rgb("#fff6bf")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) layer[y * N + x] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, fn(x, y, ex / Math.max(0.5, w), ey / Math.max(0.5, w), t));
      }
    }
  }

  function rrect(x0, y0, w, h, r, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        let ok = true;
        if (x < x0 + r && y < y0 + r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x >= x0 + w - r && y < y0 + r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x < x0 + r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        else if (x >= x0 + w - r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        if (ok) px(x, y, fn(x, y, x - x0, y - y0));
      }
    }
  }

  function flush(edgeCol) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          main[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? C.GLD1 : C.GLD2);
      px(cx, cy + i, Math.abs(i) === r ? C.GLD1 : C.GLD2);
    }
    px(cx, cy, C.WHT);
  }

  function skinShade(u, v) {
    const l = -0.35 * u - 0.72 * v + 0.25;
    if (l > 0.72) return C.SK4;
    if (l > 0.36) return C.SK3;
    if (l > 0.02) return C.SK2;
    if (l > -0.35) return C.SK1;
    return C.SK0;
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    // Double-tap forward poke ("トントンと二度軽く弾む") + subtle idle breathing motion!
    const ph = (t / FRAMES) * Math.PI * 2;
    let pushX = 0, tapGlow = 0;
    const bobY = Math.round(Math.sin(ph) * 1.1);
    if (t >= 10 && t < 18) {
      const u = (t - 10) / 8;
      pushX = Math.sin(u * Math.PI) * 3.2;
      tapGlow = u > 0.25 && u < 0.8 ? 1 : 0;
    } else if (t >= 20 && t < 29) {
      const u = (t - 20) / 9;
      pushX = Math.sin(u * Math.PI) * 3.8;
      tapGlow = u > 0.2 && u < 0.88 ? 2 : 0;
    } else {
      pushX = Math.sin(ph * 2) * 0.7;
    }
    const ox = Math.round(pushX) - 2;
    const oy = bobY;

    // 1. Long straight extended INDEX FINGER pointing crisp right!
    cap(26 + ox, 25 + oy, 50 + ox, 25 + oy, 4.9, 4.4, (x, y, u, v) => {
      if (v > 0.52) return C.SK0;
      return skinShade(u, v);
    });
    for (const kx of [35, 43]) {
      px(kx + ox, 22 + oy, C.SK1); px(kx + ox, 23 + oy, C.SK1);
      px(kx - 1 + ox, 21 + oy, C.SK4);
    }
    ell(51 + ox, 23.5 + oy, 2.5, 1.8, (x, y, u, v) => v < -0.2 ? C.WHT : u > 0.2 ? C.NL0 : C.NL1);
    flush(C.K);

    // 2. Plump rounded palm body
    rrect(18 + ox, 22 + oy, 21, 27, 8, (x, y, i, j) => {
      const u = (i - 10) / 10, v = (j - 13) / 13;
      if (j < 5 && i < 14) return C.SK4;
      if (j > 21) return C.SK0;
      return skinShade(u, v);
    });
    flush(C.K);

    // 3. Three curled fingers tucked neatly under index finger
    const curls = [
      { y: 33, xEnd: 40, r: 4.3, shade: 0 },
      { y: 40, xEnd: 38, r: 4.1, shade: -0.1 },
      { y: 47, xEnd: 35, r: 3.7, shade: -0.2 }
    ];
    for (const f of curls) {
      cap(28 + ox, f.y + oy, f.xEnd + ox, f.y + oy, f.r, f.r - 0.3, (x, y, u, v, tt) => {
        if (tt > 0.72 && v > 0.2) return C.SK0;
        return skinShade(u, v - f.shade);
      });
      for (let x = 30 + ox; x <= f.xEnd - 2 + ox; x++) px(x, f.y - f.r + 1.4 + oy, C.SK4);
      flush(C.K);
    }

    // 4. Resting thumb curled neatly over upper side of palm/middle finger
    cap(24 + ox, 24 + oy, 30 + ox, 19 + oy, 4.6, 3.8, (x, y, u, v) => skinShade(u, v));
    cap(30 + ox, 19 + oy, 36 + ox, 21 + oy, 3.8, 3.4, (x, y, u, v) => skinShade(u, v));
    px(29 + ox, 17 + oy, C.SK4); px(31 + ox, 17 + oy, C.SK4);
    flush(C.K);

    // 5. Crisp teal sleeve & white shirt cuff on left wrist!
    rrect(14 + ox, 25 + oy, 6, 22, 2, (x, y, i, j) => j < 6 ? C.WHT : j < 15 ? C.CF1 : C.CF0);
    flush(C.K);
    rrect(8 + ox, 24 + oy, 7, 24, 2, (x, y, i, j) => {
      if (j < 4) return C.TL3;
      if (j < 12) return C.TL2;
      if (j < 19) return C.TL1;
      return C.TL0;
    });
    ell(11 + ox, 43 + oy, 1.5, 1.5, C.GLD1);
    flush(C.K);

    // 6. Crisp golden double-tap pulse arcs & sparkle right at the pointing tip!
    if (tapGlow > 0) {
      const len = tapGlow === 2 ? 4 : 3;
      const sx = 56 + ox;
      const sy = 25 + oy;
      for (let k = 0; k < len; k++) {
        px(sx + k, sy - 6 - k * 0.6, tapGlow === 2 ? C.GLD2 : C.GLD1);
        px(sx + k, sy + 6 + k * 0.6, tapGlow === 2 ? C.GLD2 : C.GLD1);
        px(sx + 1 + k, sy, k === len - 1 ? C.GLD0 : C.GLD2);
      }
      drawStar(55 + ox, 14 + oy, tapGlow === 2 ? 3 : 2);
      flush(C.K);
    } else {
      const spR = [0, 1, 2, 2, 1, 0, 0, 0][Math.floor(((t + 4) % 48) / 6)];
      if (spR > 0) {
        drawStar(54 + ox, 15 + oy, spR);
        flush(C.K);
      }
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_pointing_finger_16bit;
},
function(){
const body_clapping_hands_16bit = (() => {
  const N = 68;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#26171d"),
    SK0: rgb("#99443e"),
    SK1: rgb("#c96b55"),
    SK2: rgb("#ed9977"),
    SK3: rgb("#ffc5a1"),
    SK4: rgb("#ffe3cb"),
    SK5: rgb("#fff2e6"),
    BSK0: rgb("#7a3435"),
    BSK1: rgb("#a85247"),
    BSK2: rgb("#cc7860"),
    BSK3: rgb("#e69e80"),
    BSK4: rgb("#f5c2a6"),
    WHT: rgb("#ffffff"),
    YL0: rgb("#e68a22"),
    YL1: rgb("#ffd43b"),
    YL2: rgb("#fff5ad")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) layer[y * N + x] = c;
  }

  function flush(edgeCol) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          main[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? C.YL1 : C.YL2);
      px(cx, cy + i, Math.abs(i) === r ? C.YL1 : C.YL2);
    }
    px(cx, cy, C.WHT);
  }

  function ray(x0, y0, ang, len, col) {
    for (let k = 0; k < len; k++) {
      const rx = Math.round(x0 + Math.cos(ang) * k);
      const ry = Math.round(y0 + Math.sin(ang) * k);
      px(rx, ry, k === len - 1 ? C.YL0 : col);
    }
  }

  function capDist(px0, py0, ax, ay, bx, by, r0, r1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px0 - ax) * dx + (py0 - ay) * dy) / L));
    const ex = px0 - (ax + t * dx), ey = py0 - (ay + t * dy);
    const w = r0 + (r1 - r0) * t;
    const d = Math.hypot(ex, ey);
    return { hit: d <= w, d: d / Math.max(0.5, w), nx: ex / Math.max(0.5, w), ny: ey / Math.max(0.5, w), t };
  }

  // Inverse-mapped solid hand renderer (zero pinholes, crisp 16bit shading & finger creases!)
  function drawHand(cx, cy, ang, flipX, darkRamp) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const R = darkRamp ? [C.BSK0, C.BSK1, C.BSK2, C.BSK3, C.BSK4] : [C.SK0, C.SK1, C.SK2, C.SK3, C.SK4];

    const segs = [
      // Wrist & plump lower palm base
      { a: [0, 5], b: [0, -8], r0: 6.4, r1: 8.2, palm: true },
      // Thumb sticking up-outward
      { a: [-5.5, -2], b: [-11.2, -13], r0: 4.0, r1: 3.1, palm: false },
      // Four graceful fanned fingers pointing upward!
      { a: [-4.6, -8], b: [-6.0, -25], r0: 2.8, r1: 2.2, palm: false },
      { a: [-0.8, -9], b: [-1.4, -29], r0: 2.9, r1: 2.3, palm: false },
      { a: [3.2, -8], b: [3.2, -27], r0: 2.7, r1: 2.1, palm: false },
      { a: [6.4, -6], b: [7.6, -21], r0: 2.4, r1: 1.9, palm: false }
    ];

    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const dx = x - cx, dy = y - cy;
        const rx = dx * ca - dy * sa;
        const ry = dx * sa + dy * ca;
        const lx = flipX ? -rx : rx;
        const ly = ry;
        if (lx < -18 || lx > 16 || ly < -34 || ly > 14) continue;

        let best = null;
        let hitIdx = -1;
        let seam = false;
        for (let i = 0; i < segs.length; i++) {
          const s = segs[i];
          const res = capDist(lx, ly, s.a[0], s.a[1], s.b[0], s.b[1], s.r0, s.r1);
          if (res.hit) {
            if (best && !s.palm && !segs[hitIdx].palm && Math.abs(res.d - best.d) < 0.22) {
              seam = true;
            }
            if (!best || res.d < best.d) {
              best = res;
              hitIdx = i;
            }
          }
        }
        if (!best) continue;

        const z = Math.sqrt(Math.max(0, 1 - best.d * best.d));
        const l = -0.45 * best.nx - 0.52 * best.ny + 0.68 * z;
        let col = R[0];
        if (seam) col = R[1];
        else if (l > 0.85) col = R[4];
        else if (l > 0.56) col = R[3];
        else if (l > 0.25) col = R[2];
        else if (l > -0.02) col = R[1];
        else col = R[0];

        // Subtle warm palm crease lines
        if (segs[hitIdx].palm && Math.abs(ly + 1.5 - lx * 0.28) < 0.8 && lx > -4 && lx < 5) {
          col = R[1];
        }
        px(x, y, col);
      }
    }
    flush(C.K);
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    // Cheerful lively 3-clap rhythm across 48 frames (continuous bounce + clapping spark!)
    const c = t % 16;
    let spread = 0, pop = 0;
    if (c < 5) {
      const u = c / 5;
      spread = (1 - u * u) * 0.34;
      pop = c >= 4 ? 1 : 0;
    } else if (c < 8) {
      spread = 0.0;
      pop = c === 5 || c === 6 ? 2 : 1;
    } else {
      const u = (c - 8) / 8;
      spread = Math.sin(u * Math.PI * 0.5) * 0.34;
    }

    const baseX = 34;
    const baseY = 50 + Math.round(Math.sin((t / FRAMES) * Math.PI * 6) * 0.9);
    const sep = Math.round(spread * 16);
    const tilt = 0.22 + spread * 0.62;

    // 1. Rear palm slightly behind & darker for unmistakable layered depth!
    drawHand(baseX + 3 + sep, baseY - 2, 0.06 + tilt, true, true);

    // 2. Front warm clapping hand angled forward-right!
    drawHand(baseX - 3 - sep, baseY + 1, -0.06 - tilt, false, false);

    // 3. Crisp yellow comic clap sound arcs & sparkle burst!
    if (pop > 0) {
      const len = pop === 2 ? 6 : 4;
      const col = pop === 2 ? C.YL2 : C.YL1;
      ray(24, 16, -Math.PI * 0.72, len, col);
      ray(34, 13, -Math.PI * 0.50, len, col);
      ray(44, 16, -Math.PI * 0.28, len, col);
      if (pop === 2) {
        ray(17, 24, -Math.PI * 0.88, 4, C.YL1);
        ray(51, 24, -Math.PI * 0.12, 4, C.YL1);
        drawStar(34, 7, 2);
      }
      flush(C.K);
    } else {
      const sp = c > 11 ? 2 : 1;
      drawStar(52, 16, sp);
      flush(C.K);
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_clapping_hands_16bit;
},
function(){
const body_ear_listen_16bit = (() => {
  const N = 68;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#26171d"),
    SK0: rgb("#8f3f3c"),
    SK1: rgb("#bf6552"),
    SK2: rgb("#e69170"),
    SK3: rgb("#ffbe99"),
    SK4: rgb("#ffe0c7"),
    SK5: rgb("#fff2e6"),
    BL0: rgb("#113c78"),
    BL1: rgb("#1f6bc2"),
    BL2: rgb("#40a4f0"),
    BL3: rgb("#85d8ff"),
    BL4: rgb("#d9f6ff"),
    WHT: rgb("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) layer[y * N + x] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, fn(x, y, ex / Math.max(0.5, w), ey / Math.max(0.5, w), t));
      }
    }
  }

  function thickCurve(pts, fn) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.4));
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const cx = a[0] + (b[0] - a[0]) * u;
        const cy = a[1] + (b[1] - a[1]) * u;
        const r = a[2] + (b[2] - a[2]) * u;
        ell(cx, cy, r, r, (x, y, ux, vy) => fn(x, y, ux, vy, (i + u) / (pts.length - 1)));
      }
    }
  }

  function flush(edgeCol) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          main[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function drawEar(ox, oy) {
    // 1. Sculpted soft warm outer ear silhouette (upper helix broad, tapering cleanly to plump earlobe!)
    // Built organically with overlapping capsules/ovals so contour is natural & unmistakably ear-shaped
    cap(ox + 26, oy + 20, ox + 22, oy + 48, 12.5, 8.2, (x, y, u, v, t) => {
      const l = -0.5 * u - 0.5 * v + 0.35 - t * 0.1;
      if (l > 0.68) return C.SK4;
      if (l > 0.35) return C.SK3;
      if (l > 0.02) return C.SK2;
      return C.SK1;
    });
    // Rounded upper helix dome
    ell(ox + 24, oy + 19, 13.5, 11.2, (x, y, u, v) => {
      const l = -0.45 * u - 0.65 * v + 0.5;
      return l > 0.85 ? C.SK5 : l > 0.62 ? C.SK4 : l > 0.32 ? C.SK3 : l > 0.05 ? C.SK2 : C.SK1;
    });
    // Plump soft hanging earlobe bottom
    ell(ox + 20, oy + 49, 7.8, 7.2, (x, y, u, v) => {
      const l = -0.45 * u - 0.5 * v + 0.45;
      return l > 0.62 ? C.SK3 : l > 0.25 ? C.SK2 : l > -0.05 ? C.SK1 : C.SK0;
    });

    // 2. Recessed warm inner ear bowl (concha hollow) shaded deep warm terracotta
    ell(ox + 24, oy + 32, 7.8, 12.2, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      if (d < 0.45) return C.SK0;
      if (v < -0.2 || u < -0.2) return C.SK1;
      return C.SK2;
    });

    // 3. Sculpted inner helix & antihelix winding ridge fold!
    const helix = [
      [ox + 30, oy + 24, 2.2],
      [ox + 27, oy + 15, 2.8],
      [ox + 18, oy + 15, 3.0],
      [ox + 13, oy + 24, 2.9],
      [ox + 14, oy + 36, 2.4],
      [ox + 17, oy + 46, 2.5]
    ];
    thickCurve(helix, (x, y, ux, vy) => {
      const l = -0.5 * ux - 0.5 * vy + 0.3;
      return l > 0.6 ? C.SK5 : l > 0.28 ? C.SK4 : l > -0.1 ? C.SK3 : C.SK2;
    });

    // Antihelix inner curved fold ridge
    const anti = [
      [ox + 26, oy + 22, 1.8],
      [ox + 20, oy + 24, 2.1],
      [ox + 19, oy + 32, 2.0],
      [ox + 22, oy + 40, 1.8]
    ];
    thickCurve(anti, (x, y, ux, vy) => -ux - vy > 0.2 ? C.SK4 : C.SK2);

    // Subtle ear canal hollow curve + tragus bump on right front edge
    ell(ox + 26, oy + 35, 3.6, 4.0, C.SK0);
    ell(ox + 29, oy + 35, 2.6, 3.6, (x, y, u, v) => u < -0.2 ? C.SK2 : C.SK3);
    px(ox + 30, oy + 34, C.SK4);
    // Warm rosy inner earlobe specular dot
    px(ox + 18, oy + 49, C.SK4);
    px(ox + 17, oy + 48, C.SK3);

    flush(C.K);
  }

  function drawSoundWaveArc(cx, cy, r, span, thick, bright) {
    const steps = Math.max(12, Math.round(r * span * 2.2));
    const colMain = bright > 0.65 ? C.BL3 : bright > 0.35 ? C.BL2 : C.BL1;
    const colTop = bright > 0.65 ? C.WHT : bright > 0.35 ? C.BL4 : C.BL3;
    const colEdge = C.BL0;
    for (let i = 0; i <= steps; i++) {
      const a = -span * 0.5 + (i / steps) * span;
      const wx = cx + Math.cos(a) * r;
      const wy = cy + Math.sin(a) * r;
      const rr = thick * (0.65 + 0.35 * Math.sin((i / steps) * Math.PI));
      ell(wx, wy, rr, rr, (x, y, u, v) => {
        if (v < -0.25 && i < steps * 0.55) return colTop;
        if (u > 0.45) return colEdge;
        return colMain;
      });
    }
    flush(C.K);
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const perk = Math.sin(ph * 2) * 1.0;

    // 1. Friendly sculpted warm-peach ear facing right toward sound waves!
    drawEar(2, Math.round(2 + perk));

    // 2. Three curved blue sound waves gliding smoothly INWARD toward the ear canal!
    const originX = 28;
    const originY = 36 + Math.round(perk * 0.5);
    for (let k = 0; k < 3; k++) {
      // Phase cycles 1 -> 0 so waves travel RIGHT-TO-LEFT straight into the ear!
      const p = ((1 - ((t / 24) + k / 3) % 1) + 1) % 1;
      const r = 8 + p * 23;
      const span = 1.05 + p * 0.25;
      // Smooth envelope: thicker/brighter mid-travel, soft fade at outer & inner edge
      const env = Math.sin(p * Math.PI);
      if (env < 0.14) continue;
      const thick = 1.1 + env * 1.3;
      drawSoundWaveArc(originX, originY, r, span, thick, env);
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_ear_listen_16bit;
},
function(){
const body_bicep_strong_16bit = (() => {
  const N = 68;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#26171d"),
    SK0: rgb("#96423d"),
    SK1: rgb("#c76953"),
    SK2: rgb("#eb9572"),
    SK3: rgb("#ffc29e"),
    SK4: rgb("#ffe1c9"),
    SK5: rgb("#fff2e6"),
    RD0: rgb("#6e1424"),
    RD1: rgb("#a62434"),
    RD2: rgb("#d93e44"),
    RD3: rgb("#ff7366"),
    RD4: rgb("#ffb5a3"),
    WHT: rgb("#ffffff"),
    YL0: rgb("#eb9524"),
    YL1: rgb("#ffd947"),
    YL2: rgb("#fff5bd")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) layer[y * N + x] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, fn(x, y, ex / Math.max(0.5, w), ey / Math.max(0.5, w), t));
      }
    }
  }

  function flush(edgeCol) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          main[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? C.YL1 : C.YL2);
      px(cx, cy + i, Math.abs(i) === r ? C.YL1 : C.YL2);
    }
    px(cx, cy, C.WHT);
  }

  function ray(x0, y0, ang, len, col) {
    for (let k = 0; k < len; k++) {
      px(x0 + Math.cos(ang) * k, y0 + Math.sin(ang) * k, col);
    }
  }

  function skin(u, v, boost = 0) {
    const l = -0.42 * u - 0.58 * v + 0.35 + boost;
    if (l > 0.82) return C.SK5;
    if (l > 0.56) return C.SK4;
    if (l > 0.28) return C.SK3;
    if (l > -0.02) return C.SK2;
    if (l > -0.35) return C.SK1;
    return C.SK0;
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    // Rhythmic flex pump: arm pulls inward slightly, bicep swells up proudly, power flashes!
    let flex = 0;
    if (t >= 8 && t < 18) {
      const u = (t - 8) / 10;
      flex = Math.sin(u * Math.PI * 0.5);
    } else if (t >= 18 && t < 28) {
      flex = 1.0 - Math.sin((t - 18) * 0.8) * 0.08;
    } else if (t >= 28 && t < 40) {
      const u = (t - 28) / 12;
      flex = 1 - u * u * (3 - 2 * u);
    }
    const fistShift = Math.round(flex * 2.0);
    const bulge = flex * 2.2;

    // 1. Sturdy thick horizontal upper-arm base + elbow rounding
    cap(18, 47, 46, 45, 9.2, 8.8, (x, y, u, v) => skin(u, v));
    ell(32, 52, 16, 4.2, C.SK0);
    // Proud smoothly blended BICEP peak rising cleanly mid-upper arm!
    ell(29, 40 - bulge * 0.65, 10.5, 7.6 + bulge * 0.8, (x, y, u, v) => {
      const l = -0.35 * u - 0.58 * v + 0.26 + flex * 0.08;
      if (l > 0.72) return C.SK4;
      if (l > 0.36) return C.SK3;
      if (l > 0.02) return C.SK2;
      if (l > -0.32) return C.SK1;
      return C.SK0;
    });
    // Crisp curved bicep highlight streak + soft muscle definition crease on right
    ell(26, 35 - bulge * 0.6, 3.0, 1.4, C.SK5);
    for (let k = 0; k < 5; k++) {
      px(36 + k * 0.5, 43 - k * 1.1, C.SK1);
    }
    flush(C.K);

    // 2. Sculpted powerful upright FOREARM angled inward slightly when flexing!
    const fx = 47 - fistShift;
    const fy = 22 - Math.round(flex * 1.2);
    cap(47, 45, fx, fy, 8.3, 6.7, (x, y, u, v) => {
      const l = -0.55 * u - 0.45 * v + 0.3;
      return l > 0.58 ? C.SK4 : l > 0.25 ? C.SK3 : l > -0.08 ? C.SK2 : l > -0.38 ? C.SK1 : C.SK0;
    });
    px(40, 40, C.SK0); px(39, 41, C.SK1); px(38, 42, C.SK1);
    for (let y = 30; y <= 39; y++) px(fx + 2, y, C.SK3);
    flush(C.K);

    // 3. Clenched sturdy FIST curled toward shoulder!
    const fistX = fx - 5;
    const fistY = fy - 4;
    ell(fistX, fistY, 8.2, 7.3, (x, y, u, v) => skin(u, v, 0.05));
    for (const [dx, dy] of [[-5, -2], [-5, 1], [-4, 4]]) {
      ell(fistX + dx, fistY + dy, 3.1, 1.9, (x, y, u, v) => v < 0 ? C.SK4 : C.SK2);
      px(fistX + dx + 3, fistY + dy + 1, C.SK0);
    }
    cap(fistX - 1, fistY + 4, fistX + 3, fistY + 1, 2.7, 2.5, (x, y, u, v) => skin(u, v, 0.08));
    px(fistX - 2, fistY - 5, C.SK5);
    flush(C.K);

    // 4. Rolled-up cheerful RED T-shirt sleeve wrapping bottom-left shoulder!
    cap(11, 51, 20, 46, 9.6, 9.3, (x, y, u, v) => {
      const l = -0.45 * u - 0.55 * v + 0.35;
      return l > 0.65 ? C.RD3 : l > 0.3 ? C.RD2 : l > -0.05 ? C.RD1 : C.RD0;
    });
    cap(18, 39, 23, 55, 2.9, 2.9, (x, y, u, v, tt) => {
      if (tt < 0.3) return C.RD4;
      if (tt < 0.62) return C.RD3;
      if (tt < 0.85) return C.RD1;
      return C.RD0;
    });
    px(13, 45, C.WHT); px(14, 47, C.WHT); px(15, 49, C.RD4);
    flush(C.K);

    // 5. Yellow power-flash spikes & twinkling energy star bursting above the flexing bicep!
    if (flex > 0.45) {
      const peakY = Math.round(25 - bulge);
      const len = flex > 0.8 ? 5 : 4;
      const col = flex > 0.8 ? C.YL2 : C.YL1;
      ray(29, peakY, -Math.PI * 0.5, len, col);
      ray(21, peakY + 4, -Math.PI * 0.78, len - 1, col);
      ray(36, peakY + 3, -Math.PI * 0.25, len - 1, C.YL1);
      drawStar(16, 22 - Math.round(flex * 2), flex > 0.8 ? 3 : 2);
      if (flex > 0.8) drawStar(56, 13, 2);
      flush(C.K);
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_bicep_strong_16bit;
},
function(){
const sci_atom_model_16bit = (() => {
  const N = 68;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#16192c"),
    BL0: rgb("#113470"),
    BL1: rgb("#1e5cb3"),
    BL2: rgb("#3790e6"),
    BL3: rgb("#78cbfa"),
    BL4: rgb("#c9f0ff"),
    EL0: rgb("#1c87a8"),
    EL1: rgb("#3cd4f2"),
    EL2: rgb("#9ef4ff"),
    WHT: rgb("#ffffff"),
    RD0: rgb("#630c22"),
    RD1: rgb("#a31930"),
    RD2: rgb("#db323d"),
    RD3: rgb("#ff6e59"),
    RD4: rgb("#ffbaa0"),
    PR0: rgb("#6b2852"),
    PR1: rgb("#ad3b6c"),
    PR2: rgb("#e66789"),
    PR3: rgb("#ffb8c9"),
    GLD: rgb("#ffe875")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) layer[y * N + x] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) px(x, y, fn(x, y, u, v, d2));
      }
    }
  }

  function flush(edgeCol) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          main[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  // Three tilted elliptical blue orbits in 3D!
  const orbits = [
    { tilt: -0.52, rx: 23.5, ry: 8.8, phase: 0.0, speed: 1, trailLen: 0.85 },
    { tilt: 0.52, rx: 23.5, ry: 8.8, phase: 2.1, speed: 1, trailLen: 0.85 },
    { tilt: Math.PI * 0.5, rx: 23.5, ry: 9.0, phase: 4.2, speed: 1, trailLen: 0.85 }
  ];

  // Draw either the BACK half (depth < 0) or FRONT half (depth >= 0) of all 3 rings
  function drawOrbitHalf(orb, isFront, electronTheta) {
    const cx = 34, cy = 34;
    const ca = Math.cos(orb.tilt), sa = Math.sin(orb.tilt);
    const steps = 110;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const ly = Math.sin(a) * orb.ry;
      // Front half has ly >= 0 (curves toward viewer below center)
      if ((ly >= 0) !== isFront) continue;
      const lx = Math.cos(a) * orb.rx;
      const wx = cx + lx * ca - ly * sa;
      const wy = cy + lx * sa + ly * ca;

      // Angular distance behind the moving electron for luminous trail glow!
      let diff = ((electronTheta - a) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const trail = diff < orb.trailLen ? (1 - diff / orb.trailLen) : 0;

      const r = isFront ? 1.55 : 1.25;
      ell(wx, wy, r, r, (x, y, u, v) => {
        if (trail > 0.65) return C.WHT;
        if (trail > 0.3) return C.BL4;
        if (trail > 0.05) return C.BL3;
        if (!isFront) return (v < 0 ? C.BL1 : C.BL0);
        return (u + v < -0.2) ? C.BL3 : (u + v < 0.45 ? C.BL2 : C.BL1);
      });
    }
  }

  function drawElectron(orb, theta, isFront) {
    const cx = 34, cy = 34;
    const ca = Math.cos(orb.tilt), sa = Math.sin(orb.tilt);
    const ly = Math.sin(theta) * orb.ry;
    if ((ly >= 0) !== isFront) return;
    const lx = Math.cos(theta) * orb.rx;
    const wx = cx + lx * ca - ly * sa;
    const wy = cy + lx * sa + ly * ca;
    const r = isFront ? 4.1 : 3.3;

    // Soft bright glowing electron particle sphere
    ell(wx, wy, r, r, (x, y, u, v, d2) => {
      const z = Math.sqrt(Math.max(0, 1 - d2));
      const l = -0.45 * u - 0.55 * v + 0.72 * z;
      if (l > 0.85) return C.WHT;
      if (l > 0.55) return C.EL2;
      if (l > 0.25) return C.EL1;
      return C.EL0;
    });
    px(wx - 1, wy - 1, C.WHT);
  }

  function drawNucleus(pulse) {
    const cx = 34, cy = 34;
    // Clustered protons & subtle warm-rose neutrons for rich tactile atomic core!
    const balls = [
      { ox: -3.2, oy: -2.4, r: 4.5, alt: true },
      { ox: 3.4, oy: -2.1, r: 4.4, alt: false },
      { ox: -2.6, oy: 3.2, r: 4.3, alt: false },
      { ox: 3.0, oy: 2.9, r: 4.5, alt: true },
      { ox: 0.0, oy: 0.0, r: 5.0 + pulse * 0.4, alt: false }
    ];
    for (const b of balls) {
      ell(cx + b.ox, cy + b.oy, b.r, b.r, (x, y, u, v, d2) => {
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const l = -0.45 * u - 0.55 * v + 0.7 * z + pulse * 0.08;
        if (b.alt) {
          return l > 0.86 ? C.PR3 : l > 0.55 ? C.PR2 : l > 0.22 ? C.PR1 : C.PR0;
        }
        return l > 0.9 ? C.WHT : l > 0.74 ? C.RD4 : l > 0.48 ? C.RD3 : l > 0.2 ? C.RD2 : l > 0.02 ? C.RD1 : C.RD0;
      });
    }
    // Crisp specular ping on center proton
    px(cx - 2, cy - 2, C.WHT);
    px(cx - 1, cy - 2, C.RD4);
    flush(C.K);
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. Back halves of all 3 blue orbital rings
    for (const orb of orbits) {
      drawOrbitHalf(orb, false, ph * orb.speed + orb.phase);
    }
    flush(C.K);

    // 2. Any electron currently behind the nucleus
    for (const orb of orbits) {
      drawElectron(orb, ph * orb.speed + orb.phase, false);
    }
    flush(C.K);

    // 3. Sculpted glowing red atomic nucleus cluster right in center!
    drawNucleus(pulse);

    // 4. Front halves of all 3 blue orbital rings passing smoothly in front!
    for (const orb of orbits) {
      drawOrbitHalf(orb, true, ph * orb.speed + orb.phase);
    }
    flush(C.K);

    // 5. Any electron currently in front of the nucleus
    for (const orb of orbits) {
      drawElectron(orb, ph * orb.speed + orb.phase, true);
    }
    flush(C.K);

    // Tiny subtle ambient golden glint on upper-left pulse
    if (pulse > 0.6) {
      px(34 - 5, 34 - 5, C.GLD);
      layer[(34 - 5) * N + (34 - 5)] = C.GLD;
      main[(34 - 5) * N + (34 - 5)] = C.WHT;
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_atom_model_16bit;
},
function(){
const sci_reflector_scope_16bit = (() => {
  const N = 68;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#161a29"),
    WH0: rgb("#93a5ba"),
    WH1: rgb("#bdd0e0"),
    WH2: rgb("#e1ebf2"),
    WH3: rgb("#f5f9fc"),
    WHT: rgb("#ffffff"),
    DK0: rgb("#1a1d2b"),
    DK1: rgb("#2d3247"),
    DK2: rgb("#49516e"),
    DK3: rgb("#6e7899"),
    ST0: rgb("#55667d"),
    ST1: rgb("#899db8"),
    ST2: rgb("#c4d4e6"),
    GL0: rgb("#183259"),
    GL1: rgb("#2a5d99"),
    GL2: rgb("#559ee0"),
    GL3: rgb("#a8e0ff"),
    BR0: rgb("#7d561b"),
    BR1: rgb("#c48f30"),
    BR2: rgb("#f2c85c"),
    STR: rgb("#fff2a6"),
    STR2: rgb("#ffd147")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) layer[y * N + x] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) {
          const l = (-0.5 * ex - 0.7 * ey) / Math.max(0.5, w);
          const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 1) * 0.5 * ramp.length)));
          px(x, y, ramp[idx]);
        }
      }
    }
  }

  function flush(edgeCol) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          main[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? C.STR2 : C.STR);
      px(cx, cy + i, Math.abs(i) === r ? C.STR2 : C.STR);
    }
    px(cx, cy, C.WHT);
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const gleamPos = ((t % 48) / 48) * 56 - 24;
    const DK = [C.DK0, C.DK1, C.DK2, C.DK3];
    const ST = [C.ST0, C.ST1, C.ST2];

    // 1. Sturdy dark charcoal three-legged tripod + spreader tray!
    // Center rear leg (slightly shaded behind)
    cap(34, 34, 33, 55, 2.0, 1.4, [C.DK0, C.DK1]);
    // Center silver accessory spreader bar linking legs
    cap(24, 49, 44, 49, 1.4, 1.4, ST);
    // Left angled front leg
    cap(32, 34, 17, 57, 2.3, 1.6, DK);
    // Right angled front leg
    cap(36, 34, 50, 57, 2.3, 1.6, DK);
    // Rubber non-slip feet pads
    ell(16.5, 57, 2.4, 1.4, C.DK0);
    ell(50.5, 57, 2.4, 1.4, C.DK0);
    ell(33, 53, 2.0, 1.2, C.DK0);
    flush(C.K);

    // 2. Equatorial tripod head yoke + silver counterweight shaft & weight!
    // Angled counterweight bar down-right
    cap(33, 31, 41, 42, 1.2, 1.2, ST);
    ell(39, 39, 3.6, 3.0, (x, y, u, v) => -u - v > 0.2 ? C.DK3 : v > 0.3 ? C.DK0 : C.DK1);
    // Main tripod mounting hub block
    ell(34, 31, 5.2, 4.6, (x, y, u, v) => -u - v > 0.3 ? C.DK3 : v > 0.3 ? C.DK0 : C.DK2);
    // Fine brass adjustment knob
    ell(29, 33, 2.0, 2.0, (x, y, u, v) => -u - v > 0 ? C.BR2 : C.BR0);
    flush(C.K);

    // 3. Small piggyback finder scope mounted along upper-left barrel!
    const ang = -0.58; // pointing boldly up-right toward stars!
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Two tiny dark mounting stalks
    cap(24, 21, 21, 17, 1.0, 1.0, DK);
    cap(34, 15, 31, 11, 1.0, 1.0, DK);
    // Finder tube parallel above main optical tube
    cap(17, 19, 34, 8, 2.0, 2.2, [C.DK0, C.DK1, C.DK2, C.DK3]);
    ell(35, 7.5, 1.4, 2.0, C.GL2);
    flush(C.K);

    // 4. Chunky iconic WHITE Newtonian reflector optical tube!
    const cx = 33, cy = 24;
    for (let y = 4; y < N - 8; y++) {
      for (let x = 4; x < N - 4; x++) {
        const dx = x - cx, dy = y - cy;
        // u along barrel: -22 (rear mirror cell) .. +21 (front open mouth)
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (u < -22 || u > 21 || Math.abs(v) > 8.6) continue;

        const vn = v / 8.6; // -1 top-left lit edge .. +1 bottom-right shadow edge
        let col;
        if (u < -17.5) {
          // Dark charcoal rear primary mirror cell cap
          col = vn < -0.35 ? C.DK3 : vn < 0.25 ? C.DK1 : C.DK0;
        } else if (u > 16.8) {
          // Dark thick front dew-ring collar bezel
          col = vn < -0.45 ? C.DK3 : vn < 0.1 ? C.DK2 : C.DK0;
        } else if ((u > -6.5 && u < -3.5) || (u > 4.2 && u < 7.2)) {
          // Two sturdy black mounting cradle rings hugging the white barrel!
          col = vn < -0.4 ? C.DK3 : vn < 0.25 ? C.DK1 : C.DK0;
        } else {
          // Glossy white reflector barrel cylinder!
          col = vn < -0.6 ? C.WH2 : vn < -0.18 ? C.WHT : vn < 0.25 ? C.WH2 : vn < 0.65 ? C.WH1 : C.WH0;
          // Crisp bright specular sheen streak along top length + animated glint sweep
          if (vn > -0.58 && vn < -0.34) col = C.WHT;
          if (Math.abs(u - gleamPos) < 2.2 && vn < 0.25) col = C.WHT;
        }
        px(x, y, col);
      }
    }

    // 5. Recessed front reflective mirror mouth ellipse (facing up-right!)
    const mouthX = cx + ca * 21.0;
    const mouthY = cy + sa * 21.0;
    for (let y = Math.floor(mouthY - 10); y <= Math.ceil(mouthY + 10); y++) {
      for (let x = Math.floor(mouthX - 10); x <= Math.ceil(mouthX + 10); x++) {
        const dx = x - mouthX, dy = y - mouthY;
        const u = (dx * ca + dy * sa) / 3.8;
        const v = (-dx * sa + dy * ca) / 8.2;
        const d = Math.hypot(u, v);
        if (d <= 1.0) {
          if (d > 0.78) {
            px(x, y, v < 0 ? C.DK3 : C.DK0);
          } else {
            // Luminous sky-reflective curved telescope mirror glint!
            const flash = 0.5 + 0.5 * Math.sin(ph * 2);
            let col = C.GL0;
            if (v < -0.25 && u < 0.2) col = flash > 0.6 ? C.WHT : C.GL3;
            else if (d < 0.52) col = C.GL1;
            else col = C.GL2;
            // Tiny spider vane + central secondary mirror dot
            if (Math.hypot(u, v) < 0.24) col = C.DK0;
            px(x, y, col);
          }
        }
      }
    }
    flush(C.K);

    // 6. Signature Newtonian side eyepiece focuser sticking up-left near front aperture!
    const epBaseX = cx + ca * 13.5 - sa * -7.5;
    const epBaseY = cy + sa * 13.5 + ca * -7.5;
    const epTipX = epBaseX - sa * -7.0;
    const epTipY = epBaseY + ca * -7.0;
    cap(epBaseX, epBaseY, epTipX, epTipY, 2.2, 1.9, [C.DK0, C.DK1, C.DK2]);
    ell(epTipX, epTipY, 2.1, 1.6, C.DK3);
    px(epTipX, epTipY - 1, C.ST2);
    // Tiny chrome focus knob wheel
    px(epBaseX + 2, epBaseY - 2, C.BR1);
    px(epBaseX + 3, epBaseY - 2, C.BR2);
    flush(C.K);

    // 7. Crisp twinkling stars & front-mouth glint!
    const sp1 = [1, 2, 3, 4, 3, 2, 1, 0][Math.floor(((t + 4) % 48) / 6)];
    const sp2 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((t + 26) % 48) / 6)];
    const sp3 = [0, 0, 1, 2, 3, 2, 1, 0][Math.floor(((t + 14) % 48) / 6)];
    if (sp1 > 0) { drawStar(58, 9, sp1); flush(C.K); }
    if (sp2 > 0) { drawStar(12, 10, sp2); flush(C.K); }
    if (sp3 > 0) { drawStar(51, 22, sp3); flush(C.K); }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_reflector_scope_16bit;
},
function(){
const sci_globe_earth_16bit = (() => {
  const N = 68;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#171929"),
    OC0: rgb("#0d2c63"),
    OC1: rgb("#184e9c"),
    OC2: rgb("#2c7ed4"),
    OC3: rgb("#5db3f2"),
    OC4: rgb("#a6e0ff"),
    GR0: rgb("#174d2c"),
    GR1: rgb("#28783d"),
    GR2: rgb("#49ad4f"),
    GR3: rgb("#89d66b"),
    DS1: rgb("#d1b26d"),
    DS2: rgb("#ecd694"),
    ICE0: rgb("#bfd6eb"),
    ICE1: rgb("#eef6fc"),
    WHT: rgb("#ffffff"),
    BR0: rgb("#5c3610"),
    BR1: rgb("#96601a"),
    BR2: rgb("#cc902d"),
    BR3: rgb("#f7cb52"),
    BR4: rgb("#fff2b0"),
    WD0: rgb("#381a14"),
    WD1: rgb("#633020"),
    WD2: rgb("#914d2e"),
    WD3: rgb("#bf7446"),
    WD4: rgb("#e0a470")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) layer[y * N + x] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function flush(edgeCol) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          main[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  // Stylized spherical continent blobs in (lon, lat) degrees for unmistakable rotating Earth!
  // lon in [-pi..pi], lat in [-pi/2..pi/2]
  const blobs = [
    // Americas
    { lon: -1.75, lat: 0.72, rl: 0.56, rt: 0.36, arid: false },
    { lon: -1.35, lat: 0.42, rl: 0.25, rt: 0.22, arid: false },
    { lon: -1.05, lat: -0.22, rl: 0.28, rt: 0.42, arid: false },
    { lon: -1.12, lat: -0.62, rl: 0.16, rt: 0.28, arid: false },
    // Europe & Africa
    { lon: 0.25, lat: 0.84, rl: 0.42, rt: 0.24, arid: false },
    { lon: 0.32, lat: 0.28, rl: 0.44, rt: 0.28, arid: true },
    { lon: 0.42, lat: -0.25, rl: 0.26, rt: 0.34, arid: false },
    // Eurasia / Asia / Japan
    { lon: 1.45, lat: 0.78, rl: 0.82, rt: 0.34, arid: false },
    { lon: 1.32, lat: 0.42, rl: 0.42, rt: 0.26, arid: true },
    { lon: 1.92, lat: 0.36, rl: 0.32, rt: 0.24, arid: false },
    { lon: 2.38, lat: 0.58, rl: 0.13, rt: 0.18, arid: false },
    // Australia
    { lon: 2.35, lat: -0.45, rl: 0.34, rt: 0.22, arid: true },
    // Greenland
    { lon: -0.72, lat: 1.18, rl: 0.24, rt: 0.14, arid: false }
  ];

  function sampleLand(lon, lat) {
    let best = 0, isArid = false;
    // Polar caps
    if (Math.abs(lat) > 1.24) return 2; // ice
    for (let i = 0; i < blobs.length; i++) {
      const b = blobs[i];
      let dLon = lon - b.lon;
      while (dLon > Math.PI) dLon -= Math.PI * 2;
      while (dLon < -Math.PI) dLon += Math.PI * 2;
      const dLat = lat - b.lat;
      // Subtle organic coastline ripple
      const ripple = 0.08 * Math.sin(lon * 7 + lat * 5) + 0.05 * Math.cos(lon * 11 - lat * 9);
      const dist = Math.hypot(dLon / b.rl, dLat / b.rt) + ripple;
      if (dist < 1.0) {
        const elev = 1 - dist;
        if (elev > best) { best = elev; isArid = b.arid && elev > 0.25; }
      }
    }
    if (best > 0) return isArid ? 3 : 1;
    return 0;
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const spin = ph; // Smooth full 360-degree globe rotation!
    const tilt = 0.38; // ~22 deg classic Earth axial tilt!
    const ct = Math.cos(tilt), st = Math.sin(tilt);

    const cx = 34, cy = 28;
    const R = 17.5;

    // 1. Stepped turned wooden pedestal base (mahogany & warm bevel!)
    // Base neck column
    for (let y = 48; y <= 55; y++) {
      const hw = 4.2 + (y > 51 ? (y - 51) * 1.4 : 0);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        px(x, y, u < -0.45 ? C.WD3 : u < 0.15 ? C.WD2 : u < 0.65 ? C.WD1 : C.WD0);
      }
    }
    // Lower wide round turned walnut base disc
    ell(cx, 58, 16.5, 5.2, (x, y, u, v) => {
      if (v > 0.38) return C.WD0;
      if (v < -0.35 && u < 0.1) return C.WD4;
      return u < -0.25 ? C.WD3 : u < 0.35 ? C.WD2 : C.WD1;
    });
    // Upper bevelled step ring on wooden base
    ell(cx, 55, 11.2, 3.6, (x, y, u, v) => v > 0.3 ? C.WD0 : u < -0.2 ? C.WD4 : u < 0.3 ? C.WD2 : C.WD1);
    // Brass base collar cap where meridian joins stand
    ell(cx, 50.5, 4.8, 2.2, (x, y, u, v) => u < -0.2 ? C.BR4 : u < 0.4 ? C.BR2 : C.BR0);
    flush(C.K);

    // 2. Back tip of brass axial pole sticking out slightly behind/above
    const axTopX = cx + st * (R + 4.5);
    const axTopY = cy - ct * (R + 4.5);
    const axBotX = cx - st * (R + 4.5);
    const axBotY = cy + ct * (R + 4.5);
    ell(axTopX, axTopY, 2.2, 2.2, C.BR2);
    ell(axBotX, axBotY, 2.2, 2.2, C.BR1);
    flush(C.K);

    // 3. Spherical rotating blue EARTH with real tilted continent projection!
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x - cx) / R;
        const ny = (y - cy) / R;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d2));

        // Rotate surface normal by inverse axial tilt to read (lon, lat)
        const rx = nx * ct - ny * st;
        const ry = nx * st + ny * ct;
        const lat = -Math.asin(Math.max(-1, Math.min(1, ry)));
        const lon = Math.atan2(rx, nz) - spin;

        // Top-left sphere lighting
        const l = -0.45 * nx - 0.52 * ny + 0.72 * nz;
        const kind = sampleLand(lon, lat);

        let col;
        if (kind === 2) {
          col = l > 0.55 ? C.WHT : l > 0.2 ? C.ICE1 : C.ICE0;
        } else if (kind === 3) {
          col = l > 0.65 ? C.DS2 : l > 0.3 ? C.DS1 : C.GR1;
        } else if (kind === 1) {
          col = l > 0.8 ? C.GR3 : l > 0.5 ? C.GR2 : l > 0.22 ? C.GR1 : C.GR0;
        } else {
          // Deep to bright ocean blue
          col = l > 0.92 ? C.OC4 : l > 0.7 ? C.OC3 : l > 0.36 ? C.OC2 : l > 0.12 ? C.OC1 : C.OC0;
          // Crisp delicate faint latitude/longitude graticule gleam!
          const latMod = Math.abs((lat + Math.PI * 0.5) % (Math.PI / 6));
          if (latMod < 0.04 && l > 0.25 && l < 0.88) col = C.OC3;
        }

        // Curved crisp atmospheric specular highlight top-left
        if (Math.hypot(nx + 0.38, ny + 0.42) < 0.22 && l > 0.72) col = C.WHT;
        else if (d2 > 0.88 && nx < 0.1 && ny < 0.1) col = C.OC4;

        px(x, y, col);
      }
    }
    flush(C.K);

    // 4. Gleaming antique BRASS curved meridian C-arm frame hugging the right/bottom side!
    // Arc from tilted north pole (right-top) sweeping smoothly around right edge down to south pole (left-bottom)
    const arcR = R + 3.4;
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      // Sweep from North pole angle (-pi/2 + tilt) clockwise down to South pole (+pi/2 + tilt)
      const a = -Math.PI * 0.5 + tilt + (i / steps) * Math.PI;
      const mx = cx + Math.cos(a) * arcR;
      const my = cy + Math.sin(a) * arcR;
      ell(mx, my, 2.0, 2.0, (x, y, u, v) => {
        const l = -0.45 * u - 0.55 * v + 0.3;
        if (my < 24 && u < 0) return C.BR4;
        return l > 0.6 ? C.BR3 : l > 0.2 ? C.BR2 : l > -0.15 ? C.BR1 : C.BR0;
      });
    }
    // North & south brass pivot pins anchoring globe into meridian arc
    ell(axTopX, axTopY, 2.1, 2.1, (x, y, u, v) => -u - v > 0 ? C.BR4 : C.BR1);
    ell(axBotX, axBotY, 2.1, 2.1, (x, y, u, v) => -u - v > 0 ? C.BR3 : C.BR0);
    // Brass support stem dropping from lowest arc point straight down into base collar!
    for (let y = 45; y <= 50; y++) {
      px(cx - 1, y, C.BR3);
      px(cx, y, C.BR2);
      px(cx + 1, y, C.BR0);
    }
    flush(C.K);
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_globe_earth_16bit;
},
function(){
const sci_battery_bulb_16bit = (() => {
  const N = 68;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#1d1624"),
    RD0: rgb("#630d20"),
    RD1: rgb("#9e182c"),
    RD2: rgb("#d42c37"),
    RD3: rgb("#f7614f"),
    RD4: rgb("#ffab8f"),
    DK0: rgb("#1f1d29"),
    DK1: rgb("#383447"),
    DK2: rgb("#59536e"),
    ST0: rgb("#586880"),
    ST1: rgb("#8da1bd"),
    ST2: rgb("#c6d6e8"),
    WHT: rgb("#ffffff"),
    BR0: rgb("#734915"),
    BR1: rgb("#b87c24"),
    BR2: rgb("#edb63e"),
    BR3: rgb("#ffe480"),
    WR0: rgb("#7d1c2e"),
    WR1: rgb("#c9303c"),
    WR2: rgb("#ff6e66"),
    WB0: rgb("#164a69"),
    WB1: rgb("#2782ab"),
    WB2: rgb("#5ec4e6"),
    SC0: rgb("#233147"),
    SC1: rgb("#3b5273"),
    SC2: rgb("#6180a8"),
    YL0: rgb("#e68d1e"),
    YL1: rgb("#ffca38"),
    YL2: rgb("#fff085"),
    YL3: rgb("#fffbe0"),
    GL0: rgb("#ab7b1b")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) layer[y * N + x] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function drawWire(pts, colDark, colMid, colLit, pulseU) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.4));
      for (let k = 0; k <= n; k++) {
        const u = (i + k / n) / (pts.length - 1);
        const wx = a[0] + (b[0] - a[0]) * (k / n);
        const wy = a[1] + (b[1] - a[1]) * (k / n);
        const isSpark = Math.abs(u - pulseU) < 0.08;
        ell(wx, wy, 1.7, 1.7, (x, y, ux, vy) => {
          if (isSpark) return C.YL3;
          if (vy < -0.25) return colLit;
          if (vy > 0.35) return colDark;
          return colMid;
        });
      }
    }
    flush(C.K);
  }

  function flush(edgeCol) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          main[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function ray(x0, y0, ang, rStart, len, col) {
    for (let k = 0; k < len; k++) {
      const rx = x0 + Math.cos(ang) * (rStart + k);
      const ry = y0 + Math.sin(ang) * (rStart + k);
      px(rx, ry, k === len - 1 ? C.YL1 : col);
    }
  }

  function drawBattery(cx, topY, botY) {
    // 1. Silver positive (+) button terminal cap at top
    for (let y = topY - 4; y <= topY; y++) {
      for (let x = cx - 4; x <= cx + 4; x++) {
        const u = (x - cx) / 4;
        px(x, y, u < -0.3 ? C.WHT : u < 0.3 ? C.ST2 : C.ST0);
      }
    }
    ell(cx, topY - 4, 4.2, 1.5, C.ST2);
    // 2. Cylindrical battery body: golden shoulder, red main wrap, dark base cap
    for (let y = topY; y <= botY; y++) {
      for (let x = cx - 9; x <= cx + 9; x++) {
        const u = (x - cx) / 9;
        let col;
        if (y < topY + 4) {
          col = u < -0.5 ? C.BR3 : u < -0.1 ? C.BR2 : u < 0.5 ? C.BR1 : C.BR0;
        } else if (y > botY - 5) {
          col = u < -0.4 ? C.DK2 : u < 0.3 ? C.DK1 : C.DK0;
        } else {
          col = u < -0.68 ? C.RD1 : u < -0.32 ? C.RD3 : u < 0.15 ? C.RD2 : u < 0.62 ? C.RD1 : C.RD0;
          if (u > -0.58 && u < -0.4) col = C.RD4;
        }
        // Subtle crisp golden rim stripe separating gold shoulder & red wrap
        if (y === topY + 4) col = C.BR0;
        if (y === botY - 5) col = C.BR1;
        px(x, y, col);
      }
    }
    // Rounded bottom cylinder curve + silver negative rim
    ell(cx, botY, 9.0, 3.0, (x, y, u, v) => v > 0.3 ? C.ST0 : u < -0.2 ? C.ST2 : C.ST1);
    ell(cx, topY, 9.0, 2.8, (x, y, u, v) => {
      if (Math.hypot(u, v) < 0.45) return C.ST2;
      return v < 0 ? C.BR3 : C.BR1;
    });

    // Crisp lightning bolt emblem on red battery front (NO text!)
    const bolt = [
      [0, -6], [1, -6], [-1, -4], [0, -4], [-2, -2], [1, -2], [2, -2],
      [0, 0], [1, 0], [-1, 2], [0, 2], [-1, 4], [-2, 4]
    ];
    for (const [bx, by] of bolt) {
      px(cx + bx, topY + 19 + by, bx <= 0 ? C.YL3 : C.YL1);
    }
    // Subtle raised '+' sign near top shoulder center
    px(cx, topY + 7, C.YL3); px(cx, topY + 8, C.YL3); px(cx, topY + 9, C.YL3);
    px(cx - 1, topY + 8, C.YL3); px(cx + 1, topY + 8, C.YL3);
    flush(C.K);
  }

  function drawBulbAndSocket(cx, bulbY, glow) {
    // 1. Mini blue-slate porcelain socket base & left/right brass terminal screws!
    for (let y = bulbY + 12; y <= bulbY + 21; y++) {
      const hw = 7.5 + (y > bulbY + 16 ? 4.2 : 0);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        px(x, y, u < -0.35 ? C.SC2 : u < 0.3 ? C.SC1 : C.SC0);
      }
    }
    ell(cx, bulbY + 21, 12.0, 3.2, (x, y, u, v) => v > 0.3 ? C.SC0 : u < -0.2 ? C.SC2 : C.SC1);
    // Left & right brass wire terminal screw knobs
    ell(cx - 9, bulbY + 18, 2.3, 2.1, (x, y, u, v) => -u - v > 0 ? C.BR3 : C.BR0);
    ell(cx + 9, bulbY + 18, 2.3, 2.1, (x, y, u, v) => -u - v > 0 ? C.BR3 : C.BR0);
    flush(C.K);

    // 2. Threaded brass screw collar of bulb
    for (let y = bulbY + 8; y <= bulbY + 14; y++) {
      for (let x = cx - 4; x <= cx + 4; x++) {
        const thread = (y % 2 === 0);
        const u = (x - cx) / 4;
        px(x, y, thread ? C.BR0 : (u < 0 ? C.BR3 : C.BR1));
      }
    }
    flush(C.K);

    // 3. Cute glowing round glass miniature bulb (豆電球)!
    const R = 10.6;
    ell(cx, bulbY, R, R, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      const l = -0.42 * u - 0.52 * v + 0.72 * Math.sqrt(Math.max(0, 1 - d * d));
      if (d > 0.88) return glow > 0.5 ? C.YL1 : C.GL0;
      if (glow > 0.45) {
        if (d < 0.38) return C.WHT;
        if (d < 0.65) return C.YL3;
        return l > 0.45 ? C.YL2 : C.YL1;
      } else {
        if (d < 0.35) return C.YL3;
        return l > 0.6 ? C.YL2 : l > 0.25 ? C.YL1 : C.YL0;
      }
    });
    // Tapered glass neck entering screw cap
    for (let y = bulbY + 5; y <= bulbY + 9; y++) {
      for (let x = cx - 4; x <= cx + 4; x++) {
        px(x, y, x < cx ? C.YL2 : C.YL0);
      }
    }
    // Glowing tungsten filament coil inside!
    px(cx - 2, bulbY + 4, C.GL0); px(cx + 2, bulbY + 4, C.GL0);
    px(cx - 2, bulbY + 2, C.YL1); px(cx + 2, bulbY + 2, C.YL1);
    px(cx - 1, bulbY + 1, C.WHT); px(cx, bulbY, C.WHT); px(cx + 1, bulbY + 1, C.WHT);
    // Crisp curved glass specular glint top-left
    px(cx - 5, bulbY - 5, C.WHT);
    px(cx - 4, bulbY - 6, C.WHT);
    px(cx - 6, bulbY - 4, C.YL3);
    flush(C.K);
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const glow = 0.55 + 0.45 * Math.sin(ph * 2);
    const pulseRed = (t % 24) / 24;
    const pulseBlue = ((t + 12) % 24) / 24;

    const batX = 16, batTop = 19, batBot = 48;
    const bulbX = 48, bulbY = 26;

    // 1. Two curved insulated circuit wires connecting battery & bulb socket!
    // Red positive wire: top silver terminal -> arcs gently over to left socket screw
    drawWire([
      [batX, batTop - 5],
      [batX + 2, 10],
      [30, 8],
      [36, 18],
      [38, bulbY + 18]
    ], C.WR0, C.WR1, C.WR2, pulseRed);

    // Blue negative wire: bottom negative rim -> curves cleanly beneath to right socket screw
    drawWire([
      [batX, batBot + 3],
      [batX + 2, 57],
      [36, 58],
      [54, 56],
      [57, bulbY + 18]
    ], C.WB0, C.WB1, C.WB2, pulseBlue);

    // 2. Classic red dry-cell battery on left
    drawBattery(batX, batTop, batBot);

    // 3. Cute glowing miniature glass bulb in porcelain socket on right
    drawBulbAndSocket(bulbX, bulbY, glow);

    // 4. Crisp radiating bright yellow light rays bursting around the lit bulb!
    const len = glow > 0.7 ? 5 : 4;
    const col = glow > 0.7 ? C.YL3 : C.YL2;
    const angles = [-Math.PI * 0.85, -Math.PI * 0.65, -Math.PI * 0.48, -Math.PI * 0.28, -Math.PI * 0.08, Math.PI * 0.12];
    for (let i = 0; i < angles.length; i++) {
      const l = len - (i % 2);
      ray(bulbX, bulbY, angles[i], 12.8, l, col);
    }
    flush(C.K);
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_battery_bulb_16bit;
}
]);
