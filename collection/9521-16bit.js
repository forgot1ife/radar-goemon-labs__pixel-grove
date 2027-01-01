window.pixelBatch("9521-16bit",[
function(){
const fx_level_up_pillar_16bit = (() => {
  const N = 68;
  const P = {
    K: "#2b1633", B: "#5e2912", A: "#9e4b16", O: "#d97b1c",
    G: "#f7b229", Y: "#ffdf59", L: "#fff4a8", W: "#fffef6",
    C: "#b8f2ff", S: "#70c8f2"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const C = {};
  for (const k in P) {
    const v = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1; x <= x1b + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) {
          if (!main[i]) main[i] = edge;
        }
      }
    }
    for (let y = y0b; y <= y1b; y++) tmp.fill(0, y * N + x0b, y * N + x1b + 1);
  }
  function ringBand(cx, cy, rx, ry, t, colFn) {
    for (let y = Math.floor(cy - ry - t); y <= Math.ceil(cy + ry + t); y++) {
      for (let x = Math.floor(cx - rx - t); x <= Math.ceil(cx + rx + t); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (Math.abs(d - 1) <= t / rx) {
          const c = colFn(x, y, d, Math.atan2(dy, dx));
          if (c) px(x, y, c);
        }
      }
    }
  }
  function star4(cx, cy, r, core, tip, edge) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      px(cx, cy, core);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? tip : core;
        px(cx - k, cy, col); px(cx + k, cy, col);
        px(cx, cy - k, col); px(cx, cy + k, col);
      }
      if (r >= 2) {
        px(cx - 1, cy - 1, core); px(cx + 1, cy - 1, core);
        px(cx - 1, cy + 1, core); px(cx + 1, cy + 1, core);
      }
      if (r >= 4) {
        px(cx - 2, cy - 2, tip); px(cx + 2, cy - 2, tip);
        px(cx - 2, cy + 2, tip); px(cx + 2, cy + 2, tip);
      }
    }, edge);
  }
  function drawScene(f) {
    const ph = f / 24;
    const pulse = Math.sin(ph * Math.PI * 2);
    const ringPulse = pulse * 1.4;
    const cx = 34;

    // Back half of ground golden magic ring
    part(() => {
      ringBand(cx, 54, 21 + ringPulse * 0.5, 6.8 + ringPulse * 0.2, 3.2, (x, y, d, a) => {
        if (a > 0.08 && a < Math.PI - 0.08) return 0;
        const notch = Math.sin(a * 8 + ph * Math.PI * 2) > 0.65;
        if (notch) return C.W;
        if (y < 51) return C.O;
        return Math.abs(d - 1) < 0.08 ? C.Y : C.G;
      });
    }, C.B);

    // Outer radiant aura halo rays behind pillar
    for (const side of [-1, 1]) {
      part(() => {
        for (let y = 10; y <= 55; y++) {
          const t = (55 - y) / 45;
          const baseX = cx + side * (12 + t * 5 + Math.sin(t * 7 - ph * Math.PI * 4) * 1.2);
          const w = t < 0.35 ? 3 : t < 0.72 ? 2 : 1;
          const flow = ((y + f * 3) % 10) / 10;
          if (flow > 0.78 && y < 38) continue;
          for (let dx = 0; dx < w; dx++) {
            const x = baseX + dx * side;
            const col = flow < 0.32 ? C.L : flow < 0.6 ? C.Y : C.G;
            px(x, y, col);
          }
        }
      }, C.A);
    }

    // Main central ascending light pillar
    part(() => {
      for (let y = 8; y <= 56; y++) {
        const t = (56 - y) / 48;
        let hw = 10.5 - t * 2.2 + Math.sin(t * 10 - ph * Math.PI * 2) * 0.9;
        if (y > 49) hw += (y - 49) * 0.95;
        if (y < 14) hw -= (14 - y) * 0.7;
        const ihw = Math.max(0.5, Math.round(hw));
        const shift = Math.sin(y * 0.22 - ph * Math.PI * 4) * 0.5;
        for (let x = Math.round(cx - ihw); x <= Math.round(cx + ihw); x++) {
          const u = Math.abs(x - (cx + shift)) / Math.max(1, ihw);
          const band = (y + f * 4 + (x % 3) * 2) % 12;
          const topFade = y < 14 ? (14 - y) / 7 : 0;
          const v = u + topFade * 0.55 - (band < 3 ? 0.16 : 0) + (dth(x, y) - 0.5) * 0.22;
          let col;
          if (v < 0.28) col = C.W;
          else if (v < 0.52) col = C.L;
          else if (v < 0.74) col = C.Y;
          else if (v < 0.91) col = C.G;
          else col = C.O;
          // Crisp vertical rising streak highlights
          if ((x === cx - 5 || x === cx + 4) && band < 5 && y > 13 && y < 53) col = C.W;
          if ((x === cx - 2 || x === cx + 2) && (y + f * 5) % 9 < 4 && y > 11 && y < 55) col = C.W;
          px(x, y, col);
        }
      }
      // Radiant flared crown fins at top
      for (const s of [-1, 1]) {
        const finY = 12 - Math.round(pulse * 1.2);
        for (let k = 0; k < 7; k++) {
          px(cx + s * (2 + k), finY - k + (k > 4 ? 1 : 0), k < 3 ? C.W : C.Y);
          if (k < 4) px(cx + s * (2 + k), finY - k + 1, C.L);
        }
      }
    }, C.B);

    // Inner bright core base flash
    part(() => {
      for (let y = 48; y <= 57; y++) {
        for (let x = 22; x <= 46; x++) {
          const dx = (x - cx) / 12, dy = (y - 53) / 4.2;
          const d = dx * dx + dy * dy;
          if (d <= 1) px(x, y, d < 0.4 ? C.W : d < 0.72 ? C.L : C.Y);
        }
      }
    }, 0);

    // Spiraling golden energy ribbons wrapping around pillar
    for (let r = 0; r < 2; r++) {
      part(() => {
        for (let s = 0; s < 34; s++) {
          const u = ((s / 34) + ph + r * 0.5) % 1;
          const y = 55 - u * 44;
          const ang = u * Math.PI * 3.4 + r * Math.PI;
          if (Math.sin(ang) < -0.15) continue;
          const x = cx + Math.cos(ang) * (13 - u * 3.2);
          const col = u < 0.25 || u > 0.78 ? C.L : Math.sin(ang) > 0.55 ? C.W : C.Y;
          px(x, y, col);
          px(x + (Math.cos(ang) > 0 ? 1 : -1), y, C.G);
          px(x, y - 1, col);
        }
      }, C.A);
    }

    // Front half of magic ring with rune ticks and inner bright rim
    part(() => {
      ringBand(cx, 54, 21 + ringPulse * 0.5, 6.8 + ringPulse * 0.2, 3.6, (x, y, d, a) => {
        if (a < -0.05 || a > Math.PI + 0.05) return 0;
        const rune = Math.sin(a * 9 - ph * Math.PI * 2) > 0.72;
        if (rune) return C.W;
        if (d < 0.94) return C.L;
        if (d < 1.02) return C.Y;
        return y > 58 ? C.O : C.G;
      });
    }, C.K);

    // Outer dashed thin halo ring on ground
    part(() => {
      ringBand(cx, 54, 24.5, 8.2, 1.3, (x, y, d, a) => {
        const dash = ((a * 4 + ph * Math.PI * 2) % 1.1 + 1.1) % 1.1;
        return dash < 0.45 ? C.Y : 0;
      });
    }, C.B);

    // Ascending twinkling stars & sparkles
    const sparks = [
      { ox: -16, phase: 0.05, r: 4, cyan: false },
      { ox: 17, phase: 0.28, r: 3, cyan: true },
      { ox: -11, phase: 0.52, r: 3, cyan: false },
      { ox: 12, phase: 0.76, r: 4, cyan: false },
      { ox: -19, phase: 0.64, r: 2, cyan: true },
      { ox: 19, phase: 0.14, r: 2, cyan: false }
    ];
    for (const sp of sparks) {
      const u = (ph + sp.phase) % 1;
      const sy = 56 - u * 49;
      const sx = cx + sp.ox + Math.sin(u * Math.PI * 2 + sp.phase * 9) * 2.5;
      const size = u < 0.15 ? 1 : u < 0.65 ? sp.r : Math.max(1, Math.round(sp.r * (1 - u) * 2.4));
      star4(sx, sy, size, C.W, sp.cyan ? C.C : C.Y, sp.cyan ? C.S : C.A);
    }

    // Small crisp golden dots rising near core edge
    for (let i = 0; i < 8; i++) {
      const u = (ph * 2 + i / 8) % 1;
      const py = 54 - u * 44;
      const px0 = cx + Math.sin(i * 2.7 + u * 5) * 14.5;
      part(() => {
        px(px0, py, i % 3 === 0 ? C.C : C.W);
        px(px0, py + 1, C.Y);
      }, C.A);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    main.fill(0);
    drawScene(f);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_level_up_pillar_16bit;
},
function(){
const fx_confetti_party_16bit = (() => {
  const N = 68;
  const P = {
    K: "#251728",
    R0: "#a31d38", R1: "#eb3b5a", R2: "#ff889e",
    B0: "#1a4d9c", B1: "#3388f0", B2: "#82cfff",
    Y0: "#b5740e", Y1: "#f7bc24", Y2: "#fff07a",
    G0: "#187a42", G1: "#2ec46b", G2: "#8cf2a8",
    P0: "#a82d70", P1: "#f56cb3", P2: "#ffbee0",
    V0: "#5a2ca3", V1: "#9b5ef2", V2: "#d6b5ff",
    W: "#fffef5"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const C = {};
  for (const k in P) {
    const v = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }
  const RAMPS = [
    [C.R0, C.R1, C.R2],
    [C.B0, C.B1, C.B2],
    [C.Y0, C.Y1, C.Y2],
    [C.G0, C.G1, C.G2],
    [C.P0, C.P1, C.P2],
    [C.V0, C.V1, C.V2]
  ];
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1; x <= x1b + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) tmp.fill(0, y * N + x0b, y * N + x1b + 1);
  }
  function slip(cx, cy, w, h, ang, tilt, ramp) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const hw = w * 0.5, hh = Math.max(0.8, h * 0.5 * Math.abs(tilt));
    const back = tilt < 0;
    part(() => {
      for (let dy = -Math.ceil(Math.max(w, h)); dy <= Math.ceil(Math.max(w, h)); dy++) {
        for (let dx = -Math.ceil(Math.max(w, h)); dx <= Math.ceil(Math.max(w, h)); dx++) {
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          if (Math.abs(u) <= hw && Math.abs(v) <= hh) {
            let col;
            if (back) col = u < 0 ? ramp[1] : ramp[0];
            else col = v < -hh * 0.25 ? ramp[2] : v > hh * 0.35 ? ramp[0] : ramp[1];
            px(cx + dx, cy + dy, col);
          }
        }
      }
    }, C.K);
  }
  function ribbon(cx, cy, len, amp, freq, phase, ramp) {
    part(() => {
      for (let s = -len; s <= len; s++) {
        const t = s / len;
        const x = cx + Math.sin(t * freq + phase) * amp;
        const y = cy + s;
        const deriv = Math.cos(t * freq + phase);
        const col = deriv > 0.35 ? ramp[2] : deriv < -0.35 ? ramp[0] : ramp[1];
        px(x, y, col);
        px(x + 1, y, deriv < 0 ? ramp[0] : ramp[1]);
        if (Math.abs(deriv) < 0.7) px(x - 1, y, ramp[2]);
      }
    }, C.K);
  }
  function star(cx, cy, r, ramp) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      px(cx, cy, C.W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? ramp[1] : k === r - 1 ? ramp[2] : C.W;
        px(cx - k, cy, col); px(cx + k, cy, col);
        px(cx, cy - k, col); px(cx, cy + k, col);
      }
      if (r >= 3) {
        px(cx - 1, cy - 1, ramp[2]); px(cx + 1, cy - 1, ramp[2]);
        px(cx - 1, cy + 1, ramp[1]); px(cx + 1, cy + 1, ramp[0]);
      }
    }, C.K);
  }
  function diamond(cx, cy, r, ramp) {
    cx = Math.round(cx); cy = Math.round(cy);
    part(() => {
      for (let dy = -r; dy <= r; dy++) {
        const span = r - Math.abs(dy);
        for (let dx = -span; dx <= span; dx++) {
          const col = dx + dy < 0 ? ramp[2] : dx + dy > 0 ? ramp[0] : ramp[1];
          px(cx + dx, cy + dy, col);
        }
      }
    }, C.K);
  }

  const SLIPS = [
    { x: 15, y: 15, w: 8, h: 5, col: 0, sp: 1, ph: 0.1, dir: 1 },
    { x: 32, y: 11, w: 7, h: 5, col: 1, sp: 2, ph: 1.2, dir: -1 },
    { x: 52, y: 15, w: 8, h: 5, col: 2, sp: 1, ph: 2.3, dir: 1 },
    { x: 11, y: 31, w: 7, h: 5, col: 3, sp: 2, ph: 0.7, dir: -1 },
    { x: 25, y: 26, w: 8, h: 5, col: 4, sp: 1, ph: 1.9, dir: 1 },
    { x: 43, y: 24, w: 7, h: 5, col: 5, sp: 2, ph: 2.8, dir: -1 },
    { x: 57, y: 33, w: 8, h: 5, col: 0, sp: 1, ph: 0.4, dir: 1 },
    { x: 18, y: 46, w: 8, h: 5, col: 2, sp: 2, ph: 1.5, dir: 1 },
    { x: 35, y: 39, w: 8, h: 5, col: 1, sp: 1, ph: 2.1, dir: -1 },
    { x: 49, y: 48, w: 7, h: 5, col: 3, sp: 2, ph: 0.9, dir: 1 },
    { x: 13, y: 56, w: 7, h: 4, col: 4, sp: 1, ph: 2.6, dir: -1 },
    { x: 28, y: 55, w: 8, h: 5, col: 0, sp: 1, ph: 0.3, dir: 1 },
    { x: 45, y: 58, w: 7, h: 4, col: 5, sp: 2, ph: 1.7, dir: -1 },
    { x: 56, y: 52, w: 6, h: 4, col: 2, sp: 1, ph: 2.4, dir: 1 }
  ];

  const RIBBONS = [
    { x: 22, y: 17, len: 8, amp: 2.8, col: 4, ph: 0.2 },
    { x: 47, y: 34, len: 9, amp: 3.1, col: 1, ph: 1.8 },
    { x: 31, y: 46, len: 8, amp: 2.6, col: 0, ph: 3.5 },
    { x: 14, y: 41, len: 7, amp: 2.2, col: 3, ph: 4.9 }
  ];

  const STARS = [
    { x: 34, y: 20, r: 4, col: 2, ph: 0.0 },
    { x: 19, y: 34, r: 3, col: 4, ph: 0.33 },
    { x: 52, y: 24, r: 3, col: 2, ph: 0.55 },
    { x: 41, y: 51, r: 3, col: 2, ph: 0.78 },
    { x: 26, y: 13, r: 2, col: 5, ph: 0.22 },
    { x: 55, y: 42, r: 2, col: 3, ph: 0.65 }
  ];

  function drawScene(f) {
    const a = f / 36 * Math.PI * 2;
    // Curled ribbons in background layer
    for (const rb of RIBBONS) {
      const rx = rb.x + Math.sin(a + rb.ph) * 2.2;
      const ry = rb.y + Math.sin(a * 2 + rb.ph) * 1.8;
      ribbon(rx, ry, rb.len, rb.amp, 4.2, a * 2 + rb.ph, RAMPS[rb.col]);
    }
    // Tumbling colorful confetti slips
    for (const s of SLIPS) {
      const sx = s.x + Math.sin(a + s.ph) * 2.5;
      const sy = s.y + Math.cos(a + s.ph * 1.3) * 2.1;
      const ang = a * s.dir + s.ph;
      const tilt = Math.sin(a * s.sp + s.ph * 2);
      slip(sx, sy, s.w, s.h, ang, Math.abs(tilt) < 0.2 ? 0.2 : tilt, RAMPS[s.col]);
    }
    // Small sparkling diamonds
    for (let i = 0; i < 6; i++) {
      const dx = 10 + ((i * 11 + 3) % 48) + Math.sin(a + i * 1.3) * 2.2;
      const dy = 14 + ((i * 17) % 40) + Math.cos(a + i * 1.7) * 2.0;
      diamond(dx, dy, 2, RAMPS[(i + 2) % RAMPS.length]);
    }
    // Bright celebratory stars
    for (const st of STARS) {
      const p = 0.5 + 0.5 * Math.sin(a * 2 + st.ph * Math.PI * 2);
      const r = Math.max(2, Math.round(st.r * (0.65 + 0.45 * p)));
      const sx = st.x + Math.sin(a + st.ph * 5) * 1.4;
      const sy = st.y + Math.cos(a + st.ph * 4) * 1.5;
      star(sx, sy, r, RAMPS[st.col]);
    }
    // Crisp tiny round dots scattered around edges
    const dots = [[9, 19, 2], [58, 18, 4], [8, 49, 1], [59, 46, 2], [38, 10, 0], [21, 59, 3], [36, 59, 4]];
    for (let i = 0; i < dots.length; i++) {
      const [dx, dy, col] = dots[i];
      part(() => {
        const y = dy + Math.round(Math.sin(a + i) * 1.6);
        px(dx, y, RAMPS[col][2]);
        px(dx + 1, y, RAMPS[col][1]);
      }, C.K);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    drawScene(f);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_confetti_party_16bit;
},
function(){
const fx_dark_aura_16bit = (() => {
  const N = 68;
  const P = {
    K: "#120917", D: "#1d1029", P1: "#33174d", P2: "#572382",
    P3: "#8238bd", M: "#b85de8", L: "#e6a8ff", W: "#fff0ff",
    R0: "#7a1426", R1: "#d6293d", R2: "#ff6b3d", Y: "#ffd166"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const C = {};
  for (const k in P) {
    const v = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1; x <= x1b + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) tmp.fill(0, y * N + x0b, y * N + x1b + 1);
  }
  function plume(bx, by, h, baseW, waveAmp, waveFreq, ph, lean, flip) {
    for (let s = 0; s <= h; s++) {
      const t = s / h;
      const y = by - s;
      const sway = Math.sin(t * waveFreq - ph) * waveAmp * Math.pow(t, 0.78) + lean * t * t;
      const cx = bx + sway;
      const w = Math.max(0.6, baseW * Math.pow(1 - t, 0.85) * (1 + 0.18 * Math.sin(t * 7 - ph * 1.3)));
      for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
        const u = Math.abs(x - cx) / Math.max(1, w);
        const sideGlow = ((x - cx) * (flip ? -1 : 1) > 0 && u > 0.45 && t < 0.75) ? -0.14 : 0;
        const v = u * 0.72 + t * 0.45 + sideGlow + (dth(x, y) - 0.5) * 0.18;
        let col;
        if (u > 0.78 && t > 0.25 && t < 0.88) col = C.M;
        else if (u > 0.86) col = C.P3;
        else if (v < 0.34) col = C.D;
        else if (v < 0.56) col = C.P1;
        else if (v < 0.78) col = C.P2;
        else if (v < 0.94) col = C.P3;
        else col = C.M;
        px(x, y, col);
      }
    }
  }
  function drawScene(f) {
    const ph = f / 24 * Math.PI * 2;
    // Swirling shadow ground pool
    part(() => {
      for (let y = 47; y <= 60; y++) {
        for (let x = 11; x <= 57; x++) {
          const dx = (x - 34) / 22.5, dy = (y - 54) / 6.0;
          const d = dx * dx + dy * dy;
          if (d <= 1) {
            const ang = Math.atan2(dy, dx);
            const swirl = Math.sin(ang * 3 + d * 4 - ph);
            const col = d < 0.28 ? C.D : d < 0.58 ? (swirl > 0.2 ? C.P2 : C.P1) : (swirl > 0.15 ? C.P3 : C.D);
            px(x, y, col);
          }
        }
      }
    }, C.K);

    // Main writhing dark flame plumes (back layer)
    part(() => {
      plume(18, 54, 30, 7.2, 4.0, 5.2, ph + 1.2, -5.0, true);
      plume(50, 54, 32, 7.5, 4.2, 5.4, ph + 3.1, 4.8, false);
      plume(26, 54, 39, 8.8, 4.6, 5.8, ph + 0.5, -2.5, true);
      plume(42, 54, 37, 8.6, 4.5, 5.6, ph + 2.4, 2.8, false);
      plume(34, 55, 46, 11.2, 5.2, 6.2, ph, 0.5, false);
      // Hollow dark-violet inner core carving for dramatic RPG silhouette
      for (let y = 30; y <= 55; y++) {
        const t = (55 - y) / 25;
        const cx = 34 + Math.sin(t * 4.5 - ph) * 2.2;
        const hw = Math.max(0.5, (1 - t * 0.85) * 6.5);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = Math.abs(x - cx) / hw;
          if (u < 0.52) px(x, y, C.D);
          else if (u < 0.82) px(x, y, C.P1);
        }
      }
    }, C.K);

    // Bright lilac rim veins rising through the dark aura
    for (let v = 0; v < 3; v++) {
      part(() => {
        for (let s = 0; s < 30; s++) {
          const u = s / 30;
          const y = 52 - u * 35;
          const off = v === 0 ? -9 : v === 1 ? 0 : 9;
          const x = 34 + off * (1 - u * 0.5) + Math.sin(u * 7.5 - ph + v * 2.1) * (2.6 + v * 0.5);
          if ((s + f) % 7 === 0) continue;
          const col = u > 0.72 ? C.L : u > 0.4 ? C.M : C.P3;
          px(x, y, col);
          if (u < 0.55) px(x + 1, y, v === 1 ? C.W : C.M);
        }
      }, 0);
    }

    // Detached curling wisp licks near top
    for (let i = 0; i < 3; i++) {
      const u = ((f / 24) + i * 0.33) % 1;
      const wy = 24 - u * 16;
      const wx = 34 + (i === 0 ? -10 : i === 1 ? 2 : 11) + Math.sin(u * Math.PI * 2 + i * 2) * 3.5;
      part(() => {
        const r = Math.max(1, Math.round(3.2 * (1 - u)));
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= r * r * 0.9) {
              px(wx + dx, wy + dy, dy < 0 ? C.M : C.P2);
            }
          }
        }
        px(wx, wy - r, C.L);
      }, C.K);
    }

    // Rising magenta ground ring crest arc at bottom front
    part(() => {
      for (let x = 15; x <= 53; x++) {
        const dx = (x - 34) / 19;
        const y = 55 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 4.0;
        const wave = Math.sin(dx * 8 - ph * 2);
        if (wave > 0.25) { px(x, y - 1, C.L); px(x, y, C.M); }
        else { px(x, y, C.P3); }
      }
    }, C.K);

    // Rising crimson-orange tiny fire embers
    const embers = [
      { ox: -18, sp: 1, ph: 0.05 },
      { ox: -10, sp: 2, ph: 0.31 },
      { ox: 14, sp: 1, ph: 0.56 },
      { ox: 19, sp: 2, ph: 0.80 },
      { ox: -3, sp: 1, ph: 0.42 },
      { ox: 7, sp: 2, ph: 0.18 },
      { ox: -14, sp: 1, ph: 0.72 },
      { ox: 11, sp: 1, ph: 0.91 }
    ];
    for (let i = 0; i < embers.length; i++) {
      const e = embers[i];
      const u = ((f / 24) * e.sp + e.ph) % 1;
      const ey = 52 - u * 43;
      const ex = 34 + e.ox + Math.sin(u * Math.PI * 2 + i * 1.9) * 3.2;
      part(() => {
        if (u < 0.7) {
          px(ex, ey, C.Y);
          px(ex, ey + 1, C.R2);
          px(ex + (i % 2 ? 1 : -1), ey + 1, C.R1);
          if (i % 2 === 0) px(ex, ey + 2, C.R1);
        } else {
          px(ex, ey, C.R2);
          px(ex, ey + 1, C.R0);
        }
      }, C.K);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    main.fill(0);
    drawScene(f);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_dark_aura_16bit;
},
function(){
const fx_holy_ray_16bit = (() => {
  const N = 68;
  const P = {
    K: "#452e1b", B: "#855a24", G: "#d9a236", Y: "#f7ce56",
    L: "#ffeb99", C: "#fff8d6", W: "#fffef8",
    S0: "#7eaad6", S1: "#b8daf5", S2: "#e3f2ff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const C = {};
  for (const k in P) {
    const v = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1; x <= x1b + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) {
          if (!main[i]) main[i] = edge;
        }
      }
    }
    for (let y = y0b; y <= y1b; y++) tmp.fill(0, y * N + x0b, y * N + x1b + 1);
  }
  function feather(cx, cy, ang, len, wid, edge = C.B) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      const bound = Math.ceil(len + wid + 2);
      for (let dy = -bound; dy <= bound; dy++) {
        for (let dx = -bound; dx <= bound; dx++) {
          const u = (dx * ca + dy * sa) / len;
          const v = -dx * sa + dy * ca;
          if (Math.abs(u) > 1) continue;
          const curve = Math.sin((u + 1) * 1.3) * 0.9;
          const env = Math.pow(Math.max(0, 1 - u * u), 0.7) * wid;
          const notch = (u > 0.25 && u < 0.42 && v > 0.2) || (u < -0.3 && u > -0.45 && v < -0.3);
          if (notch && Math.abs(v - curve) > env * 0.55) continue;
          if (Math.abs(v - curve) <= env) {
            let col;
            if (Math.abs(v - curve) < 0.65) col = u < 0.4 ? C.W : C.S1;
            else if (v - curve < 0) col = u < -0.2 ? C.W : C.C;
            else col = Math.abs(v - curve) > env * 0.6 ? C.S1 : C.S2;
            px(cx + dx, cy + dy, col);
          }
        }
      }
      // Subtle quill tail tip
      const qx = cx - ca * (len + 2), qy = cy - sa * (len + 2);
      px(qx, qy, C.S0);
    }, edge);
  }
  function crossStar(cx, cy, rx, ry, diag, core, mid, edge) {
    cx = Math.round(cx); cy = Math.round(cy);
    part(() => {
      px(cx, cy, core);
      for (let k = 1; k <= rx; k++) {
        const col = k > rx * 0.68 ? mid : core;
        px(cx - k, cy, col); px(cx + k, cy, col);
        if (k < rx * 0.45) {
          px(cx - k, cy - 1, mid); px(cx + k, cy - 1, mid);
          px(cx - k, cy + 1, mid); px(cx + k, cy + 1, mid);
        }
      }
      for (let k = 1; k <= ry; k++) {
        const col = k > ry * 0.72 ? mid : core;
        px(cx, cy - k, col); px(cx, cy + k, col);
        if (k < ry * 0.42) {
          px(cx - 1, cy - k, mid); px(cx + 1, cy - k, mid);
          px(cx - 1, cy + k, mid); px(cx + 1, cy + k, mid);
        }
      }
      for (let k = 1; k <= diag; k++) {
        px(cx - k, cy - k, mid); px(cx + k, cy - k, mid);
        px(cx - k, cy + k, mid); px(cx + k, cy + k, mid);
      }
    }, edge);
  }
  function drawScene(f) {
    const a = f / 36 * Math.PI * 2;
    const pulse = Math.sin(a * 2);

    // Three gentle descending golden blessing light shafts
    const shafts = [
      { tx: 22, bx: 15, hw: 5.5, len: 47, ph: 0.2 },
      { tx: 34, bx: 34, hw: 8.5, len: 51, ph: 0.0 },
      { tx: 46, bx: 53, hw: 5.5, len: 46, ph: 0.5 }
    ];
    for (const s of shafts) {
      part(() => {
        for (let y = 10; y <= 10 + s.len; y++) {
          const t = (y - 10) / s.len;
          const cx = s.tx + (s.bx - s.tx) * t;
          const hw = s.hw * (0.45 + 0.75 * t) * (1 + 0.06 * Math.sin(a * 2 + s.ph * 6));
          for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
            const u = Math.abs(x - cx) / Math.max(1, hw);
            const flow = ((y - f * 2) % 14 + 14) % 14;
            const v = u * 0.75 + t * 0.52 + (dth(x, y) - 0.5) * 0.26 - (flow < 3 ? 0.14 : 0);
            if (t > 0.78 && dth(x, y) < (t - 0.78) * 4.5) continue;
            if (u > 0.85 && t > 0.65 && dth(x, y) < 0.5) continue;
            let col;
            if (v < 0.30) col = C.W;
            else if (v < 0.54) col = C.C;
            else if (v < 0.76) col = C.L;
            else if (v < 0.94) col = C.Y;
            else col = C.G;
            px(x, y, col);
          }
        }
      }, C.B);
    }

    // Soft glowing circular halo behind the top cross burst
    part(() => {
      const r = 9.5 + pulse * 0.8;
      for (let y = 7; y <= 29; y++) {
        for (let x = 23; x <= 45; x++) {
          const dx = x - 34, dy = y - 18;
          const d = Math.sqrt(dx * dx + dy * dy) / r;
          if (d <= 1) {
            if (d > 0.86 && dth(x, y) < 0.55) continue;
            px(x, y, d < 0.42 ? C.W : d < 0.72 ? C.C : C.L);
          }
        }
      }
    }, C.B);

    // Grand upper holy four-point cross flare
    crossStar(
      34, 18,
      Math.round(14 + pulse * 1.5),
      Math.round(11 + pulse * 1.2),
      Math.round(5 + pulse * 0.8),
      C.W, C.Y, C.K
    );

    // Subtle secondary lower golden cross glint
    crossStar(34, 42 + Math.round(Math.sin(a) * 1.5), 6, 8, 2, C.W, C.L, C.B);

    // Five sculpted drifting pure-white light feathers
    const feathers = [
      { bx: 15, by: 31, ang: -0.52, len: 7.5, wid: 2.8, ph: 0.0 },
      { bx: 52, by: 29, ang: 0.48, len: 7.2, wid: 2.7, ph: 1.4 },
      { bx: 24, by: 48, ang: -0.35, len: 8.2, wid: 3.1, ph: 2.7 },
      { bx: 44, by: 50, ang: 0.38, len: 7.6, wid: 2.8, ph: 4.1 },
      { bx: 35, by: 34, ang: -0.25, len: 6.2, wid: 2.4, ph: 5.2 }
    ];
    for (const ft of feathers) {
      const fx = ft.bx + Math.sin(a + ft.ph) * 2.8;
      const fy = ft.by + Math.sin(a * 2 + ft.ph) * 1.8;
      const fa = ft.ang + Math.sin(a + ft.ph) * 0.28;
      feather(fx, fy, fa, ft.len, ft.wid, C.K);
    }

    // Gentle floating golden sparkles
    const glints = [
      [11, 22, 0.0], [56, 20, 0.3], [14, 52, 0.6], [55, 48, 0.15], [27, 25, 0.45], [43, 37, 0.8]
    ];
    for (let i = 0; i < glints.length; i++) {
      const [gx, gy, ph0] = glints[i];
      const u = (f / 36 + ph0) % 1;
      const r = u < 0.25 ? 2 : u < 0.55 ? 3 : u < 0.8 ? 2 : 1;
      crossStar(gx + Math.sin(a + i) * 1.4, gy + Math.cos(a + i) * 1.4, r, r, 0, C.W, C.Y, C.B);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    drawScene(f);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_holy_ray_16bit;
},
function(){
const fx_smoke_poof_16bit = (() => {
  const N = 68;
  const P = {
    K: "#2b2438",
    S0: "#717a9c", S1: "#a6b2cf", S2: "#d5def2", S3: "#edf2fc", W: "#fffef8",
    B: "#633c18", G: "#f5b82e", Y: "#ffe66d", L: "#fff6ba",
    C0: "#3489bd", C1: "#8ee8ff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const C = {};
  for (const k in P) {
    const v = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1; x <= x1b + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) tmp.fill(0, y * N + x0b, y * N + x1b + 1);
  }
  function puff(cx, cy, r, useRim = true) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = (x - cx) / r, dy = (y - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        const l = -0.46 * dx - 0.54 * dy + 0.70 * z + (dth(x, y) - 0.5) * 0.14;
        let col;
        if (l > 0.80) col = C.W;
        else if (l > 0.56) col = C.S3;
        else if (l > 0.32) col = C.S2;
        else if (l > 0.12) col = C.S1;
        else col = C.S0;
        if (!useRim && d2 > 0.84 && dy > 0.25) col = C.S0;
        px(x, y, col);
      }
    }
  }
  function innerArc(cx, cy, r, a0, a1, col) {
    const steps = Math.max(4, Math.ceil(Math.abs(a1 - a0) * r * 1.6));
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, col);
    }
  }
  function star(cx, cy, r, core, mid, tip, edge) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      px(cx, cy, core);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? tip : k >= r - 1 ? mid : core;
        px(cx - k, cy, col); px(cx + k, cy, col);
        px(cx, cy - k, col); px(cx, cy + k, col);
      }
      if (r >= 2) {
        px(cx - 1, cy - 1, core); px(cx + 1, cy - 1, mid);
        px(cx - 1, cy + 1, mid); px(cx + 1, cy + 1, tip);
      }
    }, edge);
  }
  function drawScene(f) {
    const a = f / 24 * Math.PI * 2;
    const swell = Math.sin(a);
    const bounce = Math.abs(Math.sin(a));
    const radScale = 0.88 + 0.14 * bounce;
    const cx = 34, cy = 34;

    // Unified main billowy transformation cloud silhouette
    const lobes = [
      { ang: 0.0, dist: 12.2, r: 9.2 },
      { ang: 0.78, dist: 11.4, r: 8.6 },
      { ang: 1.57, dist: 10.6, r: 9.8 },
      { ang: 2.36, dist: 11.6, r: 8.8 },
      { ang: 3.14, dist: 12.4, r: 9.0 },
      { ang: 3.93, dist: 11.8, r: 8.5 },
      { ang: 4.71, dist: 12.2, r: 9.6 },
      { ang: 5.50, dist: 11.2, r: 8.8 }
    ];

    // Outer main cloud body
    part(() => {
      for (const lb of lobes) {
        const ang = lb.ang + Math.sin(a + lb.ang) * 0.08;
        const d = lb.dist * radScale;
        const r = lb.r * (0.94 + 0.08 * Math.sin(a * 2 + lb.ang * 2));
        puff(cx + Math.cos(ang) * d, cy + Math.sin(ang) * d, r);
      }
      puff(cx, cy, 13.8 * radScale);
      // Soft comic inner overlap crescents for fluffy multi-puff look
      innerArc(cx - 5, cy - 3, 6.2, 0.2, 2.3, C.S1);
      innerArc(cx + 6, cy - 4, 5.5, 1.0, 3.0, C.S1);
      innerArc(cx + 1, cy + 5, 7.0, 3.6, 5.6, C.S2);
    }, C.K);

    // Popping crisp foreground sub-puffs breaking outward
    const subs = [
      { ang: 0.4, dist: 14, r: 6.2 },
      { ang: 2.0, dist: 14, r: 5.8 },
      { ang: 3.6, dist: 13.5, r: 6.4 },
      { ang: 5.1, dist: 13.5, r: 5.9 }
    ];
    for (let i = 0; i < subs.length; i++) {
      const sb = subs[i];
      const u = (f / 24 + i * 0.25) % 1;
      const d = sb.dist + u * 8.5;
      const r = Math.max(2.2, sb.r * (1.0 - u * 0.55));
      part(() => {
        puff(cx + Math.cos(sb.ang) * d, cy + Math.sin(sb.ang) * d, r, false);
      }, C.K);
    }

    // Playful center cloud swirl lines (classic manga/RPG "PON!" feel)
    part(() => {
      innerArc(cx - 2, cy - 2, 4.5 + swell * 0.5, 3.2, 5.8, C.W);
      innerArc(cx - 2, cy - 2, 3.2, 0.3, 2.6, C.S1);
      innerArc(cx + 5, cy + 4, 4.0, 0.4, 2.5, C.S0);
    }, 0);

    // Bursting popping stars & cyan accent sparkles
    const stars = [
      { ang: -0.75, base: 18, col: 0, ph: 0.0 },
      { ang: -2.45, base: 19, col: 1, ph: 0.25 },
      { ang: 0.95, base: 19, col: 0, ph: 0.5 },
      { ang: 2.50, base: 18, col: 0, ph: 0.72 },
      { ang: -1.58, base: 20, col: 0, ph: 0.4 }
    ];
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      const u = (f / 24 + st.ph) % 1;
      const d = st.base + Math.sin(u * Math.PI) * 5.8;
      const sx = cx + Math.cos(st.ang) * d;
      const sy = cy + Math.sin(st.ang) * d;
      const r = Math.max(2, Math.round(2 + Math.sin(u * Math.PI) * 2.3));
      if (st.col === 1) star(sx, sy, r, C.W, C.C1, C.C1, C.C0);
      else star(sx, sy, r, C.W, C.Y, C.G, C.B);
    }

    // Small comic motion puff lines
    for (let i = 0; i < 4; i++) {
      const ang = i * 1.57 + 0.35 + swell * 0.06;
      const r0 = 22.5, r1 = 25.5;
      part(() => {
        px(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0, C.S3);
        px(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1, C.W);
      }, C.K);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    main.fill(0);
    drawScene(f);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_smoke_poof_16bit;
},
function(){
const fx_speed_lines_16bit = (() => {
  const N = 68;
  const P = {
    K: "#1d2f4d",
    B0: "#2866a6", B1: "#4a9ee0", B2: "#8cd6fa",
    C: "#c9f1ff", M: "#baffeb", W: "#fffef8"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const C = {};
  for (const k in P) {
    const v = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1; x <= x1b + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) tmp.fill(0, y * N + x0b, y * N + x1b + 1);
  }
  function streak(cx, cy, len, thick, tint = 0) {
    const xL = cx - len * 0.5, xR = cx + len * 0.5;
    if (xR < 7 || xL > N - 8) return;
    const clL = Math.max(6, Math.round(xL));
    const clR = Math.min(N - 7, Math.round(xR));
    if (clR - clL < 4) return;
    part(() => {
      for (let x = clL; x <= clR; x++) {
        const u = (x - xL) / len;
        if (u < 0 || u > 1) continue;
        // Fade gracefully near left/right safe bounds so no flat cut occurs
        const safe = Math.min(1, (x - 5.5) / 5, (N - 6.5 - x) / 5);
        const env = (u < 0.72 ? u / 0.72 : (1 - u) / 0.28) * safe;
        const hw = env * thick;
        const y0 = Math.round(cy - hw);
        const y1 = Math.round(cy + hw);
        for (let y = y0; y <= y1; y++) {
          let col;
          if (y === y0 && hw >= 0.8) col = C.W;
          else if (u > 0.58) col = tint === 2 ? C.M : C.W;
          else if (y - cy > 0.45 && thick >= 1.8) col = tint === 1 ? C.B1 : C.B2;
          else col = tint === 1 ? C.B2 : C.C;
          px(x, y, col);
        }
      }
    }, C.K);
  }
  function curlWind(cx, cy, len, curlR, phase, dir = 1) {
    part(() => {
      for (let s = 0; s <= len; s++) {
        const u = s / len;
        const x = cx - len * 0.5 + s;
        if (x < 7 || x > N - 8) continue;
        const y = cy + Math.sin(u * Math.PI * 2.1 - phase) * 2.6 * dir;
        const th = Math.max(0.7, Math.sin(u * Math.PI) * 2.2);
        for (let dy = -Math.floor(th); dy <= Math.floor(th); dy++) {
          const col = dy < 0 ? C.W : u > 0.55 ? C.C : dy > 0 ? C.B1 : C.B2;
          px(x, y + dy, col);
        }
      }
      // Spiral gust curl at trailing end
      const ex = cx - len * 0.5 + 3;
      const ey = cy - curlR * dir + Math.sin(-phase) * 1.4 * dir;
      if (ex >= 9 && ex <= N - 11) {
        for (let i = 0; i <= 16; i++) {
          const a = i / 16 * Math.PI * 1.95;
          const r = curlR * (1 - i / 20);
          const px0 = ex + Math.cos(a) * r;
          const py0 = ey + Math.sin(a) * r * dir;
          px(px0, py0, i < 6 ? C.W : C.C);
          px(px0, py0 + dir, C.B2);
        }
      }
    }, C.K);
  }
  function drawScene(f) {
    const ph = f / 24;
    const wave = ph * Math.PI * 2;

    // Two dramatic aerodynamic S-curling gust ribbons
    const cx1 = 36 + Math.sin(wave) * 3.5;
    curlWind(cx1, 25, 42, 4.4, wave * 2, -1);
    const cx2 = 32 - Math.sin(wave) * 3.2;
    curlWind(cx2, 43, 40, 4.0, wave * 2 + 1.8, 1);

    // Wide crisp hero wind lance sweeping across center
    const heroX = ((ph * 54 + 28) % 54) + 7;
    streak(34, 34 + Math.sin(wave) * 1.2, 52, 2.7, 0);
    streak(heroX, 34 + Math.sin(wave) * 1.2, 20, 2.1, 2);

    // Parallax fast streaks zipping left-to-right
    const lines = [
      { y: 15, len: 28, th: 1.5, off: 0.05, t: 1 },
      { y: 19, len: 20, th: 1.1, off: 0.52, t: 0 },
      { y: 29, len: 24, th: 1.3, off: 0.28, t: 2 },
      { y: 39, len: 26, th: 1.4, off: 0.72, t: 1 },
      { y: 49, len: 24, th: 1.5, off: 0.18, t: 0 },
      { y: 53, len: 18, th: 1.1, off: 0.61, t: 1 },
      { y: 12, len: 16, th: 1.0, off: 0.40, t: 0 },
      { y: 56, len: 17, th: 1.0, off: 0.85, t: 2 }
    ];
    for (const ln of lines) {
      const u = (ph + ln.off) % 1;
      const x = 6 + u * 56;
      streak(x, ln.y, ln.len, ln.th, ln.t);
      streak(x - 56, ln.y, ln.len, ln.th, ln.t);
      streak(x + 56, ln.y, ln.len, ln.th, ln.t);
    }

    // Crisp darting speed flecks
    for (let i = 0; i < 6; i++) {
      const u = (ph * 2 + i * 0.17) % 1;
      const x = 10 + u * 48;
      const y = 17 + (i * 7) % 36;
      part(() => {
        px(x, y, C.W); px(x - 1, y, C.W); px(x - 2, y, C.C); px(x - 3, y, C.B2);
      }, C.B0);
    }

    // Anchor left-right visual balance subtly at edge caps
    part(() => {
      px(6, 34, C.C); px(61, 34, C.W);
    }, C.K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    main.fill(0);
    drawScene(f);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_speed_lines_16bit;
},
function(){
const bld_village_well_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  const K = "#251728";
  let cur = main, oy = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    const X = Math.round(x), Y = Math.round(y) + oy;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(X, Y - oy) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  function shingle(x, y, y0, rh, tw, r) {
    const row = Math.floor((y - y0) / rh), ky = mod(y - y0, rh);
    const kx = mod(x + (row & 1) * (tw >> 1), tw);
    if (ky === rh - 1) return r[0];
    if (kx === 0) return r[1];
    if (ky === 0 && kx < tw - 2) return r[3];
    return r[2];
  }
  function spark(f, at, x, y, c = "#ffe45c") {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 1, 2, 3, 3, 2, 1, 0][t];
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : "#ffffff";
        px(x - k, y, cc); px(x + k, y, cc); px(x, y - k, cc); px(x, y + k, cc);
      }
    }, r > 1 ? "#a8621c" : null);
  }
  function tuft(x, y, sway) {
    part(() => {
      const G = ["#2a7a3c", "#4fae45", "#9bd655"];
      [[-3, 3, 1], [-1, 5, 2], [1, 4, 1], [3, 3, 0]].forEach(([d, h, c]) => {
        for (let j = 0; j < h; j++) px(x + d + (j > h - 3 ? sway : 0), y - j, G[c]);
      });
      rect(x - 4, y, 9, 2, G[0]);
      rect(x - 3, y, 6, 1, G[1]);
    });
  }

  const ST = ["#45415c", "#625e7c", "#85819c", "#aaa6bc", "#cfccda", "#ece9f2"];
  const WD = ["#3f1e1c", "#66301f", "#8f4a24", "#b86c30", "#dd9a48", "#f5c772"];
  function stone(x, y) {
    const u = Math.max(-1, Math.min(1, (x - 36) / 25));
    const v = y - Math.round(4 * Math.sqrt(1 - u * u)) - 47;
    const row = Math.floor(v / 5);
    const col = q => Math.floor((Math.asin(Math.max(-1, Math.min(1, (q - 36) / 25))) + row * 0.23) / 0.46);
    if (mod(v, 5) === 0 || col(x) !== col(x - 1)) return ST[1];
    let i = u < -0.7 ? 3 : u < -0.2 ? 4 : u < 0.3 ? 3 : u < 0.7 ? 2 : 1;
    if (mod(v, 5) === 1) i++;
    if (mod(col(x) * 7 + row * 3, 4) === 0) i--;
    return ST[Math.max(0, Math.min(5, i))];
  }
  function post(x0) {
    part(() => rect(x0, 21, 5, 26, (x, y) => mod(y + (x - x0) * 3, 11) === 0 && x > x0 ? WD[1] : WD[[4, 3, 3, 2, 1][x - x0]]));
  }

  function scene(f) {
    const lift = Math.round(3 * Math.sin(f * Math.PI / 24));
    part(() => { rect(12, 48, 49, 14, stone); oval(36, 61, 24, 3.5, stone); });
    part(() => {
      for (const [x, y] of [[16, 62], [17, 62], [18, 63], [17, 61], [50, 63], [51, 63], [52, 62], [55, 60], [28, 65], [29, 65]]) px(x, y, "#4f9a48");
      px(17, 61, "#9bd655"); px(52, 62, "#9bd655");
    }, null);
    part(() => oval(36, 48, 26, 6, ST[1]));
    part(() => oval(36, 46, 26, 6, (x, y) => {
      const seg = q => Math.floor(Math.atan2((y - 46) / 6, (q - 36) / 26) / 0.5);
      if (seg(x) !== seg(x - 1)) return ST[2];
      return y < 43 ? ST[3] : x < 30 ? ST[5] : x < 48 ? ST[4] : ST[3];
    }));
    part(() => oval(36, 46, 20, 3.5, (x, y) => {
      if (y <= 43) return "#171226";
      if (mod(x + y * 5 - Math.floor(f / 3), 16) < 3) return "#5a9be0";
      return y <= 45 ? "#1d2b55" : "#2c5294";
    }));
    post(14);
    post(54);
    part(() => rect(19, 23, 35, 3, (x, y) => y === 23 ? WD[4] : y === 24 ? WD[2] : WD[1]));
    part(() => poly([[36, 7], [62, 21], [10, 21]], (x, y) => shingle(x, y, 6, 4, 6, x <= 36 ? [WD[1], WD[2], WD[3], WD[4]] : [WD[0], WD[1], WD[2], WD[3]])));
    part(() => poly([[36, 4], [66, 20], [66, 23], [36, 8], [6, 23], [6, 20]], (x, y) => x < 36 ? (mod(x, 8) === 0 ? WD[3] : WD[4]) : (mod(x, 8) === 0 ? WD[1] : WD[2])));
    part(() => { oval(36, 5, 2, 2, "#e8b84a"); px(35, 4, "#fff6b0"); });
    part(() => {
      oval(36, 29, 3.5, 3.5, WD[3]);
      const a = lift * 0.55;
      for (let k = 0; k < 4; k++) line(36, 29, 36 + Math.cos(a + k * 1.5708) * 3, 29 + Math.sin(a + k * 1.5708) * 3, WD[1]);
      rect(36, 29, 1, 1, "#f4f1ff");
    });
    const by = 37 + lift;
    part(() => rect(36, 32, 1, by - 36, (x, y) => mod(y - lift, 3) === 0 ? "#a87a3c" : "#eac47a"));
    part(() => { line(30, by - 1, 33, by - 4, "#4a3d58"); line(33, by - 4, 39, by - 4, "#4a3d58"); line(39, by - 4, 42, by - 1, "#4a3d58"); }, null);
    part(() => poly([[29, by], [43, by], [41, by + 9], [31, by + 9]], (x, y) => {
      if (y === by + 3 || y === by + 7) return x < 34 ? ST[4] : x < 39 ? ST[2] : ST[1];
      if (mod(x - 29, 3) === 0) return WD[1];
      return x < 33 ? WD[5] : x < 38 ? WD[4] : WD[2];
    }));
    part(() => { oval(36, by, 7, 1.6, WD[5]); oval(36, by, 5, 0.7, "#4f9fe8"); px(33, by, "#d8f4ff"); px(34, by, "#d8f4ff"); });
    for (const [x, off] of [[40, 0], [32, 8]]) {
      const t = (f + off) % 16, y = by + 11 + Math.floor(t * t / 10);
      if (y <= 49) part(() => { px(x, y - 1, "#8fd4ff"); px(x, y, "#e4f8ff"); }, "#1c3f78");
    }
    tuft(10, 63, Math.round(Math.sin(f * Math.PI / 12)));
    tuft(62, 63, Math.round(Math.sin(f * Math.PI / 12 + 2)));
    spark(f, 2, 23, 45, "#8fd4ff");
    spark(f, 18, 49, 46, "#8fd4ff");
    spark(f, 32, 32, by + 3, "#8fd4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    temp.fill(0);
    oy = 0;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_village_well_16bit;
},
function(){
const bld_windmill_white_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  const K = "#251728";
  let cur = main, oy = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    const X = Math.round(x), Y = Math.round(y) + oy;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(X, Y - oy) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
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
  function mod(a, b) { return ((a % b) + b) % b; }
  function shingle(x, y, y0, rh, tw, r) {
    const row = Math.floor((y - y0) / rh), ky = mod(y - y0, rh);
    const kx = mod(x + (row & 1) * (tw >> 1), tw);
    if (ky === rh - 1) return r[0];
    if (kx === 0) return r[1];
    if (ky === 0 && kx < tw - 2) return r[3];
    return r[2];
  }
  function tuft(x, y, sway) {
    part(() => {
      const G = ["#2a7a3c", "#4fae45", "#9bd655"];
      [[-3, 3, 1], [-1, 5, 2], [1, 4, 1], [3, 3, 0]].forEach(([d, h, c]) => {
        for (let j = 0; j < h; j++) px(x + d + (j > h - 3 ? sway : 0), y - j, G[c]);
      });
      rect(x - 4, y, 9, 2, G[0]);
      rect(x - 3, y, 6, 1, G[1]);
    });
  }

  const PL = ["#8e86a8", "#b4abc4", "#d6cdd8", "#efe7e2", "#fffaf0"];
  const RD = ["#6e1230", "#a31b30", "#d43134", "#f25a45", "#ff9a72"];
  const WD = ["#3f1e1c", "#66301f", "#8f4a24", "#b86c30", "#dd9a48", "#f5c772"];
  function tower(x, y) {
    const u = (x - 36) / (11 + (y - 27) * 6 / 36);
    let i = u < -0.8 ? 3 : u < -0.2 ? 4 : u < 0.35 ? 3 : u < 0.7 ? 2 : 1;
    if (mod(x * 13 + y * 7, 31) === 0) i--;
    if (mod(x * 5 + y * 11, 47) === 0) i--;
    if (y < 33) i -= 1;
    return PL[Math.max(0, i)];
  }
  function blade(a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    part(() => {
      for (let y = 3; y <= 57; y++) {
        for (let x = 9; x <= 63; x++) {
          const dx = x - 36, dy = y - 30;
          const u = dx * ca + dy * sa, v = dy * ca - dx * sa;
          if (u >= 0 && u <= 25 && v >= -1 && v <= 0.8) px(x, y, v < 0 ? WD[4] : WD[2]);
          else if (u >= 6 && u <= 24.4 && v > 0.8 && v <= 7.6) {
            if (v > 6.2 || u > 23 || u < 7.3) px(x, y, WD[3]);
            else if (mod(u - 7.3, 4) < 1 || (v > 3.2 && v < 4.2)) px(x, y, "#c99456");
            else px(x, y, v < 3.2 ? "#fff6dc" : "#efdcb4");
          }
        }
      }
    });
  }

  function scene(f) {
    part(() => poly([[25, 27], [47, 27], [53, 63], [19, 63]], tower));
    part(() => poly([[20, 57], [52, 57], [53, 63], [19, 63]], (x, y) => {
      if (y === 57 || y === 60 || mod(x + (y > 60 ? 3 : 0), 7) === 0) return "#6e6888";
      return x < 30 ? "#c4bfd2" : x < 44 ? "#a8a2bc" : "#87809e";
    }));
    part(() => { oval(36, 53, 5, 5, "#cdb9a6"); rect(31, 53, 11, 11, "#cdb9a6"); }, "#5a4a60");
    part(() => { oval(36, 54, 3.5, 4, WD[2]); rect(33, 54, 7, 10, (x) => x === 36 ? WD[0] : x < 36 ? WD[3] : WD[2]); });
    rect(34, 58, 1, 1, "#ffd85a");
    rect(38, 58, 1, 1, "#ffd85a");
    for (const [x, y] of [[26, 46], [44, 39]]) {
      part(() => { rect(x, y, 4, 5, "#6fc0ee"); rect(x, y, 2, 2, "#d5f3ff"); rect(x, y + 2, 4, 1, WD[2]); });
    }
    part(() => poly([[36, 9], [48, 22], [52, 29], [20, 29], [24, 22]], (x, y) => {
      const u = (x - 36) / (1 + (y - 9) * 0.82);
      const r = u < -0.15 ? [RD[1], RD[2], RD[3], RD[4]] : u < 0.45 ? [RD[1], RD[1], RD[2], RD[3]] : [RD[0], RD[0], RD[1], RD[2]];
      return shingle(x, y - Math.round(u * u * 2), 9, 4, 5, r);
    }));
    part(() => { oval(36, 8, 2, 2, "#e8b84a"); px(35, 7, "#fff6b0"); rect(36, 4, 1, 3, "#8a5a1a"); });
    const a = f * Math.PI / 48 + 0.42;
    for (let k = 0; k < 4; k++) blade(a + k * Math.PI / 2);
    part(() => { oval(36, 30, 3.5, 3.5, WD[2]); oval(35.5, 29.5, 2, 2, "#e8b84a"); px(35, 29, "#fff6b0"); });
    part(() => {
      oval(36, 64, 21, 1.5, "#4fae45");
      rect(20, 65, 33, 1, "#2a7a3c");
    });
    const s = Math.round(Math.sin(f * Math.PI / 12));
    tuft(17, 63, s);
    tuft(55, 63, -s);
    for (const [x, c] of [[23, "#ffe45c"], [27, "#ff8fb0"], [47, "#ffffff"], [51, "#ffe45c"]]) {
      part(() => { px(x, 62, c); px(x - 1, 63, c); px(x + 1, 63, c); px(x, 63, "#f08a24"); px(x, 64, c); }, "#2a5a34");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    temp.fill(0);
    oy = 0;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_windmill_white_16bit;
},
function(){
const bld_wooden_barn_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  const K = "#251728";
  let cur = main, oy = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    const X = Math.round(x), Y = Math.round(y) + oy;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(X, Y - oy) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  function shingle(x, y, y0, rh, tw, r) {
    const row = Math.floor((y - y0) / rh), ky = mod(y - y0, rh);
    const kx = mod(x + (row & 1) * (tw >> 1), tw);
    if (ky === rh - 1) return r[0];
    if (kx === 0) return r[1];
    if (ky === 0 && kx < tw - 2) return r[3];
    return r[2];
  }
  function spark(f, at, x, y, c = "#ffe45c") {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 1, 2, 3, 3, 2, 1, 0][t];
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : "#ffffff";
        px(x - k, y, cc); px(x + k, y, cc); px(x, y - k, cc); px(x, y + k, cc);
      }
    }, r > 1 ? "#a8621c" : null);
  }

  const RD = ["#5c0f26", "#8c1a2c", "#bd2832", "#de4038", "#f4704e"];
  const RF = ["#33202f", "#4f3242", "#72495a", "#9a6c74"];
  function scene(f) {
    const white = (x, y) => {
      const s = mod(x + y - f * 4, 96);
      return s < 5 ? "#ffffff" : s < 8 ? "#fffbe6" : x > 46 ? "#cfc4cc" : "#e9e0d6";
    };
    const planks = (x, y) => {
      if (mod(x - 12, 5) === 0) return x > 46 ? RD[0] : RD[1];
      let i = x < 24 ? 3 : x < 48 ? 2 : 1;
      if (mod(x - 12, 5) === 1) i++;
      if (mod(x * 7 + y * 3, 37) === 0) i--;
      return RD[i];
    };
    part(() => poly([[12, 63], [12, 37], [19, 25], [36, 17], [53, 25], [60, 37], [60, 63]], planks));
    part(() => poly([[7, 37], [16, 22], [36, 12], [56, 22], [65, 37], [61, 40], [53, 27], [36, 19], [19, 27], [11, 40]], (x, y) =>
      shingle(x, y, 12, 3, 5, x < 36 ? [RF[1], RF[1], RF[2], RF[3]] : [RF[0], RF[0], RF[1], RF[2]])));
    part(() => { line(11, 40, 19, 27, white); line(19, 27, 36, 19, white); line(36, 19, 53, 27, white); line(53, 27, 61, 40, white); }, "#5c2a34");
    part(() => rect(12, 39, 49, 3, white));
    part(() => rect(29, 24, 15, 12, white));
    part(() => rect(31, 26, 11, 8, (x, y) => {
      if (y < 29) return "#2c1420";
      return mod(x * 3 + y * 5, 7) < 2 ? "#c8861c" : mod(x + y * 2, 5) === 0 ? "#fff09a" : "#f0bc36";
    }), "#4a1a28");
    part(() => { line(32, 34, 30, 37, "#f0bc36"); line(36, 34, 36, 37, "#fff09a"); line(41, 34, 43, 36, "#f0bc36"); line(34, 34, 34, 35, "#c8861c"); }, "#6a3a10");
    part(() => rect(21, 44, 31, 20, white));
    for (const x0 of [23, 37]) {
      part(() => rect(x0, 46, 13, 18, (x, y) => mod(x - x0, 4) === 3 ? RD[0] : x0 < 30 ? RD[2] : RD[1]), "#4a1a28");
      part(() => { line(x0, 47, x0 + 12, 62, white); line(x0 + 1, 47, x0 + 12, 61, white); line(x0 + 12, 47, x0, 62, white); line(x0 + 11, 47, x0, 61, white); rect(x0, 46, 13, 2, white); rect(x0, 62, 13, 2, white); }, null);
    }
    rect(35, 53, 1, 4, "#ffd85a");
    rect(37, 53, 1, 4, "#c8861c");
    for (const x of [14, 54]) {
      part(() => rect(x, 46, 5, 7, white));
      rect(x + 1, 47, 3, 5, "#2c3f72");
      rect(x + 1, 47, 1, 2, "#a8e4ff");
      rect(x + 1, 49, 3, 1, "#e9e0d6");
    }
    part(() => rect(6, 55, 13, 9, (x, y) => {
      if (x === 9 || x === 15) return "#a8481c";
      return y === 55 ? "#fff09a" : mod(x * 5 + y * 3, 8) < 2 ? "#c8861c" : y > 60 ? "#d99a24" : "#f4c63e";
    }));
    const t = 0.95 * Math.sin(f * Math.PI / 24), s = Math.cos(t);
    part(() => rect(36, 8, 1, 5, "#c8861c"));
    part(() => {
      line(36 - 7 * s, 10, 36 + 7 * s, 10, "#e8b84a");
      px(36 + 6 * s, 9, "#ffe47a"); px(36 + 6 * s, 11, "#e8b84a");
      const rows = [".....RR..", ".....GGY.", "G....GG..", "GG..GGG..", ".GGGGGG..", "..GGGG...", "...G....."];
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          px(36 + (i - 4) * s + Math.sin(t) * 0.6, 3 + j - (j > 5 ? 1 : 0), row[i] === "R" ? "#f4463c" : row[i] === "Y" ? "#ff9c24" : j < 4 ? "#ffe47a" : "#f0b830");
        }
      });
    });
    spark(f, 6, 25, 44);
    spark(f, 30, 49, 40);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    temp.fill(0);
    oy = 0;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_wooden_barn_16bit;
},
function(){
const bld_small_church_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  const K = "#251728";
  let cur = main, oy = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    const X = Math.round(x), Y = Math.round(y) + oy;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(X, Y - oy) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  function shingle(x, y, y0, rh, tw, r) {
    const row = Math.floor((y - y0) / rh), ky = mod(y - y0, rh);
    const kx = mod(x + (row & 1) * (tw >> 1), tw);
    if (ky === rh - 1) return r[0];
    if (kx === 0) return r[1];
    if (ky === 0 && kx < tw - 2) return r[3];
    return r[2];
  }
  function spark(f, at, x, y, c = "#ffe45c") {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 1, 2, 3, 3, 2, 1, 0][t];
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : "#ffffff";
        px(x - k, y, cc); px(x + k, y, cc); px(x, y - k, cc); px(x, y + k, cc);
      }
    }, r > 1 ? "#a8621c" : null);
  }

  const RD = ["#6e1230", "#a31b30", "#d43134", "#f25a45", "#ff9a72"];
  const WL = ["#948bae", "#bbb2ca", "#ddd4db", "#f4ece4", "#fffbf2"];
  const WD = ["#3f1e1c", "#66301f", "#8f4a24", "#b86c30", "#dd9a48"];
  function wall(x, y) {
    if (mod(y, 6) === 0 && mod(x + Math.floor(y / 6) * 5, 11) < 4) return x > 46 ? WL[0] : WL[1];
    return x < 22 ? WL[4] : x < 46 ? WL[3] : WL[2];
  }
  function roof(split) {
    return (x, y) => shingle(x, y, 8, 3, 5, x < split ? [RD[1], RD[2], RD[3], RD[4]] : [RD[0], RD[1], RD[2], RD[3]]);
  }

  function scene(f) {
    part(() => rect(28, 17, 17, 23, (x, y) => y < 20 ? WL[1] : x < 32 ? WL[4] : x < 40 ? WL[3] : WL[1]));
    part(() => { oval(36, 23, 5, 4, "#3a2440"); rect(31, 23, 11, 8, "#3a2440"); });
        const swing = Math.sin(f * Math.PI / 12);
    part(() => {
      const rows = [1, 2, 2, 3, 3, 4];
      rows.forEach((w, j) => {
        const c = 36 + Math.round(swing * (j + 1) * 0.42);
        for (let i = -w; i <= w; i++) px(c + i, 21 + j, i < -w / 2 ? "#fff6b0" : i < w / 3 ? "#f4c23c" : "#c8861c");
      });
      px(36 - swing * 3, 27, "#f4c23c");
      px(36 - swing * 3, 28, "#c8861c");
    });
    part(() => rect(36, 19, 1, 2, "#c9bcc8"), null);
    part(() => poly([[36, 8], [47, 18], [25, 18]], roof(36)));
    part(() => rect(25, 18, 23, 1, (x) => x < 36 ? RD[4] : RD[2]));
    part(() => { rect(35, 3, 2, 7, "#f4c23c"); rect(33, 4, 6, 2, "#f4c23c"); px(35, 3, "#fff6b0"); px(33, 4, "#fff6b0"); });
    part(() => poly([[12, 63], [12, 48], [36, 33], [60, 48], [60, 63]], wall));
    part(() => poly([[36, 29], [65, 47], [62, 51], [36, 36], [10, 51], [7, 47]], roof(36)));
    part(() => { line(10, 51, 36, 36, "#f4ece4"); line(36, 36, 62, 51, "#bbb2ca"); }, "#5c2a44");
    const glow = (Math.sin(f * Math.PI / 12) + 1) / 2;
    part(() => oval(36, 44, 6.5, 6.5, (x, y) => x + y < 80 ? "#ddd4db" : "#948bae"));
    part(() => oval(36, 44, 4.6, 4.6, (x, y) => {
      const dx = x - 36, dy = y - 44, d = Math.hypot(dx, dy);
      if (d < 1.6) return glow > 0.5 ? "#fffbe0" : "#ffe46a";
      if (dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy)) return "#4a2a50";
      const k = Math.floor((Math.atan2(dy, dx) + Math.PI) / (Math.PI / 4)) % 8;
      const dim = ["#d8344a", "#e8861c", "#2f74d8", "#2a9a5a", "#d8344a", "#8a4ad0", "#2f74d8", "#e8b020"];
      const lit = ["#ff7a80", "#ffc04a", "#6ab8ff", "#62dc8a", "#ff7a80", "#c48aff", "#6ab8ff", "#ffe46a"];
      return (glow > 0.66 || (glow > 0.33 && (x + y) % 2 === 0)) ? lit[k] : dim[k];
    }), "#4a2a50");
    part(() => { oval(36, 57, 6, 4.5, "#cbbfc8"); rect(30, 57, 13, 7, "#cbbfc8"); }, "#5a4a60");
    part(() => {
      const c = (x) => x === 36 ? WD[0] : mod(x, 3) === 0 ? WD[1] : x < 36 ? WD[3] : WD[2];
      oval(36, 57, 4.3, 3.5, c); rect(32, 57, 9, 7, c);
    });
    rect(34, 59, 1, 1, "#ffd85a");
    rect(38, 59, 1, 1, "#ffd85a");
    for (const x of [18, 50]) {
      part(() => { oval(x + 2, 53, 2.6, 2.6, "#ffcf4a"); rect(x, 53, 5, 6, "#ffcf4a"); }, "#6a4a58");
      rect(x, 56, 5, 3, "#f59a2c");
      rect(x + 2, 51, 1, 8, "#8f4a24");
      rect(x, 55, 5, 1, "#8f4a24");
      rect(x, 52, 1, 2, "#fff6c0");
      rect(x - 1, 60, 7, 1, "#bbb2ca");
    }
    for (const [x, s] of [[13, 1], [59, -1]]) {
      part(() => {
        oval(x, 61, 5, 3, "#2f8a3e");
        oval(x - 1, 60, 3, 2, "#5cb646");
        px(x - 2, 59, "#a2da58"); px(x - 1, 59, "#a2da58");
        px(x + s * 2, 61, "#ff8fb0"); px(x - s * 2, 62, "#ffffff");
      });
    }
    spark(f, 4, 41, 39);
    spark(f, 26, 30, 45);
    spark(f, 16, 46, 9);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    temp.fill(0);
    oy = 0;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_small_church_16bit;
}
]);
