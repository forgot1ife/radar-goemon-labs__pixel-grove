window.pixelBatch("6601-16bit",[
function(){
const winking_freckle_face_16bit = (() => {
  // そばかすのウインク顔 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728", O: "#432231",
    H: "#ffefe0", S: "#ffd1b3", M: "#f0aa86", s: "#d8816d", D: "#b45e5b",
    F: "#9e5339", f: "#bf6e49",
    P: "#ff7e9a", p: "#ffb7c7", Q: "#e65e7e",
    W: "#fffdf8", G: "#d8dde8",
    E: "#3b1f2e", e: "#6b3847",
    B: "#7d452c", b: "#a4603c", L: "#c98552",
    R: "#8b1d3d", r: "#c4385c", T: "#ff7490", t: "#ff9db0",
    Y: "#ffe466", y: "#fff5b8"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.14 + 0.86 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function spark(x, y, r, c1, c2, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(x + i, y, Math.abs(i) < r ? c1 : c2);
        px(x, y + i, Math.abs(i) < r ? c1 : c2);
      }
      if (r >= 3) {
        px(x - 1, y - 1, c1); px(x + 1, y - 1, c1);
        px(x - 1, y + 1, c1); px(x + 1, y + 1, c1);
      }
      px(x, y, C.W);
    }, edge);
  }

  const SKIN = [C.D, C.s, C.M, C.S, C.H];
  const HAIR = [C.O, C.B, C.b, C.L];

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.6);
    const winkPulse = Math.max(0, Math.sin(ph - 0.3));
    const cheekBounce = Math.round(Math.sin(ph * 2) * 0.9);
    const cy = 36 + bob;

    // Ears
    part(() => {
      oval(11, cy + 1, 4.5, 6, ball(11, cy + 1, 4.5, 6, [C.s, C.M, C.S]));
      oval(11.5, cy + 1.5, 2, 3.2, C.s);
      px(11, cy, C.D);
    }, C.K);
    part(() => {
      oval(57, cy + 1, 4.5, 6, ball(57, cy + 1, 4.5, 6, [C.D, C.s, C.M]));
      oval(56.5, cy + 1.5, 2, 3.2, C.D);
    }, C.K);

    // Main round face
    part(() => {
      oval(34, cy, 23, 21.5, ball(31, cy - 5, 25, 24, SKIN, 0.22));
      // Warm soft rim along left forehead
      arc(34, cy, 20, 18.5, 3.45, 4.35, C.H, 2);
      // Lower chin bounce shadow
      arc(34, cy + 1, 21, 19.5, 0.35, 2.55, C.s, 2);
      arc(34, cy + 2, 20, 18.5, 0.9, 2.2, C.D, 1);
      // Cute hair tuft bang cap
      const hairWave = Math.round(Math.sin(ph) * 1);
      poly([[15, cy - 11], [21, cy - 18], [34, cy - 22], [47, cy - 19], [54, cy - 10],
            [49, cy - 13], [43, cy - 10], [38, cy - 15], [32, cy - 10], [27, cy - 15],
            [20, cy - 11]], (x, y) => {
        const l = (cy - 10 - y) / 12 + (x < 34 ? 0.16 : -0.06);
        return pick(HAIR, l, x, y, 0.22);
      });
      line(22, cy - 17, 30, cy - 19, C.L, 1);
      line(34, cy - 18, 41, cy - 16, C.L, 1);
      line(18 + hairWave, cy - 12, 22, cy - 14, C.O, 1);
      line(46, cy - 14, 51, cy - 11, C.O, 1);
    }, C.K, 1);

    // Subtle hairline under bangs
    line(20, cy - 10, 27, cy - 14, C.s, 1);
    line(32, cy - 9, 38, cy - 14, C.s, 1);
    line(43, cy - 9, 49, cy - 12, C.s, 1);

    // Rosy cheeks gently bouncing
    const chY = cy + 3 + cheekBounce;
    oval(19, chY, 5.2, 3.3, (x, y) => {
      const dx = (x - 19) / 5.2, dy = (y - chY) / 3.3;
      const d = dx * dx + dy * dy;
      return d < 0.35 ? C.p : (d < 0.78 ? C.P : C.Q);
    });
    oval(49, chY, 5.2, 3.3, (x, y) => {
      const dx = (x - 49) / 5.2, dy = (y - chY) / 3.3;
      const d = dx * dx + dy * dy;
      return d < 0.35 ? C.p : (d < 0.78 ? C.P : C.Q);
    });

    // Cute brown freckles scattered across cheeks & nose bridge
    const freckL = [[18, chY - 1], [21, chY - 2], [23, chY], [19, chY + 1], [25, chY - 1], [22, chY + 2]];
    const freckR = [[50, chY - 1], [47, chY - 2], [45, chY], [49, chY + 1], [43, chY - 1], [46, chY + 2]];
    const freckC = [[31, cy + 1], [37, cy + 1], [34, cy + 2]];
    freckL.forEach((q, i) => px(q[0], q[1], i % 2 === 0 ? C.F : C.f));
    freckR.forEach((q, i) => px(q[0], q[1], i % 2 === 0 ? C.F : C.f));
    freckC.forEach(q => px(q[0], q[1], C.f));

    // Tiny button nose
    arc(34, cy + 2, 2.2, 1.5, 0.25, 2.9, C.s, 1);
    px(33, cy + 1, C.H);

    // Eyebrows (expressive lift on wink side)
    const browLift = Math.round(winkPulse * 1.6);
    arc(24, cy - 8 - browLift, 5, 2, 3.55, 5.75, C.B, 2);
    arc(44, cy - 7 + Math.round(winkPulse * 0.8), 5, 2, 3.65, 5.85, C.B, 2);

    // Left eye: open bright sparkling eye (blink briefly mid-cycle, wide open at frame 0!)
    const open = t >= 22 && t < 25;
    const eyeY = cy - 2;
    if (open) {
      // Soft half-blink transition frame for smoothness
      arc(24, eyeY, 5, 3, 3.3, 6.1, C.K, 2);
    } else {
      part(() => {
        oval(24, eyeY, 4.6, 5.2, C.W);
        oval(24.5, eyeY + 0.5, 3.2, 3.8, (x, y) => {
          const dy = y - eyeY;
          return dy < 0 ? C.K : (dy < 2 ? C.E : C.e);
        });
        px(23, eyeY - 2, C.W); px(24, eyeY - 2, C.W); px(23, eyeY - 1, C.W);
        px(26, eyeY + 2, C.W);
        // Subtle lower sclera shade
        line(21, eyeY + 4, 27, eyeY + 4, C.G, 1);
      }, C.K, 1);
      // Thick upper lash
      arc(24, eyeY - 1, 5.2, 4.3, 3.3, 6.0, C.K, 1);
      px(19, eyeY - 3, C.K); px(18, eyeY - 4, C.K);
    }

    // Right eye: crisp playful wink curve squeezing gently
    const squeeze = Math.round(winkPulse * 1.5);
    const wy = eyeY + squeeze;
    line(39, wy, 44, wy - 2, C.K, 2);
    line(44, wy - 2, 49, wy + 1, C.K, 2);
    line(39, wy + 1, 44, wy + 2, C.K, 1);
    line(44, wy + 2, 49, wy + 1, C.K, 1);
    // Cute side lashes
    px(49, wy - 1, C.K); px(50, wy - 2, C.K);
    px(50, wy + 1, C.K); px(51, wy + 1, C.K);
    // Tiny cheek crinkle highlight under wink
    line(42, wy + 4, 47, wy + 4, C.H, 1);

    // Big cheerful asymmetric smile
    const smileW = 10 + Math.round(winkPulse * 1.5);
    const mY = cy + 7;
    part(() => {
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const u = i / 6 - 1;
        pts.push([34 + u * smileW, mY + (1 - u * u) * 1.2 - u * 0.8]);
      }
      for (let i = 12; i >= 0; i--) {
        const u = i / 6 - 1;
        pts.push([34 + u * smileW, mY + (1 - u * u) * (7.5 + winkPulse * 1.5) - u * 0.5]);
      }
      poly(pts, (x, y) => (y < mY + 3 ? C.R : C.r));
      // White teeth glint strip
      line(27, mY + 2, 41, mY + 1, C.W, 2);
      // Cute tongue peek
      oval(35, mY + 6 + Math.round(winkPulse * 0.6), 4.6, 2.2, C.T);
      line(33, mY + 5 + Math.round(winkPulse * 0.6), 37, mY + 5 + Math.round(winkPulse * 0.6), C.t, 1);
    }, C.K, 1);
    // Smile dimple / lip fold
    arc(34, mY + 9, 6, 3, 1.0, 2.1, C.s, 1);
    px(22, mY - 1, C.D); px(46, mY - 2, C.D);

    // Animated wink sparkle stars popping off the winking side!
    const s1 = Math.sin(ph);
    const s2 = Math.sin(ph + 1.4);
    const s3 = Math.sin(ph - 1.1);
    if (s1 > 0.05) spark(57, 17 - Math.round(s1 * 2), 1 + Math.round(s1 * 3.5), C.Y, C.y, C.O);
    if (s2 > 0.25) spark(12, 16 - Math.round(s2 * 2), 1 + Math.round(s2 * 2.4), C.y, C.Y, C.O);
    if (s3 > 0.35) spark(59, 44, 1 + Math.round(s3 * 2), C.p, C.P, C.O);
    // Little joyful tick marks near wink eye
    if (winkPulse > 0.3) {
      px(55, 25, C.Y); px(56, 24, C.y);
      px(57, 29, C.Y);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return winking_freckle_face_16bit;
},
function(){
const ear_thermometer_gun_16bit = (() => {
  // ピッと測る赤外線耳体温計 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W: "#ffffff", L: "#f0f5fa", M: "#d3dfec", S: "#a4b8d1", D: "#7286a6",
    B: "#5a9bd4", b: "#3c71a8", c: "#88c2ed",
    G: "#c9f7cf", g: "#9be3a8", E: "#57b575", e: "#2c6144",
    T: "#8feef5", t: "#4cc9e0", U: "#298fb3",
    R: "#ff6e7f", r: "#d14158",
    P: "#ffd8e2", Y: "#ffe770"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const WHITE = [C.D, C.S, C.M, C.L, C.W];
  const BLUE = [C.b, C.B, C.c];

  // Crisp 3x5 LCD digits for "36.5"
  function drawDigit(ox, oy, pattern, c) {
    for (let r = 0; r < pattern.length; r++) {
      for (let k = 0; k < pattern[r].length; k++) {
        if (pattern[r][k] === "#") px(ox + k, oy + r, c);
      }
    }
  }
  const D3 = ["###", "..#", "###", "..#", "###"];
  const D6 = ["###", "#..", "###", "#.#", "###"];
  const D5 = ["###", "#..", "###", "..#", "###"];
  const D7 = ["###", "..#", ".#.", ".#.", ".#."];

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.3);
    const beep = t >= 12 && t < 24;
    const glow = 0.5 + 0.5 * Math.sin(ph);

    // Subtle soft glow waves emitting from probe tip (right-upper direction)
    const tipX = 50, tipY = 23 + bob;
    for (let w = 0; w < 3; w++) {
      const p = ((t / 48) + w / 3) % 1;
      const rad = 3 + p * 12;
      const cx = tipX + p * 3.5;
      const cy = tipY - p * 2;
      if (rad < 14) {
        const col = p < 0.35 ? C.T : (p < 0.7 ? C.t : C.U);
        const edgeCol = p < 0.65 ? C.U : C.b;
        part(() => {
          arc(cx, cy, rad * 0.8, rad, -1.05, 0.95, col, p < 0.4 ? 2 : 1);
        }, p < 0.72 ? edgeCol : 0, 1);
      }
    }

    // Small "pip" sparkle star when beep triggers
    if (beep) {
      const bp = 1 - Math.abs((t - 18) / 6);
      const r = Math.max(1, Math.round(bp * 4));
      part(() => {
        for (let i = -r; i <= r; i++) { px(55 + i, 13, C.Y); px(55, 13 + i, C.Y); }
        px(55, 13, C.W);
      }, C.K, 1);
    }

    // Back grip button pad / teal accent trim
    part(() => {
      // Rounded ergonomic body of infrared ear thermometer
      poly([
        [15, 22 + bob], [22, 16 + bob], [35, 16 + bob], [42, 20 + bob],
        [44, 29 + bob], [36, 37 + bob], [31, 49 + bob], [26, 56 + bob],
        [16, 56 + bob], [13, 49 + bob], [13, 35 + bob], [12, 27 + bob]
      ], (x, y) => {
        const l = 0.86 - (y - 16 - bob) * 0.01 - (x - 16) * 0.012;
        return pick(WHITE, l, x, y, 0.18);
      });
      oval(28, 25 + bob, 13, 10, (x, y) => {
        const u = (x - 24) / 15, v = (y - 21 - bob) / 12;
        return pick(WHITE, 0.92 - 0.55 * (u * u * 0.6 + v * v * 0.9 + (u + v) * 0.35), x, y, 0.2);
      });
      // Lower curved handle base
      oval(21.5, 52 + bob, 8.2, 6.2, (x, y) => {
        const l = 0.78 - (x - 16) * 0.045 - (y - 47 - bob) * 0.04;
        return pick(WHITE, l, x, y, 0.18);
      });
      // Blue ergonomic grip stripe on front handle curve
      poly([[29, 37 + bob], [34, 37 + bob], [28, 52 + bob], [24, 53 + bob]], (x, y) =>
        pick(BLUE, 0.8 - (y - 37 - bob) * 0.03, x, y, 0.15)
      );
      // Soft top sheen highlight
      line(18, 19 + bob, 31, 18 + bob, C.W, 2);
      line(15, 25 + bob, 15, 42 + bob, C.W, 1);
      // Cool underside shadow seam
      line(16, 55 + bob, 26, 55 + bob, C.D, 1);
      line(31, 35 + bob, 41, 29 + bob, C.S, 1);
    }, C.K, 1);

    // Tapered probe cone & sensor lens cap
    part(() => {
      poly([[39, 19 + bob], [48, 20 + bob], [49, 27 + bob], [39, 30 + bob]], (x, y) => {
        const l = 0.85 - (y - 19 - bob) * 0.08;
        return pick(WHITE, l, x, y, 0.15);
      });
      // Blue hygienic probe ring collar
      rect(40, 20 + bob, 3, 9, (x, y) => (y < 23 + bob ? C.c : (y < 27 + bob ? C.B : C.b)));
      // Translucent-looking cyan sensor cap at tip
      oval(49, 23.5 + bob, 2.2, 3.6, (x, y) => (y < 23 + bob ? C.T : C.U));
      px(48, 22 + bob, C.W);
      if (beep) {
        px(50, 23 + bob, C.W);
        px(50, 24 + bob, C.T);
      }
      // Shine along cone top
      line(43, 21 + bob, 47, 21 + bob, C.W, 1);
    }, C.K, 1);

    // Recessed pale green glowing LCD screen
    const sx = 17, sy = 21 + bob;
    part(() => {
      rect(sx, sy, 17, 10, (x, y) => {
        if (y === sy) return C.E;
        if (x === sx) return C.g;
        const hi = beep ? C.G : (glow > 0.55 ? C.G : C.g);
        return (x + y) % 5 === 0 && !beep ? C.g : hi;
      });
      // Soft diagonal glass sheen
      line(sx + 1, sy + 2, sx + 3, sy, C.W, 1);
      line(sx + 2, sy + 5, sx + 7, sy, C.W, 1);
    }, C.K, 1);

    // LCD temperature readout: alternates subtly 36.5 -> 36.7 on beep
    drawDigit(sx + 2, sy + 2, D3, C.e);
    drawDigit(sx + 6, sy + 2, D6, C.e);
    px(sx + 10, sy + 6, C.e);
    drawDigit(sx + 12, sy + 2, beep ? D7 : D5, C.e);
    // Tiny heart/OK indicator dot
    px(sx + 15, sy + 8, beep ? C.R : C.E);

    // Power/Scan trigger button on front of grip
    const trigPress = beep ? -1 : 0;
    part(() => {
      oval(28 + trigPress, 40 + bob, 2.8, 3.2, (x, y) => (y < 40 + bob ? C.c : C.B));
      px(27 + trigPress, 39 + bob, C.W);
    }, C.K, 1);

    // Small rear red/pink indicator button (memory/power)
    part(() => {
      oval(19, 37 + bob, 3.2, 2.3, (x, y) => (y < 37 + bob ? C.P : (beep ? C.R : C.r)));
      px(18, 36 + bob, C.W);
    }, C.K, 1);

    // Subtle molded grip grooves along back edge
    for (let i = 0; i < 4; i++) {
      line(15, 42 + bob + i * 3, 20, 42 + bob + i * 3, i % 2 === 0 ? C.S : C.M, 1);
    }
    // Small base dock stand notch / decorative logo dots
    px(22, 49 + bob, C.B); px(24, 49 + bob, C.B);
    // Small pulsing green status LED
    const ledCol = beep ? C.R : (glow > 0.4 ? C.G : C.E);
    rect(23, 33 + bob, 2, 2, ledCol);
    px(23, 33 + bob, C.W);
    // Subtle corner shine spark dot near probe tip
    const d1 = Math.sin(ph) > 0.1;
    if (d1) part(() => oval(51, 34 + bob, 1.4, 1.4, C.T), C.U, 1);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ear_thermometer_gun_16bit;
},
function(){
const retro_pop_toaster_16bit = (() => {
  // 焼きたて食パンのポップトースター 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    M: "#d6f7ec", m: "#a7e6d6", n: "#74c2b5", N: "#498f8d", D: "#2c6168",
    W: "#fffefd", C: "#dce6f0", S: "#a4b3c9", s: "#6e7e99", d: "#434f68",
    B: "#ffe39c", b: "#f0b65c", T: "#d68232", t: "#9e4d1e", c: "#692e16",
    I: "#fff2cc",
    P: "#f5f9ff", p: "#d4e2f2",
    R: "#ff665e", r: "#bd2f39",
    Y: "#ffe875"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const MINT = [C.D, C.N, C.n, C.m, C.M];
  const CHROME = [C.d, C.s, C.S, C.C, C.W];

  function drawToast(cx, topY, h, tilt) {
    part(() => {
      // Fluffy golden toast silhouette (crust + soft toasted crumb)
      const ox = cx + tilt;
      oval(ox - 5, topY + 3, 6.2, 4.4, (x, y) => (y < topY + 1 ? C.T : C.t));
      oval(ox + 5, topY + 3, 6.2, 4.4, (x, y) => (y < topY + 1 ? C.t : C.c));
      rect(ox - 9, topY + 4, 18, h, (x, y) => (x < ox - 7 ? C.T : (x > ox + 7 ? C.c : C.t)));
      // Inner soft golden crumb
      oval(ox - 4.5, topY + 3.8, 4.5, 3, (x, y) => pick([C.b, C.B, C.I], 0.85 - (x - ox) * 0.05, x, y, 0.2));
      oval(ox + 4.5, topY + 3.8, 4.5, 3, (x, y) => pick([C.b, C.B, C.I], 0.65 - (x - ox) * 0.05, x, y, 0.2));
      rect(ox - 7, topY + 4, 14, h - 1, (x, y) => {
        const l = 0.82 - (x - (ox - 6)) * 0.04 - (y - (topY + 4)) * 0.025;
        return pick([C.T, C.b, C.B, C.I], l, x, y, 0.28);
      });
      // Toasted airy bread pores
      px(ox - 4, topY + 6, C.T); px(ox + 3, topY + 5, C.T);
      px(ox - 1, topY + 9, C.b); px(ox + 4, topY + 10, C.T);
      // Warm crust top highlight
      line(ox - 8, topY, ox - 2, topY, C.b, 1);
    }, C.K, 1);
  }

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    // Springy pop cycle: starts popped high on frame 0 so thumbnail pops immediately!
    const u = ((t + 16) % 48);
    let pop = 0;
    if (u < 6) pop = 0.2 + (u / 6) * 0.08;
    else if (u < 11) pop = 0.28 + Math.sin(((u - 6) / 5) * Math.PI / 2) * 0.9;
    else if (u < 16) pop = 1.18 - Math.sin(((u - 11) / 5) * Math.PI / 2) * 0.28;
    else if (u < 22) pop = 0.9 + Math.sin(((u - 16) / 6) * Math.PI) * 0.14;
    else if (u < 38) pop = 0.9 + Math.sin((u - 22) / 16 * Math.PI) * 0.06;
    else pop = 0.9 - ((u - 38) / 10) * 0.7;

    // Gentle squash on toaster body when toast springs up
    const squash = u >= 6 && u < 11 ? 1 : (u >= 3 && u < 6 ? -1 : 0);
    const bodyY = 30 - squash;

    // Cute soft curling steam wisps above warm toast
    for (let s = 0; s < 3; s++) {
      const sp = ((t / 48) + s / 3) % 1;
      const sy = 20 - Math.round(sp * 15);
      const sx = 24 + s * 9 + Math.round(Math.sin(sp * Math.PI * 2 + s) * 2.2);
      if (sp > 0.08 && sp < 0.88 && sy >= 6) {
        const rad = sp < 0.45 ? 2.1 : 1.5;
        part(() => {
          oval(sx, sy, rad, rad * 0.9, (x, y) => (y < sy ? C.P : C.p));
        }, sp < 0.7 ? C.S : 0, 1);
      }
    }

    // Rear chrome rim & dark slot opening base
    part(() => {
      oval(34, bodyY + 1, 21, 5.5, (x, y) => pick(CHROME, 0.85 - (y - bodyY) * 0.12, x, y, 0.18));
      rect(16, bodyY - 1, 34, 4, C.d);
    }, C.K, 1);

    // Two golden slices of freshly popped toast!
    const lift1 = Math.round(pop * 11);
    const lift2 = Math.round(pop * 14);
    drawToast(37, 25 - lift2, 16, 1);
    drawToast(29, 27 - lift1, 15, -1);

    // Front pop-sparkle on exact pop frame
    if (t >= 8 && t < 18) {
      const r = t < 13 ? 3 : 2;
      part(() => {
        for (let i = -r; i <= r; i++) { px(13 + i, 18, C.Y); px(13, 18 + i, C.Y); }
        px(13, 18, C.W);
      }, C.K, 1);
    }

    // Retro rounded mint toaster body
    part(() => {
      // Front slot lip hiding toast bottoms
      rect(14, bodyY, 40, 4, (x, y) => pick(CHROME, 0.92 - (y - bodyY) * 0.16, x, y, 0.15));
      rect(17, bodyY + 1, 34, 2, C.K);
      // Plump rounded mint shell (smooth shade, warm top-left highlight, cool right rim)
      poly([
        [14, bodyY + 3], [54, bodyY + 3],
        [57, bodyY + 12], [57, 54], [53, 57],
        [15, 57], [11, 54], [11, bodyY + 12]
      ], (x, y) => {
        const uu = (x - 26) / 30, vv = (y - (bodyY + 8)) / 28;
        const l = 0.88 - uu * 0.42 - vv * 0.28;
        return pick(MINT, l, x, y, 0.2);
      });
      // Soft right-side shaded curve BEFORE chrome ribs so ribs wrap cleanly over body!
      rect(50, bodyY + 5, 6, 47, (x, y) => (x > 53 ? C.N : C.n));
      // Rounded glossy chrome base skirt
      poly([[11, 52], [57, 52], [55, 57], [13, 57]], (x, y) => {
        const l = 0.88 - (x - 16) * 0.014 - (y - 52) * 0.1;
        return pick(CHROME, l, x, y, 0.15);
      });
      // Delicate horizontal retro mint/chrome accent ribs wrapping full front
      for (let i = 0; i < 3; i++) {
        const ry = bodyY + 9 + i * 4;
        line(13, ry, 55, ry, i === 0 ? C.W : C.C, 1);
        line(13, ry + 1, 55, ry + 1, C.n, 1);
      }
      // Big warm top-left specular gleam across rounded mint body
      line(15, bodyY + 6, 26, bodyY + 6, C.W, 1);
      line(14, bodyY + 10, 14, 48, C.W, 1);
      px(15, bodyY + 12, C.M);
    }, C.K, 1);

    // Chrome side toaster feet
    part(() => { rect(16, 57, 6, 3, (x, y) => (y === 57 ? C.s : C.d)); }, C.K, 1);
    part(() => { rect(46, 57, 6, 3, (x, y) => (y === 57 ? C.s : C.d)); }, C.K, 1);

    // Front browning dial + glowing red indicator button
    part(() => {
      oval(23, 46, 4.6, 4.6, (x, y) => pick(CHROME, 0.88 - (x - 21) * 0.08 - (y - 44) * 0.08, x, y, 0.12));
      line(23, 46, 25, 43, C.d, 1);
      px(22, 44, C.W);
    }, C.K, 1);
    part(() => {
      oval(33, 46, 2.5, 2.5, t < 8 ? C.R : C.r);
      px(32, 45, C.W);
    }, C.K, 1);

    // Side spring lever slot & sleek chrome lever sliding cleanly with pop!
    const leverY = 47 - Math.round(pop * 11);
    line(57, 34, 57, 48, C.d, 1);
    part(() => {
      rect(57, leverY - 1, 5, 4, (x, y) => (y === leverY - 1 ? C.W : (y > leverY + 1 ? C.s : C.C)));
      px(60, leverY, C.M);
    }, C.K, 1);

    // Side subtle decorative badge stripe
    rect(39, 44, 8, 4, C.C);
    line(40, 45, 46, 45, C.s, 1);
    line(40, 46, 44, 46, C.N, 1);
    px(45, 46, C.R);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return retro_pop_toaster_16bit;
},
function(){
const bamboo_water_pistol_16bit = (() => {
  // 竹筒の水鉄砲遊び 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    G: "#e3f29e", g: "#a3d665", M: "#64ad45", m: "#3c7c32", D: "#234a26",
    N: "#d9c275", n: "#a88d47", d: "#6e542a",
    W: "#ffffff", A: "#c7f7ff", a: "#72d8f5", B: "#319cd9", b: "#1d5d96",
    H: "#ffdd9c", h: "#d9a252"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const BAMBOO = [C.D, C.m, C.M, C.g, C.G];
  const WOOD = [C.d, C.n, C.N, C.H];

  // Angled rustic bamboo water pistol pointing up-right with bright water arc
  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const push = Math.sin(ph) * 0.5 + 0.5;
    const recoil = Math.round(push * 1.6);
    const plunge = Math.round(push * 5.2);

    // Direction unit along barrel (from bottom-left toward upper-right)
    const ux = 0.857, uy = -0.515;
    // Perpendicular upward-left normal
    const nx = -0.515, ny = -0.857;

    // Base point for barrel center
    const bx = 26 - recoil * 0.5;
    const by = 43 + recoil * 0.3;

    function barrelPt(s, r) { return [bx + ux * s + nx * r, by + uy * s + ny * r]; }

    // 1. Plunger push rod extending from back left
    const rodEnd = -19 + plunge;
    part(() => {
      poly([
        barrelPt(rodEnd, -1.8), barrelPt(-4, -1.8),
        barrelPt(-4, 1.8), barrelPt(rodEnd, 1.8)
      ], (x, y) => {
        const d = (x - bx) * nx + (y - by) * ny;
        return pick(WOOD, 0.72 - d * 0.25, x, y, 0.15);
      });
      // Rounded T-knob wooden plunger cap
      const kc = barrelPt(rodEnd - 1, 0);
      oval(kc[0], kc[1], 3.2, 4.4, (x, y) => {
        const d = (x - kc[0]) * nx + (y - kc[1]) * ny;
        return pick(WOOD, 0.75 - d * 0.14, x, y, 0.18);
      });
      px(kc[0] + nx * 1.6, kc[1] + ny * 1.6, C.H);
    }, C.K, 1);

    // 2. Main green bamboo cylinder body (two segments with node rings)
    part(() => {
      poly([
        barrelPt(-11, -5.2), barrelPt(19, -5.2),
        barrelPt(19, 5.2), barrelPt(-11, 5.2)
      ], (x, y) => {
        const d = (x - bx) * nx + (y - by) * ny;
        const s = (x - bx) * ux + (y - by) * uy;
        const cyl = 0.86 - (d + 5.2) / 10.4 * 0.85;
        // Subtle vertical grain lines along bamboo length
        const grain = ((Math.round(d * 2) % 3) === 0 ? -0.08 : 0.04);
        const nodeShade = (Math.abs(s - 3) < 1.8 || Math.abs(s + 9) < 1.6) ? -0.18 : 0;
        return pick(BAMBOO, cyl + grain + nodeShade, x, y, 0.22);
      });
      // Raised pale bamboo node rings
      for (const ns of [-9.5, 3, 17.5]) {
        const p0 = barrelPt(ns, -5.6), p1 = barrelPt(ns, 5.6);
        line(p0[0], p0[1], p1[0], p1[1], C.N, 2);
        const ph0 = barrelPt(ns - 0.5, -4.5), ph1 = barrelPt(ns - 0.5, 1.5);
        line(ph0[0], ph0[1], ph1[0], ph1[1], C.G, 1);
      }
      // Twine lashing cord wrapped near front tip for handcrafted charm
      for (let i = 0; i < 3; i++) {
        const p0 = barrelPt(12.5 + i * 1.8, -5.3), p1 = barrelPt(12.5 + i * 1.8, 5.3);
        line(p0[0], p0[1], p1[0], p1[1], i === 1 ? C.H : C.h, 1);
      }
      // Front closed bamboo face oval with tiny nozzle hole
      const fc = barrelPt(19, 0);
      oval(fc[0], fc[1], 3.1, 4.8, (x, y) => (y < fc[1] ? C.N : C.d));
      oval(fc[0] + ux * 0.5, fc[1] + uy * 0.5, 1.3, 1.5, C.b);
      // Specular gleam along top curve of bamboo tube
      const h0 = barrelPt(-7, -3.5), h1 = barrelPt(15, -3.5);
      line(h0[0], h0[1], h1[0], h1[1], C.G, 1);
    }, C.K, 1);

    // 3. Cute little fresh bamboo leaf sprouting off the side node!
    const ls = barrelPt(3, 4.8);
    const leafSway = Math.sin(ph) * 1.2;
    part(() => {
      poly([
        [ls[0], ls[1]],
        [ls[0] + 4, ls[1] + 5 + leafSway],
        [ls[0] + 2, ls[1] + 9 + leafSway],
        [ls[0] - 2, ls[1] + 5 + leafSway]
      ], (x, y) => (y < ls[1] + 4 ? C.g : C.M));
      line(ls[0], ls[1], ls[0] + 1.5, ls[1] + 7 + leafSway, C.G, 1);
    }, C.K, 1);

    // 4. Crisp sleek sparkling arc of water shooting out from nozzle!
    const nz = barrelPt(20.5, 0);
    // Main slender streaming arc drawn in ONE clean layer so it flows smoothly without caterpillar bumps
    part(() => {
      for (let i = 0; i < 14; i++) {
        const p = i / 13;
        const flow = (p * 3 - (t / 48) * 3) % 1;
        const dx = nz[0] + p * 18.5;
        const dy = nz[1] - Math.sin(p * Math.PI * 0.88) * 14.5 + p * p * 11.5;
        if (dx > 61 || dy < 6 || dy > 61) continue;
        const r = p < 0.2 ? 1.4 : (p < 0.72 ? 1.15 : 0.9);
        const col = flow < 0.25 && flow > -0.25 ? C.W : (p < 0.55 ? C.A : C.a);
        oval(dx, dy, r, r * 0.9, col);
      }
    }, C.B, 1);

    // Extra delicate sparkling flying droplets breaking free near arc peak & fall
    for (let k = 0; k < 6; k++) {
      const p = ((t / 48) * 2 + k * 0.17) % 1;
      const dx = nz[0] + 4 + p * 16 + (k % 2 === 0 ? 1.5 : -1);
      const dy = nz[1] - 11.5 * Math.sin(p * Math.PI * 0.9) + p * p * 16.5 + (k % 3 - 1) * 3.2;
      if (dx > 61 || dy < 6 || dy > 61) continue;
      part(() => {
        px(dx, dy, C.W);
        if (k % 2 === 0) px(dx + 1, dy, C.a);
      }, C.b, 1);
    }
    // Bright crisp nozzle burst sparkle
    const burst = Math.round(push * 1.5);
    part(() => {
      oval(nz[0] + 1, nz[1] - 1, 1.9 + burst * 0.4, 1.5, (x, y) => (y < nz[1] - 1 ? C.W : C.A));
    }, C.B, 1);

    // Subtle puddle splash sparkle droplets below stream end
    const splashT = (t % 16) / 16;
    if (splashT < 0.7) {
      const sx = 58, sy = 44 + Math.round(splashT * 4);
      part(() => {
        px(sx, sy, C.W); px(sx + 1, sy + 1, C.a);
      }, C.b, 1);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bamboo_water_pistol_16bit;
},
function(){
const rattan_peacock_chair_16bit = (() => {
  // 孔雀背もたれのラタン編み椅子 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    D: "#5c2e1c", M: "#8c4a24", B: "#bd7438", L: "#e09f53", H: "#f7cb7b", G: "#fff1bd",
    W: "#fffdf8", C: "#ebf2f7", S: "#c4d2e3", s: "#8e9eb8",
    R: "#3b1c26"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const RATTAN = [C.D, C.M, C.B, C.L, C.H];

  // Sweeping warm light sheen angle across woven peacock fan
  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const sheenX = 16 + (Math.sin(ph) * 0.5 + 0.5) * 36;
    const cushionBounce = Math.sin(ph * 2) * 0.9;
    const cx = 34, fanCy = 30;

    function toneAt(x, y, base) {
      const dist = Math.abs(x + (y - 25) * 0.4 - sheenX);
      if (dist < 2.2) return C.G;
      if (dist < 4.5) return C.H;
      return base;
    }

    // 1. Ornate fan-shaped peacock high-back woven rattan frame
    // Soft warm inner caramel outline so the delicate fan reads airy & golden instead of heavy black!
    part(() => {
      // Curved decorative filigree rings in the fan
      arc(cx, fanCy, 19, 16.5, Math.PI * 0.95, Math.PI * 2.05, (x, y) => toneAt(x, y, C.B), 2);
      arc(cx, fanCy, 13, 11, Math.PI * 0.98, Math.PI * 2.02, (x, y) => toneAt(x, y, C.M), 1);
      // Warm spoked ribs radiating neatly
      for (let i = 0; i < 13; i++) {
        const a = Math.PI * 0.96 + (i / 12) * Math.PI * 1.08;
        const ex = cx + Math.cos(a) * 23.5;
        const ey = fanCy + Math.sin(a) * 20.5;
        const sx = cx + Math.cos(a) * 8;
        const sy = fanCy + 5 + Math.sin(a) * 4;
        line(sx, sy, ex, ey, (x, y) => toneAt(x, y, x < cx ? C.L : C.B), 1);
      }
      // Diamond crisscross lattice eyelets between rings
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * 1.08 + (i / 8) * Math.PI * 0.84;
        const mx = cx + Math.cos(a) * 15;
        const my = fanCy + Math.sin(a) * 13;
        line(mx, my, cx + Math.cos(a + 0.14) * 19, fanCy + Math.sin(a + 0.14) * 16.5, (x, y) => toneAt(x, y, C.M), 1);
        line(mx, my, cx + Math.cos(a - 0.14) * 19, fanCy + Math.sin(a - 0.14) * 16.5, (x, y) => toneAt(x, y, C.L), 1);
      }
      // Inner backrest curved tight wicker panel behind cushion
      oval(cx, 33, 12.5, 9.5, (x, y) => {
        const weave = ((Math.floor(x) + Math.floor(y)) % 3 === 0) ? C.M :
                      (((Math.floor(x / 2) + Math.floor(y)) & 1) === 0 ? C.L : C.B);
        return toneAt(x, y, weave);
      });
    }, C.D, 1);
    // Crisp dark outer braided peacock hoop silhouette framing the airy gold weave!
    part(() => {
      arc(cx, fanCy, 24, 21, Math.PI * 0.92, Math.PI * 2.08, (x, y) => {
        const braided = (Math.floor(x + y) & 1) === 0 ? C.L : C.B;
        return toneAt(x, y, x > cx + 9 ? C.M : braided);
      }, 3);
    }, C.K, 1);

    // 2. Hourglass flared woven rattan pedestal base
    part(() => {
      poly([[22, 42], [46, 42], [42, 49], [46, 58], [22, 58], [26, 49]], (x, y) => {
        const u = Math.abs(x - cx) / 14;
        const w = ((Math.floor(x) + Math.floor(y)) & 1) === 0;
        const v = (y - 42) / 16;
        const l = 0.72 - u * 0.35 - (x > cx ? 0.15 : 0) + (w ? 0.08 : -0.08);
        return toneAt(x, y, RATTAN[Math.max(0, Math.min(4, Math.floor(l * 5)))]);
      });
      // Crisscross rattan diamonds on hourglass waist
      for (let i = -2; i <= 2; i++) {
        line(cx + i * 4, 43, cx + i * 3, 57, C.D, 1);
      }
      // Thick braided floor base hoop & mid waist band
      rect(21, 56, 26, 3, (x, y) => (y === 56 ? C.L : (y === 57 ? C.B : C.D)));
      rect(25, 48, 18, 2, (x, y) => (y === 48 ? C.H : C.M));
    }, C.K, 1);

    // 3. Swept curved rattan armrests wrapping the sides
    part(() => {
      arc(19, 36, 6, 7, 1.4, 4.3, (x, y) => toneAt(x, y, y < 35 ? C.H : C.B), 2);
      arc(49, 36, 6, 7, -1.1, 1.75, (x, y) => toneAt(x, y, y < 35 ? C.L : C.M), 2);
    }, C.K, 1);

    // 4. Seat rim hoop
    part(() => {
      oval(cx, 41.5, 16, 4.8, (x, y) => (y < 41 ? C.L : (y < 43 ? C.B : C.D)));
      line(21, 43, 47, 43, C.M, 1);
    }, C.K, 1);

    // 5. Fluffy white tufted cushion gently bouncing!
    const cushY = 38.5 - cushionBounce;
    const puff = Math.round(cushionBounce * 0.7);
    part(() => {
      oval(cx, cushY, 13.8, 5.2 + puff * 0.4, (x, y) => {
        const u = (x - 31) / 15, v = (y - (cushY - 2)) / 7;
        const d = u * u * 0.7 + v * v;
        if (d < 0.35) return C.W;
        if (d < 0.85) return C.C;
        return y > cushY + 1 ? C.s : C.S;
      });
      // Tufting center dimple & soft seams radiating out
      oval(cx, cushY - 0.5, 1.4, 0.9, C.s);
      px(cx - 5, cushY - 1, C.S); px(cx + 5, cushY - 1, C.S);
      line(cx - 8, cushY - 3, cx - 2, cushY - 3, C.W, 1);
      line(cx + 1, cushY + 2, cx + 8, cushY + 2, C.S, 1);
    }, C.K, 1);

    // Small warm floating light dust sparkle gliding over the weave
    const sp = Math.sin(ph);
    if (sp > 0.25) {
      const sx = Math.round(sheenX), sy = 15 + Math.round(Math.cos(ph) * 4);
      part(() => { px(sx, sy, C.W); px(sx - 1, sy, C.G); px(sx + 1, sy, C.G); px(sx, sy - 1, C.G); px(sx, sy + 1, C.G); }, C.B, 1);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return rattan_peacock_chair_16bit;
},
function(){
const newton_cradle_desk_16bit = (() => {
  // カチカチ揺れるニュートン振り子 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W: "#ffffff", C: "#dde6f0", S: "#a4b3c9", s: "#6f7f99", d: "#424f6b",
    B: "#c9d4e3",
    M: "#b86b3a", m: "#8c4a26", D: "#5c2e1c", H: "#e09353", h: "#f7c47d",
    Y: "#ffe87a", y: "#fff7c4",
    E: "#8ceeff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const METAL = [C.d, C.s, C.S, C.C, C.W];
  const WOOD = [C.D, C.m, C.M, C.H];

  function steelBall(cx, cy, r) {
    part(() => {
      oval(cx, cy, r, r, (x, y) => {
        const u = (x - cx) / r, v = (y - cy) / r;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // Reflective horizon band typical of polished chrome spheres
        const light = -0.45 * u - 0.55 * v + 0.7 * z;
        const band = v > 0.15 && v < 0.48 ? -0.32 : (v >= 0.48 ? 0.18 : 0);
        const l = Math.max(0, Math.min(1, 0.25 + 0.8 * light + band));
        return METAL[Math.min(4, Math.floor(l * 5))];
      });
      px(cx - 1, cy - 1, C.W);
      px(cx - 1, cy - 2, C.W);
      px(cx + 1, cy + 1, C.C);
    }, C.K, 1);
  }

  const art = (t) => {
    const ph = ((t + 36) / 48) * Math.PI * 2; // frame 0 shows left steel ball dramatically swung out!
    const sw = Math.sin(ph);
    // Left ball swings when sw < 0; right ball swings when sw > 0 (capped cleanly inside frame!)
    const leftAng = sw < 0 ? -sw * 0.56 : 0;
    const rightAng = sw > 0 ? sw * 0.56 : 0;
    const click = Math.abs(sw) < 0.13;
    const clickSide = Math.cos(ph) > 0 ? 1 : -1;

    // 1. Back arched silver rail frame
    part(() => {
      poly([[19, 17], [49, 17], [51, 19], [51, 45], [48, 45], [48, 20], [20, 20], [20, 45], [17, 45], [17, 19]], (x, y) => {
        const l = y < 21 ? 0.72 : (x < 34 ? 0.58 : 0.38);
        return METAL[Math.min(4, Math.floor(l * 5))];
      });
      oval(19, 19, 2, 2, C.S);
      oval(49, 19, 2, 2, C.s);
    }, C.K, 1);

    // 2. Rich beveled mahogany wood base (compact width so max bbox over all frames stays ~80%!)
    part(() => {
      poly([[14, 46], [54, 46], [56, 51], [12, 51]], (x, y) => {
        const grain = ((Math.round(x * 0.6 + y * 2) % 5) === 0) ? -0.1 : 0.05;
        const l = 0.78 - (x - 14) * 0.008 + grain;
        return WOOD[Math.max(0, Math.min(3, Math.floor(l * 4)))];
      });
      rect(12, 51, 44, 6, (x, y) => {
        const grain = ((Math.round(y * 1.5 + x * 0.25) % 4) === 0) ? -0.12 : 0;
        const l = y === 51 ? 0.68 : (y === 56 ? 0.15 : 0.4 - (x > 40 ? 0.12 : 0) + grain);
        return WOOD[Math.max(0, Math.min(3, Math.floor(l * 4)))];
      });
      line(14, 46, 53, 46, C.h, 1);
      line(13, 51, 54, 51, C.H, 1);
      for (let i = 0; i < 5; i++) {
        const bx = 23.2 + i * 5.4;
        if ((i === 0 && leftAng > 0.18) || (i === 4 && rightAng > 0.18)) continue;
        oval(bx, 48.5, 2.0, 0.9, C.D);
      }
      rect(30, 53, 8, 2, C.h);
      rect(31, 53, 6, 1, C.H);
    }, C.K, 1);

    // 3. Suspension wires + 5 gleaming chrome spheres
    const barY = 20;
    const len = 19.0;
    const pivotY = barY + 1;
    for (let i = 0; i < 5; i++) {
      const px0 = 23.2 + i * 5.4;
      let ang = 0;
      if (i === 0) ang = -leftAng;
      if (i === 4) ang = rightAng;
      if (click && (i === 1 || i === 3)) ang = clickSide * 0.03;
      const bx = px0 + Math.sin(ang) * len;
      const by = pivotY + Math.cos(ang) * len;
      line(px0, barY - 2, bx, by, C.s, 1);
      line(px0, barY + 3, bx, by, C.S, 1);
      steelBall(bx, by, 2.7);
    }

    // 4. Front arched chrome bar frame
    part(() => {
      poly([[15, 21], [52, 21], [54, 23], [54, 48], [51, 48], [51, 24], [16, 24], [16, 48], [13, 48], [13, 23]], (x, y) => {
        if (y === 21) return C.W;
        if (y === 22) return C.C;
        if (y === 23) return C.S;
        return x < 18 ? (x === 13 ? C.C : C.S) : (x === 53 ? C.d : C.s);
      });
      oval(15, 23, 2, 2, C.C);
      oval(52, 23, 2, 2, C.S);
      rect(13, 46, 4, 2, C.C);
      rect(50, 46, 4, 2, C.S);
      line(18, 21, 49, 21, C.W, 1);
      for (let i = 0; i < 5; i++) px(23.2 + i * 5.4, 23, C.d);
    }, C.K, 1);

    // 5. Crisp click spark & tiny motion swoosh lines!
    if (click) {
      const sx = clickSide > 0 ? 41 : 27;
      part(() => {
        for (let i = -2; i <= 2; i++) { px(sx + i, 39, C.Y); px(sx, 39 + i, C.Y); }
        px(sx, 39, C.W);
      }, C.K, 1);
    }
    if (leftAng > 0.25) {
      line(11, 31, 13, 28, C.E, 1);
      line(10, 35, 11, 32, C.W, 1);
    }
    if (rightAng > 0.25) {
      line(57, 31, 55, 28, C.E, 1);
      line(58, 35, 57, 32, C.W, 1);
    }
    rect(15, 57, 4, 2, C.D);
    rect(49, 57, 4, 2, C.D);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return newton_cradle_desk_16bit;
},
function(){
const portable_cassette_deck_16bit = (() => {
  // 窓からテープ回る携帯カセット機 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W: "#ffffff", C: "#dde6f2", S: "#a4b6cf", s: "#6f82a1", d: "#404d66",
    N: "#5a7cb8", n: "#385287", B: "#23345e", b: "#182140",
    G: "#8aaad9", g: "#d9eeff",
    T: "#664033", t: "#9e6347",
    O: "#ff9b42", R: "#ff5c72", Y: "#ffe25c", P: "#ff88c2", A: "#63e0ff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const SILVER = [C.d, C.s, C.S, C.C, C.W];
  const NAVY = [C.b, C.B, C.n, C.N, C.G];

  function note(cx, cy, col, doubleNote) {
    part(() => {
      if (doubleNote) {
        oval(cx - 2, cy + 3, 2, 1.5, col);
        oval(cx + 3, cy + 2, 2, 1.5, col);
        line(cx, cy + 2, cx, cy - 3, col, 1);
        line(cx + 5, cy + 1, cx + 5, cy - 4, col, 1);
        line(cx, cy - 3, cx + 5, cy - 4, col, 2);
      } else {
        oval(cx, cy + 2, 2, 1.5, col);
        line(cx + 1.5, cy + 1, cx + 1.5, cy - 4, col, 1);
        line(cx + 1.5, cy - 4, cx + 4.5, cy - 2, col, 2);
      }
      px(cx, cy + 1, C.W);
    }, C.K, 1);
  }

  function reel(cx, cy, ang) {
    oval(cx, cy, 4.4, 4.4, C.W);
    oval(cx, cy, 2.2, 2.2, C.b);
    // 6 spinning toothed spokes
    for (let i = 0; i < 6; i++) {
      const a = ang + i * Math.PI / 3;
      const sx = cx + Math.cos(a) * 2.3;
      const sy = cy + Math.sin(a) * 2.3;
      px(sx, sy, C.s);
      const tx = cx + Math.cos(a) * 4.1;
      const ty = cy + Math.sin(a) * 4.1;
      px(tx, ty, i % 2 === 0 ? C.d : C.b);
    }
    px(cx - 1, cy - 2, C.W);
  }

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const bounce = Math.round(Math.abs(Math.sin(ph * 2)) * 1.4);
    const by = 22 - bounce;

    // 1. Floating colorful music notes bobbing out above the deck!
    const n1p = ((t / 48) + 0.05) % 1;
    const n2p = ((t / 48) + 0.55) % 1;
    if (n1p < 0.92) {
      note(18 + Math.sin(n1p * Math.PI * 2) * 3, 18 - n1p * 9, C.Y, true);
    }
    if (n2p < 0.92) {
      note(48 + Math.cos(n2p * Math.PI * 2) * 3, 19 - n2p * 10, C.P, false);
    }
    const n3p = ((t / 48) + 0.3) % 1;
    if (n3p < 0.85) {
      note(33 + Math.sin(n3p * Math.PI * 2) * 2.5, 16 - n3p * 7, C.A, false);
    }

    // 2. Top physical control buttons sticking above rounded chassis
    const btnColors = [C.O, C.C, C.C, C.s];
    for (let i = 0; i < 4; i++) {
      const bx = 17 + i * 7;
      const press = i === 0 ? 1 : (Math.floor(t / 12) === i ? 1 : 0);
      part(() => {
        rect(bx, by - 3 + press, 5, 4 - press, btnColors[i]);
        line(bx, by - 3 + press, bx + 4, by - 3 + press, i === 0 ? C.Y : C.W, 1);
      }, C.K, 1);
    }

    // 3. Main rounded portable cassette player body (silver top/bottom + iconic navy center!)
    part(() => {
      poly([
        [14, by], [54, by], [57, by + 3], [57, by + 34],
        [54, by + 37], [14, by + 37], [11, by + 34], [11, by + 3]
      ], (x, y) => {
        // Upper/left silver trim band and deep navy Walkman-style face
        const isSilver = x < 20 || y < by + 5 || y > by + 31;
        if (isSilver) {
          const l = 0.88 - (x - 11) * 0.01 - (y - by) * 0.014;
          return pick(SILVER, l, x, y, 0.16);
        }
        const l = 0.78 - (x - 20) * 0.012 - (y - (by + 5)) * 0.016;
        return pick(NAVY, l, x, y, 0.18);
      });
      // Vertical brushed silver divider accent strip
      line(20, by + 1, 20, by + 36, C.S, 1);
      line(19, by + 1, 19, by + 36, C.W, 1);
      // Warm brushed-metal top edge sheen
      line(14, by + 1, 52, by + 1, C.W, 1);
      line(12, by + 4, 12, by + 32, C.W, 1);
      // Crisp silver bottom chamfer & side grip notches
      line(14, by + 35, 53, by + 35, C.s, 1);
      for (let i = 0; i < 3; i++) {
        line(55, by + 12 + i * 4, 56, by + 12 + i * 4, C.d, 1);
      }
      // Subtle stereo "STEREO" emblem dots & headphone jack accent on top-right
      rect(46, by + 3, 6, 1, C.O);
      px(52, by + 3, C.Y);
    }, C.K, 1);

    // 4. Red glowing battery / PLAY LED + silver branding buttons on left column
    const ledOn = (t % 24) < 16;
    part(() => {
      rect(14, by + 9, 3, 3, ledOn ? C.R : C.t);
      if (ledOn) px(14, by + 9, C.Y);
    }, C.K, 1);
    // Tiny speaker/control dots on lower-left silver stripe
    for (let r = 0; r < 3; r++) {
      for (let k = 0; k < 2; k++) {
        px(14 + k * 2, by + 19 + r * 3, C.d);
      }
    }
    // Small orange accent switch
    part(() => rect(13, by + 29, 4, 2, C.O), C.K, 1);

    // 5. Recessed central clear viewport showing cassette tape & spinning white reels!
    const wx = 23, wy = by + 9, ww = 30, wh = 19;
    part(() => {
      rect(wx, wy, ww, wh, C.b);
      // Tape shell visible strip behind glass
      rect(wx + 2, wy + 2, ww - 4, 3, C.O);
      line(wx + 2, wy + 2, wx + ww - 3, wy + 2, C.Y, 1);
      // Brown magnetic tape wound on left/right hubs (pulsing slightly with play)
      const tapeL = 6.2 + Math.sin(ph) * 0.4;
      const tapeR = 6.2 - Math.sin(ph) * 0.4;
      oval(wx + 9, wy + 11, tapeL, tapeL, (x, y) => ((x + y) & 1 ? C.T : C.t));
      oval(wx + 21, wy + 11, tapeR, tapeR, (x, y) => ((x + y) & 1 ? C.T : C.t));
      // Spinning crisp white toothed reels!
      const spin = t / 48 * Math.PI * 4;
      reel(wx + 9, wy + 11, spin);
      reel(wx + 21, wy + 11, spin + 0.5);
      // Horizontal brown tape ribbon connecting reels at bottom edge
      line(wx + 4, wy + 17, wx + 26, wy + 17, C.t, 1);
      // Diagonal translucent glass glint across pane
      line(wx + 2, wy + 1, wx + 9, wy + 1, C.g, 1);
      line(wx + 1, wy + 5, wx + 5, wy + 1, C.g, 1);
      line(wx + 22, wy + 17, wx + 28, wy + 11, C.G, 1);
    }, C.K, 1);

    // 6. Metallic deck stripe & small volume thumbwheel on right
    line(24, by + 31, 52, by + 31, C.W, 1);
    line(24, by + 32, 52, by + 32, C.S, 1);
    rect(26, by + 33, 14, 1, C.O);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return portable_cassette_deck_16bit;
},
function(){
const wrought_iron_hydrant_16bit = (() => {
  // 公園の深緑鋳鉄製水飲み台と銀色の蛇口 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    D: "#16302a", M: "#225244", G: "#35785e", L: "#55a37e", H: "#86cc9c",
    W: "#ffffff", C: "#dce6f2", S: "#9cb0c9", s: "#647691", d: "#39465c",
    A: "#c9f7ff", a: "#72daf5", B: "#319bd9", b: "#1d5d96",
    E: "#8c9eb5", e: "#637287", P: "#4a5366"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const IRON = [C.D, C.M, C.G, C.L, C.H];
  const SILVER = [C.d, C.s, C.S, C.C, C.W];

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const cx = 34;

    // 1. Stone park plinth pad beneath pedestal
    part(() => {
      oval(cx, 56.5, 19, 4.5, (x, y) => (y < 55.5 ? C.E : (y < 58 ? C.e : C.P)));
      line(20, 54, 43, 54, C.C, 1);
    }, C.K, 1);

    // 2. Deep forest-green cast-iron fluted vintage drinking fountain pedestal
    part(() => {
      // Flared base skirt
      poly([[22, 55], [46, 55], [43, 47], [25, 47]], (x, y) => {
        const u = (x - 24) / 22;
        const flute = ((x % 4) === 0) ? -0.16 : 0.06;
        const l = 0.85 - u * 0.72 + flute;
        return IRON[Math.max(0, Math.min(4, Math.floor(l * 5)))];
      });
      // Center fluted column shaft
      poly([[26, 47], [42, 47], [40, 27], [28, 27]], (x, y) => {
        const u = (x - 26) / 16;
        const flute = (Math.abs(x - 29) < 1 || Math.abs(x - 34) < 1 || Math.abs(x - 38) < 1) ? -0.18 : 0.08;
        const l = 0.88 - u * 0.72 + flute;
        return IRON[Math.max(0, Math.min(4, Math.floor(l * 5)))];
      });
      // Cast-iron decorative molded collars/rings
      oval(cx, 48, 10, 2.5, (x, y) => (x < cx - 2 ? C.L : (x < cx + 4 ? C.G : C.D)));
      oval(cx, 35, 8.5, 2, (x, y) => (x < cx - 2 ? C.H : (x < cx + 3 ? C.G : C.D)));
      // Specular metallic highlight down left ridge of cast iron
      line(28, 28, 27, 46, C.H, 1);
      line(25, 48, 23, 54, C.L, 1);
      // Small brass/iron inspection plate bolts
      px(31, 41, C.L); px(37, 41, C.D);
    }, C.K, 1);

    // 3. Ornate flared cast-iron basin bowl & side push-bar
    part(() => {
      // Lower curved chalice bowl
      poly([[15, 22], [53, 22], [47, 30], [21, 30]], (x, y) => {
        const u = (x - 16) / 36;
        const v = (y - 22) / 9;
        const l = 0.9 - u * 0.65 - v * 0.25;
        return IRON[Math.max(0, Math.min(4, Math.floor(l * 5)))];
      });
      // Decorative scallops along cast-iron bowl lip
      for (let i = 0; i < 6; i++) {
        oval(19 + i * 6, 26, 2.6, 2, i < 3 ? C.G : C.M);
      }
      // Thick rounded top rim
      oval(cx, 21.5, 20.5, 6.2, (x, y) => (y < 20 ? C.L : (x < cx + 2 ? C.G : C.M)));
      // Shimmering basin pool interior
      oval(cx, 21.5, 16.5, 4.2, (x, y) => (y < 20.5 ? C.B : C.a));
      // Dark drain hole center
      oval(cx + 2, 22, 2.5, 1.1, C.b);
      // Left rim warm sheen
      arc(cx, 21.5, 18.5, 5, 3.25, 4.35, C.H, 1);
    }, C.K, 1);

    // Expanding circular water ripples inside basin!
    for (let r = 0; r < 2; r++) {
      const rp = ((t / 48) * 2 + r * 0.5) % 1;
      const rx = 2 + rp * 9.5;
      const ry = 0.8 + rp * 2.5;
      if (rx < 12) {
        arc(cx + 5, 21.5, rx, ry, 0, Math.PI * 2, rp < 0.45 ? C.W : C.A, 1);
      }
    }

    // 4. Silver chrome push valve on front-right rim
    part(() => {
      rect(47, 25, 5, 4, (x, y) => (y === 25 ? C.W : (y === 26 ? C.C : C.s)));
      oval(52.5, 27, 2.2, 2.5, (x, y) => (y < 27 ? C.W : C.S));
    }, C.K, 1);

    // 5. Silver curved spout & bubbler nozzle on left side of basin
    part(() => {
      poly([[19, 21], [23, 13], [27, 13], [24, 21]], (x, y) => {
        const l = 0.9 - (x - 19) * 0.08 - (y - 13) * 0.04;
        return SILVER[Math.max(0, Math.min(4, Math.floor(l * 5)))];
      });
      // Angled silver nozzle collar
      rect(22, 12, 6, 3, (x, y) => (y === 12 ? C.W : (y === 13 ? C.C : C.s)));
      // Nozzle opening rim
      oval(28, 13.5, 1.5, 1.8, C.d);
      px(24, 12, C.W);
    }, C.K, 1);

    // 6. Smooth sparkling translucent water arc curving from spout into basin!
    part(() => {
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const wave = Math.sin(u * 9 - ph * 4) * 0.4;
        const wx = 28 + u * 11.5;
        const wy = 13.5 - Math.sin(u * Math.PI) * 5.8 + u * 7.8 + wave;
        const col = (i + Math.floor(t / 2)) % 4 === 0 ? C.W : (u < 0.5 ? C.A : C.a);
        oval(wx, wy, 1.15, 1.0, col);
      }
    }, C.B, 1);

    // Playful splash droplets popping up where water arc hits basin!
    const sp1 = (t % 12) / 12;
    const sp2 = ((t + 6) % 12) / 12;
    part(() => {
      px(39 - Math.round(sp1 * 3), 20 - Math.round(Math.sin(sp1 * Math.PI) * 4), C.W);
      px(40 + Math.round(sp2 * 3), 20 - Math.round(Math.sin(sp2 * Math.PI) * 3.5), C.A);
    }, C.b, 1);
    // Tiny shimmer star at apex of water jet
    if ((t % 16) < 7) {
      const sx = 34, sy = 8;
      part(() => {
        px(sx, sy, C.W); px(sx - 1, sy, C.A); px(sx + 1, sy, C.A); px(sx, sy - 1, C.A); px(sx, sy + 1, C.A);
      }, C.B, 1);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wrought_iron_hydrant_16bit;
},
function(){
const misty_cedar_shrine_16bit = (() => {
  // 朝霧の杉並木と赤い鳥居 12fps・48コマ（背景矩形なし・透過）
  const N = 68;
  const PAL = {
    K: "#251728",
    G: "#629c59", g: "#3f7545", M: "#285239", D: "#1a332b",
    B: "#6e4633", b: "#4a2e25",
    R: "#ff6e54", r: "#d63b32", d: "#911f28",
    T: "#82919c", t: "#5b6975", s: "#3c4654",
    W: "#fffefd", F: "#e1f0f5", f: "#b7cedb",
    Y: "#fff2a8", y: "#ffd966",
    E: "#80c25d"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function cedarTree(cx, baseY, h, w, sway) {
    part(() => {
      // Trunk
      rect(cx - 2, baseY - 12, 4, 13, (x, y) => (x < cx ? C.B : C.b));
      // Tiered lush cedar boughs from bottom to sharp tip
      const tiers = 5;
      for (let i = 0; i < tiers; i++) {
        const ty = baseY - 10 - i * ((h - 14) / tiers);
        const tw = w * (1 - i * 0.16);
        const sh = sway * (i / tiers);
        poly([
          [cx + sh, ty - 11],
          [cx - tw + sh * 0.5, ty + 1],
          [cx + tw + sh * 0.5, ty + 1]
        ], (x, y) => {
          const left = x < cx + sh;
          const rim = y < ty - 5;
          if (left && rim) return C.G;
          if (left) return C.g;
          return rim ? C.M : C.D;
        });
      }
    }, C.K, 1);
  }

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const sway = Math.sin(ph) * 0.9;

    // 1. Sculpted mossy shrine ground island (no box background!)
    part(() => {
      oval(34, 52.5, 24.5, 6.2, (x, y) => {
        if (y < 49.5) return (x + y) % 5 === 0 ? C.E : C.G;
        if (y < 53.5) return C.g;
        return C.M;
      });
      // Winding stepping stones leading under torii
      const stones = [[34, 49, 4.5, 1.5], [32, 52, 5.2, 1.8], [35, 55.5, 6, 2]];
      stones.forEach(s => oval(s[0], s[1], s[2], s[3], (x, y) => (y < s[1] ? C.T : C.t)));
    }, C.K, 1);

    // 2. Flanking tall deep-green cedar forest trees framing the shrine (compact ~82-84% span)
    cedarTree(21, 48, 33, 8.8, sway * 0.5);
    cedarTree(47, 48, 32, 8.8, -sway * 0.5);
    cedarTree(17, 52, 37, 9.2, sway * 0.8);
    cedarTree(51, 52, 36, 9.2, -sway * 0.7);

    // 3. Back morning mist ribbon gently sliding behind torii pillars (soft pale-edge wisp)
    const m1x = 24 + Math.sin(ph) * 4.5;
    part(() => {
      oval(m1x, 42, 8.5, 1.8, (x, y) => (y < 42 ? C.W : C.F));
      oval(m1x + 7, 42.8, 6, 1.4, C.F);
    }, 0, 1);

    // 4. Iconic vermilion Torii gate standing center!
    part(() => {
      // Stone pillar bases (nemaki)
      rect(24, 46, 5, 5, (x, y) => (x < 26 ? C.T : C.s));
      rect(39, 46, 5, 5, (x, y) => (x < 41 ? C.T : C.s));
      // Tall vermilion pillars (hashira)
      rect(25, 27, 3, 20, (x, y) => (x === 25 ? C.R : (x === 26 ? C.r : C.d)));
      rect(40, 27, 3, 20, (x, y) => (x === 40 ? C.R : (x === 41 ? C.r : C.d)));
      // Lower crossbeam (nuki)
      rect(20, 31, 28, 3, (x, y) => (y === 31 ? C.R : (y === 32 ? C.r : C.d)));
      // Center dark plaque (gakuzuka)
      rect(32, 26, 4, 6, C.K);
      px(33, 27, C.y); px(34, 29, C.y);
      // Curved upper lintel (kasagi & shimaki)
      poly([[16, 25], [22, 27], [46, 27], [52, 25], [52, 22], [45, 24], [23, 24], [16, 22]], (x, y) => {
        if (y < 24) return C.s;
        return y < 26 ? C.R : C.r;
      });
      line(18, 22, 24, 24, C.T, 1);
      line(44, 24, 50, 22, C.T, 1);
    }, C.K, 1);

    // Tiny stone lantern beside right pillar for authentic shrine charm
    part(() => {
      rect(46, 46, 3, 5, C.T);
      rect(45, 43, 5, 3, C.s);
      rect(47, 44, 1, 1, C.y);
      poly([[44, 43], [47.5, 40], [51, 43]], C.T);
    }, C.K, 1);

    // 5. Foreground soft drifting morning mist wisps (delicate translucent-feeling clouds)
    const m2x = 39 + Math.cos(ph) * 4.5;
    part(() => {
      oval(m2x, 47.5, 8.5, 1.5, (x, y) => (y < 47.5 ? C.W : C.F));
      oval(m2x - 6, 48.2, 5, 1.1, C.F);
    }, 0, 1);
    const m3x = 27 + Math.sin(ph + 2.1) * 4;
    part(() => {
      oval(m3x, 53.5, 6.5, 1.2, C.F);
    }, 0, 1);

    // 6. Floating sparkling sunbeam light motes drifting down through trees!
    const motes = [
      [25, 18, 0.1], [34, 15, 0.38], [41, 20, 0.65], [30, 36, 0.85], [38, 39, 0.22]
    ];
    motes.forEach((m, i) => {
      const p = ((t / 48) + m[2]) % 1;
      const mx = m[0] + Math.sin(p * Math.PI * 2 + i) * 3;
      const my = m[1] + Math.cos(p * Math.PI * 2 + i * 2) * 2.5;
      const glow = Math.sin(p * Math.PI);
      if (glow > 0.25) {
        part(() => {
          px(mx, my, glow > 0.7 ? C.W : C.Y);
          if (glow > 0.78) {
            px(mx - 1, my, C.y); px(mx + 1, my, C.y);
            px(mx, my - 1, C.y); px(mx, my + 1, C.y);
          }
        }, glow > 0.78 ? C.y : 0, 1);
      }
    });
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return misty_cedar_shrine_16bit;
},
function(){
const basalt_column_steps_16bit = (() => {
  // 六角玄武岩の階段地形 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    T: "#8698b0", t: "#647691", M: "#47556e", m: "#323c52", D: "#20273b",
    H: "#aebfd4",
    G: "#b2f268", g: "#6cd14b", E: "#3d9c3f", e: "#236132",
    W: "#ffffff", A: "#b8f2ff", a: "#5ec9f2", B: "#2c82c9"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const x0 = Math.max(1, bx0 - e), x1 = Math.min(N - 2, bx1 + e);
    const y0 = Math.max(1, by0 - e), y1 = Math.min(N - 2, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Draw one isometric hexagonal basalt column with crisp faceted sides & optional moss
  function hexCol(cx, topY, botY, r, moss, bright) {
    const h = r * 0.55;
    const p = [
      [cx - r, topY],
      [cx - r * 0.5, topY - h],
      [cx + r * 0.5, topY - h],
      [cx + r, topY],
      [cx + r * 0.5, topY + h],
      [cx - r * 0.5, topY + h]
    ];
    part(() => {
      // Three visible vertical basalt side facets
      poly([p[0], p[5], [p[5][0], botY + h], [p[0][0], botY]], (x, y) => {
        const crack = (y % 9 === 0 && (x + y) % 3 === 0) ? -1 : 0;
        return crack ? C.D : (y < topY + 6 ? C.t : C.M);
      });
      poly([p[5], p[4], [p[4][0], botY + h], [p[5][0], botY + h]], (x, y) => {
        const tex = ((x + y * 2) % 7 === 0) ? C.t : C.M;
        return y > botY ? C.D : tex;
      });
      poly([p[4], p[3], [p[3][0], botY], [p[4][0], botY + h]], (x, y) =>
        (y > botY - 4 || (x % 3 === 0 && y % 6 === 0)) ? C.D : C.m
      );
      // Faceted crisp vertical ridge highlights
      line(p[5][0], p[5][1], p[5][0], botY + h, C.t, 1);
      line(p[4][0], p[4][1], p[4][0], botY + h, C.D, 1);
      // Top hexagonal face
      poly(p, (x, y) => {
        const spec = ((x - cx) + (y - topY) * 2) < -2;
        if (bright && spec) return C.H;
        return spec ? C.T : C.t;
      });
      // Crisp beveled top highlight rim along NW edges
      line(p[0][0], p[0][1], p[1][0], p[1][1], C.H, 1);
      line(p[1][0], p[1][1], p[2][0], p[2][1], C.H, 1);
      line(p[0][0], p[0][1], p[5][0], p[5][1], C.H, 1);

      // Vivid irregular emerald moss cushion spilling over crevices!
      if (moss) {
        oval(cx - r * 0.28, topY + h * 0.72, r * 0.45, 1.8, (x, y) =>
          (y < topY + h * 0.55 ? C.G : C.g)
        );
        oval(cx + r * 0.18, topY + h * 0.68, r * 0.28, 1.4, (x, y) =>
          (y < topY + h * 0.55 ? C.g : C.E)
        );
        px(cx - r * 0.52, topY + h * 0.9 + 1, C.e);
        px(cx - r * 0.12, topY + h * 0.9 + 2, C.g);
        px(cx + r * 0.25, topY + h * 0.9 + 1, C.E);
        px(cx - r * 0.32, topY + h * 0.48, C.G);
      }
    }, C.K, 1);
  }

  // Painter's order (back-to-front) stepped basalt cliff columns (scaled to ~82% occupancy!)
  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const base = 56;

    // Back row (tall dramatic steps)
    hexCol(22, 15, base - 2, 8.2, true, true);
    hexCol(34, 19, base, 8.4, true, false);
    hexCol(14, 27, base - 1, 7.6, true, true);

    // Mid row stepping down diagonally
    hexCol(45, 27, base + 1, 8.1, true, false);
    hexCol(26, 31, base + 2, 8.4, true, true);
    hexCol(38, 36, base + 3, 8.4, false, true);

    // Front lower landing steps
    hexCol(16, 41, base + 1, 7.6, true, false);
    hexCol(51, 40, base + 1, 7.5, true, false);
    hexCol(29, 46, base + 3, 8.2, true, true);
    hexCol(42, 49, base + 3, 8.0, true, false);

    // Extra lush corner moss tufts nestled into rock step joints
    const tufts = [[20, 22], [30, 36], [42, 33], [26, 49], [46, 44]];
    tufts.forEach(q => {
      px(q[0], q[1], C.G);
      px(q[0] + 1, q[1], C.g);
      px(q[0], q[1] + 1, C.E);
    });

    // Animated glistening water droplets forming & dripping from mossy crevices!
    const drops = [
      [21, 23, 38, 0.0],
      [33, 28, 41, 0.35],
      [44, 34, 49, 0.68]
    ];
    drops.forEach(d => {
      const p = ((t / 48) + d[3]) % 1;
      if (p < 0.32) {
        // Swelling droplet hanging beneath moss edge
        const r = p > 0.16 ? 1.3 : 0.9;
        part(() => {
          oval(d[0], d[1] + 1, r, r, (x, y) => (y < d[1] + 1 ? C.W : C.A));
        }, C.B, 1);
      } else if (p < 0.78) {
        // Falling sparkling drop
        const fp = (p - 0.32) / 0.46;
        const dy = d[1] + 1 + fp * fp * (d[2] - d[1]);
        part(() => {
          px(d[0], dy - 1, C.a);
          px(d[0], dy, C.W);
          px(d[0], dy + 1, C.A);
        }, C.B, 1);
      } else {
        // Tiny splash glint on lower basalt step
        const sp = (p - 0.78) / 0.22;
        if (sp < 0.7) {
          part(() => {
            px(d[0] - 1 - sp * 1.5, d[2] - 1, C.W);
            px(d[0] + 1 + sp * 1.5, d[2] - 1, C.A);
          }, C.B, 1);
        }
      }
    });

    // Crisp sun-glint sparkles dancing across wet moss & edges!
    const gl = [
      [19, 17, 0.12], [29, 32, 0.45], [38, 36, 0.72], [28, 45, 0.9]
    ];
    gl.forEach(g => {
      const s = Math.sin(ph + g[2] * Math.PI * 2);
      if (s > 0.45) {
        part(() => {
          px(g[0], g[1], C.W);
          if (s > 0.78) {
            px(g[0] - 1, g[1], C.A); px(g[0] + 1, g[1], C.A);
            px(g[0], g[1] - 1, C.A); px(g[0], g[1] + 1, C.A);
          }
        }, C.B, 1);
      }
    });
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return basalt_column_steps_16bit;
}
]);
