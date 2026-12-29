window.pixelBatch("7271-16bit",[
function(){
const hippo_wide_jaw_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cmap = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cmap[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cmap[h] = v;
    return v;
  }
  const K = col("#251728");
  const W = col("#fffef8");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = typeof c === "string" ? col(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(N - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const SKIN = ["#362d3d", "#594c63", "#82738f", "#b09eba", "#d8cade"];
  const MOUTH = ["#451226", "#7a2440", "#b84660", "#e67890", "#ffabc0"];
  const TONGUE = ["#a83350", "#db5c78", "#ff90a6", "#ffc8d2"];
  const TOOTH = ["#aba3b5", "#d9d2e0", "#f5f0f8", "#ffffff"];

  function drawTooth(x, y, w, h, topShade) {
    part(() => {
      rect(x, y, w, h, TOOTH[2]);
      rect(x, y + (topShade ? 0 : h - 1), w, 1, topShade ? TOOTH[0] : TOOTH[1]);
      rect(x + w - 1, y, 1, h, TOOTH[0]);
      px(x, y + (topShade ? 1 : 0), W);
      if (w >= 4 && h >= 4) px(x + 1, y + (topShade ? 1 : 0), W);
    }, K);
  }

  function render(f) {
    // Relaxed lazy open-and-close hippo yawn cycle (frame 0 starts wide open & charming!)
    const ph = (f / 48) * Math.PI * 2;
    const raw = (1 + Math.cos(ph)) * 0.5;
    const open = Math.pow(raw, 0.85);
    const upperY = Math.round(28 - open * 7);
    const lowerY = Math.round(36 + open * 11);
    const midY = Math.round((upperY + lowerY) * 0.5);
    const mouthH = Math.max(2, lowerY - upperY);

    // Big rounded rear pink inner throat cavern
    part(() => {
      ell(34, midY, 19.5, Math.max(5, mouthH * 0.56 + 4.5), (x, y, u, v) => {
        const d = u * u + v * v;
        if (d < 0.28) return MOUTH[0];
        if (d < 0.55) return MOUTH[1];
        if (v < -0.1) return MOUTH[2];
        return MOUTH[3];
      });
      // Ribbed upper roof palate arches inside wide open yawn
      if (open > 0.3) {
        for (let r = 0; r < 3; r++) {
          const ry = upperY + 4 + r * 3;
          seg(26 + r * 2, ry, 42 - r * 2, ry, MOUTH[4]);
        }
      }
      // Cute plump bobbing pink tongue resting at bottom of wide mouth!
      const tWiggle = Math.round(Math.sin(ph * 2) * 0.6);
      ell(34, lowerY - 3 - Math.round(open * 1.2) + tWiggle, 11.5, 4.8, (x, y, u, v) => {
        if (v < -0.35 && Math.abs(u) < 0.5) return TONGUE[3];
        if (v > 0.5) return TONGUE[0];
        if (Math.abs(u) < 0.12 && v < 0.3) return TONGUE[0];
        return TONGUE[2];
      });
    }, K);

    // Chunky upper lip arch & plump rounded hippo snout dome!
    part(() => {
      ell(34, upperY - 4, 21.5, 9.8, (x, y, u, v) => {
        const l = -0.35 * u - 0.6 * v;
        if (v > 0.65) return MOUTH[3]; // soft pink upper lip rim
        if (l > 0.48) return SKIN[4];
        if (l > 0.08) return SKIN[3];
        if (l > -0.35) return SKIN[2];
        return SKIN[1];
      });
      // Two cute plump curved hippo nostrils (clearly nostrils, angled slightly outward!)
      for (const nx of [25, 43]) {
        const dir = nx < 34 ? -1 : 1;
        ell(nx, upperY - 7, 4.4, 3.3, (x, y, u, v) => {
          if (v < -0.3) return SKIN[4];
          if (v > 0.55) return SKIN[1];
          return SKIN[3];
        });
        seg(nx - dir, upperY - 8, nx + dir * 1.4, upperY - 6, "#211626");
        seg(nx - dir, upperY - 7, nx + dir * 1.2, upperY - 5, "#211626");
        px(nx - dir * 1.5, upperY - 9, SKIN[4]);
      }
      // Subtle whisker pore dimples flanking snout
      for (const [wx, wy] of [[16, -3], [19, -1], [49, -1], [52, -3]]) {
        px(wx, upperY + wy, SKIN[1]);
      }
    }, K);

    // Upper row of chunky square ivory teeth/molars peeking down
    if (open > 0.08) {
      const th = Math.min(5, Math.round(2 + open * 3.0));
      for (const tx of [22, 28, 36, 42]) {
        drawTooth(tx, upperY + 1, 4, th, true);
      }
      drawTooth(32, upperY + 1, 4, Math.max(2, th - 1), true);
    }

    // Thick rosy-lilac lower jaw base wrapping beneath the wide mouth!
    part(() => {
      ell(34, lowerY + 2, 20.5, 8.8, (x, y, u, v) => {
        const l = -0.35 * u - 0.55 * v;
        if (v < -0.55) return MOUTH[3]; // soft pink lower gum cushion
        if (l > 0.35) return SKIN[3];
        if (l > -0.15) return SKIN[2];
        if (l > -0.55) return SKIN[1];
        return SKIN[0];
      });
      seg(27, lowerY + 6, 41, lowerY + 6, SKIN[1]);
      seg(29, lowerY + 7, 39, lowerY + 7, SKIN[0]);
      // Side plump cheek hinges tying upper & lower jaw harmoniously
      ell(15, midY, 3.8, Math.max(5, mouthH * 0.42), SKIN[2]);
      ell(53, midY, 3.8, Math.max(5, mouthH * 0.42), SKIN[1]);
      px(14, midY - 2, SKIN[4]);
    }, K);

    // Iconic lower row of big chunky square white molars + two blunt tusks!
    const lth = Math.min(6, Math.round(3 + open * 3.0));
    drawTooth(28, lowerY - lth + 1, 5, lth, false);
    drawTooth(35, lowerY - lth + 1, 5, lth, false);
    drawTooth(19, lowerY - lth - (open > 0.3 ? 2 : 0), 5, lth + (open > 0.3 ? 2 : 0), false);
    drawTooth(44, lowerY - lth - (open > 0.3 ? 2 : 0), 5, lth + (open > 0.3 ? 2 : 0), false);

    // Tiny lazy comic exhale puff near max open yawn
    if (f >= 20 && f <= 30) {
      const t = f - 20;
      const py = Math.round(28 - t * 0.6);
      const pxPos = 55 + Math.floor(t * 0.5);
      px(pxPos, py, "#e8f2ff");
      if (t >= 2 && t <= 7) { px(pxPos + 1, py - 1, "#ffffff"); px(pxPos, py + 1, "#c4d8f0"); }
    }
    // Crisp tooth twinkle near closing smirk
    if (f >= 41 && f <= 45) {
      const r = [0, 1, 2, 1, 0][f - 41];
      px(19, lowerY - lth + 1, W);
      if (r >= 1) { px(18, lowerY - lth + 1, W); px(20, lowerY - lth + 1, W); px(19, lowerY - lth, W); px(19, lowerY - lth + 2, W); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hippo_wide_jaw_16bit;
},
function(){
const japanese_kane_hand_gong_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cmap = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cmap[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cmap[h] = v;
    return v;
  }
  const K = col("#251728");
  const W = col("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = typeof c === "string" ? col(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w / 2, w / 2, c);
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(N - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r, c) {
    if (r <= 0) return;
    part(() => {
      px(cx, cy, W);
      for (let k = 1; k <= r; k++) {
        const vc = k === r ? col(c) : W;
        px(cx - k, cy, vc); px(cx + k, cy, vc);
        px(cx, cy - k, vc); px(cx, cy + k, vc);
      }
    }, K);
  }

  const BRASS = ["#4d2d0c", "#855214", "#c2871f", "#f0c240", "#fff298"];
  const CORD = ["#520d1a", "#9c1e2e", "#e03a38", "#ff806a"];
  const WOOD = ["#472512", "#7d4822", "#bd793c", "#ebba70"];
  const ANTLER = ["#85725e", "#b8a38b", "#e3d6c2", "#fffaf0"];
  const RING_GOLD = ["#f0b429", "#ffe366", "#fff8c4"];

  function render(f) {
    // Strike twice cleanly per 48 frames (at f=8 and f=32)!
    const local = f % 24;
    let swing = 0; // 0 = tapping inner rim, 1 = pulled back ready
    if (local < 5) swing = 1 - local / 4; // swift downward snap tap
    else if (local === 5) swing = -0.15; // crisp contact bounce
    else if (local < 12) swing = (local - 5) / 7 * 0.8;
    else swing = 0.8 + Math.sin((local - 12) / 12 * Math.PI) * 0.2;

    const hit = (local >= 5 && local <= 6);
    const vib = hit ? (local === 5 ? -1 : 1) : 0;
    const gx = 29 + vib;
    const gy = 38;

    // Vermilion traditional festival hanging cord loop tied cleanly from top rim
    part(() => {
      // Neat rounded hanging arc up-center
      for (let a = Math.PI * 0.9; a <= Math.PI * 2.1; a += 0.14) {
        const cx = gx - 1 + Math.cos(a) * 4.5;
        const cy = 15 + Math.sin(a) * 4.5;
        ell(cx, cy, 1.3, 1.3, Math.sin(a) < 0 ? CORD[3] : CORD[2]);
      }
      seg(gx - 4, 18, gx - 2, gy - 14, CORD[2], 1.8);
      seg(gx + 3, 18, gx + 3, gy - 14, CORD[1], 1.8);
      // Small bright red decorative knot bead
      ell(gx, 18, 2.8, 2.0, (x, y, u, v) => v < -0.2 ? CORD[3] : CORD[1]);
      // Side string tie threads feeding through rim holes
      seg(gx - 5, gy - 14, gx - 2, gy - 18, CORD[2], 1.6);
      seg(gx + 4, gy - 14, gx + 2, gy - 18, CORD[1], 1.6);
    }, K);

    // Shallow circular brass festival gong (surigane) seen slightly angled!
    part(() => {
      // Thick raised outer cylindrical brass skirt rim (giving chunky 3D dish depth)
      ell(gx, gy + 4, 21.5, 17.5, (x, y, u, v) => {
        if (u < -0.45) return BRASS[3];
        if (u > 0.35 || v > 0.55) return BRASS[0];
        return BRASS[1];
      });
      // Wide flat gleaming upper brass lip rim
      ell(gx, gy, 21.5, 17.2, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d > 0.78) return (-0.45 * u - 0.55 * v > 0.2) ? BRASS[4] : (-0.45 * u - 0.55 * v < -0.25) ? BRASS[1] : BRASS[2];
        // Recessed spun-lathe shallow inner bowl with concentric brushed luster!
        const lathe = Math.sin(Math.sqrt(d) * 18) * 0.16;
        const l = -0.35 * u - 0.45 * v + lathe;
        if (d > 0.62 && v < 0) return BRASS[0]; // crisp inner shadow wall below top rim!
        if (d > 0.62 && v > 0) return BRASS[3]; // sunlit inner bottom bowl wall!
        if (l > 0.42) return BRASS[4];
        if (l > 0.15) return BRASS[3];
        if (l > -0.18) return BRASS[2];
        return BRASS[1];
      });
      // Two dark little cord tie holes drilled into the top flange
      px(gx - 4, gy - 14, K); px(gx - 3, gy - 14, K);
      px(gx + 3, gy - 14, K); px(gx + 4, gy - 14, K);
      // Warm bottom-front rim specular gleam
      for (let a = 0.6; a <= 1.6; a += 0.12) {
        px(gx + Math.cos(a) * 19.5, gy + Math.sin(a) * 15.8, BRASS[4]);
      }
      // Red cord loops hugging the rim holes
      px(gx - 4, gy - 15, CORD[2]); px(gx + 4, gy - 15, CORD[2]);
    }, K);

    // Expanding fine golden sound-wave ripple rings bursting from strike point (gx+10, gy+5)!
    if (local >= 5 && local <= 22) {
      const rt = (local - 5) / 17;
      const rx = 3 + rt * 20;
      const ry = 2.4 + rt * 15.5;
      const steps = Math.max(18, Math.round(rx * 5.8));
      for (let i = 0; i < steps; i++) {
        if (rt > 0.72 && i % 3 === 0) continue;
        const a = i / steps * Math.PI * 2;
        const pxr = gx + 9 + Math.cos(a) * rx;
        const pyr = gy + 5 + Math.sin(a) * ry;
        const c = rt < 0.25 ? RING_GOLD[2] : rt < 0.6 ? RING_GOLD[1] : RING_GOLD[0];
        px(pxr, pyr, c);
      }
      // Second delayed tighter inner golden echo ring
      if (rt > 0.24) {
        const rt2 = (rt - 0.24) / 0.76;
        const rx2 = 2 + rt2 * 13;
        const ry2 = 1.6 + rt2 * 10;
        const st2 = Math.max(12, Math.round(rx2 * 5.2));
        for (let i = 0; i < st2; i++) {
          if (rt2 > 0.7 && i % 2 === 0) continue;
          const a = i / st2 * Math.PI * 2;
          px(gx + 9 + Math.cos(a) * rx2, gy + 5 + Math.sin(a) * ry2, RING_GOLD[1]);
        }
      }
    }

    // Slender dark-wood festival mallet (shumoku) with cream deer-antler hammer head!
    const pivotX = 56, pivotY = 20;
    const headBaseX = gx + 9 + swing * 9;
    const headBaseY = gy + 5 - swing * 12;
    part(() => {
      // Wooden handle rod tapering slightly toward mallet head
      seg(pivotX + 2, pivotY - 2, headBaseX, headBaseY, WOOD[2], 2.2);
      seg(pivotX + 2, pivotY - 3, headBaseX, headBaseY - 1, WOOD[3]);
      seg(pivotX + 3, pivotY - 1, headBaseX + 1, headBaseY + 1, WOOD[0]);
      // Rounded wooden grip butt-cap at top-right
      ell(pivotX + 2.5, pivotY - 2, 2.3, 2.3, (x, y, u, v) => v < 0 ? WOOD[3] : WOOD[1]);
      // Little perpendicular cream deer-antler striker tip head (T-shaped shumoku!)
      const tx = headBaseX - 3.5;
      const ty = headBaseY + 1.5;
      const bx = headBaseX + 3.0;
      const by = headBaseY - 2.0;
      seg(tx, ty, bx, by, ANTLER[2], 3.2);
      seg(tx, ty - 1, bx, by - 1, ANTLER[3]);
      seg(tx, ty + 1, bx, by + 1, ANTLER[0]);
      // Crisp bright tip highlight
      px(tx, ty, W);
    }, K);

    // Bright contact impact spark flash when antler taps brass inner rim!
    if (hit) {
      star(gx + 8, gy + 4, local === 5 ? 4 : 2, "#ffe366");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_kane_hand_gong_16bit;
},
function(){
const oystercatcher_bird_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cmap = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cmap[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cmap[h] = v;
    return v;
  }
  const K = col("#181321");
  const W = col("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = typeof c === "string" ? col(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w / 2, w / 2, c);
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(N - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const BLK = ["#171826", "#272c45", "#40496b", "#64729e"];
  const WHT = ["#9ab0cc", "#cedcf0", "#edf4ff", "#ffffff"];
  const BILL = ["#99260a", "#db4f12", "#ff841f", "#ffc959"];
  const LEG = ["#993e52", "#d96d80", "#ffa8b4", "#ffdce2"];
  const SAND = ["#c9a474", "#f0d6a8"];

  function render(f) {
    // 48-frame lively foraging loop: alert stand + double brisk peck ("kotsu-kotsu")!
    let peck = 0;
    let pebble = -1;
    if (f >= 14 && f < 22) {
      const t = (f - 14) / 7;
      peck = Math.sin(t * Math.PI);
      if (f >= 17 && f <= 20) pebble = f - 17;
    } else if (f >= 23 && f < 31) {
      const t = (f - 23) / 7;
      peck = Math.sin(t * Math.PI) * 1.05;
      if (f >= 26 && f <= 29) pebble = f - 26;
    }
    const breathe = Math.round(Math.sin(f / 48 * Math.PI * 2 * 2) * 0.5);
    const blink = (f === 6 || f === 7);

    // Subtle soft ground shadow under the coral-pink shorebird feet
    ell(31, 56, 12.5, 2.0, "#757894");

    // Back coral-pink leg
    part(() => {
      seg(29, 43, 27, 54, LEG[1], 1.8);
      seg(27, 54, 33, 54, LEG[1], 1.4);
      seg(27, 54, 24, 54, LEG[0], 1.4);
    }, K);

    // Front coral-pink wading leg
    part(() => {
      seg(34, 42, 34, 55, LEG[2], 2.0);
      px(33, 46, LEG[3]); px(33, 50, LEG[3]);
      // Knobby shorebird knee joint
      px(33, 48, LEG[3]); px(35, 48, LEG[0]);
      // 3-toed wading foot planted firmly
      seg(34, 55, 40, 55, LEG[2], 1.6);
      seg(34, 55, 31, 55, LEG[1], 1.4);
      px(39, 54, LEG[3]);
    }, K);

    // Pivot tilt for crisp pecking posture (tail tilts up slightly as head dips!)
    const bodyDip = Math.round(peck * 3.5);
    const tailLift = Math.round(peck * 3.0);

    // Crisp black tail feathers tilting upward during peck
    part(() => {
      poly([
        [18, 36 - tailLift + breathe],
        [8, 32 - tailLift + breathe],
        [9, 36 - tailLift + breathe],
        [19, 41 + breathe]
      ], (x, y) => y < 35 - tailLift ? BLK[2] : BLK[0]);
      // White upper tail-covert rump wedge
      poly([
        [19, 35 - tailLift + breathe],
        [14, 34 - tailLift + breathe],
        [17, 38 + breathe]
      ], WHT[2]);
    }, K);

    // Plump pied shorebird torso (bright snow-white belly + glossy blue-black wing!)
    part(() => {
      ell(30, 38 + bodyDip * 0.4 + breathe, 13.5, 9.2, (x, y, u, v) => {
        if (v < -0.25 && u > -0.6) return BLK[2];
        if (v < 0.05 && u > -0.2) return BLK[1];
        // Crisp snow-white breast & underbelly!
        if (v > 0.6) return WHT[0];
        if (v > 0.25) return WHT[1];
        return WHT[3];
      });
      // Glossy blue-black folded wing sweeping diagonally toward tail with crisp white wingbar!
      poly([
        [13, 35 - tailLift * 0.5 + breathe],
        [34, 29 + bodyDip * 0.7 + breathe],
        [39, 34 + bodyDip * 0.7 + breathe],
        [29, 39 + breathe],
        [16, 38 + breathe]
      ], (x, y) => {
        const l = (32 - y);
        if (l > 5 && x > 22) return BLK[3];
        if (l > 2) return BLK[2];
        return BLK[0];
      });
      // Signature white oystercatcher wingbar stripe
      seg(17, 36 + breathe, 29, 33 + bodyDip * 0.4 + breathe, WHT[3], 1.6);
      seg(19, 37 + breathe, 27, 35 + bodyDip * 0.4 + breathe, WHT[1]);
    }, K);

    // Rounded glossy black head & curving neck dipping swiftly downward to peck!
    const hx = Math.round(40 + peck * 6);
    const hy = Math.round(23 + peck * 18 + breathe);
    part(() => {
      // Thick smooth black neck linking chest to head cleanly
      seg(36, 31 + bodyDip + breathe, hx - 2, hy + 2, BLK[1], 8.2);
      seg(35, 31 + bodyDip + breathe, hx - 3, hy + 1, BLK[2], 3.2);
      // Smooth round glossy head
      ell(hx, hy, 7.2, 6.4, (x, y, u, v) => {
        const l = -0.35 * u - 0.6 * v;
        if (l > 0.42) return BLK[3];
        if (l > 0.0) return BLK[2];
        if (l > -0.45) return BLK[1];
        return BLK[0];
      });
      // Subtle cool crown sheen feather highlight
      px(hx - 2, hy - 4, BLK[3]); px(hx - 1, hy - 4, "#8393c4");
    }, K);

    // Iconic long straight vivid tangerine-orange bill!
    const billAngle = -0.06 + peck * 0.85;
    const bx0 = hx + 5.5;
    const by0 = hy + 0.5;
    const billLen = 15.5;
    const bx1 = bx0 + Math.cos(billAngle) * billLen;
    const by1 = by0 + Math.sin(billAngle) * billLen;
    part(() => {
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const cx = bx0 + (bx1 - bx0) * t;
        const cy = by0 + (by1 - by0) * t;
        const w = 2.6 * (1 - t * 0.72);
        ell(cx, cy, w, w, (x, y, u, v) => {
          if (t > 0.72) return v < 0 ? BILL[3] : BILL[2];
          if (v < -0.25) return BILL[3];
          if (v > 0.45) return BILL[0];
          return BILL[2];
        });
      }
      // Subtle crisp dark bill center seam
      seg(bx0 + 1, by0 + 0.5, bx1 - 2, by1 + 0.2, BILL[0]);
    }, K);

    // Bright red-orange eye ring framing a sharp dark pupil & gleaming glint
    if (blink) {
      seg(hx + 1, hy - 1, hx + 4, hy - 1, "#ff6830");
    } else {
      ell(hx + 2.5, hy - 1.5, 2.0, 2.0, "#ff4a24");
      rect(hx + 2, hy - 2, 2, 2, K);
      px(hx + 2, hy - 2, W);
    }

    // Crisp bouncing tiny sand pebbles kicked up right where the orange bill taps!
    if (pebble >= 0) {
      const ix = 54, iy = 54;
      px(ix - pebble, iy - Math.round(Math.sin(pebble * 0.8) * 3), SAND[1]);
      px(ix + 1 + pebble, iy - 1 - Math.round(Math.sin(pebble * 0.9) * 2), SAND[0]);
      if (pebble <= 1) px(ix, iy, W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oystercatcher_bird_16bit;
},
function(){
const glowing_calcite_basin_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cmap = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cmap[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cmap[h] = v;
    return v;
  }
  const K = col("#251b26");
  const W = col("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = typeof c === "string" ? col(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(N - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const STONE = ["#5e4b45", "#8c7769", "#baa896", "#e0d2be", "#faf1e1"];
  const WATER = ["#0b5a73", "#128ca6", "#29c2cc", "#76ecf0", "#d4ffff"];

  function drawPool(cx, cy, rx, ry, skirtH, f, seed) {
    part(() => {
      // Scalloped hanging fluted calcite drapery skirt beneath the curving rim!
      for (let dx = -rx; dx <= rx; dx++) {
        const u = dx / rx;
        if (Math.abs(u) > 1) continue;
        const rimY = cy + Math.sqrt(1 - u * u) * ry;
        const rib = Math.sin(dx * 0.65 + seed) * 2.1;
        const drop = skirtH * (0.62 + 0.38 * Math.sqrt(1 - u * u)) + Math.round(rib);
        for (let y = Math.floor(rimY); y <= Math.floor(rimY + drop); y++) {
          const depth = (y - rimY) / (drop || 1);
          const ridge = Math.sin(dx * 0.65 + seed);
          let idx = 2;
          if (depth < 0.18) idx = 4; // bright creamy travertine overflow edge
          else if (depth > 0.72) idx = 0; // dark stalactite underside
          else if (ridge > 0.45) idx = 3;
          else if (ridge < -0.4) idx = 1;
          if (u > 0.52) idx = Math.max(0, idx - 1);
          px(cx + dx, y, STONE[idx]);
        }
      }

      // Wavy rounded creamy-ivory calcite lip wall framing the basin
      ell(cx, cy, rx, ry, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d > 0.76) return v < -0.15 ? STONE[4] : (u > 0.3 ? STONE[2] : STONE[3]);
        // Luminous glowing crystal-clear turquoise pool water!
        const wave = Math.sin(u * 4.2 + f * 0.25 + seed) * 0.14;
        if (d > 0.62 && v < 0) return WATER[0]; // crisp shaded inner lip edge
        if (d < 0.25 + wave * 0.5) return WATER[4];
        if (d < 0.52 + wave * 0.6) return WATER[3];
        return v > 0.25 ? WATER[2] : WATER[1];
      });

      // Soft curved mineral caustic highlight strokes inside the glowing pool
      for (let i = -Math.floor(rx * 0.55); i <= Math.floor(rx * 0.55); i += 2) {
        const u = i / rx;
        const wy = cy + Math.sin(u * 3.5 + f * 0.2 + seed) * (ry * 0.22);
        if (Math.abs((i + f) % 5) < 2) px(cx + i, wy, WATER[4]);
      }
      // Sparkling mineral water glints
      const gp = (f + seed * 11) % 16;
      if (gp < 5) {
        const gx = cx + ((seed * 7) % 7) - 3;
        const gy = cy - 1 + (seed % 3);
        px(gx, gy, W);
        if (gp === 2) { px(gx - 1, gy, WATER[4]); px(gx + 1, gy, WATER[4]); }
      }
    }, K);
  }

  function drawStream(x0, y0, y1, w, f, seed) {
    // Sparkling silky falling turquoise-white water ribbon connecting tiers
    for (let y = y0; y <= y1; y++) {
      const sway = Math.round(Math.sin(y * 0.35 - f * 0.5 + seed) * 0.4);
      for (let dx = 0; dx < w; dx++) {
        const streak = (y - Math.floor(f * 0.8) + dx * 3 + seed * 5 + 96) % 7;
        const c = streak < 2 ? W : streak < 4 ? WATER[4] : WATER[2];
        px(x0 + dx + sway, y, c);
      }
    }
    // Frothy splash foam ring expanding where stream lands on lower basin!
    const sp = (f + seed * 9) % 12;
    const rr = 1.8 + sp * 0.35;
    for (let a = 0; a < Math.PI * 2; a += 0.65) {
      if (sp > 8 && Math.round(a * 3) % 2 === 0) continue;
      px(x0 + w * 0.5 + Math.cos(a) * rr, y1 + Math.sin(a) * rr * 0.5, sp < 4 ? W : WATER[4]);
    }
  }

  function render(f) {
    // Background stalagmite/travertine mineral plinth anchor
    part(() => {
      ell(34, 49, 23, 10, (x, y, u, v) => {
        if (v > 0.4) return STONE[0];
        if (u > 0.3) return STONE[1];
        return STONE[2];
      });
    }, K);

    // Lower front wide crescent calcite basin (largest!)
    drawPool(34, 44, 24, 9.2, 9, f, 3);
    // Middle tier pool shifted right
    drawPool(42, 30, 17, 7.2, 8.5, f, 2);
    // Upper tier glowing crown pool shifted left
    drawPool(24, 17, 15, 6.6, 8.5, f, 1);

    // Delicate cascading water streams linking upper -> middle -> lower!
    drawStream(30, 22, 30, 2, f, 1);
    drawStream(23, 23, 41, 3, f, 2);
    drawStream(40, 36, 44, 3, f, 3);
    drawStream(48, 35, 42, 2, f, 4);

    // Tiny creamy falling water rim lip highlights & front drip sparkles
    const dripY = 53 + (f % 8);
    if (dripY <= 60 && f % 8 < 6) {
      px(26, dripY, f % 8 < 2 ? W : WATER[4]);
    }
    const dripY2 = 52 + ((f + 4) % 9);
    if (dripY2 <= 60 && (f + 4) % 9 < 6) {
      px(44, dripY2, (f + 4) % 9 < 2 ? W : WATER[4]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glowing_calcite_basin_16bit;
},
function(){
const wooden_quilt_ladder_rack_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cmap = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cmap[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cmap[h] = v;
    return v;
  }
  const K = col("#251728");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = typeof c === "string" ? col(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - w / 2), Math.round(y - w / 2), Math.ceil(w), Math.ceil(w), c);
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(N - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const WOOD = ["#6e4b2e", "#9e7348", "#c9a06e", "#ebd0a0", "#fcf0d4"];
  const RED_Q = ["#5c1220", "#992432", "#d94545", "#f57c6e", "#ffd4b0"];
  const BLU_Q = ["#182b57", "#274e91", "#4b82d6", "#8ec0f7", "#e3f2ff"];
  const CREAM = ["#d6c3a3", "#f0e1c4", "#fff8eb"];

  function drawQuilt(x0, y0, w, h, palette, sway, backDrop) {
    // Cozy back layer peeking slightly below rung when swaying!
    part(() => {
      for (let dy = 0; dy < backDrop; dy++) {
        const u = dy / Math.max(1, backDrop);
        const shift = Math.round(Math.sin(u * 1.8) * sway * 0.65);
        for (let dx = 0; dx < w - 2; dx++) {
          px(x0 + 1 + dx + shift, y0 + dy + 1, palette[0]);
        }
      }
    }, K);

    // Front softly draped patchwork quilt fluttering gently in indoor breeze!
    part(() => {
      for (let dy = 0; dy <= h; dy++) {
        const u = dy / h;
        const shift = Math.sin(u * 1.9) * sway * 2.4 + (u * u) * sway * 1.3;
        const fold = Math.round(Math.sin(u * Math.PI) * 1.1);
        for (let dx = 0; dx < w; dx++) {
          // Soft scalloped rounded hem curve at very bottom
          if (dy === h && (dx === 0 || dx === w - 1)) continue;
          const sx = x0 + dx + shift + fold;
          const sy = y0 + dy;
          // Distinct 5x5 calico patchwork squares alternating color & warm cream!
          const pxIdx = Math.floor(dx / 5);
          const pyIdx = Math.floor((dy + 1) / 5);
          const isCream = (pxIdx + pyIdx) % 2 === 1;
          let c;
          if (dy <= 1) c = isCream ? CREAM[2] : palette[3]; // sunlit fold top over rung
          else if (dy === 2) c = isCream ? CREAM[1] : palette[2];
          else if (isCream) c = (dx % 5 === 2 && dy % 5 === 2) ? palette[2] : CREAM[u > 0.72 ? 0 : 1];
          else c = dx > w - 4 || u > 0.8 ? palette[1] : (dx < 5 && u < 0.55 ? palette[3] : palette[2]);
          // Crisp dashed hand-quilting stitch lines along patch borders
          if ((dx % 5 === 0 && dy % 2 === 0) || (dy % 5 === 0 && dx % 2 === 0)) {
            c = isCream ? palette[1] : CREAM[0];
          }
          // Subtle bottom fabric border trim seam
          if (dy >= h - 2) c = palette[1];
          px(sx, sy, c);
        }
      }
      // Little warm highlight crest across the top curved rung fold
      seg(x0 + 1, y0, x0 + w - 2, y0, palette[4]);
    }, K);
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const swayR = Math.sin(ph);
    const swayB = Math.sin(ph - 1.1);

    // Subtle soft grounded contact shadow dots under the two pale-wood ladder feet
    rect(11, 58, 9, 2, "#80758c");
    rect(48, 58, 9, 2, "#80758c");

    // Pale wood leaning blanket ladder side rails (gently tapered A-perspective!)
    part(() => {
      // Left rail (slightly leaning inward toward top)
      seg(15, 58, 22, 8, WOOD[2], 4.2);
      seg(14, 58, 21, 8, WOOD[4], 1.5);
      seg(17, 58, 24, 8, WOOD[0], 1.2);
      // Right rail
      seg(53, 58, 46, 8, WOOD[2], 4.2);
      seg(52, 58, 45, 8, WOOD[4], 1.5);
      seg(55, 58, 48, 8, WOOD[0], 1.2);
      // Warm wood grain flecks on both rails
      for (const gy of [16, 28, 44, 52]) {
        px(16 + Math.round((58 - gy) * 0.14), gy, WOOD[1]);
        px(53 - Math.round((58 - gy) * 0.14), gy + 1, WOOD[1]);
      }
    }, K);

    // 4 horizontal wooden rungs connecting the rails
    const rungs = [
      { y: 17, x0: 21, x1: 47 },
      { y: 29, x0: 19, x1: 49 },
      { y: 41, x0: 17, x1: 51 },
      { y: 52, x0: 16, x1: 52 }
    ];
    for (const r of rungs) {
      part(() => {
        rect(r.x0, r.y, r.x1 - r.x0 + 1, 3, WOOD[2]);
        rect(r.x0, r.y, r.x1 - r.x0 + 1, 1, WOOD[4]);
        rect(r.x0, r.y + 2, r.x1 - r.x0 + 1, 1, WOOD[0]);
        // Small wooden peg end dowels visible on rail faces
        px(r.x0 - 1, r.y + 1, WOOD[0]);
        px(r.x1 + 1, r.y + 1, WOOD[0]);
      }, K);
    }

    // Upper-left cozy RED patchwork quilt draped gracefully over rung 1 (y=17)
    drawQuilt(21, 16, 17, 20, RED_Q, swayR, 14);

    // Lower-right cozy BLUE patchwork quilt draped gracefully over rung 3 (y=41) or rung 2 (y=29)
    // Hang over rung 2 (y=29) offset slightly right so BOTH quilts hang richly & catch light!
    drawQuilt(31, 28, 18, 22, BLU_Q, swayB, 15);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_quilt_ladder_rack_16bit;
},
function(){
const squeaky_rubber_octopus_16bit = (() => {
  // ぴゅっと鳴る桃色のお風呂タコ 12fps・48コマ
  const N = 68;
  const LOOP = 48;
  const PAL = {
    K: "#2b1024",
    p0: "#8c1e50", p1: "#be2e68", p2: "#e65086", p3: "#ff80ac", p4: "#ffb4cf", p5: "#ffe0ec",
    c0: "#c985a0", c1: "#f0bfd0", c2: "#fff0f5",
    d0: "#63163b", d1: "#9f285c",
    e0: "#1a0e20", e1: "#3a2545",
    w0: "#6fb6dc", w1: "#bceaff", w2: "#ffffff",
    k0: "#ff6696",
    s0: "#b8c7de"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function toCol(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = toCol(PAL[k]);
  const PINK = [C.p0, C.p1, C.p2, C.p3, C.p4, C.p5];
  const SUCK = [C.c0, C.c1, C.c2];
  const DROP = [C.w0, C.w1, C.w2];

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
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - u * dx, ey = y - y0 - u * dy;
        const r = r0 + (r1 - r0) * u;
        const d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        if (typeof ramp === "number") { px(x, y, ramp); continue; }
        const z = Math.sqrt(Math.max(0, 1 - d2 / (r * r || 1)));
        const l = Math.max(0, Math.min(0.99, 0.25 + 0.72 * (-0.42 * ex / (r || 1) - 0.58 * ey / (r || 1) + 0.65 * z) * 0.7 + 0.22));
        px(x, y, ramp[Math.floor(l * ramp.length)]);
      }
    }
  }
  function part(draw, edge = C.K, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) { main[i] = edge; }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function smooth(x) {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  }
  function squeezeAt(t) {
    // Primary press-dimple then plump rebound, plus gentle secondary bounce
    if (t >= 4 && t < 11) return smooth((t - 4) / 7);
    if (t >= 11 && t < 16) return 1 - smooth((t - 11) / 5) * 1.15;
    if (t >= 16 && t < 22) return -0.15 * (1 - smooth((t - 16) / 6));
    if (t >= 28 && t < 33) return 0.55 * smooth((t - 28) / 5);
    if (t >= 33 && t < 38) return 0.55 * (1 - smooth((t - 33) / 5)) - 0.08 * smooth((t - 33) / 5);
    if (t >= 38 && t < 43) return -0.08 * (1 - smooth((t - 38) / 5));
    return 0;
  }
  function drawArm(pts, r0, r1, suckers, dark) {
    const ramp = dark ? [C.p0, C.p0, C.p1, C.p2] : PINK;
    part(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const u0 = i / (pts.length - 1), u1 = (i + 1) / (pts.length - 1);
        cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * u0, r0 + (r1 - r0) * u1, ramp);
      }
      if (suckers) {
        for (const s of suckers) {
          ell(s[0], s[1], s[2], s[2] * 0.72, (x, y) => {
            if (y < s[1]) return SUCK[2];
            if (x > s[0]) return SUCK[0];
            return SUCK[1];
          });
          px(s[0], s[1], C.d1);
        }
      }
    }, C.K, 1);
  }
  function drawDrop(x, y, r) {
    if (r < 0.7) return;
    part(() => {
      ell(x, y, r, r * 1.15, (px_, py_) => {
        const dy = (py_ - y) / (r * 1.15);
        if (dy < -0.2 && px_ <= x) return DROP[2];
        if (dy > 0.35) return DROP[0];
        return DROP[1];
      });
      px(x - r * 0.25, y - r * 0.35, C.w2);
    }, C.w0, 1);
  }

  function render(t) {
    const sq = squeezeAt(t);
    const dimple = Math.max(0, sq);
    const stretch = Math.max(0, -sq);
    const bob = Math.sin(t * Math.PI * 2 / LOOP) * 0.9;
    const sway = Math.sin(t * Math.PI * 2 / LOOP) * 1.1;

    const headRx = 18.2 + dimple * 3.0 - stretch * 1.4;
    const headRy = 14.5 - dimple * 2.2 + stretch * 1.8;
    const headCx = 34;
    const headCy = 30.2 + dimple * 3.5 - stretch * 1.4 + bob * 0.5;
    const dentDepth = dimple * 6.8;

    // Back 3 tentacles (so total clearly reads as 8 cute stubby arms!)
    drawArm([[24, 43], [17, 45 - sway * 0.4], [11, 44 - sway * 0.6]], 3.6, 2.7, null, true);
    drawArm([[44, 43], [51, 45 + sway * 0.4], [57, 44 + sway * 0.6]], 3.6, 2.7, null, true);
    drawArm([[34, 46], [35 + sway * 0.6, 51], [38 + sway * 0.6, 52]], 3.2, 2.4, null, true);

    // Side-rear lower tentacles (left #2, right #7)
    drawArm(
      [[22, 46], [14, 50], [9 + sway * 0.3, 49]],
      4.4, 3.0,
      [[15, 51.5, 1.3], [11, 50.8, 1.1]],
      false
    );
    drawArm(
      [[46, 46], [54, 50], [59 + sway * 0.3, 49]],
      4.4, 3.0,
      [[53, 51.5, 1.3], [57, 50.8, 1.1]],
      false
    );

    // Front body skirt base connecting head and front legs
    part(() => {
      // Main plump squishy head with top concave dimple when pressed!
      for (let y = Math.floor(headCy - headRy - 2); y <= Math.ceil(headCy + headRy + 4); y++) {
        for (let x = Math.floor(headCx - headRx - 2); x <= Math.ceil(headCx + headRx + 2); x++) {
          const u = (x - headCx) / headRx;
          const dent = dentDepth * Math.exp(-u * u * 5.2);
          const vBase = (y - headCy) / headRy;
          if (Math.abs(u) > 1.04) continue;
          const localTop = headCy - headRy * Math.sqrt(Math.max(0, 1 - u * u)) + dent;
          // Flared cute collar lower portion
          const flare = vBase > 0.15 ? 1 + (vBase - 0.15) * 0.14 : 1;
          const uF = (x - headCx) / (headRx * flare);
          const localBot = headCy + (headRy + 1.8) * Math.sqrt(Math.max(0, 1 - uF * uF));
          if (y < localTop || y > localBot) continue;

          // Compute pseudo-normal for glossy rubber lighting
          const v = (y - localTop) / Math.max(4, localBot - localTop) * 2 - 1;
          const d2 = Math.min(1, u * u * 0.88 + v * v * 0.88);
          const z = Math.sqrt(Math.max(0, 1 - d2));
          let lit = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.56 * v + 0.70 * z);

          // Darken concave dimple interior so the dent reads unmistakably!
          const dentFactor = Math.exp(-u * u * 5.2) * (1 - Math.max(0, (y - localTop) / 7.5));
          if (dimple > 0.08 && y < headCy - 1) {
            lit -= dentFactor * dimple * 0.62;
          }
          // Subtle bottom rubber rim bounce light
          if (v > 0.72) lit = Math.min(0.65, lit + 0.14);

          const idx = Math.max(0, Math.min(PINK.length - 1, Math.floor(lit * PINK.length)));
          px(x, y, PINK[idx]);
        }
      }

      // Glossy curved rubber specular highlight on upper-left brow
      const hx = headCx - 8 - dimple * 1.4, hy = headCy - 7 + dimple * 2.2;
      ell(hx, hy, 4.1, 2.3, C.p5);
      px(hx - 2, hy - 1, C.w2);
      px(hx - 1, hy - 1, C.w2);
      ell(hx + 6, hy - 2 + dimple * 1.2, 1.8, 1.1, C.p4);

      // Visible dimple crease when squished
      if (dimple > 0.22) {
        const cw = Math.round(6 + dimple * 4);
        const cyDent = Math.round(headCy - headRy + dentDepth + 2.2);
        for (let i = -cw; i <= cw; i++) {
          const dy = Math.round(-(i * i) / (cw * 4.2));
          px(headCx + i, cyDent + dy, i * i < cw * cw * 0.45 ? C.d0 : C.d1);
        }
      }
    }, C.K, 1);

    // Front 3 chubby tentacles curled cheerfully forward (total 3 back + 2 mid + 3 front = 8!)
    drawArm(
      [[24, 44], [19, 51 + bob * 0.3], [16, 56], [21, 56]],
      4.7, 3.3,
      [[19, 55, 1.3], [22, 54.8, 1.1]],
      false
    );
    drawArm(
      [[34, 45], [32 - sway * 0.4, 52], [30 - sway * 0.4, 56.5]],
      4.5, 3.3,
      [[31 - sway * 0.4, 54.5, 1.2]],
      false
    );
    drawArm(
      [[44, 44], [49, 51 + bob * 0.3], [52, 56], [47, 56]],
      4.7, 3.3,
      [[49, 55, 1.3], [46, 54.8, 1.1]],
      false
    );

    // Cute tiny rosy cheeks
    const faceY = headCy + 4.5 + dimple * 1.0;
    ell(headCx - 11.2, faceY + 2.8, 3.0, 1.8, C.k0);
    ell(headCx + 11.2, faceY + 2.8, 3.0, 1.8, C.k0);

    // Big adorable round shiny rubber-toy eyes (blink slightly on peak press!)
    const blink = dimple > 0.72;
    const eyeSpan = 6.8 + dimple * 0.9;
    for (const sgn of [-1, 1]) {
      const ex = headCx + sgn * eyeSpan;
      const ey = faceY - 1.5;
      if (blink) {
        // Happy >< squeezed wink arcs
        for (let i = -3; i <= 3; i++) {
          px(ex + i, ey + Math.abs(i) * 0.45 * sgn * 0 - 1 + Math.round(i * i * 0.16), C.K);
          px(ex + i, ey + Math.round(i * i * 0.16), C.K);
        }
        px(ex - sgn * 2, ey - 1, C.p5);
      } else {
        ell(ex, ey, 4.1, 4.5, C.e0);
        ell(ex, ey + 0.8, 3.4, 3.1, C.e1);
        ell(ex, ey - 0.1, 3.0, 3.4, C.e0);
        // Double specular shine
        rect(Math.round(ex - 2.0), Math.round(ey - 2.6), 2, 2, C.w2);
        px(ex + 1.5, ey + 1.4, C.w2);
        px(ex - 0.2, ey - 3.2, C.w1);
      }
    }

    // Little circular squeaker mouth "o" (opens wider on squeak!)
    const mR = 1.6 + dimple * 1.1;
    ell(headCx, faceY + 3.2, mR, mR * 1.15, C.d0);
    px(headCx, faceY + 2.4, C.K);
    if (mR > 2.0) px(headCx, faceY + 3.5, C.p2);

    // Popping white water droplets from top & sides on rebound!
    const drops = [
      { start: 11, dur: 17, x0: 34, y0: 15, vx: -13, vy: -11, r: 2.2 },
      { start: 12, dur: 18, x0: 37, y0: 14, vx: 12, vy: -12, r: 2.4 },
      { start: 13, dur: 16, x0: 29, y0: 16, vx: -19, vy: -5, r: 1.8 },
      { start: 14, dur: 15, x0: 41, y0: 16, vx: 18, vy: -6, r: 1.7 },
      { start: 32, dur: 14, x0: 35, y0: 15, vx: 9, vy: -9, r: 1.9 },
      { start: 33, dur: 13, x0: 31, y0: 15, vx: -10, vy: -8, r: 1.6 }
    ];
    for (const d of drops) {
      const age = (t - d.start + LOOP) % LOOP;
      if (age < d.dur) {
        const u = age / d.dur;
        const dx = d.x0 + d.vx * u;
        const dy = d.y0 + d.vy * u + 16 * u * u;
        const r = d.r * (1 - u * 0.48) * Math.min(1, u * 5);
        if (dx > 5 && dx < N - 6 && dy > 5 && dy < N - 6) drawDrop(dx, dy, r);
      }
    }

    // Little "pyu!" squeak puff lines briefly on squeak rebound
    if ((t >= 11 && t <= 16) || (t >= 32 && t <= 35)) {
      const k = t >= 30 ? t - 32 : t - 11;
      const dist = 3 + k * 0.9;
      for (const sgn of [-1, 1]) {
        const sx = headCx + sgn * (17 + dist);
        const sy = headCy - 14 - dist * 0.4;
        px(sx, sy, C.w2);
        px(sx + sgn, sy - 1, C.w1);
        px(sx + sgn, sy, C.w0);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return squeaky_rubber_octopus_16bit;
},
function(){
const stone_ice_cellar_mound_16bit = (() => {
  // 草屋根の半地下石造り氷貯蔵庫 12fps・48コマ
  const N = 68;
  const LOOP = 48;
  const PAL = {
    K: "#1e1a28",
    g0: "#20472c", g1: "#306c34", g2: "#4d943c", g3: "#76b94c", g4: "#aad96d",
    e0: "#472c1e", e1: "#68412b", e2: "#8f5e3b",
    s0: "#3c4557", s1: "#586478", s2: "#7a889c", s3: "#a4b2c2", s4: "#ced8e3",
    m0: "#3c6936", m1: "#649e46",
    d0: "#351d14", d1: "#54301f", d2: "#7c4a2e", d3: "#a46a40", d4: "#c78b57",
    i0: "#1a202c", i1: "#333c4d", i2: "#5a667a",
    c0: "#7eaec9", c1: "#b9e4fa", c2: "#ebf8ff", c3: "#ffffff",
    fl: "#ffe875", fw: "#f7fbff",
    b0: "#63554d", b1: "#8a786d", b2: "#b5a498"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function toCol(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = toCol(PAL[k]);
  const GRASS = [C.g0, C.g1, C.g2, C.g3, C.g4];
  const STONE = [C.s0, C.s1, C.s2, C.s3, C.s4];
  const WOOD = [C.d0, C.d1, C.d2, C.d3, C.d4];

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
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function part(draw, edge = C.K, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = (h ^ (h >> 13)) * 1274126177;
    return ((h ^ (h >> 16)) >>> 0) / 4294967296;
  }

  function drawMistPuff(x, y, r, alphaStep) {
    if (r < 1) return;
    part(() => {
      ell(x, y, r * 1.15, r * 0.9, (px_, py_) => {
        const d = ((px_ - x) * (px_ - x) + (py_ - y) * (py_ - y)) / (r * r || 1);
        if (py_ < y - r * 0.15 && px_ <= x + r * 0.2) return C.c3;
        if (d > 0.65 || alphaStep > 0.6) return C.c1;
        return C.c2;
      });
    }, C.c0, 1);
  }

  function scene(t) {
    // Small stone ventilation chimney on upper mound
    part(() => {
      rect(40, 11, 8, 12, (x, y) => {
        const u = x - 40;
        const brick = ((y & 3) === 0 || ((x + (y >> 2) * 2) & 3) === 0);
        if (brick) return C.s0;
        if (u < 2) return C.s3;
        if (u > 5) return C.s1;
        return C.s2;
      });
      // Chimney vent hole
      rect(42, 14, 4, 2, C.K);
      px(43, 14, C.c1);
      // Stone chimney cap overhanging
      rect(38, 9, 12, 3, (x, y) => (y === 9 ? C.s4 : y === 10 ? C.s3 : C.s1));
      rect(39, 8, 10, 1, C.s4);
      // Frost rim at vent
      px(42, 16, C.c2);
      px(45, 16, C.c1);
    }, C.K, 1);

    // Grassy rounded mound dome
    part(() => {
      for (let y = 18; y <= 55; y++) {
        const ny = (y - 54) / 35;
        if (ny > 0.04) continue;
        const rx = 27.2 * Math.sqrt(Math.max(0, 1 - ny * ny));
        for (let x = Math.round(34 - rx); x <= Math.round(34 + rx); x++) {
          const u = (x - 34) / 27.5;
          const v = (y - 52) / 33;
          const n = hash(x >> 1, y >> 1) * 0.14;
          const lit = 0.25 + 0.72 * (-0.38 * u - 0.75 * v) + n;
          // Earth bank edge at very bottom corners
          if (y > 49 && (x < 17 || x > 51)) {
            px(x, y, y > 52 ? C.e0 : x < 34 ? C.e2 : C.e1);
            continue;
          }
          // Shadow skirt near bottom
          if (y > 48 && Math.abs(x - 34) > 15) {
            px(x, y, C.g0);
            continue;
          }
          const idx = Math.max(0, Math.min(GRASS.length - 1, Math.floor(lit * GRASS.length)));
          px(x, y, GRASS[idx]);
        }
      }
      // Subtle grass blade tufts along mound top and slopes
      const tufts = [[20, 26], [28, 20], [34, 19], [48, 24], [14, 34], [53, 35], [10, 44], [57, 43], [19, 39], [49, 40]];
      for (const [tx, ty] of tufts) {
        px(tx, ty - 1, C.g4);
        px(tx - 1, ty, C.g3);
        px(tx + 1, ty, C.g2);
      }
      // Tiny wildflowers on hill
      px(23, 28, C.fl); px(22, 29, C.g4);
      px(47, 30, C.fw); px(48, 30, C.fl);
      px(16, 40, C.fw);
      px(52, 41, C.fl);
    }, C.K, 1);

    // Subtle ground foundation pad under cellar
    part(() => {
      ell(34, 54, 26, 4.5, (x, y) => {
        if (y > 55) return C.g0;
        return Math.abs(x - 34) < 16 ? C.s1 : C.g1;
      });
    }, C.K, 1);

    // Stone wing walls flanking arch + arched stone facade
    part(() => {
      const acx = 34, acy = 40;
      for (let y = 26; y <= 55; y++) {
        for (let x = 16; x <= 52; x++) {
          const dx = x - acx, dy = y - acy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          // Arch profile + wider foot buttresses
          const outer = y <= 40 ? dist <= 16.5 : Math.abs(dx) <= (y > 46 ? 18 : 16.5);
          if (!outer) continue;
          // Recessed wing walls slight slant near edges
          if (y <= 34 && Math.abs(dx) > 15.8) continue;

          // Individual wedge voussoir stones around the archway
          if (y <= 41 && dist >= 10.2 && dist <= 16.5) {
            const ang = Math.atan2(dy, dx);
            const stoneIdx = Math.floor((ang + Math.PI) / (Math.PI / 9));
            const seam = Math.abs(((ang + Math.PI) / (Math.PI / 9)) % 1 - 0.5) > 0.44 || Math.abs(dist - 10.5) < 0.7;
            if (seam) { px(x, y, C.s0); continue; }
            const lit = (stoneIdx % 2 === 0 ? 0.08 : -0.06) + (-0.35 * dx - 0.45 * dy) / 22 + 0.55;
            const c = STONE[Math.max(0, Math.min(STONE.length - 1, Math.floor(lit * STONE.length)))];
            // Moss flecks on upper-left stones
            px(x, y, (y < 32 && dx < -4 && hash(x, y) > 0.80) ? C.m1 : c);
            continue;
          }
          // Stone piers flanking the wooden door
          const course = Math.floor((y - 40) / 4);
          const brickX = ((x + course * 4) % 7) === 0;
          const mortar = ((y - 40) % 4) === 0 || brickX;
          if (mortar && Math.abs(dx) >= 10.2) { px(x, y, C.s0); continue; }
          if (Math.abs(dx) >= 10.2) {
            const h = hash(course + 3, Math.floor((x + course * 4) / 7));
            const lit = (dx < 0 ? 0.62 : 0.40) + (h - 0.5) * 0.28 + (y < 47 ? 0.08 : -0.10);
            const c = STONE[Math.max(0, Math.min(STONE.length - 1, Math.floor(lit * STONE.length)))];
            px(x, y, (y > 51 && hash(x, y) > 0.76) ? C.m0 : c);
          } else {
            px(x, y, C.K);
          }
        }
      }
      // Subtle keystone accent at top center of arch
      rect(32, 25, 4, 5, (x, y) => (y === 25 ? C.s4 : x === 32 ? C.s3 : C.s2));
      px(33, 27, C.m1);
      // Grass turf tufts overhanging top of stone arch
      for (const [gx, gy] of [[21, 29], [25, 26], [30, 24], [38, 25], [44, 27], [47, 30]]) {
        px(gx, gy, C.g2);
        px(gx + 1, gy, C.g3);
        px(gx, gy + 1, C.g0);
      }
    }, C.K, 1);

    // Chilly cyan frost glow seam behind door opening
    for (let y = 31; y <= 53; y++) {
      for (let x = 24; x <= 44; x++) {
        const dx = x - 34, dy = y - 40;
        if (y < 40 && dx * dx + dy * dy > 10.4 * 10.4) continue;
        main[y * N + x] = C.c1;
      }
    }

    // Sturdy vertical-plank wooden door inside the arch
    part(() => {
      for (let y = 31; y <= 52; y++) {
        for (let x = 25; x <= 43; x++) {
          const dx = x - 34, dy = y - 40;
          if (y < 40 && dx * dx + dy * dy > 9.4 * 9.4) continue;
          const plank = (x - 25) % 4 === 0 && x !== 25;
          if (plank) { px(x, y, C.d0); continue; }
          const grain = hash(x, y >> 1) * 0.16;
          const shade = (x < 33 ? 0.62 : 0.42) - (y - 31) * 0.008 + grain;
          px(x, y, WOOD[Math.max(0, Math.min(WOOD.length - 1, Math.floor(shade * WOOD.length)))]);
        }
      }
      // Subtle icy frost trim at door bottom edge
      for (let x = 25; x <= 43; x++) {
        if ((x + (t >> 3)) % 2 === 0) px(x, 52, C.c2);
        else px(x, 52, C.c1);
      }
      // Heavy iron hinge straps & rivets
      for (const hy of [38, 47]) {
        rect(25, hy, 11, 2, (x, y) => (y === hy ? C.i2 : C.i1));
        px(27, hy, C.s3); px(31, hy, C.s3); px(35, hy, C.s3);
      }
      // Iron ring handle on right side
      rect(39, 43, 3, 3, C.i0);
      px(40, 44, C.d2);
      px(39, 43, C.i2);
      px(40, 42, C.i2);
    }, C.K, 1);

    // Flat stone doorstep slabs
    part(() => {
      rect(24, 54, 10, 3, (x, y) => (y === 54 ? C.s4 : y === 55 ? C.s2 : C.s1));
      rect(35, 54, 9, 3, (x, y) => (y === 54 ? C.s3 : y === 55 ? C.s2 : C.s0));
      rect(27, 57, 13, 2, (x, y) => (y === 57 ? C.s3 : C.s1));
    }, C.K, 1);

    // Gentle frosty sparkle pixels on the stone sill
    const sp = [
      { x: 26, y: 53, p: 0 },
      { x: 42, y: 53, p: 16 },
      { x: 34, y: 54, p: 32 },
      { x: 44, y: 12, p: 8 }
    ];
    for (const s of sp) {
      const a = (t - s.p + LOOP) % LOOP;
      if (a < 8) {
        px(s.x, s.y, C.c3);
        if (a > 1 && a < 6) {
          px(s.x - 1, s.y, C.c2); px(s.x + 1, s.y, C.c2);
          px(s.x, s.y - 1, C.c2); px(s.x, s.y + 1, C.c2);
        }
      }
    }

    // Soft chilly white cold-air puffs drifting gently out from door seams
    const puffs = [
      { ph: 0,  x0: 27, y0: 51, vx: -9, vy: 3,  r: 2.8 },
      { ph: 12, x0: 33, y0: 52, vx: -2, vy: 5,  r: 3.1 },
      { ph: 24, x0: 41, y0: 51, vx: 8,  vy: 3,  r: 2.9 },
      { ph: 36, x0: 37, y0: 52, vx: 3,  vy: 5,  r: 2.6 },
      { ph: 18, x0: 25, y0: 44, vx: -7, vy: 1,  r: 2.2 },
      { ph: 40, x0: 43, y0: 42, vx: 7,  vy: 2,  r: 2.1 },
      { ph: 6,  x0: 44, y0: 10, vx: 2,  vy: -5, r: 2.0 }
    ];
    for (const p of puffs) {
      const u = ((t - p.ph + LOOP) % LOOP) / LOOP;
      if (u < 0.72) {
        const k = u / 0.72;
        const x = p.x0 + p.vx * k + Math.sin(k * Math.PI * 2) * 1.1;
        const y = p.y0 + p.vy * k;
        const r = p.r * Math.sin(k * Math.PI) * 1.25;
        drawMistPuff(x, y, r, k);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_ice_cellar_mound_16bit;
},
function(){
const ski_wax_iron_brush_16bit = (() => {
  // 滑走面を整えるスキーワックス具 12fps・48コマ
  const N = 68;
  const LOOP = 48;
  const PAL = {
    K: "#221528",
    r0: "#631026", r1: "#9e1c30", r2: "#d8323e", r3: "#f46354", r4: "#ffa18c",
    m0: "#475266", m1: "#728096", m2: "#a8b6c7", m3: "#dae3ee", m4: "#ffffff",
    d0: "#1a1826", d1: "#303245", d2: "#50556e", d3: "#757c96",
    w0: "#4d2a18", w1: "#7a4626", w2: "#aa6a3b", w3: "#d4945c", w4: "#f0c286",
    b0: "#241b1a", b1: "#40312d", b2: "#614e46", b3: "#877166",
    x0: "#829fb8", x1: "#b9d2e6", x2: "#e1f0fa", x3: "#ffffff",
    s0: "#5ea8d4", s1: "#a9e3ff", s2: "#ffffff",
    led0: "#e67300", led1: "#ffcf40"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function toCol(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = toCol(PAL[k]);
  const RED = [C.r0, C.r1, C.r2, C.r3, C.r4];
  const METAL = [C.m0, C.m1, C.m2, C.m3, C.m4];
  const WOOD = [C.w0, C.w1, C.w2, C.w3, C.w4];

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
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function part(draw, edge = C.K, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function snowflake(cx, cy, r) {
    if (r < 1) return;
    const ri = Math.round(r);
    part(() => {
      for (let i = -ri; i <= ri; i++) {
        px(cx + i, cy, i === 0 ? C.s2 : C.s1);
        px(cx, cy + i, i === 0 ? C.s2 : C.s1);
      }
      if (ri >= 2) {
        const d = Math.max(1, Math.floor(ri * 0.65));
        for (let i = -d; i <= d; i++) {
          px(cx + i, cy + i, C.s2);
          px(cx + i, cy - i, C.s2);
        }
      }
    }, C.s0, 1);
  }

  function scene(t) {
    // 1. Wooden horsehair brush (lower left)
    part(() => {
      // Dark horsehair bristles underneath
      poly([[9, 49], [36, 45], [38, 55], [11, 58]], (x, y) => {
        const tuft = ((x + y * 0) % 2 === 0);
        const top = y < 49 + (9 - x) * 0.1;
        if (y > 54) return tuft ? C.b0 : C.b1;
        if (top) return C.b0;
        return tuft ? C.b2 : C.b1;
      });
      // Slight bristle notches on bottom edge
      for (let x = 12; x <= 36; x += 3) {
        px(x, 57, x % 6 === 0 ? C.b3 : C.b0);
      }
      // Chunky beechwood top block with ergonomic grip groove
      poly([[8, 43], [36, 39], [38, 46], [10, 50]], (x, y) => {
        const u = (y - 39) / 11;
        const grain = ((y + Math.floor(x / 5)) % 3 === 0) ? -0.1 : 0.08;
        const lit = 0.85 - u * 0.65 + grain;
        return WOOD[Math.max(0, Math.min(WOOD.length - 1, Math.floor(lit * WOOD.length)))];
      });
      // Top bevel surface of brush block
      poly([[11, 39], [34, 36], [36, 39], [8, 43]], (x, y) => {
        return x < 24 ? C.w4 : C.w3;
      });
      // Recessed finger groove stripe along side
      line(11, 46, 34, 43, C.w0);
      line(12, 47, 33, 44, C.w1);
    }, C.K, 1);

    // 2. Solid white wax block (lower right)
    part(() => {
      // Front face
      poly([[42, 49], [57, 46], [58, 54], [43, 57]], (x, y) => {
        if (y > 54) return C.x0;
        if (x > 54) return C.x0;
        return C.x1;
      });
      // Right narrow depth face
      poly([[57, 46], [61, 43], [61, 51], [58, 54]], C.x0);
      // Glossy top face
      poly([[42, 49], [46, 44], [61, 43], [57, 46]], (x, y) => {
        return x < 52 ? C.x3 : C.x2;
      });
      // Subtle molded wax bevel & glossy highlight bars
      line(46, 47, 56, 45, C.x2);
      px(45, 50, C.x3); px(46, 50, C.x3); px(47, 50, C.x3);
      line(46, 53, 53, 52, C.x2);
    }, C.K, 1);

    // 3. Red ski waxing iron smoothly gliding left-right across upper center!
    const phase = t * Math.PI * 2 / LOOP;
    const gx = Math.round(Math.sin(phase) * 5.0);
    const gy = Math.round(Math.sin(phase) * -0.8);
    const ix = 33 + gx;
    const iy = 23 + gy;

    // Subtle icy/wax sheen glide trail behind the moving soleplate
    const dir = Math.cos(phase) >= 0 ? -1 : 1;
    const tx0 = ix + dir * 16;
    const ty0 = iy + 9;
    if (Math.abs(Math.cos(phase)) > 0.25) {
      for (let i = 0; i < 6; i++) {
        const sx = tx0 + dir * i * 2;
        if (sx >= 6 && sx <= N - 7) {
          px(sx, ty0, i % 2 === 0 ? C.s2 : C.s1);
          if (i < 3) px(sx, ty0 + 2, C.s1);
        }
      }
    }

    part(() => {
      // Short curled black power cord tail exiting right back
      const cordPts = [[ix + 14, iy + 2], [ix + 18, iy + 3], [ix + 20, iy + 6], [ix + 19, iy + 9]];
      for (let i = 0; i < cordPts.length - 1; i++) {
        line(cordPts[i][0], cordPts[i][1], cordPts[i + 1][0], cordPts[i + 1][1], C.d1);
        line(cordPts[i][0], cordPts[i][1] + 1, cordPts[i + 1][0], cordPts[i + 1][1] + 1, C.d0);
      }

      // Silver metal thick chamfered soleplate with upturned ski-iron toe
      poly([[ix - 17, iy + 5], [ix - 12, iy + 6], [ix + 14, iy + 6], [ix + 14, iy + 10], [ix - 15, iy + 10]], (x, y) => {
        if (y >= iy + 9) return METAL[0];
        if (y <= iy + 6) return METAL[4];
        return x < ix - 2 ? METAL[3] : x < ix + 8 ? METAL[2] : METAL[1];
      });
      // Beveled nose gleam
      px(ix - 15, iy + 7, METAL[4]);
      px(ix - 14, iy + 7, METAL[4]);

      // Dark thermal spacer ring between soleplate and red shell
      rect(ix - 13, iy + 4, 26, 2, (x, y) => (y === iy + 4 ? C.d2 : C.d0));

      // Sleek curved red waxing iron body shell
      poly([[ix - 14, iy + 4], [ix - 8, iy - 4], [ix + 12, iy - 4], [ix + 14, iy + 4]], (x, y) => {
        const u = (x - ix) / 14;
        const v = (y - (iy - 4)) / 8;
        const lit = 0.85 - v * 0.58 - u * 0.22;
        return RED[Math.max(0, Math.min(RED.length - 1, Math.floor(lit * RED.length)))];
      });
      // Crisp specular highlight bar along iron hood
      line(ix - 7, iy - 2, ix + 8, iy - 2, RED[4]);
      px(ix - 8, iy - 1, C.m4);

      // Taller open arched loop handle so the classic iron silhouette reads unmistakably!
      poly([[ix - 6, iy - 4], [ix - 3, iy - 13], [ix + 11, iy - 13], [ix + 13, iy - 4],
            [ix + 9, iy - 4], [ix + 8, iy - 9], [ix + 0, iy - 9], [ix - 2, iy - 4]], (x, y) => {
        if (y <= iy - 11) return RED[3];
        if (x > ix + 10) return RED[0];
        return RED[2];
      });
      line(ix - 2, iy - 12, ix + 10, iy - 12, RED[4]);
      // Black rubber top grip pad on handle
      rect(ix + 0, iy - 14, 9, 2, (x, y) => (y === iy - 14 ? C.d3 : C.d1));

      // Temperature dial knob
      ell(ix + 2, iy - 1, 2.5, 2.5, C.d0);
      ell(ix + 2, iy - 1, 1.7, 1.7, C.d2);
      px(ix + 2, iy - 2, C.m4);

      // Glowing amber thermostat LED pilot light
      const pulse = Math.sin(t * Math.PI * 4 / LOOP) > 0;
      px(ix - 5, iy, pulse ? C.led1 : C.led0);
      px(ix - 4, iy, pulse ? C.m4 : C.led1);
    }, C.K, 1);

    // Dancing snow crystal sparkles synced to iron glide!
    const flakes = [
      { ph: 2,  x0: 14, y0: 21, dx: -4, dy: -8, r: 3.1 },
      { ph: 16, x0: 51, y0: 18, dx: 4,  dy: -7, r: 2.8 },
      { ph: 28, x0: 22, y0: 32, dx: -6, dy: -3, r: 2.4 },
      { ph: 39, x0: 46, y0: 35, dx: 6,  dy: -4, r: 2.6 }
    ];
    for (const f of flakes) {
      const a = (t - f.ph + LOOP) % LOOP;
      if (a < 18) {
        const u = a / 18;
        const fx = f.x0 + f.dx * u + Math.sin(u * Math.PI * 2) * 1.2;
        const fy = f.y0 + f.dy * u;
        const r = f.r * Math.sin(u * Math.PI);
        snowflake(fx, fy, r);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ski_wax_iron_brush_16bit;
},
function(){
const amoeboid_pseudopod_16bit = (() => {
  // 形を変えて進むアメーバ細胞 12fps・48コマ
  const N = 68;
  const LOOP = 48;
  // Soft dark-blue outer outline so the pale cyan/white amoeba stays crisp on light #eef2f8 backgrounds
  const PAL = {
    O: "#2b4f73",
    R0: "#d4eefc", R1: "#f5fcff",
    C0: "#5ca6d0", C1: "#82c5e6", C2: "#a8ddf5", C3: "#cceeff",
    N0: "#1a3c69", N1: "#285d99", N2: "#4489c7", N3: "#7ec4f2",
    V0: "#8ecbe8", V1: "#dcf5ff", V2: "#ffffff",
    G0: "#35789e", G1: "#58b0cf", G2: "#f0d284"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function toCol(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = toCol(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    main[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = fn(x, y, (x - cx) / rx, (y - cy) / ry);
        if (c) px(x, y, c);
      }
    }
  }

  function scene(t) {
    mask.fill(0);
    const a = t * Math.PI * 2 / LOOP;
    // Crawling center gently sways left-right
    const drift = Math.sin(a) * 3.0;
    const stretchL = Math.max(0, Math.sin(a + Math.PI)) * 6.5;
    const stretchR = Math.max(0, Math.sin(a)) * 6.5;

    // Smooth organic metaball lobes forming distinct extending/retracting pseudopods
    const lobes = [
      // Core belly (slightly tighter so pseudopod waists indent cleanly!)
      { x: 34 + drift * 0.55, y: 35 + Math.cos(a * 2) * 1.0, r: 9.6 },
      // Primary right pseudopod reaching boldly out and retracting
      { x: 47 + stretchR * 0.72 + drift * 0.15, y: 29 + Math.sin(a * 2 + 0.7) * 2.5, r: 5.8 + stretchR * 0.12 },
      { x: 52 + stretchR * 0.45, y: 34 + Math.cos(a + 0.5) * 3.0, r: 4.9 + stretchR * 0.08 },
      // Primary left pseudopod reaching boldly out and retracting
      { x: 20 - stretchL * 0.72 + drift * 0.15, y: 39 + Math.cos(a * 2) * 2.4, r: 6.0 + stretchL * 0.12 },
      { x: 14 - stretchL * 0.45, y: 33 + Math.sin(a + 1.2) * 3.4, r: 4.9 + stretchL * 0.08 },
      // Upper-left finger lobe
      { x: 26 + Math.sin(a + 1.9) * 3.2, y: 21 + Math.cos(a * 2) * 1.8, r: 5.3 },
      // Upper-right rounded lobe
      { x: 42 + Math.cos(a + 0.8) * 2.6, y: 22 + Math.sin(a * 2 + 1.5) * 2.0, r: 4.5 },
      // Bottom-left / bottom-right split pseudopod lobe
      { x: 36 + Math.cos(a) * 4.8, y: 48 + Math.sin(a * 2 + 0.4) * 1.8, r: 5.4 }
    ];

    const field = new Float32Array(N * N);
    const thresh = 1.08;
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        let sum = 0;
        for (let k = 0; k < lobes.length; k++) {
          const lb = lobes[k];
          const dx = x - lb.x, dy = y - lb.y;
          sum += (lb.r * lb.r) / (dx * dx + dy * dy + 1);
        }
        field[y * N + x] = sum;
        if (sum >= thresh) mask[y * N + x] = 1;
      }
    }

    // Fill crisp outer soft-dark-blue contour (1px) + bright white inner rim + layered cyan cytoplasm
    for (let y = 4; y <= N - 5; y++) {
      for (let x = 4; x <= N - 5; x++) {
        const i = y * N + x;
        if (!mask[i]) {
          // 4-neighbor outer soft dark-blue outline for high readability on #eef2f8
          if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
            main[i] = C.O;
          }
          continue;
        }
        // Check distance to boundary via neighbor mask + scalar field value
        const edge1 = !mask[i - 1] || !mask[i + 1] || !mask[i - N] || !mask[i + N];
        const edge2 = !mask[i - 2] || !mask[i + 2] || !mask[i - N * 2] || !mask[i + N * 2];
        const f = field[i];
        if (edge1) {
          main[i] = C.R1;
        } else if (edge2 && f < 1.38) {
          main[i] = (y < 36 || x < 34) ? C.R1 : C.R0;
        } else if (f < 1.35) {
          main[i] = C.C0;
        } else if (f < 1.65) {
          main[i] = (y < 34) ? C.C2 : C.C1;
        } else {
          main[i] = (y < 32 && x < 38) ? C.C3 : C.C2;
        }
      }
    }

    // Subtle specular jelly shine crescent inside upper-left lobe
    const sx = 28 + drift * 0.4, sy = 25 + Math.cos(a * 2) * 1.1;
    for (let i = 0; i < 6; i++) {
      const px_ = Math.round(sx + i);
      const py_ = Math.round(sy + Math.abs(i - 2) * 0.35);
      if (mask[py_ * N + px_]) px(px_, py_, C.R1);
    }

    // Internal tiny organelles & drifting cytoplasm granules
    const grans = [
      { x: 22, y: 36, dx: 3.5, dy: 1.5, ph: 0.4, c: C.G1 },
      { x: 46, y: 33, dx: -3.2, dy: 1.8, ph: 1.5, c: C.G1 },
      { x: 30, y: 44, dx: 2.8, dy: -1.4, ph: 2.3, c: C.G0 },
      { x: 40, y: 42, dx: -2.0, dy: 1.5, ph: 3.1, c: C.G2 },
      { x: 26, y: 30, dx: 2.2, dy: 1.6, ph: 4.0, c: C.G0 },
      { x: 41, y: 27, dx: -2.4, dy: 1.4, ph: 5.0, c: C.G1 },
      { x: 18 - stretchL * 0.35, y: 35, dx: 1.5, dy: 1.2, ph: 0.9, c: C.G0 },
      { x: 50 + stretchR * 0.35, y: 34, dx: -1.5, dy: 1.0, ph: 2.1, c: C.G1 }
    ];
    for (const g of grans) {
      const gx = Math.round(g.x + Math.sin(a + g.ph) * g.dx + drift * 0.35);
      const gy = Math.round(g.y + Math.cos(a + g.ph) * g.dy);
      if (gx > 5 && gx < N - 6 && gy > 5 && gy < N - 6 && field[gy * N + gx] > 1.25) {
        px(gx, gy, g.c);
        if (g.c === C.G2) px(gx + 1, gy, C.G0);
      }
    }

    // Pulsing contractile vacuole (clear white bubble ring)
    const vx = 42 + drift * 0.5 + Math.cos(a + 1.0) * 1.3;
    const vy = 39 + Math.sin(a + 0.5) * 1.2;
    const vr = 2.6 + Math.sin(a * 2) * 0.7;
    if (field[Math.round(vy) * N + Math.round(vx)] > 1.3) {
      ell(vx, vy, vr, vr, (x, y, u, v) => {
        const d2 = u * u + v * v;
        if (d2 > 0.55) return C.V0;
        if (u < -0.1 && v < -0.1) return C.V2;
        return C.V1;
      });
    }

    // Central gently bobbing/lagging dark-blue nucleus with bright nucleolus dot!
    const nx = 32.5 + drift * 0.45 + Math.sin(a - 0.8) * 1.9;
    const ny = 34.0 + Math.cos(a * 2 - 0.5) * 1.5;
    ell(nx, ny, 5.4, 4.9, (x, y, u, v) => {
      const d2 = u * u + v * v;
      if (d2 > 0.78) return C.N0;
      const lit = 0.25 + 0.75 * (-0.42 * u - 0.52 * v + 0.65 * Math.sqrt(Math.max(0, 1 - d2)));
      if (lit > 0.78) return C.N3;
      if (lit > 0.50) return C.N2;
      if (lit > 0.26) return C.N1;
      return C.N0;
    });
    // Inner nucleolus highlight dot
    px(Math.round(nx - 1.5), Math.round(ny - 1.5), C.V2);
    px(Math.round(nx - 0.5), Math.round(ny - 1.5), C.N3);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amoeboid_pseudopod_16bit;
},
function(){
const violin_luthier_craft_16bit = (() => {
  // バイオリンの板を削る弦楽器職人 12fps・48コマ
  const N = 68;
  const LOOP = 48;
  const PAL = {
    K: "#251728",
    h0: "#341c16", h1: "#573022", h2: "#7d4830", h3: "#a86742",
    s0: "#c98366", s1: "#e8a884", s2: "#ffd2b4", s3: "#ffeada",
    ck: "#f28e9b",
    w0: "#9faac0", w1: "#c9d2e0", w2: "#edf1f7", w3: "#ffffff",
    a0: "#3b1e14", a1: "#61331e", a2: "#8a4d2c", a3: "#b56c3f", a4: "#d6925c",
    v0: "#592812", v1: "#8a421c", v2: "#bd6a2a", v3: "#e39c4b", v4: "#ffcf7d", v5: "#fff0b8",
    b0: "#4f320d", b1: "#8a5c18", b2: "#c9952a", b3: "#f5cc58", b4: "#fff2a6",
    m0: "#4d5669", m1: "#8a96ab", m2: "#dce6f2",
    p0: "#241926", p1: "#3d2e42", p2: "#5a4761",
    sh0: "#c28836", sh1: "#f7d47c"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function toCol(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = toCol(PAL[k]);
  const HAIR = [C.h0, C.h1, C.h2, C.h3];
  const SKIN = [C.s0, C.s1, C.s2, C.s3];
  const SHIRT = [C.w0, C.w1, C.w2, C.w3];
  const APRON = [C.a0, C.a1, C.a2, C.a3, C.a4];
  const VIOL = [C.v0, C.v1, C.v2, C.v3, C.v4];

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
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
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
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(x, y, r) {
    if (r < 1) return;
    const ri = Math.round(r);
    part(() => {
      for (let i = -ri; i <= ri; i++) {
        px(x + i, y, i === 0 ? C.w3 : C.b4);
        px(x, y + i, i === 0 ? C.w3 : C.b4);
      }
    }, C.K, 1);
  }

  function scene(t) {
    const a = t * Math.PI * 2 / LOOP;
    const stroke = Math.sin(a * 2); // Two smooth planing strokes per 4s loop
    const nod = Math.round(Math.max(0, stroke) * 0.8);

    // 1. Sturdy dark boots peeking under the long brown apron
    part(() => {
      ell(25, 58, 4.4, 2.8, (x, y) => (y < 57 ? C.p2 : y > 58 ? C.p0 : C.p1));
      ell(35, 58, 4.4, 2.8, (x, y) => (y < 57 ? C.p2 : y > 58 ? C.p0 : C.p1));
      rect(22, 54, 6, 4, C.p0);
      rect(32, 54, 6, 4, C.p0);
    }, C.K, 1);

    // 2. White shirt shoulders & torso
    part(() => {
      poly([[18, 30], [42, 30], [44, 41], [16, 41]], (x, y) => {
        const u = (x - 30) / 14;
        if (y < 33) return SHIRT[3];
        if (u > 0.35 || y > 38) return SHIRT[1];
        return SHIRT[2];
      });
      // Shirt collar V notch
      poly([[26, 30], [34, 30], [30, 34]], C.s2);
      // Left rolled sleeve
      ell(17, 36, 4.6, 4.4, (x, y) => (y < 35 ? SHIRT[3] : x < 16 ? SHIRT[2] : SHIRT[1]));
      line(14, 38, 20, 38, SHIRT[0]);
    }, C.K, 1);

    // 3. Long brown leather craftsman apron with bib & front pocket
    part(() => {
      poly([[22, 31], [38, 31], [39, 41], [42, 55], [18, 55], [21, 41]], (x, y) => {
        const fold = (Math.abs(x - 26) < 1 || Math.abs(x - 35) < 1) && y > 43 ? -0.15 : 0;
        const lit = 0.65 - (x - 20) * 0.02 - (y - 31) * 0.01 + fold;
        return APRON[Math.max(0, Math.min(APRON.length - 1, Math.floor(lit * APRON.length)))];
      });
      // Bib top trim & brass neck-strap buckles
      line(22, 32, 38, 32, APRON[4]);
      rect(23, 30, 2, 3, C.b2);
      rect(35, 30, 2, 3, C.b2);
      px(23, 30, C.b3); px(35, 30, C.b3);
      // Apron waist tie strap
      rect(20, 41, 20, 2, (x, y) => (y === 41 ? APRON[0] : APRON[4]));
      // Front leather pocket with tiny protruding wooden chisel
      rect(23, 45, 7, 5, (x, y) => (y === 45 ? APRON[0] : APRON[1]));
      line(23, 46, 29, 46, APRON[3]);
      rect(25, 42, 2, 3, C.v3); // chisel handle peeking out
      px(25, 42, C.m2);
    }, C.K, 1);

    // 4. Cute expressive luthier head (back hair, face, brow, front tousled hair)
    const hy = 20 + nod;
    part(() => {
      // Back hair silhouette
      ell(29, hy - 1, 11.5, 10.5, (x, y) => (y < hy - 4 ? HAIR[2] : HAIR[0]));
      // Ears
      ell(18, hy + 2, 2.2, 2.5, SKIN[1]);
      ell(40, hy + 2, 2.2, 2.5, SKIN[0]);
      // Round chibi face
      ell(29, hy + 1.5, 9.6, 8.8, (x, y) => {
        const u = (x - 29) / 9.6, v = (y - (hy + 1.5)) / 8.8;
        if (v > 0.58 || u > 0.55) return SKIN[1];
        if (v < -0.35 && u < -0.1) return SKIN[3];
        return SKIN[2];
      });
      // Soft rosy cheeks
      ell(23, hy + 4.5, 1.8, 1.2, C.ck);
      ell(35, hy + 4.5, 1.8, 1.2, C.ck);
      // Focused blinking happy eyes looking down-right toward the violin!
      const blink = t >= 42 && t <= 45;
      for (const ex of [26, 33]) {
        if (blink) {
          rect(ex - 1, hy + 2, 3, 1, C.K);
        } else {
          rect(ex, hy, 2, 4, C.K);
          px(ex, hy + 1, C.w3);
          px(ex + 1, hy + 3, C.p2);
        }
      }
      // Subtle gentle smiling mouth
      line(28, hy + 6, 31, hy + 6, C.s0);
      px(31, hy + 5, C.s0);
      // Tousled chestnut hair bangs across forehead
      poly([[18, hy - 2], [20, hy - 9], [28, hy - 12], [38, hy - 10], [41, hy - 2],
            [38, hy - 4], [35, hy - 1], [31, hy - 5], [27, hy - 1], [23, hy - 5], [20, hy - 2]], (x, y) => {
        if (y < hy - 8 && x < 33) return HAIR[3];
        if (y < hy - 4) return HAIR[2];
        if (x > 36) return HAIR[0];
        return HAIR[1];
      });
      // Hair specular tuft highlight
      line(23, hy - 8, 30, hy - 9, HAIR[3]);
      px(22, hy - 7, HAIR[3]);
    }, C.K, 1);

    // 5. Unfinished carved wooden violin body held diagonally across center-right!
    // Rotated angle ~ -26 deg so neck points up-right!
    const vcx = 39, vcy = 44;
    const sheenPos = ((t * 1.4) % 28) - 10;
    part(() => {
      // Unfinished carved wooden neck stub pointing up-right
      const neck = [[46, 38], [56, 30], [59, 33], [49, 41]];
      poly(neck, (x, y) => (y < 36 ? VIOL[3] : VIOL[1]));
      // Pegbox tip
      rect(55, 28, 4, 4, (x, y) => (y === 28 ? VIOL[3] : VIOL[0]));

      // Classic figure-eight violin body built in local rotated coordinates
      const ang = -0.58;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let y = 32; y <= 57; y++) {
        for (let x = 23; x <= 55; x++) {
          const lx = (x - vcx) * ca + (y - vcy) * sa;
          const ly = -(x - vcx) * sa + (y - vcy) * ca;
          // Lower bout (wider left-bottom), narrower pinched waist, upper bout (smaller right-top)
          const dLo = ((lx + 6.8) / 8.8) ** 2 + (ly / 9.2) ** 2;
          const dUp = ((lx - 6.8) / 6.7) ** 2 + (ly / 7.2) ** 2;
          const inWaist = Math.abs(lx) <= 4.6 && Math.abs(ly) <= 3.7 + lx * lx * 0.14;
          const inside = dLo <= 1 || dUp <= 1 || inWaist;
          if (!inside) continue;

          // Edge thickness bevel vs top plate
          const edge = (dLo > 0.78 && dUp > 0.78 && Math.abs(ly) > 4.2);
          // Woodgrain wavy vertical lines along spruce body
          const grain = Math.sin(ly * 1.7 + Math.sin(lx * 0.25)) > 0.45 ? -1 : 0;
          let tone = 2 + grain;
          if (ly < -2.2) tone += 1;
          if (ly > 3.5 || edge) tone -= 1;

          // Animated warm glossy sheen gliding across the carved woodgrain!
          const diag = lx * 0.8 + ly * 0.6;
          if (Math.abs(diag - sheenPos) < 2.2) tone += 2;
          else if (Math.abs(diag - sheenPos) < 3.6) tone += 1;

          tone = Math.max(0, Math.min(VIOL.length - 1, tone));
          let col = VIOL[tone];
          if (Math.abs(diag - sheenPos) < 1.3 && tone >= 4) col = C.v5;
          px(x, y, col);
        }
      }

      // Carved f-holes on the violin belly
      const drawF = (fx, fy) => {
        px(fx - 2, fy + 1, C.v0); px(fx - 1, fy, C.v0); px(fx, fy, C.v0);
        px(fx + 1, fy - 1, C.v0); px(fx + 2, fy - 1, C.v0);
      };
      drawF(39, 41);
      drawF(42, 46);
    }, C.K, 1);

    // 6. Left hand gently cradling the lower left rim of the violin
    part(() => {
      ell(24, 46, 3.6, 3.2, (x, y) => (y < 46 ? SKIN[2] : SKIN[1]));
      px(23, 45, SKIN[3]);
      line(22, 47, 26, 47, SKIN[0]);
    }, C.K, 1);

    // 7. Right arm/sleeve + hand sliding a tiny brass thumb-plane (丸かんな)!
    const planeX = 41 + stroke * 4.2;
    const planeY = 43 - stroke * 2.5;
    // Right arm sleeve angled down toward plane
    part(() => {
      line(41, 34, planeX + 4, planeY - 3, SHIRT[2]);
      ell(41, 35, 3.8, 3.4, (x, y) => (y < 34 ? SHIRT[3] : SHIRT[1]));
      ell(planeX + 5, planeY - 2, 3.0, 2.7, SKIN[2]);
    }, C.K, 1);

    // Tiny golden brass thumb-plane (丸かんな) with shining steel blade
    part(() => {
      // Tiny golden brass thumb-plane (丸かんな) with crisp steel blade contrast
      ell(planeX, planeY, 4.4, 3.0, (x, y) => {
        if (y > planeY + 1) return C.b0;
        if (y < planeY - 1 && x < planeX + 1) return C.b3;
        return C.b2;
      });
      // Protruding angled steel blade edge
      line(planeX - 2, planeY - 4, planeX + 1, planeY, C.m2);
      line(planeX - 3, planeY - 3, planeX, planeY + 1, C.m0);
      px(planeX - 2, planeY - 4, C.w3);
      // Tiny highlight on brass curve
      px(planeX - 1, planeY - 1, C.b4);
      // Hand fingertips gripping brass plane
      ell(planeX + 3.4, planeY - 1.8, 2.5, 2.1, (x, y) => (y < planeY - 2 ? SKIN[3] : SKIN[2]));
    }, C.K, 1);

    // Cute curling wood-shaving ribbon springing out during forward stroke
    const curlAge = t % 24;
    if (curlAge >= 4 && curlAge <= 19) {
      const u = (curlAge - 4) / 15;
      const sx = planeX - 3 - u * 4.5;
      const sy = planeY - 2 - Math.sin(u * Math.PI) * 5.0;
      part(() => {
        px(sx, sy, C.sh1);
        px(sx - 1, sy - 1, C.sh1);
        px(sx - 2, sy, C.sh0);
        px(sx - 1, sy + 1, C.sh1);
        px(sx, sy + 2, C.sh0);
      }, C.v0, 1);
    }

    // Glistening sparkle on freshly planed woodgrain!
    const sp1 = (t - 10 + LOOP) % LOOP;
    if (sp1 < 10) sparkle(36, 47, [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][sp1]);
    const sp2 = (t - 34 + LOOP) % LOOP;
    if (sp2 < 10) sparkle(44, 41, [0, 1, 2, 2, 3, 2, 1, 0, 0, 0][sp2]);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return violin_luthier_craft_16bit;
}
]);
