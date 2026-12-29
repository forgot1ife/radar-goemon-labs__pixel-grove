window.pixelBatch("6921-hi",[
function(){
const wooden_spoke_shave_hi = (() => {
  // 曲面を削る両手持ちの南京かんな 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const workBase = new Uint32Array(N * N);
  const toolBase = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(r, v, x, y, d = 0.45) {
    return r[clamp(Math.floor(v * r.length + (bd(x, y) - 0.5) * d), 0, r.length - 1)];
  }

  const R_WOOD = R("#3d1f15", "#5c301e", "#7e4627", "#a26133", "#c47d42", "#de9a58", "#f0b978", "#fad49e");
  const R_RED = R("#3c111e", "#5f1826", "#87222c", "#b03235", "#d14a44", "#e76b5c", "#f5927c", "#fdbc9f", "#ffe1cf");
  const R_STEEL = R("#2d2c42", "#474863", "#646987", "#848ba8", "#a6afc9", "#c8d0e3", "#e4e9f5", "#f7f9ff");
  const R_IRON = R("#1e1a29", "#302d40", "#45445c", "#5d5f78", "#787c96", "#989db5");
  const R_BRASS = R("#4d2a12", "#784418", "#a86820", "#d4932a", "#f2c144", "#ffe382", "#fff5c4");
  const R_SHAVE = R("#8c6548", "#b38963", "#d4ad82", "#e8cba0", "#f4e1bf", "#fcf2dc", "#fffaf0");
  const OUT_WOOD = hex("#2c1512");
  const OUT_RED = hex("#2e0f1c");
  const OUT_METAL = hex("#1d192b");
  const OUT_SHAVE = hex("#7a573e");

  function strokePart(dst, drawFn, outCol, thick = 1) {
    tmp.fill(0); mask.fill(0);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    const put = (x, y, c) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
      const i = y * N + x;
      tmp[i] = c; mask[i] = 1;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    };
    drawFn(put);
    if (x1 < x0) return;
    const bx0 = Math.max(3, x0 - thick), bx1 = Math.min(N - 4, x1 + thick);
    const by0 = Math.max(3, y0 - thick), by1 = Math.min(N - 4, y1 + thick);
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        if (mask[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (mask[i - k] || mask[i + k] || mask[i - k * N] || mask[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = outCol;
      }
    }
  }

  // 1) Bake curved wooden workpiece beam along the bottom (arched oak/walnut strip)
  strokePart(workBase, (put) => {
    for (let x = 25; x <= 139; x++) {
      const u = (x - 82) / 57;
      const archY = 114 + u * u * 11;
      const thickness = 18 - u * u * 1.5;
      for (let y = Math.floor(archY); y <= Math.ceil(archY + thickness); y++) {
        const v = (y - archY) / thickness;
        // Rich woodgrain flowing with arch
        const warp = sn(x * 0.06, (y - u * u * 11) * 0.14);
        const grain = Math.sin(((y - archY) * 0.62 + warp * 3.2) * Math.PI);
        let l = 0.78 - v * 0.52 + grain * 0.08;
        // Soft sunlit bevel along top curved edge where spokeshave cuts
        if (v < 0.16) l += 0.16;
        // Contact AO shadow directly under spokeshave sole center
        const cd = Math.abs(x - 82) / 34;
        if (cd < 1 && v < 0.52) l -= (1 - cd * cd) * (1 - v / 0.52) * 0.34;
        // End-grain darker shading
        if (Math.abs(u) > 0.88) l -= (Math.abs(u) - 0.88) / 0.12 * 0.25;
        if (v > 0.86) l -= 0.18;
        put(x, y, pick(R_WOOD, l, x, y, 0.45));
      }
    }
  }, OUT_WOOD, 2);

  // 2) Bake spokeshave body: twin red lacquered handles + central forged iron & brushed steel clamp + brass screws
  strokePart(toolBase, (put) => {
    // Wing handles (symmetric organic bean/feather curves)
    for (const side of [-1, 1]) {
      for (let y = 78; y <= 122; y++) {
        for (let d = 24; d <= 68; d++) {
          const u = (d - 46) / 22; // -1 inner .. +1 outer tip
          // Centerline arcs gently upward near body then droops gracefully outward
          const cy = 92 + u * u * 4 + (u > 0 ? u * 12 : -u * 1);
          const halfH = 12.2 - Math.abs(u - 0.15) * 4.5 + (u > 0.3 ? Math.sin((1 - u) * 2.2) * 3.8 : 0);
          if (u > 0.92) {
            const tip = (u - 0.92) / 0.08;
            if (Math.abs(y - cy) > halfH * Math.sqrt(Math.max(0, 1 - tip * tip))) continue;
          }
          const dy = (y - cy) / Math.max(2, halfH);
          if (Math.abs(dy) > 1) continue;
          const z = Math.sqrt(Math.max(0, 1 - dy * dy));
          const x = 82 + side * d;
          // Painterly lacquer shading with cool plum bottom & glossy peach upper streak
          const woodN = sn(x * 0.12, y * 0.28) * 0.07;
          let l = 0.22 + 0.56 * Math.max(0, -0.58 * dy - 0.20 * side * u + 0.72 * z) + woodN;
          // Glossy curved lacquer highlight
          if (dy > -0.62 && dy < -0.26 && u > -0.65 && u < 0.72) l += 0.18;
          // Subtle inner collar crease shadow
          if (d < 31) l -= (31 - d) / 7 * 0.22;
          // Tip round bounce highlight
          if (u > 0.72 && dy > 0.1) l += 0.08;
          put(x, y, pick(R_RED, l, x, y, 0.42));
        }
      }
      // Subtle painted dark lacquer collar ring joining red handle to iron wing
      for (let y = 80; y <= 104; y++) {
        const dy = (y - 92) / 11;
        if (Math.abs(dy) > 1) continue;
        const z = Math.sqrt(1 - dy * dy);
        for (let k = 24; k <= 27; k++) {
          put(82 + side * k, y, pick(R_IRON, 0.20 + 0.65 * z - 0.22 * dy, 82 + side * k, y, 0.35));
        }
      }
    }
  }, OUT_RED, 2);

  // Dark forged iron cheek saddle behind blade cap
  strokePart(toolBase, (put) => {
    for (let y = 76; y <= 116; y++) {
      for (let x = 52; x <= 112; x++) {
        const ux = (x - 82) / 30, uy = (y - 96) / 20;
        // Rounded trapezoidal iron shoe
        const w = 1.0 - Math.max(0, -uy) * 0.12 - Math.max(0, Math.abs(ux) - 0.72) * 0.4;
        if (Math.abs(ux) > w || (Math.abs(ux) > 0.85 && Math.abs(uy) > 0.68)) continue;
        const bottomCurve = 110 + (1 - ux * ux) * 4.5;
        if (y > bottomCurve) continue;
        if (y < 79 + Math.abs(ux) * 4) continue;
        let l = 0.30 + 0.38 * (1 - (y - 78) / 36) - 0.12 * ux;
        if (y > 105) l -= 0.18;
        put(x, y, pick(R_IRON, l, x, y, 0.4));
      }
    }
  }, OUT_METAL, 2);

  // Brushed steel lever cap & flat angled blade face
  strokePart(toolBase, (put) => {
    for (let y = 70; y <= 107; y++) {
      for (let x = 60; x <= 104; x++) {
        const ux = (x - 82) / 22;
        const topY = 70 + Math.abs(ux) * 2 + (ux * ux) * 2;
        const botY = 104 + (1 - ux * ux) * 2.5;
        if (y < topY || y > botY) continue;
        if (Math.abs(x - 82) > 20 && y < 74) continue;
        // Vertical brushed metal streaks + diagonal sky sheen
        const brush = (hash2(x, Math.floor(y / 2)) - 0.5) * 0.06;
        const sheen = Math.exp(-Math.pow((ux + (y - 86) * 0.015 + 0.18) * 2.6, 2)) * 0.28;
        let l = 0.38 + 0.34 * (1 - (y - 70) / 38) + sheen + brush;
        // Crisp beveled top highlight & throat opening recess
        if (y < topY + 2.5) l += 0.20;
        if (y > botY - 3) l -= 0.22;
        // Subtle chamfered outer rims
        if (Math.abs(ux) > 0.86) l -= 0.18;
        put(x, y, pick(R_STEEL, l, x, y, 0.4));
      }
    }
    // Dark recessed blade mouth slot showing thin steel bevel
    for (let x = 68; x <= 96; x++) {
      const ux = (x - 82) / 14;
      put(x, 102, pick(R_IRON, 0.12, x, 102, 0.2));
      put(x, 103, pick(R_STEEL, 0.86 - Math.abs(ux) * 0.16, x, 103, 0.2));
    }
  }, OUT_METAL, 1);

  // Twin side brass thumbscrews + central clamp screw
  function drawBrassKnob(dst, cx, cy, rx, ry, knurled) {
    strokePart(dst, (put) => {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          if (u * u + v * v > 1) continue;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          let l = 0.20 + 0.72 * Math.max(0, -0.46 * u - 0.54 * v + 0.70 * z);
          if (knurled) l += Math.sin(u * 15) * 0.08;
          if (!knurled && Math.abs(u + v * 0.85) < 0.20 && z > 0.45) l = 0.08; // slot
          put(x, y, pick(R_BRASS, l, x, y, 0.35));
        }
      }
    }, OUT_WOOD, 1);
  }
  drawBrassKnob(toolBase, 61, 76, 6.2, 6.2, true);
  drawBrassKnob(toolBase, 103, 76, 6.2, 6.2, true);
  drawBrassKnob(toolBase, 82, 87, 5.2, 5.2, false);

  // Curled wood shaving helper (organic translucent ribbon rising from the throat)
  function drawShaving(tShift, liftY, curlPhase) {
    const segs = 92;
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const k = i / segs; // 0 = base near blade throat, 1 = curled upper spiral tip
      if (k < 0.32) {
        const s = k / 0.32;
        const x = 82 + Math.sin(s * 1.4 + tShift * 0.4) * 5;
        const y = 70 - s * (22 + liftY * 0.4);
        pts.push([x, y, 0.3 + s * 0.4, 9.5 - s * 1.2, k]);
      } else {
        const s = (k - 0.32) / 0.68;
        const ang = Math.PI * 0.55 + s * Math.PI * 2.15 + curlPhase * 0.22;
        const rad = 20 * (1 - s * 0.62);
        const cx = 84 + Math.sin(curlPhase) * 2.2;
        const cy = 41 - liftY * 0.65;
        const x = cx + Math.cos(ang) * rad * 1.22;
        const y = cy - Math.sin(ang) * rad * 0.88;
        // Ribbon thickness varies smoothly as it curls in 3D
        const facing = Math.sin(ang);
        pts.push([x, y, facing, 9.2 * (1 - s * 0.48), k]);
      }
    }
    strokePart(buf, (put) => {
      for (let i = 0; i < pts.length; i++) {
        const [px0, py0, facing, halfW, k] = pts[i];
        const next = pts[Math.min(pts.length - 1, i + 1)];
        const prev = pts[Math.max(0, i - 1)];
        const tx = next[0] - prev[0], ty = next[1] - prev[1];
        const tl = Math.hypot(tx, ty) || 1;
        const nx = -ty / tl, ny = tx / tl;
        const steps = Math.ceil(halfW * 2);
        for (let j = -steps; j <= steps; j++) {
          const u = j / steps; // -1..1 across width
          const off = u * halfW * 0.55;
          const x = px0 + nx * off;
          const y = py0 + ny * off;
          const fib = Math.sin(u * 6.0 + k * 8) * 0.06;
          // Front of ribbon is warm ivory-parchment; underside inside spiral is tan-cream
          let l = (facing > 0 ? 0.72 : 0.36) + (1 - Math.abs(u)) * 0.14 + fib - k * 0.06;
          if (Math.abs(u) > 0.78) l += 0.10; // bright thin edge highlight
          put(x, y, pick(R_SHAVE, l, Math.round(x), Math.round(y), 0.42));
        }
      }
    }, OUT_SHAVE, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    buf.fill(0);

    // 1) Copy static curved wooden workpiece
    buf.set(workBase);

    // 2) Subtle forward/back pulling stroke on spokeshave body
    const pull = Math.sin(ph);
    const dy = Math.round(pull * 2.5);
    const dx = Math.round(Math.sin(ph * 2) * 1.0);

    // 3) Draw shaving emerging behind/above the clamp blade
    drawShaving(pull, Math.abs(Math.sin(ph)) * 3.5 + 1.5, ph);

    // 4) Composite spokeshave body cleanly over the workpiece and shaving root
    for (let y = 60; y < 130; y++) {
      const ty = y + dy;
      if (ty < 4 || ty > N - 5) continue;
      const src = y * N;
      const dst = ty * N;
      for (let x = 10; x < N - 10; x++) {
        const c = toolBase[src + x];
        if (c) {
          const tx = x + dx;
          if (tx >= 4 && tx <= N - 5) buf[dst + tx] = c;
        }
      }
    }

    // 5) Tiny sliding metallic glint across the brushed steel lever cap
    const gx = Math.round(67 + ((t * 1.1) % 30));
    const gy = 78 + Math.round(dy);
    if (gx >= 64 && gx <= 98) {
      for (let k = -2; k <= 2; k++) {
        const tx = gx + k, ty = gy - k;
        if (buf[ty * N + tx] && tx > 63 && tx < 101 && ty > 72 && ty < 100) {
          buf[ty * N + tx] = R_STEEL[7];
        }
      }
    }

    // 6) Tiny drifting pale sawdust curls / wood flecks rising playfully
    for (let i = 0; i < 6; i++) {
      const fp = ((t / 48) + i / 6) % 1;
      const fx = Math.round(66 + i * 7 + Math.sin(fp * Math.PI * 2 + i) * 6);
      const fy = Math.round(68 - fp * 44);
      const size = fp < 0.6 ? 2 : 1;
      if (fx >= 8 && fx <= N - 8 && fy >= 10 && fy <= N - 10) {
        for (let oy = 0; oy < size; oy++)
          for (let ox = 0; ox < size; ox++)
            buf[(fy + oy) * N + (fx + ox)] = i & 1 ? R_SHAVE[6] : R_SHAVE[4];
      }
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_spoke_shave_hi;
},
function(){
const street_umbrella_share_box_hi = (() => {
  // 街角の貸し傘シェアボックス 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const baseCabinet = new Uint32Array(N * N);
  const frontBar = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, d = 0.42) {
    return r[clamp(Math.floor(v * r.length + (bd(x, y) - 0.5) * d), 0, r.length - 1)];
  }

  const R_BLUE = R("#0f254f", "#183973", "#23519e", "#326ec4", "#4b8ee0", "#6fb0f2", "#9bd0fb", "#cdeaff");
  const R_CAV = R("#0a1228", "#101c3b", "#172750", "#1f3569");
  const R_METAL = R("#2d3245", "#48516b", "#6e7994", "#98a4be", "#c3cee0", "#e6edf7");
  const R_LED_G = R("#114f38", "#1d8c5a", "#38c776", "#73eb9c", "#bdffd0", "#f0fff4");
  const R_UMB = [
    R("#541936", "#87234f", "#ba356c", "#e3578a", "#fa83ac", "#ffb6cf"), // rose pink
    R("#2e184f", "#4c2680", "#7139b0", "#9757d6", "#bc82ed", "#deb8fa"), // violet
    R("#5c3a0f", "#945f18", "#cc8c22", "#f0bc38", "#ffdc6b", "#fff3ad"), // butter gold (center lifts!)
    R("#5c2414", "#963b1c", "#cf5d26", "#f08538", "#ffad5c", "#ffd6a3"), // tangerine
    R("#103e4d", "#1a687a", "#2695a8", "#43bdd0", "#78dce8", "#baf2f7")  // teal
  ];
  const R_WOOD_H = R("#3d2015", "#693822", "#965432", "#c47647", "#e39f68");
  const OUT_CAB = hex("#0d172f");
  const OUT_UMB = hex("#1d142c");

  function roundRect(x, y, x0, y0, x1, y1, r) {
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  }

  function strokePart(dst, drawFn, outCol, thick = 1) {
    tmp.fill(0); mask.fill(0);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    const put = (x, y, c) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
      const i = y * N + x;
      tmp[i] = c; mask[i] = 1;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    };
    drawFn(put);
    if (x1 < x0) return;
    const bx0 = Math.max(3, x0 - thick), bx1 = Math.min(N - 4, x1 + thick);
    const by0 = Math.max(3, y0 - thick), by1 = Math.min(N - 4, y1 + thick);
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        if (mask[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (mask[i - k] || mask[i + k] || mask[i - k * N] || mask[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = outCol;
      }
    }
  }

  // Bake static painted steel umbrella cabinet
  strokePart(baseCabinet, (put) => {
    // Ground leveling feet
    for (const fx of [36, 128]) {
      for (let y = 144; y <= 148; y++) {
        for (let x = fx - 9; x <= fx + 9; x++) {
          put(x, y, pick(R_METAL, 0.25 - (y - 144) * 0.04, x, y, 0.3));
        }
      }
    }
    // Main cabinet housing x=28..136, y=17..144 (width 108, height 128)
    for (let y = 17; y <= 144; y++) {
      for (let x = 28; x <= 136; x++) {
        if (!roundRect(x, y, 28, 17, 136, 144, 7)) continue;
        const ux = (x - 82) / 54;
        const uy = (y - 80) / 64;
        let l = 0.56 - 0.14 * ux - 0.20 * uy;
        // Top beveled roof cap highlight
        if (y < 23) l += 0.26 - (y - 17) * 0.03;
        // Side wall chamfer shading
        if (x < 33) l += 0.12;
        if (x > 130) l -= 0.18;
        if (y > 139) l -= 0.22;
        // Slight painted sheet-metal sheen band
        if (y >= 24 && y <= 46) l -= 0.04;
        put(x, y, pick(R_BLUE, l, x, y, 0.42));
      }
    }
    // Header status bezel strip (zero text! clean umbrella icon + return LED housing)
    for (let y = 26; y <= 41; y++) {
      for (let x = 39; x <= 125; x++) {
        if (!roundRect(x, y, 39, 26, 125, 41, 3)) continue;
        const v = (y - 26) / 15;
        let l = 0.30 + (1 - v) * 0.45;
        if (x < 103) {
          // Dark glossy indicator display panel
          put(x, y, pick(R_CAV, 0.35 + (1 - v) * 0.38, x, y, 0.3));
        } else {
          put(x, y, pick(R_BLUE, l, x, y, 0.35));
        }
      }
    }
    // Clean minimal white umbrella pictogram icon on the left side of the dark header bezel (zero text)
    for (let y = 29; y <= 34; y++) {
      for (let x = 49; x <= 63; x++) {
        const dx = (x - 56) / 7, dy = (y - 34) / 5.5;
        if (dx * dx + dy * dy <= 1) put(x, y, R_METAL[5]);
      }
    }
    for (let y = 34; y <= 38; y++) put(56, y, R_METAL[4]);
    put(55, 38, R_METAL[4]); put(54, 37, R_METAL[4]);
    // Minimal indicator horizontal pips next to icon
    for (let i = 0; i < 3; i++) {
      const px = 70 + i * 9;
      for (let y = 32; y <= 34; y++)
        for (let x = px; x <= px + 5; x++)
          put(x, y, R_BLUE[6]);
    }
    // Dark recessed interior bay where folded umbrellas stand
    for (let y = 49; y <= 116; y++) {
      for (let x = 36; x <= 128; x++) {
        if (!roundRect(x, y, 36, 49, 128, 116, 4)) continue;
        const depth = (x - 82) / 46;
        const v = (y - 49) / 67;
        // Ambient shadow deepest along top & sides
        let l = 0.62 - Math.abs(depth) * 0.32 - (v < 0.16 ? (0.16 - v) * 2.2 : 0);
        // Subtle rack rail dividers inside bay behind umbrellas
        if (y === 88 || y === 89) l += 0.25;
        if (x === 54 || x === 72 || x === 92 || x === 110) l -= 0.15;
        put(x, y, pick(R_CAV, l, x, y, 0.38));
      }
    }
    // Lower vented drip tray & drainage slots
    for (let y = 123; y <= 136; y++) {
      for (let x = 40; x <= 124; x++) {
        if (!roundRect(x, y, 40, 123, 124, 136, 3)) continue;
        if (y === 123) { put(x, y, R_BLUE[6]); continue; }
        if (y === 136) { put(x, y, R_BLUE[1]); continue; }
        const slot = (y === 127 || y === 131) && x > 44 && x < 120;
        put(x, y, slot ? R_CAV[0] : pick(R_BLUE, 0.34 - (y - 123) * 0.015, x, y, 0.32));
      }
    }
    // Recessed side shadow seam lines
    for (let y = 48; y <= 117; y++) {
      put(35, y, R_BLUE[1]);
      put(129, y, R_BLUE[6]);
    }
  }, OUT_CAB, 2);

  // Foreground metallic retaining bar overlapping lower shafts of umbrellas
  strokePart(frontBar, (put) => {
    for (let y = 109; y <= 118; y++) {
      for (let x = 35; x <= 129; x++) {
        const v = (y - 109) / 9;
        let l = 0.72 - v * 0.50;
        if (y === 110) l += 0.18;
        put(x, y, pick(R_BLUE, l, x, y, 0.38));
      }
    }
    // Brushed steel slot clips along the front rack bar
    for (let i = 0; i < 5; i++) {
      const cx = 47 + i * 17.5;
      for (let y = 108; y <= 114; y++)
        for (let x = Math.round(cx - 2); x <= Math.round(cx + 2); x++)
          put(x, y, pick(R_METAL, 0.85 - (y - 108) * 0.09, x, y, 0.2));
    }
  }, OUT_CAB, 1);

  function drawUmbrella(cx, baseBottom, rampU, idx, liftY) {
    const cyBot = baseBottom - liftY;
    const tipY = 58 - liftY;
    strokePart(buf, (put) => {
      // Wooden J-handle or sleek straight grip protruding at top
      if (idx === 2) {
        // Center hero umbrella has a classic curved wooden hook handle peeking up
        for (let y = tipY - 6; y <= tipY + 12; y++) {
          for (let x = cx - 4; x <= cx + 6; x++) {
            const d = Math.hypot(x - (cx + 1), y - (tipY + 1));
            if (d > 3.2 && d < 6.4 && y < tipY + 2) {
              put(x, y, pick(R_WOOD_H, 0.78 - (d - 3.2) * 0.12 - (x - cx) * 0.04, x, y, 0.3));
            }
          }
        }
      }
      // Ferrule / glossy handle cap at top
      for (let y = tipY; y <= tipY + 13; y++) {
        const hw = y < tipY + 5 ? 2.4 : 3.2;
        for (let x = cx - Math.ceil(hw); x <= cx + Math.ceil(hw); x++) {
          const u = (x - cx) / hw;
          if (Math.abs(u) > 1) continue;
          const z = Math.sqrt(1 - u * u);
          put(x, y, pick(y < tipY + 5 ? R_METAL : R_WOOD_H, 0.25 + 0.65 * z - 0.18 * u, x, y, 0.3));
        }
      }
      // Folded fluted umbrella canopy cylinder (softly widening downward with 3 longitudinal fabric pleats)
      const cTop = tipY + 13;
      for (let y = cTop; y <= cyBot; y++) {
        const k = (y - cTop) / (cyBot - cTop);
        const hw = 4.6 + k * 2.8;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          if (Math.abs(u) > 1) continue;
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          // Vertical fabric pleat ripples catching top-left light
          const pleat = Math.cos(u * Math.PI * 2.4) * 0.14;
          let l = 0.26 + 0.64 * z - 0.20 * u + pleat - k * 0.08;
          // Tie strap band wrapped around middle
          if (y >= cTop + 18 && y <= cTop + 21) {
            l = 0.85 - Math.abs(u) * 0.4;
            put(x, y, pick(R_METAL, l, x, y, 0.25));
            continue;
          }
          // Shadow under the tie strap
          if (y === cTop + 22) l -= 0.18;
          // Bright crisp rim on top edge of folded canopy
          if (y < cTop + 2) l += 0.14;
          put(x, y, pick(rampU, l, x, y, 0.40));
        }
      }
    }, OUT_UMB, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    buf.set(baseCabinet);

    // Subtle lift cycle for central butter-gold umbrella (peaks cheerfully mid-loop)
    const pop = Math.max(0, Math.sin(ph));
    const liftCenter = Math.round(pop * 11 + Math.sin(pop * Math.PI) * 2);

    // Draw side umbrellas slightly recessed, center hero umbrella slightly higher & brighter
    drawUmbrella(47, 111, R_UMB[0], 0, Math.round(Math.sin(ph + 1.2) > 0.8 ? 1 : 0));
    drawUmbrella(64, 111, R_UMB[1], 1, 0);
    drawUmbrella(99, 111, R_UMB[3], 3, 0);
    drawUmbrella(117, 111, R_UMB[4], 4, 0);
    drawUmbrella(82, 111, R_UMB[2], 2, liftCenter);

    // Composite front retaining rack bar across bottom of umbrellas
    for (let y = 107; y <= 120; y++) {
      const row = y * N;
      for (let x = 33; x <= 131; x++) {
        if (frontBar[row + x]) buf[row + x] = frontBar[row + x];
      }
    }

    // Glowing green loan status LED in top-right bezel
    const glow = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(ph));
    const ledCx = 114, ledCy = 33.5;
    for (let y = 27; y <= 40; y++) {
      for (let x = 107; x <= 121; x++) {
        const d = Math.hypot(x - ledCx, y - ledCy);
        if (d <= 4.3) {
          const z = Math.sqrt(Math.max(0, 1 - (d / 4.3) ** 2));
          buf[y * N + x] = pick(R_LED_G, 0.25 + glow * 0.45 + z * 0.35, x, y, 0.2);
        } else if (d <= 6.8 && glow > 0.35 && ((x + y) & 1) === 0 && d < 4.5 + glow * 2.2) {
          buf[y * N + x] = R_LED_G[2];
        }
      }
    }

    // Gentle diagonal specular light sweep gliding across the front cabinet steel frame
    const sweep = -10 + ((t / 48) * 185);
    for (let y = 19; y <= 142; y++) {
      for (let x = 30; x <= 134; x++) {
        // Only brighten blue header/side frame pixels, not recessed interior dark bay
        const inBay = x >= 36 && x <= 128 && y >= 49 && y <= 116;
        if (inBay) continue;
        const diag = x + y * 0.65 - sweep;
        if (Math.abs(diag) < 7 && ((x + y) & 1) === 0) {
          const c = buf[y * N + x];
          if (c === R_BLUE[3] || c === R_BLUE[4]) buf[y * N + x] = R_BLUE[6];
          else if (c === R_BLUE[5]) buf[y * N + x] = R_BLUE[7];
        }
      }
    }

    // Cute tiny golden sparkle when center umbrella peaks up
    if (pop > 0.65) {
      const r = Math.round((pop - 0.65) / 0.35 * 5);
      const sx = 97, sy = 45 - liftCenter + 5;
      for (let i = -r; i <= r; i++) {
        if (sy >= 8 && sx + i >= 8 && sx + i < N - 8) buf[sy * N + sx + i] = R_UMB[2][5];
        if (sy + i >= 8 && sy + i < N - 8) buf[(sy + i) * N + sx] = R_UMB[2][5];
      }
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_umbrella_share_box_hi;
},
function(){
const terracotta_roof_clay_hi = (() => {
  // 素焼き赤土のカーブ瓦パーツ 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const baseClay = new Uint32Array(N * N);
  const tileMask = new Uint8Array(N * N);
  // Store normalized arc parameter along tile length for smooth animated sunlight band
  const sunU = new Float32Array(N * N);
  const sunNorm = new Float32Array(N * N);
  const tileId = new Uint8Array(N * N);
  const baseLum = new Float32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(r, v, x, y, d = 0.44) {
    return r[clamp(Math.floor(v * r.length + (bd(x, y) - 0.5) * d), 0, r.length - 1)];
  }

  const R_CLAY = R("#381515", "#57211a", "#782f20", "#9c4226", "#bd592c", "#d87438", "#ea914a", "#f5b064", "#fccb86", "#ffe3ac", "#fff4d4");
  const R_UNDER = R("#210d13", "#361518", "#501e1c", "#6c2920", "#873824");
  const OUT_DARK = hex("#260f12");
  const OUT_LIT = hex("#592319");

  // True 3D raycast / parametric curved barrel roof tiles in 3/4 view matching 16bit_b2.png!
  // Tile axis goes from front-left (t=0) to back-right (t=1)
  function bakeTile(id, cx, cy, axX, axY, spanX, spanY, radArch, thickness, backOverlapMask) {
    // Draw back-to-front slicing t in [1..0] for exact occlusion of hollow curved interior!
    const tmpC = new Uint32Array(N * N);
    const tmpM = new Uint8Array(N * N);
    const tmpL = new Float32Array(N * N);
    const tmpU = new Float32Array(N * N);
    const tmpN = new Float32Array(N * N);

    const tSteps = 120;
    const aSteps = 130;
    // First paint recessed hollow underside (inner barrel shell) from back to front
    for (let ti = tSteps; ti >= 0; ti--) {
      const t = ti / tSteps; // 0 = front lip, 1 = rear lip
      const bx = cx + (t - 0.5) * axX;
      const by = cy + (t - 0.5) * axY;
      for (let ai = 0; ai <= aSteps; ai++) {
        const a = Math.PI * (ai / aSteps); // 0 = right foot, PI = left foot
        const ca = Math.cos(a), sa = Math.sin(a);
        // Inner curved wall
        const px = Math.round(bx + ca * (spanX - thickness) + (1 - sa) * 0);
        const py = Math.round(by + ca * spanY - sa * (radArch - thickness));
        if (px < 6 || px > N - 7 || py < 6 || py > N - 7) continue;
        const i = py * N + px;
        // Cool dark underside gradient deepening further inside the arch
        const depth = Math.pow(t, 0.85);
        const shade = clamp(0.18 + (1 - depth) * 0.55 + ca * 0.14 - sa * 0.12 + (sn(px * 0.25, py * 0.25) - 0.5) * 0.12, 0, 1);
        if (!tmpM[i]) {
          tmpM[i] = 2; // inner shadow clay
          tmpL[i] = shade;
          tmpC[i] = pick(R_UNDER, shade, px, py, 0.45);
          tmpU[i] = -1; // no sunlight sweep inside hollow
        }
      }
    }

    // Now paint outer curved terracotta shell (solid back-to-front so front arch lip frames the hollow!)
    for (let ti = tSteps; ti >= 0; ti--) {
      const t = ti / tSteps;
      const bx = cx + (t - 0.5) * axX;
      const by = cy + (t - 0.5) * axY;
      for (let ai = 0; ai <= aSteps; ai++) {
        const a = Math.PI * (ai / aSteps);
        const ca = Math.cos(a), sa = Math.sin(a);
        // Slight taper toward rear + authentic hand-pressed ceramic ridge at front/side edges
        const edgeFlare = t < 0.04 ? 1.0 + (0.04 - t) * 0.35 : 1.0;
        const sx = bx + ca * spanX * edgeFlare;
        const sy = by + ca * spanY - sa * radArch * edgeFlare;
        const px = Math.round(sx), py = Math.round(sy);
        if (px < 6 || px > N - 7 || py < 6 || py > N - 7) continue;
        const i = py * N + px;
        // Wheel striations running along arc & lengthwise subtle kiln mottling
        const stria = Math.sin((t * 15 + sn(a * 4, t * 5) * 0.5) * Math.PI * 2) * 0.042;
        const pore = sn(t * 28 + id * 7, a * 26);
        const fine = hash2(px, py);
        const mottle = sn(t * 6.5 + id * 3, a * 5.2 + 2.1);

        // 3D normal on tilted curved arch (lit warmly from upper-left!)
        const nx = ca * 0.85 - 0.25;
        const ny = -sa * 0.88 - 0.22;
        const diff = Math.max(0, -0.45 * nx - 0.72 * ny + 0.30);
        let l = 0.28 + 0.56 * diff + stria + (mottle - 0.5) * 0.14;
        // Porous matte red-clay speckle pitting & pale mineral grain
        if (pore > 0.72 && fine > 0.45) l -= 0.13;
        if (pore < 0.24 && fine > 0.55) l += 0.08;
        // Sun-baked edge highlight along the front curved rim lip
        if (t < 0.03) l += 0.12;
        // Slight dark groove right near outer side rim flange
        if (a < 0.10 || a > Math.PI - 0.10) l -= 0.22;
        // Cast shadow from the upper-right overlapping tile onto the front-left tile
        if (backOverlapMask && id === 1) {
          const sx2 = px + 6, sy2 = py - 8;
          if (sx2 >= 0 && sx2 < N && sy2 >= 0 && sy2 < N) {
            if (backOverlapMask[sy2 * N + sx2] || (px > 62 && py < 82 && t > 0.45)) {
              const aoD = clamp((t - 0.32) / 0.40, 0, 1);
              l -= 0.24 * aoD;
            }
          }
        }
        tmpM[i] = 1; // outer shell
        tmpL[i] = l;
        tmpU[i] = t * 0.6 + (1 - a / Math.PI) * 0.4;
        tmpN[i] = diff;
        tmpC[i] = pick(R_CLAY, l, px, py, 0.45);
      }
    }

    // Thick visible cut-clay lip rim at t = 0 (connecting inner curve to outer curve)
    const fx = cx - 0.5 * axX, fy = cy - 0.5 * axY;
    for (let ai = 0; ai <= aSteps; ai++) {
      const a = Math.PI * (ai / aSteps);
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let k = 0; k <= 14; k++) {
        const w = k / 14;
        const rrX = spanX - thickness * w;
        const rrA = radArch - thickness * w;
        const px = Math.round(fx + ca * rrX);
        const py = Math.round(fy + ca * spanY - sa * rrA);
        if (px < 6 || px > N - 7 || py < 6 || py > N - 7) continue;
        const i = py * N + px;
        const lipL = 0.62 - w * 0.30 + ca * 0.08 + (hash2(px, py) - 0.5) * 0.08;
        tmpM[i] = 3; // rim face
        tmpL[i] = lipL;
        tmpU[i] = (1 - a / Math.PI) * 0.3;
        tmpN[i] = 0.6;
        tmpC[i] = pick(R_CLAY, lipL, px, py, 0.4);
      }
    }

    // Soft side flange thickness lip along lower-left and lower-right feet
    for (let ti = 0; ti <= tSteps; ti++) {
      const t = ti / tSteps;
      const bx = cx + (t - 0.5) * axX;
      const by = cy + (t - 0.5) * axY;
      for (let dy = 0; dy < 5; dy++) {
        const px = Math.round(bx + spanX);
        const py = Math.round(by + spanY + dy);
        if (px >= 6 && px < N - 7 && py >= 6 && py < N - 7) {
          const i = py * N + px;
          const fl = 0.38 - dy * 0.06;
          tmpM[i] = 3;
          tmpL[i] = fl;
          tmpC[i] = pick(R_CLAY, fl, px, py, 0.35);
          tmpU[i] = -1;
        }
      }
    }

    // Selective dark terracotta outline around this tile before merging onto baseClay
    const outTmp = new Uint32Array(N * N);
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (tmpM[i]) { outTmp[i] = tmpC[i]; continue; }
        if (tmpM[i - 1] || tmpM[i + 1] || tmpM[i - N] || tmpM[i + N]) {
          outTmp[i] = (y < 60 && x > 60) ? OUT_LIT : OUT_DARK;
        }
      }
    }
    // Second shadow outline pixel strictly underneath for grounded weight
    for (let y = 6; y < N - 4; y++) {
      const row = y * N;
      for (let x = 6; x < N - 4; x++) {
        const i = row + x;
        if (!outTmp[i] && y > 88 && tmpM[i - N]) outTmp[i] = OUT_DARK;
      }
    }

    for (let i = 0; i < N * N; i++) {
      if (outTmp[i]) {
        baseClay[i] = outTmp[i];
        tileMask[i] = tmpM[i];
        tileId[i] = id;
        baseLum[i] = tmpL[i];
        sunU[i] = tmpU[i];
        sunNorm[i] = tmpN[i];
      }
    }
    return tmpM;
  }

  // Upper-right back tile baked first (tightened slightly for ~84% framing)
  const backM = bakeTile(2, 99, 73, 40, -21, 31, 11, 33, 6.2, null);
  // Lower-left front tile overlapping cleanly in front
  bakeTile(1, 67, 98, 45, -25, 34, 12, 36, 6.6, backM);

  // Subtle ambient contact AO directly on lower-right front lip shadow area
  for (let y = 20; y < N - 10; y++) {
    for (let x = 20; x < N - 10; x++) {
      const i = y * N + x;
      if (tileId[i] === 1 && tileMask[i] === 1) {
        const d = (x - 85) * 0.6 + (82 - y) * 0.7;
        if (d > 2 && d < 18 && baseLum[i] > 0.25) {
          const hit = backM[(y - 4) * N + (x + 6)] || backM[(y - 8) * N + (x + 12)];
          if (hit) {
            baseLum[i] -= 0.14;
            sunU[i] = clamp(sunU[i], 0, 1);
            baseClay[i] = pick(R_CLAY, baseLum[i], x, y, 0.44);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48;
    buf.set(baseClay);

    // Slow warm band of sunlight gliding along the curved red clay ridges
    const bandPos = -0.25 + ph * 1.5;
    for (let y = 18; y < N - 18; y++) {
      const row = y * N;
      for (let x = 14; x < N - 14; x++) {
        const i = row + x;
        if (tileMask[i] !== 1) continue;
        const u = sunU[i];
        if (u < 0) continue;
        const dist = Math.abs(u - bandPos);
        if (dist < 0.22) {
          const boost = Math.pow(1 - dist / 0.22, 1.6) * 0.23 * (0.4 + 0.6 * sunNorm[i]);
          if (boost > 0.03) {
            buf[i] = pick(R_CLAY, baseLum[i] + boost, x, y, 0.44);
          }
        }
      }
    }

    // Two or three tiny sunlit dust motes drifting softly over the warm roof tiles
    for (let k = 0; k < 4; k++) {
      const mp = (ph + k * 0.25) % 1;
      const mx = Math.round(32 + mp * 96 + Math.sin(mp * Math.PI * 2 + k) * 6);
      const my = Math.round(46 + k * 14 - Math.sin(mp * Math.PI) * 14);
      if (mx > 10 && mx < N - 10 && my > 12 && my < N - 12 && !tileMask[my * N + mx]) {
        buf[my * N + mx] = R_CLAY[10];
        if (k % 2 === 0 && !tileMask[my * N + mx + 1]) buf[my * N + mx + 1] = R_CLAY[8];
      }
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terracotta_roof_clay_hi;
},
function(){
const oyster_drying_shack_hi = (() => {
  // 貝殻が吊るされた海辺の牡蠣小屋 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const baseShack = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(r, v, x, y, d = 0.42) {
    return r[clamp(Math.floor(v * r.length + (bd(x, y) - 0.5) * d), 0, r.length - 1)];
  }

  const R_PLANK = R("#1a2b42", "#263f5c", "#355578", "#486e94", "#608ab0", "#7ea7c9", "#a3c6de");
  const R_ROOF = R("#192238", "#273552", "#384c70", "#4d678f", "#6885ad", "#8ca6c9", "#b5cbe3");
  const R_WOOD = R("#2d1b18", "#472c22", "#633e2c", "#82543a", "#a36d4b", "#c48c64");
  const R_BRICK = R("#3b1a1c", "#612722", "#8a3829", "#b35036", "#d4724f", "#eba078");
  const R_WIN = R("#8c441c", "#c97124", "#ed9e2f", "#ffc94c", "#ffe788", "#fff7c8");
  const R_SHELL = R("#5a5d73", "#81859c", "#a9aec2", "#cdd1e0", "#e8ebf4", "#fafbfe");
  const R_STONE = R("#25293b", "#394057", "#525b75", "#707a94", "#929cb5", "#b8c1d6");
  const R_SMOKE = R("#8e99b5", "#b4bed4", "#d6dced", "#eef1f9", "#ffffff");
  const OUT_DARK = hex("#14192b");
  const OUT_SH = hex("#383a52");

  function strokePart(dst, drawFn, outCol, thick = 1) {
    tmp.fill(0); mask.fill(0);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    const put = (x, y, c) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
      const i = y * N + x;
      tmp[i] = c; mask[i] = 1;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    };
    drawFn(put);
    if (x1 < x0) return;
    const bx0 = Math.max(3, x0 - thick), bx1 = Math.min(N - 4, x1 + thick);
    const by0 = Math.max(3, y0 - thick), by1 = Math.min(N - 4, y1 + thick);
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        if (mask[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (mask[i - k] || mask[i + k] || mask[i - k * N] || mask[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = outCol;
      }
    }
  }

  // Bake static seaside oyster shack matching 16bit_b2.png layout
  // 1) Low stone foundation plinth
  strokePart(baseShack, (put) => {
    for (let y = 136; y <= 145; y++) {
      for (let x = 26; x <= 138; x++) {
        const block = Math.floor((x + (y >= 141 ? 8 : 0)) / 14);
        const mortar = y === 140 || (x + (y >= 141 ? 8 : 0)) % 14 === 0;
        let l = 0.42 + (hash2(block, y >= 141 ? 2 : 1) - 0.5) * 0.22 - (y - 136) * 0.03;
        if (mortar) l = 0.16;
        if (y === 136) l += 0.18;
        put(x, y, pick(R_STONE, l, x, y, 0.35));
      }
    }
  }, OUT_DARK, 2);

  // 2) Weathered coastal blue timber plank walls (x=30..134, y=88..136)
  strokePart(baseShack, (put) => {
    for (let y = 88; y <= 136; y++) {
      const plankIdx = Math.floor((y - 88) / 7);
      const seam = (y - 88) % 7 === 0;
      const salt = sn(plankIdx * 1.7, 3.3);
      for (let x = 30; x <= 134; x++) {
        const g = (sn(x * 0.08, y * 0.45) - 0.5) * 0.14;
        // Weathering warmer/brighter on left, cool shaded on right + eaves shadow at top
        let l = 0.48 - (x - 30) / 160 + g + (salt - 0.5) * 0.10;
        if (y < 97) l -= (97 - y) / 9 * 0.26; // eaves ambient occlusion
        if (seam) l -= 0.24;
        // Vertical siding post trims at left/right corners & middle seam
        if (x <= 34 || x >= 130) {
          l = 0.40 - (x > 100 ? 0.14 : 0) + (sn(x * 0.2, y * 0.15) - 0.5) * 0.10;
          put(x, y, pick(R_WOOD, l, x, y, 0.4));
          continue;
        }
        // Subtle nail heads near posts
        if ((x === 37 || x === 127) && (y - 88) % 7 === 3) l -= 0.3;
        // Salt-bleached driftwood fade near lower planks
        if (y > 125) l -= (y - 125) / 14 * 0.12;
        put(x, y, pick(R_PLANK, l, x, y, 0.42));
      }
    }
  }, OUT_DARK, 2);

  // 3) Wooden paneled door on right (x=96..118, y=102..136) + stone step
  strokePart(baseShack, (put) => {
    for (let y = 102; y <= 136; y++) {
      for (let x = 96; x <= 118; x++) {
        const frame = x <= 98 || x >= 116 || y <= 104;
        const slat = (x - 99) % 5 === 0;
        let l = frame ? 0.36 : 0.48 + (sn(x * 0.16, y * 0.12) - 0.5) * 0.14;
        if (!frame && slat) l -= 0.22;
        if (y > 124) l -= 0.10;
        if (y < 107) l -= 0.12;
        put(x, y, pick(R_WOOD, l, x, y, 0.38));
      }
    }
    // Iron door handle & hinges
    for (let y = 117; y <= 122; y++) put(113, y, R_STONE[4]);
    put(112, 119, R_STONE[5]);
    for (const hy of [109, 128])
      for (let x = 98; x <= 102; x++) put(x, hy, R_STONE[2]);
  }, OUT_DARK, 1);

  // 4) Cozy woven oyster basket resting right beside door
  strokePart(baseShack, (put) => {
    for (let y = 123; y <= 136; y++) {
      const k = (y - 123) / 13;
      const hw = 8.5 - k * 1.4;
      for (let x = Math.round(122 - hw); x <= Math.round(122 + hw); x++) {
        const u = (x - 122) / hw;
        const weave = ((x >> 1) + (y >> 1)) & 1 ? 0.08 : -0.06;
        let l = 0.56 - Math.abs(u) * 0.22 - k * 0.16 + weave;
        if (y < 126) l += 0.10;
        put(x, y, pick(R_WOOD, l, x, y, 0.35));
      }
    }
    // Mound of pale white oyster shells heaped in the basket
    for (const [ox, oy, rx, ry] of [[119, 121, 3.5, 2.5], [124, 120, 3.8, 2.8], [122, 123, 3.5, 2.4]]) {
      for (let y = Math.floor(oy - ry); y <= Math.ceil(oy + ry); y++)
        for (let x = Math.floor(ox - rx); x <= Math.ceil(ox + rx); x++) {
          const u = (x - ox) / rx, v = (y - oy) / ry;
          if (u * u + v * v <= 1) put(x, y, pick(R_SHELL, 0.72 - v * 0.25 - u * 0.12, x, y, 0.3));
        }
    }
  }, OUT_DARK, 1);

  // 5) Red-brick chimney rising behind left slope of roof
  strokePart(baseShack, (put) => {
    for (let y = 39; y <= 71; y++) {
      for (let x = 35; x <= 51; x++) {
        const cap = y <= 44;
        const rx0 = cap ? 33 : 35, rx1 = cap ? 53 : 51;
        if (x < rx0 || x > rx1) continue;
        const rowI = Math.floor((y - 39) / 5);
        const mortarH = (y - 39) % 5 === 0;
        const mortarV = (x + (rowI & 1) * 4) % 8 === 0;
        let l = 0.62 - (x - 33) / 30 + (hash2(rowI, Math.floor(x / 8)) - 0.5) * 0.18;
        if (cap && y <= 41) l += 0.18;
        if (!cap && (mortarH || mortarV)) l = 0.18;
        put(x, y, pick(R_BRICK, l, x, y, 0.4));
      }
    }
  }, OUT_DARK, 2);

  // 6) Pitched slate-blue shingled roof overlapping eaves (trapezoid roof slope + cap ridge)
  strokePart(baseShack, (put) => {
    for (let y = 50; y <= 92; y++) {
      const k = (y - 50) / 42; // 0 ridge .. 1 eaves
      const xL = Math.round(48 - k * 28);
      const xR = Math.round(116 + k * 28);
      const rowI = Math.floor((y - 50) / 7);
      const rFrac = (y - 50) % 7;
      for (let x = xL; x <= xR; x++) {
        const ux = (x - 82) / Math.max(1, (xR - 82));
        const off = (rowI & 1) * 5;
        const shIdx = Math.floor((x + off) / 10);
        const gapV = (x + off) % 10 === 0;
        const tint = (hash2(shIdx, rowI) - 0.5) * 0.18;
        let l = 0.68 - k * 0.24 - ux * 0.14 + tint;
        if (rFrac === 6) l -= 0.28; // overlap lip shadow
        if (rFrac === 0) l += 0.10; // sunlit shingle edge
        if (gapV && rFrac > 1) l -= 0.16;
        // Salt-spray mossy cool patina patches
        if (sn(x * 0.08, y * 0.09) > 0.72) l -= 0.10;
        // Ridge beam cap
        if (y <= 54) {
          l = 0.78 - (y - 50) * 0.09 - ux * 0.08;
        }
        // Dark timber fascia eaves lip
        if (y >= 89) {
          put(x, y, pick(R_WOOD, 0.52 - (y - 89) * 0.12 - ux * 0.08, x, y, 0.3));
          continue;
        }
        put(x, y, pick(R_ROOF, l, x, y, 0.42));
      }
    }
  }, OUT_DARK, 2);

  // 7) Glowing warm amber glazing panes on left wall (x=47..79, y=103..126) + subtle light spill
  const winBuf = new Uint32Array(N * N);
  strokePart(winBuf, (put) => {
    for (let y = 102; y <= 128; y++) {
      for (let x = 46; x <= 80; x++) {
        const isFrame = x <= 48 || x >= 78 || y <= 104 || y >= 125 || x === 62 || x === 63 || y === 114;
        if (isFrame) {
          put(x, y, pick(R_WOOD, y >= 125 ? 0.72 : 0.45 - (y - 102) * 0.008, x, y, 0.35));
        } else {
          const d = Math.hypot((x - 63) / 16, (y - 115) / 11);
          put(x, y, pick(R_WIN, 0.96 - d * 0.42, x, y, 0.35));
        }
      }
    }
  }, OUT_DARK, 1);
  for (let i = 0; i < N * N; i++) if (winBuf[i]) baseShack[i] = winBuf[i];

  // Oyster shell string positions hanging under the eaves
  const garlands = [
    { x: 32, len: 18, phase: 0.0 },
    { x: 45, len: 21, phase: 0.8 },
    { x: 58, len: 16, phase: 1.5 },
    { x: 71, len: 22, phase: 2.3 },
    { x: 84, len: 17, phase: 3.1 },
    { x: 97, len: 21, phase: 3.9 },
    { x: 111, len: 19, phase: 4.7 },
    { x: 125, len: 17, phase: 5.5 }
  ];

  function drawOysterShell(cx, cy, tilt, scale) {
    const rX = 5.2 * scale, rY = 4.4 * scale;
    for (let dy = -Math.ceil(rY) - 1; dy <= Math.ceil(rY) + 1; dy++) {
      for (let dx = -Math.ceil(rX) - 1; dx <= Math.ceil(rX) + 1; dx++) {
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        if (px < 5 || px > N - 6 || py < 5 || py > N - 6) continue;
        // Fan-shaped scalloped oyster outline
        const u = (dx + dy * tilt) / rX;
        const v = (dy + 0.5) / rY;
        const ang = Math.atan2(v, u);
        const ruffle = 1.0 + 0.14 * Math.sin(ang * 5);
        const d = Math.hypot(u, v * (v < 0 ? 1.25 : 0.92));
        if (d > ruffle) {
          if (d <= ruffle + 0.25) buf[py * N + px] = OUT_SH;
          continue;
        }
        const flute = Math.sin(ang * 5) * 0.12;
        const l = clamp(0.76 - v * 0.24 - u * 0.16 + flute, 0, 1);
        buf[py * N + px] = pick(R_SHELL, l, px, py, 0.3);
      }
    }
  }

  function drawSmokePuff(cx, cy, rad, fade) {
    const r = Math.round(rad);
    if (r < 2) return;
    const x0 = Math.max(8, Math.floor(cx - r)), x1 = Math.min(N - 9, Math.ceil(cx + r));
    const y0 = Math.max(8, Math.floor(cy - r)), y1 = Math.min(N - 9, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / r, v = (y - cy) / r;
        const d = Math.hypot(u, v);
        if (d > 1) continue;
        // Dithered airy fade-out for higher smoke puffs
        if (fade > 0 && bd(x, y) < fade * (0.4 + d * 0.6)) continue;
        const z = Math.sqrt(Math.max(0, 1 - d * d));
        const l = clamp(0.32 + 0.56 * z - 0.18 * u - 0.22 * v, 0, 1);
        buf[y * N + x] = d > 0.85 ? R_SMOKE[0] : pick(R_SMOKE, l, x, y, 0.35);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    buf.set(baseShack);

    // Subtle warm lantern flicker pulsing gently
    const flicker = 0.5 + 0.5 * Math.sin(ph * 2);
    if (flicker > 0.5) {
      for (let y = 105; y <= 124; y++) {
        for (let x = 49; x <= 77; x++) {
          const i = y * N + x;
          if (buf[i] === R_WIN[4]) buf[i] = R_WIN[5];
        }
      }
    }

    // Swaying oyster shell garlands under the front eaves
    for (const g of garlands) {
      const sway = Math.sin(ph + g.phase) * 2.2;
      // Hemp cord
      for (let s = 0; s <= g.len; s++) {
        const k = s / g.len;
        const cx = Math.round(g.x + sway * k * k);
        const cy = 91 + s;
        buf[cy * N + cx] = R_WOOD[3];
      }
      // Sculpted scalloped pearlescent shells along the string
      drawOysterShell(g.x + sway * 0.28, 97, -0.15, 0.82);
      drawOysterShell(g.x + sway * 0.72, 104, 0.15, 0.90);
      drawOysterShell(g.x + sway * 1.0, 91 + g.len - 1, sway * 0.08, 0.86);
    }

    // Soft rising chimney smoke puffs drifting rightward in sea breeze (strictly within y>=10)
    for (let i = 0; i < 4; i++) {
      const sp = ((t / 48) + i / 4) % 1;
      const sx = 43 + sp * 28 + Math.sin(sp * Math.PI * 2 + i) * 3;
      const sy = 37 - sp * 22;
      const sr = 4.2 + Math.sin(sp * Math.PI) * 5.2;
      const fade = sp < 0.55 ? 0 : (sp - 0.55) / 0.45 * 0.82;
      drawSmokePuff(sx, sy, sr, fade);
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oyster_drying_shack_hi;
},
function(){
const amber_pollen_swirl_fx_hi = (() => {
  // 黄金の花粉が舞う森の癒やし風 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, d = 0.44) {
    return r[clamp(Math.floor(v * r.length + (bd(x, y) - 0.5) * d), 0, r.length - 1)];
  }

  const R_GREEN = R("#1a3e2b", "#265c37", "#368043", "#4ea84f", "#73cc5e", "#a4e879", "#d4fa9e", "#f2ffd4");
  const R_AMBER = R("#4d250d", "#7a3e13", "#ab5d18", "#d88422", "#f4b030", "#ffd559", "#ffec94", "#fffad4");
  const OUT_G = hex("#132b20");
  const OUT_A = hex("#45210e");
  const STAR_W = hex("#fffef2");

  // Precompute static helix seed info for bokeh orbs & leaf flecks
  const orbs = [];
  for (let i = 0; i < 20; i++) {
    orbs.push({
      k0: i / 20,
      strand: i & 1, // 0 amber, 1 green
      rOff: (i % 3 - 1) * 7.5 + (i % 5 === 0 ? 10 : 0),
      rad: i % 4 === 0 ? 5.8 : i % 2 === 0 ? 4.4 : 3.1,
      phOff: (i * 1.9) % (Math.PI * 2)
    });
  }

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    buf[y * N + x] = c;
  }

  function drawOrb(cx, cy, rad, ramp, outCol, sparkle) {
    const r = Math.ceil(rad);
    const x0 = Math.max(6, Math.floor(cx - r - 1)), x1 = Math.min(N - 7, Math.ceil(cx + r + 1));
    const y0 = Math.max(6, Math.floor(cy - r - 1)), y1 = Math.min(N - 7, Math.ceil(cy + r + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rad, v = (y - cy) / rad;
        const d = Math.hypot(u, v);
        if (d <= 1) {
          const z = Math.sqrt(Math.max(0, 1 - d * d));
          const l = clamp(0.32 + 0.65 * z - 0.22 * u - 0.25 * v, 0, 1);
          buf[y * N + x] = pick(ramp, l, x, y, 0.35);
        } else if (d <= 1.24 && rad >= 3.2 && outCol && ((x + y) & 1) === 0) {
          if (!buf[y * N + x]) buf[y * N + x] = outCol;
        }
      }
    }
    if (sparkle > 0.35 && rad >= 3.5) {
      const sr = Math.round(sparkle * 4.5);
      for (let i = -sr; i <= sr; i++) {
        putPx(cx + i, cy, STAR_W);
        putPx(cx, cy + i, STAR_W);
      }
    }
  }

  function drawRibbonSlice(cx, cy, halfW, ramp, outCol, depth) {
    const hw = halfW < 1.2 ? 1.2 : halfW;
    const hw2 = hw * hw;
    const out2 = (hw + 1.0) * (hw + 1.0);
    const r = Math.ceil(hw + 1);
    const x0 = Math.max(6, Math.floor(cx - r)), x1 = Math.min(N - 7, Math.ceil(cx + r));
    const y0 = Math.max(6, Math.floor(cy - r)), y1 = Math.min(N - 7, Math.ceil(cy + r));
    const invHW = 1 / hw;
    const rLen = ramp.length;
    const baseL = depth > 0 ? 0.56 : 0.24;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy;
      const v = dy * invHW;
      const row = y * N;
      const bRow = (y & 3) << 2;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const d2 = dx * dx + dy2;
        if (d2 <= hw2) {
          const u = dx * invHW;
          const z = Math.sqrt(Math.max(0, 1 - d2 / hw2));
          let l = baseL + 0.32 * z - 0.16 * u - 0.22 * v;
          if (depth > 0 && Math.abs(u + v * 0.6) < 0.28) l += 0.14;
          const b = (BAYER[bRow | (x & 3)] + 0.5) / 16 - 0.5;
          let idx = (l * rLen + b * 0.44) | 0;
          if (idx < 0) idx = 0; else if (idx >= rLen) idx = rLen - 1;
          buf[row + x] = ramp[idx];
        } else if (d2 <= out2 && !buf[row + x]) {
          buf[row + x] = outCol;
        }
      }
    }
  }

  function drawStar(cx, cy, r, tint, outCol) {
    const ri = Math.round(r);
    if (ri < 1) return;
    cx = Math.round(cx); cy = Math.round(cy);
    if (ri >= 4) {
      for (let i = -ri; i <= ri; i++) {
        putPx(cx + i, cy - 1, outCol); putPx(cx + i, cy + 1, outCol);
        putPx(cx - 1, cy + i, outCol); putPx(cx + 1, cy + i, outCol);
      }
    }
    for (let i = -ri; i <= ri; i++) {
      putPx(cx + i, cy, Math.abs(i) <= ri * 0.4 ? STAR_W : tint);
      putPx(cx, cy + i, Math.abs(i) <= ri * 0.4 ? STAR_W : tint);
    }
    if (ri >= 3) {
      putPx(cx - 1, cy - 1, STAR_W); putPx(cx + 1, cy - 1, STAR_W);
      putPx(cx - 1, cy + 1, STAR_W); putPx(cx + 1, cy + 1, STAR_W);
    }
  }

  function drawLeaf(cx, cy, ang, sz) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let u = -sz; u <= sz; u++) {
      const k = u / sz;
      const hw = Math.sin((k * 0.5 + 0.5) * Math.PI) * (sz * 0.52);
      for (let v = -Math.ceil(hw); v <= Math.ceil(hw); v++) {
        const px = cx + u * ca - v * sa;
        const py = cy + u * sa + v * ca;
        const l = 0.58 + (v < 0 ? 0.20 : -0.15) - Math.abs(k) * 0.14;
        putPx(px, py, Math.abs(v) < 0.8 ? R_GREEN[6] : pick(R_GREEN, l, Math.round(px), Math.round(py), 0.3));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    buf.fill(0);

    // Collect depth-sorted ribbon segments for exact front/back double-helix weave!
    const segs = [];
    const SAMPLES = 92;
    for (let i = 0; i <= SAMPLES; i++) {
      const k = i / SAMPLES; // 0 bottom .. 1 top
      const taper = Math.sin(k * Math.PI); // softly tapers at base and top
      const y = 144 - k * 124;
      const sway = Math.sin(k * Math.PI * 2.2 + ph) * 3.5;
      const radiusX = 12 + taper * 31;
      for (let strand = 0; strand < 2; strand++) {
        const ang = k * Math.PI * 3.6 - ph + strand * Math.PI;
        const x = 82 + Math.cos(ang) * radiusX + sway;
        const z = Math.sin(ang);
        const halfW = 1.6 + taper * (strand === 0 ? 4.4 : 5.4) * (0.72 + 0.28 * z);
        segs.push({ z, x, y, halfW, strand, k });
      }
    }
    segs.sort((a, b) => a.z - b.z);

    // Draw back helix ribbon segments first
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (s.z >= 0) break;
      drawRibbonSlice(s.x, s.y, s.halfW, s.strand === 0 ? R_AMBER : R_GREEN, s.strand === 0 ? OUT_A : OUT_G, s.z, s.k);
    }

    // Back bokeh pollen orbs
    for (const o of orbs) {
      const k = (o.k0 + t / 48) % 1;
      const ang = k * Math.PI * 3.4 - ph * 1.0 + o.strand * Math.PI + o.phOff * 0.25;
      if (Math.sin(ang) >= 0) continue;
      const taper = Math.sin(k * Math.PI);
      const x = 82 + Math.cos(ang) * (16 + taper * 33 + o.rOff);
      const y = 144 - k * 124;
      drawOrb(x, y, o.rad * (0.55 + taper * 0.50), o.strand === 0 ? R_AMBER : R_GREEN, o.strand === 0 ? OUT_A : OUT_G, 0);
    }

    // Draw front helix ribbon segments cleanly crossing over
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (s.z < 0) continue;
      drawRibbonSlice(s.x, s.y, s.halfW, s.strand === 0 ? R_AMBER : R_GREEN, s.strand === 0 ? OUT_A : OUT_G, s.z, s.k);
    }

    // Front floating spring leaves spinning lightly inside the breeze
    for (let i = 0; i < 4; i++) {
      const k = (i / 4 + t / 48) % 1;
      const ang = k * Math.PI * 3.2 - ph + i * 1.1;
      const taper = Math.sin(k * Math.PI);
      const lx = 82 + Math.cos(ang) * (20 + taper * 30);
      const ly = 140 - k * 116;
      if (taper > 0.25) drawLeaf(lx, ly, ang * 0.8 + i, Math.round(3 + taper * 3));
    }

    // Front bright golden pollen bokeh orbs + twinkling cross-stars
    for (const o of orbs) {
      const k = (o.k0 + t / 48) % 1;
      const ang = k * Math.PI * 3.4 - ph * 1.0 + o.strand * Math.PI + o.phOff * 0.25;
      if (Math.sin(ang) < 0) continue;
      const taper = Math.sin(k * Math.PI);
      const x = 82 + Math.cos(ang) * (16 + taper * 33 + o.rOff);
      const y = 144 - k * 124;
      const tw = 0.5 + 0.5 * Math.sin(ph * 2 + o.phOff);
      drawOrb(x, y, o.rad * (0.60 + taper * 0.55), o.strand === 0 ? R_AMBER : R_GREEN, o.strand === 0 ? OUT_A : OUT_G, tw * taper);
    }

    // Signature crisp 4-point healing wind stars
    const st1 = 0.5 + 0.5 * Math.sin(ph);
    const st2 = 0.5 + 0.5 * Math.sin(ph + 2.1);
    const st3 = 0.5 + 0.5 * Math.sin(ph + 4.2);
    drawStar(112, 36 + Math.sin(ph) * 4, 3 + st1 * 5.5, R_AMBER[6], OUT_A);
    drawStar(46, 56 - Math.sin(ph) * 4, 2.5 + st2 * 4.5, R_GREEN[6], OUT_G);
    drawStar(116, 114 + Math.cos(ph) * 3, 2.5 + st3 * 5, R_AMBER[6], OUT_A);
    drawStar(48, 122 - Math.cos(ph) * 3, 2 + st1 * 4, R_AMBER[5], OUT_A);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amber_pollen_swirl_fx_hi;
},
function(){
const picture_frame_aspect_ui_hi = (() => {
  // 縦横比を切り替える比率枠UI 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const baseFrame = new Uint32Array(N * N);
  const glassMask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, d = 0.42) {
    return r[clamp(Math.floor(v * r.length + (bd(x, y) - 0.5) * d), 0, r.length - 1)];
  }

  const R_BEZEL = R("#0e204a", "#173470", "#224a99", "#3164c2", "#4782e3", "#69a6f7", "#99ccfc", "#cce7ff");
  const R_GLASS = R("#0b1633", "#112147", "#182e5c", "#213d75", "#2d4f8f", "#3e64ab");
  const R_DASH = R("#9ec9f7", "#cde6ff", "#f0f7ff", "#ffffff");
  const R_CYAN = R("#1a72a8", "#35a4db", "#6bd1f7", "#baf0ff");
  const OUT_DARK = hex("#0a1329");
  const OUT_LIT = hex("#1b3f82");

  function rrDist(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5 - r, hh = (y1 - y0) * 0.5 - r;
    const dx = Math.abs(x - cx) - hw;
    const dy = Math.abs(y - cy) - hh;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  // Bake outer sleek beveled cobalt-blue rounded landscape frame (x=14..150, y=31..133 -> width 136 = 83%!)
  const X0 = 14, Y0 = 31, X1 = 150, Y1 = 133, RAD = 14;
  const IX0 = 26, IY0 = 42, IX1 = 138, IY1 = 122, IRAD = 7;

  for (let y = Y0 - 2; y <= Y1 + 2; y++) {
    for (let x = X0 - 2; x <= X1 + 2; x++) {
      const dOut = rrDist(x, y, X0, Y0, X1, Y1, RAD);
      const i = y * N + x;
      if (dOut > 2.0) continue;
      if (dOut > 0.0) {
        // Selective hue-shifted dark outline (thicker on bottom shadow edge)
        if (dOut <= 1.25 || (y > 100 && dOut <= 2.0)) {
          baseFrame[i] = y < 44 && x < 90 ? OUT_LIT : OUT_DARK;
        }
        continue;
      }

      const dIn = rrDist(x, y, IX0, IY0, IX1, IY1, IRAD);
      if (dIn < 0) {
        // Recessed frosted dark-indigo glass interior
        const ux = (x - 82) / 56;
        const uy = (y - 82) / 40;
        let l = 0.34 - uy * 0.24 - ux * 0.08 + Math.exp(-(ux * ux + uy * uy) * 1.4) * 0.24;
        // Soft inner edge AO bevel from outer bezel
        if (dIn > -3.5) l -= (3.5 + dIn) / 3.5 * 0.28;
        // Subtle architectural UI diagonal tint strip
        if (((x + y) % 16) < 2 && ((x + y) & 1) === 0) l += 0.04;
        baseFrame[i] = pick(R_GLASS, l, x, y, 0.45);
        glassMask[i] = 1;
      } else {
        // Beveled cobalt metallic/glass outer frame
        const ux = (x - 82) / 68;
        const uy = (y - 82) / 51;
        let l = 0.56 - uy * 0.26 - ux * 0.14;
        // Outer top-left specular bevel ridge
        if (dOut > -3.0 && (y < 76 || x < 76)) l += 0.26 * (1 - Math.abs(dOut + 1.5) / 1.5);
        // Bottom-right dark bevel rim
        if (dOut > -3.5 && (y > 96 || x > 112)) l -= 0.22;
        // Inner chamfer catching cool light around lower-right cutout edge
        if (dIn < 2.2) {
          l += (y > 82 || x > 82) ? 0.16 : -0.24;
        }
        baseFrame[i] = pick(R_BEZEL, l, x, y, 0.42);
      }
    }
  }

  // Crisp subtle corner accent brackets on the outer bezel (purely geometric, zero text!)
  function drawCornerAccent(x, y, sx, sy, c) {
    for (let k = 0; k < 12; k++) {
      baseFrame[(y + sy * 0) * N + (x + sx * k)] = c;
      baseFrame[(y + sy * 1) * N + (x + sx * k)] = c;
      baseFrame[(y + sy * k) * N + (x + sx * 0)] = c;
      baseFrame[(y + sy * k) * N + (x + sx * 1)] = c;
    }
  }
  drawCornerAccent(21, 38, 1, 1, R_BEZEL[7]);
  drawCornerAccent(143, 38, -1, 1, R_BEZEL[6]);
  drawCornerAccent(21, 126, 1, -1, R_BEZEL[5]);
  drawCornerAccent(143, 126, -1, -1, R_BEZEL[0]);

  function putGlass(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < IX0 || x > IX1 || y < IY0 || y > IY1) return;
    const i = y * N + x;
    if (glassMask[i]) buf[i] = c;
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    buf.set(baseFrame);

    // Smooth aspect-ratio morph: switches between narrow vertical portrait frame & wider square/landscape frame
    const morph = 0.5 - 0.5 * Math.cos(ph); // 0 portrait .. 1 wide landscape
    const smooth = morph * morph * (3 - 2 * morph);
    const hw = Math.round(23 + smooth * 26); // half-width 23..49
    const hh = Math.round(35 - smooth * 9);  // half-height 35..26
    const x0 = 82 - hw, x1 = 82 + hw;
    const y0 = 82 - hh, y1 = 82 + hh;

    // Subtle cool cyan inner translucent highlight fill inside active ratio box
    for (let y = y0 + 2; y <= y1 - 2; y++) {
      for (let x = x0 + 2; x <= x1 - 2; x++) {
        const i = y * N + x;
        if (!glassMask[i]) continue;
        const dx = Math.abs(x - 82) / Math.max(1, hw);
        const dy = Math.abs(y - 82) / Math.max(1, hh);
        if (bd(x, y) > 0.62 - (1 - Math.max(dx, dy)) * 0.14) {
          buf[i] = pick(R_GLASS, 0.72 - dy * 0.18 - dx * 0.10, x, y, 0.35);
        }
      }
    }

    // Subtle diagonal specular glass sheen gliding across the entire display glass
    const sweep = 20 + (t / 48) * 140;
    for (let y = IY0 + 1; y <= IY1 - 1; y++) {
      for (let x = IX0 + 1; x <= IX1 - 1; x++) {
        const i = y * N + x;
        if (!glassMask[i]) continue;
        const d = x + y * 0.75 - sweep - 40;
        if (d > -9 && d < 9 && ((x + y) & 1) === 0) {
          const b = 1 - Math.abs(d) / 9;
          if (b > 0.35) buf[i] = b > 0.72 ? R_GLASS[5] : R_GLASS[4];
        }
      }
    }

    // Faint rule-of-thirds crosshair guide dots inside the active frame
    for (let f of [1 / 3, 2 / 3]) {
      const gx = Math.round(x0 + (x1 - x0) * f);
      const gy = Math.round(y0 + (y1 - y0) * f);
      for (let y = y0 + 5; y <= y1 - 5; y += 6) putGlass(gx, y, R_GLASS[4]);
      for (let x = x0 + 5; x <= x1 - 5; x += 6) putGlass(x, gy, R_GLASS[4]);
    }

    // Crisp marching white dashed aspect-ratio rectangle (2px thick)
    const dashShift = Math.floor(t / 2);
    for (let x = x0; x <= x1; x++) {
      if (((x + dashShift) % 10) < 6) {
        putGlass(x, y0, R_DASH[3]); putGlass(x, y0 + 1, R_DASH[1]);
        putGlass(x, y1, R_DASH[3]); putGlass(x, y1 - 1, R_DASH[1]);
      }
    }
    for (let y = y0; y <= y1; y++) {
      if (((y + dashShift) % 10) < 6) {
        putGlass(x0, y, R_DASH[3]); putGlass(x0 + 1, y, R_DASH[1]);
        putGlass(x1, y, R_DASH[3]); putGlass(x1 - 1, y, R_DASH[1]);
      }
    }

    // Luminous cyan L-handle corner grip markers snapping smoothly to corners
    const drawGrip = (cx, cy, sx, sy) => {
      for (let k = 0; k < 10; k++) {
        for (let w = -1; w <= 2; w++) {
          putGlass(cx + sx * k, cy + sy * w, w >= 1 ? R_DASH[3] : w === 0 ? R_CYAN[3] : R_CYAN[1]);
          putGlass(cx + sx * w, cy + sy * k, w >= 1 ? R_DASH[3] : w === 0 ? R_CYAN[3] : R_CYAN[1]);
        }
      }
    };
    drawGrip(x0, y0, 1, 1);
    drawGrip(x1, y0, -1, 1);
    drawGrip(x0, y1, 1, -1);
    drawGrip(x1, y1, -1, -1);

    // Subtle animated center crosshair diamond
    const cr = 3 + Math.round(0.5 + 0.5 * Math.sin(ph * 2));
    for (let i = -cr; i <= cr; i++) {
      if (Math.abs(i) === 0 || Math.abs(i) >= 2) {
        putGlass(82 + i, 82, R_CYAN[3]);
        putGlass(82, 82 + i, R_CYAN[3]);
      }
    }
    putGlass(82, 82, R_DASH[3]);

    // Tiny opposing directional arrows inside outer margin showing horizontal/vertical toggle
    const arrowOff = Math.round(Math.sin(ph * 2) * 2);
    const drawMiniArrow = (ax, ay, dx, dy) => {
      putGlass(ax, ay, R_CYAN[3]);
      putGlass(ax - dx + dy, ay - dy + dx, R_CYAN[2]);
      putGlass(ax - dx - dy, ay - dy - dx, R_CYAN[2]);
    };
    drawMiniArrow(x0 - 6 - arrowOff, 82, -1, 0);
    drawMiniArrow(x1 + 6 + arrowOff, 82, 1, 0);
    if (smooth > 0.25) {
      drawMiniArrow(82, y0 - 5 - arrowOff, 0, -1);
      drawMiniArrow(82, y1 + 5 + arrowOff, 0, 1);
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return picture_frame_aspect_ui_hi;
},
function(){
const calligraphy_seal_carver_hi = (() => {
  // 赤い印石を彫る篆刻職人 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const baseBody = new Uint32Array(N * N);
  const benchBase = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(r, v, x, y, d = 0.42) {
    return r[clamp(Math.floor(v * r.length + (bd(x, y) - 0.5) * d), 0, r.length - 1)];
  }

  const R_HAIR = R("#1a1426", "#2b213b", "#403152", "#59466e", "#78628c", "#a38db8");
  const R_SKIN = R("#8f4b4a", "#bd6d60", "#de907a", "#f2b296", "#fccdb3", "#ffe4d4", "#fff2e8");
  const R_SHIRT = R("#6a738f", "#8f98b3", "#b8bfd4", "#d9deed", "#f2f4fa");
  const R_APRON = R("#16304d", "#21466b", "#30608a", "#457da8", "#659dc4", "#92c0de");
  const R_WOOD = R("#2d1814", "#47251b", "#663624", "#8a4b2f", "#ad633b", "#cc7e4d", "#e3a06a");
  const R_STONE = R("#4a1120", "#731b2b", "#a32837", "#cf3d44", "#ed605c", "#fa9082", "#ffc7b8");
  const R_BRASS = R("#5e3614", "#995c1c", "#d1902b", "#f7cb52", "#fff0a8");
  const R_STEEL = R("#383e54", "#66708a", "#9ca7bf", "#d6deed", "#f5f8ff");
  const OUT = hex("#1f1526");
  const GLASS = hex("#cce7ff");
  const DUST = hex("#fff5f2");

  function strokePart(dst, drawFn, outCol, thick = 1) {
    tmp.fill(0); mask.fill(0);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    const put = (x, y, c) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
      const i = y * N + x;
      tmp[i] = c; mask[i] = 1;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    };
    drawFn(put);
    if (x1 < x0) return;
    const bx0 = Math.max(3, x0 - thick), bx1 = Math.min(N - 4, x1 + thick);
    const by0 = Math.max(3, y0 - thick), by1 = Math.min(N - 4, y1 + thick);
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        if (mask[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (mask[i - k] || mask[i + k] || mask[i - k * N] || mask[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = outCol;
      }
    }
  }

  // 1) Torso: cream linen shirt sleeves + indigo-blue craftsman apron
  strokePart(baseBody, (put) => {
    for (let y = 80; y <= 118; y++) {
      const k = (y - 80) / 38;
      const hw = 28 + k * 14;
      for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
        const ux = (x - 82) / hw;
        const isApron = Math.abs(ux) < 0.62 && y > 82;
        if (isApron) {
          const fold = Math.sin(ux * 10) * 0.06;
          const weave = ((x + y) & 1) ? 0.03 : -0.02;
          let l = 0.52 - ux * 0.16 - k * 0.12 + fold + weave;
          if (y < 88) l -= 0.16; // chin shadow
          put(x, y, pick(R_APRON, l, x, y, 0.42));
        } else {
          // Cream shirt sleeves with soft fabric folds
          let l = 0.68 - Math.abs(ux) * 0.28 - (ux > 0 ? 0.10 : 0) + Math.sin(y * 0.35) * 0.04;
          if (y < 87) l -= 0.18;
          put(x, y, pick(R_SHIRT, l, x, y, 0.40));
        }
      }
    }
    // Apron neck straps & brass rivets
    for (const sx of [61, 103]) {
      for (let y = 80; y <= 88; y++) put(sx, y, R_APRON[4]);
      put(sx, 87, R_BRASS[3]);
    }
  }, OUT, 2);

  // 2) Ears + Warm head silhouette + subtle blush & neck shadow
  strokePart(baseBody, (put) => {
    // Ears
    for (const side of [-1, 1]) {
      for (let y = 55; y <= 67; y++)
        for (let x = 82 + side * 29; x <= 82 + side * 34; x++) {
          const ex = side === -1 ? 50 : 114;
          const d = Math.hypot((x - ex) / 4.2, (y - 61) / 5.5);
          if (d <= 1) put(x, y, pick(R_SKIN, 0.56 - (x - ex) * 0.05 * side - (y - 61) * 0.04, x, y, 0.35));
        }
    }
    // Neck
    for (let y = 78; y <= 86; y++)
      for (let x = 74; x <= 90; x++)
        put(x, y, pick(R_SKIN, 0.32 + (86 - y) * 0.02, x, y, 0.3));
    // Face oval (x=52..112, y=28..84)
    for (let y = 28; y <= 85; y++) {
      for (let x = 51; x <= 113; x++) {
        const u = (x - 82) / 30, v = (y - 57) / 27;
        const jaw = v > 0.2 ? 1.0 - (v - 0.2) * 0.14 : 1.0;
        const d = Math.hypot(u / jaw, v);
        if (d > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - d * d));
        let l = 0.34 + 0.62 * Math.max(0, -0.35 * u - 0.32 * v + 0.80 * z);
        // Subtle rosy cheek warmth
        const ch = Math.min(Math.hypot((x - 63) / 6.5, (y - 68) / 4.5), Math.hypot((x - 101) / 6.5, (y - 68) / 4.5));
        if (ch < 1 && d < 0.92) l -= (1 - ch) * 0.16;
        // Soft eyebrow & hair bangs shadow along forehead
        if (y < 46) l -= (46 - y) / 14 * 0.22;
        put(x, y, pick(R_SKIN, l, x, y, 0.42));
      }
    }
    // Tiny warm nose & calm focused smile
    for (let y = 62; y <= 65; y++) put(82, y, R_SKIN[1]);
    put(83, 64, R_SKIN[5]);
    for (let x = 78; x <= 86; x++) {
      const my = 72 + (Math.abs(x - 82) > 2 ? -0.5 : 0);
      put(x, my, R_SKIN[0]);
    }
  }, OUT, 2);

  // 3) Neat dark hair with painterly curved strand highlights & bangs
  strokePart(baseBody, (put) => {
    for (let y = 18; y <= 60; y++) {
      for (let x = 47; x <= 117; x++) {
        const u = (x - 82) / 34, v = (y - 42) / 23;
        if (u * u + v * v > 1) continue;
        // Leave face cutout below swooping calm bangs
        const bangEdge = 45 + Math.sin(u * 3.8 + 0.5) * 4.5 - Math.abs(u) * 3.5;
        if (y > bangEdge && Math.abs(u) < 0.80) continue;
        if (y > 54 && Math.abs(u) < 0.84) continue;
        // Curved hair strand striations & crown halo highlight
        const strand = Math.sin((u * 14 + v * 4) * 1.1) * 0.08;
        const halo = Math.exp(-Math.pow((v + 0.36) * 3.8, 2)) * 0.28;
        let l = 0.28 + halo + strand - u * 0.14 - (y > 46 ? 0.12 : 0);
        put(x, y, pick(R_HAIR, l, x, y, 0.42));
      }
    }
  }, OUT, 2);

  // 4) Round warm tortoiseshell craftsman glasses + calm dark eyes looking down at seal stone
  const GLASS_RIM = hex("#3b232a");
  for (const cx of [69, 95]) {
    for (let y = 50; y <= 66; y++) {
      for (let x = cx - 9; x <= cx + 9; x++) {
        const dx = x - cx, dy = y - 58;
        const d = Math.hypot(dx, dy);
        if (d <= 8.4 && d >= 6.7) {
          baseBody[y * N + x] = GLASS_RIM;
        } else if (d < 6.7) {
          if (Math.hypot(dx, dy - 1.5) <= 2.4) {
            baseBody[y * N + x] = OUT;
          } else if (dx === -1 && dy === 0) {
            baseBody[y * N + x] = R_SHIRT[4];
          } else if (dx + dy * 0.9 > -5.5 && dx + dy * 0.9 < -3.2 && dy < 0) {
            baseBody[y * N + x] = GLASS;
          }
        }
      }
    }
    baseBody[52 * N + (cx - 6)] = R_HAIR[5];
  }
  for (let x = 77; x <= 87; x++) baseBody[57 * N + x] = GLASS_RIM;

  // 5) Bake rich figured walnut carving workbench across lower foreground (x=18..146, y=114..145)
  strokePart(benchBase, (put) => {
    for (let y = 115; y <= 144; y++) {
      for (let x = 18; x <= 146; x++) {
        const isTop = y <= 122;
        const gWarp = sn(x * 0.05, y * 0.25);
        const grain = Math.sin((y * (isTop ? 0.8 : 0.55) + gWarp * 3.0) * Math.PI) * 0.07;
        let l = isTop ? 0.78 - (y - 115) * 0.03 + grain : 0.50 - (y - 122) / 28 * 0.30 + grain;
        if (y === 123) l += 0.14; // sharp lit front bevel lip
        if (x < 24 || x > 140) l -= 0.14;
        if (y > 140) l -= 0.16;
        // Soft bench AO shadow under craftsman hands & red seal base
        if (isTop && Math.abs(x - 82) < 28) l -= (1 - Math.abs(x - 82) / 28) * 0.20;
        put(x, y, pick(R_WOOD, l, x, y, 0.44));
      }
    }
  }, OUT, 2);

  function drawDynamicHandsAndSeal(dyKnife, dxKnife, stoneTilt) {
    // Red seal stone pedestal held steady in center-left (resting on wooden bench)
    strokePart(buf, (put) => {
      for (let y = 89; y <= 116; y++) {
        for (let x = 67; x <= 90; x++) {
          const sx = x + Math.round((y - 102) * stoneTilt * 0.05);
          const ux = (sx - 78.5) / 11.5;
          const isTop = y <= 94;
          const mottle = (sn(sx * 0.25, y * 0.25) - 0.5) * 0.24;
          let l = isTop ? 0.78 + mottle : (sx < 79 ? 0.62 : 0.34) - (y - 94) * 0.008 + mottle;
          // Polished translucent bloodstone vertical specular band
          if (!isTop && ux > -0.68 && ux < -0.25) l += 0.18;
          // Engraved white carved seal rim detail at base
          if (y === 113 || y === 114) {
            if (((sx) % 3) !== 0) l = 0.85;
          }
          put(sx, y, pick(R_STONE, l, sx, y, 0.42));
        }
      }
      // Small carved finial lion/cloud cap atop red seal stone
      for (let y = 84; y <= 89; y++)
        for (let x = 73; x <= 84; x++) {
          const u = (x - 78.5) / 5.5, v = (y - 87) / 3.5;
          if (u * u + v * v <= 1) put(x, y, pick(R_STONE, 0.68 - v * 0.24 - u * 0.16, x, y, 0.35));
        }
    }, OUT, 1);

    // Left steadying hand wrapping side of red seal stone
    strokePart(buf, (put) => {
      for (let y = 96; y <= 113; y++) {
        for (let x = 58; x <= 71; x++) {
          const u = (x - 64.5) / 6.5, v = (y - 104.5) / 8.5;
          if (u * u + v * v > 1.05) continue;
          const finger = Math.sin((y - 96) * 1.45) * 0.08;
          let l = 0.64 - u * 0.18 - v * 0.12 + finger;
          put(x, y, pick(R_SKIN, l, x, y, 0.38));
        }
      }
    }, OUT, 1);

    // Engraving knife angled into the red seal stone + brass ferrule + dark handle
    strokePart(buf, (put) => {
      const tipX = 83 + dxKnife, tipY = 93 + dyKnife;
      for (let s = 0; s <= 26; s++) {
        const px = tipX + s * 0.92;
        const py = tipY - s * 0.56;
        const hw = s < 7 ? 1.8 : s < 11 ? 2.6 : 3.2;
        for (let d = -hw; d <= hw; d++) {
          const x = px + d * 0.52, y = py + d * 0.85;
          const u = d / hw;
          if (s < 7) put(x, y, pick(R_STEEL, 0.78 - u * 0.28, Math.round(x), Math.round(y), 0.25));
          else if (s < 11) put(x, y, pick(R_BRASS, 0.76 - u * 0.30, Math.round(x), Math.round(y), 0.25));
          else put(x, y, pick(R_WOOD, 0.62 - u * 0.26, Math.round(x), Math.round(y), 0.35));
        }
      }
    }, OUT, 1);

    // Right deft carving hand gripping the seal knife
    strokePart(buf, (put) => {
      const hx = 100 + dxKnife, hy = 98 + dyKnife;
      for (let y = Math.floor(hy - 8); y <= Math.ceil(hy + 9); y++) {
        for (let x = Math.floor(hx - 7); x <= Math.ceil(hx + 8); x++) {
          const u = (x - hx) / 7.5, v = (y - hy) / 8.5;
          if (u * u + v * v > 1) continue;
          const z = Math.sqrt(1 - u * u - v * v);
          put(x, y, pick(R_SKIN, 0.32 + 0.58 * z - 0.16 * u - 0.18 * v, x, y, 0.38));
        }
      }
    }, OUT, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    buf.set(baseBody);

    // Gentle rhythmic carving motion (3 taps per loop!)
    const tap = Math.sin(ph * 3);
    const dyKnife = Math.round(tap * 2.4);
    const dxKnife = Math.round(Math.cos(ph * 3) * 1.4);

    // Dynamic hands, red seal stone & carving knife
    drawDynamicHandsAndSeal(dyKnife, dxKnife, Math.sin(ph) * 0.3);

    // Composite foreground walnut workbench cleanly over lower wrists & stone base
    for (let y = 112; y < N; y++) {
      const row = y * N;
      for (let x = 14; x < N - 14; x++) {
        if (benchBase[row + x]) buf[row + x] = benchBase[row + x];
      }
    }

    // Little red stone chip resting on the bench next to seal stone
    buf[119 * N + 61] = R_STONE[4]; buf[119 * N + 62] = R_STONE[5];
    buf[120 * N + 96] = R_STONE[4]; buf[120 * N + 97] = R_STONE[3];

    // Tiny white stone dust flecks drifting up rhythmically with each carve stroke
    for (let i = 0; i < 6; i++) {
      const dp = ((t / 48) * 3 + i * 0.167) % 1;
      const x = Math.round(80 + Math.sin(dp * Math.PI * 2 + i * 1.7) * (6 + i * 1.6) + (i - 2.5) * 3);
      const y = Math.round(92 - dp * 22);
      if (y > 68 && y < 96 && x > 62 && x < 106) {
        buf[y * N + x] = DUST;
        if (dp < 0.45 && i % 2 === 0) buf[y * N + x + 1] = R_STONE[6];
      }
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return calligraphy_seal_carver_hi;
},
function(){
const foxglove_bell_spire_hi = (() => {
  // 紫の釣鐘花が連なるジギタリス 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, d = 0.42) {
    return r[clamp(Math.floor(v * r.length + (bd(x, y) - 0.5) * d), 0, r.length - 1)];
  }

  const R_STEM = R("#1a3822", "#26522e", "#36733b", "#4c9648", "#6fb85c", "#9bd676", "#caf09e");
  const R_BELL = R("#3d1330", "#611c48", "#8a2963", "#b33b7e", "#d4559a", "#eb7ab5", "#f8a8d0", "#ffd1e7");
  const R_THROAT = R("#4d1438", "#852f61", "#bf7ea1", "#ebd2df", "#fcf2f7");
  const OUT_PL = hex("#260f24");
  const OUT_GR = hex("#162c1c");
  const SPOT = hex("#45102b");

  // Bell definitions arranged cleanly from tall apex down to broad lower tier
  const bells = [
    // {y, side, scale, tier, angle}
    { y: 28, side: -1, sc: 0.58, tier: 0, ang: -0.45 },
    { y: 31, side: 1, sc: 0.60, tier: 0, ang: 0.45 },
    { y: 44, side: -1, sc: 0.72, tier: 1, ang: -0.52 },
    { y: 47, side: 1, sc: 0.74, tier: 1, ang: 0.52 },
    { y: 49, side: 0, sc: 0.70, tier: 1, ang: 0.04 },
    { y: 65, side: -1, sc: 0.85, tier: 2, ang: -0.56 },
    { y: 67, side: 1, sc: 0.85, tier: 2, ang: 0.56 },
    { y: 71, side: 0, sc: 0.82, tier: 2, ang: -0.05 },
    { y: 88, side: -1, sc: 0.96, tier: 3, ang: -0.58 },
    { y: 90, side: 1, sc: 0.96, tier: 3, ang: 0.58 },
    { y: 94, side: 0, sc: 0.93, tier: 3, ang: 0.06 },
    { y: 112, side: -1, sc: 1.06, tier: 4, ang: -0.60 },
    { y: 113, side: 1, sc: 1.05, tier: 4, ang: 0.60 },
    { y: 118, side: 0, sc: 1.04, tier: 4, ang: -0.02 }
  ];

  function strokePart(dst, drawFn, outCol, thick = 1) {
    tmp.fill(0); mask.fill(0);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    const put = (x, y, c) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
      const i = y * N + x;
      tmp[i] = c; mask[i] = 1;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    };
    drawFn(put);
    if (x1 < x0) return;
    const bx0 = Math.max(3, x0 - thick), bx1 = Math.min(N - 4, x1 + thick);
    const by0 = Math.max(3, y0 - thick), by1 = Math.min(N - 4, y1 + thick);
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        if (mask[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (mask[i - k] || mask[i + k] || mask[i - k * N] || mask[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = outCol;
      }
    }
  }

  function stemX(y, ph) {
    const k = clamp((144 - y) / 126, 0, 1);
    return 82 + Math.sin(ph - k * 2.1) * (k * k * 5.2);
  }

  function drawLeaf(put, bx, by, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const steps = Math.ceil(len * 1.4);
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const hw = Math.sin(Math.pow(k, 0.72) * Math.PI) * wid;
      for (let d = -Math.ceil(hw); d <= Math.ceil(hw); d++) {
        const x = bx + k * len * ca - d * sa;
        const y = by + k * len * sa + d * ca;
        const u = Math.abs(d) / Math.max(1, hw);
        const vein = Math.abs(d) < 1.1 ? 0.22 : (Math.sin((k * 10 - u * 4) * Math.PI) > 0.7 ? -0.10 : 0);
        let l = 0.56 - u * 0.24 - k * 0.10 + (d < 0 ? 0.14 : -0.10) + vein;
        put(x, y, pick(R_STEM, l, Math.round(x), Math.round(y), 0.40));
      }
    }
  }

  function drawBell(cx, cy, ang, sc, isFront) {
    const L = 21 * sc, W = 12.5 * sc;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Notice: ang=0 hangs straight down (+Y). side=-1 leans down-left, side=+1 down-right.
    strokePart(buf, (put) => {
      // Green calyx cap at top attachment of bell
      for (let s = -4 * sc; s <= 4 * sc; s++) {
        const k = (s + 4 * sc) / (8 * sc);
        const hw = (2.8 + k * 4.5) * sc;
        for (let d = -Math.ceil(hw); d <= Math.ceil(hw); d++) {
          const x = cx - sa * s + ca * d;
          const y = cy + ca * s + sa * d;
          put(x, y, pick(R_STEM, 0.55 - d / Math.max(1, hw) * 0.25, Math.round(x), Math.round(y), 0.35));
        }
      }
      // Sculpted drooping tubular bell body
      for (let s = 0; s <= L; s++) {
        const k = s / L;
        // Classic foxglove swell tapering out into flared scalloped lower lip
        const flare = k > 0.78 ? Math.pow((k - 0.78) / 0.22, 1.3) * 2.2 : 0;
        const hw = (3.4 + Math.sin(Math.pow(k, 0.72) * Math.PI * 0.78) * (W - 3.6) + flare) * 1.0;
        for (let d = -Math.ceil(hw); d <= Math.ceil(hw); d++) {
          const u = d / Math.max(1, hw);
          const x = cx - sa * s + ca * d;
          const y = cy + ca * s + sa * d;
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          // Vertical velvet petal ribs
          const rib = Math.cos(u * Math.PI * 3.0) * 0.08;
          let l = (isFront ? 0.32 : 0.22) + 0.64 * z - 0.20 * u + rib - (k < 0.2 ? 0.14 : 0);
          if (k > 0.85) l += 0.12; // pale flared petal rim
          put(x, y, pick(R_BELL, l, Math.round(x), Math.round(y), 0.42));
        }
      }
      // Open bell throat visible at bottom lip revealing pale cream interior & signature dark plum spots!
      const ox = cx - sa * (L - 1.5), oy = cy + ca * (L - 1.5);
      const rx = W * 0.82, ry = 5.4 * sc;
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const u = dx / rx, v = dy / ry;
          if (u * u + v * v > 1) continue;
          const px = Math.round(ox + dx * ca - dy * sa);
          const py = Math.round(oy + dx * sa + dy * ca);
          // Cream-pink pale lower throat lip fading deep plum upward inside the bell
          let l = 0.72 + v * 0.22 - Math.abs(u) * 0.26;
          if (v < -0.15) l -= 0.42;
          // Crisp spotted foxglove throat freckles!
          const isSpot = (Math.abs(u - 0.28) < 0.11 && Math.abs(v - 0.15) < 0.16) ||
            (Math.abs(u + 0.28) < 0.11 && Math.abs(v - 0.18) < 0.16) ||
            (Math.abs(u) < 0.10 && Math.abs(v - 0.36) < 0.15) ||
            (Math.abs(u - 0.48) < 0.09 && Math.abs(v - 0.32) < 0.14) ||
            (Math.abs(u + 0.48) < 0.09 && Math.abs(v - 0.30) < 0.14) ||
            (Math.abs(u - 0.14) < 0.08 && Math.abs(v + 0.04) < 0.12) ||
            (Math.abs(u + 0.14) < 0.08 && Math.abs(v - 0.04) < 0.12);
          put(px, py, isSpot && sc >= 0.72 ? SPOT : pick(R_THROAT, l, px, py, 0.32));
        }
      }
    }, OUT_PL, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    buf.fill(0);

    // 1) Broad lush basal leaves fanning from foot of spire
    const swayLeaf = Math.sin(ph - 0.4) * 0.04;
    strokePart(buf, (put) => {
      drawLeaf(put, 82, 138, Math.PI + 0.14 + swayLeaf, 40, 12);
      drawLeaf(put, 82, 138, -0.14 + swayLeaf, 40, 12);
      drawLeaf(put, 82, 140, Math.PI - 0.16 - swayLeaf, 31, 9.5);
      drawLeaf(put, 82, 140, 0.16 - swayLeaf, 31, 9.5);
      drawLeaf(put, 82, 129, Math.PI + 0.45 + swayLeaf, 25, 7.5);
      drawLeaf(put, 82, 129, -0.45 + swayLeaf, 25, 7.5);
    }, OUT_GR, 2);

    // 2) Graceful straight green spire stem with delicate upper buds
    strokePart(buf, (put) => {
      for (let y = 18; y <= 146; y++) {
        const k = (y - 18) / 128;
        const hw = 2.0 + k * 3.8;
        const cx = stemX(y, ph);
        for (let d = -Math.ceil(hw); d <= Math.ceil(hw); d++) {
          const u = d / hw;
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          put(cx + d, y, pick(R_STEM, 0.25 + 0.62 * z - 0.22 * u, Math.round(cx + d), y, 0.36));
        }
      }
      // Small unopened green apex buds crowning the spire
      for (const [bx, by, br] of [[0, 18, 3.6], [-4, 22, 3.2], [4, 23, 3.2]]) {
        const sx = stemX(by, ph) + bx;
        for (let dy = -4; dy <= 4; dy++)
          for (let dx = -4; dx <= 4; dx++)
            if (Math.hypot(dx, dy * 0.85) <= br) {
              put(sx + dx, by + dy, pick(R_STEM, 0.68 - dy * 0.08 - dx * 0.06, Math.round(sx + dx), by + dy, 0.3));
            }
      }
    }, OUT_GR, 1);

    // 3) Side bell clusters drawn behind central front bells
    for (const b of bells) {
      if (b.side === 0) continue;
      const sx = stemX(b.y, ph) + b.side * (6.5 + b.tier * 2.2);
      const wave = Math.sin(ph - (1 - b.y / 140) * 3.8) * 0.14;
      drawBell(sx, b.y, b.ang + wave, b.sc, false);
    }
    // 4) Central foreground bell blossoms cascading down the stem
    for (const b of bells) {
      if (b.side !== 0) continue;
      const sx = stemX(b.y, ph);
      const wave = Math.sin(ph - (1 - b.y / 140) * 3.8 + 0.5) * 0.10;
      drawBell(sx, b.y, b.ang + wave, b.sc, true);
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return foxglove_bell_spire_hi;
},
function(){
const callus_palm_lifeline_hi = (() => {
  // 手相が刻まれた手のひら 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const basePalm = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, d = 0.42) {
    return r[clamp(Math.floor(v * r.length + (bd(x, y) - 0.5) * d), 0, r.length - 1)];
  }

  const R_SKIN = R("#6e3335", "#944943", "#b86354", "#d6826c", "#eaa288", "#f7bfa4", "#ffd9c2", "#ffede0");
  const R_CREASE = R("#5e282d", "#873e3b", "#b05a4d");
  const R_GOLD = R("#8f4b14", "#cc7f1f", "#f2b838", "#ffe066", "#fff4b3", "#fffdf0");
  const OUT_DARK = hex("#381924");
  const OUT_LIT = hex("#6e3335");

  function capsuleDist(px, py, ax, ay, bx, by, ra, rb) {
    const vx = bx - ax, vy = by - ay;
    const len2 = vx * vx + vy * vy || 1;
    const t = clamp(((px - ax) * vx + (py - ay) * vy) / len2, 0, 1);
    const cx = ax + vx * t, cy = ay + vy * t;
    const r = ra + (rb - ra) * t;
    return [Math.hypot(px - cx, py - cy) - r, Math.hypot(px - cx, py - cy) / r, t];
  }

  function strokePart(dst, drawFn, outCol, thick = 1) {
    tmp.fill(0); mask.fill(0);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    const put = (x, y, c) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
      const i = y * N + x;
      tmp[i] = c; mask[i] = 1;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    };
    drawFn(put);
    if (x1 < x0) return;
    const bx0 = Math.max(3, x0 - thick), bx1 = Math.min(N - 4, x1 + thick);
    const by0 = Math.max(3, y0 - thick), by1 = Math.min(N - 4, y1 + thick);
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        if (mask[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (mask[i - k] || mask[i + k] || mask[i - k * N] || mask[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = outCol;
      }
    }
  }

  // Static four upper fingers + fleshy sculpted palm + wrist (matching 16bit_b2.png open palm!)
  const fingers = [
    // index, middle, ring, pinky
    { ax: 67, ay: 74, bx: 61, by: 27, ra: 9.2, rb: 7.4 },
    { ax: 83, ay: 70, bx: 84, by: 19, ra: 9.8, rb: 7.6 },
    { ax: 99, ay: 74, bx: 106, by: 26, ra: 9.0, rb: 7.1 },
    { ax: 112, ay: 85, bx: 125, by: 45, ra: 7.8, rb: 6.1 }
  ];

  // Bake static base hand (4 fingers + palm + wrist) ONCE in ~5ms for ultra-fast init!
  const staticHand = new Uint32Array(N * N);
  const staticMask = new Uint8Array(N * N);
  {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 10; y <= 152; y++) {
      for (let x = 24; x <= 140; x++) {
        let bestD = 999, bestU = 1, kind = 0, fT = 0;
        const wD = capsuleDist(x, y, 86, 144, 86, 120, 21, 23);
        if (wD[0] < bestD) { bestD = wD[0]; bestU = wD[1]; kind = 1; }
        const pu = (x - 87) / 31.5, pv = (y - 99) / 28.5;
        const pDist = (Math.hypot(pu, pv) - 1.0) * 29;
        if (pDist < bestD) { bestD = pDist; bestU = Math.hypot(pu, pv); kind = 2; }
        for (let fi = 0; fi < fingers.length; fi++) {
          const f = fingers[fi];
          const fd = capsuleDist(x, y, f.ax, f.ay, f.bx, f.by, f.ra, f.rb);
          if (fd[0] < bestD) { bestD = fd[0]; bestU = fd[1]; kind = 3; fT = fd[2]; }
        }
        if (bestD > 0) continue;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(1, bestU * bestU * 0.85)));
        let l = 0.28 + 0.62 * z - (x - 84) / 110 - (y - 80) / 180;
        if (kind === 2 || kind === 1) {
          const thenar = Math.exp(-((x - 71) ** 2 / 220 + (y - 107) ** 2 / 220));
          const hypo = Math.exp(-((x - 105) ** 2 / 180 + (y - 108) ** 2 / 240));
          const hollow = Math.exp(-((x - 87) ** 2 / 260 + (y - 95) ** 2 / 220));
          l += thenar * 0.16 + hypo * 0.08 - hollow * 0.14;
          if (y > 128 && y < 133) l -= 0.12;
          if (y > 136 && y < 138) l -= 0.10;
        }
        if (kind === 3) {
          if (Math.abs(fT - 0.34) < 0.045 || Math.abs(fT - 0.67) < 0.045) {
            if (bestU < 0.65) l -= 0.14;
          }
          if (fT > 0.82 && bestU < 0.72) l += 0.10;
        }
        if (y >= 76 && y <= 84 && x >= 68 && x <= 108 && ((x - 68) % 15 < 8)) l += 0.06;
        const i = y * N + x;
        tmp[i] = pick(R_SKIN, l, x, y, 0.44);
        staticMask[i] = 1;
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    const bx0 = Math.max(3, x0 - 2), bx1 = Math.min(N - 4, x1 + 2);
    const by0 = Math.max(3, y0 - 2), by1 = Math.min(N - 4, y1 + 2);
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        if (staticMask[i]) { staticHand[i] = tmp[i]; continue; }
        if (staticMask[i - 1] || staticMask[i + 1] || staticMask[i - N] || staticMask[i + N]) {
          staticHand[i] = (y > 95 || x > 98) ? OUT_DARK : OUT_LIT;
        }
      }
    }
  }
  const heartLine = [[113, 86], [102, 85], [89, 83], [75, 79], [66, 75]];
  const headLine = [[66, 88], [78, 90], [92, 95], [105, 102], [112, 106]];
  const lifeLine = [[65, 89], [73, 98], [77, 110], [77, 122], [75, 130]];
  const fateLine = [[90, 128], [89, 114], [87, 100], [85, 85]];

  function drawCurveLine(pts, glowPos, width) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const steps = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) * 1.6));
      for (let s = 0; s <= steps; s++) {
        const k = (i + s / steps) / (pts.length - 1);
        const x = Math.round(ax + (bx - ax) * s / steps);
        const y = Math.round(ay + (by - ay) * s / steps);
        const dGlow = Math.abs(k - glowPos);
        const g = clamp(1 - dGlow / 0.24, 0, 1);
        if (y + 1 < N - 4) buf[(y + 1) * N + x] = R_CREASE[1];
        const col = g > 0.65 ? R_GOLD[5] : g > 0.35 ? R_GOLD[4] : g > 0.12 ? R_GOLD[3] : R_GOLD[2];
        buf[y * N + x] = col;
        if (width >= 2 && x + 1 < N - 4) buf[y * N + x + 1] = g > 0.5 ? R_GOLD[4] : R_GOLD[1];
        if (g > 0.72 && (s & 1) === 0) buf[(y - 1) * N + x] = R_GOLD[3];
      }
    }
  }

  function drawSparkle(cx, cy, r) {
    const ri = Math.round(r);
    if (ri < 1) return;
    cx = Math.round(cx); cy = Math.round(cy);
    for (let i = -ri; i <= ri; i++) {
      buf[cy * N + cx + i] = Math.abs(i) < ri * 0.4 ? R_GOLD[5] : R_GOLD[3];
      buf[(cy + i) * N + cx] = Math.abs(i) < ri * 0.4 ? R_GOLD[5] : R_GOLD[3];
    }
    if (ri >= 3) {
      buf[(cy - 1) * N + cx - 1] = R_GOLD[4]; buf[(cy - 1) * N + cx + 1] = R_GOLD[4];
      buf[(cy + 1) * N + cx - 1] = R_GOLD[4]; buf[(cy + 1) * N + cx + 1] = R_GOLD[4];
    }
  }

  // Draw swaying thumb only inside its small local box (~2,400 px -> <0.1ms per frame!)
  function drawDynamicThumb(ang) {
    const thx = 54 - Math.cos(ang) * 20;
    const thy = 97 - Math.sin(ang) * 29;
    for (let y = 60; y <= 128; y++) {
      const row = y * N;
      for (let x = 22; x <= 74; x++) {
        const td = capsuleDist(x, y, 59, 114, thx, thy, 11.2, 8.2);
        if (td[0] <= 0) {
          const z = Math.sqrt(Math.max(0, 1 - Math.min(1, td[1] * td[1] * 0.85)));
          let l = 0.28 + 0.62 * z - (x - 84) / 110 - (y - 80) / 180;
          if (Math.abs(td[2] - 0.48) < 0.05 && td[1] < 0.65) l -= 0.14;
          if (td[2] > 0.82 && td[1] < 0.72) l += 0.10;
          // Soft blend into thenar palm base (only overwrite outer outline/bg)
          const i = row + x;
          if (!staticMask[i] || td[2] > 0.18 || (x < 57 && y < 109)) {
            buf[i] = pick(R_SKIN, l, x, y, 0.44);
          }
        } else if (td[0] <= 1.55 && !staticMask[row + x]) {
          buf[row + x] = y > 96 ? OUT_DARK : OUT_LIT;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48;
    buf.set(staticHand);
    drawDynamicThumb(0.72 + Math.sin(ph * Math.PI * 2) * 0.14);

    // Subtle dark crease lines separating the finger webs at base
    for (const [fx, fy] of [[74, 71], [91, 70], [107, 75]]) {
      for (let k = 0; k < 10; k++) buf[(fy + k) * N + fx] = OUT_LIT;
    }

    const g1 = (ph * 1.4) % 1.2;
    const g2 = ((ph + 0.33) * 1.4) % 1.2;
    const g3 = ((ph + 0.66) * 1.4) % 1.2;
    drawCurveLine(lifeLine, g1, 2);
    drawCurveLine(heartLine, g2, 2);
    drawCurveLine(headLine, g3, 1);
    drawCurveLine(fateLine, (ph * 1.2 + 0.15) % 1.1, 1);

    const s1 = Math.sin(ph * Math.PI * 2);
    const s2 = Math.sin(ph * Math.PI * 2 + 2.1);
    if (s1 > 0.15) drawSparkle(74, 96, 1.5 + s1 * 4.5);
    if (s2 > 0.15) drawSparkle(93, 93, 1.5 + s2 * 4.0);
    if (Math.cos(ph * Math.PI * 2) > 0.3) drawSparkle(86, 114, 1 + Math.cos(ph * Math.PI * 2) * 3.5);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return callus_palm_lifeline_hi;
},
function(){
const bamboo_leaf_zongzi_hi = (() => {
  // 笹の葉で包んだ三角の中華ちまき 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const baseZongzi = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(r, v, x, y, d = 0.42) {
    return r[clamp(Math.floor(v * r.length + (bd(x, y) - 0.5) * d), 0, r.length - 1)];
  }

  const R_LEAF = R("#11261e", "#193a27", "#245232", "#346e3c", "#498c46", "#66ab54", "#8ac968", "#b5e084", "#dbf2ab");
  const R_RED = R("#3d0f1e", "#631828", "#8f2433", "#ba353e", "#de5250", "#f57c70", "#ffb09f");
  const R_STEAM = R("#adb8cc", "#cfd7e6", "#eaeef5", "#fcfdfe");
  const OUT_GR = hex("#10211c");
  const OUT_RD = hex("#360f1a");

  function inTri(px, py, a, b, c) {
    const d1 = (px - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (py - b[1]);
    const d2 = (px - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (py - c[1]);
    const d3 = (px - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (py - a[1]);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }

  function strokePart(dst, drawFn, outCol, thick = 1) {
    tmp.fill(0); mask.fill(0);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    const put = (x, y, c) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
      const i = y * N + x;
      tmp[i] = c; mask[i] = 1;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    };
    drawFn(put);
    if (x1 < x0) return;
    const bx0 = Math.max(3, x0 - thick), bx1 = Math.min(N - 4, x1 + thick);
    const by0 = Math.max(3, y0 - thick), by1 = Math.min(N - 4, y1 + thick);
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        if (mask[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (mask[i - k] || mask[i + k] || mask[i - k * N] || mask[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = outCol;
      }
    }
  }

  // Soft cast ellipse grounding shadow under the zongzi base
  for (let y = 132; y <= 146; y++) {
    for (let x = 28; x <= 136; x++) {
      const d = Math.hypot((x - 82) / 52, (y - 138) / 7);
      if (d < 1 && bd(x, y) > d * 0.8) baseZongzi[y * N + x] = R_LEAF[0];
    }
  }

  // 3D tetrahedral zongzi vertices: top apex, left base, front bottom center, right base
  const TOP = [82, 54], LEFT = [25, 128], FRONT = [84, 141], RIGHT = [139, 124];

  strokePart(baseZongzi, (put) => {
    for (let y = 52; y <= 142; y++) {
      for (let x = 22; x <= 142; x++) {
        const onLeft = inTri(x, y, TOP, LEFT, FRONT);
        const onRight = inTri(x, y, TOP, FRONT, RIGHT);
        if (!onLeft && !onRight) continue;
        // Organic puffy pillow curve along each triangular bamboo-wrapped facet
        const veinNoise = sn(x * 0.10, y * 0.10) * 0.08;
        if (onLeft) {
          // Parallel bamboo leaf striations angled toward lower-left
          const proj = (x - 82) * 0.48 + (y - 54) * 0.88;
          const cross = (x - 82) * 0.88 - (y - 54) * 0.48;
          const vein = Math.sin(cross * 0.82 + veinNoise * 4) * 0.065;
          const seamFold = Math.abs(cross + 16) < 1.8 || Math.abs(cross + 38) < 1.4;
          let l = 0.72 - proj * 0.0028 + vein + veinNoise;
          if (seamFold) l -= 0.16;
          // Edge highlight along ridge meeting front facet
          if (Math.abs(x - (82 + (y - 54) * 0.023)) < 3.5) l += 0.12;
          // Lower rim AO
          if (y > 128) l -= (y - 128) / 14 * 0.16;
          // Soft dark contact groove under red cords
          put(x, y, pick(R_LEAF, l, x, y, 0.44));
        } else {
          // Right facet cooled & deeper emerald shadow with crisp overlapping leaf fold
          const cross = (x - 82) * 0.84 + (y - 54) * 0.54;
          const vein = Math.sin(cross * 0.85 + veinNoise * 4) * 0.06;
          const overlap = Math.abs((y - 54) - (x - 82) * 0.92 - 14) < 2.2;
          let l = 0.42 - (x - 82) * 0.0022 + vein + veinNoise;
          if (overlap) l -= 0.22;
          if (y > 126) l -= 0.14;
          put(x, y, pick(R_LEAF, l, x, y, 0.44));
        }
      }
    }
    // Draw diagonal tucked bamboo leaf corner flap overlapping left ridge
    for (let y = 78; y <= 130; y++) {
      for (let x = 44; x <= 90; x++) {
        if (!inTri(x, y, [82, 54], [62, 114], [91, 108])) continue;
        const v = Math.sin(((x - 62) * 0.7 - (y - 114) * 0.4) * 0.9) * 0.05;
        let l = 0.74 - (y - 78) * 0.004 + v;
        if (Math.abs((y - 54) - (91 - x) * 0.0) < 0) l = 0;
        // Edge shadow along right/bottom lip of top flap
        if (y > 107 && x > 64) l -= 0.24;
        put(x, y, pick(R_LEAF, l, x, y, 0.40));
      }
    }
  }, OUT_GR, 2);

  // Braided crimson red twine tightly cinching the zongzi facets
  function drawCord(put, ax, ay, bx, by, thick = 2.4) {
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2);
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const cx = ax + (bx - ax) * k, cy = ay + (by - ay) * k;
      // Subtle parabolic bulge hugging pillowed zongzi surface
      for (let d = -Math.ceil(thick); d <= Math.ceil(thick); d++) {
        const u = d / thick;
        const braid = Math.sin(k * 36 + u * 2) * 0.12;
        const l = 0.48 + 0.36 * (1 - Math.abs(u)) - u * 0.14 + braid;
        const x = cx + d * 0.7, y = cy + d * 0.7;
        put(x, y, pick(R_RED, l, Math.round(x), Math.round(y), 0.35));
      }
    }
  }

  strokePart(baseZongzi, (put) => {
    // Upper wrap cord hugging left & right faces
    drawCord(put, 54, 91, 86, 114, 2.5);
    drawCord(put, 86, 114, 115, 92, 2.5);
    // Lower diagonal crossing cords
    drawCord(put, 39, 113, 86, 114, 2.4);
    drawCord(put, 86, 114, 126, 112, 2.3);
    // Vertical spine twine down from apex knot
    drawCord(put, 82, 62, 86, 114, 2.6);
    drawCord(put, 86, 114, 84, 140, 2.4);
    // Central knot ball
    for (let dy = -5; dy <= 5; dy++)
      for (let dx = -5; dx <= 5; dx++)
        if (dx * dx + dy * dy <= 24) {
          const z = Math.sqrt(Math.max(0, 1 - (dx * dx + dy * dy) / 25));
          put(86 + dx, 114 + dy, pick(R_RED, 0.30 + 0.62 * z - dx * 0.05 - dy * 0.05, 86 + dx, 114 + dy, 0.3));
        }
  }, OUT_RD, 1);

  function drawBowEnds(sway) {
    strokePart(buf, (put) => {
      // Left & right ribbon bow loops gently swaying
      for (const side of [-1, 1]) {
        for (let a = 0; a <= Math.PI * 2; a += 0.14) {
          const lx = 86 + side * (11 + Math.cos(a) * 10);
          const ly = 113 + Math.sin(a) * 5.2 + sway * side * 0.8;
          for (let d = -2; d <= 2; d++) {
            put(lx, ly + d * 0.7, pick(R_RED, 0.62 - d * 0.14 - side * 0.08, Math.round(lx), Math.round(ly + d * 0.7), 0.3));
          }
        }
      }
      // Two loose tail ribbons fluttering gently downward
      for (const side of [-1, 1]) {
        for (let s = 0; s <= 18; s++) {
          const k = s / 18;
          const x = 86 + side * (3 + k * 14) + sway * k * k * 2.2;
          const y = 116 + k * 16 + Math.sin(k * 3) * 1.5;
          for (let d = -1.6; d <= 1.6; d++) {
            put(x + d, y, pick(R_RED, 0.65 - Math.abs(d) * 0.18 - k * 0.12, Math.round(x + d), Math.round(y), 0.3));
          }
        }
      }
    }, OUT_RD, 1);
  }

  function drawSteamWisp(baseX, phOff, amp) {
    for (let s = 0; s <= 36; s++) {
      const k = s / 36; // 0 near apex .. 1 dissipated top
      const x = baseX + Math.sin(k * Math.PI * 2.4 - phOff) * amp;
      const y = 50 - k * 34;
      const hw = 1.6 + Math.sin(k * Math.PI) * 3.0;
      const fade = k < 0.2 ? (0.2 - k) * 3 : k > 0.65 ? (k - 0.65) / 0.35 * 0.85 : 0;
      for (let d = -Math.ceil(hw); d <= Math.ceil(hw); d++) {
        const px = Math.round(x + d), py = Math.round(y);
        if (px < 10 || px > N - 11 || py < 12 || py > 56) continue;
        if (fade > 0 && bd(px, py) < fade) continue;
        const l = 0.55 + (1 - Math.abs(d) / Math.max(1, hw)) * 0.42;
        buf[py * N + px] = pick(R_STEAM, l, px, py, 0.32);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    buf.set(baseZongzi);

    // Subtle rising warm white steam curls above the bamboo peak
    drawSteamWisp(62, ph + 0.0, 4.8);
    drawSteamWisp(82, ph + 2.1, 5.8);
    drawSteamWisp(102, ph + 4.2, 4.4);

    // Gently swaying braided red bow loops & tail ribbons
    drawBowEnds(Math.sin(ph) * 2.1);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_leaf_zongzi_hi;
}
]);
