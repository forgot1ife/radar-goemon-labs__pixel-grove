window.pixelBatch("7241-16bit",[
function(){
const paper_star_moravian_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    const r = Math.round(ar + (br - ar) * t);
    const g = Math.round(ag + (bg - ag) * t);
    const bl = Math.round(ab + (bb - ab) * t);
    return (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
  }

  const K = rgb("#2e2938");
  const GOLD_K = rgb("#8c5e24");
  const PAPER_D = rgb("#7e8ea8");
  const PAPER_M = rgb("#b8c5d9");
  const PAPER_L = rgb("#e6edf7");
  const PAPER_W = rgb("#ffffff");

  const WARM_D = rgb("#d98b32");
  const WARM_M = rgb("#f5c256");
  const WARM_L = rgb("#ffe394");
  const WARM_W = rgb("#fff8d6");
  const CORD = rgb("#a6906a");
  const HALO = rgb("#ffdf82");

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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

  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function shadeFacet(baseC, warmC, glow, cx, cy) {
    return (x, y) => {
      const dist = Math.hypot(x - cx, y - cy);
      // Warm inner golden glow radiates strongly near core and fades gently toward pure white paper tips
      const radFactor = Math.max(0, 1 - dist / 24);
      const t = Math.max(0, Math.min(1, glow * (0.28 + radFactor * 0.95)));
      // Quantize subtly for crisp 16-bit look
      const qt = Math.round(t * 4) / 4;
      return mix(baseC, warmC, qt);
    };
  }

  function drawSpike(cx, cy, ang, len, baseW, glow, backLayer) {
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const nx = -uy, ny = ux;
    const tx = cx + ux * len, ty = cy + uy * len;
    const lx = cx + nx * baseW + ux * 4.5;
    const ly = cy + ny * baseW + uy * 4.5;
    const rx = cx - nx * baseW + ux * 4.5;
    const ry = cy - ny * baseW + uy * 4.5;
    const bx = cx + ux * 2.5, by = cy + uy * 2.5;

    // Two faceted halves for crisp folded origami pyramid illusion
    const leftLit = backLayer ? PAPER_M : (Math.cos(ang + 2.2) > 0 ? PAPER_W : PAPER_L);
    const rightLit = backLayer ? PAPER_D : (Math.cos(ang + 2.2) > 0 ? PAPER_M : PAPER_D);
    const leftWarm = backLayer ? WARM_M : WARM_W;
    const rightWarm = backLayer ? WARM_D : WARM_L;

    poly([[bx, by], [lx, ly], [tx, ty]], shadeFacet(leftLit, leftWarm, glow, cx, cy));
    poly([[bx, by], [rx, ry], [tx, ty]], shadeFacet(rightLit, rightWarm, glow, cx, cy));
    // Subtle ridge crease line down pyramid spine
    line(bx, by, tx, ty, mix(PAPER_W, WARM_W, glow * 0.8));
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const glow = 0.25 + 0.72 * (0.5 + 0.5 * Math.sin(ph)); // smooth warm breathing pulse
    const sway = Math.round(Math.sin(ph * 0.5) * 0.7);
    const cx = 34 + sway;
    const cy = 35;

    // 1. Delicate hanging cord & brass loop at top
    part(() => {
      line(cx, 7, cx, 14, CORD);
      px(cx - 1, 8, CORD); px(cx + 1, 8, CORD);
      px(cx, 7, WARM_L);
    }, K, 1);

    // 2. Main sharp 8-pointed Moravian paper star (4 cardinal + 4 diagonal spikes)
    part(() => {
      // Back diagonal spikes slightly shorter & deeper shaded
      for (let i = 0; i < 4; i++) {
        const ang = Math.PI / 4 + i * Math.PI / 2;
        drawSpike(cx, cy, ang, 21.5, 6.2, glow * 0.9, true);
      }
      // Front 4 cardinal long sharp pyramid spikes (N, E, S, W)
      for (let i = 0; i < 4; i++) {
        const ang = i * Math.PI / 2;
        drawSpike(cx, cy, ang, 25.0, 7.2, glow, false);
      }
      // 4 intermediate foreshortened front-projecting 3D pyramid spikes (giving unmistakable polyhedral depth!)
      const fronts = [
        [cx - 6.8, cy - 6.8],
        [cx + 6.8, cy - 6.8],
        [cx + 6.8, cy + 6.8],
        [cx - 6.8, cy + 6.8]
      ];
      for (const [fx, fy] of fronts) {
        const ang = Math.atan2(fy - cy, fx - cx);
        const mx = cx + Math.cos(ang) * 11.2;
        const my = cy + Math.sin(ang) * 11.2;
        const ux = Math.cos(ang), uy = Math.sin(ang);
        const nx = -uy, ny = ux;
        poly([[cx, cy], [cx + nx * 6.5, cy + ny * 6.5], [mx, my]], shadeFacet(PAPER_L, WARM_L, glow * 1.15, cx, cy));
        poly([[cx, cy], [cx - nx * 6.5, cy - ny * 6.5], [mx, my]], shadeFacet(PAPER_M, WARM_M, glow * 1.1, cx, cy));
        poly([[cx + nx * 6.5, cy + ny * 6.5], [cx - nx * 6.5, cy - ny * 6.5], [mx, my]], shadeFacet(PAPER_W, WARM_W, glow * 1.2, cx, cy));
        line(cx, cy, mx, my, mix(PAPER_W, WARM_W, glow));
      }

      // Central forward-pointing sharp white pyramid tip glowing brightest at lantern heart!
      const r = 6.2;
      poly([[cx - r, cy], [cx, cy - r], [cx, cy]], mix(PAPER_W, WARM_W, glow));
      poly([[cx, cy - r], [cx + r, cy], [cx, cy]], mix(PAPER_L, WARM_L, glow));
      poly([[cx + r, cy], [cx, cy + r], [cx, cy]], mix(PAPER_M, WARM_M, glow));
      poly([[cx, cy + r], [cx - r, cy], [cx, cy]], mix(PAPER_L, WARM_L, glow));
      // Warm incandescent pinhole core glint
      px(cx, cy, WARM_W);
      px(cx - 1, cy, mix(PAPER_W, WARM_W, glow));
      px(cx + 1, cy, mix(PAPER_W, WARM_L, glow));
      px(cx, cy - 1, mix(PAPER_W, WARM_W, glow));
      px(cx, cy + 1, mix(PAPER_W, WARM_L, glow));
    }, mix(K, GOLD_K, glow * 0.45), 1);

    // 3. Soft pulsing golden light pinpoints radiating cleanly around the recessed valleys when bright
    if (glow > 0.45) {
      const len = glow > 0.8 ? 2 : 1;
      const pts = [
        [cx - 17, cy - 7], [cx + 17, cy - 7],
        [cx - 17, cy + 7], [cx + 17, cy + 7],
        [cx - 7, cy - 17], [cx + 7, cy - 17],
        [cx - 7, cy + 17], [cx + 7, cy + 17]
      ];
      for (const [gx, gy] of pts) {
        px(gx, gy, WARM_W);
        if (len === 2 && ((Math.round(gx + gy) + Math.floor(f / 8)) % 2 === 0)) {
          px(gx - 1, gy, HALO); px(gx + 1, gy, HALO);
          px(gx, gy - 1, HALO); px(gx, gy + 1, HALO);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paper_star_moravian_16bit;
},
function(){
const white_birch_bark_curl_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const BARK = ["#808b99", "#acb6c2", "#d4dbe3", "#eff3f7", "#ffffff"].map(rgb);
  const LENT = [rgb("#2b2327"), rgb("#4f3e3b"), rgb("#735a50")];
  const INNER = ["#7d331d", "#b5552c", "#e0814a", "#f5af76", "#ffd9ad"].map(rgb);
  const WOOD = ["#735138", "#9c7250", "#c49870", "#e3c098", "#faead4"].map(rgb);
  const MOSS = [rgb("#396134"), rgb("#639448"), rgb("#91c462")];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    const ph = f / 36 * Math.PI * 2;
    const flutter = Math.sin(ph);
    const flutter2 = Math.sin(ph - 0.8);

    // Chunky slightly-tilted white birch log spanning cleanly lower-left -> upper-right
    const cx0 = 20, cy0 = 46;
    const cx1 = 44, cy1 = 22;
    const dx = cx1 - cx0, dy = cy1 - cy0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux; // perpendicular pointing up-left
    const rad = 14.5;

    // 1. Main white birch log cylinder with exposed apricot-orange peeled inner bark band
    part(() => {
      for (let s = 0; s <= len; s += 0.35) {
        const px0 = cx0 + ux * s, py0 = cy0 + uy * s;
        for (let r = -rad; r <= rad; r += 0.35) {
          const x = px0 + nx * r;
          const y = py0 + ny * r;
          // Crisp exposed warm orange inner bark patch across middle-right side
          const peeled = s > 9 && s < 23 && r > -1.0 && r < rad - 1.5;
          let col;
          if (peeled) {
            const shade = (r + 1.0) / (rad - 0.5);
            let idx = Math.floor((1 - shade) * 3.8 + 0.6);
            if (Math.abs(s - 12) < 0.7 || Math.abs(s - 17) < 0.7) idx = Math.max(0, idx - 1);
            if (s > 20.5) idx = 0; // soft cast shadow under lifted peel edge
            col = INNER[Math.max(0, Math.min(4, idx))];
          } else {
            if (r < -8.5) col = BARK[4];
            else if (r < -2.5) col = BARK[3];
            else if (r < 4.5) col = BARK[2];
            else if (r < 9.5) col = BARK[1];
            else col = BARK[0];
          }
          px(x, y, col);
        }
      }

      // Rounded lower-left back cut cap
      oval(cx0, cy0, rad * 0.96, rad * 0.85, BARK[0]);
      oval(cx0 - 0.8, cy0 - 0.8, rad * 0.88, rad * 0.76, BARK[2]);

      // Neat iconic horizontal dark birch lenticel dashes on white outer bark
      const dashes = [
        [5, -9, 6], [12, -10, 7], [22, -10, 6],
        [4, -2, 5], [16, -5, 5], [27, -4, 6],
        [3, 5, 6], [28, 4, 7], [8, -6, 4], [25, -1, 4]
      ];
      for (const [s, r, l] of dashes) {
        const ax = cx0 + ux * s + nx * r;
        const ay = cy0 + uy * s + ny * r;
        const bx = ax + nx * l;
        const by = ay + ny * l;
        line(ax, ay, bx, by, LENT[0]);
        line(ax + ux * 0.8, ay + uy * 0.8, bx + ux * 0.8, by + uy * 0.8, LENT[1]);
      }

      // Small mossy green tuft anchored directly ON the lower-left bark rim
      oval(cx0 - 8, cy0 + 2, 3.0, 2.0, MOSS[0]);
      oval(cx0 - 8.5, cy0 + 1.2, 2.1, 1.3, MOSS[1]);
      px(cx0 - 9, cy0 + 0.5, MOSS[2]);

      // Upper-right wood cross-section end grain showing crisp concentric growth rings
      oval(cx1, cy1, rad * 0.94, rad * 0.78, BARK[0]);
      for (let d = rad * 0.86; d >= 0; d -= 0.75) {
        const ring = Math.floor(d) % 3 === 0;
        const col = d > 10.2 ? WOOD[2] : (ring ? WOOD[3] : WOOD[4]);
        oval(cx1 - 0.2, cy1 - 0.2, d, d * 0.82, col);
      }
      oval(cx1 - 0.4, cy1 - 0.4, 1.9, 1.5, WOOD[1]);
      line(cx1, cy1, cx1 + 8, cy1 + 4, WOOD[0]);
    }, K, 1);

    // 2. Smooth iconic curling white/orange birch bark strip fluttering gently in the breeze!
    part(() => {
      const steps = 48;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        // Starts right along bottom edge of peeled patch and curls smoothly into a wide papery birch scroll!
        const cx = 31 + t * 22.0 + Math.sin(t * Math.PI * 1.1) * 3.5 + flutter * t * 1.1;
        const cy = 44 - Math.sin(t * Math.PI * 0.9) * 8.5 + Math.pow(t, 2.0) * 3.0 + flutter2 * t * 1.9;
        const halfW = 4.6 - t * 1.2;
        const innerFace = t > 0.44;
        for (let w = -halfW; w <= halfW; w += 0.42) {
          const x = cx + w * 0.25;
          const y = cy + w * 0.95;
          let col;
          if (innerFace) {
            col = w < -1.1 ? INNER[4] : (w < 1.2 ? INNER[3] : INNER[2]);
            if (t > 0.85) col = INNER[4];
          } else {
            col = w < -1.2 ? BARK[4] : (w < 1.2 ? BARK[3] : BARK[2]);
            if (Math.abs(t - 0.20) < 0.035 && Math.abs(w) < 2.2) col = LENT[1];
          }
          px(x, y, col);
        }
      }
      // Crisp rolled papery bark scroll lip at far end (no thin neck!)
      const tipX = 53 + flutter * 1.1;
      const tipY = 47.0 + flutter2 * 1.9;
      oval(tipX, tipY, 3.2, 2.9, INNER[2]);
      oval(tipX - 0.3, tipY - 0.4, 2.4, 2.1, INNER[3]);
      oval(tipX - 0.7, tipY - 0.7, 1.4, 1.2, BARK[4]);
    }, K, 1);

    // 3. Delicate tiny breeze swoosh gliding past the fluttering curl tip
    const bt = (f % 36) / 36;
    if (bt > 0.14 && bt < 0.72) {
      const wx = 48 + (bt - 0.14) * 14;
      const wy = 34 + Math.sin(bt * Math.PI * 2.5) * 2.0;
      if (wx < 59) {
        line(wx, wy, wx + 4, wy - 1, BARK[4]);
        px(wx + 2, wy + 2, BARK[3]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return white_birch_bark_curl_16bit;
},
function(){
const silk_sleep_bonnet_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#2e1828");
  const SILK = ["#6e3345", "#a35262", "#d47f89", "#f0aeb0", "#ffd4cf", "#fff2ee", "#ffffff"].map(rgb);
  const RIB = ["#7d2e47", "#b84f68", "#e88496", "#ffc4cd", "#fff0f2"].map(rgb);
  const SPARK = rgb("#fff4f0");

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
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

  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    const ph = f / 36 * Math.PI * 2;
    const breath = Math.sin(ph);
    const puffX = 1 + breath * 0.045;
    const puffY = 1 + breath * 0.05;
    const sway = breath * 1.1;
    const glossShift = Math.sin(ph - 0.5) * 0.25;

    const cx = 34;
    const cy = 29 - breath * 0.6;

    // 1. Voluminous plush gathered peach-pink silk bonnet crown with curved radiating satin pleats
    part(() => {
      const rx = 25.0 * puffX;
      const ry = 20.0 * puffY;
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        const v = (y - cy) / ry;
        if (v < -1 || v > 1) continue;
        // Slightly fuller scalloped cloud-like puff silhouette
        const rowR = Math.sqrt(Math.max(0, 1 - v * v));
        for (let x = Math.floor(cx - rx * rowR - 2); x <= Math.ceil(cx + rx * rowR + 2); x++) {
          const u = (x - cx) / rx;
          const ang = Math.atan2(v, u);
          const scallop = 1 + 0.032 * Math.sin(ang * 9 + breath * 0.25);
          const dist = Math.hypot(u, v) / scallop;
          if (dist > 1) continue;
          // 3D sphere normal shading tilted upper-left
          const z = Math.sqrt(Math.max(0, 1 - Math.min(1, dist * dist)));
          let light = -0.35 * u - 0.55 * v + 0.68 * z;
          // Rich curved gathered silk pleat ripples converging gently toward lower band
          const pleatPhase = (u * 5.2 + Math.sin(v * 2.1) * 1.1) + breath * 0.14;
          const pleat = Math.sin(pleatPhase * Math.PI * 0.9);
          light += pleat * 0.19;
          // Silky liquid satin specular sheen sweeping gently across top curve!
          const sheen = Math.exp(-Math.pow((u + 0.22 - glossShift) * 2.8, 2) - Math.pow((v + 0.34) * 3.2, 2));
          const sheen2 = Math.exp(-Math.pow((u - 0.42 - glossShift) * 3.8, 2) - Math.pow((v + 0.10) * 3.6, 2));
          light += sheen * 0.42 + sheen2 * 0.22;
          // Deep recessed shadow crease right above headband cuff
          if (v > 0.56) light -= (v - 0.56) * 0.7;

          const idx = Math.max(0, Math.min(6, Math.floor(light * 4.8 + 0.7)));
          px(x, y, SILK[idx]);
        }
      }
      // Subtle crisp dark rose gather seam ticks just above cuff edge
      for (let i = -3; i <= 3; i++) {
        const gx = cx + i * 5.8;
        const gy = 41 + Math.abs(i) * 0.4;
        line(gx, gy, gx + i * 0.4, gy - 4.5, SILK[1]);
        line(gx + 1.5, gy - 1, gx + 1.5 + i * 0.4, gy - 6.0, SILK[5]);
      }
    }, K, 1);

    // 2. Curved inner bonnet lining opening shadow (showing hollow soft underside)
    part(() => {
      oval(cx, 48.5, 20.5, 6.2, SILK[0]);
      oval(cx, 49.0, 17.5, 4.4, K);
    }, K, 1);

    // 3. Soft ruched elastic silk headband cuff wrapping warmly across the front edge
    part(() => {
      for (let x = cx - 22; x <= cx + 22; x++) {
        const u = (x - cx) / 22;
        if (Math.abs(u) > 1) continue;
        const baseY = 44.2 - Math.sqrt(Math.max(0, 1 - u * u)) * 3.2;
        const bandH = 8.4 - Math.abs(u) * 1.4;
        const ruch = Math.sin(u * 16 + breath * 0.3) * 0.5 + 0.5;
        for (let j = 0; j < bandH; j++) {
          const v = j / bandH;
          let idx = 3;
          if (v < 0.22) idx = 5;
          else if (v < 0.45) idx = 4;
          else if (v > 0.8) idx = 1;
          else if (v > 0.62) idx = 2;
          if (ruch > 0.78 && v > 0.15 && v < 0.85) idx = Math.min(6, idx + 1);
          if (ruch < 0.2 && v > 0.25 && v < 0.9) idx = Math.max(1, idx - 1);
          if (Math.abs(u) > 0.76) idx = Math.max(0, idx - 1);
          px(x, baseY + j, SILK[idx]);
        }
      }
      // Delicate ruffled upper edge seam accent along headband top
      for (let x = cx - 20; x <= cx + 20; x += 2) {
        const u = (x - cx) / 22;
        const y = 43.2 - Math.sqrt(Math.max(0, 1 - u * u)) * 3.2;
        px(x, y, SILK[6]);
      }
    }, K, 1);

    // 4. Sweet silk ribbon bow tie nestled on front-left edge with gently fluttering tails
    const bx = 22, by = 46;
    part(() => {
      // Gently swaying ribbon tails
      poly([[bx - 1, by + 2], [bx - 6 + sway, by + 11], [bx - 3 + sway, by + 12], [bx + 1, by + 3]], RIB[2]);
      line(bx - 1, by + 2, bx - 5 + sway, by + 11, RIB[3]);
      poly([[bx + 2, by + 2], [bx + 7 + sway * 0.8, by + 11], [bx + 10 + sway * 0.8, by + 10], [bx + 4, by + 2]], RIB[1]);
      line(bx + 3, by + 2, bx + 8 + sway * 0.8, by + 10, RIB[3]);
      // Left & right plump bow loops
      oval(bx - 5.2, by - 0.5, 4.8, 3.2, RIB[2]);
      oval(bx - 5.6, by - 1.2, 3.4, 2.0, RIB[3]);
      px(bx - 6.5, by - 1.8, RIB[4]);
      oval(bx + 5.2, by - 0.5, 4.8, 3.2, RIB[2]);
      oval(bx + 4.8, by - 1.2, 3.4, 2.0, RIB[3]);
      px(bx + 4.0, by - 1.8, RIB[4]);
      // Tight center knot
      oval(bx, by, 2.6, 2.5, RIB[1]);
      oval(bx - 0.4, by - 0.5, 1.8, 1.6, RIB[3]);
      px(bx - 0.8, by - 1.0, RIB[4]);
    }, K, 1);

    // 5. Tiny pearly satin twinkle sparkles orbiting softly near the bonnet crown
    const s1 = f >= 5 && f <= 15 ? (Math.abs(f - 10) < 3 ? 2 : 1) : 0;
    const s2 = f >= 21 && f <= 31 ? (Math.abs(f - 26) < 3 ? 2 : 1) : 0;
    if (s1) {
      part(() => {
        for (let k = -s1; k <= s1; k++) { px(16 + k, 15, SPARK); px(16, 15 + k, SPARK); }
      }, K, 1);
    }
    if (s2) {
      part(() => {
        for (let k = -s2; k <= s2; k++) { px(53 + k, 18, SPARK); px(53, 18 + k, SPARK); }
      }, K, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return silk_sleep_bonnet_16bit;
},
function(){
const electric_panini_press_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const STEEL = ["#363e4f", "#5b667d", "#8996b0", "#bcc7db", "#e8effa", "#ffffff"].map(rgb);
  const IRON = ["#161722", "#282b3b", "#43485e", "#6d7591"].map(rgb);
  const BREAD = ["#592a0e", "#8f4b1a", "#c4772d", "#ebad57", "#ffdf99"].map(rgb);
  const CHEESE = [rgb("#d98518"), rgb("#ffc845"), rgb("#ffea99")];
  const TOMATO = [rgb("#8f1e22"), rgb("#de3a35"), rgb("#ff7a6e")];
  const LETTUCE = [rgb("#266b2e"), rgb("#4fa840"), rgb("#8cdb63")];
  const STEAM_EDGE = rgb("#8899b5");
  const STEAM = [rgb("#dce7f5"), rgb("#ffffff")];
  const RED_ON = rgb("#ff574a");
  const GRN_ON = rgb("#56eb88");

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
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
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }

  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    const t = f / 36;
    const ph = t * Math.PI * 2;
    const press = Math.round((0.5 + 0.5 * Math.sin(ph)) * 1.4); // gentle breathing clamshell press
    const sheenX = 16 + ((f / 36) * 38);

    // 1. Puffy savory white steam jets shooting sideways horizontally out from grill gaps!
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const life = (t * 1.5 + i * 0.33 + (side > 0 ? 0.16 : 0)) % 1;
        const sx = 34 + side * (16 + life * 8.2);
        const sy = 33 - life * life * 4.5 + Math.sin(life * 5 + i) * 1.2;
        const sr = (life < 0.35 ? 2.0 + life * 2.6 : 3.1 - (life - 0.35) * 3.1);
        if (sr < 0.8 || sx < 8 || sx > N - 9) continue;
        part(() => {
          oval(sx, sy, sr, sr * 0.78, STEAM[0]);
          oval(sx - side * 0.3, sy - 0.4, sr * 0.65, sr * 0.52, STEAM[1]);
        }, STEAM_EDGE, 1);
      }
    }

    // 2. Sturdy lower base steel housing & non-slip black rubber feet
    part(() => {
      // Rear & front rubber feet
      rect(14, 53, 7, 3, IRON[0]);
      rect(47, 53, 7, 3, IRON[0]);
      // Main lower stainless steel base front bezel
      poly([[11, 43], [57, 43], [58, 53], [10, 53]], (x, y) => {
        if (y === 43) return STEEL[4];
        if (y >= 51) return STEEL[0];
        if (Math.abs(x - sheenX) < 3) return STEEL[4];
        return x < 24 ? STEEL[3] : (x > 46 ? STEEL[1] : STEEL[2]);
      });
      // Recessed black indicator bezel plate on front-right
      rect(24, 46, 20, 5, IRON[1]);
      // Power red & Ready green indicator lights
      oval(29, 48.5, 1.4, 1.4, RED_ON); px(28.5, 48, STEAM[1]);
      oval(35, 48.5, 1.4, 1.4, (f % 18) < 12 ? GRN_ON : IRON[2]);
      if ((f % 18) < 12) px(34.5, 48, STEAM[1]);
      // Chrome dial knob on right
      rect(40, 47, 3, 3, STEEL[4]);
      px(41, 48, IRON[0]);
      // Lower corrugated cast-iron ribbed grill plate peeking out
      poly([[12, 38], [56, 38], [57, 43], [11, 43]], (x, y) => {
        return (x % 4 === 0) ? IRON[3] : IRON[1];
      });
      line(12, 38, 56, 38, IRON[3]);
    }, K, 1);

    // 3. Thick hearty toasted panini sandwich nestled right between the ribbed iron plates!
    part(() => {
      // Bottom toasted ciabatta crust
      poly([[17, 36], [51, 36], [52, 41], [16, 41]], (x, y) => {
        return y >= 39 ? BREAD[1] : BREAD[2];
      });
      // Fresh green ruffled lettuce/arugula peeking out
      for (let x = 18; x <= 49; x += 3) {
        oval(x, 36 + (x % 2), 2.3, 1.3, LETTUCE[1]);
        px(x - 0.5, 35.5, LETTUCE[2]);
      }
      // Juicy sliced red tomato visible edge
      rect(20, 34, 28, 2, TOMATO[1]);
      line(22, 34, 44, 34, TOMATO[2]);
      // Melting oozing cheddar cheese triangle dripping down front!
      poly([[21, 33], [32, 33], [27, 40], [23, 37]], CHEESE[1]);
      poly([[37, 33], [47, 33], [42, 39], [39, 36]], CHEESE[1]);
      line(22, 33, 31, 33, CHEESE[2]);
      line(38, 33, 46, 33, CHEESE[2]);
      px(26, 38, CHEESE[0]);
      px(41, 37, CHEESE[0]);
      // Top golden crusty panini bread showing unmistakable dark-brown diagonal grill stripes!
      poly([[18, 29], [50, 29], [52, 34], [16, 34]], (x, y) => {
        const stripe = ((x + y) % 6) < 2;
        if (stripe) return BREAD[0];
        if (y === 29) return BREAD[4];
        return BREAD[3];
      });
    }, K, 1);

    // 4. Hinged heavy brushed stainless steel upper clamshell grill lid pressing gently!
    const ly = press;
    part(() => {
      // Rear hinge arms connecting upper & lower plates
      rect(13, 21 + ly, 4, 17 - ly, STEEL[1]);
      rect(51, 21 + ly, 4, 17 - ly, STEEL[0]);
      // Dark ribbed underside grill plate lip hovering right above panini
      poly([[14, 26 + ly], [54, 26 + ly], [55, 31 + ly], [13, 31 + ly]], (x, y) => {
        return (x % 4 === 0) ? IRON[2] : IRON[0];
      });
      // Brushed sloped stainless steel upper dome body
      poly([[15, 13 + ly], [53, 13 + ly], [56, 26 + ly], [12, 26 + ly]], (x, y) => {
        const distSheen = Math.abs((x + (y - 13) * 0.4) - sheenX);
        if (y === 13 + ly) return STEEL[5];
        if (y >= 24 + ly) return STEEL[1];
        if (distSheen < 3.2) return STEEL[5];
        if (distSheen < 6.5) return STEEL[4];
        return x < 24 ? STEEL[3] : (x > 46 ? STEEL[1] : STEEL[2]);
      });
      // Subtle molded vent ribs on top lid
      for (const rx of [22, 28, 34, 40, 46]) {
        line(rx, 15 + ly, rx, 20 + ly, STEEL[1]);
        line(rx + 1, 15 + ly, rx + 1, 20 + ly, STEEL[4]);
      }
      // Curved black heat-insulated front tubular handle bar
      poly([[16, 24 + ly], [20, 24 + ly], [21, 31 + ly], [17, 31 + ly]], STEEL[2]);
      poly([[48, 24 + ly], [52, 24 + ly], [51, 31 + ly], [47, 31 + ly]], STEEL[1]);
      poly([[16, 28 + ly], [52, 28 + ly], [52, 33 + ly], [16, 33 + ly]], (x, y) => {
        if (y === 28 + ly) return IRON[3];
        if (y === 29 + ly) return IRON[2];
        if (y >= 32 + ly) return IRON[0];
        return IRON[1];
      });
      // Crisp specular highlight across rounded handle grip
      line(19, 29 + ly, 49, 29 + ly, IRON[3]);
    }, K, 1);

    // 5. Crisp little golden heat glints popping beside the sizzling sandwich
    if ((f % 12) < 5) {
      px(14, 34, BREAD[4]);
      px(54, 36, BREAD[4]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_panini_press_16bit;
},
function(){
const wooden_clapper_bones_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#21121c");
  const ROSE = ["#2b1220", "#4a1e30", "#732e42", "#9e4452", "#c96a6d", "#eba094", "#ffd6c7"].map(rgb);
  const GOLD = [rgb("#d99130"), rgb("#ffca52"), rgb("#fff4bf")];
  const CORAL = rgb("#ff7a70");

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Draw one curved, smoothly tapered lacquered rosewood rhythm bone slat
  function drawBone(pivotX, pivotY, baseAng, curveDir, lightBias, sheenShift) {
    part(() => {
      const len = 46;
      const steps = 92;
      const ca = Math.cos(baseAng), sa = Math.sin(baseAng);
      for (let i = 0; i <= steps; i++) {
        const t = i / steps; // 0 = lower grip end, 1 = upper clack tip
        // Classic graceful arch bowing slightly outward
        const arch = Math.sin(t * Math.PI) * 5.8 * curveDir;
        const along = (t - 0.14) * len;
        const cx = pivotX + ca * along - sa * arch;
        const cy = pivotY + sa * along + ca * arch;
        // Gently wider rounded paddle ends, subtly waisted mid-grip
        const halfW = 3.8 + Math.sin(t * Math.PI) * 1.1 + (t > 0.85 || t < 0.15 ? 0.6 : 0);
        // Taper rounding right at ends
        const endFade = t < 0.08 ? Math.sqrt(t / 0.08) : (t > 0.92 ? Math.sqrt((1 - t) / 0.08) : 1);
        const wNow = halfW * endFade;
        const thick = 2.6;

        // Draw cross-section normal to bone
        for (let u = -wNow; u <= wNow; u += 0.45) {
          const nu = u / (halfW || 1); // -1..+1 across paddle width
          const x = cx - sa * u;
          const y = cy + ca * u;
          // Rich glossy rosewood shading ramp + subtle longitudinal wood grain
          const grain = Math.sin(u * 3.8 + t * 5.5) * 0.12;
          let lum = 0.42 - nu * 0.36 * lightBias + grain;
          // Lacquered specular highlight streak sliding gently along curved belly
          const sheen = Math.exp(-Math.pow((t - sheenShift) * 4.5, 2) - Math.pow((nu + 0.35 * lightBias) * 2.4, 2));
          lum += sheen * 0.5;
          // Crisp dark rim bevel at side edge
          if (Math.abs(nu) > 0.78) lum -= 0.25;
          // Side thickness lip giving solid 3D hardwood chunkiness
          if (curveDir < 0 && u > wNow - 1.1) lum -= 0.32;
          if (curveDir > 0 && u < -wNow + 1.1) lum -= 0.32;

          const idx = Math.max(0, Math.min(6, Math.floor(lum * 6.0 + 0.5)));
          px(x, y, ROSE[idx]);
          // Slight 3D underside edge rim
          if (Math.abs(nu) > 0.82 && t > 0.06 && t < 0.94) {
            px(x + thick * 0.35 * (curveDir > 0 ? 1 : -1), y + 0.9, ROSE[0]);
          }
        }
      }
      // Subtle ivory-gold decorative inlay dot near upper bevel of rosewood slat
      const dt = 0.80;
      const da = Math.sin(dt * Math.PI) * 5.8 * curveDir;
      const dal = (dt - 0.14) * len;
      const dx = pivotX + ca * dal - sa * da;
      const dy = pivotY + sa * dal + ca * da;
      oval(dx, dy, 1.3, 1.3, GOLD[1]);
      px(dx - 0.4, dy - 0.4, GOLD[2]);
    }, K, 1);
  }

  function render(f) {
    // Rhythmic triplet double-clack cycle over 36 frames:
    // frames 0..8 open swing, 9 CLACK #1, 10..16 rebound, 17 CLACK #2, 18..35 playful sway rest
    let open = 0.32;
    let impact = 0;
    if (f < 8) {
      open = 0.28 + Math.sin(f / 8 * Math.PI) * 0.18;
    } else if (f === 8 || f === 9) {
      open = 0.02;
      impact = f === 9 ? 1.0 : 0.7;
    } else if (f < 16) {
      const k = (f - 9) / 7;
      open = 0.04 + Math.sin(k * Math.PI) * 0.30;
      if (k < 0.45) impact = 0.5 * (1 - k / 0.45);
    } else if (f === 16 || f === 17) {
      open = 0.02;
      impact = f === 17 ? 1.0 : 0.75;
    } else {
      const k = (f - 17) / 19;
      open = 0.04 + Math.sin(k * Math.PI) * 0.32;
      if (k < 0.28) impact = 0.8 * (1 - k / 0.28);
    }

    const baseAng = -Math.PI * 0.62; // balanced upright diagonal slant
    const sheen = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(f / 36 * Math.PI * 2));

    // Inner stationary rosewood bone (bowed subtly left)
    drawBone(35, 51, baseAng - 0.08 - open * 0.08, -1, 1, sheen);
    // Outer swinging rosewood bone hinged near finger pivot clacking crisply against partner
    drawBone(46, 46, baseAng + 0.14 + open * 0.40, 1, -1, sheen + 0.1);

    // Subtle crisp wooden finger-gap accent ring hint near bottom pivot? Keep pure instrument!
    // Small sparkling gold-coral rhythm burst lines radiating crisply from upper clack zone!
    if (impact > 0.15) {
      const ix = 23, iy = 21;
      const spread = 3 + (1 - impact) * 7;
      const rays = [
        [-0.95, -0.4], [-0.45, -0.95], [0.25, -0.95],
        [-1.0, 0.3], [0.85, -0.55], [0.7, 0.45]
      ];
      part(() => {
        for (let i = 0; i < rays.length; i++) {
          const [rx, ry] = rays[i];
          const x0 = ix + rx * (spread + 2);
          const y0 = iy + ry * (spread + 2);
          const x1 = ix + rx * (spread + 6.5 * impact);
          const y1 = iy + ry * (spread + 6.5 * impact);
          line(x0, y0, x1, y1, i % 2 === 0 ? GOLD[2] : (impact > 0.7 ? CORAL : GOLD[1]));
        }
        // Crisp impact spark star right between the meeting upper paddles
        if (impact > 0.6) {
          px(ix + 1, iy + 2, GOLD[2]);
          px(ix, iy + 2, GOLD[2]);
          px(ix + 2, iy + 2, GOLD[1]);
          px(ix + 1, iy + 1, GOLD[1]);
          px(ix + 1, iy + 3, GOLD[1]);
        }
      }, K, 1);
    }

    // Playful tiny floating vibration rhythm wave arcs showing musical resonance
    const vt = (f % 18) / 18;
    if (vt > 0.1 && vt < 0.75) {
      const ox = 52 + (vt - 0.1) * 4;
      const oy = 25 - (vt - 0.1) * 6;
      if (ox < 61 && oy > 8) {
        px(ox, oy, GOLD[1]);
        px(ox + 1, oy + 2, GOLD[2]);
        px(ox, oy + 4, GOLD[1]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_clapper_bones_16bit;
},
function(){
const terraced_stone_wall_pad_16bit = (() => {
  // 野面積みの古い石垣テラス 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    const v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[h] = v;
    return v;
  }

  const G_TOP = [rgb("#2e572c"), rgb("#467838"), rgb("#6da143"), rgb("#9bcb57"), rgb("#cce67e")];
  const MOSS = [rgb("#2a4a2b"), rgb("#416c35"), rgb("#639140"), rgb("#8cb850")];
  const STONE_A = [rgb("#39384a"), rgb("#535469"), rgb("#73768a"), rgb("#9a9daf"), rgb("#c3c7d4")];
  const STONE_B = [rgb("#453d44"), rgb("#635961"), rgb("#857b82"), rgb("#aba1a6"), rgb("#d0c9cc")];
  const STONE_C = [rgb("#37404a"), rgb("#505f6b"), rgb("#6e808b"), rgb("#93a5ae"), rgb("#bbc9ce")];
  const CAP = [rgb("#474554"), rgb("#686878"), rgb("#8c8e9e"), rgb("#b5b8c7"), rgb("#dce0ea")];
  const CREVICE = rgb("#2c2536");
  const SOIL = rgb("#3a2b29");
  const INK = rgb(K);
  const PETAL_D = rgb("#d98414");
  const PETAL_M = rgb("#ffbd2b");
  const PETAL_H = rgb("#ffea75");
  const PETAL_W = rgb("#fff9c9");
  const CENTER_D = rgb("#8f3718");
  const CENTER_M = rgb("#d95f24");
  const STEM = rgb("#3f7332");
  const STEM_L = rgb("#6fa642");
  const POLLEN = rgb("#fff39e");
  const GLINT = rgb("#f6fbff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function hash(x, y) {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) / 4294967295;
  }

  function poly(pts, ramp, seed = 0, bevel = true) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0];
      if (p[1] > y1) y1 = p[1];
    }
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    const fill = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const ax = Math.round(xs[i]), bx = Math.round(xs[i + 1]);
        for (let x = ax; x <= bx; x++) fill.push([x, y]);
      }
    }
    for (const [x, y] of fill) {
      const u = (x - x0) / w, v = (y - y0) / h;
      let lit = 0.62 - u * 0.25 - v * 0.42;
      if (bevel) {
        if (v < 0.24 && u < 0.78) lit += 0.22;
        if (v > 0.78 || u > 0.85) lit -= 0.22;
      }
      const n = (hash(x + seed * 13, y + seed * 7) - 0.5) * 0.22;
      const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor((lit + n + 0.25) * ramp.length)));
      px(x, y, ramp[idx]);
    }
  }

  function stone(pts, ramp, seed, mossTop = false, crack = false) {
    part(() => {
      poly(pts, ramp, seed, true);
      let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
      for (const p of pts) {
        if (p[0] < x0) x0 = p[0];
        if (p[1] < y0) y0 = p[1];
        if (p[0] > x1) x1 = p[0];
        if (p[1] > y1) y1 = p[1];
      }
      const cx = Math.round((x0 + x1) / 2), cy = Math.round((y0 + y1) / 2);
      // Specular chip on upper-left facet
      px(Math.round(x0 + 2), Math.round(y0 + 1), ramp[ramp.length - 1]);
      px(Math.round(x0 + 3), Math.round(y0 + 1), ramp[ramp.length - 1]);
      if (x1 - x0 >= 7) px(Math.round(x0 + 4), Math.round(y0 + 1), ramp[ramp.length - 2]);
      if (crack && x1 - x0 >= 9 && y1 - y0 >= 6) {
        px(cx - 1, cy - 1, ramp[0]);
        px(cx, cy, ramp[0]);
        px(cx + 1, cy + 1, ramp[0]);
        px(cx + 1, cy, ramp[1]);
        px(cx - 1, cy, ramp[2]);
      }
      if (mossTop) {
        for (let x = Math.round(x0 + 2); x <= Math.round(x0 + (x1 - x0) * 0.55); x++) {
          if (hash(x, seed * 31) > 0.35) {
            px(x, Math.round(y0 + 1), MOSS[2]);
            if (hash(x, seed * 17) > 0.55) px(x, Math.round(y0 + 2), MOSS[1]);
          }
        }
      }
    }, INK);
  }

  function seg(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
    }
  }

  function flower(bx, by, sway, size, tilt) {
    const tx = Math.round(bx + sway);
    const ty = Math.round(by - size);
    part(() => {
      const mx = Math.round(bx + sway * 0.45);
      const my = Math.round(by - size * 0.5);
      seg(bx, by, mx, my, STEM);
      seg(mx, my, tx, ty, STEM_L);
      // tiny leaf
      px(mx + (tilt > 0 ? 1 : -1), my + 1, STEM_L);
      px(mx + (tilt > 0 ? 2 : -2), my, G_TOP[3]);
      // 5 petals
      px(tx, ty - 2, PETAL_H);
      px(tx - 1, ty - 1, PETAL_W);
      px(tx + 1, ty - 1, PETAL_M);
      px(tx - 2, ty, PETAL_H);
      px(tx + 2, ty, PETAL_D);
      px(tx - 1, ty + 1, PETAL_M);
      px(tx + 1, ty + 1, PETAL_D);
      px(tx, ty + 2, PETAL_D);
      px(tx, ty, CENTER_M);
      px(tx + 1, ty, CENTER_D);
      px(tx - 1, ty - 2, PETAL_H);
    }, INK);
  }

  function miniBud(bx, by, sway) {
    const tx = Math.round(bx + sway);
    const ty = Math.round(by - 4);
    part(() => {
      seg(bx, by, tx, ty, STEM);
      px(tx, ty, CENTER_M);
      px(tx - 1, ty - 1, PETAL_H);
      px(tx + 1, ty - 1, PETAL_M);
      px(tx, ty - 2, PETAL_W);
    }, INK);
  }

  function tuft(bx, by, h, sway) {
    part(() => {
      seg(bx, by, bx + Math.round(sway * 0.6), by - h, G_TOP[2]);
      px(bx + Math.round(sway), by - h - 1, G_TOP[4]);
      seg(bx + 2, by, bx + 2 + Math.round(sway * 0.4), by - Math.max(2, h - 2), G_TOP[1]);
      px(bx + 2 + Math.round(sway * 0.7), by - Math.max(2, h - 1), G_TOP[3]);
    }, INK);
  }

  // Pre-build static terraced stone wall into buffer
  const baseBuf = new Uint32Array(N * N);

  function buildStatic() {
    main.fill(0);
    // Dark recessed mortar body behind stones
    part(() => {
      poly([[9, 25], [58, 25], [59, 56], [57, 57], [10, 57], [8, 55]], [CREVICE], 1, false);
    }, INK);
    // Soil pocket shading inside bottom
    for (let x = 10; x <= 57; x++) {
      px(x, 55, SOIL);
      px(x, 56, CREVICE);
    }

    // Course 4 (bottom foundation boulders — large heavy natural stones)
    stone([[9, 46], [19, 45], [22, 50], [20, 56], [9, 56], [8, 51]], STONE_A, 10, false, true);
    stone([[21, 47], [28, 46], [30, 52], [27, 56], [20, 56]], STONE_C, 11, true, false);
    stone([[29, 44], [43, 45], [45, 51], [42, 56], [30, 56], [28, 50]], STONE_B, 12, false, true);
    stone([[44, 48], [51, 47], [52, 56], [44, 56]], STONE_A, 13, false, false);
    stone([[51, 44], [58, 44], [59, 52], [58, 56], [51, 56]], STONE_C, 14, true, true);

    // Course 3 (mid-lower varied boulders + wedge stones)
    stone([[9, 36], [14, 35], [16, 45], [9, 45], [8, 40]], STONE_B, 20, true, false);
    stone([[15, 37], [27, 36], [29, 43], [27, 46], [16, 45]], STONE_C, 21, false, true);
    stone([[28, 35], [34, 36], [33, 43], [28, 43]], STONE_A, 22, false, false);
    stone([[34, 34], [48, 35], [49, 43], [44, 47], [34, 44]], STONE_A, 23, true, true);
    stone([[49, 36], [56, 35], [57, 43], [49, 43]], STONE_B, 24, false, false);
    stone([[56, 35], [58, 36], [59, 43], [56, 43]], STONE_C, 25, false, false);

    // Course 2 (upper-mid tightly fitted quarry stones)
    stone([[9, 27], [18, 27], [19, 34], [15, 36], [9, 35]], STONE_C, 30, true, true);
    stone([[19, 28], [26, 27], [28, 35], [19, 36]], STONE_B, 31, false, false);
    stone([[27, 26], [40, 27], [42, 33], [33, 35], [27, 34]], STONE_A, 32, true, true);
    stone([[41, 28], [46, 27], [47, 34], [41, 34]], STONE_C, 33, false, false);
    stone([[47, 27], [58, 27], [59, 34], [56, 35], [47, 35]], STONE_B, 34, true, true);

    // Tiny wedge chinking stones tucked into gaps
    stone([[25, 42], [29, 42], [29, 46], [25, 46]], STONE_B, 40, false, false);
    stone([[46, 43], [51, 43], [50, 47], [46, 46]], STONE_C, 41, false, false);
    stone([[13, 34], [17, 34], [16, 38], [13, 37]], STONE_A, 42, false, false);

    // Flat overhanging terrace flagstones across top edge (tightened gently for balanced 82% occ!)
    stone([[8, 22], [21, 21], [23, 26], [20, 28], [8, 28], [7, 25]], CAP, 50, false, false);
    stone([[22, 21], [42, 21], [44, 26], [41, 28], [22, 27]], CAP, 51, false, true);
    stone([[43, 21], [58, 21], [60, 25], [58, 28], [43, 27]], CAP, 52, false, false);

    // Lush mossy turf carpet crowning the terrace
    part(() => {
      const topPts = [
        [9, 21], [12, 17], [17, 16], [29, 16], [38, 16], [51, 16], [57, 18], [58, 21],
        [57, 23], [54, 23], [52, 25], [50, 22], [44, 23], [42, 24], [39, 22], [33, 23],
        [30, 26], [28, 22], [22, 23], [19, 24], [16, 22], [11, 24], [9, 22], [8, 22]
      ];
      poly(topPts, G_TOP, 60, false);
      // Warm sunlit top highlight band
      for (let x = 11; x <= 56; x++) {
        const yy = x < 14 || x > 54 ? 18 : 17;
        px(x, yy, hash(x, 99) > 0.3 ? G_TOP[4] : G_TOP[3]);
        px(x, yy + 1, hash(x, 77) > 0.4 ? G_TOP[3] : G_TOP[2]);
        px(x, 20, hash(x, 55) > 0.5 ? G_TOP[2] : G_TOP[1]);
      }
      // Small pebble texture on top terrace edge
      px(26, 19, CAP[3]); px(27, 19, CAP[2]);
      px(45, 19, CAP[4]); px(46, 19, CAP[2]);
    }, INK);

    // Dark mossy crevice patches peeking out where flowers grow
    px(17, 36, MOSS[1]); px(18, 36, MOSS[2]); px(18, 37, MOSS[0]);
    px(43, 44, MOSS[1]); px(44, 44, MOSS[2]); px(44, 45, MOSS[0]);
    px(30, 27, MOSS[2]); px(31, 27, MOSS[1]);

    // Ground contact shadow edge under bottom boulders
    for (let x = 9; x <= 58; x++) {
      if (main[57 * N + x]) main[57 * N + x] = INK;
    }

    baseBuf.set(main);
  }

  buildStatic();

  function render(f) {
    main.set(baseBuf);
    const a = f * Math.PI * 2 / 48;
    const sw1 = Math.sin(a) * 1.8;
    const sw2 = Math.sin(a + 1.4) * 1.6;
    const sw3 = Math.sin(a + 2.6) * 1.4;
    const sw4 = Math.sin(a + 0.7) * 1.5;

    // Gentle swaying grass tufts along top terrace
    tuft(14, 17, 4, sw1 * 0.7);
    tuft(35, 16, 4, sw2 * 0.7);
    tuft(52, 17, 3, sw3 * 0.7);

    // Top terrace yellow wildflower popping up
    flower(23, 18, sw2, 7, 1);

    // Wildflowers sprouting directly from stone wall crevices!
    flower(18, 36, sw1 * 1.15, 6, 1);
    miniBud(44, 44, sw3 * 1.1);
    flower(47, 45, sw4 * 1.1, 6, -1);
    miniBud(30, 28, sw2);

    // Creeping small stone vine leaf under left overhang
    part(() => {
      px(11, 24, G_TOP[2]);
      px(10, 25, G_TOP[1]);
      px(11, 26, G_TOP[3]);
      px(10 + Math.round(sw1 * 0.3), 27, G_TOP[2]);
    }, INK);

    // Drifting golden pollen motes looping cleanly inside safe margin
    const p1x = 18 + Math.round(Math.sin(a * 1 + 0.4) * 4 + (f / 48) * 14);
    const p1y = 30 - Math.round(((f + 4) % 48) * 0.34);
    if (p1y > 8 && p1x < 62) {
      px(p1x, p1y, POLLEN);
    }
    const p2x = 46 + Math.round(Math.sin(a + 2.2) * 3 - (f / 48) * 10);
    const p2y = 38 - Math.round(((f + 22) % 48) * 0.42);
    if (p2y > 9 && p2x > 8) {
      px(p2x, p2y, PETAL_W);
    }

    // Subtle sunlit dew glint on top flagstone
    const tw = (f + 48) % 48;
    if (tw >= 14 && tw <= 21) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][tw - 14];
      px(36, 22, GLINT);
      if (r >= 1) { px(35, 22, CAP[4]); px(37, 22, CAP[4]); px(36, 21, CAP[4]); px(36, 23, CAP[4]); }
      if (r >= 2) { px(34, 22, GLINT); px(38, 22, GLINT); px(36, 20, GLINT); px(36, 24, GLINT); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terraced_stone_wall_pad_16bit;
},
function(){
const floating_lighthouse_ship_16bit = (() => {
  // 赤い船体に灯台塔を載せた灯船 12fps・48コマ
  const N = 72;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    const v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[h] = v;
    return v;
  }

  const INK = rgb(K);
  const RED_D = rgb("#751722");
  const RED_M = rgb("#b8222e");
  const RED_L = rgb("#e63e3c");
  const RED_H = rgb("#ff7866");
  const RED_R = [RED_D, RED_M, RED_L, RED_H];
  const WHT_S = rgb("#9fb2c7");
  const WHT_M = rgb("#cfdbe6");
  const WHT_L = rgb("#eef5fa");
  const WHT_H = rgb("#ffffff");
  const NAVY = rgb("#21344d");
  const DECK = rgb("#8f5938");
  const DECK_L = rgb("#bf8452");
  const BRASS_D = rgb("#8c5e18");
  const BRASS_M = rgb("#d99c2c");
  const BRASS_H = rgb("#ffe375");
  const GLASS_D = rgb("#296387");
  const GLASS_L = rgb("#7de2f5");
  const BEAM_O = rgb("#e8891c");
  const BEAM_G = rgb("#ffcf3d");
  const BEAM_Y = rgb("#fff28c");
  const BEAM_W = rgb("#fffce0");
  const SEA_D = rgb("#164073");
  const SEA_M = rgb("#2366a3");
  const SEA_L = rgb("#3f97cf");
  const SEA_H = rgb("#7ccdf0");
  const FOAM = rgb("#f0faff");
  const IRON = rgb("#3d4654");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function seg(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
    }
  }

  function poly(pts, c) {
    let y0 = 999, y1 = -999;
    for (const p of pts) {
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }

  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawBeam(cx, cy, dir, reach, width) {
    // Crisp solid pixel cone ray with warm golden core and rim
    for (let d = 4; d <= reach; d++) {
      const spread = Math.round(1 + (d / reach) * width);
      const x = cx + dir * d;
      for (let dy = -spread; dy <= spread; dy++) {
        const edgeDist = spread - Math.abs(dy);
        let c = BEAM_O;
        if (d < 10 && edgeDist >= 1) c = BEAM_W;
        else if (edgeDist >= 2 && d < reach * 0.72) c = BEAM_Y;
        else if (edgeDist >= 1) c = BEAM_G;
        // Skip outer checkerboard tail tips for crisp pixel sparkle fade without alpha
        if (d > reach - 5 && ((d + dy) & 1) === 0) continue;
        px(x, cy + dy + Math.round(d * -0.06), c);
      }
    }
  }

  function drawShip(bob, sway, ang) {
    const cx = 36 + sway;
    const deckY = 44 + bob;

    // Rotating light beams behind tower when sweeping back-side
    const sweep = Math.cos(ang);
    const beamStrength = Math.abs(sweep);
    const reachL = sweep < -0.15 ? Math.round(6 + beamStrength * 22) : Math.round(4 + (1 - beamStrength) * 5);
    const reachR = sweep > 0.15 ? Math.round(6 + beamStrength * 22) : Math.round(4 + (1 - beamStrength) * 5);

    if (Math.sin(ang) < 0) {
      if (reachL > 6) drawBeam(cx, deckY - 26, -1, reachL, 4.5);
      if (reachR > 6) drawBeam(cx, deckY - 26, 1, reachR, 4.5);
    }

    // Small wheelhouse cabin behind mast (left side)
    part(() => {
      rect(cx - 17, deckY - 8, 12, 8, WHT_M);
      rect(cx - 17, deckY - 8, 4, 8, WHT_H);
      rect(cx - 8, deckY - 8, 3, 8, WHT_S);
      rect(cx - 18, deckY - 9, 14, 2, RED_M);
      rect(cx - 18, deckY - 9, 7, 1, RED_L);
      // cabin panes
      rect(cx - 15, deckY - 6, 3, 3, GLASS_D);
      px(cx - 15, deckY - 6, GLASS_L);
      rect(cx - 11, deckY - 6, 3, 3, GLASS_D);
      px(cx - 11, deckY - 6, GLASS_L);
      // tiny smokestack
      rect(cx - 13, deckY - 13, 4, 4, RED_D);
      rect(cx - 12, deckY - 13, 2, 4, RED_L);
      rect(cx - 13, deckY - 14, 4, 1, IRON);
    }, INK);

    // Tall white tapered lighthouse tower centered on hull
    part(() => {
      poly([
        [cx - 8, deckY],
        [cx + 8, deckY],
        [cx + 5, deckY - 22],
        [cx - 5, deckY - 22]
      ], WHT_M);
      // Vertical 3-tone cylindrical shading
      for (let y = deckY - 22; y <= deckY; y++) {
        const t = (y - (deckY - 22)) / 22;
        const hw = Math.round(5 + t * 3);
        px(cx - hw, y, WHT_H);
        px(cx - hw + 1, y, WHT_L);
        if (hw >= 3) px(cx - hw + 2, y, WHT_L);
        px(cx + hw - 1, y, WHT_S);
        px(cx + hw, y, WHT_S);
      }
      // Subtle red beacon collar band around mid-tower
      for (let y = deckY - 12; y <= deckY - 9; y++) {
        const t = (y - (deckY - 22)) / 22;
        const hw = Math.round(5 + t * 3);
        for (let x = cx - hw; x <= cx + hw; x++) {
          let c = RED_M;
          if (x <= cx - hw + 2) c = RED_L;
          else if (x >= cx + hw - 1) c = RED_D;
          px(x, y, c);
        }
      }
      // Truss/porthole slits down tower
      rect(cx - 1, deckY - 18, 2, 3, GLASS_D);
      px(cx - 1, deckY - 18, GLASS_L);
      rect(cx - 1, deckY - 6, 2, 3, GLASS_D);
      px(cx - 1, deckY - 6, GLASS_L);
      // Subtle horizontal seam ribs
      seg(cx - 6, deckY - 15, cx + 6, deckY - 15, WHT_S);
      seg(cx - 7, deckY - 3, cx + 7, deckY - 3, WHT_S);
    }, INK);

    // Gallery platform & iron railing under lantern room
    part(() => {
      rect(cx - 8, deckY - 23, 16, 2, IRON);
      rect(cx - 7, deckY - 23, 10, 1, WHT_M);
      // tiny railing stanchions
      for (const ox of [-7, -3, 3, 7]) {
        px(cx + ox, deckY - 24, IRON);
        px(cx + ox, deckY - 25, IRON);
      }
      seg(cx - 7, deckY - 25, cx + 7, deckY - 25, IRON);
    }, INK);

    // Lantern glass room
    part(() => {
      rect(cx - 4, deckY - 29, 8, 6, BEAM_O);
      rect(cx - 3, deckY - 29, 6, 6, BEAM_G);
      rect(cx - 2, deckY - 28, 4, 4, BEAM_Y);
      // Rotating lens bright hotspot sliding horizontally across lantern glass!
      const lx = cx + Math.round(Math.sin(ang) * 2);
      rect(lx - 1, deckY - 27, 2, 2, BEAM_W);
      // vertical mullions
      seg(cx - 4, deckY - 29, cx - 4, deckY - 24, IRON);
      seg(cx + 4, deckY - 29, cx + 4, deckY - 24, IRON);
    }, INK);

    // Red domed roof & brass finial
    part(() => {
      poly([
        [cx - 6, deckY - 29],
        [cx + 6, deckY - 29],
        [cx + 4, deckY - 32],
        [cx + 1, deckY - 34],
        [cx - 1, deckY - 34],
        [cx - 4, deckY - 32]
      ], RED_M);
      rect(cx - 3, deckY - 31, 3, 2, RED_L);
      px(cx - 2, deckY - 32, RED_H);
      rect(cx + 2, deckY - 31, 3, 2, RED_D);
      // top finial ball & spike
      rect(cx - 1, deckY - 36, 2, 2, BRASS_M);
      px(cx - 1, deckY - 36, BRASS_H);
      px(cx, deckY - 37, BRASS_H);
    }, INK);

    // Little mast & bow stay cable on right bow deck
    part(() => {
      seg(cx + 14, deckY - 2, cx + 14, deckY - 12, WHT_M);
      px(cx + 14, deckY - 13, BRASS_H);
      // tiny fluttering pennant
      const flap = Math.sin(ang * 2) > 0 ? 0 : 1;
      seg(cx + 15, deckY - 12, cx + 19, deckY - 11 + flap, RED_L);
      px(cx + 16, deckY - 11, RED_M);
    }, INK);

    // Bright red flared steel ship hull
    part(() => {
      const hullPts = [
        [cx - 24, deckY + 1],
        [cx - 10, deckY + 2],
        [cx + 12, deckY + 2],
        [cx + 26, deckY - 1],
        [cx + 23, deckY + 8],
        [cx + 19, deckY + 13],
        [cx - 18, deckY + 13],
        [cx - 22, deckY + 8]
      ];
      poly(hullPts, RED_M);
      // Upper bright bevel strip
      seg(cx - 23, deckY + 2, cx + 25, deckY, RED_H);
      seg(cx - 23, deckY + 3, cx + 24, deckY + 1, RED_L);
      seg(cx - 22, deckY + 4, cx + 24, deckY + 2, RED_L);
      // White rubbing strake line across hull
      seg(cx - 22, deckY + 5, cx + 23, deckY + 4, WHT_L);
      // Lower darker red band & dark navy waterline
      for (let x = cx - 20; x <= cx + 21; x++) {
        px(x, deckY + 10, RED_D);
        px(x, deckY + 11, RED_D);
        px(x, deckY + 12, NAVY);
      }
      // Small wooden deck gunwale rim
      seg(cx - 22, deckY, cx + 24, deckY - 2, DECK_L);
      seg(cx - 21, deckY + 1, cx + 24, deckY - 1, DECK);
      // Crisp white lettering bar emblem ("LIGHTSHIP" stripes)
      for (const ox of [-10, -7, -4, 4, 7, 10]) {
        rect(cx + ox, deckY + 7, 2, 2, WHT_H);
      }
      // Bow brass-rimmed portholes
      for (const ox of [-16, 0, 15]) {
        rect(cx + ox - 1, deckY + 6, 3, 3, BRASS_D);
        px(cx + ox, deckY + 7, BEAM_Y);
        px(cx + ox - 1, deckY + 6, BRASS_H);
      }
      // Tiny iron anchor hung on bow side
      seg(cx + 21, deckY + 4, cx + 21, deckY + 8, IRON);
      px(cx + 20, deckY + 7, IRON);
      px(cx + 22, deckY + 7, IRON);
    }, INK);

    // Light beams in front when sweeping forward
    if (Math.sin(ang) >= 0) {
      if (reachL > 6) drawBeam(cx, deckY - 26, -1, reachL, 4.5);
      if (reachR > 6) drawBeam(cx, deckY - 26, 1, reachR, 4.5);
    }

    // Crisp bright beacon star flare on lantern center
    if (beamStrength > 0.72) {
      const fy = deckY - 26;
      const fx = cx + Math.round(Math.sin(ang) * 2);
      px(fx, fy, BEAM_W);
      px(fx - 1, fy, BEAM_Y); px(fx + 1, fy, BEAM_Y);
      px(fx, fy - 1, BEAM_Y); px(fx, fy + 1, BEAM_Y);
    }
  }

  function drawWaves(f) {
    const phase = f * Math.PI * 2 / 48;
    // Deep ocean rolling band
    part(() => {
      for (let x = 7; x <= 64; x++) {
        const edgeFade = Math.min(1, (x - 6) / 6, (65 - x) / 6);
        const h1 = Math.sin(x * 0.28 + phase) * 2.1;
        const h2 = Math.sin(x * 0.19 - phase * 1) * 1.1;
        const top = Math.round(54 + (h1 + h2) * edgeFade);
        const bot = Math.round(62 + Math.sin(x * 0.14 + phase) * 1.1 - (1 - edgeFade) * 3);
        for (let y = top; y <= bot; y++) {
          let c = SEA_D;
          if (y === top) c = (h1 > 0.9) ? FOAM : SEA_H;
          else if (y === top + 1) c = SEA_L;
          else if (y <= top + 3) c = SEA_M;
          px(x, y, c);
        }
        // Highlight ripple streaks inside water
        if (((x + Math.floor(f * 0.6)) % 9) < 3 && top + 4 < bot) {
          px(x, top + 4, SEA_L);
        }
        if (((x - Math.floor(f * 0.4) + 100) % 13) < 2 && top + 6 < bot) {
          px(x, top + 6, SEA_M);
        }
      }
    }, INK);

    // Extra crisp crest foam splashes at bow & stern
    const bob1 = Math.round(Math.sin(phase + 0.5) * 1.2);
    const bob2 = Math.round(Math.sin(phase + 2.4) * 1.2);
    px(13, 52 + bob1, FOAM); px(14, 52 + bob1, FOAM); px(15, 53 + bob1, SEA_H);
    px(56, 52 + bob2, FOAM); px(57, 51 + bob2, FOAM); px(58, 52 + bob2, SEA_H);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ang = f * Math.PI * 2 / 48;
    main.fill(0);
    const bob = Math.round(Math.sin(ang * 2) * 1.5);
    const sway = Math.round(Math.sin(ang) * 1.0);
    drawShip(bob, sway, ang);
    drawWaves(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_lighthouse_ship_16bit;
},
function(){
const wooden_camera_kaleido_16bit = (() => {
  // 覗くと虹色の木製レンズカメラ 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    const v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[h] = v;
    return v;
  }

  const INK = rgb(K);
  const WOOD_D = rgb("#8c5733");
  const WOOD_M = rgb("#c28954");
  const WOOD_L = rgb("#e3b67c");
  const WOOD_H = rgb("#f6dbab");
  const WOOD_G = rgb("#a97040");
  const DARK_D = rgb("#4a2c22");
  const DARK_M = rgb("#6e4332");
  const DARK_L = rgb("#915e45");
  const RED_D = rgb("#871625");
  const RED_M = rgb("#d42436");
  const RED_L = rgb("#ff5964");
  const RED_H = rgb("#ffb5b5");
  const BRASS_D = rgb("#875c1d");
  const BRASS_M = rgb("#cf9830");
  const BRASS_H = rgb("#ffe67d");
  const SIL_D = rgb("#6c7a8e");
  const SIL_M = rgb("#aab7c7");
  const SIL_H = rgb("#eff6ff");
  const STRAP_A = rgb("#e89a78");
  const STRAP_B = rgb("#fff0d4");
  const WHT = rgb("#ffffff");

  // Sapphire base facet colors
  const GEM_BLUE = [
    rgb("#1a2f78"), rgb("#274eb0"), rgb("#3a7bd9"),
    rgb("#5cb3f7"), rgb("#91e0ff"), rgb("#2f68c4"),
    rgb("#204194"), rgb("#4594eb")
  ];
  // Kaleidoscope rainbow hues for jewel shimmer
  const RAINBOW = [
    rgb("#ff4568"), rgb("#ff9b2b"), rgb("#ffe94a"),
    rgb("#45e07d"), rgb("#35d6f2"), rgb("#4b78ff"),
    rgb("#9e52ff"), rgb("#ff5cc8")
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }

  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function roundBox(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - i : (i >= w - r ? i - (w - r - 1) : 0);
        const dy = j < r ? r - j : (j >= h - r ? j - (h - r - 1) : 0);
        if (dx * dx + dy * dy <= r * r + 0.5) {
          px(x + i, y + j, fn(i, j));
        }
      }
    }
  }

  function sparkle(x, y, r, c1, c2) {
    if (r <= 0) return;
    px(x, y, WHT);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 : c1;
      px(x - k, y, col); px(x + k, y, col);
      px(x, y - k, col); px(x, y + k, col);
    }
  }

  function render(f) {
    main.fill(0);

    // Button press curve: rests, smoothly presses down at frames 10..20, clicks back up!
    let press = 0;
    let rainbowAmt = 0;
    if (f >= 8 && f < 13) {
      press = Math.round(((f - 8) / 4) * 3);
    } else if (f >= 13 && f < 17) {
      press = 3;
    } else if (f >= 17 && f < 22) {
      press = Math.round(((21 - f) / 4) * 3);
    }
    // Rainbow kaleidoscope bloom peaks during and right after shutter press
    if (f >= 11 && f <= 36) {
      rainbowAmt = 1;
    }
    const shift = Math.floor(f / 2);

    // Tiny braided strap loops on both sides
    part(() => {
      for (let i = 0; i < 4; i++) {
        px(7, 30 + i, (i & 1) ? STRAP_A : STRAP_B);
        px(8, 30 + i, (i & 1) ? STRAP_B : STRAP_A);
        px(59, 30 + i, (i & 1) ? STRAP_A : STRAP_B);
        px(60, 30 + i, (i & 1) ? STRAP_B : STRAP_A);
      }
      rect(8, 28, 3, 2, BRASS_M);
      rect(8, 34, 3, 2, BRASS_M);
      rect(57, 28, 3, 2, BRASS_M);
      rect(57, 34, 3, 2, BRASS_M);
    }, INK);

    // Red shutter button + silver base collar (top left!)
    part(() => {
      rect(15, 20, 12, 3, SIL_M);
      rect(15, 20, 5, 3, SIL_H);
      rect(24, 20, 3, 3, SIL_D);
      const by = 14 + press;
      const bh = 6 - press;
      if (bh > 0) {
        roundBox(16, by, 10, bh + 1, 2, (i, j) => {
          if (j === 0 && i >= 1 && i <= 6) return RED_H;
          if (j <= 1 && i < 7) return RED_L;
          if (i >= 7 || j >= bh) return RED_D;
          return RED_M;
        });
      }
    }, INK);

    // Top-right viewfinder prism bump & wooden cap
    part(() => {
      roundBox(39, 16, 15, 7, 2, (i, j) => {
        if (j === 0) return WOOD_H;
        if (i >= 12) return WOOD_D;
        return j <= 2 ? WOOD_L : WOOD_M;
      });
      rect(42, 18, 9, 4, SIL_D);
      rect(43, 18, 7, 3, SIL_M);
      px(43, 18, SIL_H);
    }, INK);

    // Warm birch wooden body (front chunky toy camera)
    part(() => {
      roundBox(10, 22, 48, 33, 5, (i, j) => {
        // Horizontal natural grain lines across birch wood
        const grain = (j === 5 || j === 11 || j === 17 || j === 24 || j === 29);
        const knot = ((i - 7) * (i - 7) + (j - 21) * (j - 21) < 6);
        if (j < 2) return WOOD_H;
        if (j < 5) return grain ? WOOD_M : WOOD_L;
        if (j > 29 || i > 44) return WOOD_D;
        if (knot) return WOOD_G;
        if (grain && ((i + j) % 5 !== 0)) return WOOD_G;
        if (i < 6) return WOOD_L;
        return WOOD_M;
      });
      // Decorative walnut horizontal grip band across middle
      for (let i = 0; i < 48; i++) {
        for (let j = 11; j < 22; j++) {
          const idx = (22 + j) * N + (10 + i);
          if (!temp[idx]) continue;
          let c = DARK_M;
          if (j === 11) c = DARK_L;
          else if (j === 21 || i > 43) c = DARK_D;
          else if (i < 5 && (j & 1)) c = DARK_L;
          px(10 + i, 22 + j, c);
        }
      }
      // Corner rivets (brass studs)
      for (const [rx, ry] of [[14, 26], [53, 26], [14, 50], [53, 50]]) {
        px(rx, ry, BRASS_H);
        px(rx + 1, ry + 1, BRASS_D);
      }
      // Cute front flash pane (upper-right of body)
      rect(46, 25, 8, 6, SIL_D);
      rect(47, 26, 6, 4, SIL_M);
      px(47, 26, WHT); px(48, 26, WHT);
      px(47, 27, SIL_H);
      // Tiny red tally LED dot next to lens
      px(17, 26, press > 0 ? RED_H : RED_M);
      px(18, 26, press > 0 ? RED_L : RED_D);
    }, INK);

    // Outer stepped lens barrel (brass & dark wood bezel)
    const cx = 33, cy = 39;
    part(() => {
      oval(cx, cy, 14, 14, BRASS_D);
      oval(cx - 1, cy - 1, 13, 13, BRASS_M);
      oval(cx - 2, cy - 2, 11, 11, BRASS_H);
      oval(cx, cy, 12, 12, DARK_M);
      oval(cx - 1, cy - 1, 11, 11, DARK_L);
      oval(cx, cy, 10, 10, INK);
    }, INK);

    // Faceted blue jewel kaleidoscope lens (hero centerpiece!)
    part(() => {
      const r = 9;
      for (let y = cy - r; y <= cy + r; y++) {
        for (let x = cx - r; x <= cx + r; x++) {
          const dx = x - cx, dy = y - cy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > r + 0.2) continue;
          // 8 angular triangular gem facets around an octagonal table center!
          let sector = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2)) * 8) & 7;
          let col;
          if (dist < 3.6) {
            // Center octagonal table
            if (rainbowAmt) {
              col = RAINBOW[(sector + shift + (dx < 0 ? 1 : 0)) & 7];
              if (dist < 1.5 && ((f % 4) < 2)) col = WHT;
            } else {
              col = (dx + dy < 0) ? GEM_BLUE[4] : GEM_BLUE[2];
            }
          } else if (rainbowAmt) {
            // Rotating prismatic kaleidoscope ring!
            const ring = dist > 6.6 ? 1 : 0;
            col = RAINBOW[(sector + shift + ring) & 7];
          } else {
            // Rich faceted sapphire blue jewel idle state (subtle slow sparkle)
            col = GEM_BLUE[(sector + (Math.floor(f / 8) % 2)) & 7];
          }
          // Thin darker facet line highlight between inner table & crown
          if (Math.abs(dist - 3.6) < 0.4 && (dx > 0 || dy > 0)) {
            col = rainbowAmt ? RAINBOW[(sector + shift + 3) & 7] : GEM_BLUE[0];
          }
          px(x, y, col);
        }
      }
      // Crisp bright jewel specular glints (upper-left)
      px(cx - 4, cy - 4, WHT);
      px(cx - 3, cy - 4, WHT);
      px(cx - 4, cy - 3, WHT);
      px(cx - 5, cy - 2, GEM_BLUE[4]);
      px(cx + 3, cy + 4, rainbowAmt ? WHT : GEM_BLUE[4]);
    }, INK);

    // Click flash burst & rainbow diamond sparkles when shutter fires!
    if (f >= 12 && f <= 20) {
      const s = [1, 2, 3, 4, 3, 2, 2, 1, 0][f - 12];
      sparkle(21, 11, Math.min(2, s), RAINBOW[2], WHT);
      sparkle(49, 27, s, WHT, RAINBOW[4]);
    }
    if (rainbowAmt) {
      const t1 = (f - 11) % 12;
      if (t1 < 8) sparkle(18, 49, [0, 1, 2, 2, 1, 1, 0, 0][t1], RAINBOW[(shift + 2) & 7], WHT);
      const t2 = (f - 17 + 24) % 12;
      if (t2 < 8) sparkle(48, 47, [0, 1, 2, 3, 2, 1, 0, 0][t2], RAINBOW[(shift + 5) & 7], WHT);
      const t3 = (f - 13) % 10;
      if (t3 < 6) sparkle(24, 31, [0, 1, 2, 2, 1, 0][t3], WHT, RAINBOW[shift & 7]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_camera_kaleido_16bit;
},
function(){
const glass_curio_vitrine_16bit = (() => {
  // 縦長ガラス扉の陳列ショーケース 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    const v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[h] = v;
    return v;
  }

  const INK = rgb(K);
  const W_D = rgb("#8f9cb0");
  const W_M = rgb("#c3cedc");
  const W_L = rgb("#e6ecf5");
  const W_H = rgb("#ffffff");
  const BACK_D = rgb("#46596e");
  const BACK_M = rgb("#5e748c");
  const BACK_L = rgb("#758ca3");
  const GLASS_EDGE = rgb("#6cbdd1");
  const GLASS_TOP = rgb("#c9f2fc");
  const GLASS_SH1 = rgb("#def8ff");
  const GLASS_SH2 = rgb("#ffffff");
  const BRASS_D = rgb("#8c5e1a");
  const BRASS_M = rgb("#e0aa36");
  const BRASS_H = rgb("#ffef96");
  const RUBY_D = rgb("#8a1532");
  const RUBY_L = rgb("#e83a61");
  const RUBY_H = rgb("#ff9cb2");
  const BLUE_D = rgb("#214c99");
  const BLUE_L = rgb("#4e8ef0");
  const BLUE_H = rgb("#a6d1ff");
  const PINK = rgb("#ff8cb0");
  const LEAF = rgb("#4d9e4d");
  const AMBER_D = rgb("#9e5114");
  const AMBER_L = rgb("#e69325");
  const AMBER_H = rgb("#ffd97d");
  const TEAL = rgb("#2b8f8c");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawCurios() {
    // Shelf 1 (top, resting on y=24): Gold trophy cup + blue porcelain vase w/ blossom
    // Gold trophy
    rect(23, 21, 5, 1, BRASS_D);
    rect(24, 19, 3, 2, BRASS_M);
    rect(22, 14, 7, 5, BRASS_M);
    rect(22, 14, 2, 5, BRASS_H);
    rect(27, 15, 2, 4, BRASS_D);
    px(21, 15, BRASS_M); px(29, 15, BRASS_D);
    // Blue vase
    rect(34, 18, 5, 4, BLUE_L);
    rect(34, 18, 1, 4, BLUE_H);
    rect(38, 18, 1, 4, BLUE_D);
    rect(35, 16, 3, 2, BLUE_L);
    px(35, 16, BLUE_H);
    // Little pink flower sprig
    px(36, 15, LEAF);
    px(35, 14, PINK); px(37, 14, PINK); px(36, 13, W_H);

    // Shelf 2 (middle, resting on y=36): Amber bottle + ruby gem on stand + oval cameo
    // Amber bottle
    rect(22, 29, 5, 5, AMBER_L);
    rect(22, 29, 2, 5, AMBER_H);
    rect(26, 29, 1, 5, AMBER_D);
    rect(23, 27, 3, 2, AMBER_D);
    px(24, 26, W_L);
    // Ruby gem on tiny gold stand
    rect(30, 33, 5, 1, BRASS_D);
    px(32, 32, BRASS_M);
    rect(31, 29, 3, 3, RUBY_L);
    px(32, 28, RUBY_H);
    px(31, 29, RUBY_H);
    px(33, 31, RUBY_D);
    // Mini oval frame
    rect(37, 29, 4, 5, BRASS_D);
    rect(38, 30, 2, 3, W_L);
    px(38, 30, W_H);

    // Shelf 3 (bottom, resting on y=48): Stack of tiny books + pearl globe + brass clock
    // Stacked horizontal books
    rect(21, 44, 9, 2, TEAL);
    rect(21, 44, 3, 1, GLASS_TOP);
    rect(22, 42, 8, 2, RUBY_L);
    rect(22, 42, 2, 2, RUBY_H);
    rect(23, 40, 7, 2, BLUE_L);
    // Pearl orb on pedestal
    rect(33, 45, 4, 1, BRASS_D);
    rect(32, 41, 6, 4, W_L);
    rect(33, 42, 2, 2, W_H);
    px(37, 44, W_D);
    // Brass mini pocket clock
    rect(39, 42, 3, 4, BRASS_M);
    px(40, 43, W_H);
    px(40, 44, INK);
  }

  function render(f) {
    main.fill(0);

    // 3/4 side wall panel on right (adds lovely architectural depth!)
    part(() => {
      for (let y = 11; y <= 55; y++) {
        for (let x = 45; x <= 51; x++) {
          const depth = x - 45;
          px(x, y - Math.floor(depth * 0.35), depth < 2 ? BACK_D : W_D);
        }
      }
      // Side glass strip peeking interior blue-grey
      for (let y = 14; y <= 46; y++) {
        px(47, y - 1, BACK_M);
        px(48, y - 1, BACK_L);
        px(49, y - 1, GLASS_EDGE);
      }
      // Side foot
      rect(47, 52, 4, 5, W_D);
      rect(46, 52, 1, 5, W_M);
    }, INK);

    // Main front white painted cabinet body & glass interior
    part(() => {
      // Back interior painted panel behind clear glass
      rect(18, 12, 26, 36, BACK_M);
      // subtle interior depth vignette
      rect(18, 12, 3, 36, BACK_D);
      rect(41, 12, 3, 36, BACK_D);
      rect(18, 12, 26, 2, BACK_D);
      rect(22, 15, 17, 32, BACK_L);

      // Draw colorful tiny curios on 3 shelves
      drawCurios();

      // Three crisp clear glass shelves cutting across interior
      for (const sy of [22, 34, 46]) {
        rect(19, sy, 24, 1, GLASS_TOP);
        rect(19, sy + 1, 24, 1, GLASS_EDGE);
        px(20, sy, W_H); px(21, sy, W_H);
        px(28, sy, W_H); px(37, sy, W_H);
      }

      // Tall white front cabinet frame (molded stiles & rails)
      // Left stile
      rect(16, 11, 3, 43, W_L);
      rect(16, 11, 1, 43, W_H);
      rect(18, 11, 1, 43, W_M);
      // Right stile
      rect(43, 11, 3, 43, W_M);
      rect(43, 11, 1, 43, W_L);
      rect(45, 11, 1, 43, W_D);
      // Inner door stile trim
      rect(19, 11, 1, 38, W_M);
      rect(42, 11, 1, 38, W_D);

      // Lower solid wooden skirt / drawer base
      rect(16, 48, 30, 8, W_L);
      rect(16, 48, 30, 1, W_H);
      rect(16, 55, 30, 1, W_D);
      // Recessed drawer panel & brass pull knob
      rect(19, 50, 24, 4, W_M);
      rect(20, 51, 22, 2, W_L);
      rect(29, 51, 4, 2, BRASS_M);
      px(29, 51, BRASS_H); px(32, 52, BRASS_D);

      // Bracket feet at bottom left/right corners
      rect(15, 56, 6, 4, W_M);
      rect(15, 56, 2, 4, W_H);
      rect(19, 56, 2, 4, W_D);
      rect(41, 56, 6, 4, W_M);
      rect(41, 56, 2, 4, W_L);
      rect(45, 56, 2, 4, W_D);

      // Ornate crown molding cornice across top!
      rect(14, 7, 36, 2, W_H);
      rect(15, 9, 34, 2, W_L);
      rect(16, 11, 29, 1, W_M);
      // Right-side beveled molding wrap
      rect(46, 7, 5, 2, W_M);
      rect(46, 9, 4, 2, W_D);
      // Bottom cornice shadow line
      rect(17, 11, 26, 1, W_D);

      // Glass door brass handle knob on right edge
      rect(41, 30, 2, 3, BRASS_M);
      px(41, 30, BRASS_H);
      px(42, 32, BRASS_D);

      // Subtle permanent diagonal corner sheen on glass
      for (let k = 0; k < 4; k++) {
        px(21 + k, 16 - k, GLASS_SH1);
      }
      // Animated sweeping diagonal white gloss band strictly inside glass pane (x:20..41, y:12..47)!
      // Starts visibly peeking at upper-left on frame 0 and sweeps smoothly to bottom-right!
      const sweepPos = f < 38 ? 8 + (f / 37) * 66 : 999;
      for (let y = 12; y <= 47; y++) {
        for (let x = 20; x <= 41; x++) {
          const diag = (x - 20) + (y - 12) * 0.9;
          const dist = diag - sweepPos;
          if (dist >= 0 && dist < 3.0) {
            px(x, y, GLASS_SH2);
          } else if (dist >= -2.2 && dist < 0) {
            px(x, y, GLASS_SH1);
          } else if (dist >= 5.0 && dist < 6.4) {
            px(x, y, GLASS_SH1);
          }
        }
      }
    }, INK);

    // Subtle crisp star glint on glass corner / ruby gem as sheen passes
    const t1 = (f + 48) % 48;
    if (t1 >= 12 && t1 <= 19) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][t1 - 12];
      px(25, 16, W_H);
      if (r >= 1) { px(24, 16, GLASS_SH1); px(26, 16, GLASS_SH1); px(25, 15, GLASS_SH1); px(25, 17, GLASS_SH1); }
      if (r >= 2) { px(23, 16, W_H); px(27, 16, W_H); px(25, 14, W_H); px(25, 18, W_H); }
    }
    if (t1 >= 21 && t1 <= 28) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][t1 - 21];
      px(33, 30, W_H);
      if (r >= 1) { px(32, 30, RUBY_H); px(34, 30, RUBY_H); px(33, 29, RUBY_H); px(33, 31, RUBY_H); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_curio_vitrine_16bit;
},
function(){
const camel_double_hump_16bit = (() => {
  // ふっくら並んだラクダのこぶ 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    const v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[h] = v;
    return v;
  }

  const INK = rgb(K);
  const FUR_DD = rgb("#693c1e");
  const FUR_D = rgb("#945a2e");
  const FUR_M = rgb("#c28246");
  const FUR_L = rgb("#e3ad68");
  const FUR_H = rgb("#f7d494");
  const FUR_HI = rgb("#fcebc0");
  const RAMP = [FUR_DD, FUR_D, FUR_M, FUR_L, FUR_H, FUR_HI];
  // Warm blended camel wool crest shades (harmonious sand-chestnut, NOT dark hats!)
  const WOOL_DD = rgb("#734222");
  const WOOL_D = rgb("#9c6030");
  const WOOL_M = rgb("#bf7f43");
  const WOOL_L = rgb("#dba260");
  const BELLY = rgb("#f0d7ac");
  const BELLY_S = rgb("#d1b07d");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }

  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function fluffyWoolLock(cx, cy, rx, ry, sway, shadeBias) {
    // Soft rounded scalloped fur tuft blended naturally onto plump camel hump dome
    oval(cx + sway * 0.5, cy, rx, ry, (x, y, u, v) => {
      const lit = -0.45 * u - 0.65 * v + shadeBias;
      if (lit > 0.35) return WOOL_L;
      if (lit > 0.0) return WOOL_M;
      if (lit > -0.35) return WOOL_D;
      return WOOL_DD;
    });
  }

  function sideLock(bx, by, len, sway, flip) {
    for (let k = 0; k <= len; k++) {
      const t = k / len;
      const fx = Math.round(bx + sway * t * t + flip * t * 0.5);
      const fy = Math.round(by + k);
      const c = k === 0 ? FUR_L : (k < len - 1 ? FUR_M : FUR_D);
      px(fx, fy, c);
      if (k < len - 1) px(fx + flip, fy, FUR_D);
    }
  }

  function render(f) {
    main.fill(0);
    const a = f * Math.PI * 2 / 48;
    // Rhythmic walking camel bounce (gentle out-of-phase hump wobble!)
    const bobA = Math.sin(a * 2) * 1.6;
    const bobB = Math.sin(a * 2 - 1.15) * 1.7;
    const swayA = Math.sin(a * 2 - 0.4) * 1.6;
    const swayB = Math.sin(a * 2 - 1.55) * 1.8;
    const baseBob = Math.round((bobA + bobB) * 0.35);

    const h1x = 24 + Math.round(swayA * 0.4);
    const h1y = 28 + Math.round(bobA);
    const h2x = 45 + Math.round(swayB * 0.4);
    const h2y = 32 + Math.round(bobB);

    part(() => {
      // Soft plump rounded camel flank / torso base + TWO full domed rounded humps!
      // Front plump hump (left, slightly taller and fuller!)
      oval(h1x, h1y + 6, 12.2, 13.8, (x, y, u, v, d) => {
        const l = -0.42 * u - 0.52 * v + 0.65 * Math.sqrt(Math.max(0, 1 - d));
        if (l > 0.78) return FUR_HI;
        if (l > 0.52) return FUR_H;
        if (l > 0.24) return FUR_L;
        if (l > -0.05) return FUR_M;
        if (l > -0.34) return FUR_D;
        return FUR_DD;
      });
      // Rear plump hump (right, slightly smaller and chubby!)
      oval(h2x, h2y + 5, 10.6, 11.4, (x, y, u, v, d) => {
        const l = -0.40 * u - 0.50 * v + 0.62 * Math.sqrt(Math.max(0, 1 - d));
        if (l > 0.78) return FUR_HI;
        if (l > 0.50) return FUR_H;
        if (l > 0.22) return FUR_L;
        if (l > -0.08) return FUR_M;
        if (l > -0.36) return FUR_D;
        return FUR_DD;
      });

      // Sweeping rounded camel back & flank body seamlessly uniting both humps!
      for (let x = 7; x <= 60; x++) {
        const nx = (x - 33.5) / 27.0;
        if (Math.abs(nx) > 1.0) continue;
        const arch = Math.sqrt(Math.max(0, 1 - nx * nx));
        const topY = Math.round(45 + baseBob - arch * 11.5);
        const botY = Math.round(48 + baseBob + arch * 6.0);
        for (let y = topY; y <= botY; y++) {
          const v = (y - (33 + baseBob)) / 21;
          let shade = 0.68 - v * 0.62;
          // Warm spherical cheek highlights for both plump humps
          const l1 = Math.hypot((x - (h1x - 3)) / 8.5, (y - (h1y + 4)) / 9.5);
          if (l1 < 1) shade += (1 - l1) * 0.34;
          const l2 = Math.hypot((x - (h2x - 2.5)) / 7.5, (y - (h2y + 4)) / 8.5);
          if (l2 < 1) shade += (1 - l2) * 0.28;
          // Gentle shadow crease nestled between humps
          const valley = Math.exp(-((x - 35.5) * (x - 35.5)) / 10.0);
          if (y < 43 + baseBob) shade -= valley * 0.32;
          if (x > 52) shade -= 0.14;

          const idx = Math.max(0, Math.min(RAMP.length - 1, Math.floor(shade * RAMP.length + 0.9)));
          let col = RAMP[idx];
          // Soft warm cream belly-flank trim along lower arc
          if (y >= botY - 2 && x >= 14 && x <= 53) {
            col = y === botY ? BELLY_S : BELLY;
          }
          // Subtle tufted camel wool texture fleck
          if ((x * 7 + y * 13) % 23 === 0 && idx > 0 && y < botY - 3) {
            col = RAMP[idx - 1];
          }
          px(x, y, col);
        }
      }

      // Blended shaggy wool crown tufts hugging both plump humps smoothly!
      fluffyWoolLock(h1x - 3, h1y - 6, 4.4, 3.0, swayA * 0.8, 0.25);
      fluffyWoolLock(h1x + 2, h1y - 6, 4.2, 2.8, swayA * 0.9, -0.05);
      fluffyWoolLock(h1x, h1y - 8, 3.6, 2.4, swayA * 1.1, 0.15);
      fluffyWoolLock(h2x - 2, h2y - 5, 3.8, 2.6, swayB * 0.8, 0.2);
      fluffyWoolLock(h2x + 2, h2y - 5, 3.6, 2.4, swayB * 0.9, -0.05);
      fluffyWoolLock(h2x, h2y - 7, 3.0, 2.2, swayB * 1.1, 0.12);

      // Gentle shadow crease line tucked neatly between the two round humps
      for (let k = 0; k < 6; k++) {
        px(35, 36 + baseBob + k, k < 3 ? FUR_DD : FUR_D);
      }

      // Plush sunlit cheek highlight arcs on upper-left of each hump
      for (let i = -3; i <= 2; i++) {
        px(h1x - 4 + i, h1y - 1 + Math.round(i * i * 0.22), FUR_HI);
        px(h2x - 3 + i, h2y + Math.round(i * i * 0.22), FUR_H);
      }

      // Flowing side fur wisps swaying gently with the camel's walking gait!
      sideLock(13, 39 + Math.round(bobA * 0.5), 6, swayA * 1.1, -1);
      sideLock(19, 34 + Math.round(bobA * 0.8), 6, swayA * 1.2, -1);
      sideLock(28, 36 + Math.round(bobA * 0.8), 5, swayA * 1.1, 1);
      sideLock(40, 39 + Math.round(bobB * 0.7), 5, swayB * 1.1, -1);
      sideLock(47, 38 + Math.round(bobB * 0.8), 6, swayB * 1.2, 1);
      sideLock(53, 42 + Math.round(bobB * 0.6), 5, swayB * 1.0, 1);

      // Stray waving crown wool wisps (soft warm brown tips!)
      px(h1x - 4 + Math.round(swayA), h1y - 9, WOOL_L);
      px(h1x + Math.round(swayA * 1.2), h1y - 11, WOOL_M);
      px(h1x + 3 + Math.round(swayA), h1y - 9, WOOL_D);
      px(h2x - 3 + Math.round(swayB), h2y - 8, WOOL_L);
      px(h2x + Math.round(swayB * 1.2), h2y - 10, WOOL_M);
    }, INK);

    // Subtle tiny desert dust flecks drifting underneath
    const d1x = 18 + Math.round((f / 48) * 18);
    if (f % 24 < 16 && d1x < 57) px(d1x, 56, FUR_H);
    const d2x = 46 - Math.round(((f + 24) % 48) / 48 * 15);
    if ((f + 12) % 24 < 14 && d2x > 10) px(d2x, 57, FUR_L);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return camel_double_hump_16bit;
}
]);
