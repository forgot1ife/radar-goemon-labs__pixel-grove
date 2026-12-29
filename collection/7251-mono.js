window.pixelBatch("7251-mono",[
function(){
const sumo_kesho_mawashi_mono = (() => {
  // 金刺繍の華やかな化粧まわし 12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || yi < 6 || xi > N - 7 || yi > N - 7 || !v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }

  function part(fn, edge = 2, thick = 2) {
    cur = temp;
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(6, bx0 - thick), xhi = Math.min(N - 7, bx1 + thick);
    const ylo = Math.max(6, by0 - thick), yhi = Math.min(N - 7, by1 + thick);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            hit = true; break;
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, 1); px(cx, cy + i, 1); }
      const k = Math.max(1, Math.floor(r * 0.35));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, 1);
    }, 2, 1);
  }

  function drawEmbroidery(f, cxShift) {
    const cx = 78 + cxShift, cy = 61;
    const gleamX = (f % 48) * 3.0 - 12;

    // Alternating bright white & shaded sun rays radiating behind rising sun
    for (let y = 39; y <= 82; y++) {
      for (let x = 42; x <= 114; x++) {
        const dx = x - cx, dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < 14 || dist > 35 || dy > 12) continue;
        const ang = Math.atan2(dy, dx);
        const ray = Math.floor(((ang + Math.PI) / Math.PI) * 11);
        if ((ray & 1) === 0 && dist < 31 - (ray % 3) * 1.2) {
          const hit = Math.abs(dx - (gleamX - 38)) < 4.5;
          px(x, y, hit || dist < 21 ? 1 : (bayer(x, y) < 0.22 ? 2 : 1));
        }
      }
    }

    // Main rising sun medallion (bold crisp white sun w/ engraved golden rim!)
    for (let y = cy - 16; y <= cy + 16; y++) {
      for (let x = cx - 16; x <= cx + 16; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > 14.8) continue;
        if (d > 12.6) px(x, y, 2);
        else if (d > 10.6 && dx + dy > 6) px(x, y, bayer(x, y) < 0.45 ? 2 : 1);
        else if (Math.abs((x - 42) + (y - 38) - gleamX) < 4.2) px(x, y, 1);
        else px(x, y, bayer(x, y) < 0.08 ? 2 : 1);
      }
    }

    // Stylized sweeping embroidered waves across lower half of apron!
    for (let x = 41; x <= 115; x++) {
      // Back wave ridge
      const w1 = 78 + Math.round(Math.sin((x - 39) * 0.16) * 5.2);
      for (let y = w1; y <= 96; y++) {
        const d = y - w1;
        if (d <= 2) px(x, y, 1);
        else if (d <= 4) px(x, y, (x % 3 === 0) ? 2 : 1);
        else if (d <= 6) px(x, y, 2);
        else px(x, y, bayer(x, y) < 0.72 ? 2 : 1);
      }
      // Front overlapping scalloped wave crest
      const w2 = 86 + Math.round(Math.sin((x - 27) * 0.19 + 1.2) * 4.6);
      for (let y = w2; y <= 96; y++) {
        const d = y - w2;
        if (d <= 2) px(x, y, 1);
        else if (d <= 4) px(x, y, bayer(x, y) < 0.28 ? 2 : 1);
        else if (d === 5) px(x, y, 2);
        else px(x, y, (x & 3) === 0 ? 1 : 2);
      }
    }

    // Curling stylized wave crests & spray specks
    const curls = [[51, 72], [54, 70], [58, 70], [60, 73], [105, 72], [102, 70], [98, 70], [96, 73]];
    for (const [qx, qy] of curls) {
      rect(qx - 1 + Math.round(cxShift), qy - 1, 3, 3, 1);
    }
    for (const [sx, sy] of [[48, 67], [64, 69], [92, 69], [108, 67]]) {
      rect(sx + Math.round(cxShift), sy, 2, 2, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ang = f * Math.PI * 2 / 48;
    main.fill(0);

    // 1. Thick curved ceremonial waistband / sash across top
    part(() => {
      for (let x = 20; x <= 135; x++) {
        const curve = Math.round(Math.abs(x - 77.5) * -0.05);
        const y0 = 24 + curve;
        const y1 = 39 + curve;
        for (let y = y0; y <= y1; y++) {
          const d = y - y0;
          if (d <= 2) px(x, y, 1);
          else if (d >= 12) px(x, y, 2);
          else {
            const twist = ((x < 48 || x > 107) && ((x + y) % 8 === 0));
            px(x, y, twist || bayer(x, y) < (0.48 + d * 0.03) ? 2 : 1);
          }
        }
      }
      // Embroidered waist trim band above apron
      rect(32, 35, 92, 4, (x, y, i, j) => (j <= 1 ? 1 : (i % 6 < 2 ? 1 : 2)));
    }, 2, 3);

    // 2. Main hanging apron panel (deep dark ultramarine silk!)
    part(() => {
      const swayPanel = Math.sin(ang) * 1.4;
      for (let y = 38; y <= 106; y++) {
        const t = (y - 38) / 68;
        const halfW = 41 + t * 5.2;
        const cx = 78 + swayPanel * t;
        const lx = Math.round(cx - halfW);
        const rx = Math.round(cx + halfW);
        for (let x = lx; x <= rx; x++) {
          const edgeL = x - lx;
          const edgeR = rx - x;
          const edgeB = 106 - y;
          const isGoldFrame = (edgeL <= 6 || edgeR <= 6 || edgeB <= 6);
          const isPipe = (edgeL === 7 || edgeR === 7 || edgeB === 7);

          if (isGoldFrame) {
            // Ornate beaded white/black brocade frame
            if (edgeL === 0 || edgeR === 0 || edgeB === 0) px(x, y, 2);
            else if (edgeL === 2 || edgeL === 3 || edgeB === 4 || edgeB === 5) {
              const bead = ((edgeL <= 3 || edgeR <= 3) ? (y % 8 === 0) : (x % 8 === 0));
              px(x, y, bead ? 2 : 1);
            } else if (edgeR <= 3 || edgeB <= 2) {
              px(x, y, bayer(x, y) < 0.62 ? 2 : 1);
            } else {
              px(x, y, bayer(x, y) < 0.25 ? 2 : 1);
            }
          } else if (isPipe) {
            px(x, y, 2);
          } else {
            // Rich deep ultramarine silk engraved with vertical folds & cross-hatching
            const fold = Math.sin((x - 42) * 0.19);
            let den = 0.72;
            if (fold > 0.55) den = 0.56;
            else if (fold < -0.55) den = 0.84;
            if (edgeR <= 10 || edgeB <= 10) den = 0.86;
            const hatch = ((y % 3 === 0) || ((x + y) % 5 === 0));
            px(x, y, (hatch && den > 0.6) || bayer(x, y) < den ? 2 : 1);
          }
        }
      }

      drawEmbroidery(f, swayPanel * 0.35);

      // Small corner braided tie cords
      for (const side of [-1, 1]) {
        const kx = 78 + side * 40;
        rect(kx - 1, 39, 3, 6, 1);
      }
    }, 2, 2);

    // 3. 13 long majestic swaying golden fringe tassels (`sagari`)!
    const count = 13;
    for (let i = 0; i < count; i++) {
      const bx = 39 + i * 6.4;
      const by = 106;
      const phase = ang - i * 0.24;
      const tipSway = Math.sin(phase) * 6.2 + Math.sin(ang * 2 - i * 0.4) * 1.4;
      const len = 26 + ((i & 1) === 0 ? 3 : 0);

      part(() => {
        rect(bx - 1, by - 1, 4, 3, 1);
        for (let k = 1; k <= len; k++) {
          const t = k / len;
          const dx = tipSway * t * t;
          const x = bx + dx;
          const y = by + k;
          const glint = Math.abs(Math.sin(ang - i * 0.5 + t * 2)) > 0.90;
          if (k <= 3) {
            px(x, y, 2); px(x + 1, y, 2); px(x + 2, y, 2);
          } else if (glint) {
            px(x, y, 1); px(x + 1, y, 1); px(x + 2, y, 1);
          } else if (k === len) {
            px(x, y, 2); px(x + 1, y, 2);
          } else {
            px(x, y, 1);
            px(x + 1, y, (k & 1) ? 1 : 2);
            px(x + 2, y, 2);
          }
        }
      }, 2, 1);
    }

    // Crisp shimmer sparkles across rising sun, wave, and fringe
    if (f >= 6 && f <= 14) sparkle(69, 50, [0, 2, 4, 6, 5, 3, 2, 1, 0][f - 6]);
    if (f >= 22 && f <= 30) sparkle(95, 82, [0, 2, 4, 5, 4, 2, 1, 1, 0][f - 22]);
    if (f >= 34 && f <= 42) sparkle(52 + Math.sin(ang) * 4, 122, [0, 2, 4, 5, 4, 2, 1, 0, 0][f - 34]);

    for (let i = 0; i < main.length; i++) {
      const v = main[i];
      screen[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sumo_kesho_mawashi_mono;
},
function(){
const bent_plywood_sheet_mono = (() => {
  // 美しく曲がる積層合板の波板 12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || yi < 6 || xi > N - 7 || yi > N - 7 || !v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }

  function part(fn, edge = 2, thick = 2) {
    cur = temp;
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(6, bx0 - thick), xhi = Math.min(N - 7, bx1 + thick);
    const ylo = Math.max(6, by0 - thick), yhi = Math.min(N - 7, by1 + thick);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            hit = true; break;
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Alternating veneer plies (1=bright birch white, 2=dark glue/walnut ply)
  const PLY_PATTERN = [1, 1, 2, 2, 1, 1, 2, 2, 2, 1, 1, 2, 2, 1, 1, 1];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = f * Math.PI * 2 / 48;
    main.fill(0);

    const amp = 23 + Math.sin(a) * 4.2;
    const tilt = Math.sin(a - 0.5) * 3.0;
    const sheenU = ((f % 48) / 48) * 1.48 - 0.24;

    const dxB = 29;
    const dyB = 36;
    const thick = 18;
    const spanX = 94;
    const xStart = 15;

    function waveY(u) {
      return 88 - Math.cos(u * Math.PI * 1.65 - 0.15) * amp * 0.5 - Math.sin(u * Math.PI * 2) * amp * 0.72 + (u - 0.5) * tilt;
    }
    function waveSlope(u) {
      return (waveY(u + 0.01) - waveY(u - 0.01)) / 0.02;
    }

    // 1. Wide curved upper birch wood face (clean solid fill + silky curved grain lines!)
    part(() => {
      const stepsX = 110;
      const stepsV = 38;
      for (let iv = stepsV; iv >= 0; iv--) {
        const v = iv / stepsV;
        for (let ix = 0; ix <= stepsX; ix++) {
          const u = ix / stepsX;
          const xi = Math.round(xStart + u * spanX + v * dxB);
          const yi = Math.round(waveY(u) - v * dyB);
          const slope = waveSlope(u);

          let lit = 0.84 - slope * 0.0014 - v * 0.12 + Math.sin(u * Math.PI * 2 + 0.7) * 0.07;
          const sheenDist = Math.abs(u - sheenU + v * 0.18);
          if (sheenDist < 0.09) lit += 0.28;
          else if (sheenDist < 0.15) lit += 0.14;

          const den = Math.max(0.02, Math.min(0.32, 0.90 - lit));
          let col = bayer(xi, yi) < den ? 2 : 1;
          if (iv === stepsV) col = 1;
          if (ix === stepsX) col = 2;

          px(xi, yi, col);
          px(xi + 1, yi, col);
          px(xi, yi + 1, col);
        }
      }
      // Crisp continuous longitudinal wood-grain curves sweeping cleanly across birch face
      for (let g = 0; g < 6; g++) {
        const baseV = 0.14 + g * 0.14;
        for (let ix = 2; ix <= stepsX - 2; ix++) {
          const u = ix / stepsX;
          const v = baseV + Math.sin(u * 6.5 + g * 1.1) * 0.032;
          if (v <= 0.04 || v >= 0.96) continue;
          const sheenDist = Math.abs(u - sheenU + v * 0.18);
          if (sheenDist < 0.07) continue; // gleam breaks ink line crisply!
          const xi = Math.round(xStart + u * spanX + v * dxB);
          const yi = Math.round(waveY(u) - v * dyB);
          px(xi, yi, 2);
        }
      }
    }, 2, 2);

    // 2. Underside shadow lip along far-right curving edge & inner arch
    part(() => {
      for (let ix = 0; ix <= 120; ix++) {
        const u = ix / 120;
        const x = xStart + u * spanX;
        const y0 = waveY(u);
        const slope = waveSlope(u);
        if (u > 0.62) {
          const rx = x + dxB * (u - 0.62) / 0.38;
          const ry = y0 - dyB * (u - 0.62) / 0.38;
          for (let j = 0; j < thick; j++) {
            px(rx, ry + j, (j % 4 < 2) ? 2 : 1);
          }
        }
        if (slope < -34) {
          px(x + 2, y0 + thick + 2, 2);
          px(x + 2, y0 + thick + 3, 2);
        }
      }
    }, 2, 2);

    // 3. Thick front laminated cross-section edge — crisp alternating veneer strata plies!
    part(() => {
      for (let ix = 0; ix <= 160; ix++) {
        const u = ix / 160;
        const x = xStart + u * spanX;
        const yTop = waveY(u);
        const slope = waveSlope(u);
        const darkSlope = slope > 48;
        for (let k = 0; k < thick; k++) {
          let col = PLY_PATTERN[Math.min(PLY_PATTERN.length - 1, Math.floor((k / thick) * PLY_PATTERN.length))];
          if (darkSlope && col === 1) {
            col = bayer(Math.round(x), Math.round(yTop + k)) < 0.24 ? 2 : 1;
          }
          if (Math.abs(u - sheenU) < 0.055 && k % 4 < 2) col = 1;
          px(x, yTop + k, col);
        }
      }
    }, 2, 2);

    // Subtle crisp sparkle glint riding the gloss sheen crest
    const gIdx = Math.round(sheenU * 100);
    if (gIdx >= 14 && gIdx <= 84) {
      const gu = gIdx / 100;
      const gx = xStart + gu * spanX + 14;
      const gy = waveY(gu) - 16;
      part(() => {
        for (let i = -5; i <= 5; i++) { px(gx + i, gy, 1); px(gx, gy + i, 1); }
      }, 2, 1);
    }

    for (let i = 0; i < main.length; i++) {
      const v = main[i];
      screen[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bent_plywood_sheet_mono;
},
function(){
const rotifer_wheel_microbe_mono = (() => {
  // 頭頂の輪が回るワムシ微生物 12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || yi < 6 || xi > N - 7 || yi > N - 7 || !v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }

  function part(fn, edge = 2, thick = 2) {
    cur = temp;
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(6, bx0 - thick), xhi = Math.min(N - 7, bx1 + thick);
    const ylo = Math.max(6, by0 - thick), yhi = Math.min(N - 7, by1 + thick);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            hit = true; break;
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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

  function seg(x0, y0, x1, y1, v, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps;
      const y = y0 + (y1 - y0) * i / steps;
      if (w <= 1) px(x, y, v);
      else oval(x, y, w * 0.5, w * 0.5, v);
    }
  }

  function drawCoronaWheel(cx, cy, rx, ry, spin, dir) {
    part(() => {
      oval(cx, cy, rx, ry, (x, y, u, v, d) => {
        if (d > 0.72) return (u + v < 0) ? 1 : 2;
        if (d > 0.42) return bayer(x, y) < 0.20 ? 2 : 1;
        return 1;
      });
      // Delicate fluttering radiating cilia bristles (Haeckel natural-history engraving!)
      const blades = 12;
      for (let i = 0; i < blades; i++) {
        const ang = (i / blades) * Math.PI * 2 + spin * dir;
        const bx = cx + Math.cos(ang) * (rx - 1);
        const by = cy + Math.sin(ang) * (ry - 1);
        const tang = ang + dir * 0.58;
        const mx = bx + Math.cos(ang) * 5.0;
        const my = by + Math.sin(ang) * 4.2;
        const tx = mx + Math.cos(tang) * 4.2;
        const ty = my + Math.sin(tang) * 3.2;
        seg(bx, by, mx, my, 1, 2);
        seg(mx, my, tx, ty, (i & 1) ? 1 : 2, 1);
        if ((i & 1) === 0) {
          seg(cx + Math.cos(ang) * (rx * 0.24), cy + Math.sin(ang) * (ry * 0.24),
              cx + Math.cos(ang) * (rx * 0.62), cy + Math.sin(ang) * (ry * 0.62), 2, 1);
        }
      }
      oval(cx, cy, 2.2, 2.0, 2);
      px(cx - 1, cy - 1, 1);
    }, 2, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = f * Math.PI * 2 / 48;
    main.fill(0);

    const bob = Math.sin(a * 2) * 2.5;
    const breathe = Math.sin(a * 2) * 1.8;
    const spin = a * 2;
    const cx = 78;

    // 1. Telescoping segmented foot & twin forked toes
    part(() => {
      oval(cx, 113 + bob, 10.5, 8.6, (x, y, u) => (u < -0.2 ? 1 : (bayer(x, y) < (0.18 + u * 0.48) ? 2 : 1)));
      oval(cx + Math.sin(a) * 1.6, 124 + bob, 7.6, 6.2, (x, y, u) => (u < -0.2 ? 1 : (bayer(x, y) < 0.36 ? 2 : 1)));
      const tx = Math.sin(a) * 2.2;
      seg(cx - 5 + tx, 128 + bob, cx - 10 + tx, 137 + bob, 1, 3);
      seg(cx + 5 + tx, 128 + bob, cx + 10 + tx, 137 + bob, 1, 3);
      seg(cx - 6, 119 + bob, cx + 6, 119 + bob, 2, 1);
    }, 2, 2);

    // 2. Main translucent amphora-shaped lorica body
    part(() => {
      for (let y = Math.round(48 + bob); y <= Math.round(112 + bob); y++) {
        const t = (y - (48 + bob)) / 64;
        let hw;
        if (t < 0.22) hw = 16.5 + (t / 0.22) * 8.5;
        else if (t < 0.65) hw = 25.0 + Math.sin((t - 0.22) / 0.43 * Math.PI) * (5.2 + breathe);
        else hw = 25.0 * (1 - ((t - 0.65) / 0.35) * 0.62);

        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          const ad = Math.abs(u);
          let v = 1;
          // Glassy translucent edge Fresnel shading
          if (ad > 0.84) v = u < 0 ? 1 : 2;
          else if (ad > 0.62) v = u < 0 ? 1 : (bayer(x, y) < 0.42 ? 2 : 1);
          else if (ad > 0.40 && u > 0) v = bayer(x, y) < 0.16 ? 2 : 1;
          else if (ad > 0.45 && u < 0) v = bayer(x, y) < 0.08 ? 2 : 1;
          if (t > 0.82 && u > 0.15) v = bayer(x, y) < 0.46 ? 2 : 1;
          px(x, y, v);
        }
      }

      // Curved inner membrane glass highlight rib down left side
      for (let y = Math.round(57 + bob); y <= Math.round(96 + bob); y++) {
        const t = (y - (57 + bob)) / 39;
        const hx = cx - 16 - Math.sin(t * Math.PI) * 5.6;
        seg(hx, y, hx + 1, y, 1, 2);
        px(hx + 3, y, (y & 1) ? 2 : 1);
      }

      // Subtle engraved longitudinal lorica striation ribs
      for (const ribU of [-0.28, 0.28]) {
        for (let y = Math.round(60 + bob); y <= Math.round(102 + bob); y += 3) {
          px(cx + ribU * 22, y, 2);
        }
      }

      // Pulsing internal mastax jaw organ (lilac heart grinder)
      const jawPulse = Math.sin(a * 4) > 0 ? 1.4 : 0;
      oval(cx, 64 + bob, 6.8 + jawPulse, 5.4, (x, y, u, v) => {
        if (Math.hypot(u, v) > 0.78) return 2;
        return bayer(x, y) < (0.30 + (u + v) * 0.25) ? 2 : 1;
      });
      px(cx - 2, 62 + bob, 1);

      // Internal digestive stomach sac (stippled darker woodcut mass!)
      oval(cx + 2, 87 + bob, 11.8, 13.2, (x, y, u, v, d) => {
        if (d > 0.80) return 2;
        if (u + v < -0.35) return bayer(x, y) < 0.22 ? 2 : 1;
        return bayer(x, y) < (0.48 + (u + v) * 0.22) ? 2 : 1;
      });
      oval(cx - 2, 83 + bob, 2.5, 2.5, 1);

      // Translucent internal vacuole bubbles
      oval(cx - 11, 78 + bob, 3.6, 3.6, (x, y, u, v, d) => (d > 0.65 ? 2 : 1));
      oval(cx + 12, 74 + bob, 2.4, 2.4, (x, y, u, v, d) => (d > 0.55 ? 2 : 1));
      oval(cx - 9, 99 + bob, 2.6, 2.6, (x, y, u, v, d) => (d > 0.55 ? 2 : 1));

      // Crisp dark eyespot (ocellus) near neck
      oval(cx - 9, 55 + bob, 3.0, 2.8, 2);
      px(cx - 10, 54 + bob, 1);
    }, 2, 3);

    // 3. Neck funnel flaring up to twin wheel organs
    part(() => {
      for (let y = Math.round(39 + bob); y <= Math.round(52 + bob); y++) {
        const t = (52 + bob - y) / 13;
        const hw = Math.round(17.5 + t * 11.5);
        for (let x = cx - hw; x <= cx + hw; x++) {
          const u = (x - cx) / hw;
          if (Math.abs(u) < 0.24 && y < 48 + bob) px(x, y, 2);
          else if (u < -0.45) px(x, y, 1);
          else if (u > 0.45) px(x, y, bayer(x, y) < 0.46 ? 2 : 1);
          else px(x, y, bayer(x, y) < 0.14 ? 2 : 1);
        }
      }
    }, 2, 2);

    // 4. Twin spinning crown ciliary wheels (corona)!
    drawCoronaWheel(cx - 21, 34 + bob, 16.5, 11.0, spin, -1);
    drawCoronaWheel(cx + 21, 34 + bob, 16.5, 11.0, spin, 1);

    // 5. Water-current suction particles swirling inward to wheels
    for (let i = 0; i < 6; i++) {
      const side = (i & 1) ? 1 : -1;
      const p = ((f / 48) + (i / 6)) % 1;
      const startX = cx + side * (48 + (i % 3) * 4);
      const startY = 18 + (i % 3) * 6;
      const endX = cx + side * 4;
      const endY = 39 + bob;
      const px0 = startX + (endX - startX) * p * p;
      const py0 = startY + (endY - startY) * p - Math.sin(p * Math.PI) * 6;
      if (px0 >= 14 && px0 <= N - 15 && py0 >= 14 && py0 <= N - 15) {
        part(() => {
          oval(px0, py0, 2.0, 2.0, 1);
          if (p < 0.72) seg(px0, py0, px0 + side * 5, py0 - (p < 0.4 ? 3 : 0), 2, 1);
        }, 2, 1);
      }
    }

    for (let i = 0; i < main.length; i++) {
      const v = main[i];
      screen[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rotifer_wheel_microbe_mono;
},
function(){
const ceramic_tea_bag_dish_mono = (() => {
  // 急須形の小さなティーバッグ受け皿 12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  const base = new Uint8Array(N * N);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || yi < 6 || xi > N - 7 || yi > N - 7 || !v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }

  function part(fn, edge = 2, thick = 2) {
    const target = cur;
    cur = temp;
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = target;
    if (bx1 < bx0) return;
    const xlo = Math.max(6, bx0 - thick), xhi = Math.min(N - 7, bx1 + thick);
    const ylo = Math.max(6, by0 - thick), yhi = Math.min(N - 7, by1 + thick);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            hit = true; break;
          }
          if (k < thick && ((x - k >= 0 && y - k >= 0 && temp[i - k - k * N]) ||
              (x + k < N && y - k >= 0 && temp[i + k - k * N]) ||
              (x - k >= 0 && y + k < N && temp[i - k + k * N]) ||
              (x + k < N && y + k < N && temp[i + k + k * N]))) {
            hit = true; break;
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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

  function seg(x0, y0, x1, y1, v, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps;
      const y = y0 + (y1 - y0) * i / steps;
      if (w <= 1) px(x, y, v);
      else oval(x, y, w * 0.5, w * 0.5, v);
    }
  }

  function polyFill(pts, fn) {
    let y0 = N, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function buildStatic() {
    cur = base;
    // 1. White porcelain teapot-shaped mini saucer dish
    part(() => {
      // Grounded shaded base skirt giving 3/4 ceramic thickness
      oval(76, 94, 42, 27, (x, y, u, v) => (v > 0.35 ? (bayer(x, y) < 0.65 ? 2 : 1) : (bayer(x, y) < 0.34 ? 2 : 1)));

      // Lid knob tab at top edge
      oval(76, 49, 11, 7, (x, y, u, v) => (v < 0 ? 1 : (bayer(x, y) < 0.25 ? 2 : 1)));
      oval(76, 56, 22, 7.5, (x, y, u, v) => (v < -0.1 ? 1 : (bayer(x, y) < 0.30 ? 2 : 1)));

      // Curved pouring spout pointing LEFT
      polyFill([[36, 83], [22, 73], [16, 66], [23, 64], [30, 69], [43, 73]], 1);
      polyFill([[36, 87], [22, 78], [18, 71], [25, 71], [36, 80]], (x, y) => (bayer(x, y) < 0.36 ? 2 : 1));
      seg(21, 66, 32, 73, 1, 2);

      // Rounded porcelain ear-loop handle on RIGHT
      oval(118, 80, 14.5, 15.6, (x, y, u, v) => (v < 0 ? 1 : (bayer(x, y) < 0.36 ? 2 : 1)));

      // Main rounded porcelain dish body (pure crisp white porcelain!)
      oval(76, 82, 42, 28, (x, y, u, v, d) => {
        if (d > 0.80) return v < -0.05 ? 1 : (bayer(x, y) < 0.20 ? 2 : 1);
        if (d > 0.65) return 1;
        return u + v < -0.35 ? (bayer(x, y) < 0.08 ? 2 : 1) : 1;
      });

      // Delicate engraved sometsuke blue-dot rim ring
      for (let i = 0; i < 64; i++) {
        const t = (i / 64) * Math.PI * 2;
        const rx = 76 + Math.cos(t) * 35.5;
        const ry = 82 + Math.sin(t) * 22.5;
        if ((i & 1) === 0 || Math.sin(t) > 0.2) px(rx, ry, 2);
        if ((i % 4) === 0) px(rx, ry + 1, 2);
      }
      // Glossy rim specular highlights
      seg(48, 64, 65, 59, 1, 2);
      seg(58, 103, 80, 107, 1, 2);
    }, 2, 3);

    // Punch crisp transparent hole inside right ear-handle loop with solid black contour!
    for (let y = 70; y <= 90; y++) {
      for (let x = 113; x <= 127; x++) {
        const u = (x - 120) / 6.0, v = (y - 80) / 6.8;
        const d = u * u + v * v;
        if (d < 0.9) base[y * N + x] = 0;
        else if (d < 1.65) base[y * N + x] = 2;
      }
    }

    // 2. Dark steeped amber tea pool glossy meniscus inside dish well
    part(() => {
      oval(74, 85, 24, 14, (x, y, u, v, d) => {
        if (d > 0.80) return 2;
        return bayer(x, y) < (0.58 + (u + v) * 0.22) ? 2 : 1;
      });
    }, 2, 2);

    // 3. Plump damp steeped paper tea bag pillow resting diagonally in dish
    part(() => {
      polyFill([[53, 76], [80, 66], [96, 80], [71, 94], [50, 85]], (x, y) => {
        return bayer(x, y) < 0.14 ? 2 : 1;
      });
      // Shaded damp tea-stained underside / right side
      polyFill([[50, 85], [71, 94], [96, 80], [89, 78], [69, 87], [55, 80]], (x, y) => {
        return bayer(x, y) < 0.44 ? 2 : 1;
      });
      polyFill([[55, 85], [71, 92], [89, 83], [80, 83], [66, 87]], (x, y) => {
        return bayer(x, y) < 0.68 ? 2 : 1;
      });
      // Crinkled upper edge & folded gusset seam
      seg(57, 73, 78, 69, 1, 2);
      seg(64, 71, 84, 82, 2, 1);
      // Dark tea-leaf specks peeking through wet paper mesh
      for (const [tx, ty] of [[69, 78], [76, 75], [64, 80], [80, 80], [73, 82], [60, 78]]) {
        px(tx, ty, 2); px(tx + 1, ty, 2);
      }
      // Folded triangular staple corner
      polyFill([[78, 66], [85, 66], [90, 73], [80, 73]], 1);
      px(82, 69, 2); px(83, 69, 2);
    }, 2, 2);
  }
  buildStatic();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = f * Math.PI * 2 / 48;
    main.set(base);
    cur = main;

    // Subtle tea pool glint shifting slightly
    const gShift = Math.sin(a) > 0.2 ? 2 : 0;
    px(57 + gShift, 78, 1); px(58 + gShift, 78, 1); px(59 + gShift, 78, 1);

    // Gently fluttering cotton string draped gracefully over rim
    const sway = Math.sin(a) * 6.0;
    const tagLift = Math.sin(a * 2) * 1.8;
    const sx = 85, sy = 69;
    const tx = 110 + sway;
    const ty = 112 + tagLift;

    part(() => {
      const steps = 54;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = sx + (tx - sx) * t + Math.sin(t * Math.PI) * (11.5 + sway * 0.4);
        const y = sy + (ty - sy) * t + Math.sin(t * Math.PI) * 4.6;
        px(x, y, (i % 3 === 0) ? 2 : 1);
        px(x + 1, y, (i % 3 === 0) ? 1 : 2);
      }
    }, 2, 1);

    // Cute swinging paper tea-bag tag with diamond leaf emblem
    part(() => {
      const tilt = sway * 0.45;
      polyFill([
        [tx - 9 + tilt, ty - 2],
        [tx + 9 + tilt, ty - 4],
        [tx + 14 - tilt, ty + 14],
        [tx - 5 - tilt, ty + 16]
      ], (x, y) => (bayer(x, y) < 0.62 ? 2 : 1));
      // Crisp white beveled rim border
      seg(tx - 7 + tilt, ty, tx + 7 + tilt, ty - 2, 1, 2);
      seg(tx - 7 + tilt, ty, tx - 3 - tilt, ty + 14, 1, 2);
      // White center diamond leaf emblem
      oval(tx + 2, ty + 7, 4.2, 4.8, (x, y, u, v) => (Math.abs(u) + Math.abs(v) < 0.9 ? 1 : 2));
      // Punch hole dot
      oval(tx + 1, ty + 1, 1.5, 1.5, 1);
    }, 2, 2);

    // Delicate curling aroma steam wisps rising from steeped tea bag
    for (const [bx, seed] of [[62, 0], [78, 1]]) {
      for (let k = 0; k < 20; k++) {
        if (((k >> 1) - Math.floor(f / 2) + seed * 6 + 48) % 12 >= 7) continue;
        const wx = bx + Math.sin(k * 0.28 - a * 2 + seed) * 3.2;
        const wy = 59 - k;
        px(wx - 2, wy, 2);
        px(wx + 2, wy, 2);
        px(wx - 1, wy, 1);
        px(wx, wy, 1);
        px(wx + 1, wy, 1);
      }
    }

    // Crisp rim twinkle
    if (f >= 18 && f <= 26) {
      const r = [0, 2, 4, 5, 4, 3, 2, 1, 0][f - 18];
      for (let i = -r; i <= r; i++) {
        px(41 + i, 64 - 1, 2); px(41 + i, 64 + 1, 2);
        px(41 - 1, 64 + i, 2); px(41 + 1, 64 + i, 2);
      }
      for (let i = -r; i <= r; i++) {
        px(41 + i, 64, 1); px(41, 64 + i, 1);
      }
    }

    for (let i = 0; i < main.length; i++) {
      const v = main[i];
      screen[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_tea_bag_dish_mono;
},
function(){
const elastic_bandage_clip_mono = (() => {
  // 包帯を留める小さな金属クリップ 12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || yi < 6 || xi > N - 7 || yi > N - 7 || !v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }

  function part(fn, edge = 2, thick = 2) {
    cur = temp;
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(6, bx0 - thick), xhi = Math.min(N - 7, bx1 + thick);
    const ylo = Math.max(6, by0 - thick), yhi = Math.min(N - 7, by1 + thick);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            hit = true; break;
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, 1); px(cx, cy + i, 1); }
    }, 2, 1);
  }

  function drawClaws(edgeX, dir, biteY, sheenIdx) {
    const clawYs = [57, 68, 80, 91];
    for (let i = 0; i < 4; i++) {
      const y = clawYs[i];
      part(() => {
        for (let k = 0; k <= 12; k++) {
          const x = edgeX + dir * k;
          const drop = k >= 5 ? (k - 4) * 0.85 : 0;
          px(x, y + drop, 1);
          px(x, y + drop + 1, k < 6 ? 1 : 2);
          px(x, y + drop + 2, 2);
          px(x, y + drop + 3, 2);
        }
        // Sharp hooked talon tip curling inward downward
        const tx = edgeX + dir * 10;
        const ty = y + 7 + biteY;
        for (let m = 0; m < 6; m++) {
          px(tx - dir * m, ty + Math.min(2, m), (sheenIdx === i || m === 2) ? 1 : 2);
          px(tx - dir * m, ty + Math.min(2, m) + 1, 2);
        }
      }, 2, 2);
    }
  }

  function drawPlate(x0, side, sheenPos) {
    part(() => {
      for (let j = 0; j < 51; j++) {
        const y = 50 + j;
        for (let i = 0; i < 23; i++) {
          const x = x0 + i;
          // Slightly rounded outer plate corners
          if ((j < 3 || j > 47) && ((side < 0 && i < 3) || (side > 0 && i > 19))) continue;
          let v = 1;
          if (j <= 5) v = 1;
          else if (j >= 43) v = 2;
          else if (j >= 37) v = bayer(x, y) < 0.72 ? 2 : 1;
          else if (j <= 12) v = bayer(x, y) < 0.14 ? 2 : 1;
          else v = bayer(x, y) < 0.34 ? 2 : 1;

          // Crisp embossed vertical grip ridges!
          if (j >= 12 && j <= 38) {
            if (i === 9 || i === 10 || i === 14 || i === 15) v = 2;
            else if (i === 7 || i === 8 || i === 12 || i === 13) v = 1;
          }
          // Serrated metallic crimp fold edge along inner seam touching elastic
          if ((side < 0 && i >= 20) || (side > 0 && i <= 2)) {
            v = ((j >> 1) & 1) ? 2 : 1;
          }
          // Sweeping diagonal metallic sheen!
          const d = Math.abs((x - 23) + (y - 50) * 0.7 - sheenPos);
          if (d < 5.2) v = 1;
          else if (d < 8.4) v = bayer(x, y) < 0.15 ? 2 : 1;

          px(x, y, v);
        }
      }
      // Subtle rivet dimples
      const rx = x0 + (side < 0 ? 5 : 17);
      for (const ry of [62, 87]) {
        px(rx, ry, 2); px(rx + 1, ry, 2); px(rx, ry + 1, 2); px(rx + 1, ry + 1, 1);
      }
    }, 2, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = f * Math.PI * 2 / 48;
    main.fill(0);

    const stretch = Math.round(Math.sin(a * 2) * 4.5);
    const bite = stretch < 0 ? 2 : 0;
    const sheenPos = ((f % 48) / 48) * 172 - 32;
    const bandHalf = 30 + stretch;
    const cx = 78;

    const lxPlate = cx - bandHalf - 21;
    const rxPlate = cx + bandHalf;

    // 1. Gripping curved metallic claws protruding behind end plates
    drawClaws(lxPlate + 4, -1, bite, Math.floor(f / 6) % 4);
    drawClaws(rxPlate + 17, 1, bite, (Math.floor(f / 6) + 2) % 4);

    // 2. Woven brown elastic strap bowed subtly in 3/4 view!
    part(() => {
      const yTop = 55;
      const yBot = 98;
      for (let x = cx - bandHalf; x <= cx + bandHalf; x++) {
        const u = (x - (cx - bandHalf)) / Math.max(1, bandHalf * 2);
        const arch = Math.round(Math.sin(u * Math.PI) * -4.6);
        for (let y = yTop + arch; y <= yBot + arch; y++) {
          const ly = y - (yTop + arch);
          const v = ly / (yBot - yTop);
          const rib = (ly % 6 < 2);
          const weaveFreq = stretch > 0 ? 0.39 : 0.49;
          const cross = Math.sin((x - cx) * weaveFreq + (rib ? 0 : 1.6)) > 0.15;

          let den = 0.44;
          if (v < 0.14) den = rib ? 0.10 : 0.24;
          else if (v > 0.80) den = rib ? 0.68 : 0.84;
          else if (v > 0.62) den = cross ? 0.66 : 0.48;
          else if (rib) den = cross ? 0.26 : 0.44;
          else den = cross ? 0.56 : 0.72;
          // Deep shadow tucked right under metal end clamp plates
          if (Math.abs(x - cx) >= bandHalf - 4) den = 0.88;

          px(x, y, bayer(x, y) < den ? 2 : 1);
        }
      }
      // Subtle stitched border dashes top & bottom of elastic
      for (let x = cx - bandHalf + 5; x <= cx + bandHalf - 5; x += 5) {
        const u = (x - (cx - bandHalf)) / Math.max(1, bandHalf * 2);
        const arch = Math.round(Math.sin(u * Math.PI) * -4.6);
        px(x, yTop + arch + 2, 1); px(x + 1, yTop + arch + 2, 1);
        px(x, yBot + arch - 3, 2); px(x + 1, yBot + arch - 3, 2);
      }
    }, 2, 3);

    // 3. Stamped aluminum end-clamp plates
    drawPlate(lxPlate, -1, sheenPos);
    drawPlate(rxPlate, 1, sheenPos);

    // 4. Crisp metallic star glints off plate edges & claws
    if (f >= 10 && f <= 18) sparkle(lxPlate + 5, 52, [0, 2, 4, 6, 5, 3, 2, 1, 0][f - 10]);
    if (f >= 26 && f <= 34) sparkle(rxPlate + 16, 52, [0, 2, 4, 5, 4, 2, 1, 1, 0][f - 26]);
    if (f >= 36 && f <= 44) sparkle(rxPlate + 26, 74 + bite, [0, 2, 4, 5, 4, 2, 1, 0, 0][f - 36]);

    for (let i = 0; i < main.length; i++) {
      const v = main[i];
      screen[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elastic_bandage_clip_mono;
},
function(){
const handheld_geiger_wand_mono = (() => {
  // 持ち手と棒センサーの携帯線量計 12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  const base = new Uint8Array(N * N);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || yi < 6 || xi > N - 7 || yi > N - 7 || !v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }

  function part(fn, edge = 2, thick = 2) {
    const target = cur;
    cur = temp;
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = target;
    if (bx1 < bx0) return;
    const xlo = Math.max(6, bx0 - thick), xhi = Math.min(N - 7, bx1 + thick);
    const ylo = Math.max(6, by0 - thick), yhi = Math.min(N - 7, by1 + thick);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            hit = true; break;
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
      }
    }
  }

  function seg(x0, y0, x1, y1, v, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps;
      const y = y0 + (y1 - y0) * i / steps;
      if (w <= 1) px(x, y, v);
      else rect(Math.round(x - w * 0.5), Math.round(y - w * 0.5), w, w, v);
    }
  }

  function buildStatic() {
    cur = base;
    // 1. Springy coiled black curl-cord looping cleanly below meter to probe
    part(() => {
      const steps = 136;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const bx = 62 + t * 59;
        const by = 114 + Math.sin(t * Math.PI) * 18;
        const loop = t * Math.PI * 10;
        const cx = bx + Math.cos(loop) * 4.8;
        const cy = by + Math.sin(loop) * 6.0;
        const front = Math.sin(loop) < 0.15;
        rect(Math.round(cx - 2), Math.round(cy - 2), 5, 5, (x, y, ix, iy) => {
          return front && ((ix <= 2 && iy <= 1) || (ix <= 1 && iy <= 2)) ? 1 : 2;
        });
      }
    }, 2, 2);

    // 2. Top sturdy carry handle arch on yellow Geiger meter box
    part(() => {
      rect(25, 36, 9, 12, (x, y, i) => (i <= 2 ? 1 : (i >= 7 ? 2 : (bayer(x, y) < 0.65 ? 2 : 1))));
      rect(62, 36, 9, 12, (x, y, i) => (i <= 1 ? 1 : 2));
      rect(27, 27, 42, 9, (x, y, i, j) => {
        if (j <= 2) return 1;
        if (j >= 7) return 2;
        return bayer(x, y) < 0.62 ? 2 : 1;
      });
      // Rivet dots
      rect(29, 41, 3, 3, 1);
      rect(64, 41, 3, 3, 1);
    }, 2, 2);

    // 3. Main yellow rugged industrial meter housing (airy bright woodcut tone!)
    part(() => {
      for (let y = 46; y <= 114; y++) {
        for (let x = 18; x <= 76; x++) {
          if ((x < 21 || x > 73) && (y < 49 || y > 111)) continue;
          if (y <= 51) px(x, y, 1);
          else if (y <= 58 && x < 64) px(x, y, bayer(x, y) < 0.08 ? 2 : 1);
          else if (y >= 106 || x >= 70) px(x, y, bayer(x, y) < 0.56 ? 2 : 1);
          else if (x >= 63 || y >= 99) px(x, y, bayer(x, y) < 0.34 ? 2 : 1);
          else if (x <= 22) px(x, y, 1);
          else px(x, y, bayer(x, y) < 0.16 ? 2 : 1);
        }
      }
      // Lower dark rubber corner bumper strip
      rect(18, 105, 59, 9, (x, y, i, j) => (j <= 1 && i < 42 ? 1 : (bayer(x, y) < 0.78 ? 2 : 1)));
      // Side cable jack connector
      rect(55, 110, 14, 9, (x, y, i, j) => (i >= 2 && i <= 6 && j >= 2 && j <= 5 ? 1 : 2));

      // Recessed white analog dial meter bezel frame
      rect(25, 53, 44, 30, 2);
      rect(28, 56, 38, 24, (x, y, i, j) => (j === 0 || i === 0 ? 2 : 1));
      // Subtle dial diagonal glass glint
      seg(30, 58, 35, 58, 1, 1);

      // Scale tick marks around dial arc
      for (let k = -6; k <= 6; k++) {
        const ta = -Math.PI * 0.5 + k * 0.16;
        const r0 = k >= 4 ? 12 : 14;
        const x0 = 47 + Math.cos(ta) * r0;
        const y0 = 76 + Math.sin(ta) * r0;
        const x1 = 47 + Math.cos(ta) * 17;
        const y1 = 76 + Math.sin(ta) * 17;
        seg(x0, y0, x1, y1, 2, k >= 4 ? 2 : 1);
      }

      // Speaker louver slits (bottom left)
      for (let sy = 89; sy <= 99; sy += 4) {
        rect(27, sy, 18, 2, 2);
      }

      // Chunky black rotary range switch knob
      rect(52, 87, 15, 14, (x, y, i, j) => {
        const d = Math.hypot(i - 7, j - 7);
        if (d > 7.2) return 0;
        if (d > 5.8) return 2;
        if (i + j < 9) return 1;
        return bayer(x, y) < 0.72 ? 2 : 1;
      });
      seg(59, 94, 63, 90, 1, 2);

      // Tiny trefoil dot accent below dial
      px(35, 84, 2); px(39, 84, 2); px(37, 82, 2);
    }, 2, 3);
  }
  buildStatic();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = f * Math.PI * 2 / 48;
    main.set(base);
    cur = main;

    const pulseA = (f >= 4 && f <= 11);
    const pulseB = (f >= 24 && f <= 31);
    const warnOn = pulseA || pulseB;
    const warnPeak = (f === 6 || f === 7 || f === 26 || f === 27);

    // Twitching analog needle inside dial face
    const jitter = Math.sin(a * 5) * 0.45 + Math.sin(a * 9 + 0.8) * 0.35 + Math.cos(a * 13) * 0.2;
    const needleAng = -Math.PI * 0.52 + (warnOn ? 0.52 : 0.08) + jitter * 0.42;
    const nx = 47 + Math.cos(needleAng) * 16.5;
    const ny = 76 + Math.sin(needleAng) * 16.5;
    seg(47, 76, nx, ny, 2, 2);
    rect(45, 74, 4, 4, (x, y, i, j) => (i === 1 && j === 1 ? 1 : 2));

    // Warning indicator LED dome (upper-right bezel)
    part(() => {
      rect(66, 48, 8, 8, (x, y, i, j) => {
        if (i === 0 || j === 0 || i === 7 || j === 7) return 2;
        if (warnOn) return (warnPeak || i < 4) ? 1 : (bayer(x, y) < 0.22 ? 2 : 1);
        return (i === 2 && j === 2) ? 1 : 2;
      });
    }, 2, 1);

    // 4. Sleek black cylindrical wand probe sensor (right side!)
    const px0 = 112;
    part(() => {
      // Rounded sensor end-cap
      rect(px0 - 2, 23, 21, 9, (x, y, i) => (i <= 4 ? 1 : (i >= 15 ? 2 : (bayer(x, y) < 0.65 ? 2 : 1))));
      rect(px0, 20, 17, 3, (x, y, i) => (i <= 6 ? 1 : 2));

      // Cylindrical sensor barrel with side detection grille slots!
      for (let y = 32; y <= 71; y++) {
        for (let x = px0; x <= px0 + 16; x++) {
          const i = x - px0;
          let v = 2;
          if (i <= 2) v = 1;
          else if (i <= 4) v = bayer(x, y) < 0.35 ? 2 : 1;
          else if (i >= 13) v = 2;
          else v = bayer(x, y) < 0.72 ? 2 : 1;

          // Side detection grille slots glowing bright when alert triggers!
          if (y >= 39 && y <= 64 && i >= 3 && i <= 11 && ((y - 39) % 5 < 2)) {
            v = warnOn ? 1 : 2;
          }
          px(x, y, v);
        }
      }

      // Metallic silver collar band separating head & grip
      rect(px0 - 2, 71, 21, 7, (x, y, i) => (i <= 6 ? 1 : (i >= 15 ? 2 : (bayer(x, y) < 0.28 ? 2 : 1))));

      // Ribbed rubber grip handle
      for (let y = 78; y <= 106; y++) {
        const rib = ((y - 78) % 6 < 2);
        for (let x = px0; x <= px0 + 16; x++) {
          const i = x - px0;
          if (i <= 2) px(x, y, rib ? 2 : 1);
          else if (i <= 4) px(x, y, rib ? 2 : (bayer(x, y) < 0.4 ? 2 : 1));
          else px(x, y, 2);
        }
      }
      // Cable strain-relief boot at probe bottom
      rect(px0 + 2, 107, 13, 8, (x, y, i) => (i <= 3 ? 1 : 2));
    }, 2, 3);

    // 5. Crisp warning flash rays & detection ping arcs when alert fires!
    if (warnOn) {
      part(() => {
        seg(68, 43, 66, 36, 1, 2);
        seg(75, 45, 81, 41, 1, 2);
        if (warnPeak) {
          seg(77, 51, 84, 51, 1, 2);
          seg(62, 41, 58, 36, 1, 2);
        }
      }, 2, 1);
      const rx = 104 - (warnPeak ? 2 : 0);
      part(() => {
        seg(rx, 46, rx - 3, 52, 1, 2);
        seg(rx - 3, 52, rx, 58, 1, 2);
      }, 2, 1);
    }

    for (let i = 0; i < main.length; i++) {
      const v = main[i];
      screen[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return handheld_geiger_wand_mono;
},
function(){
const garden_dibber_wooden_mono = (() => {
  // 種まき穴を開ける先尖り木製棒 12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const moundBuf = new Uint8Array(N * N);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = moundBuf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || yi < 6 || xi > N - 7 || yi > N - 7 || !v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }

  function part(fn, edge = 2, thick = 2) {
    const target = cur;
    cur = temp;
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = target;
    if (bx1 < bx0) return;
    const xlo = Math.max(6, bx0 - thick), xhi = Math.min(N - 7, bx1 + thick);
    const ylo = Math.max(6, by0 - thick), yhi = Math.min(N - 7, by1 + thick);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            hit = true; break;
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function seg(x0, y0, x1, y1, v, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps;
      const y = y0 + (y1 - y0) * i / steps;
      if (w <= 1) px(x, y, v);
      else {
        const r = Math.floor(w / 2);
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= r * r + 0.6) px(x + dx, y + dy, v);
          }
        }
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, 1); px(cx, cy + i, 1); }
    }, 2, 1);
  }

  function buildMound() {
    cur = moundBuf;
    // Sculpted dark garden soil mound + tiny sprout seedling on right!
    part(() => {
      for (let x = 44; x <= 128; x++) {
        const u = (x - 86) / 42;
        if (Math.abs(u) > 1) continue;
        const arch = Math.sqrt(Math.max(0, 1 - u * u));
        const top = Math.round(133 - arch * 13);
        for (let y = top; y <= 135; y++) {
          const g = hash2(x >> 1, y >> 1);
          if (y === top && u < 0.25) px(x, y, g > 0.3 ? 1 : 2);
          else if (y === top) px(x, y, g > 0.6 ? 1 : 2);
          else if (y >= 134 || u > 0.62) px(x, y, 2);
          else if (g > 0.80) px(x, y, 1);
          else px(x, y, bayer(x, y) < 0.72 ? 2 : 1);
        }
      }
      // Planted hole dimple in center of soil mound
      for (let x = 82; x <= 90; x++) { px(x, 121, 2); px(x, 122, 2); px(x, 123, 2); }
      // Crisp tiny sprout seedling off to right side!
      seg(114, 124, 114, 118, 2, 2);
      seg(114, 118, 108, 115, 1, 4);
      seg(114, 118, 121, 114, 1, 4);
    }, 2, 2);
  }
  buildMound();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(moundBuf);
    cur = main;

    // Rhythmic double tapping motion straight down into soil mound!
    let dy = 0;
    let tapCrumb = -1;
    if (f >= 6 && f < 13) {
      dy = [2, 6, 11, 11, 6, 2, 0][f - 6];
      if (f >= 8) tapCrumb = f - 8;
    } else if (f >= 24 && f < 31) {
      dy = [2, 6, 11, 11, 6, 2, 0][f - 24];
      if (f >= 26) tapCrumb = f - 26;
    } else {
      dy = Math.round(Math.sin(f * Math.PI * 2 / 48) * 1.5);
    }

    const sheenPos = ((f % 48) / 48) * 72 - 18;
    const cordSway = Math.sin(f * Math.PI * 2 / 24) * 3.2;

    // 1. Leather wrist strap dangling from left pommel end
    part(() => {
      seg(39, 38 + dy, 34 + cordSway * 0.4, 49 + dy, 2, 3);
      seg(34 + cordSway * 0.4, 49 + dy, 33 + cordSway, 57 + dy, 1, 3);
      seg(33 + cordSway, 57 + dy, 39 + cordSway * 0.6, 51 + dy, 2, 3);
      seg(39 + cordSway * 0.6, 51 + dy, 40, 41 + dy, 1, 2);
    }, 2, 2);

    // 2. L-shaped pale ash wooden handle & tapered shaft!
    part(() => {
      // Main vertical tapered shaft (center x=87, y:26..89)
      for (let y = 26; y <= 89; y++) {
        const t = (y - 26) / 63;
        const hw = 11.5 - t * 2.0;
        for (let x = Math.round(87 - hw); x <= Math.round(87 + hw); x++) {
          const u = (x - 87) / Math.max(1, hw);
          let v = 1;
          if (u < -0.5) v = 1;
          else if (u < -0.1) v = bayer(x, y) < 0.08 ? 2 : 1;
          else if (u > 0.62) v = bayer(x, y) < 0.62 ? 2 : 1;
          else if (u > 0.25) v = bayer(x, y) < 0.34 ? 2 : 1;
          else v = bayer(x, y) < 0.16 ? 2 : 1;
          // Longitudinal wood grain streaks
          if (x === 84 && (y % 14 < 10)) v = 1;
          if (x === 91 && (y % 11 < 7)) v = 2;
          px(x, y + dy, v);
        }
      }
      // Carved depth-gauge hatch marks along front shaft
      for (const my of [55, 66, 77]) {
        seg(78, my + dy, 86, my + dy, 2, 2);
      }

      // Rounded ergonomic left pommel bulge!
      for (let x = 34; x <= 97; x++) {
        const u = (x - 34) / 63;
        const bulge = Math.sin(u * Math.PI * 1.1) * 2.6;
        const taper = x < 42 ? 42 - x : (x > 90 ? x - 90 : 0);
        const top = Math.round(22 + taper * 0.72 - bulge * 0.3);
        const bot = Math.round(45 - taper * 0.65 + bulge * 0.4);
        for (let y = top; y <= bot; y++) {
          const v0 = (y - top) / Math.max(1, bot - top);
          let v = 1;
          if (v0 < 0.22) v = 1;
          else if (v0 > 0.80) v = bayer(x, y) < 0.68 ? 2 : 1;
          else if (v0 > 0.58) v = bayer(x, y) < 0.36 ? 2 : 1;
          else v = bayer(x, y) < 0.12 ? 2 : 1;
          if ((y === 31 || y === 38) && x >= 44 && x <= 78) v = 2;
          px(x, y + dy, v);
        }
      }
      // Corner reinforce rivet pin
      seg(82, 31 + dy, 85, 31 + dy, 2, 3);
      px(83, 30 + dy, 1);
    }, 2, 3);

    // 3. Gleaming conical brass ferrule tip (hero shining point!)
    part(() => {
      for (let y = 89; y <= 123; y++) {
        const t = (y - 89) / 34;
        const hw = Math.max(1.0, 10.2 * (1 - t));
        for (let x = Math.round(87 - hw); x <= Math.round(87 + hw); x++) {
          const u = (x - 87) / Math.max(1, hw);
          let v = 1;
          if (u < -0.35) v = 1;
          else if (u < 0.05) v = bayer(x, y) < 0.14 ? 2 : 1;
          else if (u > 0.55) v = 2;
          else v = bayer(x, y) < 0.52 ? 2 : 1;
          // Raised double brass collar ring
          if (y <= 91) v = u < 0 ? 1 : (bayer(x, y) < 0.35 ? 2 : 1);
          if (y >= 93 && y <= 94) v = 2;
          // Moving diagonal metallic sheen
          const d = Math.abs((y - 89) + (x - 80) * 0.9 - sheenPos);
          if (d < 5.0) v = 1;
          px(x, y + dy, v);
        }
      }
      // Ferrule fastening rivet
      px(86, 91 + dy, 1); px(88, 91 + dy, 2);
    }, 2, 2);

    // 4. Playful flying soil crumbs popping outward on tap impact!
    if (tapCrumb >= 0 && tapCrumb <= 4) {
      part(() => {
        seg(77 - tapCrumb * 4, 122 - tapCrumb * 2, 75 - tapCrumb * 4, 122 - tapCrumb * 2, 2, 3);
        seg(96 + tapCrumb * 4, 120 - tapCrumb * 2, 98 + tapCrumb * 4, 120 - tapCrumb * 2, 1, 3);
      }, 2, 1);
    }

    // 5. Crisp diamond sparkles flashing on shiny brass tip
    if (f >= 14 && f <= 22) sparkle(76, 104 + dy, [0, 2, 4, 6, 5, 3, 2, 1, 0][f - 14]);
    if (f >= 34 && f <= 42) sparkle(92, 114 + dy, [0, 2, 4, 5, 4, 2, 1, 1, 0][f - 34]);

    for (let i = 0; i < main.length; i++) {
      const v = main[i];
      screen[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return garden_dibber_wooden_mono;
},
function(){
const treasure_clue_map_play_mono = (() => {
  // 赤いバツ印の宝探し地図遊び 12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  const base = new Uint8Array(N * N);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || yi < 6 || xi > N - 7 || yi > N - 7 || !v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }

  function part(fn, edge = 2, thick = 2) {
    const target = cur;
    cur = temp;
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = target;
    if (bx1 < bx0) return;
    const xlo = Math.max(6, bx0 - thick), xhi = Math.min(N - 7, bx1 + thick);
    const ylo = Math.max(6, by0 - thick), yhi = Math.min(N - 7, by1 + thick);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            hit = true; break;
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function rect(x, y, w, h, v) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, v);
  }

  function seg(x0, y0, x1, y1, v, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps;
      const y = y0 + (y1 - y0) * i / steps;
      if (w <= 1) px(x, y, v);
      else rect(Math.round(x - w * 0.5), Math.round(y - w * 0.5), w, w, v);
    }
  }

  function polyFill(pts, fn) {
    let y0 = N, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, 1); px(cx, cy + i, 1); }
      const k = Math.max(1, Math.floor(r * 0.35));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, 1);
    }, 2, 1);
  }

  function buildStatic() {
    cur = base;
    // 1. Curled parchment scroll lips left & right
    part(() => {
      for (let y = 32; y <= 118; y++) {
        for (let x = 19; x <= 130; x++) px(x, y, bayer(x, y) < 0.62 ? 2 : 1);
      }
      // Left roll lip
      for (let y = 38; y <= 122; y++) {
        px(16, y, 2); px(17, y, 2);
        px(18, y, bayer(18, y) < 0.5 ? 2 : 1);
        px(19, y, 1); px(20, y, 1); px(21, y, 1);
        px(22, y, bayer(22, y) < 0.3 ? 2 : 1);
      }
      // Right roll lip
      for (let x = 124; x <= 136; x++) {
        const edge = x - 124;
        for (let y = 26; y <= 105; y++) {
          if ((y < 29 || y > 102) && edge > 8) continue;
          px(x, y, edge < 4 ? (bayer(x, y) < 0.4 ? 2 : 1) : (edge < 9 ? 1 : 2));
        }
      }
    }, 2, 2);

    // 2. Main aged parchment sheet with organic island coastline & engraved sea coves!
    part(() => {
      for (let y = 29; y <= 115; y++) {
        const waveL = Math.round(Math.sin(y * 0.065) * 2.8);
        const waveR = Math.round(Math.cos(y * 0.055) * 2.5);
        for (let x = 23 + waveL; x <= 126 + waveR; x++) {
          const u = (x - 74.5) / 52.5;
          const v = (y - 72.0) / 42.5;
          const islandR = u * u * 1.05 + v * v * 1.1 + Math.sin(x * 0.11) * 0.11 + Math.cos(y * 0.12) * 0.10;
          let col = 1;
          if (islandR > 1.06 && (x < 41 || x > 104 || y < 50 || y > 98)) {
            // Engraved horizontal ocean ripple cove hatching!
            col = (y % 4 === 0 || (islandR < 1.14 && ((x + y) & 1))) ? 2 : 1;
          } else if (islandR > 0.90) {
            col = bayer(x, y) < 0.30 ? 2 : 1;
          } else {
            col = bayer(x, y) < 0.10 ? 2 : 1;
          }
          // Aged shaded outer parchment frame edge
          if (x <= 27 + waveL || y >= 110 || x >= 121 + waveR) col = bayer(x, y) < 0.36 ? 2 : 1;
          if (x <= 24 + waveL || y >= 113 || x >= 124 + waveR) col = bayer(x, y) < 0.65 ? 2 : 1;
          if (y === 31 && x > 28 && x < 118) col = 1;
          px(x, y, col);
        }
      }

      // Cute miniature compass rose star in upper-left cove
      seg(48, 43, 48, 57, 2, 2);
      seg(41, 50, 55, 50, 2, 2);
      seg(44, 46, 52, 54, 2, 1);
      seg(52, 46, 44, 54, 2, 1);
      rect(46, 48, 4, 4, 1);
      px(48, 45, 2);

      // Sculpted mini mountain peaks (woodcut left-lit / right-hatched!)
      polyFill([[66, 55], [75, 41], [84, 55]], (x) => (x < 75 ? 1 : 2));
      seg(66, 55, 75, 41, 2, 1); seg(75, 41, 84, 55, 2, 1);
      polyFill([[82, 57], [89, 45], [96, 57]], (x) => (x < 89 ? 1 : 2));
      seg(82, 57, 89, 45, 2, 1); seg(89, 45, 96, 57, 2, 1);

      // Mini pine trees dotting island
      for (const [tx, ty] of [[55, 76], [87, 87], [100, 82]]) {
        seg(tx, ty + 2, tx, ty + 7, 2, 2);
        polyFill([[tx - 5, ty + 3], [tx, ty - 5], [tx + 5, ty + 3]], (x) => (x < tx ? 1 : 2));
        seg(tx - 5, ty + 3, tx, ty - 5, 2, 1);
        seg(tx, ty - 5, tx + 5, ty + 3, 2, 1);
      }

      // Curled diagonal bottom-right paper peel flap
      polyFill([[112, 115], [128, 100], [126, 115]], 2);
      polyFill([[112, 115], [128, 100], [114, 101]], (x, y) => (bayer(x, y) < 0.12 ? 2 : 1));
      seg(112, 115, 128, 100, 2, 2);

      // Start marker circle dot (lower-left)
      rect(29, 98, 7, 7, 2);
      rect(31, 100, 3, 3, 1);
    }, 2, 3);
  }
  buildStatic();

  const trail = [
    [39, 98], [48, 94], [59, 94], [69, 87], [73, 76], [84, 71], [94, 68], [101, 61]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = f * Math.PI * 2 / 48;
    main.set(base);
    cur = main;

    const seaDrift = Math.round(Math.sin(a) * 1.6);
    // Tiny drifting wave crests in sea corners
    seg(31 + seaDrift, 39, 36 + seaDrift, 39, 1, 1);
    seg(108 - seaDrift, 105, 113 - seaDrift, 105, 1, 1);

    // Sequentially glowing dashed treasure clue trail!
    const pulseFloat = ((f + 1) % 48) / 2.2;
    const activeIdx = Math.floor(pulseFloat) % (trail.length + 5);
    for (let i = 0; i < trail.length; i++) {
      const [dx, dy] = trail[i];
      const lit = (activeIdx === i || activeIdx === i + 1);
      const bright = (activeIdx === i);
      if (bright) {
        rect(dx - 2, dy - 2, 8, 8, 2);
        rect(dx, dy, 4, 4, 1);
      } else if (lit) {
        rect(dx - 1, dy - 1, 6, 6, 2);
        rect(dx, dy, 4, 4, 1);
      } else {
        rect(dx, dy, 4, 4, 2);
      }
    }

    // Bold bouncy X treasure mark (hero focal point!)
    let xBounce = 0, xSquash = 0;
    if (f >= 16 && f <= 27) {
      xBounce = [0, -4, -9, -9, -4, 0, 2, 0, -2, -2, 0, 0][f - 16];
      xSquash = [0, 0, 0, 0, 0, 2, 2, 0, 0, 0, 0, 0][f - 16];
    } else if (f >= 38 && f <= 45) {
      xBounce = [0, -2, -4, -4, -2, 0, 0, 0][f - 38];
    }

    const xc = 110, yc = 50 + xBounce;
    part(() => {
      const r = 11 + xSquash;
      const h = 11 - xSquash;
      for (let i = -r; i <= r; i++) {
        const yo = Math.round(i * h / r);
        rect(xc + i - 3, yc + yo - 3, 7, 7, 2);
        rect(xc + i - 3, yc - yo - 3, 7, 7, 2);
      }
      // Crisp bright inner engraved stripe so X pops clearly as bold red mark!
      for (let i = -r + 1; i <= r - 1; i++) {
        const yo = Math.round(i * h / r);
        rect(xc + i - 1, yc + yo - 1, 4, 4, i < 1 ? 1 : (bayer(xc + i, yc + yo) < 0.24 ? 2 : 1));
        rect(xc + i - 1, yc - yo - 1, 4, 4, i < 1 ? 1 : (bayer(xc + i, yc - yo) < 0.24 ? 2 : 1));
      }
    }, 2, 2);

    // Exciting diamond sparkles as X bounces!
    if (f >= 17 && f <= 26) {
      const s = [2, 4, 7, 7, 5, 4, 2, 2, 0, 0][f - 17];
      sparkle(127, 32, s);
      sparkle(91, 30, Math.max(0, s - 2));
    } else if (f >= 39 && f <= 44) {
      const s = [2, 4, 4, 2, 2, 0][f - 39];
      sparkle(126, 36, s);
    }

    for (let i = 0; i < main.length; i++) {
      const v = main[i];
      screen[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return treasure_clue_map_play_mono;
},
function(){
const key_lime_pie_slice_mono = (() => {
  // 爽やかな緑のキーライムパイ 12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || yi < 6 || xi > N - 7 || yi > N - 7 || !v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }

  function part(fn, edge = 2, thick = 2) {
    cur = temp;
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(6, bx0 - thick), xhi = Math.min(N - 7, bx1 + thick);
    const ylo = Math.max(6, by0 - thick), yhi = Math.min(N - 7, by1 + thick);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            hit = true; break;
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function polyFill(pts, fn) {
    let y0 = N, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, v, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps;
      const y = y0 + (y1 - y0) * i / steps;
      if (w <= 1) px(x, y, v);
      else oval(x, y, w * 0.5, w * 0.5, v);
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, 1); px(cx, cy + i, 1); }
    }, 2, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = f * Math.PI * 2 / 48;
    const sheenX = ((f % 48) / 48) * 142 - 18;
    const zestSway = Math.sin(a) * 2.8;
    main.fill(0);

    // Subtle stray cookie crumbs near bottom plate edge
    for (const [cx, cy] of [[27, 121], [32, 124], [50, 126], [103, 122]]) {
      oval(cx, cy, 2.0, 1.5, 2);
      px(cx - 1, cy - 1, 1);
    }

    // 1. Back fluted graham-cracker cookie crust wall
    part(() => {
      polyFill([[105, 45], [128, 55], [137, 96], [121, 114], [112, 105]], (x, y) => {
        const g = hash2(x >> 1, y >> 1);
        if (x >= 130 || y >= 106) return 2;
        if ((y % 9 === 0) && x > 114) return 2;
        if (g > 0.72) return 1;
        return bayer(x, y) < 0.68 ? 2 : 1;
      });
      // Top bevel highlight lip
      polyFill([[103, 43], [128, 52], [126, 59], [101, 50]], (x, y) => (bayer(x, y) < 0.25 ? 2 : 1));
    }, 2, 3);

    // 2. Main pie wedge: crunchy cookie crust base + smooth velvety lime custard filling!
    part(() => {
      // Bottom crunchy graham cookie base
      polyFill([[20, 96], [121, 116], [135, 98], [135, 108], [119, 126], [20, 105]], (x, y) => {
        const g = hash2(x >> 1, y >> 1);
        if (y > 118 || x > 127) return 2;
        if (g > 0.75) return 1;
        return bayer(x, y) < 0.66 ? 2 : 1;
      });

      // Front cut face of creamy lime custard (balanced mid-light stipple!)
      polyFill([[20, 82], [121, 87], [121, 116], [20, 96]], (x, y) => {
        const t = (x - 20) / 101;
        const yTop = 82 + t * 5;
        const depth = y - yTop;
        const dSheen = Math.abs((x - 20) + (y - 82) * 0.7 - sheenX);
        if (dSheen < 5.0) return 1;
        if (depth <= 2.5) return 1;
        if (depth > 18 || x > 110) return bayer(x, y) < 0.44 ? 2 : 1;
        return bayer(x, y) < 0.24 ? 2 : 1;
      });

      // Wide glossy top surface of lime custard wedge (clean bright white w/ subtle sheen!)
      polyFill([[20, 82], [105, 45], [123, 55], [121, 87]], (x, y) => {
        const dSheen = Math.abs((x - 22) + (y - 50) * 0.6 - sheenX);
        if (dSheen < 8.0) return 1;
        if (x > 112) return bayer(x, y) < 0.16 ? 2 : 1;
        return bayer(x, y) < 0.06 ? 2 : 1;
      });

      // Sharp crisp ridge dividing top & front faces
      seg(22, 82, 119, 87, 1, 2);
      seg(22, 84, 119, 89, 2, 1);
    }, 2, 3);

    // 3. Fresh green lime wheel slice tucked behind cream (sways gently!)
    const lx = 102 + zestSway * 0.5;
    const ly = 44 + Math.sin(a * 2) * 1.0;
    part(() => {
      oval(lx, ly, 17, 14, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.80) return v > 0.15 ? 2 : (bayer(x, y) < 0.42 ? 2 : 1);
        if (d > 0.64) return 1; // crisp white pith ring
        // Radial pulp segments!
        const ang = Math.atan2(v, u);
        if (Math.abs(Math.sin(ang * 4)) < 0.20 && d > 0.15) return 1;
        return bayer(x, y) < (u + v < 0 ? 0.22 : 0.42) ? 2 : 1;
      });
    }, 2, 2);

    // 4. Plump swirled snowy-white whipped cream rosette
    part(() => {
      oval(87, 64, 19.5, 11.8, (x, y, u, v) => {
        const ridge = Math.sin(Math.atan2(v, u) * 5) * 0.20;
        if (v + ridge > 0.42) return bayer(x, y) < 0.40 ? 2 : 1;
        if (v + ridge > 0.20 && Math.abs(Math.sin(Math.atan2(v, u) * 5)) > 0.85) return 2;
        return 1;
      });
      oval(87, 55, 13.8, 9.5, (x, y, u, v) => {
        if (v > 0.48) return bayer(x, y) < 0.34 ? 2 : 1;
        return 1;
      });
      // Soft peak curl tip
      oval(85 + zestSway * 0.3, 46, 7.0, 6.4, (x, y, u, v) => (u + v < 0.2 ? 1 : (bayer(x, y) < 0.22 ? 2 : 1)));
    }, 2, 2);

    // 5. Delicate curling lime zest ribbons swaying smoothly across pie top
    const z1 = zestSway;
    part(() => {
      seg(50, 75, 57 + z1, 70, 2, 3);
      seg(53, 73, 59 + z1, 72, 1, 2);
      seg(66, 77, 73 + z1 * 0.7, 75, 2, 3);
      seg(41, 80, 46 + z1 * 0.6, 77, 2, 2);
      seg(77, 70, 82 + z1, 68, 2, 3);
    }, 2, 1);

    // 6. Refreshing glossy sparkles
    if (f >= 10 && f <= 18) sparkle(50, 72, [0, 2, 4, 6, 5, 3, 2, 1, 0][f - 10]);
    if (f >= 28 && f <= 36) sparkle(89, 41, [0, 2, 4, 5, 4, 2, 1, 1, 0][f - 28]);
    if (f >= 40 && f <= 47) sparkle(34, 89, [0, 2, 4, 3, 2, 1, 0, 0][f - 40]);

    for (let i = 0; i < main.length; i++) {
      const v = main[i];
      screen[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return key_lime_pie_slice_mono;
},
function(){
const park_exercise_twister_mono = (() => {
  // 公園の健康ひねり運動ボード 12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  const base = new Uint8Array(N * N);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || yi < 6 || xi > N - 7 || yi > N - 7 || !v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }

  function part(fn, edge = 2, thick = 2) {
    const target = cur;
    cur = temp;
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = target;
    if (bx1 < bx0) return;
    const xlo = Math.max(6, bx0 - thick), xhi = Math.min(N - 7, bx1 + thick);
    const ylo = Math.max(6, by0 - thick), yhi = Math.min(N - 7, by1 + thick);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            hit = true; break;
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
      }
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function segThick(x0, y0, x1, y1, r, fn) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      oval(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, fn);
    }
  }

  const cx = 78;
  function buildStatic() {
    cur = base;
    // 1. Sturdy bolted circular steel base flange
    part(() => {
      oval(cx, 130, 31, 10.5, (x, y, u, v) => {
        if (v > 0.25) return bayer(x, y) < 0.68 ? 2 : 1;
        return u < -0.2 ? 1 : (bayer(x, y) < 0.30 ? 2 : 1);
      });
      // 4 bright steel anchor bolts
      for (const [bx, by] of [[cx - 21, 130], [cx + 21, 130], [cx - 9, 135], [cx + 9, 135]]) {
        rect(bx - 1, by - 1, 4, 3, (x, y, i) => (i < 2 ? 1 : 2));
      }
      // Post socket base collar
      oval(cx, 121, 14, 6.8, (x, y, u) => (u < -0.2 ? 1 : (bayer(x, y) < 0.42 ? 2 : 1)));
    }, 2, 2);

    // 2. Central yellow steel column post (bright crisp cylinder!)
    part(() => {
      for (let y = 29; y <= 120; y++) {
        for (let x = cx - 9; x <= cx + 9; x++) {
          const u = (x - cx) / 9;
          if (u < -0.35) px(x, y, 1);
          else if (u < 0.1) px(x, y, bayer(x, y) < 0.10 ? 2 : 1);
          else if (u > 0.6) px(x, y, bayer(x, y) < 0.66 ? 2 : 1);
          else px(x, y, bayer(x, y) < 0.30 ? 2 : 1);
        }
      }
      // Dark blue protective dome cap on top!
      oval(cx, 27, 12, 7.8, (x, y, u, v) => {
        if (v < -0.25 && u < 0.2) return 1;
        if (v > 0.3) return 2;
        return bayer(x, y) < 0.60 ? 2 : 1;
      });
      // Instruction plate sticker on upper post
      rect(cx - 7, 48, 14, 14, (x, y, i, j) => {
        if (i === 0 || j === 0 || i === 13 || j === 13) return 2;
        if ((j === 3 || j === 4) && i >= 2 && i <= 11) return 2;
        if ((j === 8 || j === 9) && i >= 2 && i <= 9) return 2;
        return 1;
      });
    }, 2, 3);

    // 3. Twin curved ergonomic handrails with ribbed dark-blue grip sleeves!
    for (const side of [-1, 1]) {
      part(() => {
        segThick(cx + side * 10, 35, cx + side * 35, 35, 4.6, (x, y, u, v) => {
          return v < -0.2 ? 1 : (bayer(x, y) < (v > 0.35 ? 0.62 : 0.18) ? 2 : 1);
        });
        segThick(cx + side * 35, 55, cx + side * 10, 62, 4.0, (x, y, u, v) => {
          return v < -0.2 ? 1 : (bayer(x, y) < (v > 0.35 ? 0.68 : 0.28) ? 2 : 1);
        });
        // Padded ribbed blue grip sleeve
        segThick(cx + side * 37, 35, cx + side * 37, 57, 5.5, (x, y, u) => {
          if (u < -0.45) return 1;
          if (u > 0.35) return 2;
          return (Math.round(y) % 4 < 2) ? 2 : 1;
        });
        // Weld clamp collar
        rect(cx + side * 12 - 3, 31, 6, 8, (x, y, i) => (i < 2 ? 1 : (bayer(x, y) < 0.48 ? 2 : 1)));
      }, 2, 2);
    }

    // 4. Lower swivel support arm & bearing collar under turntable
    part(() => {
      rect(cx - 7, 96, 14, 22, (x, y, i) => (i < 4 ? 1 : (i > 10 ? 2 : (bayer(x, y) < 0.22 ? 2 : 1))));
      oval(cx, 110, 18.5, 8.2, (x, y, u, v) => (v > 0.2 ? 2 : (bayer(x, y) < 0.48 ? 2 : 1)));
    }, 2, 2);
  }
  buildStatic();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = f * Math.PI * 2 / 48;
    main.set(base);
    cur = main;

    // Smooth continuous left-right waist-twist oscillation (~+-48 deg)
    const spin = Math.sin(a) * 0.85;
    const dy = 101;
    const rx = 41.5;
    const ry = 17.0;

    // 5. Rotating cobalt-blue stepping turntable disc!
    part(() => {
      // Vertical thick bevel skirt wall
      for (let t = 9; t >= 0; t--) {
        oval(cx, dy + t, rx, ry, (x, y, u) => {
          if (t >= 7) return 2;
          if (u < -0.3) return bayer(x, y) < 0.55 ? 2 : 1;
          if (u > 0.4) return 2;
          return bayer(x, y) < 0.72 ? 2 : 1;
        });
      }
      // Rotating rim notch ticks around outer skirt
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + spin;
        if (Math.sin(ang) > 0.05) {
          const nx = cx + Math.cos(ang) * (rx - 1.2);
          const ny = dy + 4.5 + Math.sin(ang) * ry;
          rect(nx - 1, ny - 1, 3, 4, (i % 3 === 0) ? 1 : (bayer(nx, ny) < 0.35 ? 2 : 1));
        }
      }

      // Rich engraved dark cobalt-blue turntable top surface!
      oval(cx, dy, rx, ry, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.90) return u + v < 0 ? 1 : 2;
        if (d < 0.22) return 1; // crisp white pivot hub cap!
        if (d < 0.27) return 2;
        return bayer(x, y) < (u + v < -0.3 ? 0.52 : 0.68) ? 2 : 1;
      });
      px(cx - 2, dy - 1, 2);

      // Pair of crisp WHITE footprint grip tread pads rotating smoothly in 3/4 ellipse!
      const cosS = Math.cos(spin);
      const sinS = Math.sin(spin);
      for (const side of [-1, 1]) {
        // Forefoot/ball pad
        for (let ly = -9.6; ly <= 0.0; ly += 0.75) {
          for (let lx = -4.6; lx <= 4.6; lx += 0.75) {
            const u = lx / 4.4, v = (ly + 4.8) / 4.8;
            if (u * u + v * v > 1.0) continue;
            const wx = (side * 19.0 + lx) * cosS - ly * sinS;
            const wy = (side * 19.0 + lx) * sinS + ly * cosS;
            px(cx + wx, dy + wy * (ry / rx), (u * u + v * v > 0.72) ? 2 : 1);
          }
        }
        // Distinct oval heel pad separated by arch gap
        for (let ly = 3.6; ly <= 9.8; ly += 0.75) {
          for (let lx = -3.4; lx <= 3.4; lx += 0.75) {
            const u = lx / 3.2, v = (ly - 6.7) / 3.1;
            if (u * u + v * v > 1.0) continue;
            const wx = (side * 19.0 + lx) * cosS - ly * sinS;
            const wy = (side * 19.0 + lx) * sinS + ly * cosS;
            px(cx + wx, dy + wy * (ry / rx), (u * u + v * v > 0.66) ? 2 : 1);
          }
        }
      }

      // Rotating curved directional arrow dashes flanking hub
      for (let k = -3; k <= 3; k++) {
        const ang1 = spin + k * 0.12;
        px(cx + Math.cos(ang1) * 32.5, dy + Math.sin(ang1) * 13.0, 1);
        const ang2 = spin + Math.PI + k * 0.12;
        px(cx + Math.cos(ang2) * 32.5, dy + Math.sin(ang2) * 13.0, 1);
      }
    }, 2, 2);

    // 6. Floating curved spin motion ticks near disc rim!
    const dir = Math.cos(a) >= 0 ? 1 : -1;
    const tShift = Math.round(Math.sin(a * 2) * 3.5);
    part(() => {
      if (dir > 0) {
        rect(cx + 47, dy + 2 + tShift, 3, 2, 1);
        rect(cx + 50, dy - 3 + tShift, 3, 2, 1);
      } else {
        rect(cx - 50, dy + 2 - tShift, 3, 2, 1);
        rect(cx - 53, dy - 3 - tShift, 3, 2, 1);
      }
    }, 2, 1);

    for (let i = 0; i < main.length; i++) {
      const v = main[i];
      screen[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return park_exercise_twister_mono;
}
]);
