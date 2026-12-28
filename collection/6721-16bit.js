window.pixelBatch("6721-16bit",[
function(){
const digital_pulse_oximeter_16bit = (() => {
  // パルスオキシメータ　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#161926"), w0: rgb("#aeb9cc"), w1: rgb("#dce4f0"), w2: rgb("#f6f9ff"), W: rgb("#ffffff"),
    b0: rgb("#1f4d8c"), b1: rgb("#3882d6"), b2: rgb("#7cc0ff"),
    sc0: rgb("#0f1728"), sc1: rgb("#1c2b44"),
    cy: rgb("#4cf0ff"), r0: rgb("#c82238"), r1: rgb("#ff5468"), r2: rgb("#ffa8b4"),
    g0: rgb("#4a5366"), g1: rgb("#7e8a9e")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rrect(x0, y0, w, h, r, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
      const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      if (dx * dx + dy * dy <= r * r + 0.3) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function heart(cx, cy, big) {
    const pts = big
      ? [[-2,-1],[-1,-2],[0,-1],[1,-2],[2,-1],[-2,0],[-1,0],[0,0],[1,0],[2,0],[-1,1],[0,1],[1,1],[0,2]]
      : [[-1,-1],[1,-1],[-1,0],[0,0],[1,0],[0,1]];
    for (const [dx, dy] of pts) px(cx + dx, cy + dy, dy < 0 ? P.r2 : P.r1);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    T = out;
    const bob = Math.round(Math.sin(f * Math.PI * 2 / N) * 0.6);
    const oy = bob;

    // Lower jaw clip hinge base
    rrect(12, 37 + oy, 44, 15, 6, P.K);
    rrect(14, 39 + oy, 40, 11, 4, (x, y) => y < 44 + oy ? P.b1 : P.b0);
    // Dark rubber finger cushion opening on right side
    rrect(13, 33 + oy, 42, 8, 2, P.K);
    rrect(15, 34 + oy, 38, 6, 1, P.g0);
    rrect(16, 35 + oy, 10, 4, 1, P.g1);

    // Upper rounded white-and-blue oximeter housing shell
    rrect(10, 16 + oy, 48, 22, 8, P.K);
    rrect(12, 18 + oy, 44, 18, 6, (x, y) => y < 22 + oy ? P.W : y > 32 + oy ? P.w0 : P.w2);
    // Blue accent trim band along upper casing
    rrect(12, 29 + oy, 44, 6, 2, (x, y) => x < 24 ? P.b2 : y > 33 + oy ? P.b0 : P.b1);

    // Crisp black OLED display screen bezel
    rrect(18, 20 + oy, 26, 12, 2, P.sc0);
    rrect(19, 21 + oy, 24, 10, 1, (x, y) => (y === 21 + oy ? P.sc1 : P.sc0));

    // Pulsing crimson heart icon on left of OLED screen
    const beat = (f % 16 < 5);
    heart(23, 25 + oy, beat);

    // Scrolling live cyan ECG waveform across right half of OLED!
    for (let i = 0; i < 15; i++) {
      const ph = ((i + Math.floor(f * 0.7)) % 15);
      let wy = 26;
      if (ph === 5) wy = 25;
      else if (ph === 6) wy = 22;
      else if (ph === 7) wy = 29;
      else if (ph === 8) wy = 24;
      else if (ph === 9) wy = 26;
      px(28 + i, wy + oy, (ph >= 5 && ph <= 8) ? P.W : P.cy);
    }

    // Round white power button on right side of housing
    rrect(47, 22 + oy, 6, 6, 3, P.b0);
    rrect(48, 23 + oy, 4, 4, 2, beat ? P.b2 : P.w2);
    px(49, 24 + oy, P.W);

    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return digital_pulse_oximeter_16bit;
},
function(){
const retro_blender_berry_16bit = (() => {
  // 苺のレトロミキサー　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#1d1f2e"), b0: rgb("#36648c"), b1: rgb("#5fa0cc"), b2: rgb("#9fd2f0"), b3: rgb("#d8f0fc"),
    g0: rgb("#6a8aa8"), g1: rgb("#b8d8f0"), g2: rgb("#e6f6ff"), W: rgb("#ffffff"),
    s0: rgb("#525c72"), s1: rgb("#9aa6bc"), s2: rgb("#dce4f0"),
    m0: rgb("#d6748e"), m1: rgb("#f7a8be"), m2: rgb("#ffd6e2"),
    r0: rgb("#8c162c"), r1: rgb("#e03048"), r2: rgb("#ff7882"), lf: rgb("#42994a")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const hum = (f % 4 < 2) ? 0 : 1; // cute blending vibration!
    const buf = new Uint32Array(S * S);
    T = buf;

    // Right side glass pitcher handle
    ell(49, 28, 5.2, 10.5, (u, v) => u * u + v * v < 0.34 ? 0 : u < 0 ? P.g2 : P.g0);

    // Tall tapered clear glass pitcher body filled with swirling strawberry milk!
    for (let y = 15; y <= 41; y++) {
      const hw = 10.5 + (41 - y) * 0.14;
      for (let x = Math.floor(33 - hw); x <= Math.ceil(33 + hw); x++) {
        const u = (x - 33) / hw;
        const swirl = Math.sin(u * 3.5 + a * 6) * 2.2;
        if (y < 23 + swirl) {
          px(x, y, Math.abs(u) > 0.78 ? P.g1 : P.g2);
        } else {
          const ribbon = Math.sin(y * 0.45 + u * 2.2 - a * 8) > 0.35;
          px(x, y, ribbon ? P.m2 : Math.abs(u) > 0.55 ? P.m0 : P.m1);
        }
      }
    }
    // Tumbling bright red strawberries spinning inside vortex!
    for (let i = 0; i < 3; i++) {
      const ph = a * 4 + i * Math.PI * 2 / 3;
      const sx = 33 + Math.sin(ph) * 7.2;
      const sy = 31 + Math.cos(ph * 2) * 4.2;
      ell(sx, sy, 2.8, 3.0, (u, v) => u + v < -0.2 ? P.r2 : u + v < 0.4 ? P.r1 : P.r0);
      px(sx, sy - 2.6, P.lf);
      px(sx - 1, sy, P.W); // tiny seed highlight
    }
    // Glass highlight vertical streaks & rim collar
    for (let y = 16; y <= 40; y++) {
      const hw = 10.5 + (41 - y) * 0.14;
      px(33 - hw, y, P.g0); px(33 + hw, y, P.g0);
      if (y > 18 && y < 38) { px(33 - hw + 2, y, P.W); px(33 - hw + 3, y, P.g2); }
    }
    // Metal blade collar at base of glass jar
    rect(22, 40, 22, 3, P.s1); rect(22, 40, 22, 1, P.s2);

    // Rounded retro sky-blue lid cap
    ell(33, 14, 14.5, 3.2, (u, v) => v < 0 ? P.b3 : P.b1);
    rect(21, 11, 24, 3, P.b2);
    rect(21, 11, 14, 1, P.b3);
    ell(33, 9.5, 4.2, 2.2, P.b2);
    px(32, 9, P.W);

    // Chunky pastel-blue retro motor base with chrome toggle buttons!
    for (let y = 43; y <= 57; y++) {
      const t = (y - 43) / 14;
      const hw = 11.5 + t * 5.2;
      for (let x = Math.floor(33 - hw); x <= Math.ceil(33 + hw); x++) {
        const u = (x - 33) / hw;
        px(x, y, y < 45 ? P.b3 : y > 55 ? P.b0 : u < -0.35 ? P.b3 : u < 0.25 ? P.b2 : u < 0.7 ? P.b1 : P.b0);
      }
    }
    // Rubber feet
    rect(19, 57, 4, 2, P.s0); rect(43, 57, 4, 2, P.s0);
    // Chrome switch plate & retro round dial
    rect(25, 47, 16, 7, P.s1);
    rect(26, 48, 14, 5, P.s2);
    rect(27, 49, 3, 3, P.r1); // red start button
    rect(32, 49, 2, 3, P.s0);
    rect(36, 49, 2, 3, P.s0);

    T = out;
    rim(buf, P.K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const sx = x + (y < 43 ? (hum ? 0 : 0) : 0);
        const c = buf[y * S + sx];
        if (c) out[y * S + x] = c;
      }
    }
    // Tiny cute vibration motion ticks alongside lid on hum frames
    if (hum) {
      px(16, 14, P.b2); px(50, 14, P.b2);
      px(17, 22, P.g1); px(49, 22, P.g1);
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return retro_blender_berry_16bit;
},
function(){
const pastel_sticky_note_pad_16bit = (() => {
  // めくれる付箋ブロック　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#2a1e28"),
    b0: rgb("#5c94c8"), b1: rgb("#9bd0fa"),
    p0: rgb("#cf7494"), p1: rgb("#ffb8d0"),
    y0: rgb("#c99818"), y1: rgb("#f8d246"), y2: rgb("#ffeb84"), y3: rgb("#fff7c4"),
    ln: rgb("#d8b638")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function poly(pts, c) {
    let y0 = 99, y1 = -99;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const peel = 4 + Math.pow(0.5 - 0.5 * Math.cos(a), 0.8) * 11;
    const buf = new Uint32Array(S * S);
    T = buf;

    // Stacked pastel sticky note block (sky blue base -> baby pink mid -> butter yellow top)
    // Sky-blue bottom block thickness
    poly([[12, 46], [56, 46], [56, 56], [12, 56]], P.b1);
    for (let y = 47; y <= 55; y += 2) for (let x = 12; x <= 56; x++) px(x, y, P.b0);
    // Baby-pink middle block thickness
    poly([[12, 34], [56, 34], [56, 46], [12, 46]], P.p1);
    for (let y = 35; y <= 45; y += 2) for (let x = 12; x <= 56; x++) px(x, y, P.p0);

    // Top yellow stack side lip exposed underneath peeling corner!
    poly([[12, 24], [56, 24], [56, 34], [12, 34]], P.y1);
    for (let y = 25; y <= 33; y += 2) for (let x = 12; x <= 56; x++) px(x, y, P.y0);

    // Next fresh yellow sheet revealed under the curled top corner!
    poly([[12, 14], [56, 14], [56, 24], [12, 24]], P.y1);

    // Main top sheet body with lower-right corner folded/peeling upward!
    const fx = 56 - peel;
    const fy = 24;
    const rx = 56;
    const ry = 24 - peel * 0.9;
    // Soft underside shadow beneath peeling flap
    poly([[fx - 2, fy], [56, ry + 1], [56, fy]], P.p0);
    // Top sheet clipped by fold line
    poly([[12, 14], [56, 14], [rx, ry], [fx, fy], [12, 24]], P.y2);
    // Subtle lighter adhesive top band
    poly([[12, 14], [56, 14], [56, 17], [12, 17]], P.y3);
    // Delicate note lines printed softly on flat surface
    for (const ly of [18, 21]) {
      for (let x = 17; x <= 44; x++) px(x, ly, P.ln);
    }
    // Better visible upper-right card height (tilt front face so top face is big & readable!)
    buf.fill(0);
    // Reset to crisp tall 3/4 view so yellow top sheet dominates cleanly:
    // Blue bottom layer (4 sheets)
    poly([[11, 46], [56, 46], [56, 56], [11, 56]], P.b0);
    poly([[11, 46], [56, 46], [56, 48], [11, 48]], P.b1);
    for (let x = 11; x <= 56; x++) { px(x, 51, P.b1); px(x, 54, P.b1); }
    // Pink middle layer (4 sheets)
    poly([[11, 37], [56, 37], [56, 46], [11, 46]], P.p0);
    poly([[11, 37], [56, 37], [56, 39], [11, 39]], P.p1);
    for (let x = 11; x <= 56; x++) { px(x, 42, P.p1); px(x, 44, P.p1); }
    // Lower yellow layer revealed behind curl
    poly([[11, 13], [56, 13], [56, 37], [11, 37]], P.y1);
    // Main top yellow sheet peeling smoothly upward from bottom-right corner!
    const pxF = 56 - peel;
    const pyF = 37;
    const pxR = 56;
    const pyR = 37 - peel * 0.92;
    // Shadow cast on pink-tinted under-sheet
    poly([[pxF - 2, pyF], [pxR, pyR], [pxR, pyF]], P.y0);
    // Flat yellow sheet face
    poly([[11, 13], [56, 13], [pxR, pyR], [pxF, pyF], [11, 37]], P.y2);
    poly([[11, 13], [56, 13], [56, 18], [11, 18]], P.y3);
    // Cute ruled note lines
    for (const ly of [22, 27, 32]) {
      for (let x = 16; x <= Math.min(48, pxF - 1 + (37 - ly)); x++) px(x, ly, P.ln);
    }
    // Curled-up flap triangle showing bright cream back side!
    const curlX = pxF + peel * 0.16;
    const curlY = pyR - peel * 0.18;
    poly([[pxF, pyF], [pxR, pyR], [curlX, curlY]], P.y3);
    // Crisp dark edge along fold crease
    const n = Math.ceil(peel * 2);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      px(pxF + (pxR - pxF) * t, pyF + (pyR - pyF) * t, P.y0);
    }
    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return pastel_sticky_note_pad_16bit;
},
function(){
const round_pouf_ottoman_16bit = (() => {
  // 編み込みニットの丸オットマン　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#2b1c12"), m0: rgb("#6e4210"), m1: rgb("#a66a1c"), m2: rgb("#d89c2e"),
    m3: rgb("#f5c852"), m4: rgb("#ffeba0"), sh: rgb("#a2acc0")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    // Gentle cozy cushion squish & plush rebound!
    const a = f * Math.PI * 2 / N;
    const sq = Math.pow(0.5 - 0.5 * Math.cos(a * 2), 1.4);
    const rx = 24 + sq * 2.5;
    const ry = 17.5 - sq * 2.2;
    const cy = 37 + sq * 2.0;

    // Ground cast shadow directly under rounded pouf
    ell(34, 54, rx - 1, 3.8, (u, v) => ((Math.round(u * 18) + Math.round(v * 4)) & 1) === 0 ? P.sh : 0);

    const buf = new Uint32Array(S * S);
    T = buf;
    ell(34, cy, rx, ry, (u, v) => {
      // Chunky cable-knit yarn braids converging toward top center button!
      const ang = Math.atan2(v + 0.35, u);
      const rad = Math.hypot(u, v + 0.35);
      const ribs = Math.sin(ang * 10 + (v > 0 ? v * 2 : 0));
      const braid = Math.sin(rad * 26 + (ribs > 0 ? 1.5 : 0));
      let s = 0.54 - 0.3 * u - 0.38 * v;
      if (ribs < -0.45) s -= 0.24;
      else if (ribs > 0.45) s += 0.12;
      if (braid < -0.5) s -= 0.15;
      else if (braid > 0.55) s += 0.1;
      if (v > 0.65) s -= 0.22;
      return s < 0.22 ? P.m0 : s < 0.45 ? P.m1 : s < 0.68 ? P.m2 : s < 0.88 ? P.m3 : P.m4;
    });
    // Tucked center crown button dimple on top surface
    ell(34, cy - ry * 0.42, 3.6, 2.0, P.m0);
    ell(34, cy - ry * 0.45, 2.0, 1.0, P.m2);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return round_pouf_ottoman_16bit;
},
function(){
const glass_alcohol_burner_16bit = (() => {
  // アルコールランプ　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#1d1e2b"), g0: rgb("#547d9e"), g1: rgb("#9bc8e6"), g2: rgb("#dbf2ff"), W: rgb("#ffffff"),
    l0: rgb("#2a6ca6"), l1: rgb("#54a8e0"), l2: rgb("#a0dcff"),
    s0: rgb("#4c566a"), s1: rgb("#8a9ab3"), s2: rgb("#d0dce8"),
    f0: rgb("#2458d6"), f1: rgb("#5ca8ff"), f2: rgb("#f07c20"), f3: rgb("#ffcc38"), f4: rgb("#fff8b0"),
    wk: rgb("#e6dac0")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  // Bake static glass alcohol burner flask & silver collar
  const base = new Uint32Array(S * S);
  T = base;
  // Wide rounded glass base dome
  for (let y = 31; y <= 55; y++) {
    const t = (y - 31) / 24;
    const hw = 10 + Math.sin(Math.pow(t, 0.72) * Math.PI * 0.65) * 11.5;
    for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
      const u = (x - 34) / hw;
      if (y > 53) px(x, y, P.g0);
      else if (Math.abs(u) > 0.86) px(x, y, u < 0 ? P.g2 : P.g0);
      else if (y >= 41) {
        const s = (y - 41) / 12;
        px(x, y, y === 41 ? P.W : s > 0.7 ? P.l0 : Math.abs(u) > 0.5 ? P.l1 : P.l2);
      } else {
        px(x, y, u < -0.3 ? P.g2 : P.g1);
      }
    }
  }
  // Submerged white braided wick dropping down into fuel
  for (let y = 32; y <= 50; y++) {
    const wx = 34 + Math.sin(y * 0.25) * 1.4;
    px(wx, y, P.wk); px(wx + 1, y, P.g1);
  }
  // Crisp glass specular streak left side
  for (let y = 35; y <= 50; y++) {
    const t = (y - 31) / 24;
    const hw = 10 + Math.sin(Math.pow(t, 0.72) * Math.PI * 0.65) * 11.5;
    px(34 - hw + 3, y, P.W);
  }
  // Silver metallic neck ferrule & wick tube
  rect(25, 27, 18, 5, P.s1);
  rect(25, 27, 5, 5, P.s2);
  rect(39, 27, 4, 5, P.s0);
  rect(30, 23, 8, 5, P.s1);
  rect(30, 23, 3, 5, P.s2);
  rect(36, 23, 2, 5, P.s0);
  // Exposed white cotton wick tip
  rect(33, 20, 2, 4, P.wk);
  // Subtle rounded bottom shadow edge
  ell(34, 56, 17, 2.2, P.g0);
  rim(base, P.K);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.set(base);
    T = out;
    const a = f * Math.PI * 2 / N;
    const sw1 = Math.sin(a * 4) * 1.4;
    const sw2 = Math.cos(a * 6) * 0.9;
    const h = 11.5 + Math.sin(a * 4) * 1.8;

    // Gentle glowing blue-and-amber spirit flame swaying cleanly above wick!
    const flame = new Uint32Array(S * S);
    T = flame;
    for (let k = 0; k <= h; k += 0.4) {
      const t = k / h;
      const hw = 4.6 * Math.sin(Math.pow(t, 0.55) * Math.PI) * (1 - t * 0.25);
      const fx = 34 + sw1 * t * t + sw2 * t;
      const fy = 22 - k;
      for (let u = -hw; u <= hw; u += 0.4) {
        const n = Math.abs(u) / Math.max(0.5, hw);
        let c;
        if (t < 0.38) c = n < 0.5 ? P.f1 : P.f0;
        else if (t < 0.65) c = n < 0.45 ? P.f4 : n < 0.78 ? P.f3 : P.f2;
        else c = n < 0.5 ? P.f3 : P.f2;
        px(fx + u, fy, c);
      }
    }
    T = out;
    rim(flame, P.f0);
    for (let i = 0; i < S * S; i++) if (flame[i]) out[i] = flame[i];
    // Tiny inner white flame core
    px(34, 18, P.W); px(34, 19, P.f1);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return glass_alcohol_burner_16bit;
},
function(){
const handheld_walkie_talkie_16bit = (() => {
  // 携帯トランシーバー　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#141520"), b0: rgb("#232736"), b1: rgb("#3b4156"), b2: rgb("#5c647e"),
    y0: rgb("#9c6812"), y1: rgb("#e6a824"), y2: rgb("#ffe058"),
    sc0: rgb("#16282a"), sc1: rgb("#387872"), g0: rgb("#22783c"), g1: rgb("#52eb74"),
    cy: rgb("#70e4ff"), W: rgb("#ffffff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x0, y0, w, h, r, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
      const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      if (dx * dx + dy * dy <= r * r + 0.3) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    T = out;
    const ledOn = (f % 16) < 8;

    // Stubby rugged rubber antenna top-left
    rrect(21, 9, 6, 15, 2, P.K);
    rect(23, 10, 2, 13, P.b2);
    px(23, 10, P.y1);

    // Side PTT push-to-talk rubber button
    rrect(16, 28, 5, 10, 2, P.K);
    rect(17, 29, 3, 8, P.y1);

    // Top rotary volume knob
    rrect(36, 17, 8, 7, 2, P.K);
    rect(38, 19, 4, 4, P.b2);

    // Main rugged black-and-yellow transceiver body
    rrect(19, 22, 26, 36, 5, P.K);
    rrect(21, 24, 22, 32, 4, (x, y) => x < 25 ? P.b2 : x > 38 ? P.b0 : P.b1);
    // Yellow protective rubber grip bumpers wrapping both sides
    rect(21, 28, 3, 24, P.y1); rect(21, 28, 1, 24, P.y2);
    rect(40, 28, 3, 24, P.y0); rect(40, 28, 1, 24, P.y1);

    // Top glowing green receive status LED lamp
    rrect(31, 25, 4, 4, 1, P.K);
    rect(32, 26, 2, 2, ledOn ? P.g1 : P.g0);
    if (ledOn) px(32, 26, P.W);

    // Mini monochrome LCD readout panel
    rrect(25, 31, 14, 7, 1, P.sc0);
    rect(26, 32, 12, 5, P.sc1);
    // Signal bar ticks on LCD
    rect(28, 35, 1, 1, P.W); rect(30, 34, 1, 2, P.W); rect(32, 33, 1, 3, P.W);

    // Horizontal perforated speaker grille slats
    for (let k = 0; k < 5; k++) {
      rect(26, 41 + k * 3, 12, 1, P.K);
      rect(26, 42 + k * 3, 12, 1, P.b2);
    }

    // Expanding cyan signal arcs pulsing outward from antenna tip!
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      if (u > 0.85) continue;
      const r = 4 + u * 16;
      for (let a = -0.7; a <= 0.7; a += 0.14) {
        const sx = Math.round(24 + Math.cos(a) * r);
        const sy = Math.round(13 + Math.sin(a) * r * 0.85);
        if (sx >= 28 && sx <= 58 && sy >= 5 && sy <= 24) {
          px(sx, sy, u < 0.45 ? P.W : P.cy);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return handheld_walkie_talkie_16bit;
},
function(){
const lavender_hills_sunset_16bit = (() => {
  // 夕焼けの紫ラベンダー畑（背景）　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#251636"),
    s0: rgb("#54286e"), s1: rgb("#a63c72"), s2: rgb("#e66a58"), s3: rgb("#ffaa54"), s4: rgb("#ffe894"),
    h0: rgb("#422460"), h1: rgb("#633482"),
    l0: rgb("#482370"), l1: rgb("#6e39a4"), l2: rgb("#9e62d6"), l3: rgb("#cea0f8"),
    g0: rgb("#2d4e38"), g1: rgb("#4c7d48")
  };
  const inside = (x, y) => {
    const dx = Math.max(12 - x, x - 55, 0), dy = Math.max(12 - y, y - 55, 0);
    return dx * dx + dy * dy <= 42;
  };
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S && inside(x, y)) out[y * S + x] = c;
  }
  // Bake static sky, glowing setting sun & distant hills
  const base = new Uint32Array(S * S);
  for (let y = 5; y <= 62; y++) for (let x = 5; x <= 62; x++) {
    if (!inside(x, y)) continue;
    const u = (y - 5) / 31;
    const d = ((x & 1) ^ (y & 1)) * 0.08;
    const v = u + d;
    base[y * S + x] = v < 0.28 ? P.s0 : v < 0.52 ? P.s1 : v < 0.76 ? P.s2 : v < 0.94 ? P.s3 : P.s4;
  }
  // Glowing low setting sun peeking behind hills
  for (let y = 20; y <= 38; y++) for (let x = 24; x <= 44; x++) {
    if (!inside(x, y)) continue;
    if (Math.hypot(x - 34, y - 31) < 8.5) base[y * S + x] = y < 30 ? P.s4 : P.s3;
  }
  // Distant violet silhouette hills
  for (let x = 5; x <= 62; x++) {
    const hy1 = Math.round(33 + Math.sin(x * 0.09 + 0.4) * 3.5);
    const hy2 = Math.round(37 + Math.sin(x * 0.11 + 2.8) * 3.0);
    for (let y = hy1; y <= 44; y++) if (inside(x, y)) base[y * S + x] = P.h1;
    for (let y = hy2; y <= 48; y++) if (inside(x, y)) base[y * S + x] = P.h0;
  }
  // Crisp frame border
  const add = [];
  for (let y = 4; y < S - 4; y++) for (let x = 4; x < S - 4; x++) {
    const i = y * S + x;
    if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) add.push(i);
  }
  for (const i of add) base[i] = P.K;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.set(base);
    const a = f * Math.PI * 2 / N;
    // Perspective sweeping lavender field rows rippling in evening breeze!
    for (let y = 39; y <= 62; y++) {
      for (let x = 5; x <= 62; x++) {
        if (!inside(x, y)) continue;
        const depth = (y - 38) / 24;
        const fan = (x - 34) / (6 + depth * 22);
        const wave = Math.sin(depth * 9 - a * 2 + fan * 1.4) * 0.15;
        const rowPos = ((fan * 2.4 + wave) % 1 + 1) % 1;
        let c;
        if (rowPos < 0.22) c = depth > 0.5 ? P.g0 : P.g1;
        else if (rowPos < 0.36) c = P.l0;
        else if (rowPos < 0.62) c = P.l1;
        else if (rowPos < 0.84) c = P.l2;
        else c = P.l3;
        out[y * S + x] = c;
      }
    }
    // Foreground swaying lavender flower spikes catching golden sunset rim!
    for (let i = 0; i < 14; i++) {
      const bx = 8 + i * 4;
      const sw = Math.round(Math.sin(a * 2 + i * 0.55) * 1.8);
      for (let k = 0; k < 8; k++) {
        const y = 61 - k;
        const x = bx + Math.round(sw * k / 8);
        if (k < 3) px(x, y, P.g1);
        else { px(x, y, k > 5 ? P.l3 : P.l2); px(x + 1, y, P.l1); }
      }
    }
    // Re-stamp frame border cleanly
    for (const i of add) out[i] = P.K;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return lavender_hills_sunset_16bit;
},
function(){
const ice_floe_drift_tile_16bit = (() => {
  // 青い海を漂う流氷ブロック　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#162038"), w0: rgb("#144682"), w1: rgb("#206ec4"), w2: rgb("#4aa8f0"), w3: rgb("#a0e6ff"),
    i0: rgb("#4c98c9"), i1: rgb("#82cbf0"), i2: rgb("#c8f0ff"), W: rgb("#f8fdff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function poly(pts, c) {
    let y0 = 99, y1 = -99;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(a * 2) * 1.8);

    // Cold blue arctic water tile base beneath drifting floe
    const water = new Uint32Array(S * S);
    T = water;
    for (let y = 36; y <= 55; y++) {
      const u = (y - 45.5) / 10;
      const hw = 25.5 * Math.sqrt(Math.max(0.08, 1 - u * u * 0.72));
      for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
        const rip = Math.sin(x * 0.34 + a * 2 + y * 0.35) > 0.48;
        px(x, y, y < 40 ? (rip ? P.w3 : P.w2) : y < 49 ? (rip ? P.w2 : P.w1) : P.w0);
      }
    }
    rim(water, P.K);
    for (let i = 0; i < S * S; i++) if (water[i]) out[i] = water[i];

    // Thick rounded white drifting glacier floe slab with faceted aqua cross-section!
    const floe = new Uint32Array(S * S);
    T = floe;
    const oy = bob;
    // Submerged cyan-blue ice block sides
    poly([[12, 31 + oy], [32, 43 + oy], [56, 33 + oy], [54, 41 + oy], [32, 50 + oy], [13, 39 + oy]], P.i0);
    poly([[12, 31 + oy], [32, 43 + oy], [32, 50 + oy], [13, 39 + oy]], P.i1);
    // Faceted translucent ice cracks on vertical slab side
    for (const [cx, cy] of [[22, 40], [42, 42], [48, 39]]) {
      px(cx, cy + oy, P.i2); px(cx + 1, cy + 1 + oy, P.i2);
    }
    // Thick crisp snowy white rounded top plateau
    poly([[13, 27 + oy], [26, 17 + oy], [47, 19 + oy], [56, 29 + oy], [46, 38 + oy], [24, 39 + oy]], P.W);
    poly([[24, 39 + oy], [46, 38 + oy], [56, 29 + oy], [56, 33 + oy], [45, 42 + oy], [23, 42 + oy]], P.i2);
    // Subtle carved snowdrift contour on upper floe surface
    poly([[20, 27 + oy], [31, 21 + oy], [42, 24 + oy], [34, 31 + oy]], P.i2);
    poly([[22, 27 + oy], [31, 22 + oy], [37, 25 + oy], [31, 29 + oy]], P.W);

    T = out;
    rim(floe, P.K);
    for (let i = 0; i < S * S; i++) if (floe[i]) out[i] = floe[i];

    // Sparkling white foam crest hugging waterline edge & ice glints!
    for (let x = 15; x <= 53; x++) {
      if ((x + Math.floor(f / 3)) % 5 < 2) {
        const wy = Math.round(45 + Math.sin(x * 0.25 + a * 2) * 1.2);
        px(x, wy, P.W);
      }
    }
    const sp = f % 24;
    if (sp < 8) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][sp];
      const gx = 28, gy = 22 + oy;
      if (r > 0) {
        px(gx, gy, P.W);
        for (let k = 1; k <= r; k++) {
          px(gx - k, gy, P.i2); px(gx + k, gy, P.i2); px(gx, gy - k, P.i2); px(gx, gy + k, P.i2);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ice_floe_drift_tile_16bit;
},
function(){
const plaid_wool_scarf_knot_16bit = (() => {
  // タータンチェックのマフラー　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#241418"), r0: rgb("#6e1420"), r1: rgb("#b82430"), r2: rgb("#e64648"), r3: rgb("#ff8a7a"),
    g0: rgb("#163d28"), g1: rgb("#266a42"), y1: rgb("#f0ca54")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function tartan(x, y, shade) {
    const gx = ((x % 10) + 10) % 10;
    const gy = ((y % 10) + 10) % 10;
    const vx = gx < 3, vy = gy < 3;
    const lineX = gx === 5, lineY = gy === 5;
    if (lineX || lineY) return P.y1;
    if (vx && vy) return shade < 0 ? P.g0 : P.g1;
    if (vx || vy) return shade < 0 ? P.r0 : P.g1;
    return shade < 0 ? P.r0 : shade > 0 ? P.r2 : P.r1;
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const sw = Math.sin(a) * 3.0;
    const buf = new Uint32Array(S * S);
    T = buf;

    // Two dangling tartan scarf tails fluttering smoothly in winter wind!
    // Left shorter tail (behind)
    for (let y = 29; y <= 50; y++) {
      const t = (y - 29) / 21;
      const sx = 24 - t * 3 + sw * t * 0.9;
      for (let x = Math.floor(sx - 5.2); x <= Math.ceil(sx + 5.2); x++) {
        px(x, y, tartan(x - Math.round(sw * t), y, t > 0.7 ? -1 : 0));
      }
    }
    for (let i = -4; i <= 4; i += 2) {
      const fx = 21 + sw * 0.9 + i;
      for (let k = 0; k < 5; k++) px(fx + sw * 0.1 * k, 51 + k, i % 4 === 0 ? P.y1 : P.r0);
    }
    // Right longer tail (in front)
    for (let y = 28; y <= 52; y++) {
      const t = (y - 28) / 24;
      const sx = 39 + t * 5 + sw * t * 1.1;
      for (let x = Math.floor(sx - 5.8); x <= Math.ceil(sx + 5.8); x++) {
        px(x, y, tartan(x - Math.round(sw * t), y, x < sx - 2 ? 1 : 0));
      }
    }
    for (let i = -5; i <= 5; i += 2) {
      const fx = 44 + sw * 1.1 + i;
      for (let k = 0; k < 6; k++) px(fx + sw * 0.12 * k, 53 + k, i === 0 ? P.y1 : P.r1);
    }

    // Thick cozy wrapped neck collar ring
    ell(34, 21, 21, 10.5, (x, y, u, v) => {
      if (u * u + (v + 0.1) * (v + 0.1) < 0.28) return 0; // soft inner neck hole
      return tartan(x, y, v < -0.3 ? 1 : v > 0.45 ? -1 : 0);
    });
    // Plump center tartan knot overlapping tails
    ell(32, 30, 8.2, 6.2, (x, y, u, v) => tartan(x, y, v < -0.25 ? 1 : v > 0.45 ? -1 : 0));

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return plaid_wool_scarf_knot_16bit;
},
function(){
const mint_mojito_tall_glass_16bit = (() => {
  // ミント葉の爽やかモヒート　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#162228"), g0: rgb("#528098"), g1: rgb("#9bcde4"), g2: rgb("#dbf4ff"), W: rgb("#ffffff"),
    l0: rgb("#206a32"), l1: rgb("#3ca844"), l2: rgb("#7ee058"), l3: rgb("#c8ffa4"),
    aq0: rgb("#38a89c"), aq1: rgb("#7fe0cf"), aq2: rgb("#ccf8ee"),
    st0: rgb("#1d4f48"), st1: rgb("#368a7c")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function poly(pts, c) {
    let y0 = 99, y1 = -99;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function leaf(cx, cy, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let u = -len; u <= len; u += 0.5) {
      const t = (u + len) / (2 * len);
      const w = wid * Math.sin(t * Math.PI);
      for (let v = -w; v <= w; v += 0.5) {
        const x = cx + u * ca - v * sa, y = cy + u * sa + v * ca;
        px(x, y, Math.abs(v) < 0.6 ? P.l3 : v < 0 ? P.l2 : P.l1);
      }
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  const bubbles = [[27, 0], [32, 8], [38, 16], [29, 24], [35, 32], [40, 40], [33, 20], [30, 36]];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const sw = Math.sin(a * 2) * 0.05;
    const buf = new Uint32Array(S * S);
    T = buf;

    // Dark green drinking straw angled up-right
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      ell(38 + t * 8, 31 - t * 22, 1.5, 1.5, i % 2 ? P.st1 : P.st0);
    }

    // Lush mint sprig poking crisp leaves above glass rim!
    leaf(26, 17, -2.1 + sw, 6.2, 3.0);
    leaf(32, 15, -1.2 + sw, 6.5, 3.2);
    leaf(37, 19, -0.5 + sw, 5.5, 2.8);

    // Tall sleek straight highball clear glass filled with mojito & crushed ice!
    for (let y = 20; y <= 58; y++) {
      for (let x = 22; x <= 46; x++) {
        const u = (x - 34) / 12;
        if (y < 24) px(x, y, Math.abs(u) > 0.85 ? P.g1 : P.g2);
        else if (y > 54) px(x, y, y > 56 ? P.g0 : P.W);
        else {
          const s = (y - 24) / 30;
          px(x, y, s > 0.78 ? P.aq0 : Math.abs(u) > 0.6 ? P.aq1 : P.aq2);
        }
      }
    }
    // Crushed translucent ice cubes & muddled lime wedge inside
    poly([[25, 38], [33, 36], [35, 44], [26, 46]], P.W);
    poly([[34, 42], [43, 40], [42, 48], [35, 49]], P.g2);
    poly([[27, 29], [36, 27], [38, 34], [29, 36]], P.g2);
    // Submerged bright green lime wedge & muddled mint leaves
    ell(38, 49, 6.2, 3.8, (u, v) => v < 0 ? P.l2 : P.l1);
    ell(38, 49, 4.6, 2.5, P.l3);
    leaf(29, 44, -0.8, 5.0, 2.4);
    leaf(37, 36, 0.5, 4.5, 2.2);

    // Crisp rim lime wheel garnish on left rim
    ell(21, 22, 6.5, 6.5, P.l1);
    ell(21, 22, 5.2, 5.2, P.W);
    ell(21, 22, 4.2, 4.2, (u, v) => Math.abs(Math.sin(Math.atan2(v, u) * 4)) < 0.22 ? P.W : P.l2);

    // Sparkly rising soda bubbles!
    for (const [bx, ph] of bubbles) {
      const u = ((f + ph) % 48) / 48;
      const by = 52 - u * 27;
      if (by > 25) px(bx + Math.sin(u * Math.PI * 3 + ph) * 1.2, by, P.W);
    }
    // Vertical glass wall highlight streaks & clean rim lip
    for (let y = 21; y <= 56; y++) {
      px(22, y, P.g0); px(46, y, P.g0);
      if (y > 26 && y < 53) { px(24, y, P.W); px(25, y, P.g2); }
    }
    ell(34, 20.5, 12.2, 2.4, (u, v) => Math.hypot(u, v) > 0.72 ? P.W : 0);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return mint_mojito_tall_glass_16bit;
}
]);
