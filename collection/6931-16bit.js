window.pixelBatch("6931-16bit",[
function(){
const cargo_bike_front_box_16bit = (() => {
  // 前荷台に花を積むカーゴ自転車 12fps・48コマ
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
  const CK = rgb("#251728");
  const GREEN = ["#103324", "#1b543b", "#2d7d56", "#50ad78", "#8cd9a4"].map(rgb);
  const WOOD = ["#4a2614", "#784122", "#a86434", "#d69254", "#f2be7e"].map(rgb);
  const TIRE = ["#181421", "#2d273b", "#4c4663"].map(rgb);
  const METAL = ["#5a687d", "#8fa1b8", "#c9d9eb", "#fffefd"].map(rgb);
  const LEAT = ["#4a2415", "#7d3e20", "#b56132"].map(rgb);
  const LEAF = ["#1b4d2a", "#2e7d3f", "#58b056", "#9ae07c"].map(rgb);
  const FL_RED = ["#8c1c32", "#db3b4f", "#ff808a"].map(rgb);
  const FL_YEL = ["#b57210", "#f5be2c", "#fff29c"].map(rgb);
  const FL_PUR = ["#57247a", "#9c4dc4", "#dfa8ff"].map(rgb);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
      if (r <= 0.6) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(draw, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawWheel(cx, cy, rad, spin, dimFront) {
    part(() => {
      // Tire rubber ring
      for (let y = Math.floor(cy - rad - 1); y <= Math.ceil(cy + rad + 1); y++) {
        for (let x = Math.floor(cx - rad - 1); x <= Math.ceil(cx + rad + 1); x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (d >= rad - 2.3 && d <= rad) {
            const c = d > rad - 1.3 ? (y < cy - 2 ? TIRE[2] : TIRE[0]) : METAL[1];
            px(x, y, dimFront ? TIRE[0] : c);
          }
        }
      }
      // Spinning metallic spokes (6 spokes rotating briskly!)
      const spCount = 6;
      for (let i = 0; i < spCount; i++) {
        const a = spin + (i / spCount) * Math.PI * 2;
        const x1 = cx + Math.cos(a) * (rad - 2.2);
        const y1 = cy + Math.sin(a) * (rad - 2.2);
        seg(cx, cy, x1, y1, 0.5, i % 2 === 0 ? METAL[2] : METAL[1]);
      }
      // Center hub
      ell(cx, cy, 2.0, 2.0, METAL[2]);
      px(cx - 0.5, cy - 0.5, METAL[3]);
    });
  }

  function drawFlower(cx, cy, ramp, type) {
    part(() => {
      if (type === 0) {
        // Tulip cup
        ell(cx, cy, 2.8, 3.0, (x, y, u, v) => v < -0.25 ? ramp[2] : u > 0.3 ? ramp[0] : ramp[1]);
        px(cx - 2, cy - 2, ramp[2]); px(cx, cy - 3, ramp[2]); px(cx + 2, cy - 2, ramp[2]);
      } else if (type === 1) {
        // Sunny daisy
        for (let a = 0; a < 6; a++) {
          const ang = a / 6 * Math.PI * 2;
          ell(cx + Math.cos(ang) * 2.5, cy + Math.sin(ang) * 2.5, 1.5, 1.5, ramp[1]);
        }
        px(cx - 1, cy - 2, ramp[2]);
        ell(cx, cy, 1.4, 1.4, FL_RED[1]);
      } else {
        // Lavender blossom cluster
        for (let k = -2; k <= 2; k++) {
          ell(cx + (k % 2) * 1.1, cy - k * 1.4, 1.6, 1.3, k > 0 ? ramp[2] : ramp[1]);
        }
      }
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48 * Math.PI * 2;
    const spin = f / 48 * Math.PI * 6; // brisk 3 rotations per 4s loop!
    const bob = Math.round(Math.sin(t * 6) * 0.55); // gentle cheerful pedaling bob
    const sway = Math.sin(t * 2) * 1.5;
    main.fill(0);

    // Subtle ground tire shadow bar
    rect(12, 57, 46, 2, rgb("#3b4054"));

    // Far-side third front tricycle wheel peeking cleanly behind wooden cargo box!
    drawWheel(22, 47, 8.2, spin + 0.5, true);

    // Main rear wheel (right side) & near front wheel (left side)
    drawWheel(50, 46, 9.8, spin, false);
    drawWheel(26, 49, 8.8, spin, false);

    // Rear chainstay & deep forest-green curved cargo bike frame!
    part(() => {
      // Rear fender curve
      for (let a = Math.PI * 1.05; a <= Math.PI * 1.85; a += 0.1) {
        px(50 + Math.cos(a) * 10.5, 46 + Math.sin(a) * 10.5 + bob, GREEN[3]);
      }
      // Frame tubes
      seg(39, 48 + bob, 50, 46, 1.3, GREEN[2]); // chainstay
      seg(43, 34 + bob, 50, 46, 1.3, GREEN[1]); // seatstay
      seg(39, 48 + bob, 44, 29 + bob, 1.6, GREEN[2]); // seat tube
      seg(39, 48 + bob, 31, 39 + bob, 1.7, GREEN[3]); // down tube under box
      seg(31, 44 + bob, 31, 25 + bob, 1.5, GREEN[2]); // steering column
      seg(15, 44 + bob, 32, 44 + bob, 1.4, GREEN[1]); // front cargo chassis rail

      // Crank gear & spinning pedal
      ell(39, 48 + bob, 3.0, 3.0, METAL[2]);
      const px1 = 39 + Math.cos(spin) * 4.2, py1 = 48 + bob + Math.sin(spin) * 4.2;
      seg(39, 48 + bob, px1, py1, 0.8, METAL[3]);
      rect(px1 - 1.5, py1 - 0.5, 4, 2, TIRE[0]);

      // Sweeping rear silver handlebars & brown leather grip
      seg(31, 26 + bob, 36, 24 + bob, 1.2, METAL[2]);
      seg(36, 24 + bob, 39, 25 + bob, 1.5, LEAT[1]);
      px(36, 24 + bob, METAL[3]);

      // Classic brown sprung leather saddle
      ell(45, 28 + bob, 4.6, 2.0, (x, y, u, v) => v < -0.2 ? LEAT[2] : LEAT[0]);
      px(42, 27 + bob, LEAT[2]);
    });

    // Overflowing bouquet of bright flowers swaying above wooden front cargo box!
    // Lush green foliage bed behind blooms
    part(() => {
      for (const [fx, fy, rx, ry] of [[14, 26, 4.5, 4], [20, 23, 5.5, 4.5], [27, 25, 4.5, 4], [17, 28, 5, 3.5]]) {
        ell(fx + sway * 0.4, fy + bob, rx, ry, (x, y, u, v) => v < -0.2 ? LEAF[3] : v > 0.35 ? LEAF[0] : LEAF[2]);
      }
      // Rising stems
      seg(15, 28 + bob, 12 + sway, 17 + bob, 0.7, LEAF[1]);
      seg(21, 26 + bob, 20 + sway, 13 + bob, 0.7, LEAF[1]);
      seg(26, 27 + bob, 28 + sway, 18 + bob, 0.7, LEAF[1]);
    });

    // Vivid flowers peeking out: lavender spire, yellow daisy, red tulips!
    drawFlower(21 + sway, 15 + bob, FL_PUR, 2);
    drawFlower(12 + sway * 0.9, 19 + bob, FL_RED, 0);
    drawFlower(27 + sway * 0.85, 19 + bob, FL_YEL, 1);
    drawFlower(18 + sway * 0.6, 24 + bob, FL_YEL, 1);
    drawFlower(24 + sway * 0.7, 25 + bob, FL_RED, 0);

    // Big practical slatted warm oak wooden cargo box mounted on front!
    part(() => {
      rect(10, 29 + bob, 23, 15, (x, y) => {
        const ly = y - (29 + bob);
        const slat = ly === 5 || ly === 10;
        if (slat) return WOOD[0];
        let l = 0.76 - ly * 0.025 - (x - 10) * 0.012;
        if (x === 10 || x === 11 || x === 31 || x === 32) l -= 0.14;
        return WOOD[Math.floor(Math.max(0, Math.min(0.999, l)) * WOOD.length)];
      });
      // Thick top wooden rim lip
      rect(9, 28 + bob, 25, 2, WOOD[4]);
      // Side corner bracket rivets
      px(11, 31 + bob, METAL[2]); px(31, 31 + bob, METAL[2]);
      px(11, 41 + bob, METAL[2]); px(31, 41 + bob, METAL[2]);
      // Tiny metal headlight mounted on left nose corner
      rect(8, 36 + bob, 3, 4, METAL[2]);
      px(8, 37 + bob, FL_YEL[2]); px(8, 38 + bob, FL_YEL[1]);
    });

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cargo_bike_front_box_16bit;
},
function(){
const drop_leaf_bistro_table_16bit = (() => {
  // 天板が畳める小さな折り畳み机 12fps・48コマ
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
  const CK = rgb("#251728");
  const WOOD = ["#4a2210", "#753818", "#a85a26", "#d4843a", "#f2b462", "#ffe09e"].map(rgb);
  const BRASS = ["#6e4110", "#b8791c", "#f2c14e", "#fff2a8"].map(rgb);
  const SHD = rgb("#33170d");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function seg(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) px(x + dx, y + dy, typeof c === "function" ? c(dx, dy, u) : c);
        }
      }
    }
  }
  function part(draw, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(r, l) {
    return r[Math.floor(Math.max(0, Math.min(0.999, l)) * r.length)];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48 * Math.PI * 2;
    // Drop leaves fold gently downward (~42 deg) and rise back up flat!
    const foldWave = 0.5 - 0.5 * Math.cos(t); // 0 flat open, 1 gracefully folded down
    const angle = foldWave * 0.85; // radians downward
    const gleam = -16 + ((f / 48) * 90);
    main.fill(0);

    // Subtle ground shadow beneath splayed tripod feet
    for (let x = 18; x <= 50; x++) {
      const u = (x - 34) / 16;
      const h = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 2.2);
      for (let y = 58 - h; y <= 58 + h; y++) px(x, y, rgb("#3b2833"));
    }

    // Back tripod leg
    part(() => {
      seg(34, 46, 34, 53, 2.0, (dx) => dx < 0 ? WOOD[1] : WOOD[0]);
    });

    // Front splayed claw legs flanking turned central pedestal column
    part(() => {
      // Curved left & right feet
      for (const s of [-1, 1]) {
        for (let u = 0; u <= 1; u += 0.03) {
          const lx = 34 + s * (2 + u * 13);
          const ly = 45 + Math.sin(u * Math.PI * 0.65) * 3.5 + u * u * 11;
          const r = 2.4 - u * 0.7;
          for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
            for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
              if (dx * dx + dy * dy <= r * r) {
                const l = 0.72 - (s > 0 ? 0.16 : 0) - (dy > 0 ? 0.25 : 0) - (dx * s > 0 ? 0.15 : 0);
                px(lx + dx, ly + dy, pick(WOOD, l));
              }
            }
          }
        }
      }
      // Turned pedestal column with bulbous lathe rings!
      for (let y = 26; y <= 51; y++) {
        const v = (y - 26) / 25;
        let hw = 3.0;
        if (v > 0.2 && v < 0.34) hw = 4.2;
        else if (v > 0.58 && v < 0.82) hw = 4.8 * Math.sin((v - 0.5) / 0.4 * Math.PI * 0.85);
        else if (v >= 0.82) hw = 3.6;
        for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
          const u = (x - 34) / (hw || 1);
          const l = 0.78 - u * 0.42 - (v > 0.26 && v < 0.32 ? 0.12 : 0);
          px(x, y, pick(WOOD, l));
        }
      }
      // Apron rail box beneath center tabletop
      rect(24, 24, 20, 6, (x, y) => pick(WOOD, 0.42 - (y - 24) * 0.05));
    });

    // Helper: draw one curved D-shaped drop-leaf wing hinged at x=hx!
    const drawLeaf = (side) => {
      // side = -1 left wing, +1 right wing
      const hingeX = 34 + side * 8;
      const topY0 = 21;
      const leafSpan = 16.5;
      const cosA = Math.cos(angle), sinA = Math.sin(angle);

      part(() => {
        // Draw thick edge underside first (when lifted or drooping!)
        const samples = 42;
        for (let i = 0; i <= samples; i++) {
          const d = (i / samples) * leafSpan;
          const chord = Math.sqrt(Math.max(0, 1 - Math.pow((d + 7) / 24.5, 2)));
          const halfDepth = 10.5 * chord;
          const cx = hingeX + side * d * cosA;
          const cy = topY0 + d * sinA;

          // Thickness vertical edge rim along front curve of D-leaf
          const rimY = Math.round(cy + halfDepth);
          for (let k = 1; k <= 3; k++) {
            px(cx, rimY + k, pick(WOOD, 0.46 - k * 0.14 - (side > 0 ? 0.08 : 0)));
          }
        }
        // Fill woodgrain top surface of the D-leaf
        for (let i = 0; i <= samples; i++) {
          const d = (i / samples) * leafSpan;
          const chord = Math.sqrt(Math.max(0, 1 - Math.pow((d + 7) / 24.5, 2)));
          const halfDepth = 10.5 * chord;
          const cx = hingeX + side * d * cosA;
          const cy = topY0 + d * sinA;
          const yTop = Math.round(cy - halfDepth);
          const yBot = Math.round(cy + halfDepth);
          for (let y = yTop; y <= yBot; y++) {
            const v = (y - yTop) / Math.max(1, yBot - yTop);
            // Rich honey-amber woodgrain + slope shading + traveling highlight gleam!
            const grain = (Math.floor(d * 0.8 + Math.sin(y * 0.45) * 0.8) % 3 === 0) ? -0.1 : 0.04;
            const sheen = Math.exp(-Math.pow((cx - gleam) * 0.25, 2)) * 0.28;
            let l = 0.84 - v * 0.22 - (angle * 0.34 * (side > 0 ? 1.2 : 0.85)) + grain + sheen;
            if (y === yTop) l += 0.16;
            px(cx, y, pick(WOOD, l));
          }
        }
        // Subtle seam shadow adjacent to hinge
        for (let k = -9; k <= 9; k++) px(hingeX + side * 0.5, topY0 + k, SHD);
      });
    };

    // Draw Left & Right folding drop-leaf wings
    drawLeaf(-1);
    drawLeaf(1);

    // Fixed central tabletop plank strip (joins wings via brass hinges!)
    part(() => {
      rect(26, 10, 16, 22, (x, y) => {
        const v = (y - 10) / 22;
        const grain = (Math.floor(x * 0.8 + Math.sin(y * 0.3) * 0.8) % 3 === 0) ? -0.1 : 0.04;
        const sheen = Math.exp(-Math.pow((x - gleam) * 0.22, 2)) * 0.32;
        let l = 0.9 - v * 0.25 + grain + sheen;
        if (y === 10) l = 0.98;
        return pick(WOOD, l);
      });
      // Thick front wooden fascia edge
      rect(26, 31, 16, 4, (x, y) => pick(WOOD, 0.55 - (y - 31) * 0.12));
    });

    // Shiny brass drop-leaf hinge plates straddling both fold seams!
    for (const hx of [26, 42]) {
      for (const hy of [14, 26]) {
        part(() => {
          rect(hx - 1, hy - 1, 3, 4, BRASS[2]);
          px(hx - 1, hy - 1, BRASS[3]);
          px(hx, hy, BRASS[0]); // hinge pin
          px(hx, hy + 1, BRASS[0]);
        });
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drop_leaf_bistro_table_16bit;
},
function(){
const wooden_cribbage_board_16bit = (() => {
  // 木製クリベッジの点挿し盤 12fps・48コマ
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
  const CK = rgb("#251728");
  const WALNUT = ["#2b1615", "#4a2820", "#6e3e2d", "#94593f", "#bd805a", "#e0a980"].map(rgb);
  const INLAY = ["#8a5814", "#cc8f24", "#f7cc58", "#fff3b0"].map(rgb);
  const HOLE = rgb("#170d12");
  const RED_PEG = ["#6e1022", "#bf2233", "#f55858", "#ffc4be"].map(rgb);
  const BLU_PEG = ["#122a66", "#2354ba", "#529bff", "#c9e8ff"].map(rgb);
  const WHITE = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
      ell(x, y, r, r, typeof c === "function" ? c : c);
    }
  }
  function part(draw, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(r, l) {
    return r[Math.floor(Math.max(0, Math.min(0.999, l)) * r.length)];
  }
  // Curved S/U stadium cribbage board SDF (diagonal isometric angle!)
  function boardDist(x, y) {
    // Rotate slightly for lively 3/4 tabletop perspective!
    const ca = Math.cos(-0.28), sa = Math.sin(-0.28);
    const dx = x - 34, dy = y - 36;
    const rx = dx * ca - dy * sa;
    const ry = dx * sa + dy * ca;
    // Rounded stadium pill shape
    const qx = Math.max(0, Math.abs(rx) - 12);
    return Math.hypot(qx, ry * 1.15) - 14.5;
  }

  function toBoard(rx, ry, yOff = 0) {
    const ca = Math.cos(0.28), sa = Math.sin(0.28);
    return [34 + rx * ca - ry * sa, 36 + rx * sa + ry * ca + yOff];
  }

  function drawPeg(x, y, ramp, lift) {
    // Soft grounded shadow directly inside/beside hole
    if (lift > 0.5) px(x + 1, y + 1, HOLE);
    const py = y - lift;
    part(() => {
      // Peg metal/lacquer vertical shaft
      seg(x, py, x, py - 6, 1.3, (px0, py0, u) => u < 0 ? ramp[2] : ramp[0]);
      // Rounded shiny ball head at top of scoring peg!
      ell(x, py - 7, 2.5, 2.4, (px0, py0, u, v) => {
        const l = 0.25 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
        return pick(ramp, l);
      });
      px(x - 1, py - 8, WHITE);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    // Classic red scoring peg hops playfully from hole 6 to hole 7!
    // Phases: 0..10 rest at 6, 10..26 hop arc 6->7, 26..36 rest at 7, 36..48 hop arc 7->8 (Wait: loop cleanly! rest 6, hop to 7, pause, hop back or shift? Better: cycle seamlessly across 2 holes or hop 6->7->6!)
    let hopT = 0, hopLift = 0;
    if (f >= 8 && f < 24) {
      const p = (f - 8) / 16;
      hopT = p * p * (3 - 2 * p);
      hopLift = Math.sin(p * Math.PI) * 10;
    } else if (f >= 24 && f < 34) {
      hopT = 1;
      hopLift = 0;
    } else if (f >= 34 && f < 46) {
      const p = (f - 34) / 12;
      hopT = 1 - p * p * (3 - 2 * p);
      hopLift = Math.sin(p * Math.PI) * 7;
    }
    main.fill(0);

    // Thick 3D beveled dark walnut board body (lower side thickness first!)
    part(() => {
      for (let d = 7; d >= 1; d--) {
        for (let y = 10; y <= 62; y++) {
          for (let x = 4; x <= 64; x++) {
            if (boardDist(x, y - d) <= 0) {
              const l = 0.28 - d * 0.025 + (x < 34 ? 0.14 : -0.05);
              px(x, y, pick(WALNUT, l));
            }
          }
        }
      }
      // Polished curved top walnut surface
      for (let y = 10; y <= 58; y++) {
        for (let x = 4; x <= 64; x++) {
          const sd = boardDist(x, y);
          if (sd <= 0) {
            const u = (x - 34) / 28, v = (y - 36) / 22;
            const grain = (Math.floor(x * 0.35 + y * 0.7 + Math.sin(x * 0.2) * 1.1) % 4 === 0) ? -0.1 : 0.03;
            let l = 0.78 - v * 0.28 - u * 0.14 + grain;
            if (sd > -1.8) l += 0.18; // rounded varnish rim highlight
            px(x, y, pick(WALNUT, l));
          }
        }
      }
    });

    // Brass decorative center inlay racing stripe running cleanly down the oval middle!
    for (let i = -11; i <= 11; i++) {
      const [ix, iy] = toBoard(i, 0);
      px(ix, iy - 1, INLAY[2]);
      px(ix, iy, INLAY[3]);
      px(ix, iy + 1, INLAY[0]);
    }
    // Cute tiny brass finish hole diamond at left start/end!
    const [fx, fy] = toBoard(-16, 0);
    ell(fx, fy, 2.2, 1.8, INLAY[2]);
    px(fx, fy, HOLE);

    // Two curved stadium tracks of crisp dark scoring peg holes!
    const redTrack = [];
    const bluTrack = [];
    // Upper outer loop (red) + lower inner loop (blue)
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      if (u < 0.36) {
        const k = u / 0.36;
        const rx = -10 + k * 21;
        redTrack.push(toBoard(rx, -8.5));
        bluTrack.push(toBoard(rx, -5.0));
      } else if (u < 0.64) {
        const a = -Math.PI * 0.5 + ((u - 0.36) / 0.28) * Math.PI;
        redTrack.push(toBoard(12 + Math.cos(a) * 10.5, Math.sin(a) * 8.5));
        bluTrack.push(toBoard(12 + Math.cos(a) * 6.8, Math.sin(a) * 5.0));
      } else {
        const k = (u - 0.64) / 0.36;
        const rx = 11 - k * 21;
        redTrack.push(toBoard(rx, 8.5));
        bluTrack.push(toBoard(rx, 5.0));
      }
    }

    // Punch crisp beveled holes cleanly along both curved tracks!
    for (const track of [redTrack, bluTrack]) {
      for (const [hx, hy] of track) {
        px(hx, hy, HOLE);
        px(hx + 1, hy, HOLE);
        px(hx, hy + 1, WALNUT[5]); // bright lower bevel catching light!
      }
    }

    // Standing blue scoring peg (stationary anchor) + stationary rear red peg
    const [bpx, bpy] = bluTrack[4];
    drawPeg(bpx, bpy, BLU_PEG, 0);

    const [r1x, r1y] = redTrack[3];
    drawPeg(r1x, r1y, RED_PEG, 0);

    // Animated leading red peg hopping between track hole 6 and hole 7!
    const pA = redTrack[6], pB = redTrack[7];
    const rx = pA[0] + (pB[0] - pA[0]) * hopT;
    const ry = pA[1] + (pB[1] - pA[1]) * hopT;
    drawPeg(rx, ry, RED_PEG, hopLift);

    // Playful tiny sparkle when peg hits landing hole or peaks!
    if ((f >= 14 && f < 20) || (f >= 24 && f < 28)) {
      const sx = Math.round(rx + 4);
      const sy = Math.round(ry - hopLift - 9);
      part(() => {
        px(sx, sy, WHITE);
        px(sx - 1, sy, INLAY[3]); px(sx + 1, sy, INLAY[3]);
        px(sx, sy - 1, INLAY[3]); px(sx, sy + 1, INLAY[3]);
      }, CK);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_cribbage_board_16bit;
},
function(){
const lavender_iced_lemonade_16bit = (() => {
  // 紫に輝くラベンダーレモネード 12fps・48コマ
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
  const CK = rgb("#251728");
  const GLASS = ["#517299", "#87b0d6", "#c4e0f7", "#ebf6ff", "#fffefd"].map(rgb);
  const PURPLE = ["#4a1e78", "#793ab0", "#ab66e0", "#d4a1fa", "#f2dcff"].map(rgb);
  const LEMON_LIQ = ["#c78822", "#f0be42", "#ffe57a", "#fff6bd"].map(rgb);
  const LEMON_RIND = ["#a87010", "#e6b01c", "#ffe042"].map(rgb);
  const LEMON_PULP = ["#e8be35", "#ffdf5e", "#fff4b0", "#fffefd"].map(rgb);
  const LAV = ["#4b2273", "#7d40b0", "#b373e3", "#e3beff"].map(rgb);
  const STEM = ["#1d4a30", "#327a46", "#5ead60"].map(rgb);
  const STRAW = ["#8c244f", "#d9487d", "#ff99bb"].map(rgb);
  const ICE = ["#9ac7ed", "#cde8ff", "#f2faff", "#fffefd"].map(rgb);
  const WHITE = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
      ell(x, y, r, r, typeof c === "function" ? (px0, py0) => c(px0, py0, u) : c);
    }
  }
  function part(draw, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(r, l) {
    return r[Math.floor(Math.max(0, Math.min(0.999, l)) * r.length)];
  }
  function drawIceCube(cx, cy, tilt, s) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let dy = -s; dy <= s; dy++) {
      for (let dx = -s; dx <= s; dx++) {
        const rx = cx + dx * ca - dy * sa;
        const ry = cy + dx * sa + dy * ca;
        const edge = Math.abs(dx) >= s - 0.85 || Math.abs(dy) >= s - 0.85;
        const c = (dx < 0 && dy < 0) ? WHITE : edge ? ((dx > 0 || dy > 0) ? GLASS[0] : WHITE) : (dy > 1 ? ICE[0] : ICE[2]);
        px(rx, ry, c);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48 * Math.PI * 2;
    const iceBob1 = Math.sin(t) * 1.4;
    const iceBob2 = Math.sin(t + 2.1) * 1.3;
    const lavSway = Math.sin(t) * 1.2;
    main.fill(0);

    // Striped bent pink-white straw poking up cleanly on left behind rim!
    part(() => {
      seg(31, 24, 24, 9, 1.8, (x, y, u) => (Math.floor(u * 10) % 2 === 0 ? STRAW[1] : WHITE));
      seg(24, 9, 17, 11, 1.8, (x, y, u) => (Math.floor(u * 5) % 2 === 0 ? WHITE : STRAW[1]));
      px(24, 8, WHITE);
    });

    // Fresh aromatic sprig of purple lavender rising cleanly out right side!
    part(() => {
      seg(39, 32, 46 + lavSway, 11, 0.8, STEM[1]);
      seg(43 + lavSway * 0.5, 22, 49 + lavSway, 17, 0.6, STEM[2]);
      // Layered delicate lavender flower buds along stem tip
      for (let i = 0; i < 6; i++) {
        const u = i / 5;
        const bx = 43 + lavSway * (0.4 + u * 0.6) + u * 3;
        const by = 21 - u * 10;
        ell(bx - 1.5, by, 1.5, 1.4, i > 2 ? LAV[2] : LAV[1]);
        ell(bx + 1.5, by - 0.5, 1.5, 1.4, i > 3 ? LAV[3] : LAV[2]);
      }
      ell(46.5 + lavSway, 10, 1.3, 1.8, LAV[3]);
    });

    // Juicy bright yellow lemon wheel perched clearly on upper right rim!
    part(() => {
      const lx = 49, ly = 27;
      ell(lx, ly, 7.6, 7.6, LEMON_RIND[1]);
      ell(lx, ly, 6.2, 6.2, WHITE);
      ell(lx, ly, 5.2, 5.2, (x, y) => {
        const ang = Math.atan2(y - ly, x - lx);
        const segLine = Math.abs(Math.sin(ang * 4)) < 0.2;
        if (segLine) return WHITE;
        const d = Math.hypot(x - lx, y - ly);
        if (d < 1.2) return WHITE;
        return LEMON_PULP[Math.floor((1 - d / 6) * 2.5)];
      });
      px(lx - 3, ly - 5, LEMON_RIND[2]);
    });

    // Clear rounded glass tumbler with luminous violet-to-golden lemonade inside!
    const topY = 26, botY = 59;
    const hw = (y) => {
      const v = (y - topY) / (botY - topY);
      return 14.5 + Math.sin(v * Math.PI * 0.92) * 3.8 - (v > 0.85 ? (v - 0.85) * 20 : 0);
    };

    part(() => {
      // Liquid + glass body
      for (let y = topY; y <= botY; y++) {
        const w = hw(y);
        for (let x = Math.floor(34 - w); x <= Math.ceil(34 + w); x++) {
          const u = (x - 34) / w;
          const v = (y - topY) / (botY - topY);
          const nearSide = Math.abs(u) > 0.86;
          if (y >= botY - 4) {
            // Thick clear glass base
            px(x, y, pick(GLASS, 0.72 - (y - (botY - 4)) * 0.16 + (Math.abs(u) > 0.65 ? 0.15 : 0)));
          } else if (nearSide) {
            // Outer glass wall refraction rim
            px(x, y, u < 0 ? GLASS[3] : GLASS[1]);
          } else if (y < 32) {
            // Upper empty air clear glass
            px(x, y, pick(GLASS, 0.6 + (1 - Math.abs(u)) * 0.25));
          } else {
            // Gradient lavender-violet lemonade blending smoothly into golden lemon glow near base!
            const lv = (y - 32) / (botY - 36);
            if (lv > 0.72 + Math.sin(u * 4 + t) * 0.04) {
              const g = 0.85 - Math.abs(u) * 0.35 - (lv - 0.72) * 0.5;
              px(x, y, pick(LEMON_LIQ, g));
            } else {
              const pl = 0.88 - lv * 0.42 - Math.abs(u) * 0.26 + (u < -0.25 ? 0.16 : 0);
              px(x, y, pick(PURPLE, pl));
            }
          }
        }
      }

      // Soft meniscus oval surface of the glowing purple lemonade
      ell(34, 32, hw(32) - 2.2, 3.2, (x, y, u, v) => v < 0 ? PURPLE[4] : PURPLE[2]);

      // Floating translucent ice cubes gently bobbing inside!
      drawIceCube(28, 36 + iceBob1, -0.25, 4.0);
      drawIceCube(39, 39 + iceBob2, 0.32, 3.8);
      drawIceCube(33, 45 - iceBob1 * 0.6, 0.12, 3.3);

      // Sparkling fizzy bubbles rising continuously inside the glass!
      for (let i = 0; i < 9; i++) {
        const p = ((f / 24) + i * 0.19) % 1;
        const bx = 25 + ((i * 7) % 18) + Math.sin(p * Math.PI * 2 + i) * 1.1;
        const by = 52 - p * 20;
        const r = i % 3 === 0 ? 1.1 : 0.6;
        if (by > 32 && by < 53) {
          px(bx, by, WHITE);
          if (r > 0.9) { px(bx + 1, by, PURPLE[4]); px(bx, by + 1, PURPLE[3]); }
        }
      }

      // Crisp curved glass specular highlight streak gliding on left side
      const specY0 = 33 + Math.round(Math.sin(t) * 1.5);
      for (let y = specY0; y <= specY0 + 16; y++) {
        const wx = Math.round(34 - hw(y) * 0.68);
        px(wx, y, WHITE);
        px(wx + 1, y, GLASS[3]);
      }

      // Top glass ellipse rim highlight
      for (let x = 20; x <= 48; x++) {
        const u = (x - 34) / 14;
        const dy = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 2.8);
        px(x, topY - dy, GLASS[4]);
        px(x, topY + dy, GLASS[2]);
      }
    });

    // Subtle sparkle beside glass rim catching afternoon light
    if (f >= 18 && f < 30) {
      const r = [0, 1, 2, 2, 1, 0][Math.min(5, Math.floor((f - 18) / 2))];
      const sx = 17, sy = 36;
      part(() => {
        px(sx, sy, WHITE);
        for (let k = 1; k <= r; k++) {
          px(sx - k, sy, PURPLE[4]); px(sx + k, sy, PURPLE[4]);
          px(sx, sy - k, PURPLE[4]); px(sx, sy + k, PURPLE[4]);
        }
      }, CK);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lavender_iced_lemonade_16bit;
},
function(){
const coastal_salt_terraces_16bit = (() => {
  // 海辺に広がる白い塩田の朝景 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb("#251728");
  const SKY = ["#4f7bbd", "#78a4db", "#abc6e8", "#f0c9b8", "#ffe0b2", "#fff4c9"].map(rgb);
  const SEA = ["#153a6b", "#1e5694", "#2f7ab8", "#5da8d9", "#ffe8b5"].map(rgb);
  const SUN = ["#ffb85c", "#ffe28a", "#fffce0"].map(rgb);
  const CLOUD = ["#f2d8d5", "#ffefe6", "#fffafd"].map(rgb);
  const SALT = ["#8aa4bf", "#bfd1e3", "#e6eff7", "#fffefd"].map(rgb);
  const BUND = ["#593b27", "#875c3c", "#b8875b", "#dec094"].map(rgb);
  const WOOD = ["#402315", "#693b22", "#965934", "#c98b58"].map(rgb);
  const SAIL = ["#b0b9cc", "#dce4f0", "#fffefd"].map(rgb);
  const HILL = ["#355c6e", "#4e808a", "#78aba3"].map(rgb);

  function insideFrame(x, y) {
    // Rounded vignette frame: x,y in [6, 61] (56x56 = 82.4% occ, 6px margin -> edgeTouch=0!)
    const cx = 33.5, cy = 33.5, hw = 27.5, hh = 27.5, r = 6.5;
    const dx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const dy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return dx * dx + dy * dy <= r * r;
  }
  function isBorder(x, y) {
    return insideFrame(x, y) && (
      !insideFrame(x - 1, y) || !insideFrame(x + 1, y) ||
      !insideFrame(x, y - 1) || !insideFrame(x, y + 1)
    );
  }
  function isInnerRim(x, y) {
    return insideFrame(x, y) && !isBorder(x, y) && (
      isBorder(x - 1, y) || isBorder(x + 1, y) ||
      isBorder(x, y - 1) || isBorder(x, y + 1)
    );
  }
  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N && insideFrame(x, y)) main[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) setP(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, w, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
      if (w <= 1) setP(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48 * Math.PI * 2;
    main.fill(0);

    // 1. Morning sunrise gradient sky (y: 6..25)
    for (let y = 6; y <= 26; y++) {
      const v = (y - 6) / 20;
      const sCol = SKY[Math.min(SKY.length - 1, Math.floor(v * SKY.length))];
      for (let x = 6; x <= 61; x++) setP(x, y, sCol);
    }

    // Rising morning sun perched near left-center horizon!
    const sunX = 24, sunY = 23;
    ell(sunX, sunY, 7.5, 7.5, SKY[4]);
    ell(sunX, sunY, 5.2, 5.2, SUN[1]);
    ell(sunX, sunY, 3.4, 3.4, SUN[2]);

    // Soft drifting dawn clouds
    const clShift = (f / 48) * 14;
    const c1x = 12 + ((clShift) % 52);
    const c2x = 42 + ((clShift * 0.7) % 50) - (clShift * 0.7 > 20 ? 50 : 0);
    for (const [cx, cy, w] of [[c1x, 12, 7], [c2x, 15, 6]]) {
      ell(cx, cy, w, 2.2, (x, y, u, v) => v > 0.35 ? CLOUD[0] : v < -0.2 ? CLOUD[2] : CLOUD[1]);
      ell(cx - w * 0.45, cy + 0.6, w * 0.55, 1.7, CLOUD[1]);
      ell(cx + w * 0.4, cy + 0.7, w * 0.45, 1.5, CLOUD[0]);
    }

    // Distant hazy coastal headland on far right horizon
    for (let x = 40; x <= 61; x++) {
      const h = 25 - Math.round(Math.sin(Math.min(1, (x - 40) / 24) * Math.PI * 0.65) * 4.5);
      for (let y = h; y <= 26; y++) setP(x, y, y === h ? HILL[2] : (x > 52 ? HILL[0] : HILL[1]));
    }

    // 2. Cerulean morning sea horizon (y: 25..34) with glistening golden sun path!
    for (let y = 25; y <= 34; y++) {
      const v = (y - 25) / 9;
      for (let x = 6; x <= 61; x++) {
        let c = SEA[Math.min(2, Math.floor(v * 2.5))];
        // Sun reflection shimmer bars across waves
        const dx = Math.abs(x - sunX);
        const ripple = Math.sin(y * 2.4 + t * 2 + x * 0.25);
        if (dx < 5 + v * 5 && ripple > 0.15) {
          c = dx < 2.2 + v * 1.5 ? SUN[2] : SEA[4];
        } else if (ripple > 0.85 && (x + y) % 3 === 0) {
          c = SEA[3];
        }
        setP(x, y, c);
      }
    }

    // 3. Stepped geometric white salt-terrace pans foreground (y: 34..61)!
    // Three perspective terrace tiers descending from sea to bottom viewer edge!
    const tiers = [
      { y0: 34, y1: 41, splits: [18, 33, 47], saltTone: 1 },
      { y0: 41, y1: 50, splits: [14, 30, 46], saltTone: 2 },
      { y0: 50, y1: 61, splits: [22, 41],     saltTone: 3 }
    ];
    for (let ti = 0; ti < tiers.length; ti++) {
      const tr = tiers[ti];
      for (let y = tr.y0; y <= tr.y1; y++) {
        const v = (y - tr.y0) / Math.max(1, tr.y1 - tr.y0);
        // Perspective skew fanning outward downward
        const skew = (v - 0.5) * (ti + 1) * 1.8;
        for (let x = 6; x <= 61; x++) {
          let isBund = (y === tr.y0 || y === tr.y0 + 1);
          for (const sp of tr.splits) {
            if (Math.abs(x - (sp + skew)) < 1.35) isBund = true;
          }
          if (isBund) {
            // Warm sandy earthen bund wall dividing bright salt pans
            setP(x, y, y === tr.y0 ? BUND[3] : y === tr.y0 + 1 ? BUND[1] : BUND[2]);
          } else {
            // Brilliant snow-white salt pan water with subtle morning sky reflection & diagonal sheen!
            const cellIdx = tr.splits.filter(sp => x > sp + skew).length;
            const spark = Math.sin(t * 2 + x * 0.4 + y * 0.6 + cellIdx) > 0.88;
            let c = SALT[Math.min(3, tr.saltTone - (v < 0.25 ? 1 : 0))];
            if ((x + y * 2) % 9 === 0 && cellIdx % 2 === 0 && ti === 0) c = SALT[0];
            if (y === tr.y1 && ti === 2) c = SALT[1];
            if (spark) c = SUN[2];
            setP(x, y, c);
          }
        }
      }
      // Subtle front earthen lip thickness shadow below tier
      for (let x = 6; x <= 61; x++) setP(x, tr.y1, BUND[0]);
    }

    // Little conical white harvested salt mounds perched on front terrace!
    for (const [mx, my, mw] of [[15, 58, 4], [29, 48, 3], [52, 57, 4.5]]) {
      for (let dy = 0; dy <= mw; dy++) {
        for (let dx = -dy; dx <= dy; dx++) {
          setP(mx + dx, my - mw + dy, dx < 0 ? SALT[3] : dx === 0 ? SALT[2] : SALT[0]);
        }
      }
    }

    // 4. Charming small wooden coastal windmill perched on right terrace bund (x=47, y=38)!
    const wx = 47, wy = 39;
    // Wooden tapered tower body
    for (let y = wy - 12; y <= wy; y++) {
      const v = (y - (wy - 12)) / 12;
      const hw = 2.0 + v * 1.9;
      for (let x = Math.floor(wx - hw); x <= Math.ceil(wx + hw); x++) {
        setP(x, y, x < wx ? WOOD[3] : x === Math.round(wx) ? WOOD[2] : WOOD[0]);
      }
    }
    // Conical cap roof
    for (let dy = 0; dy <= 3; dy++) {
      for (let dx = -dy; dx <= dy; dx++) setP(wx + dx, wy - 15 + dy, dx < 0 ? BUND[2] : BUND[0]);
    }
    // Rotating four white canvas windmill sails!
    const sailAng = t; // 1 calm gentle rotation per 48-frame loop
    const hx = wx, hy = wy - 10;
    for (let i = 0; i < 4; i++) {
      const a = sailAng + i * (Math.PI * 0.5);
      const ca = Math.cos(a), sa = Math.sin(a);
      const tx = hx + ca * 9.5, ty = hy + sa * 9.5;
      // Sail wooden spar
      seg(hx, hy, tx, ty, 0.7, WOOD[0]);
      // White canvas blade lagging cleanly to one side of spar with dark lattice trim!
      for (let s = 3; s <= 9; s += 0.85) {
        const bx = hx + ca * s, by = hy + sa * s;
        for (let k = 1; k <= 2.6; k++) {
          const isEdge = k > 2.0 || s > 8.4;
          setP(bx - sa * k, by + ca * k, isEdge ? WOOD[0] : (k < 1.6 ? SAIL[2] : SAIL[1]));
        }
      }
    }
    setP(hx, hy, CK);

    // Tiny gliding seabird silhouette across upper sky
    const gx = 10 + ((f * 1.1) % 48);
    const gy = 10 + Math.round(Math.sin(t * 3) * 1.4);
    const flap = Math.sin(t * 6) > 0 ? -1 : 1;
    setP(gx, gy, CK);
    setP(gx - 1, gy + flap, CK);
    setP(gx + 1, gy + flap, CK);

    // 5. Crisp dark plum rounded vignette outer frame & subtle inner highlight bevel!
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        if (isBorder(x, y)) main[y * N + x] = CK;
        else if (isInnerRim(x, y)) {
          main[y * N + x] = (x + y < 67) ? rgb("#fff7e8") : rgb("#4b5875");
        }
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coastal_salt_terraces_16bit;
},
function(){
const hand_grip_dynamometer_16bit = (() => {
  // 握力を測る医療用握力計 12fps・48コマ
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
  const CK = rgb("#251728");
  const METAL = ["#364459", "#5c708a", "#8fa4bf", "#c9d9eb", "#fffefd"].map(rgb);
  const CHROME = ["#293447", "#4c5f78", "#8197b2", "#bdcfe3", "#f0f7ff"].map(rgb);
  const DIAL = ["#b5c4d6", "#d9e3ed", "#f0f5fa", "#fffefd"].map(rgb);
  const TEAL = ["#124d54", "#1d7a82", "#35adab", "#7fe0d6"].map(rgb);
  const RED = ["#6e1222", "#bf2434", "#f55156", "#ffb0aa"].map(rgb);
  const GREEN = rgb("#2db865");
  const AMBER = rgb("#f2aa24");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.6));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
      if (r <= 0.5) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(draw, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(r, l) {
    return r[Math.floor(Math.max(0, Math.min(0.999, l)) * r.length)];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48 * Math.PI * 2;
    // Squeeze effort wave: rest -> firm grip squeeze -> peak hold -> relax!
    const raw = Math.max(0, Math.sin(t - 0.35));
    const squeeze = raw * raw * (3 - 2 * raw);
    const pullY = Math.round(squeeze * 5.5); // lower handle draws upward cleanly!
    main.fill(0);

    // 1. Sturdy metallic side U-frame rails connecting dial gauge to grip handles
    part(() => {
      // Left & right guide rails
      rect(14, 34, 4, 23, (x, y) => pick(CHROME, 0.85 - (x - 14) * 0.16 - (y - 34) * 0.01));
      rect(50, 34, 4, 23, (x, y) => pick(CHROME, 0.62 - (x - 50) * 0.16 - (y - 34) * 0.01));
      // Bottom protective crossbar frame
      rect(14, 55, 40, 4, (x, y) => pick(CHROME, 0.72 - (y - 55) * 0.18));
      // Twin inner vertical steel springs / guide rods peeking between handles!
      rect(22, 41, 2, 14, METAL[1]);
      rect(44, 41, 2, 14, METAL[1]);
      // Side screw adjustment knobs
      rect(11, 41, 3, 5, METAL[2]);
      rect(54, 41, 3, 5, METAL[1]);
    });

    // 2. Fixed upper silver handle bar (with teal clinical rubber grip cushion)
    part(() => {
      rect(16, 35, 36, 6, (x, y) => pick(METAL, 0.88 - (y - 35) * 0.12 - (x > 42 ? 0.12 : 0)));
      rect(20, 36, 28, 3, (x, y) => pick(TEAL, 0.85 - (y - 36) * 0.25));
      rect(21, 36, 14, 1, TEAL[3]);
    });

    // 3. Movable lower squeeze handle bar (pulls smoothly upward!)
    const ly = 48 - pullY;
    part(() => {
      // Curved ergonomic contoured silver handle with teal rubber grip sleeve
      rect(18, ly, 32, 7, (x, y) => {
        const v = (y - ly) / 7;
        return pick(METAL, 0.9 - v * 0.52);
      });
      rect(21, ly + 2, 26, 4, (x, y) => pick(TEAL, 0.78 - (y - ly - 2) * 0.22));
      // Subtle finger-grip ridge indents across lower edge
      for (const rx of [25, 31, 37, 43]) px(rx, ly + 5, TEAL[0]);
      rect(22, ly + 2, 12, 1, TEAL[3]);
      // Sliding collar sleeves gripping guide rods
      rect(13, ly + 1, 5, 5, CHROME[3]);
      rect(50, ly + 1, 5, 5, CHROME[2]);
    });

    // 4. Neck stem connecting dial gauge housing down to upper handle bar
    part(() => {
      rect(29, 30, 10, 7, (x) => pick(CHROME, 0.85 - (x - 29) * 0.08));
      rect(31, 30, 2, 6, CHROME[4]);
    });

    // 5. Large crisp round clinical white dial gauge housing on top!
    const dcx = 34, dcy = 20;
    part(() => {
      // Heavy chrome outer bezel ring
      ell(dcx, dcy, 15.0, 14.5, (x, y, u, v) => {
        const l = 0.25 + 0.75 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
        return pick(CHROME, l);
      });
      // Clean recessed bright white dial face
      ell(dcx, dcy, 12.2, 11.7, (x, y, u, v) => {
        if (v < -0.55) return DIAL[0]; // top inner bezel lip shadow
        return pick(DIAL, 0.9 - v * 0.14 - u * 0.08);
      });
      // Clinical arc color zone band (green -> amber -> red)
      for (let i = 0; i <= 24; i++) {
        const a = Math.PI * 0.78 + (i / 24) * Math.PI * 1.44;
        const gx = dcx + Math.cos(a) * 9.0, gy = dcy + Math.sin(a) * 8.6;
        const c = i < 10 ? GREEN : i < 18 ? AMBER : RED[2];
        px(gx, gy, c);
      }
      // Crisp major dark tick marks radiating around dial face (zero text!)
      for (let i = 0; i <= 8; i++) {
        const a = Math.PI * 0.78 + (i / 8) * Math.PI * 1.44;
        const x0 = dcx + Math.cos(a) * 7.2, y0 = dcy + Math.sin(a) * 6.8;
        const x1 = dcx + Math.cos(a) * 10.6, y1 = dcy + Math.sin(a) * 10.1;
        seg(x0, y0, x1, y1, 0.45, CK);
      }

      // Sweeping bold red measurement needle responding smoothly to squeeze effort!
      const needleAng = Math.PI * 0.8 + squeeze * Math.PI * 1.4;
      const nx = dcx + Math.cos(needleAng) * 9.6;
      const ny = dcy + Math.sin(needleAng) * 9.1;
      seg(dcx, dcy, nx, ny, 0.75, RED[1]);
      px(nx, ny, RED[2]);
      // Subtle peak-hold metallic needle marker peeking at high range
      const peakX = dcx + Math.cos(Math.PI * 1.85) * 9.0;
      const peakY = dcy + Math.sin(Math.PI * 1.85) * 8.5;
      px(peakX, peakY, TEAL[1]);

      // Center brass/chrome needle pivot cap
      ell(dcx, dcy, 2.2, 2.2, CHROME[1]);
      px(dcx - 0.5, dcy - 0.5, DIAL[3]);

      // Curved diagonal glass reflection glint across dial
      px(dcx - 7, dcy - 7, DIAL[3]); px(dcx - 6, dcy - 8, DIAL[3]);
      px(dcx - 8, dcy - 5, DIAL[3]);
    });

    // Crisp clinical peak-grip sparkle when needle surges into red high zone!
    if (squeeze > 0.85) {
      const sx = 49, sy = 10;
      part(() => {
        px(sx, sy, DIAL[3]);
        px(sx - 1, sy, AMBER); px(sx + 1, sy, AMBER);
        px(sx, sy - 1, AMBER); px(sx, sy + 1, AMBER);
      }, CK);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hand_grip_dynamometer_16bit;
},
function(){
const barometer_mercury_tube_16bit = (() => {
  // 大気圧を測るトリチェリの水銀柱 12fps・48コマ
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
  const CK = rgb("#251728");
  const WOOD = ["#401d12", "#6b311d", "#9e4c2a", "#c97040", "#eba068"].map(rgb);
  const BRASS = ["#6b4010", "#ad701c", "#e6b03c", "#fff09e"].map(rgb);
  const GLASS = ["#436285", "#769ec4", "#b5d6f0", "#e6f5ff", "#fffefd"].map(rgb);
  const MERC = ["#414c61", "#7988a3", "#b4c2d9", "#e0eaf7", "#fffefd"].map(rgb);
  const SCALE_BG = ["#4a3319", "#6e4e26", "#966d34"].map(rgb);
  const VACUUM = ["#1a2333", "#27354d", "#3c5070"].map(rgb);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function part(draw, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(r, l) {
    return r[Math.floor(Math.max(0, Math.min(0.999, l)) * r.length)];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48 * Math.PI * 2;
    // Atmospheric pressure wave: smooth silver mercury column rises & falls slightly!
    const mercY = 23 + Math.sin(t) * 5.2;
    main.fill(0);

    // 1. Sturdy warm mahogany wooden base plinth & upright rear stand pillar
    part(() => {
      // Wide lower wooden pedestal
      rect(13, 55, 42, 6, (x, y) => pick(WOOD, 0.85 - (y - 55) * 0.14 - (x > 46 ? 0.16 : 0)));
      rect(14, 56, 40, 1, WOOD[4]);
      // Upright lab stand wooden mast behind tube
      rect(37, 10, 8, 46, (x, y) => pick(WOOD, 0.72 - (x - 37) * 0.08 - (y - 10) * 0.005));
      rect(36, 9, 10, 3, WOOD[3]); // carved cap finial
      // Support arm holding glass tube cleanly at top!
      rect(27, 14, 14, 3, (x, y) => y === 14 ? BRASS[3] : BRASS[1]);
      rect(27, 36, 14, 3, (x, y) => y === 36 ? BRASS[3] : BRASS[1]);
    });

    // 2. Graduated brass measurement scale plate mounted cleanly beside mercury tube!
    part(() => {
      rect(38, 12, 11, 31, (x, y) => {
        const edge = x === 38 || x === 48 || y === 12 || y === 42;
        if (edge) return BRASS[2];
        return pick(SCALE_BG, 0.78 - (x - 38) * 0.06);
      });
      // Crisp tick marks (zero text!)
      for (let y = 14; y <= 40; y += 3) {
        const major = ((y - 14) % 6 === 0);
        const len = major ? 6 : 3;
        rect(39, y, len, 1, major ? BRASS[3] : BRASS[2]);
      }
      // Sliding brass indicator pointer arrow tracking mercury meniscus level!
      const py = Math.round(mercY);
      px(37, py, BRASS[3]); px(38, py, BRASS[3]);
      px(38, py - 1, BRASS[2]); px(38, py + 1, BRASS[2]);
    });

    // 3. Wide shallow glass basin dish filled with liquid silver mercury at bottom!
    part(() => {
      // Lower curved glass basin bowl
      rect(17, 45, 30, 11, (x, y) => {
        const u = (x - 32) / 15;
        if (y === 55) return GLASS[0];
        if (x === 17 || x === 46) return u < 0 ? GLASS[3] : GLASS[1];
        if (y < 49) return pick(GLASS, 0.55 + (1 - Math.abs(u)) * 0.25);
        // Dense liquid silver mercury pool filling bottom half of basin!
        const ripple = Math.sin(u * 6 - t * 2) * 0.08;
        let l = 0.78 - (y - 49) * 0.1 - Math.abs(u) * 0.22 + ripple;
        if (y === 49) l = 0.94; // gleaming flat mercury meniscus surface!
        return pick(MERC, l);
      });
      // Curved rounded corners of glass bowl base
      px(17, 55, 0); px(46, 55, 0);
      // Basin upper glass rim ellipse highlight
      rect(16, 44, 32, 2, GLASS[3]);
      rect(17, 44, 16, 1, GLASS[4]);
    });

    // 4. Tall slender vertical Torricelli glass tube standing straight out of basin!
    const tx = 29; // tube centered cleanly at x=29..34
    part(() => {
      // Sealed rounded dome vacuum top
      ell(31.5, 11, 3.6, 3.6, (x, y, u) => pick(VACUUM, 0.7 - u * 0.4));
      px(30, 9, GLASS[4]); px(30, 10, GLASS[4]);
      // Vertical glass tube body
      for (let y = 11; y <= 52; y++) {
        for (let x = tx - 1; x <= tx + 6; x++) {
          const u = (x - 31.5) / 3.5;
          if (x === tx - 1) {
            px(x, y, GLASS[3]); // crisp left glass wall
          } else if (x === tx + 6) {
            px(x, y, GLASS[1]); // right glass wall
          } else if (y < mercY) {
            // Torricelli vacuum space inside upper tube!
            px(x, y, pick(VACUUM, 0.55 - u * 0.28));
          } else {
            // Liquid dense gleaming silver mercury column!
            let l = 0.85 - Math.abs(u + 0.25) * 0.55;
            if (x === tx + 1) l = 0.98; // razor-sharp bright chrome reflection stripe!
            if (x === tx + 4) l = 0.22;
            px(x, y, pick(MERC, l));
          }
        }
      }
      // Signature convex dome meniscus cap atop the mercury column!
      const my = Math.round(mercY);
      rect(tx + 1, my - 1, 4, 1, MERC[4]);
      rect(tx, my, 6, 2, (x) => x === tx + 1 || x === tx + 2 ? MERC[4] : x === tx + 5 ? MERC[1] : MERC[3]);

      // Small glint shimmer sliding subtly along vacuum glass highlight
      const gy = 13 + (f % 12);
      if (gy < my - 2) { px(tx, gy, GLASS[4]); px(tx, gy + 1, GLASS[4]); }
      // Brass collar rings around tube matching support arms
      rect(tx - 2, 14, 10, 3, (x) => x < tx + 2 ? BRASS[3] : BRASS[1]);
      rect(tx - 2, 36, 10, 3, (x) => x < tx + 2 ? BRASS[3] : BRASS[1]);
    });

    // Basin surface specular ripple dot animating right under tube entry
    const rxOff = Math.round(Math.sin(t * 2) * 3);
    px(23 + rxOff, 49, MERC[4]);
    px(40 - rxOff, 49, MERC[4]);

    // Tiny gleaming silver glint at the convex meniscus top!
    if ((f >= 8 && f < 18) || (f >= 32 && f < 42)) {
      const sx = 24, sy = Math.round(mercY);
      part(() => {
        px(sx, sy, GLASS[4]);
        px(sx - 1, sy, MERC[3]); px(sx + 1, sy, MERC[3]);
        px(sx, sy - 1, MERC[3]); px(sx, sy + 1, MERC[3]);
      }, CK);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return barometer_mercury_tube_16bit;
},
function(){
const accordion_receipt_wallet_16bit = (() => {
  // じゃばら仕切りの領収書ファイル 12fps・48コマ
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
  const CK = rgb("#251728");
  const OCHRE = ["#4d2b12", "#7d4a1d", "#b5742c", "#db9e44", "#f5c869", "#ffe59e"].map(rgb);
  const BRASS = ["#6e4210", "#ba7d1e", "#f7cc54", "#fff4b8"].map(rgb);
  const PLEAT = ["#9c8f7d", "#c7b9a4", "#e8dcc8", "#fff7e8"].map(rgb);
  const STITCH = rgb("#fff0c4");
  const TABS = [
    ["#8c1a2e", "#e03c4e", "#ff8a8c"].map(rgb), // coral red
    ["#91410e", "#e87822", "#ffbc75"].map(rgb), // tangerine
    ["#8f650b", "#ebbb20", "#fff08a"].map(rgb), // sunny yellow
    ["#145c34", "#2aa358", "#7be094"].map(rgb), // emerald green
    ["#164480", "#327be0", "#8ec4ff"].map(rgb), // sky blue
    ["#4b2273", "#8d49c7", "#d4a1ff"].map(rgb), // royal violet
    ["#851d52", "#d9458f", "#ffa1cf"].map(rgb)  // berry pink
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function part(draw, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(r, l) {
    return r[Math.floor(Math.max(0, Math.min(0.999, l)) * r.length)];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48 * Math.PI * 2;
    // Buoyant accordion breathing fan expansion!
    const open = 0.65 + 0.35 * (0.5 - 0.5 * Math.cos(t));
    const fanSpread = open * 16.5; // pixels of fan depth opening backward!
    main.fill(0);

    // Subtle ground contact shadow beneath accordion folder base
    ell(34, 59, 23, 2.8, rgb("#3b2833"));

    // 1. Rear ochre hardcover panel leaning back with accordion fan!
    const backY = Math.round(23 - fanSpread * 0.55);
    const backLeftX = Math.round(13 - fanSpread * 0.12);
    const backRightX = Math.round(55 + fanSpread * 0.12);
    part(() => {
      poly([[backLeftX, backY], [backRightX, backY], [54, 56], [14, 56]], (x, y) => {
        return pick(OCHRE, 0.58 - (y - backY) * 0.012);
      });
    });

    // 2. Pleated cream accordion side bellows + ALL 7 fanning rainbow divider tabs clearly visible!
    for (let i = 0; i < 7; i++) {
      const u = i / 6;
      const ripple = Math.sin(t * 2 - i * 0.75) * 1.1;
      const topY = backY + 2 + u * (fanSpread * 0.42 + 2.5) + ripple;
      const hw = 21 + (1 - u) * (fanSpread * 0.1);
      const xL = 34 - hw;
      const xR = 34 + hw;

      part(() => {
        poly([[xL, topY + 3], [xR, topY + 3], [52, 56], [16, 56]], (x, y) => {
          const isFold = Math.abs(x - xL) < 2 || Math.abs(x - xR) < 2;
          if (isFold) return i % 2 === 0 ? PLEAT[1] : PLEAT[0];
          return pick(PLEAT, 0.85 - (y - topY) * 0.015 - (1 - u) * 0.12);
        });
        const tabW = 6;
        const tabX = Math.round(xL + 1 + i * ((xR - xL - tabW - 2) / 6));
        const tabH = 6;
        const tRamp = TABS[i];
        rect(tabX, Math.round(topY - tabH + 3), tabW, tabH + 2, (x, y) => {
          if (y === Math.round(topY - tabH + 3)) return tRamp[2];
          if (x === tabX + tabW - 1) return tRamp[0];
          return tRamp[1];
        });
        px(tabX + 1, Math.round(topY - tabH + 4), rgb("#fffefd"));
      });
    }

    // 3. Accordion pleated zigzag edge gussets visibly flanking left & right sides!
    part(() => {
      for (const s of [-1, 1]) {
        const bx = s < 0 ? 11 : 57;
        for (let k = 0; k < 4; k++) {
          const py = 32 + k * 6;
          const zig = (k % 2 === 0 ? 0 : s * 2);
          poly([
            [bx, py], [bx + s * 4, py + 3], [bx + zig, py + 6], [bx - s * 2, py + 3]
          ], k % 2 === 0 ? PLEAT[3] : PLEAT[1]);
        }
      }
    });

    // 4. Stiff warm ochre front hardcover wallet panel with stitched border & brass snap clasp!
    const frontTopY = Math.round(32 + (1 - open) * 2.5);
    part(() => {
      // Main rounded front leather/cardboard panel
      poly([[11, frontTopY], [57, frontTopY], [55, 58], [13, 58]], (x, y) => {
        const v = (y - frontTopY) / (58 - frontTopY);
        const u = (x - 11) / 46;
        let l = 0.88 - v * 0.42 - u * 0.14;
        if (y === frontTopY || y === frontTopY + 1) l = 0.96;
        if (y >= 56) l = 0.24;
        return pick(OCHRE, l);
      });

      // Decorative stitched cream border line running inside perimeter
      for (let x = 14; x <= 54; x += 3) {
        px(x, frontTopY + 3, STITCH);
        px(x, 55, STITCH);
      }
      for (let y = frontTopY + 5; y <= 53; y += 3) {
        px(14, y, STITCH);
        px(53, y, STITCH);
      }

      // Soft cast shadow triangle directly under curved front flap tongue
      poly([[22, frontTopY + 1], [46, frontTopY + 1], [38, frontTopY + 11], [30, frontTopY + 11]], OCHRE[1]);

      // Rounded curved front leather tongue flap arching downward with brass clasp!
      poly([[21, frontTopY - 2], [47, frontTopY - 2], [43, frontTopY + 9], [34, frontTopY + 13], [25, frontTopY + 9]], (x, y) => {
        const v = (y - frontTopY) / 13;
        return pick(OCHRE, 0.92 - v * 0.34 - (x > 40 ? 0.12 : 0));
      });
      // Stitched V highlight along flap edge
      for (let i = 0; i < 9; i++) {
        px(26 + i, frontTopY + 7 + Math.round(i * 0.45), STITCH);
        px(42 - i, frontTopY + 7 + Math.round(i * 0.45), STITCH);
      }

      // Gleaming brass snap button clasp!
      const cx = 34, cy = frontTopY + 7;
      const shinePhase = Math.floor(f / 6) % 4;
      ell(cx, cy, 3.2, 2.8, (x, y, u, v) => {
        if (shinePhase === 1 && u + v < -0.2) return BRASS[3];
        const l = 0.25 + 0.78 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
        return pick(BRASS, l);
      });
      px(cx - 1, cy - 1, BRASS[3]);
    });

    // Cute tiny sparkle twinkling off brass clasp or rainbow tab!
    if (f >= 14 && f < 24) {
      const r = [0, 1, 2, 1, 0][Math.min(4, Math.floor((f - 14) / 2))];
      const sx = 39, sy = frontTopY + 4;
      part(() => {
        px(sx, sy, BRASS[3]);
        for (let k = 1; k <= r; k++) {
          px(sx - k, sy, BRASS[2]); px(sx + k, sy, BRASS[2]);
          px(sx, sy - k, BRASS[2]); px(sx, sy + k, BRASS[2]);
        }
      }, CK);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return accordion_receipt_wallet_16bit;
},
function(){
const porcelain_carousel_box_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = pack("#251728");
  const W = pack("#fffef9");
  const PORC = [pack("#5b6585"), pack("#8896b8"), pack("#bac7e0"), pack("#e3eaf6"), pack("#fffef9")];
  const GOLD = [pack("#6c4110"), pack("#a66816"), pack("#d99a26"), pack("#f6ce52"), pack("#fff2a6")];
  const VELV = [pack("#1e2445"), pack("#2e3866"), pack("#43518a"), pack("#5b6ca8")];
  const BLUE = [pack("#294e88"), pack("#437bc4"), pack("#72aef0")];
  const ROSE = [pack("#82284e"), pack("#c74c7d"), pack("#f58cb4"), pack("#ffc8dc")];
  const SKY  = [pack("#225680"), pack("#3d8ec4"), pack("#72c8f5"), pack("#c4ecff")];
  const MINT = [pack("#1e6150"), pack("#399e82"), pack("#6ed4b2"), pack("#bef5df")];
  const MANE_R = pack("#ffe07a");
  const MANE_S = pack("#fff4cc");
  const MANE_M = pack("#ffd2e8");
  const SPARK = pack("#fff4a3");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function layer(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function shade(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }

  function drawHorse(cx, cy, dir, ramp, maneCol, scale) {
    const s = dir < 0 ? -1 : 1;
    const sc = scale;
    layer(() => {
      // Brass vertical pole behind neck/body
      for (let y = cy - 11; y <= cy + 9; y++) {
        px(cx, y, GOLD[2]);
        if (y % 4 === 0) px(cx, y, GOLD[4]);
      }
      // Tail
      const tx = cx - Math.round(6 * s * sc);
      px(tx, cy - 1, maneCol);
      px(tx - s, cy, maneCol);
      px(tx - s, cy + 1, ramp[1]);
      // Legs (tiny prancing stance)
      px(cx - Math.round(3 * s * sc), cy + 3, ramp[0]);
      px(cx - Math.round(4 * s * sc), cy + 4, ramp[0]);
      px(cx - Math.round(4 * s * sc), cy + 5, GOLD[2]);
      px(cx + Math.round(2 * s * sc), cy + 3, ramp[1]);
      px(cx + Math.round(3 * s * sc), cy + 4, ramp[0]);
      px(cx + Math.round(4 * s * sc), cy + 4, GOLD[2]);
      // Plump carousel body
      ell(cx, cy + 1, 5.2 * sc, 2.8, (x, y, u, v, d) => {
        const l = 0.55 - 0.35 * u * s - 0.45 * v + 0.25 * Math.sqrt(1 - d);
        return shade(ramp, l);
      });
      // Golden saddle blanket
      rect(cx - 1, cy - 1, 3, 2, GOLD[3]);
      px(cx, cy, GOLD[1]);
      // Arching neck
      const nx = cx + Math.round(3 * s * sc);
      for (let j = -4; j <= 0; j++) {
        px(nx, cy + j, ramp[2]);
        px(nx + s, cy + j, j < -2 ? ramp[3] : ramp[2]);
        px(nx - s, cy + j + 1, maneCol);
      }
      // Cute sculpted head + muzzle
      const hx = cx + Math.round(5 * s * sc);
      const hy = cy - 4;
      rect(hx - 1, hy - 1, 3, 3, ramp[2]);
      px(hx + s * 2, hy, ramp[3]);
      px(hx + s * 2, hy + 1, ramp[1]);
      px(hx, hy - 2, ramp[3]); // ear
      px(hx + s, hy, K); // eye
      px(hx - 1, hy - 1, W); // highlight
    }, K);
  }

  function drawSparkle(cx, cy, r) {
    if (r <= 0) return;
    px(cx, cy, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? SPARK : W;
      px(cx - k, cy, c); px(cx + k, cy, c);
      px(cx, cy - k, c); px(cx, cy + k, c);
    }
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const cx = 34;

    // Bottom porcelain pedestal base (Tiered scalloped music box foot)
    layer(() => {
      // Lower wide foot
      for (let y = 52; y <= 59; y++) {
        const w = y < 55 ? 20 + (y - 52) : (y > 57 ? 21 - (y - 57) : 22);
        for (let x = cx - w; x <= cx + w; x++) {
          const u = (x - cx) / w;
          const rim = y === 52 || y === 59 || y === 56;
          if (rim) {
            px(x, y, shade(GOLD, 0.55 - 0.42 * u + (y === 52 ? 0.16 : -0.1)));
          } else {
            px(x, y, shade(PORC, 0.62 - 0.45 * u + (y < 56 ? 0.1 : -0.06)));
          }
        }
      }
      // Scallop gold beads along front edge
      for (let k = -4; k <= 4; k++) {
        const bx = cx + k * 4.5;
        px(bx, 55, GOLD[4]);
        px(bx, 56, GOLD[1]);
      }
      // Top platform ellipse
      ell(cx, 51, 21, 5.2, (x, y, u, v) => {
        const r2 = u * u + v * v;
        if (r2 > 0.78) return shade(GOLD, 0.62 - 0.38 * u - 0.15 * v);
        return shade(PORC, 0.68 - 0.25 * u - 0.25 * v);
      });
    }, K);

    // Subtle deep velvet shadow disc on stage under horses
    ell(cx, 49, 17, 3.6, (x, y, u, v) => shade(VELV, 0.35 + 0.35 * (1 - u * u - v * v)));

    // Tiny windup key tab peeking out right side of base
    layer(() => {
      rect(cx + 22, 54, 3, 2, GOLD[2]);
      const turn = Math.round(Math.sin(ph * 2) * 1.4);
      ell(cx + 25.5, 55, 2, 2.5 + Math.abs(turn) * 0.5, (x, y, u, v) => shade(GOLD, 0.6 - 0.4 * u - 0.3 * v));
      px(cx + 25, 55, K);
    }, K);

    // Horses orbit data (3 pastel horses spaced 120 deg)
    const horses = [
      { ang: ph, ramp: ROSE, mane: MANE_R },
      { ang: ph + Math.PI * 2 / 3, ramp: SKY, mane: MANE_S },
      { ang: ph + Math.PI * 4 / 3, ramp: MINT, mane: MANE_M }
    ].map((h) => {
      const z = Math.sin(h.ang); // -1 back, +1 front
      const x = cx + Math.cos(h.ang) * 13.5;
      const bob = Math.sin(h.ang * 2 + 0.4) * 2.8;
      const y = 39 + z * 3.0 + bob;
      const dir = -Math.sin(h.ang); // tangent velocity left/right
      const sc = 0.85 + 0.18 * z;
      return { ...h, z, x: Math.round(x), y: Math.round(y), dir, sc };
    });

    // Dark interior backdrop behind horses so carousel reads richly
    layer(() => {
      for (let y = 27; y <= 49; y++) {
        const w = 15 - (y < 30 ? (30 - y) : 0);
        for (let x = cx - w; x <= cx + w; x++) {
          const u = (x - cx) / w;
          px(x, y, shade(VELV, 0.55 - 0.45 * Math.abs(u) - (y < 33 ? 0.25 : 0)));
        }
      }
      // Subtle gold starlight specks inside dome depth
      px(cx - 8, 34, GOLD[3]);
      px(cx + 9, 32, GOLD[4]);
      px(cx - 4, 43, GOLD[2]);
      px(cx + 6, 42, GOLD[3]);
    }, 0);

    // Back horses (z < 0)
    horses.filter(h => h.z < 0).sort((a, b) => a.z - b.z).forEach(h => {
      drawHorse(h.x, h.y, h.dir >= 0 ? 1 : -1, h.ramp, h.mane, h.sc);
    });

    // Central fluted gold spindle pillar
    layer(() => {
      for (let y = 25; y <= 50; y++) {
        px(cx - 2, y, GOLD[0]);
        px(cx - 1, y, GOLD[2]);
        px(cx, y, GOLD[4]);
        px(cx + 1, y, GOLD[2]);
        px(cx + 2, y, GOLD[0]);
        if (y % 6 === 0) {
          px(cx - 2, y, GOLD[1]);
          px(cx, y, W);
          px(cx + 2, y, GOLD[0]);
        }
      }
    }, K);

    // Front horses (z >= 0)
    horses.filter(h => h.z >= 0).sort((a, b) => a.z - b.z).forEach(h => {
      drawHorse(h.x, h.y, h.dir >= 0 ? 1 : -1, h.ramp, h.mane, h.sc);
    });

    // Dome canopy top (white porcelain dome with blue floral scallops & gold trim)
    layer(() => {
      // Main hemisphere
      for (let y = 13; y <= 26; y++) {
        const t = (y - 13) / 13;
        const w = Math.round(21 * Math.sin(t * Math.PI * 0.52));
        for (let x = cx - w; x <= cx + w; x++) {
          const u = w > 0 ? (x - cx) / w : 0;
          const v = t - 1;
          const nz = Math.sqrt(Math.max(0.05, 1 - u * u * 0.85 - v * v * 0.65));
          let l = 0.25 + 0.78 * Math.max(0, -0.48 * u - 0.35 * v + 0.6 * nz);
          // Subtle fluted dome ribs rotating around
          const ribAng = Math.atan2(0.5, u) + ph * 0.6;
          const rib = Math.sin((u * 4.5 + Math.cos(ph) * 0.3) * Math.PI);
          if (Math.abs(rib) < 0.22 && y > 15 && y < 25) l -= 0.14;
          let col = shade(PORC, l);
          // Royal blue painted porcelain floral swag dots on middle band
          if (y >= 20 && y <= 24) {
            const bandPos = ((u * 3 + (f / 48) * 6) % 2 + 2) % 2;
            const ddx = Math.abs(bandPos - 1);
            if (y === 22 && ddx < 0.26) col = BLUE[1];
            else if (y === 21 && ddx < 0.16) col = BLUE[2];
            else if (y === 23 && ddx < 0.16) col = BLUE[0];
          }
          px(x, y, col);
        }
      }
      // Crisp specular streak upper-left on porcelain glaze
      seg(cx - 10, 17, cx - 14, 21, W);
      px(cx - 9, 16, W);
      px(cx - 13, 21, PORC[3]);

      // Gold band + scalloped valance skirt
      for (let x = cx - 22; x <= cx + 22; x++) {
        const u = (x - cx) / 22;
        const scWave = Math.sin((u * 3.5 + (f / 48) * 2) * Math.PI * 2);
        px(x, 26, shade(GOLD, 0.72 - 0.38 * u));
        px(x, 27, shade(GOLD, 0.55 - 0.42 * u));
        const drop = scWave > 0.2 ? 3 : scWave > -0.4 ? 2 : 1;
        for (let k = 1; k <= drop; k++) {
          px(x, 27 + k, k === drop ? shade(GOLD, 0.65 - 0.35 * u) : shade(PORC, 0.6 - 0.35 * u));
        }
        if (drop === 3 && Math.abs(scWave - 1) < 0.12) {
          px(x, 30, BLUE[1]);
        }
      }
      // Golden finial crown + tip ball
      ell(cx, 12, 4.5, 2.2, (x, y, u, v) => shade(GOLD, 0.6 - 0.35 * u - 0.3 * v));
      ell(cx, 8.5, 2.6, 2.6, (x, y, u, v) => shade(GOLD, 0.68 - 0.45 * u - 0.4 * v));
      px(cx - 1, 7, W);
      px(cx, 5, GOLD[4]);
    }, K);

    // Twinkling golden sparkle notes drifting gently outside
    const t1 = (f + 4) % 48;
    const t2 = (f + 26) % 48;
    if (t1 < 14) drawSparkle(11, 20 - Math.floor(t1 / 4), [0, 1, 2, 2, 3, 2, 2, 1, 1, 0, 0, 0, 0, 0][t1]);
    if (t2 < 14) drawSparkle(56, 25 - Math.floor(t2 / 4), [0, 1, 2, 3, 2, 2, 1, 1, 0, 0, 0, 0, 0, 0][t2]);
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return porcelain_carousel_box_16bit;
},
function(){
const striped_rugby_jersey_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = pack("#251728");
  const W = pack("#ffffff");
  const GRN = [pack("#0c2b20"), pack("#164a36"), pack("#256e4f"), pack("#3d9468"), pack("#5eb886")];
  const CRM = [pack("#877a6b"), pack("#b5a690"), pack("#ddd0b9"), pack("#f3ead6"), pack("#fffaf0")];
  const COLR = [pack("#6d7894"), pack("#a2aec7"), pack("#d6deed"), pack("#f2f6fc"), pack("#ffffff")];
  const GOLD = [pack("#7a5114"), pack("#bd8424"), pack("#f0bf48"), pack("#fff09c")];
  const BTN = [pack("#4c2e1c"), pack("#805032"), pack("#b87c52")];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function layer(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function shade(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bounce = Math.round(Math.sin(ph) * 1.8);
    const swayL = Math.round(Math.sin(ph - 0.8) * 1.4);
    const swayR = Math.round(Math.sin(ph - 0.5 + Math.PI) * 1.2);
    const hemWave = Math.sin(ph + 0.6) * 1.2;
    const shOff = Math.sin(ph * 1) * 2.0;
    const cy = 12 + bounce;

    // Left sleeve (long sleeve swinging cheerfully)
    layer(() => {
      const topL = [
        [22, cy + 5], [16, cy + 8], [10 + swayL, cy + 27], [8 + swayL, cy + 34],
        [16 + swayL, cy + 37], [18 + swayL, cy + 30], [22, cy + 19]
      ];
      poly(topL, (x, y) => {
        const dy = y - (cy + 8);
        const stripe = Math.floor((dy + (x - 16) * 0.28) / 6.5) & 1;
        const ramp = stripe === 0 ? GRN : CRM;
        // Ribbed cuff at wrist
        if (y >= cy + 32) {
          const rib = ((x - swayL) % 2 === 0) ? 0.14 : -0.1;
          return shade(GRN, 0.45 + rib);
        }
        // Curved arm shadow across width
        const center = 17 - dy * 0.2 + swayL * (dy / 28);
        const u = (x - center) / 5.5;
        const ripple = Math.sin(dy * 0.35 - ph) * 0.14;
        return shade(ramp, 0.62 - 0.32 * u + ripple);
      });
    }, K);

    // Right sleeve
    layer(() => {
      const topR = [
        [46, cy + 5], [52, cy + 8], [58 + swayR, cy + 27], [60 + swayR, cy + 34],
        [52 + swayR, cy + 37], [50 + swayR, cy + 30], [46, cy + 19]
      ];
      poly(topR, (x, y) => {
        const dy = y - (cy + 8);
        const stripe = Math.floor((dy - (x - 52) * 0.28) / 6.5) & 1;
        const ramp = stripe === 0 ? GRN : CRM;
        if (y >= cy + 32) {
          const rib = ((x - swayR) % 2 === 0) ? 0.1 : -0.14;
          return shade(GRN, 0.35 + rib);
        }
        const center = 51 + dy * 0.2 + swayR * (dy / 28);
        const u = (x - center) / 5.5;
        const ripple = Math.sin(dy * 0.35 - ph + 1.2) * 0.14;
        return shade(ramp, 0.48 - 0.34 * u + ripple);
      });
    }, K);

    // Main jersey torso with bold deep-green & warm-cream horizontal rugby stripes
    layer(() => {
      const hL = Math.round(hemWave * 0.6);
      const hR = Math.round(-hemWave * 0.5);
      const torso = [
        [21, cy + 4], [27, cy + 1], [41, cy + 1], [47, cy + 4],
        [48, cy + 23], [48, cy + 39 + hR], [41, cy + 42], [34, cy + 41 + Math.round(hemWave * 0.3)],
        [27, cy + 42], [20, cy + 39 + hL], [20, cy + 23]
      ];
      poly(torso, (x, y) => {
        const dy = y - cy;
        const u = (x - 34) / 14;
        // Slight cloth curve on stripes
        const curve = -Math.cos(u * 1.1) * 1.4 + Math.sin(ph + u * 2) * 0.5;
        const sidx = Math.floor((dy + curve) / 6.5);
        const ramp = ((sidx % 2) + 2) % 2 === 0 ? GRN : CRM;

        // Thick soft shading & moving cloth fold wave
        const fold1 = Math.sin((x - 27 + shOff) * 0.28 + dy * 0.08) * 0.16;
        const fold2 = Math.cos((x - 41 + shOff * 0.6) * 0.32 - dy * 0.06) * 0.12;
        const l = 0.56 - 0.30 * u + fold1 + fold2 + (dy < 10 ? 0.1 : 0) - (dy > 35 ? 0.14 : 0);

        // Reinforced hem double-stitch
        if (dy > 37.5 + u * u * 1.2) return shade(ramp, l - 0.16);
        return shade(ramp, l);
      });

      // Tiny gold embroidered shield crest on chest (clean shield, no letter!)
      const ex = 41, ey = cy + 15;
      poly([[ex - 2, ey - 2], [ex + 2, ey - 2], [ex + 2, ey + 1], [ex, ey + 3], [ex - 2, ey + 1]], (x, y) => {
        if (x === ex - 2 || x === ex + 2 || y === ey - 2 || y === ey + 2) return GOLD[2];
        if (x === ex && y === ey) return GOLD[3];
        return GRN[0];
      });
    }, K);

    // Back collar neck interior shadow
    layer(() => {
      poly([[26, cy + 1], [42, cy + 1], [40, cy + 6], [28, cy + 6]], (x, y) => shade(GRN, 0.08 + (y - cy) * 0.06));
    }, 0);

    // Reinforced crisp white placket down front center + buttons
    layer(() => {
      poly([[31, cy + 5], [37, cy + 5], [37, cy + 18], [34, cy + 19], [31, cy + 18]], (x, y) => {
        const u = (x - 34) / 3;
        return shade(COLR, 0.72 - 0.22 * u - (x === 34 ? 0.12 : 0));
      });
      // Two classic rubber/wood rugby buttons
      for (const by of [cy + 10, cy + 15]) {
        px(34, by, BTN[1]);
        px(33, by, BTN[0]);
        px(34, by - 1, BTN[2]);
      }
    }, K);

    // Iconic stiff white folded rugby collar wings
    layer(() => {
      // Left collar wing
      poly([[25, cy - 1], [31, cy + 3], [33, cy + 9], [23, cy + 10], [22, cy + 4]], (x, y) => {
        const l = 0.85 - (y - cy) * 0.045 - (x - 23) * 0.015;
        return shade(COLR, l);
      });
      // Right collar wing
      poly([[43, cy - 1], [37, cy + 3], [35, cy + 9], [45, cy + 10], [46, cy + 4]], (x, y) => {
        const l = 0.72 - (y - cy) * 0.05 - (x - 35) * 0.025;
        return shade(COLR, l);
      });
      // Top crisp neckband ridge
      for (let x = 26; x <= 42; x++) {
        px(x, cy, x < 34 ? W : COLR[3]);
        px(x, cy + 1, x < 35 ? COLR[3] : COLR[2]);
      }
    }, K);
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return striped_rugby_jersey_16bit;
}
]);
