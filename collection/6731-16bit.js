window.pixelBatch("6731-16bit",[
function(){
const painted_nesting_doll_16bit = (() => {
  // 花柄のマトリョーシカ　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#241418"), r0: rgb("#7d1422"), r1: rgb("#c42632"), r2: rgb("#ee4c4e"), r3: rgb("#ff8a82"),
    y0: rgb("#a87018"), y1: rgb("#f0bd38"), y2: rgb("#fff096"),
    t0: rgb("#165962"), t1: rgb("#2c96a4"), t2: rgb("#72d4de"),
    s0: rgb("#e0aa8c"), s1: rgb("#ffd9be"), s2: rgb("#fff0e2"),
    p1: rgb("#ff8aa8"), g1: rgb("#42994a"), W: rgb("#ffffff"), w0: rgb("#d8b68c")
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
    const a = f * Math.PI * 2 / N;
    const open = Math.pow(0.5 - 0.5 * Math.cos(a), 0.72);
    const lift = Math.round(open * 13);

    const buf = new Uint32Array(S * S);
    T = buf;

    // Cute tiny teal sister doll peeking up inside the hollow lower shell!
    const sy = 40 - Math.round(open * 9);
    ell(34, sy + 6, 8.2, 8.0, (u, v) => u < -0.2 ? P.t2 : u > 0.4 ? P.t0 : P.t1);
    ell(34, sy - 2, 6.2, 5.8, (u, v) => v < -0.15 ? P.t2 : P.s1);
    ell(34, sy - 1, 4.2, 3.8, P.s1);
    px(32, sy - 1, P.K); px(36, sy - 1, P.K); px(31, sy + 1, P.p1); px(37, sy + 1, P.p1);
    px(34, sy + 1, P.r1);

    // Lower wooden red floral matryoshka shell
    for (let y = 39; y <= 58; y++) {
      const t = (y - 39) / 19;
      const hw = 16.5 * Math.sin(Math.pow(0.45 + t * 0.55, 0.85) * Math.PI * 0.88);
      for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
        const u = (x - 34) / Math.max(1, hw);
        let c = u < -0.35 ? P.r3 : u < 0.25 ? P.r2 : u < 0.65 ? P.r1 : P.r0;
        if (Math.abs(u) < 0.6 && y > 41 && y < 56) c = u < -0.1 ? P.y2 : P.y1;
        if (y === 39) c = P.w0; // exposed pale wood rim seam
        px(x, y, c);
      }
    }
    // Painted folk daisy blossoms on yellow apron
    for (const [fx, fy, col] of [[34, 48, P.r2], [28, 52, P.p1], [40, 52, P.p1]]) {
      px(fx - 1, fy, col); px(fx + 1, fy, col); px(fx, fy - 1, col); px(fx, fy + 1, col); px(fx, fy, P.W);
      px(fx - 2, fy + 1, P.g1); px(fx + 2, fy + 1, P.g1);
    }

    // Upper painted wooden matryoshka half lifting cleanly upward!
    const uy = 39 - lift;
    for (let y = uy - 21; y <= uy; y++) {
      const t = (y - (uy - 21)) / 21;
      const hw = t < 0.52 ? 11.2 * Math.sin((t / 0.52) * Math.PI * 0.5 + 0.05) : 11.2 + (t - 0.52) * 11;
      for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
        const u = (x - 34) / Math.max(1, hw);
        let c = u < -0.35 ? P.r3 : u < 0.25 ? P.r2 : u < 0.65 ? P.r1 : P.r0;
        if (y === uy) c = P.w0;
        px(x, y, c);
      }
    }
    // Sweet painted doll face framed by golden headscarf trim
    ell(34, uy - 10, 7.6, 6.6, (u, v) => v < -0.35 ? P.y1 : u < -0.2 ? P.s2 : P.s1);
    ell(34, uy - 14.5, 6.2, 2.2, P.y1);
    px(31, uy - 10, P.K); px(37, uy - 10, P.K);
    px(29, uy - 8, P.p1); px(39, uy - 8, P.p1);
    px(33, uy - 7, P.r1); px(34, uy - 7, P.r2); px(35, uy - 7, P.r1);
    // Knot bow of red kerchief under chin
    ell(34, uy - 3, 3.2, 1.8, P.y2);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return painted_nesting_doll_16bit;
},
function(){
const brass_wall_sconce_lamp_16bit = (() => {
  // 真鍮の壁掛け燭台ランプ　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#241914"), b0: rgb("#634012"), b1: rgb("#a47220"), b2: rgb("#dca83c"), b3: rgb("#ffe682"),
    g0: rgb("#c4b290"), g1: rgb("#f0dfbc"), g2: rgb("#fff4d4"), W: rgb("#fffdf2"),
    a0: rgb("#d98a18"), a1: rgb("#ffbe3c"), a2: rgb("#ffe682")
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
  function seg(x0, y0, x1, y1, c, r = 1.6) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) ell(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, r, c);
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
    const breath = 0.5 + 0.5 * Math.sin(a * 2);

    // Subtle warm amber dithered glow halo pulsing gently around lampshade!
    const gr = 17 + breath * 5;
    for (let y = 10; y <= 46; y++) for (let x = 22; x <= 58; x++) {
      const d = Math.hypot(x - 41, y - 28);
      if (d < gr && ((x + y) & 1) === 0) {
        if (d < gr * 0.65) px(x, y, P.a2);
        else px(x, y, P.a1);
      }
    }

    const buf = new Uint32Array(S * S);
    T = buf;

    // Ornate oval brass wall backplate on left
    ell(18, 36, 6.2, 17.5, (u, v) => {
      const s = 0.56 - 0.4 * u - 0.25 * v;
      return Math.hypot(u, v) > 0.8 ? P.b0 : s < 0.28 ? P.b0 : s < 0.56 ? P.b1 : s < 0.84 ? P.b2 : P.b3;
    });
    ell(18, 36, 3.2, 10.5, (u, v) => u < 0 ? P.b2 : P.b0);
    px(17, 23, P.b3); px(17, 48, P.b2); // tiny brass mounting screws

    // S-curved antique brass arm sweeping gracefully outward & up
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const x = 19 + t * 22;
      const y = 39 + Math.sin(t * Math.PI * 1.4) * 11 - t * 6;
      ell(x, y, 2.2, 2.2, P.b1);
      px(x - 0.6, y - 0.8, P.b3);
      px(x + 0.8, y + 0.8, P.b0);
    }
    // Decorative brass curl under lower arm
    ell(30, 50, 3.2, 2.6, (u, v) => u * u + v * v < 0.28 ? 0 : P.b1);
    // Brass bulb holder cup & scalloped collar ring
    ell(41, 31, 6.2, 3.0, (u, v) => u < 0 ? P.b3 : P.b1);
    seg(41, 31, 41, 36, P.b0, 2.4);
    px(40, 33, P.b2);

    // Glowing frosted cream glass tulip lampshade!
    for (let y = 13; y <= 31; y++) {
      const t = (y - 13) / 18;
      const hw = 13.5 * Math.sin(Math.pow(1 - t * 0.65, 0.7) * Math.PI * 0.55);
      const flute = Math.sin(t * Math.PI) * 1.5;
      for (let x = Math.floor(41 - hw); x <= Math.ceil(41 + hw); x++) {
        const u = (x - 41) / Math.max(1, hw);
        const rib = Math.abs(Math.sin(u * Math.PI * 2.5)) < 0.14;
        let c;
        if (y < 16) c = P.b2; // brass top rim? actually open glass rim glowing warm
        const lum = (1 - Math.abs(u) * 0.65) * 0.6 + (1 - t) * 0.2 + breath * 0.22;
        if (rib) c = P.g0;
        else if (lum > 0.78) c = P.W;
        else if (lum > 0.56) c = P.g2;
        else if (lum > 0.36) c = P.a2;
        else c = P.g1;
        px(x, y, c);
      }
    }
    // Scalloped upper rim curve of glass bell
    ell(41, 13.5, 13.2, 3.2, (u, v) => v > 0.2 ? P.g0 : (breath > 0.5 ? P.W : P.g2));
    // Glowing inner filament core
    ell(41, 20, 3.2 + breath * 0.8, 3.8 + breath * 0.8, P.W);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return brass_wall_sconce_lamp_16bit;
},
function(){
const striped_bowling_pin_16bit = (() => {
  // 赤い二本線のボウリングピン　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#201824"), w0: rgb("#a8b2c4"), w1: rgb("#d8dfec"), w2: rgb("#f5f8fd"), W: rgb("#ffffff"),
    r0: rgb("#7d1424"), r1: rgb("#d62836"), r2: rgb("#ff6c6a"), sh: rgb("#a2acc0")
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
  // Classic bowling pin half-width curve along height v in [0..46] (0=top, 46=base)
  function pinW(v) {
    const t = v / 46;
    if (t < 0.14) return 4.8 * Math.sqrt(Math.max(0.1, 1 - ((0.14 - t) / 0.14) ** 2));
    if (t < 0.36) return 4.8 - Math.sin((t - 0.14) / 0.22 * Math.PI) * 1.1;
    if (t < 0.72) return 4.6 + Math.pow((t - 0.36) / 0.36, 0.85) * 6.4;
    return 11.0 - Math.pow((t - 0.72) / 0.28, 1.35) * 4.2;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    // Hilarious near-fall wobble pivoting right at bottom base!
    const a = f * Math.PI * 2 / N;
    const wob = Math.sin(a * 2) * (0.14 + 0.14 * Math.pow(0.5 - 0.5 * Math.cos(a), 0.7));
    const ca = Math.cos(wob), sa = Math.sin(wob);

    // Subtle ground shadow shifting gently with pin lean
    ell(34 + Math.sin(wob) * 6, 56.5, 9.5, 2.5, (u, v) => ((Math.round(u * 10) + Math.round(v * 3)) & 1) === 0 ? P.sh : 0);

    const buf = new Uint32Array(S * S);
    T = buf;
    for (let v = 0; v <= 46; v += 0.35) {
      const hw = pinW(v);
      const isStripe = (v >= 12.2 && v <= 15.2) || (v >= 17.5 && v <= 20.5);
      for (let u = -hw; u <= hw; u += 0.35) {
        const n = u / Math.max(1, hw);
        // Pivot around bottom center (34, 56)
        const x = 34 + u * ca + (46 - v) * sa;
        const y = 56 - (-u * sa + (46 - v) * ca);
        let c;
        if (isStripe) {
          c = n < -0.3 ? P.r2 : n < 0.38 ? P.r1 : P.r0;
        } else {
          c = (n > -0.62 && n < -0.25 && v > 3 && v < 43) ? P.W : n < 0.15 ? P.w2 : n < 0.62 ? P.w1 : P.w0;
        }
        px(x, y, c);
      }
    }
    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];

    // Tiny comedic wobble arc ticks beside pin crown on peak leans
    if (Math.abs(wob) > 0.18) {
      const side = wob > 0 ? 1 : -1;
      for (let k = -2; k <= 2; k++) px(34 + side * 16 + Math.abs(k) * 0.4 * -side, 18 + k * 2, P.r1);
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return striped_bowling_pin_16bit;
},
function(){
const wooden_ocarina_blue_16bit = (() => {
  // 青い陶器のオカリナ　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#141a30"), b0: rgb("#142f78"), b1: rgb("#2156b8"), b2: rgb("#3e88e6"),
    b3: rgb("#7cc4ff"), b4: rgb("#c8ebff"), W: rgb("#ffffff"),
    g0: rgb("#b88224"), g1: rgb("#f0c654"), n0: rgb("#54c4ff"), n1: rgb("#ccf4ff")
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
  function note(cx, cy, col) {
    px(cx, cy + 2, col); px(cx + 1, cy + 2, col); px(cx, cy + 3, col);
    for (let k = -3; k <= 2; k++) px(cx + 1, cy + k, col);
    px(cx + 2, cy - 3, col); px(cx + 3, cy - 2, col);
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  // Bake glazed cobalt ceramic ocarina
  const base = new Uint32Array(S * S);
  T = base;
  // Projecting blow mouthpiece protruding downward-left
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const x = 35 - t * 6, y = 39 + t * 14;
    const hw = 4.6 - t * 1.4;
    ell(x, y, hw, hw * 0.8, (u, v) => u < -0.2 ? P.b3 : u < 0.4 ? P.b2 : P.b0);
  }
  // Plump teardrop ocarina chamber curving rightward
  for (let x = 11; x <= 57; x++) {
    const t = (x - 11) / 46;
    const cy = 35 - Math.sin(t * Math.PI * 0.85) * 6;
    const hy = 13.5 * Math.sin(Math.pow(t, 0.72) * Math.PI) * (0.4 + 0.7 * (1 - t * 0.35));
    for (let y = Math.floor(cy - hy); y <= Math.ceil(cy + hy); y++) {
      const v = (y - cy) / Math.max(1, hy);
      let s = 0.56 - 0.35 * v - 0.12 * (t - 0.5);
      // Decorative gold ceramic collar ring
      if (Math.abs(t - 0.25) < 0.03) { px(x, y, v < 0 ? P.g1 : P.g0); continue; }
      px(x, y, s < 0.22 ? P.b0 : s < 0.48 ? P.b1 : s < 0.74 ? P.b2 : s < 0.9 ? P.b3 : P.b4);
    }
  }
  // Glossy ceramic kiln glaze highlight crescent
  ell(27, 26, 7.5, 2.5, P.b4);
  ell(25, 25.5, 3.8, 1.3, P.W);
  // Crisp dark ceramic finger tone holes!
  for (const [hx, hy, r] of [[24, 34, 2.0], [31, 32, 2.2], [38, 31, 2.0], [45, 32, 1.7], [34, 38, 1.6]]) {
    ell(hx, hy, r, r * 0.9, P.K);
    px(hx, hy - r, P.b0);
  }
  // Rectangular air labium windway notch near mouthpiece
  for (let y = 41; y <= 43; y++) for (let x = 31; x <= 34; x++) px(x, y, P.K);
  rim(base, P.K);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const dy = Math.round(Math.sin(f * Math.PI * 2 / N) * 1.1);
    for (let y = 1; y < S - 1; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 0; x < S; x++) {
        const c = base[sy * S + x];
        if (c) out[y * S + x] = c;
      }
    }
    T = out;
    // Floating melody notes rising gracefully from ocarina mouthpiece!
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      if (u > 0.85) continue;
      const nx = Math.round(35 + Math.sin(u * Math.PI * 3 + i) * 6 + u * 8);
      const ny = Math.round(25 - u * 16);
      note(nx, ny, i === 1 ? P.n1 : P.n0);
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_ocarina_blue_16bit;
},
function(){
const folded_indigo_fabric_16bit = (() => {
  // 藍染め絞りの反物ロール　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#121528"), i0: rgb("#121d46"), i1: rgb("#1d3170"), i2: rgb("#2f4fa0"), i3: rgb("#527ac9"),
    w0: rgb("#b8c8e6"), w1: rgb("#edf3ff"), W: rgb("#ffffff"),
    c0: rgb("#634224"), c1: rgb("#a87846")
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
  function shibori(x, y, lit) {
    const gx = ((x % 8) + 8) % 8 - 4;
    const gy = ((y % 8) + 8) % 8 - 4;
    const d = Math.abs(gx) + Math.abs(gy);
    if (d === 2 || d === 3) return lit > 0 ? P.W : P.w1;
    if (d === 0) return P.w0;
    return lit < 0 ? P.i0 : lit > 0 ? P.i3 : P.i2;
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
    const buf = new Uint32Array(S * S);
    T = buf;

    // Draped trailing indigo shibori fabric end rippling softly in breeze!
    for (let y = 34; y <= 55; y++) {
      const t = (y - 34) / 21;
      const sway = Math.sin(t * 4.5 - a * 2) * 2.6 * t;
      for (let x = Math.floor(14 + sway); x <= Math.ceil(50 + sway); x++) {
        const shade = Math.sin(t * 4.5 - a * 2) > 0.2 ? 1 : t > 0.72 ? -1 : 0;
        px(x, y, shibori(x - Math.round(sway), y, shade));
      }
    }
    // Clean woven cream hem stitch along bottom draped edge
    const bSway = Math.sin(4.5 - a * 2) * 2.6;
    for (let x = Math.floor(14 + bSway); x <= Math.ceil(50 + bSway); x++) {
      px(x, 54, x % 2 === 0 ? P.w1 : P.i0);
    }

    // Thick rolled horizontal bolt cylinder of deep indigo shibori cloth!
    for (let x = 14; x <= 52; x++) {
      for (let y = 13; y <= 37; y++) {
        const v = (y - 25) / 12;
        px(x, y, shibori(x, y, v < -0.35 ? 1 : v > 0.4 ? -1 : 0));
      }
    }
    // Rolled spiral concentric fabric end visible on left side
    ell(14, 25, 6.2, 12.2, (u, v) => {
      const d = Math.hypot(u, v);
      if (d < 0.24) return P.c0;
      const ring = Math.floor(d * 6.5) & 1;
      return ring ? P.i1 : P.w0;
    });
    // Right wooden bolt core dowel peeking subtly out
    ell(53, 25, 3.2, 11.8, (u, v) => Math.hypot(u, v) < 0.35 ? P.c1 : P.i0);
    // Crisp soft highlight ribbon along top of cloth bolt
    for (let x = 18; x <= 50; x++) px(x, 15, P.i3);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return folded_indigo_fabric_16bit;
},
function(){
const wooden_honey_dipper_jar_16bit = (() => {
  // 蜂蜜瓶とハニーディッパー　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#2b1910"), h0: rgb("#7d3e0c"), h1: rgb("#bd6e14"), h2: rgb("#ee9e24"),
    h3: rgb("#ffd24a"), h4: rgb("#fff2a0"), W: rgb("#ffffff"),
    w0: rgb("#633b18"), w1: rgb("#a66932"), w2: rgb("#d99c58"), w3: rgb("#f0cc88"),
    g0: rgb("#7a94ad"), g1: rgb("#c8dff0")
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
    const a = f * Math.PI * 2 / N;
    const lift = Math.round(Math.sin(a) * 2.5);
    const buf = new Uint32Array(S * S);
    T = buf;

    // Small round glass honey jar brimming with rich golden honey!
    for (let y = 34; y <= 57; y++) {
      const t = (y - 34) / 23;
      const hw = t < 0.16 ? 11.5 + t * 28 : t > 0.85 ? 16 - (t - 0.85) * 16 : 16;
      for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
        const u = (x - 34) / hw;
        if (y < 36) px(x, y, Math.abs(u) > 0.82 ? P.g0 : P.g1);
        else {
          let s = 0.56 - 0.35 * u + (y - 36) * 0.015;
          if (Math.abs(u) > 0.88) px(x, y, u < 0 ? P.g1 : P.h0);
          else px(x, y, s < 0.25 ? P.h0 : s < 0.5 ? P.h1 : s < 0.78 ? P.h2 : P.h3);
        }
      }
    }
    // Crisp specular glass streak on jar left curve
    for (let y = 38; y <= 53; y++) { px(21, y, P.W); px(22, y, P.h4); }
    // Open jar glass neck rim lip
    ell(34, 34, 12.2, 2.8, (u, v) => Math.hypot(u, v) > 0.72 ? P.g1 : P.h2);

    // Thick stretching golden honey drip ribbon connecting dipper head to jar!
    const dy = 18 - lift;
    const dripTop = dy + 5;
    for (let y = dripTop; y <= 35; y++) {
      const u = (y - dripTop) / Math.max(1, 35 - dripTop);
      const w = 1.6 + Math.pow(Math.abs(u - 0.5) * 2, 1.8) * 1.4;
      for (let x = Math.floor(34 - w); x <= Math.ceil(34 + w); x++) {
        px(x, y, x < 34 ? P.h4 : x === 34 ? P.h3 : P.h1);
      }
    }
    // Dripping bead sliding slowly downward
    const dropY = dripTop + ((f / 24) % 1) * (35 - dripTop);
    ell(34, dropY, 2.2, 2.6, (u, v) => u + v < -0.2 ? P.W : P.h3);

    // Angled turned wooden honey dipper shaft & grooved ball head!
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const hx = 36 + t * 18, hy = dy - t * 10;
      ell(hx, hy, 1.8, 1.8, P.w1);
      px(hx - 0.6, hy - 0.6, P.w3);
    }
    // Grooved honey-coated dipper head
    for (let k = -3; k <= 3; k++) {
      const r = 6.2 - Math.abs(k) * 0.95;
      ell(34 + k * 0.5, dy + k * 1.6, r, 1.9, (u, v) => {
        if (k & 1) return u < -0.2 ? P.h4 : u < 0.4 ? P.h3 : P.h1;
        return u < -0.2 ? P.w2 : P.w0;
      });
    }
    // Glossy honey drop glint right atop dipper
    px(32, dy - 3, P.W);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_honey_dipper_jar_16bit;
},
function(){
const electric_spark_ring_16bit = (() => {
  // 黄色い雷撃リング　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#201c28"), y0: rgb("#d4860c"), y1: rgb("#ffc41e"), y2: rgb("#fff070"),
    W: rgb("#ffffff"), c0: rgb("#38a8ff"), c1: rgb("#a8ecff")
  };
  const T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) T[y * S + x] = c;
  }
  function seg(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); }
    }
  }
  function hash(n) {
    let h = Math.imul(n | 0, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function rim() {
    const add = [];
    for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!T[i] && (T[i - 1] || T[i + 1] || T[i - S] || T[i + S])) add.push(i);
    }
    for (const i of add) T[i] = P.K;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(0);
    const step = Math.floor(f / 2);
    const a = f * Math.PI * 2 / N;
    const cx = 34, cy = 34;

    // Jagged electric lightning arcs looping fiercely in a crisp circle!
    const segs = 24;
    const pts = [];
    for (let i = 0; i < segs; i++) {
      const th = a + i * Math.PI * 2 / segs;
      const zigzag = (i & 1 ? 1 : -1) * (2.6 + (hash(step * 31 + i * 17) - 0.5) * 3.0);
      const r = 20.5 + zigzag;
      pts.push([cx + Math.cos(th) * r, cy + Math.sin(th) * r]);
    }
    // Outer thick amber-gold lightning halo
    for (let i = 0; i < segs; i++) {
      const p = pts[i], q = pts[(i + 1) % segs];
      seg(p[0], p[1], q[0], q[1], i % 2 === 0 ? P.y0 : P.y1, 3);
    }
    // Mid bright yellow crackle
    for (let i = 0; i < segs; i++) {
      const p = pts[i], q = pts[(i + 1) % segs];
      seg(p[0], p[1], q[0], q[1], P.y2, 2);
    }
    // White hot core zig-zag filament
    for (let i = 0; i < segs; i++) {
      const p = pts[i], q = pts[(i + 1) % segs];
      seg(p[0], p[1], q[0], q[1], P.W, 1);
    }

    // Crisp jagged spark branches flicking inward & outward
    for (let k = 0; k < 4; k++) {
      const idx = (step * 2 + k * 6) % segs;
      const p = pts[idx];
      const th = a + idx * Math.PI * 2 / segs;
      const outX = cx + Math.cos(th) * 26, outY = cy + Math.sin(th) * 26;
      seg(p[0], p[1], outX, outY, P.c1, 1);
    }
    // Outline jagged bolts sharply so they pop over light backgrounds
    rim();

    // Flying blue-white spark flecks popping outward off ring!
    for (let k = 0; k < 8; k++) {
      const u = ((f + k * 6) % 24) / 24;
      const th = k * Math.PI / 4 + hash(k * 99) * 0.5;
      const r = 21 + u * 8;
      const sx = cx + Math.cos(th) * r;
      const sy = cy + Math.sin(th) * r;
      px(sx, sy, u < 0.4 ? P.W : P.c1);
      if (u < 0.5) px(sx + 1, sy, P.y2);
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return electric_spark_ring_16bit;
},
function(){
const shield_buff_badge_icon_16bit = (() => {
  // 防御アップ紋章UI　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#12172a"), s0: rgb("#52607c"), s1: rgb("#90a2c2"), s2: rgb("#d0dcef"), W: rgb("#ffffff"),
    b0: rgb("#14367d"), b1: rgb("#205ac2"), b2: rgb("#3c8cf0"), b3: rgb("#7cc8ff"),
    cy: rgb("#a0f4ff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  // Classic heraldic shield half-width curve
  function shieldHW(y, pad) {
    const top = 11 - pad, bot = 57 + pad;
    if (y < top || y > bot) return -1;
    const t = (y - top) / (bot - top);
    if (t < 0.42) return 20 + pad;
    const u = (t - 0.42) / 0.58;
    return (20 + pad) * Math.pow(Math.max(0, 1 - Math.pow(u, 1.55)), 0.72);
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
    const sweep = (f * 2.1) - 22;
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);
    const arrowY = Math.round(Math.sin(a * 4) * 1.8);

    const buf = new Uint32Array(S * S);
    T = buf;
    // Outer metallic silver shield rim
    for (let y = 10; y <= 58; y++) {
      const hw = shieldHW(y, 1.5);
      if (hw < 0) continue;
      for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
        const u = (x - 34) / Math.max(1, hw);
        px(x, y, y < 16 ? P.W : u < -0.15 ? P.s2 : u < 0.45 ? P.s1 : P.s0);
      }
    }
    // Inner glowing royal-blue shield plate
    for (let y = 14; y <= 53; y++) {
      const hw = shieldHW(y, -2.5);
      if (hw < 0) continue;
      for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
        const u = (x - 34) / Math.max(1, hw);
        const diag = (x + y) - sweep;
        let c = u < 0 ? (y < 32 ? P.b2 : P.b1) : (y < 32 ? P.b1 : P.b0);
        if (Math.abs(diag) < 2.5) c = Math.abs(diag) < 1.1 ? P.W : P.cy;
        px(x, y, c);
      }
    }
    // Bold upward defense-buff chevron arrow glowing & pulsing inside shield!
    for (let k = -8; k <= 8; k++) {
      const ay = 26 + arrowY + Math.abs(k);
      px(34 + k, ay, pulse > 0.5 ? P.W : P.cy);
      px(34 + k, ay + 1, P.W);
      px(34 + k, ay + 2, P.b3);
      // Second stacked smaller buff chevron below
      const ay2 = 36 + arrowY + Math.abs(k);
      if (Math.abs(k) <= 7) {
        px(34 + k, ay2, P.b3);
        px(34 + k, ay2 + 1, pulse > 0.5 ? P.W : P.cy);
      }
    }
    // Crisp corner silver shield rivets
    px(17, 16, P.W); px(51, 16, P.s2);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];

    // Tiny pulsing aura sparkle floating beside shield shoulder
    const sp = (f + 4) % 24;
    if (sp < 8) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][sp];
      const gx = 54, gy = 16;
      if (r > 0) {
        px(gx, gy, P.W);
        for (let k = 1; k <= r; k++) {
          px(gx - k, gy, P.cy); px(gx + k, gy, P.cy); px(gx, gy - k, P.cy); px(gx, gy + k, P.cy);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return shield_buff_badge_icon_16bit;
},
function(){
const wooden_canal_barge_16bit = (() => {
  // 運河の平底船　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#1d1620"), r0: rgb("#6e1824"), r1: rgb("#b82832"), r2: rgb("#e6504a"),
    g0: rgb("#18422a"), g1: rgb("#2c6e42"), g2: rgb("#54a862"),
    y0: rgb("#f0c642"), p0: rgb("#a64e2e"), f1: rgb("#ff789c"), f2: rgb("#fff078"),
    gl0: rgb("#3878a8"), gl1: rgb("#9ce0ff"), w0: rgb("#144682"), w1: rgb("#2678d0"),
    w2: rgb("#58b2f8"), W: rgb("#f4fbff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
    const bob = Math.round(Math.sin(a * 2) * 1.4);
    const sway = Math.round(Math.sin(a * 2 + 0.8) * 1.0);
    const by = bob;

    const boat = new Uint32Array(S * S);
    T = boat;

    // Tiny terracotta flower pots perched atop narrow canal cabin roof!
    for (const [fx, col] of [[24, P.f1], [35, P.f2]]) {
      rect(fx, 29 + by, 5, 3, P.p0);
      px(fx + 1 + sway * 0.5, 27 + by, P.g2); px(fx + 3 + sway * 0.5, 27 + by, P.g2);
      px(fx + sway * 0.5, 26 + by, col); px(fx + 2 + sway * 0.5, 25 + by, col); px(fx + 4 + sway * 0.5, 26 + by, col);
    }

    // Long classic red-and-green narrowboat cabin
    rect(15, 32 + by, 32, 9, P.g1);
    rect(15, 32 + by, 32, 2, P.r2); // red roof trim
    rect(15, 31 + by, 32, 1, P.r1);
    // Brass porthole & arched rectangular canal cabin windows
    for (const wx of [19, 28, 37]) {
      rect(wx, 34 + by, 5, 4, P.gl0);
      rect(wx, 34 + by, 3, 2, P.gl1);
      px(wx + 4, 34 + by, P.y0);
    }
    // Small brass chimney stove pipe near stern
    rect(18, 25 + by, 3, 7, P.g0);
    rect(17, 24 + by, 5, 2, P.y0);

    // Narrow flat-bottom canal barge hull (crimson top stripe over deep green belly)
    poly([[8, 40 + by], [60, 40 + by], [56, 48 + by], [11, 48 + by]], P.r1);
    poly([[10, 44 + by], [58, 44 + by], [56, 48 + by], [11, 48 + by]], P.g0);
    rect(9, 41 + by, 50, 2, P.y0); // bright traditional gold canal pinstripe

    T = out;
    rim(boat, P.K);
    for (let i = 0; i < S * S; i++) if (boat[i]) out[i] = boat[i];

    // Blue canal water wave ribbon lapping neatly across flat bottom edge
    const water = new Uint32Array(S * S);
    T = water;
    for (let x = 6; x <= 61; x++) {
      const topY = Math.round(47 + Math.sin(x * 0.25 + a * 2) * 1.4);
      const botY = Math.round(54 + Math.sin(x * 0.18 + 0.4) * 0.8);
      for (let y = topY; y <= botY; y++) {
        if (y === topY) px(x, y, (x + Math.floor(f / 2)) % 6 < 3 ? P.W : P.w2);
        else px(x, y, y < botY - 2 ? P.w1 : P.w0);
      }
    }
    rim(water, P.K);
    for (let i = 0; i < S * S; i++) if (water[i]) out[i] = water[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_canal_barge_16bit;
},
function(){
const stone_well_bucket_roof_16bit = (() => {
  // 釣瓶の石積み井戸　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#20181c"), s0: rgb("#504c59"), s1: rgb("#787482"), s2: rgb("#a6a0aa"), s3: rgb("#d0cad0"),
    w0: rgb("#422818"), w1: rgb("#754928"), w2: rgb("#b07644"), w3: rgb("#dca66c"),
    r0: rgb("#5c241c"), r1: rgb("#9e3e2c"), r2: rgb("#d16042"),
    rp: rgb("#d8c49c"), wa: rgb("#62c4f8"), W: rgb("#f0faff"), g1: rgb("#528e42")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
    const lift = 0.5 - 0.5 * Math.cos(a); // bucket smoothly goes up & down!
    const buckY = Math.round(37 - lift * 9);

    const buf = new Uint32Array(S * S);
    T = buf;

    // Twin timber support posts rising from well rim
    rect(18, 22, 4, 21, P.w1); rect(18, 22, 1, 21, P.w2);
    rect(46, 22, 4, 21, P.w0); rect(46, 22, 1, 21, P.w1);
    // Winch axle beam & spinning hand crank handle on right
    rect(21, 28, 27, 3, P.w2); rect(21, 30, 27, 1, P.w0);
    const crankY = 29 + Math.round(Math.sin(a * 4) * 3.5);
    rect(49, Math.min(29, crankY), 3, Math.abs(crankY - 29) + 2, P.w0);
    rect(51, crankY, 4, 2, P.w3);

    // Rope coil wound around winch descending straight to wooden bucket
    for (let x = 31; x <= 37; x += 2) { px(x, 27, P.rp); px(x, 31, P.w0); }
    for (let y = 30; y <= buckY; y++) { px(34, y, P.rp); }
    // Small hanging wooden water bucket swinging up & down inside posts
    rect(30, buckY, 9, 8, P.w1);
    rect(30, buckY, 3, 8, P.w2);
    rect(36, buckY, 3, 8, P.w0);
    rect(30, buckY + 2, 9, 1, P.s0);
    rect(30, buckY + 6, 9, 1, P.s0);
    if (lift > 0.35) {
      // Shimmering water edge inside brim
      rect(31, buckY, 7, 1, P.wa);
    }

    // Round cobblestone well wall base
    for (let y = 41; y <= 57; y++) {
      for (let x = 16; x <= 52; x++) {
        const u = (x - 34) / 18;
        const row = Math.floor((y - 41) / 4);
        const mortar = (y - 41) % 4 === 0 || ((x + (row & 1) * 4) % 8 === 0);
        let c = mortar ? P.s0 : u < -0.35 ? P.s3 : u < 0.25 ? P.s2 : u < 0.65 ? P.s1 : P.s0;
        if (y > 54 && (x % 5 === 0)) c = P.g1;
        px(x, y, c);
      }
    }
    // Overhanging carved stone rim lip
    rect(14, 39, 40, 3, P.s3); rect(14, 41, 40, 1, P.s0);

    // Classic shingled triangular wooden well roof overhanging posts
    poly([[10, 25], [34, 9], [58, 25]], P.r1);
    poly([[34, 9], [58, 25], [38, 25]], P.r0);
    poly([[10, 25], [34, 9], [34, 14], [15, 25]], P.r2);
    rect(10, 24, 48, 2, P.w0);
    // Roof ridge beam
    rect(32, 8, 4, 3, P.w2);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];

    // Tiny sparkling water droplets falling off bucket into dark well!
    if (lift > 0.2) {
      const dy = buckY + 9 + (f % 6);
      if (dy < 40) { px(32, dy, P.wa); px(36, dy - 1, P.W); }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return stone_well_bucket_roof_16bit;
}
]);
