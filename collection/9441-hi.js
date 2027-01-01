window.pixelBatch("9441-hi",[
function(){
const char_red_mage_hi = (() => {
  // 赤魔道士 12fps・48コマ
  const N = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let cur = fb;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hx = (s) => {
    const v = parseInt(s.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (arr) => arr.map(hx);
  const pick = (r, t, x, y, d = 0.28) => {
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    return r[clamp(Math.round(t * (r.length - 1) + b), 0, r.length - 1)];
  };

  const CRIM = ramp(["#3e0919", "#691224", "#961c2e", "#c42937", "#e34245", "#f5685a", "#ff9e85"]);
  const DARK_R = ramp(["#250814", "#401020", "#5f1829", "#7e2535"]);
  const GOLD = ramp(["#5a310e", "#8c5316", "#c28024", "#e6b33a", "#ffe070", "#fff7c8"]);
  const SKIN = ramp(["#8f4c3d", "#c2755d", "#e39d7e", "#f7c2a1", "#ffdfc4", "#fff2e4"]);
  const HAIR = ramp(["#2a1118", "#471e24", "#6b3133", "#8c4a43", "#b36b58"]);
  const STEEL = ramp(["#353d59", "#5c688c", "#8f9ec2", "#c3cfe8", "#e8eefc", "#ffffff"]);
  const PLUME = ramp(["#7e88a6", "#aeb8d4", "#d6def2", "#f0f4ff", "#ffffff"]);
  const LEATH = ramp(["#211014", "#3b1c1e", "#5e2f28", "#824634", "#a86649"]);
  const PAGE = ramp(["#a89ab0", "#d4cad8", "#eee9f2", "#fffdf7"]);
  const OUT_R = hx("#360b16");
  const OUT_S = hx("#4d251e");
  const OUT_M = hx("#232940");
  const OUT_P = hx("#4f5878");
  const OUT_G = hx("#47260a");
  const OUT_B = hx("#220e12");

  const weave = (x, y) => ((x + y) & 1 ? -0.04 : 0.03) + (((x % 5 === 0) ? -0.03 : 0));
  const leatherTx = (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.14;
  const hairTx = (x, y) => Math.sin(x * 0.55 + Math.sin(y * 0.25) * 1.4) * 0.1;

  const pset = (x, y, c) => {
    const X = x | 0, Y = y | 0;
    if (X >= 4 && Y >= 4 && X < N - 4 && Y < N - 4 && c) cur[Y * N + X] = c;
  };
  const blitLayer = (edge, edgeLit, drop) => {
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          fb[i] = (lay[i + 1] || lay[i + N]) && edgeLit ? edgeLit : edge;
        } else if (drop && (lay[i - N * 2] || lay[i - N - 1] || lay[i - N * 2 - 1])) {
          const b = fb[i];
          if (b) {
            const r = (b & 255) * 0.72 | 0;
            const g = ((b >> 8) & 255) * 0.68 | 0;
            const bl = ((b >> 16) & 255) * 0.76 | 0;
            fb[i] = pack(r, g, bl);
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (lay[i]) { fb[i] = lay[i]; lay[i] = 0; }
    }
  };
  const begin = () => { lay.fill(0); cur = lay; };
  const end = (edge, edgeLit, drop = false) => { cur = fb; blitLayer(edge, edgeLit, drop); };

  const fillPoly = (pts, fn) => {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    minY = Math.max(4, Math.floor(minY));
    maxY = Math.min(N - 5, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(4, Math.ceil(xs[k]));
        const x1 = Math.min(N - 5, Math.floor(xs[k + 1]));
        for (let x = x0; x <= x1; x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };

  const fillEll = (cx, cy, rx, ry, fn, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const nz = Math.sqrt(1 - d);
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          const c = typeof fn === "function" ? fn(x, y, u, v, nx, ny, nz, d) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };

  const fillCap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.ceil(Math.max(r0, r1)) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d <= 1) {
          const nz = Math.sqrt(1 - d);
          const c = typeof fn === "function" ? fn(x, y, ex / w, ey / w, nz, s, d) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };

  const drawLine = (x0, y0, x1, y1, c, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n);
      const py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) {
        for (let dx = 0; dx < w; dx++) {
          const col = typeof c === "function" ? c(px + dx - h, py + dy - h, i / n) : c;
          pset(px + dx - h, py + dy - h, col);
        }
      }
    }
  };

  const drawSpark = (cx, cy, r, cMain, cEdge) => {
    cx |= 0; cy |= 0; r = Math.round(r);
    if (r < 1) return;
    const W = hx("#fffef2");
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) <= Math.max(1, r >> 1) ? W : cMain;
      pset(cx + i, cy, col);
      pset(cx, cy + i, col);
      if (Math.abs(i) === r && cEdge) {
        pset(cx + i, cy - 1, cEdge);
        pset(cx + i, cy + 1, cEdge);
      }
    }
    if (r >= 3) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) pset(cx + dx, cy + dy, Math.abs(dx) + Math.abs(dy) <= 1 ? W : cMain);
    }
    if (r >= 5) {
      pset(cx - 2, cy - 2, cMain); pset(cx + 2, cy - 2, cMain);
      pset(cx - 2, cy + 2, cMain); pset(cx + 2, cy + 2, cMain);
    }
  };

  function capture(drawFn) {
    fb.fill(0); lay.fill(0); cur = fb;
    drawFn();
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) {
      if (fb[i]) { idx.push(i); col.push(fb[i]); }
    }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }

  function stamp(buf, dx = 0, dy = 0) {
    const ix = Math.round(dx), iy = Math.round(dy);
    const id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k];
      const x = (p % N) + ix, y = ((p / N) | 0) + iy;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  }

  function stampShear(buf, pivotY, amp, dx0 = 0, dy0 = 0, dir = -1, exp = 1.6) {
    const id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k];
      const ox = p % N, oy = (p / N) | 0;
      const t = clamp(dir < 0 ? (pivotY - oy) / 42 : (oy - pivotY) / 42, 0, 1);
      const sx = Math.round(amp * Math.pow(t, exp)) + dx0;
      const x = ox + sx, y = oy + dy0;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  }

  // Static layered body: boots, trousers, flowing red coat, torso, head, hair, hat base
  const backCloak = capture(() => {
    begin();
    fillPoly([
      [54, 92], [102, 92], [122, 134], [108, 139], [90, 134],
      [78, 141], [62, 136], [42, 138], [34, 132]
    ], (x, y) => {
      const wave = Math.sin((x - 76) * 0.21) * 0.14;
      const l = clamp(0.18 + (1 - (y - 92) / 50) * 0.34 + wave + weave(x, y) * 0.7, 0, 1);
      if (y > 130) return pick(GOLD, clamp(0.45 + wave, 0.2, 0.88), x, y, 0.2);
      return pick(DARK_R, l, x, y, 0.28);
    });
    end(OUT_R, hx("#631828"));
  });

  const body = capture(() => {
    // Boots (planted confident stance)
    for (const [bx, dir] of [[65, -1], [92, 1]]) {
      begin();
      fillCap(bx, 120, bx + dir * 2, 140, 8.5, 7.5, (x, y, nx, ny, nz, s) => {
        const l = clamp(0.32 - nx * 0.32 + nz * 0.35 - s * 0.14 + leatherTx(x, y), 0, 1);
        return pick(LEATH, l, x, y, 0.2);
      });
      // Flared boot cuff
      fillEll(bx, 121, 9.5, 4.2, (x, y, u, v, nx, ny, nz) => {
        return pick(LEATH, clamp(0.42 - nx * 0.25 + nz * 0.32 + leatherTx(x, y), 0, 1), x, y, 0.2);
      });
      // Boot foot & toe
      fillEll(bx + dir * 5, 143, 12, 6.2, (x, y, u, v, nx, ny, nz) => {
        if (y >= 146) return LEATH[0];
        return pick(LEATH, clamp(0.35 - nx * 0.34 - ny * 0.38 + nz * 0.25 + leatherTx(x, y), 0, 1), x, y, 0.2);
      });
      // Gold buckle strap
      drawLine(bx - 7, 125, bx + 7, 125, GOLD[2], 2);
      pset(bx + dir * 2, 125, GOLD[4]);
      end(OUT_B, hx("#4e2824"));
    }

    // Inner white shirt & dark sash pants
    begin();
    fillPoly([[61, 108], [97, 108], [100, 126], [82, 123], [60, 126]], (x, y) => {
      return pick(LEATH, clamp(0.22 + (90 - x) * 0.008 + weave(x, y), 0, 1), x, y, 0.25);
    });
    end(OUT_B, hx("#442428"));

    // Main double-breasted Crimson Red Mage coat (skirt flared, crisp gold piping)
    begin();
    fillPoly([
      [56, 86], [102, 86], [109, 114], [116, 134], [96, 137],
      [83, 122], [75, 122], [62, 137], [43, 134], [49, 114]
    ], (x, y) => {
      const cx = 79;
      const dist = (x - cx) / 36;
      const pleat = Math.sin(dist * 7.2) * 0.14;
      const l = clamp(0.55 - dist * 0.28 - (y - 86) / 72 * 0.32 + pleat + weave(x, y), 0, 1);
      // Gold hem embroidery band
      if (y > 128 && (y < 133 || Math.abs(x - cx) > 10)) {
        return pick(GOLD, clamp(0.55 - dist * 0.3 + pleat, 0.2, 0.95), x, y, 0.22);
      }
      // Crisp gold lapel / front vertical edge
      if (y >= 88 && y <= 122 && Math.abs(Math.abs(x - cx) - 7) <= 1.2) {
        return pick(GOLD, clamp(0.62 - dist * 0.2, 0.3, 0.98), x, y, 0.18);
      }
      // Dark vest center opening
      if (y >= 88 && y <= 120 && Math.abs(x - cx) < 6) {
        return pick(DARK_R, clamp(0.55 - (y - 88) * 0.012, 0.1, 0.8), x, y, 0.2);
      }
      // High collar shadow near top
      return pick(CRIM, l, x, y, 0.28);
    });
    // White cravat / jabot ruffle under chin
    fillPoly([[73, 85], [85, 85], [84, 100], [79, 103], [74, 100]], (x, y) => {
      const fold = Math.sin(x * 1.1) * 0.15;
      return pick(PAGE, clamp(0.68 - (y - 85) * 0.02 + fold, 0.25, 1), x, y, 0.2);
    });
    // Belt + ornate brass buckle
    drawLine(55, 109, 103, 109, LEATH[1], 6);
    drawLine(55, 107, 103, 107, LEATH[3], 1);
    for (let y = 105; y <= 113; y++) {
      for (let x = 72; x <= 86; x++) {
        const edge = x <= 74 || x >= 84 || y <= 107 || y >= 111;
        pset(x, y, edge ? pick(GOLD, 0.55 + (79 - x) * 0.04 + (109 - y) * 0.05, x, y, 0.1) : hx("#2b1116"));
      }
    }
    pset(79, 109, GOLD[4]);
    // Coat gold buttons
    for (const by of [93, 99, 104]) {
      pset(70, by, GOLD[4]); pset(71, by, GOLD[2]); pset(70, by + 1, GOLD[1]);
      pset(87, by, GOLD[4]); pset(88, by, GOLD[2]); pset(87, by + 1, GOLD[1]);
    }
    end(OUT_R, hx("#851c30"), true);

    // Shoulder capelet (distinct crisp layered silhouette!)
    begin();
    fillPoly([
      [52, 86], [62, 80], [96, 80], [107, 87], [111, 98],
      [96, 99], [79, 94], [62, 99], [48, 98]
    ], (x, y) => {
      const dist = (x - 79) / 30;
      const fold = Math.sin(dist * 6.0) * 0.12;
      if (y >= 95 && y <= 98) return pick(GOLD, clamp(0.65 - dist * 0.28, 0.25, 0.95), x, y, 0.2);
      return pick(CRIM, clamp(0.62 - dist * 0.26 - (y - 80) * 0.012 + fold + weave(x, y), 0, 1), x, y, 0.28);
    });
    // Neck clasp gem
    fillEll(79, 86, 4, 3, (x, y, u, v, nx, ny, nz) => pick(GOLD, clamp(0.6 + nz * 0.35 - nx * 0.25, 0.2, 1), x, y, 0.1));
    pset(78, 85, GOLD[5]);
    end(OUT_R, hx("#9c2038"), true);
  });

  const head = capture(() => {
    // Neck
    begin();
    fillCap(79, 76, 79, 86, 6, 6.5, (x, y, nx) => pick(SKIN, clamp(0.45 - nx * 0.25, 0.1, 0.8), x, y, 0.1));
    end(OUT_S, null);

    // Back hair locks framing cheeks & shoulders
    begin();
    fillPoly([[53, 56], [104, 56], [107, 82], [96, 84], [92, 72], [65, 72], [61, 84], [51, 81]], (x, y) => {
      return pick(HAIR, clamp(0.32 + hairTx(x, y) - (x - 79) * 0.008 - (y - 60) * 0.008, 0, 1), x, y, 0.22);
    });
    end(hx("#1f0c12"), null);

    // Head / sculpted face with soft jawline
    begin();
    fillEll(79, 64, 19, 17, (x, y, u, v, nx, ny, nz) => {
      const l = clamp(0.62 - nx * 0.22 - ny * 0.18 + nz * 0.28, 0, 1);
      // Warm cheek blush
      const bl = Math.hypot((x - 67) / 4.2, (y - 69) / 2.6);
      const br = Math.hypot((x - 91) / 4.2, (y - 69) / 2.6);
      if (bl < 1 || br < 1) return pick(ramp(["#e68a78", "#f7a994", "#ffd0b8"]), 0.35 + (1 - Math.min(bl, br)) * 0.2, x, y, 0.2);
      // Shadow under hat brim
      if (y < 57) return pick(SKIN, clamp(l - (57 - y) * 0.06, 0.12, 0.85), x, y, 0.25);
      return pick(SKIN, l, x, y, 0.2);
    });
    // Left & right crisp ears
    fillEll(60, 65, 3.2, 4.4, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.45 + nz * 0.25, 0.1, 0.85), x, y, 0.15));
    fillEll(98, 65, 3.2, 4.4, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.32 + nz * 0.25, 0.1, 0.75), x, y, 0.15));
    end(OUT_S, hx("#87483a"), true);

    // Stylish bangs & side hair strands sweeping under hat
    begin();
    fillPoly([
      [56, 51], [102, 51], [104, 66], [98, 72], [95, 62],
      [88, 64], [83, 57], [78, 63], [72, 57], [65, 65], [61, 73], [55, 66]
    ], (x, y) => {
      const band = Math.exp(-Math.pow((y - 56) / 2.5, 2)) * 0.35;
      return pick(HAIR, clamp(0.45 + band + hairTx(x, y) - (x - 79) * 0.008, 0, 1), x, y, 0.22);
    });
    end(hx("#1f0c12"), hx("#5c2a2c"));

    // Expressive eyes (warm amber-crimson mage eyes) + nose + confident smirk
    const drawEye = (ex) => {
      for (let dy = -4; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const px = ex + dx, py = 65 + dy;
          if (dy === -4 && Math.abs(dx) <= 3) pset(px, py, hx("#240e16"));
          else if (dy === -3 && Math.abs(dx) <= 3) pset(px, py, hx("#240e16"));
          else if (dy === 3 && Math.abs(dx) <= 2) pset(px, py, SKIN[1]);
          else if (Math.abs(dx) === 3 && dy > -3 && dy < 3) pset(px, py, dy < 0 ? hx("#5e424c") : hx("#d6d0dc"));
          else if (Math.abs(dx) <= 2 && dy >= -2 && dy <= 2) {
            if (Math.abs(dx) <= 1 && dy >= -1 && dy <= 1) {
              pset(px, py, dy < 0 ? hx("#5e1022") : dy === 0 ? hx("#240812") : hx("#c42d3e"));
            } else {
              pset(px, py, dy < 0 ? hx("#d2ccda") : hx("#ffffff"));
            }
          }
        }
      }
      pset(ex - 1, 63, hx("#ffffff"));
      pset(ex - 2, 64, hx("#fff0f0"));
      pset(ex + 1, 66, hx("#ff9988"));
    };
    drawEye(70);
    drawEye(88);
    // Crisp eyebrows
    drawLine(66, 59, 73, 60, HAIR[1], 1);
    drawLine(85, 60, 92, 59, HAIR[1], 1);
    // Nose shadow & tiny highlight
    pset(79, 69, SKIN[1]); pset(80, 70, SKIN[0]); pset(79, 68, SKIN[5]);
    // Confident slight smile
    drawLine(76, 74, 81, 74, hx("#8c393c"), 1);
    drawLine(81, 74, 84, 73, hx("#8c393c"), 1);
    pset(79, 75, SKIN[1]);

    // Iconic wide-brimmed Crimson Red Mage hat
    begin();
    // Wide swooping brim
    fillEll(79, 49, 39, 11.5, (x, y, u, v, nx, ny, nz) => {
      const curl = Math.sin(u * 2.2) * 0.08;
      const dist = Math.hypot(u, v);
      if (dist > 0.86 && dist < 0.96) return pick(GOLD, clamp(0.65 - u * 0.25 - v * 0.2, 0.25, 0.98), x, y, 0.16);
      const under = v > 0.15 ? -0.35 : 0.1;
      return pick(CRIM, clamp(0.55 + under - u * 0.22 + nz * 0.18 + curl + weave(x, y), 0, 1), x, y, 0.28);
    }, -0.08);
    // Slouched pointed crown
    fillPoly([
      [53, 47], [105, 46], [97, 29], [86, 17], [65, 19], [57, 31]
    ], (x, y) => {
      const dist = (x - 79) / 26;
      const fold = Math.sin((y - 20) * 0.35 + dist * 1.8) * 0.14;
      const l = clamp(0.58 - dist * 0.32 - (y - 17) * 0.008 + fold + weave(x, y), 0, 1);
      // Hat gold band with side brooch
      if (y >= 41 && y <= 46) return pick(GOLD, clamp(0.66 - dist * 0.32, 0.28, 0.98), x, y, 0.18);
      return pick(CRIM, l, x, y, 0.3);
    });
    // Floppy bent tip curving back-left
    fillPoly([[66, 22], [58, 18], [46, 24], [52, 31], [63, 28]], (x, y) => {
      return pick(CRIM, clamp(0.68 - (y - 18) * 0.03 + weave(x, y), 0.18, 0.95), x, y, 0.25);
    });
    // Gold hat brooch badge
    fillEll(63, 43, 4.2, 4.2, (x, y, u, v, nx, ny, nz) => pick(GOLD, clamp(0.55 + nz * 0.4 - nx * 0.25, 0.2, 1), x, y, 0.12));
    pset(62, 42, GOLD[5]); pset(63, 43, hx("#ff5566"));
    end(OUT_R, hx("#9c2638"), true);
  });

  // Left hand holding open spellbook
  const spellbook = capture(() => {
    begin();
    // Sleeve + cuff
    fillCap(56, 92, 43, 101, 7.5, 6.2, (x, y, nx, ny, nz) => pick(CRIM, clamp(0.5 - ny * 0.28 + nz * 0.24 + weave(x, y), 0, 1), x, y, 0.25));
    fillEll(42, 102, 6, 4.5, (x, y, u, v, nx, ny, nz) => pick(GOLD, clamp(0.6 + nz * 0.3, 0.2, 1), x, y, 0.15));
    end(OUT_R, hx("#851d30"));

    begin();
    // Leather book cover angled open
    fillPoly([[13, 84], [30, 89], [46, 84], [48, 114], [30, 120], [12, 113]], (x, y) => {
      return pick(LEATH, clamp(0.42 - (y - 84) * 0.01 + leatherTx(x, y), 0.1, 0.8), x, y, 0.2);
    });
    // Crisp open parchment pages (left & right curving)
    fillPoly([[16, 86], [29, 91], [29, 116], [15, 111]], (x, y) => {
      const sp = Math.exp(-Math.pow((29 - x) / 3.5, 2)) * 0.35;
      const ink = ((y >= 92 && y <= 108 && y % 4 === 0 && x >= 19 && x <= 26) ? -0.45 : 0);
      return pick(PAGE, clamp(0.84 - sp + ink, 0.1, 1), x, y, 0.18);
    });
    fillPoly([[31, 91], [43, 86], [45, 111], [31, 116]], (x, y) => {
      const sp = Math.exp(-Math.pow((x - 31) / 3.5, 2)) * 0.35;
      const rune = (Math.abs(x - 38) <= 3 && Math.abs(y - 99) <= 4 && (x + y) % 2 === 0);
      if (rune) return hx("#d93648");
      const ink = ((y >= 92 && y <= 108 && y % 4 === 1 && x >= 33 && x <= 41) ? -0.35 : 0);
      return pick(PAGE, clamp(0.88 - sp + ink, 0.1, 1), x, y, 0.18);
    });
    // Gold page trim + spine shadow
    drawLine(30, 91, 30, 116, hx("#613c2f"), 1);
    drawLine(14, 112, 30, 118, GOLD[3], 1);
    drawLine(30, 118, 46, 112, GOLD[2], 1);
    end(OUT_B, hx("#5e3226"), true);

    // Gloved fingers gripping lower cover
    begin();
    fillEll(41, 108, 5, 4.2, (x, y, u, v, nx, ny, nz) => pick(LEATH, clamp(0.55 - nx * 0.2 + nz * 0.25, 0.2, 0.9), x, y, 0.1));
    fillEll(36, 111, 3.8, 2.8, (x, y, u, v, nx, ny, nz) => pick(LEATH, clamp(0.6 + nz * 0.25, 0.2, 0.9), x, y, 0.1));
    end(OUT_B, hx("#4e2824"));
  });

  // Plume feather curving boldly up-left from gold hat brooch
  const plume = capture(() => {
    begin();
    fillPoly([
      [62, 43], [52, 34], [38, 22], [27, 15], [37, 12], [49, 17], [58, 27], [65, 39]
    ], (x, y) => {
      const axis = Math.abs((x - 62) * 0.72 - (y - 42) * -0.68);
      const barb = Math.sin((x * 0.7 + y * 0.55)) * 0.1;
      if (axis < 1.3) return PLUME[4];
      return pick(PLUME, clamp(0.76 - (y - 12) * 0.014 - (x - 32) * 0.008 + barb, 0.2, 1), x, y, 0.24);
    });
    // Crisp feather notches
    pset(42, 14, 0); pset(43, 15, 0); pset(33, 21, 0); pset(34, 21, 0);
    // Re-stamp tiny gold brooch cap over plume quill base
    fillEll(63, 43, 4.0, 4.0, (x, y, u, v, nx, ny, nz) => pick(GOLD, clamp(0.55 + nz * 0.4 - nx * 0.25, 0.2, 1), x, y, 0.12));
    pset(62, 42, GOLD[5]); pset(63, 43, hx("#ff5566"));
    end(OUT_P, hx("#9ba8c9"));
  });

  // Right arm + Ornate silver rapier (animated poised thrust/glint!)
  const rapierArm = capture(() => {
    // Sleeve & cuff
    begin();
    fillCap(100, 91, 115, 99, 7.5, 6.2, (x, y, nx, ny, nz) => pick(CRIM, clamp(0.42 - ny * 0.3 + nz * 0.25 + weave(x, y), 0, 1), x, y, 0.25));
    fillEll(115, 100, 5.8, 4.5, (x, y, u, v, nx, ny, nz) => pick(GOLD, clamp(0.62 + nz * 0.3 - nx * 0.2, 0.25, 1), x, y, 0.15));
    end(OUT_R, hx("#7c1c30"));

    // Rapier gleaming needle blade angled heroically up-right
    begin();
    drawLine(121, 90, 151, 36, STEEL[0], 5);
    drawLine(121, 90, 151, 36, (x, y, t) => {
      return t > 0.72 ? STEEL[5] : t > 0.4 ? STEEL[4] : STEEL[3];
    }, 3);
    drawLine(120, 90, 150, 36, STEEL[5], 1);
    drawLine(122, 91, 152, 37, STEEL[1], 1);
    // Razor tip
    pset(152, 34, STEEL[5]); pset(151, 35, STEEL[5]); pset(153, 33, STEEL[4]);
    end(OUT_M, hx("#7080aa"));

    // Ornate golden swept basket hilt & pommel
    begin();
    drawLine(116, 104, 121, 92, LEATH[2], 4);
    fillEll(115, 107, 3.6, 3.6, (x, y, u, v, nx, ny, nz) => pick(GOLD, clamp(0.55 + nz * 0.4, 0.2, 1), x, y, 0.1));
    // Guard cross & swept rings
    drawLine(111, 88, 130, 98, GOLD[3], 3);
    drawLine(111, 88, 130, 98, GOLD[4], 1);
    drawLine(119, 86, 126, 94, GOLD[4], 2);
    drawLine(125, 93, 122, 102, GOLD[2], 2);
    end(OUT_G, hx("#9c661c"));

    // Gloved hand gripping hilt
    begin();
    fillEll(118, 99, 5.2, 4.6, (x, y, u, v, nx, ny, nz) => pick(LEATH, clamp(0.52 - nx * 0.2 + nz * 0.28, 0.2, 0.9), x, y, 0.1));
    end(OUT_B, hx("#4f2822"));
  });

  function putSpark(cx, cy, r, cMain, cEdge) {
    cx |= 0; cy |= 0; r = Math.round(r);
    if (r < 1) return;
    const W = hx("#fffef2");
    const put = (x, y, c) => {
      if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) out[y * N + x] = c;
    };
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) <= Math.max(1, r >> 1) ? W : cMain;
      put(cx + i, cy, col);
      put(cx, cy + i, col);
    }
    if (r >= 3) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        put(cx + dx, cy + dy, Math.abs(dx) + Math.abs(dy) <= 1 ? W : cMain);
      }
    }
    if (r >= 5 && cEdge) {
      put(cx - 2, cy - 2, cEdge); put(cx + 2, cy - 2, cEdge);
      put(cx - 2, cy + 2, cEdge); put(cx + 2, cy + 2, cEdge);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.fill(0);

    const breath = Math.round(Math.sin(ph * 2) * 1.3);
    const plumeWind = Math.sin(ph * 2 - 0.5) * 5.2 + Math.sin(ph * 4) * 1.4;
    const swordLift = Math.round(Math.sin(ph * 2 - 0.8) * 1.9);
    const bookBob = Math.round(Math.sin(ph * 2 + 0.6) * 1.5);
    const hemSway = Math.sin(ph * 2 + 0.3) * 2.5;

    stampShear(backCloak, 94, hemSway, 0, breath, 1, 1.5);
    stamp(body, 0, breath);
    stamp(head, 0, breath);
    stampShear(plume, 42, plumeWind, 0, breath, -1, 1.35);
    stamp(spellbook, 0, bookBob);
    stamp(rapierArm, 0, swordLift);

    // Animated gleaming sheen racing up the rapier blade
    const gPos = (f % 24) / 14;
    if (gPos >= 0 && gPos <= 1) {
      const gx = 121 + 30 * gPos;
      const gy = 90 - 54 * gPos + swordLift;
      putSpark(gx, gy, Math.round(Math.sin(gPos * Math.PI) * 5.5), hx("#dff2ff"), hx("#7ba8e0"));
    }
    // Arcane rune sparkle floating off open spellbook
    const bCycle = (f % 24);
    if (bCycle < 14) {
      const t = bCycle / 14;
      putSpark(28 + Math.sin(t * 5) * 4, 82 - t * 14 + bookBob, Math.round(Math.sin(t * Math.PI) * 4.5), hx("#ffe670"), hx("#f06c58"));
    }
    const bCycle2 = ((f + 12) % 24);
    if (bCycle2 < 12) {
      const t = bCycle2 / 12;
      putSpark(19 - Math.sin(t * 4) * 2, 76 - t * 10 + bookBob, Math.round(Math.sin(t * Math.PI) * 3.2), hx("#ff99aa"), hx("#d93654"));
    }

    img.data.set(new Uint8ClampedArray(out.buffer));
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return char_red_mage_hi;
},
function(){
const char_healer_cleric_hi = (() => {
  // 神官の僧侶 12fps・48コマ
  const N = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let cur = fb;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hx = (s) => {
    const v = parseInt(s.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (arr) => arr.map(hx);
  const pick = (r, t, x, y, d = 0.25) => {
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    return r[clamp(Math.round(t * (r.length - 1) + b), 0, r.length - 1)];
  };

  const ROBE = ramp(["#8d92b5", "#b6bcd6", "#d8ddf0", "#eef1fc", "#fffdf7"]);
  const SKY = ramp(["#4a6399", "#6d8ec7", "#9bb8e8", "#c9dcfa"]);
  const GOLD = ramp(["#754212", "#ab6b1b", "#d99d2b", "#f7cc4a", "#ffeb8a", "#fffad4"]);
  const SKIN = ramp(["#9c5b4a", "#cf856c", "#ebb091", "#fcd0b0", "#ffe7d1", "#fff5e8"]);
  const HAIR = ramp(["#874b1a", "#b87424", "#de9e36", "#f7c854", "#ffe48f"]);
  const WOOD = ramp(["#3d2010", "#66371c", "#8f5228", "#b8723a"]);
  const OUT_R = hx("#343a63");
  const OUT_G = hx("#5c3510");
  const OUT_S = hx("#69392c");
  const OUT_H = hx("#5e3310");
  const OUT_B = hx("#331d12");

  const silk = (x, y) => ((x + y) & 3 === 0 ? -0.02 : 0.015) + Math.sin(x * 0.22) * 0.03;
  const pset = (x, y, c) => {
    const X = x | 0, Y = y | 0;
    if (X >= 4 && Y >= 4 && X < N - 4 && Y < N - 4 && c) cur[Y * N + X] = c;
  };
  const begin = () => { lay.fill(0); cur = lay; };
  const end = (edge, edgeLit, drop = false) => {
    cur = fb;
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          fb[i] = (lay[i + 1] || lay[i + N]) && edgeLit ? edgeLit : edge;
        } else if (drop && (lay[i - N * 2] || lay[i - N - 1])) {
          const b = fb[i];
          if (b) fb[i] = pack((b & 255) * 0.78 | 0, ((b >> 8) & 255) * 0.76 | 0, ((b >> 16) & 255) * 0.86 | 0);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) { fb[i] = lay[i]; lay[i] = 0; }
  };

  const fillPoly = (pts, fn) => {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(4, Math.ceil(xs[k])); x <= Math.min(N - 5, Math.floor(xs[k + 1])); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillEll = (cx, cy, rx, ry, fn, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const nz = Math.sqrt(1 - d);
          const c = typeof fn === "function" ? fn(x, y, u, v, u * ca - v * sa, u * sa + v * ca, nz, d) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillCap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s), w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, ex / w, ey / w, Math.sqrt(1 - d), s) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const drawLine = (x0, y0, x1, y1, c, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) {
        const col = typeof c === "function" ? c(px + dx - h, py + dy - h, i / n) : c;
        pset(px + dx - h, py + dy - h, col);
      }
    }
  };
  const capture = (fn) => {
    fb.fill(0); lay.fill(0); cur = fb; fn();
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (fb[i]) { idx.push(i); col.push(fb[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  };
  const stamp = (buf, dx = 0, dy = 0) => {
    const ix = Math.round(dx), iy = Math.round(dy), id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k], x = (p % N) + ix, y = ((p / N) | 0) + iy;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  };

  // Back mantle & veil
  const backVeil = capture(() => {
    begin();
    fillPoly([
      [48, 38], [94, 38], [108, 86], [116, 126], [96, 128],
      [72, 124], [38, 127], [30, 118], [41, 78]
    ], (x, y) => {
      const fold = Math.sin((x - 72) * 0.18 + y * 0.04) * 0.14;
      if (y > 120) return pick(GOLD, clamp(0.45 + fold, 0.2, 0.88), x, y, 0.2);
      return pick(SKY, clamp(0.32 + (1 - (y - 38) / 92) * 0.35 + fold, 0, 1), x, y, 0.25);
    });
    end(OUT_R, hx("#6d82b0"));
  });

  // Main clerical robe & shoes
  const robe = capture(() => {
    // Gentle leather sandals/shoes peeking under hem
    for (const bx of [60, 86]) {
      begin();
      fillEll(bx, 141, 9.5, 5.5, (x, y, u, v, nx, ny, nz) => pick(WOOD, clamp(0.42 - nx * 0.28 + nz * 0.3, 0, 1), x, y, 0.18));
      drawLine(bx - 6, 141, bx + 6, 141, GOLD[3], 1);
      end(OUT_B, hx("#633b22"));
    }

    // Flowing white-and-gold priest robe
    begin();
    fillPoly([
      [53, 82], [93, 82], [103, 118], [108, 138], [90, 142],
      [73, 139], [56, 142], [40, 138], [45, 118]
    ], (x, y) => {
      const d = (x - 73) / 34;
      const fold = Math.sin(d * 8.4) * 0.15;
      // Wide gold embroidered lower hem
      if (y >= 131 && y <= 137) {
        const pat = ((x >> 1) & 1) !== ((y >> 1) & 1) ? 0.14 : -0.06;
        return pick(GOLD, clamp(0.62 - d * 0.26 + pat, 0.2, 0.96), x, y, 0.2);
      }
      // Center vertical sacred gold stole band
      if (Math.abs(x - 73) <= 5 && y >= 86 && y <= 139) {
        if (Math.abs(x - 73) <= 3 && y >= 98 && y <= 122) {
          if (Math.abs(x - 73) <= 1 || Math.abs(y - 108) <= 1) {
            return pick(SKY, clamp(0.6 - (y - 98) * 0.015, 0.25, 0.95), x, y, 0.12);
          }
        }
        return pick(GOLD, clamp(0.66 - d * 0.2 + (y < 95 ? 0.15 : 0), 0.25, 0.98), x, y, 0.16);
      }
      // White robe drapery
      return pick(ROBE, clamp(0.64 - d * 0.24 - (y - 82) * 0.005 + fold + silk(x, y), 0, 1), x, y, 0.24);
    });
    // Rounded gold-edged collar mantle (amice)
    fillPoly([
      [48, 82], [98, 82], [100, 96], [84, 99], [73, 104], [62, 99], [46, 96]
    ], (x, y) => {
      const d = (x - 73) / 28;
      if (y >= 95 && Math.abs(x - 73) > 8) return pick(GOLD, clamp(0.7 - d * 0.2, 0.3, 0.98), x, y, 0.18);
      if (Math.abs(x - 73) <= 8 && y >= 97) return pick(GOLD, clamp(0.72 - d * 0.2, 0.3, 0.98), x, y, 0.18);
      return pick(ROBE, clamp(0.76 - d * 0.22 + silk(x, y), 0.2, 1), x, y, 0.2);
    });
    // Sash belt at waist
    drawLine(50, 107, 96, 107, GOLD[3], 5);
    drawLine(50, 105, 96, 105, GOLD[5], 1);
    drawLine(50, 109, 96, 109, GOLD[1], 1);
    end(OUT_R, hx("#8d96bd"), true);
  });

  // Head + serene miter hat + golden halo hair
  const headOpen = capture(() => {
    // Neck
    begin();
    fillCap(73, 75, 73, 84, 5.5, 6, (x, y, nx) => pick(SKIN, clamp(0.45 - nx * 0.2, 0.1, 0.8), x, y, 0.1));
    end(OUT_S, null);

    // Golden back hair framing face
    begin();
    fillPoly([[50, 50], [96, 50], [101, 84], [89, 86], [87, 70], [59, 70], [56, 86], [46, 82]], (x, y) => {
      const wave = Math.sin(y * 0.3 + x * 0.2) * 0.12;
      return pick(HAIR, clamp(0.48 - (x - 73) * 0.01 + wave, 0.1, 0.95), x, y, 0.2);
    });
    end(OUT_H, hx("#a86a24"));

    // Sculpted serene face
    begin();
    fillEll(73, 62, 18.5, 16.5, (x, y, u, v, nx, ny, nz) => {
      const l = clamp(0.66 - nx * 0.2 - ny * 0.16 + nz * 0.26, 0, 1);
      const bl = Math.hypot((x - 61) / 4.2, (y - 67) / 2.6);
      const br = Math.hypot((x - 85) / 4.2, (y - 67) / 2.6);
      if (bl < 1 || br < 1) return pick(ramp(["#f09986", "#ffbaa4", "#ffd9c4"]), 0.4 + (1 - Math.min(bl, br)) * 0.25, x, y, 0.18);
      return pick(SKIN, l, x, y, 0.18);
    });
    fillEll(54, 63, 3, 4.2, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.5 + nz * 0.25, 0.1, 0.85), x, y, 0.15));
    fillEll(92, 63, 3, 4.2, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.38 + nz * 0.25, 0.1, 0.8), x, y, 0.15));
    end(OUT_S, hx("#9c5844"), true);

    // Golden bangs curving softly across forehead
    begin();
    fillPoly([
      [52, 47], [94, 47], [96, 62], [90, 68], [88, 57],
      [81, 60], [74, 53], [67, 60], [59, 57], [56, 68], [51, 62]
    ], (x, y) => {
      const band = Math.exp(-Math.pow((y - 53) / 2.4, 2)) * 0.34;
      const strand = Math.sin(x * 0.6) * 0.1;
      return pick(HAIR, clamp(0.54 + band + strand - (x - 73) * 0.008, 0.15, 1), x, y, 0.2);
    });
    end(OUT_H, hx("#bd7a28"));

    // Gentle blue eyes + peaceful eyebrows + sweet smile
    for (const ex of [64, 82]) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const px = ex + dx, py = 63 + dy;
          if (dy === -3 && Math.abs(dx) <= 3) pset(px, py, hx("#362018"));
          else if (dy === -2 && Math.abs(dx) <= 2) pset(px, py, hx("#2d4785"));
          else if (Math.abs(dx) <= 2 && dy >= -1 && dy <= 2) {
            if (Math.abs(dx) <= 1 && dy <= 1) pset(px, py, dy < 0 ? hx("#243e75") : dy === 0 ? hx("#1a284d") : hx("#5a96db"));
            else pset(px, py, dy === 2 ? hx("#e6e8f2") : hx("#ffffff"));
          }
        }
      }
      pset(ex - 1, 61, hx("#ffffff"));
      pset(ex + 1, 64, hx("#a8e0ff"));
    }
    drawLine(61, 57, 67, 56, HAIR[0], 1);
    drawLine(79, 56, 85, 57, HAIR[0], 1);
    pset(73, 67, SKIN[2]);
    // Soft gentle smile
    drawLine(70, 71, 73, 72, hx("#a64e4b"), 1);
    drawLine(73, 72, 76, 71, hx("#a64e4b"), 1);

    // Sacred white-and-gold cleric miter headdress
    begin();
    fillPoly([
      [48, 48], [98, 48], [96, 33], [73, 18], [50, 33]
    ], (x, y) => {
      const d = (x - 73) / 25;
      if (y >= 41) return pick(GOLD, clamp(0.7 - d * 0.25, 0.3, 0.98), x, y, 0.16);
      // Gold vertical cross trim on miter
      if (Math.abs(x - 73) <= 2 && y >= 22) return pick(GOLD, clamp(0.74 - d * 0.2, 0.35, 1), x, y, 0.15);
      if (Math.abs(y - 33) <= 1.8 && Math.abs(x - 73) <= 9) return pick(GOLD, 0.8, x, y, 0.12);
      return pick(ROBE, clamp(0.78 - d * 0.24 - (y - 18) * 0.004 + silk(x, y), 0.2, 1), x, y, 0.22);
    });
    // Crown gem
    fillEll(73, 33, 3.2, 3.6, (x, y, u, v, nx, ny, nz) => pick(SKY, clamp(0.45 + nz * 0.5, 0.2, 1), x, y, 0.1));
    pset(72, 32, hx("#ffffff"));
    // Top gold orb finial
    fillEll(73, 16, 3.2, 3.2, (x, y, u, v, nx, ny, nz) => pick(GOLD, clamp(0.6 + nz * 0.35, 0.2, 1), x, y, 0.1));
    end(OUT_R, hx("#8d96bd"), true);
  });

  // Arms holding golden glowing Cross Staff with both hands cleanly!
  const staff = capture(() => {
    // Tall ornate wooden + gold staff shaft angled subtly toward hands
    begin();
    fillCap(114, 62, 108, 141, 3.6, 3.3, (x, y, nx, ny, nz) => {
      const grain = Math.sin(y * 0.38 + nx * 1.4) * 0.1;
      if ((y >= 72 && y <= 76) || (y >= 112 && y <= 116) || y >= 137) {
        return pick(GOLD, clamp(0.62 - nx * 0.3 + nz * 0.25, 0.2, 1), x, y, 0.15);
      }
      return pick(WOOD, clamp(0.45 - nx * 0.32 + nz * 0.32 + grain, 0.1, 0.9), x, y, 0.18);
    });
    end(OUT_B, hx("#734224"), true);

    // Left arm sweeping cleanly across front to clasp staff below right hand
    begin();
    fillCap(52, 89, 77, 104, 7.2, 6.2, (x, y, nx, ny, nz) => pick(ROBE, clamp(0.62 - ny * 0.26 + nz * 0.2 + silk(x, y), 0.15, 1), x, y, 0.2));
    fillCap(77, 104, 104, 101, 6.2, 5.6, (x, y, nx, ny, nz) => pick(ROBE, clamp(0.6 - ny * 0.24 + nz * 0.22 + silk(x, y), 0.15, 1), x, y, 0.2));
    drawLine(101, 96, 102, 106, GOLD[3], 3);
    end(OUT_R, hx("#7c87b5"), true);

    // Right arm sleeve gripping higher up on staff
    begin();
    fillCap(95, 86, 110, 89, 7.2, 6.0, (x, y, nx, ny, nz) => pick(ROBE, clamp(0.58 - ny * 0.28 + nz * 0.22 + silk(x, y), 0.15, 1), x, y, 0.2));
    drawLine(108, 84, 108, 93, GOLD[3], 3);
    end(OUT_R, hx("#7c87b5"), true);

    // Ornate golden Cross Staff Head!
    begin();
    // Base collar ring
    fillEll(114, 62, 7.5, 3.5, (x, y, u, v, nx, ny, nz) => pick(GOLD, clamp(0.62 - nx * 0.25 + nz * 0.3, 0.2, 1), x, y, 0.1));
    // Vertical beam of cross (flared gothic ends)
    fillPoly([
      [108, 26], [120, 26], [118, 34], [118, 56], [120, 62],
      [108, 62], [110, 56], [110, 34]
    ], (x, y) => {
      const bevel = Math.abs(x - 114) <= 1.2 ? 0.28 : (x < 114 ? 0.1 : -0.18);
      return pick(GOLD, clamp(0.65 + bevel - (y - 26) * 0.004, 0.2, 1), x, y, 0.16);
    });
    // Horizontal cross beam
    fillPoly([
      [95, 37], [101, 39], [127, 39], [133, 37], [133, 49],
      [127, 47], [101, 47], [95, 49]
    ], (x, y) => {
      const bevel = Math.abs(y - 43) <= 1.2 ? 0.28 : (y < 43 ? 0.12 : -0.2);
      return pick(GOLD, clamp(0.65 + bevel - (x - 114) * 0.008, 0.2, 1), x, y, 0.16);
    });
    // Center radiant crystal jewel inside cross
    fillEll(114, 43, 5.2, 5.2, (x, y, u, v, nx, ny, nz) => pick(ramp(["#e89c24", "#ffd24a", "#fff29e", "#ffffff"]), clamp(0.45 + nz * 0.55 - nx * 0.15, 0.2, 1), x, y, 0.1));
    pset(112, 41, hx("#ffffff"));
    pset(113, 41, hx("#ffffff"));
    end(OUT_G, hx("#ad6d1f"), true);

    // Both hands clasping staff securely
    begin();
    fillEll(112, 89, 4.8, 4.4, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.62 - nx * 0.2 + nz * 0.28, 0.2, 0.95), x, y, 0.15));
    fillEll(109, 101, 4.8, 4.2, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.66 - nx * 0.15 + nz * 0.25, 0.2, 0.95), x, y, 0.15));
    end(OUT_S, hx("#a35e4a"));
  });

  // Blinking closed serene eyes overlay
  const drawBlink = (dy) => {
    const put = (x, y, c) => {
      const Y = y + dy;
      if (x >= 4 && Y >= 4 && x < N - 4 && Y < N - 4) out[Y * N + x] = c;
    };
    for (const ex of [64, 82]) {
      for (let i = -3; i <= 3; i++) {
        for (let j = -3; j <= 3; j++) put(ex + i, 63 + j, SKIN[3]);
      }
      for (let i = -3; i <= 3; i++) {
        const yOff = Math.round(Math.cos(i * 0.45) * 1.4);
        put(ex + i, 63 + yOff, hx("#4a2820"));
        put(ex + i, 64 + yOff, hx("#7a4438"));
      }
    }
  };

  function putGlowSpark(cx, cy, r, core, edge) {
    cx |= 0; cy |= 0; r = Math.round(r);
    if (r < 1) return;
    const put = (x, y, c) => {
      if (x >= 5 && y >= 5 && x < N - 5 && y < N - 5) out[y * N + x] = c;
    };
    const W = hx("#fffff0");
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r >> 1) ? W : core;
      put(cx + i, cy, c);
      put(cx, cy + i, c);
    }
    if (r >= 3) {
      put(cx - 1, cy - 1, edge); put(cx + 1, cy - 1, edge);
      put(cx - 1, cy + 1, edge); put(cx + 1, cy + 1, edge);
    }
  }

  function putDottedRing(cx, cy, rad, phase, cA, cB) {
    const count = 16;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + phase;
      const x = Math.round(cx + Math.cos(a) * rad);
      const y = Math.round(cy + Math.sin(a) * rad);
      if (x >= 6 && y >= 6 && x < N - 6 && y < N - 6) {
        const col = i % 2 === 0 ? cA : cB;
        out[y * N + x] = col;
        if (rad < 26) out[y * N + x + 1] = col;
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.fill(0);

    const bob = Math.round(Math.sin(ph * 2) * 1.2);
    const staffBob = Math.round(Math.sin(ph * 2 - 0.5) * 2.2);

    // Expanding gentle golden healing rings behind staff head
    const rProg1 = (f % 24) / 24;
    const rProg2 = ((f + 12) % 24) / 24;
    const sy = 43 + staffBob;
    const cG1 = hx("#ffea82"), cG2 = hx("#f5b83d");
    putDottedRing(116, sy, 12 + rProg1 * 22, ph, cG1, cG2);
    putDottedRing(116, sy, 12 + rProg2 * 22, -ph * 0.5, hx("#fff7cc"), cG1);

    stamp(backVeil, 0, bob);
    stamp(robe, 0, bob);
    stamp(headOpen, 0, bob);
    if (f >= 20 && f <= 23) drawBlink(bob);
    stamp(staff, 0, staffBob);

    // Warm healing sparkles drifting outward gently
    const spDefs = [
      [116, 17, 0, 5.2], [142, 40, 12, 4.4], [91, 31, 24, 3.8],
      [135, 62, 30, 3.4], [100, 60, 8, 3.0], [128, 22, 18, 4.0]
    ];
    for (const [sx, sy0, off, maxR] of spDefs) {
      const t = ((f + off) % 24) / 24;
      const r = Math.round(Math.sin(t * Math.PI) * maxR);
      if (r >= 1) putGlowSpark(sx, sy0 - Math.round(t * 7) + staffBob, r, hx("#ffe875"), hx("#f0b83a"));
    }

    img.data.set(new Uint8ClampedArray(out.buffer));
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return char_healer_cleric_hi;
},
function(){
const char_viking_warrior_hi = (() => {
  // 戦斧の戦士 12fps・36コマ
  const N = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let cur = fb;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hx = (s) => {
    const v = parseInt(s.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (arr) => arr.map(hx);
  const pick = (r, t, x, y, d = 0.28) => {
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    return r[clamp(Math.round(t * (r.length - 1) + b), 0, r.length - 1)];
  };

  const STEEL = ramp(["#343d54", "#55617d", "#808fae", "#aebad4", "#d8e2f2", "#f5f9ff"]);
  const BRONZE = ramp(["#472710", "#734218", "#a86624", "#d49038", "#f0c062", "#ffeaa0"]);
  const FUR = ramp(["#4a362c", "#735645", "#9c7b63", "#c4a487", "#e6cfb5"]);
  const BEARD = ramp(["#592112", "#873316", "#b84e1b", "#de7224", "#f59d3d", "#ffd070"]);
  const HORN = ramp(["#6b5946", "#99856d", "#c4b296", "#e6d8be", "#fff6e3"]);
  const SKIN = ramp(["#874736", "#b86b52", "#db8f6e", "#f0b492", "#ffd5b8"]);
  const LEATH = ramp(["#291612", "#47281e", "#6b3e2b", "#8f593b", "#b37850"]);
  const WOOD = ramp(["#2b160c", "#4d2a16", "#734121", "#995c30", "#bd7e48"]);
  const TUNIC = ramp(["#1e364f", "#2e5273", "#437096", "#6493ba"]);
  const OUT_M = hx("#23293d");
  const OUT_B = hx("#26120c");
  const OUT_O = hx("#40160b");
  const OUT_S = hx("#592b1e");
  const OUT_H = hx("#4a3b2c");

  const furTx = (x, y) => Math.sin(x * 0.65 + y * 0.25) * 0.14 + (hash(x, y >> 1) - 0.5) * 0.15;
  const rockTx = (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.14;
  const woodTx = (x, y) => Math.sin(y * 0.4 + Math.sin(x * 0.15) * 2.0) * 0.12;

  const pset = (x, y, c) => {
    const X = x | 0, Y = y | 0;
    if (X >= 4 && Y >= 4 && X < N - 4 && Y < N - 4 && c) cur[Y * N + X] = c;
  };
  const begin = () => { lay.fill(0); cur = lay; };
  const end = (edge, edgeLit, drop = false) => {
    cur = fb;
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          fb[i] = (lay[i + 1] || lay[i + N]) && edgeLit ? edgeLit : edge;
        } else if (drop && (lay[i - N * 2] || lay[i - N - 1])) {
          const b = fb[i];
          if (b) fb[i] = pack((b & 255) * 0.7 | 0, ((b >> 8) & 255) * 0.68 | 0, ((b >> 16) & 255) * 0.74 | 0);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) { fb[i] = lay[i]; lay[i] = 0; }
  };

  const fillPoly = (pts, fn) => {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(4, Math.ceil(xs[k])); x <= Math.min(N - 5, Math.floor(xs[k + 1])); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillEll = (cx, cy, rx, ry, fn, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), d) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillCap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s), w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, ex / w, ey / w, Math.sqrt(1 - d), s) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const drawLine = (x0, y0, x1, y1, c, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) {
        const col = typeof c === "function" ? c(px + dx - h, py + dy - h, i / n) : c;
        pset(px + dx - h, py + dy - h, col);
      }
    }
  };
  const capture = (fn) => {
    fb.fill(0); lay.fill(0); cur = fb; fn();
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (fb[i]) { idx.push(i); col.push(fb[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  };
  const stamp = (buf, dx = 0, dy = 0) => {
    const ix = Math.round(dx), iy = Math.round(dy), id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k], x = (p % N) + ix, y = ((p / N) | 0) + iy;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  };

  // Legs (static sturdy stance)
  const legs = capture(() => {
    for (const [lx, dir] of [[57, -1], [89, 1]]) {
      begin();
      fillCap(lx, 118, lx + dir * 2, 138, 11, 9.5, (x, y, nx, ny, nz, s) => {
        if (y < 126) return pick(FUR, clamp(0.42 - nx * 0.28 + nz * 0.3 + furTx(x, y), 0, 1), x, y, 0.25);
        const strap = ((y + x * dir) % 6 === 0) ? -0.18 : 0;
        return pick(LEATH, clamp(0.4 - nx * 0.3 + nz * 0.25 + strap + rockTx(x, y), 0, 1), x, y, 0.2);
      });
      fillEll(lx + dir * 5, 141, 14, 7.2, (x, y, u, v, nx, ny, nz) => {
        if (y >= 145) return LEATH[0];
        return pick(LEATH, clamp(0.42 - nx * 0.32 - ny * 0.3 + nz * 0.24 + rockTx(x, y), 0, 1), x, y, 0.22);
      });
      end(OUT_B, hx("#543222"));
    }
  });

  // Heavy torso, armor straps, left arm bracing hip, fur pauldrons, horned helmet, big fiery beard
  const upperBody = capture(() => {
    // Broad blue tunic & fur kilt
    begin();
    fillPoly([
      [44, 78], [102, 78], [106, 114], [110, 128], [94, 132],
      [73, 127], [52, 132], [38, 128], [42, 114]
    ], (x, y) => {
      const d = (x - 73) / 36;
      if (y >= 114) {
        const edgeJ = Math.sin(x * 0.8) * 0.14;
        return pick(FUR, clamp(0.42 - d * 0.28 + furTx(x, y) + edgeJ, 0, 1), x, y, 0.3);
      }
      return pick(TUNIC, clamp(0.48 - d * 0.32 + Math.sin(x * 0.35) * 0.08, 0, 1), x, y, 0.25);
    });
    // Crossed leather chest harness + brass rivets
    drawLine(50, 82, 96, 112, LEATH[2], 7);
    drawLine(50, 80, 96, 110, LEATH[4], 1);
    drawLine(96, 82, 50, 112, LEATH[1], 7);
    drawLine(96, 80, 50, 110, LEATH[3], 1);
    // Heavy war belt + ornate round brass buckle
    fillPoly([[42, 108], [105, 108], [106, 118], [41, 118]], (x, y) => {
      return pick(LEATH, clamp(0.35 + (113 - y) * 0.06 + rockTx(x, y), 0.1, 0.85), x, y, 0.2);
    });
    fillEll(73, 113, 9.5, 7.5, (x, y, u, v, nx, ny, nz) => {
      const r = Math.hypot(u, v);
      if (r < 0.55) return pick(BRONZE, clamp(0.35 + nz * 0.4, 0.1, 0.8), x, y, 0.12);
      return pick(BRONZE, clamp(0.65 - nx * 0.35 + nz * 0.3, 0.25, 1), x, y, 0.15);
    });
    for (const bx of [50, 58, 88, 96]) { pset(bx, 113, BRONZE[4]); pset(bx + 1, 113, BRONZE[2]); }
    end(OUT_B, hx("#5c3622"), true);

    // Left sturdy muscular arm & iron bracer (hand resting boldly on hip)
    begin();
    fillCap(44, 86, 30, 102, 10.5, 9, (x, y, nx, ny, nz) => pick(SKIN, clamp(0.56 - nx * 0.25 - ny * 0.2 + nz * 0.28, 0.15, 1), x, y, 0.2));
    fillCap(30, 102, 42, 115, 8.5, 8, (x, y, nx, ny, nz) => {
      if (Math.hypot(x - 35, y - 107) < 10) return pick(LEATH, clamp(0.42 - nx * 0.3 + nz * 0.3 + rockTx(x, y), 0, 1), x, y, 0.2);
      return pick(SKIN, clamp(0.52 + nz * 0.28, 0.15, 0.9), x, y, 0.18);
    });
    fillEll(43, 116, 7, 6.2, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.55 + nz * 0.28, 0.15, 0.9), x, y, 0.16));
    end(OUT_S, hx("#8a4734"), true);

    // Huge shaggy fur pauldrons draping both shoulders
    for (const [px, side] of [[46, -1], [100, 1]]) {
      begin();
      fillEll(px, 81, 19, 12.5, (x, y, u, v, nx, ny, nz) => {
        const tuft = Math.sin(x * 0.72 + side) * 0.18 + Math.cos(y * 0.5) * 0.1;
        if (Math.hypot(u - side * 0.1, v + 0.15) < 0.32) return pick(BRONZE, clamp(0.65 + nz * 0.3, 0.25, 1), x, y, 0.15);
        return pick(FUR, clamp(0.54 - nx * 0.25 - ny * 0.22 + nz * 0.24 + tuft + furTx(x, y), 0, 1), x, y, 0.3);
      }, side * 0.28);
      end(OUT_B, hx("#70503b"), true);
    }

    // Thick fierce neck & face + bushy orange Viking beard + braids!
    begin();
    fillEll(73, 60, 19, 17, (x, y, u, v, nx, ny, nz) => {
      return pick(SKIN, clamp(0.58 - nx * 0.2 - ny * 0.16 + nz * 0.26, 0.15, 0.96), x, y, 0.2);
    });
    end(OUT_S, hx("#874632"));

    // Fierce eyes & furrowed thick orange eyebrows
    for (const [ex, dir] of [[65, 1], [81, -1]]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) pset(ex + dx, 60 + dy, hx("#24151a"));
          else pset(ex + dx, 60 + dy, dy === -2 ? hx("#cfc6cc") : hx("#fffdf5"));
        }
      }
      pset(ex - 1, 59, hx("#ffffff"));
      drawLine(ex - 4, 55 - dir, ex + 4, 56 + dir, BEARD[1], 3);
      drawLine(ex - 4, 54 - dir, ex + 4, 55 + dir, BEARD[3], 1);
    }
    // Broad chunky nose
    fillEll(73, 65, 5.2, 4.2, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.66 - nx * 0.22 - ny * 0.2 + nz * 0.26, 0.2, 1), x, y, 0.18));

    // Massive braided fiery ginger beard & sweeping mustache!
    begin();
    fillPoly([
      [51, 65], [64, 67], [73, 72], [82, 67], [95, 65],
      [97, 81], [91, 95], [81, 102], [73, 98], [65, 102], [55, 95], [49, 81]
    ], (x, y) => {
      const braid = Math.sin((x - 73) * 0.55) * 0.18 + Math.sin(y * 0.42) * 0.08;
      return pick(BEARD, clamp(0.54 - (x - 73) * 0.01 - (y - 66) * 0.008 + braid, 0.08, 0.98), x, y, 0.28);
    });
    // Mustache sweeping right/left over grin
    fillCap(73, 69, 57, 73, 4.5, 3.2, (x, y, nx, ny, nz) => pick(BEARD, clamp(0.72 - ny * 0.25 + nz * 0.2, 0.2, 1), x, y, 0.2));
    fillCap(73, 69, 89, 73, 4.5, 3.2, (x, y, nx, ny, nz) => pick(BEARD, clamp(0.66 - ny * 0.25 + nz * 0.2, 0.2, 1), x, y, 0.2));
    // Hearty roaring grin inside mustache
    drawLine(68, 74, 78, 74, hx("#ffffff"), 2);
    drawLine(68, 73, 78, 73, hx("#401014"), 1);
    // Gold beard rings binding braids
    for (const bx of [63, 83]) {
      drawLine(bx - 3, 91, bx + 3, 91, BRONZE[3], 3);
      drawLine(bx - 2, 90, bx + 2, 90, BRONZE[5], 1);
    }
    end(OUT_O, hx("#7d2e14"), true);

    // Classic Iron Viking Helmet with riveted bronze rim & nasal guard
    begin();
    // Curved ivory horns sweeping outward & up!
    for (const side of [-1, 1]) {
      const xBase = 73 + side * 22;
      fillCap(xBase, 39, xBase + side * 14, 29, 7.2, 5.0, (x, y, nx, ny, nz, s) => {
        const ring = ((s * 6) % 1 < 0.2) ? -0.14 : 0;
        return pick(HORN, clamp(0.62 - ny * 0.3 + nz * 0.28 + ring, 0.15, 1), x, y, 0.22);
      });
      fillCap(xBase + side * 14, 29, xBase + side * 17, 13, 5.0, 2.0, (x, y, nx, ny, nz, s) => {
        const ring = ((s * 6) % 1 < 0.2) ? -0.12 : 0;
        return pick(HORN, clamp(0.72 - nx * side * 0.15 + nz * 0.25 + ring, 0.2, 1), x, y, 0.22);
      });
    }
    end(OUT_H, hx("#87735a"), true);

    begin();
    // Rounded iron dome
    fillEll(73, 45, 24, 22, (x, y, u, v, nx, ny, nz) => {
      if (y > 51) return 0;
      const spec = Math.exp(-Math.pow((u + 0.32) * 3.2, 2) - Math.pow((v + 0.45) * 2.5, 2)) * 0.45;
      return pick(STEEL, clamp(0.46 - nx * 0.3 - ny * 0.25 + nz * 0.22 + spec + rockTx(x, y) * 0.5, 0, 1), x, y, 0.25);
    });
    // Heavy riveted bronze brow band + crest ridge + nose guard
    fillPoly([[48, 45], [98, 45], [98, 53], [48, 53]], (x, y) => {
      return pick(BRONZE, clamp(0.62 - (x - 73) * 0.012 + (49 - y) * 0.05, 0.2, 1), x, y, 0.18);
    });
    fillPoly([[69, 23], [77, 23], [77, 48], [69, 48]], (x, y) => {
      return pick(BRONZE, clamp(0.68 - (x - 73) * 0.06, 0.2, 1), x, y, 0.15);
    });
    fillPoly([[70, 50], [76, 50], [75, 61], [71, 61]], (x, y) => {
      return pick(STEEL, clamp(0.55 - (x - 73) * 0.1, 0.2, 1), x, y, 0.15);
    });
    // Iron rivets
    for (const rx of [52, 60, 68, 78, 86, 94]) { pset(rx, 49, BRONZE[5]); pset(rx, 50, BRONZE[1]); }
    end(OUT_M, hx("#697699"), true);
  });

  // Right arm resting colossal double-bitted battle axe over shoulder!
  const axeArm = capture(() => {
    // Long thick oak shaft angled boldly over right shoulder
    begin();
    drawLine(104, 118, 132, 22, WOOD[0], 9);
    drawLine(104, 118, 132, 22, (x, y) => {
      return pick(WOOD, clamp(0.52 + woodTx(x, y), 0.15, 0.9), x, y, 0.22);
    }, 7);
    // Leather grip wrap near hand
    for (let i = 0; i < 6; i++) {
      const gx = 109 + i * 1.8, gy = 100 - i * 5.2;
      drawLine(gx - 4, gy - 1, gx + 4, gy + 1, i % 2 ? LEATH[2] : LEATH[3], 2);
    }
    end(OUT_B, hx("#6e4022"), true);

    // Massive forged double-headed Viking steel battle axe!
    begin();
    // Crescent blade sweeping right
    fillPoly([
      [126, 28], [139, 17], [153, 18], [157, 36], [151, 56], [135, 62], [123, 50]
    ], (x, y) => {
      const edgeD = Math.hypot((x - 130) * 0.72, y - 38);
      if (edgeD > 18) {
        return pick(STEEL, clamp(0.76 + (edgeD - 18) * 0.045 - (y - 38) * 0.008, 0.35, 1), x, y, 0.18);
      }
      const notch = (Math.hypot(x - 138, y - 38) < 4) ? -0.18 : 0;
      return pick(STEEL, clamp(0.38 - (y - 38) * 0.008 + notch + rockTx(x, y), 0.08, 0.85), x, y, 0.28);
    });
    // Back spike / smaller rear blade
    fillPoly([
      [127, 29], [116, 23], [110, 29], [111, 46], [123, 49]
    ], (x, y) => {
      const edge = (122 - x) * 0.04;
      return pick(STEEL, clamp(0.45 + edge + rockTx(x, y) * 0.6, 0.1, 0.96), x, y, 0.25);
    });
    // Bronze socket collar binding axe to shaft
    fillPoly([[121, 29], [134, 31], [131, 49], [119, 46]], (x, y) => {
      return pick(BRONZE, clamp(0.58 - (y - 39) * 0.02, 0.2, 0.98), x, y, 0.18);
    });
    pset(127, 34, BRONZE[5]); pset(125, 44, BRONZE[5]);
    // Pommel finial cap
    fillEll(103, 120, 5.2, 4.6, (x, y, u, v, nx, ny, nz) => pick(BRONZE, clamp(0.6 + nz * 0.35, 0.2, 1), x, y, 0.12));
    end(OUT_M, hx("#7b8cb3"), true);

    // Muscular forearm & fist gripping shaft
    begin();
    fillCap(100, 88, 114, 96, 10.5, 9, (x, y, nx, ny, nz) => pick(SKIN, clamp(0.56 - ny * 0.24 + nz * 0.28, 0.15, 0.95), x, y, 0.2));
    fillEll(114, 91, 8.2, 7.6, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.6 - nx * 0.2 + nz * 0.3, 0.2, 1), x, y, 0.18));
    // Knuckle lines
    drawLine(112, 87, 119, 89, OUT_S, 1);
    drawLine(111, 91, 118, 93, OUT_S, 1);
    end(OUT_S, hx("#914d36"), true);
  });

  function putGlint(cx, cy, r) {
    cx |= 0; cy |= 0; r = Math.round(r);
    if (r < 1) return;
    const W = hx("#ffffff"), C = hx("#cde6ff");
    const put = (x, y, c) => {
      if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) out[y * N + x] = c;
    };
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) <= Math.max(1, r >> 1) ? W : C;
      put(cx + i, cy, col);
      put(cx, cy + i, col);
    }
    if (r >= 4) {
      put(cx - 1, cy - 1, W); put(cx + 1, cy - 1, W);
      put(cx - 1, cy + 1, W); put(cx + 1, cy + 1, W);
      put(cx - 2, cy - 2, C); put(cx + 2, cy + 2, C);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);

    // Hearty energetic warrior pump!
    const pump = Math.round((Math.sin(ph * 2) * 0.5 + 0.5) * 3.0);
    const axeBob = Math.round(Math.sin(ph * 2 - 0.6) * 2.5);

    stamp(legs, 0, 0);
    stamp(upperBody, 0, pump);
    stamp(axeArm, 0, pump + axeBob);

    // Dramatic diagonal gleam racing across the curved steel axe blade
    const g = (f % 18) / 11;
    if (g >= 0 && g <= 1) {
      const gx = 152 + Math.sin(g * Math.PI) * 3;
      const gy = 20 + 34 * g + pump + axeBob;
      putGlint(gx, gy, Math.round(Math.sin(g * Math.PI) * 6.5));
    }

    img.data.set(new Uint8ClampedArray(out.buffer));
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return char_viking_warrior_hi;
},
function(){
const char_samurai_ronin_hi = (() => {
  // 浪人侍 12fps・48コマ
  const N = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let cur = fb;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hx = (s) => {
    const v = parseInt(s.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (arr) => arr.map(hx);
  const pick = (r, t, x, y, d = 0.25) => {
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    return r[clamp(Math.round(t * (r.length - 1) + b), 0, r.length - 1)];
  };

  const NAVY = ramp(["#11182b", "#1b2847", "#293d66", "#3d588a", "#587ab0", "#7da0d4"]);
  const INDIGO = ramp(["#182036", "#253352", "#354a73", "#4c6896", "#6d8dbb"]);
  const KASA = ramp(["#593c1c", "#825928", "#ab7a36", "#cf9d4c", "#ebbf6e", "#ffdf96"]);
  const SKIN = ramp(["#8c503e", "#bf785d", "#e0a080", "#f5c2a0", "#ffdec2"]);
  const STEEL = ramp(["#3f485e", "#6e7a94", "#a0aec4", "#cdd8e8", "#eef4fc", "#ffffff"]);
  const OBI = ramp(["#47191c", "#6e272a", "#993c3a", "#bf564c"]);
  const GOLD = ramp(["#6b4214", "#a66d21", "#d99d36", "#f7cc58", "#ffec99"]);
  const ROPE = ramp(["#9c9487", "#c9c0ae", "#ebe3d2", "#fffaf0"]);
  const OUT_N = hx("#0d1221");
  const OUT_K = hx("#402810");
  const OUT_S = hx("#5c2e20");
  const OUT_M = hx("#222838");
  const OUT_B = hx("#291012");

  const linen = (x, y) => ((x & 1) !== (y & 1) ? -0.025 : 0.02) + ((y % 7 === 0) ? -0.02 : 0);

  const pset = (x, y, c) => {
    const X = x | 0, Y = y | 0;
    if (X >= 4 && Y >= 4 && X < N - 4 && Y < N - 4 && c) cur[Y * N + X] = c;
  };
  const begin = () => { lay.fill(0); cur = lay; };
  const end = (edge, edgeLit, drop = false) => {
    cur = fb;
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          fb[i] = (lay[i + 1] || lay[i + N]) && edgeLit ? edgeLit : edge;
        } else if (drop && (lay[i - N * 2] || lay[i - N - 1])) {
          const b = fb[i];
          if (b) fb[i] = pack((b & 255) * 0.68 | 0, ((b >> 8) & 255) * 0.68 | 0, ((b >> 16) & 255) * 0.78 | 0);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) { fb[i] = lay[i]; lay[i] = 0; }
  };

  const fillPoly = (pts, fn) => {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(4, Math.ceil(xs[k])); x <= Math.min(N - 5, Math.floor(xs[k + 1])); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillEll = (cx, cy, rx, ry, fn, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), d) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillCap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s), w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, ex / w, ey / w, Math.sqrt(1 - d), s) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const drawLine = (x0, y0, x1, y1, c, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) pset(px + dx - h, py + dy - h, c);
    }
  };
  const capture = (fn) => {
    fb.fill(0); lay.fill(0); cur = fb; fn();
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (fb[i]) { idx.push(i); col.push(fb[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  };
  const stamp = (buf, dx = 0, dy = 0) => {
    const ix = Math.round(dx), iy = Math.round(dy), id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k], x = (p % N) + ix, y = ((p / N) | 0) + iy;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  };
  const stampSway = (buf, pivotY, amp, dy0 = 0) => {
    const id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k], ox = p % N, oy = (p / N) | 0;
      const t = clamp((oy - pivotY) / 42, 0, 1);
      const sx = Math.round(amp * t * t);
      const x = ox + sx, y = oy + dy0;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  };

  // Back flowing kimono sleeve & scabbard tip peeking behind waist
  const backScabbard = capture(() => {
    begin();
    // Long lacquered scabbard (saya) angled across back hip
    drawLine(58, 104, 134, 62, hx("#16101c"), 8);
    drawLine(58, 104, 134, 62, (x, y) => (y < 82 ? hx("#3e2c4a") : hx("#281c30")), 5);
    drawLine(57, 102, 133, 60, hx("#6d5580"), 1);
    // Gold end-cap (kojiri)
    drawLine(131, 63, 135, 61, GOLD[3], 5);
    end(hx("#0c0912"), null);
  });

  // Lower hakama pleats (animated blowing softly in wind!)
  const hakama = capture(() => {
    // Traditional white tabi socks & straw waraji sandals
    for (const bx of [62, 95]) {
      begin();
      fillEll(bx, 141, 9.5, 4.5, (x, y, u, v, nx, ny, nz) => pick(ROPE, clamp(0.68 - nx * 0.2 + nz * 0.2, 0.2, 1), x, y, 0.15));
      fillEll(bx, 143, 10.5, 3.2, (x, y) => pick(KASA, clamp(0.42 + ((x & 1) ? 0.1 : -0.05), 0.15, 0.8), x, y, 0.18));
      drawLine(bx - 4, 141, bx + 4, 141, OUT_N, 1);
      end(OUT_K, hx("#6b461f"));
    }

    // Wide crisp pleated navy hakama pants
    begin();
    fillPoly([
      [56, 98], [102, 98], [116, 137], [92, 140], [80, 120], [67, 140], [42, 137]
    ], (x, y) => {
      const cx = 79;
      const d = (x - cx) / 36;
      const pleatPos = (x - cx + (x < cx ? 2 : -2)) * 0.29;
      const sharp = Math.abs(Math.sin(pleatPos)) > 0.86 ? -0.18 : Math.sin(pleatPos) * 0.14;
      const l = clamp(0.46 - d * 0.26 - (y - 98) * 0.005 + sharp + linen(x, y), 0, 1);
      return pick(NAVY, l, x, y, 0.26);
    });
    // Left fluttering side vent slit highlight
    drawLine(45, 114, 43, 136, NAVY[4], 1);
    drawLine(113, 114, 115, 136, NAVY[1], 1);
    end(OUT_N, hx("#2d4575"), true);
  });

  // Upper kimono torso, crossed collars, wide sleeves, obi sash, katana handle
  const upper = capture(() => {
    // Wide draped kimono shoulders & sleeves
    begin();
    fillPoly([
      [48, 74], [110, 74], [119, 98], [113, 108], [100, 103],
      [99, 100], [58, 100], [54, 106], [42, 103], [38, 92]
    ], (x, y) => {
      const d = (x - 79) / 40;
      const fold = Math.sin((x - 79) * 0.26 + y * 0.08) * 0.14;
      // Subtle geometric diamond wave crest pattern on dark navy kimono
      const mon = Math.hypot((x - 105) / 5, (y - 87) / 5);
      if (mon < 1 && mon > 0.65) return INDIGO[4];
      return pick(NAVY, clamp(0.5 - d * 0.28 + fold + linen(x, y), 0, 1), x, y, 0.26);
    });
    // Crisp white inner under-collar (juban)
    drawLine(67, 73, 79, 91, ROPE[2], 3);
    drawLine(91, 73, 79, 91, ROPE[1], 3);
    // Right-over-left navy kimono collar (correct traditional wrap!)
    drawLine(64, 73, 78, 94, NAVY[4], 4);
    drawLine(94, 73, 81, 90, NAVY[2], 4);
    // Crimson woven obi sash wrapped snugly around waist
    fillPoly([[55, 93], [103, 93], [105, 103], [53, 103]], (x, y) => {
      const stripe = (y === 96 || y === 100) ? 0.16 : ((x % 4 === 0) ? -0.08 : 0);
      return pick(OBI, clamp(0.45 - (x - 79) * 0.008 + stripe, 0.1, 0.92), x, y, 0.2);
    });
    // White braided obijime cord knotted front
    drawLine(55, 98, 103, 98, ROPE[2], 2);
    drawLine(75, 97, 83, 100, ROPE[3], 2);
    end(OUT_N, hx("#365082"), true);

    // Stoic samurai neck, jawline, eyes, side locks & tied chin cord
    begin();
    fillCap(79, 68, 79, 77, 6.5, 7, (x, y, nx) => pick(SKIN, clamp(0.44 - nx * 0.22, 0.1, 0.78), x, y, 0.1));
    fillEll(79, 60, 16, 14, (x, y, u, v, nx, ny, nz) => {
      // Deep cool shadow cast by the huge wide bamboo kasa hat!
      const shadow = y < 57 ? -0.32 : y < 60 ? -0.14 : 0.04;
      return pick(SKIN, clamp(0.56 + shadow - nx * 0.22 + nz * 0.22, 0.08, 0.92), x, y, 0.22);
    });
    // Flowing dark side hair framing cheekbones
    fillPoly([[61, 52], [67, 52], [65, 74], [59, 69]], hx("#181e30"));
    fillPoly([[91, 52], [97, 52], [99, 69], [93, 74]], hx("#121726"));
    // Sharp stoic hooded eyes glinting beneath hat shadow
    for (const ex of [71, 87]) {
      drawLine(ex - 4, 59, ex + 3, 59, hx("#0f1320"), 2);
      pset(ex, 60, hx("#dce8ff"));
      pset(ex + 1, 60, hx("#89a6db"));
      pset(ex - 1, 60, hx("#ffffff"));
    }
    pset(79, 64, SKIN[1]);
    // Resolute flat mouth & faint cheek stubble
    drawLine(76, 68, 82, 68, hx("#783a34"), 1);
    // Crisp white braided hat chin strap tied beneath jaw!
    drawLine(61, 55, 74, 73, ROPE[2], 2);
    drawLine(97, 55, 84, 73, ROPE[1], 2);
    fillEll(79, 73, 3.2, 2.2, ROPE[3]);
    drawLine(79, 74, 74, 83, ROPE[2], 1);
    drawLine(79, 74, 83, 82, ROPE[1], 1);
    end(OUT_S, hx("#7d4634"));

    // Iconic wide conical braided bamboo ronin hat (Kasa / Jingasa)!
    begin();
    fillPoly([
      [21, 50], [44, 34], [79, 17], [114, 34], [137, 50],
      [112, 57], [79, 59], [46, 57]
    ], (x, y) => {
      const dx = x - 79, dy = y - 17;
      // Conical radial spokes radiating from crown apex!
      const ang = Math.atan2(dx, Math.max(2, dy));
      const rib = Math.abs(Math.sin(ang * 14)) > 0.88 ? -0.18 : 0.04;
      // Concentric woven bamboo rings
      const dist = Math.hypot(dx * 0.56, dy);
      const ring = (Math.floor(dist / 3.4) & 1) ? 0.07 : -0.05;
      // Rim trim darker woven band
      if (y > 49 && Math.abs(dx) > 10 && dist > 30) {
        return pick(KASA, clamp(0.32 - dx * 0.004 + ring, 0.1, 0.72), x, y, 0.22);
      }
      // Subtle under-rim curve dark edge
      const lit = clamp(0.68 - dx * 0.0082 - (y - 17) * 0.0065 + rib + ring, 0.08, 1);
      return pick(KASA, lit, x, y, 0.24);
    });
    // Rounded woven top peak cap
    fillEll(79, 19, 8, 4.2, (x, y, u, v, nx, ny, nz) => pick(KASA, clamp(0.75 - nx * 0.3 + nz * 0.25, 0.25, 1), x, y, 0.15));
    // Crisp top-left golden sun sheen along leading slope
    drawLine(25, 49, 77, 19, KASA[5], 1);
    end(OUT_K, hx("#9c6d30"), true);
  });

  // Left hand poised coolly on Katana hilt (tsuka) + gleaming drawn blade glint edge!
  const katanaHand = capture(() => {
    // Katana hilt (wrapped diamond tsuka-ito) angled forward-left
    begin();
    drawLine(58, 102, 31, 88, hx("#181a24"), 7);
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const hx0 = Math.round(58 - 27 * t), hy0 = Math.round(102 - 14 * t);
      pset(hx0, hy0, hx("#b8353b"));
      pset(hx0, hy0 + 1, hx("#e04a4f"));
      pset(hx0 + 1, hy0 - 1, hx("#852229"));
    }
    // Gold pommel (kashira)
    fillEll(30, 88, 3.2, 3.2, (x, y, u, v, nx, ny, nz) => pick(GOLD, clamp(0.62 + nz * 0.3, 0.2, 1), x, y, 0.1));
    // Ornate round brass handguard (tsuba)
    fillEll(61, 103, 4.5, 8.5, (x, y, u, v, nx, ny, nz) => pick(GOLD, clamp(0.62 - nx * 0.3 + nz * 0.3, 0.2, 1), x, y, 0.12), -0.45);
    // Slight gleaming silver steel exposed (iaido draw gleam!)
    drawLine(63, 104, 71, 108, STEEL[4], 3);
    drawLine(63, 103, 71, 107, STEEL[5], 1);
    end(OUT_M, hx("#7c8ba8"), true);

    // Front hand gripping hilt ready to draw
    begin();
    fillEll(52, 99, 5.8, 4.8, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.58 - nx * 0.22 + nz * 0.28, 0.2, 0.96), x, y, 0.15));
    drawLine(50, 96, 56, 98, OUT_S, 1);
    drawLine(49, 99, 55, 101, OUT_S, 1);
    end(OUT_S, hx("#8c4d3a"), true);

    // Right hand resting calmly near hip sleeve edge
    begin();
    fillEll(108, 103, 4.8, 4.4, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.5 + nz * 0.28, 0.2, 0.88), x, y, 0.15));
    end(OUT_S, hx("#7d4532"));
  });

  // Floating wind-blown cherry/bamboo breeze streak
  function putWind(x, y, len, col) {
    for (let i = 0; i < len; i++) {
      const px = Math.round(x + i), py = Math.round(y + Math.sin(i * 0.22) * 1.1);
      if (px >= 5 && py >= 5 && px < N - 5 && py < N - 5) out[py * N + px] = col;
    }
  }
  function putGlint(cx, cy, r) {
    cx |= 0; cy |= 0; r = Math.round(r);
    if (r < 1) return;
    const W = hx("#ffffff"), C = hx("#d8ebff");
    const put = (x, y, c) => {
      if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) out[y * N + x] = c;
    };
    for (let i = -r; i <= r; i++) {
      put(cx + i, cy, Math.abs(i) <= 1 ? W : C);
      put(cx, cy + i, Math.abs(i) <= 1 ? W : C);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.fill(0);

    const sway = Math.sin(ph) * 4.2 + Math.sin(ph * 2) * 1.1;
    const breath = Math.round(Math.sin(ph * 2) * 1.0);

    stamp(backScabbard, 0, breath);
    stampSway(hakama, 98, sway, 0);
    stamp(upper, 0, breath);
    stamp(katanaHand, 0, breath);

    // Subtle crisp iaido shine on exposed steel blade mouth
    if (f >= 14 && f <= 26) {
      const t = (f - 14) / 12;
      putGlint(66 + Math.round(t * 4), 104 + breath, Math.round(Math.sin(t * Math.PI) * 5.2));
    }

    // Wind streaks & drifting pale petal passing ronin
    const w1 = ((f * 3.1) % 130) + 12;
    if (w1 < 134) putWind(w1, 114 + Math.round(Math.sin(ph * 2) * 2), 16, hx("#c8daf5"));
    const w2 = (((f + 22) * 2.8) % 120) + 18;
    if (w2 < 126) putWind(w2, 40, 12, hx("#dce8fa"));

    img.data.set(new Uint8ClampedArray(out.buffer));
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return char_samurai_ronin_hi;
},
function(){
const char_witch_apprentice_hi = (() => {
  // 見習い魔女 12fps・48コマ
  const N = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let cur = fb;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hx = (s) => {
    const v = parseInt(s.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (arr) => arr.map(hx);
  const pick = (r, t, x, y, d = 0.25) => {
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    return r[clamp(Math.round(t * (r.length - 1) + b), 0, r.length - 1)];
  };

  const PURP = ramp(["#221138", "#3a1d5e", "#5a2d8a", "#7e46b5", "#a46ee0", "#cda6ff"]);
  const CLOAK = ramp(["#151126", "#231c3b", "#372c59", "#4f407d", "#6d5ca3"]);
  const GOLD = ramp(["#693d12", "#9e621c", "#d1932e", "#f5c547", "#ffea85"]);
  const SKIN = ramp(["#9c5b4a", "#cf856c", "#ebb091", "#fcd0b0", "#ffe7d1"]);
  const HAIR = ramp(["#3d1c1e", "#612c2b", "#8a4239", "#b3624d", "#d48566"]);
  const WOOD = ramp(["#382012", "#5c351c", "#824e28", "#ab6c3b"]);
  const STRAW = ramp(["#6b4b1a", "#996f28", "#c99b3c", "#ebd062", "#fff09e"]);
  const OUT_P = hx("#1f0f33");
  const OUT_C = hx("#120d1f");
  const OUT_S = hx("#69392c");
  const OUT_W = hx("#2e180b");
  const OUT_H = hx("#2b1114");

  const weave = (x, y) => ((x + y) & 1 ? -0.025 : 0.02);

  const pset = (x, y, c) => {
    const X = x | 0, Y = y | 0;
    if (X >= 4 && Y >= 4 && X < N - 4 && Y < N - 4 && c) cur[Y * N + X] = c;
  };
  const begin = () => { lay.fill(0); cur = lay; };
  const end = (edge, edgeLit, drop = false) => {
    cur = fb;
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          fb[i] = (lay[i + 1] || lay[i + N]) && edgeLit ? edgeLit : edge;
        } else if (drop && (lay[i - N * 2] || lay[i - N - 1])) {
          const b = fb[i];
          if (b) fb[i] = pack((b & 255) * 0.72 | 0, ((b >> 8) & 255) * 0.68 | 0, ((b >> 16) & 255) * 0.8 | 0);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) { fb[i] = lay[i]; lay[i] = 0; }
  };

  const fillPoly = (pts, fn) => {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(4, Math.ceil(xs[k])); x <= Math.min(N - 5, Math.floor(xs[k + 1])); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillEll = (cx, cy, rx, ry, fn, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), d) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillCap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s), w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, ex / w, ey / w, Math.sqrt(1 - d), s) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const drawLine = (x0, y0, x1, y1, c, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) {
        const col = typeof c === "function" ? c(px + dx - h, py + dy - h, i / n) : c;
        pset(px + dx - h, py + dy - h, col);
      }
    }
  };
  const capture = (fn) => {
    fb.fill(0); lay.fill(0); cur = fb; fn();
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (fb[i]) { idx.push(i); col.push(fb[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  };
  const stamp = (buf, dx = 0, dy = 0) => {
    const ix = Math.round(dx), iy = Math.round(dy), id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k], x = (p % N) + ix, y = ((p / N) | 0) + iy;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  };
  const stampShear = (buf, pivotY, amp, dy0 = 0) => {
    const id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k], ox = p % N, oy = (p / N) | 0;
      const t = clamp((pivotY - oy) / 36, 0, 1);
      const x = ox + Math.round(amp * t * t), y = oy + dy0;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  };

  // Witch's wooden broom behind/underneath (golden straw bristles fanning left!)
  const broom = capture(() => {
    // Long turned wooden shaft curving diagonally down-left
    begin();
    drawLine(142, 74, 48, 120, WOOD[0], 7);
    drawLine(142, 74, 48, 120, (x, y) => {
      return pick(WOOD, clamp(0.55 + Math.sin(x * 0.28) * 0.12, 0.2, 0.9), x, y, 0.18);
    }, 5);
    drawLine(142, 72, 48, 118, WOOD[3], 1);
    end(OUT_W, hx("#693d1f"), true);

    // Flared bristled golden straw tail!
    begin();
    fillPoly([
      [51, 116], [42, 110], [24, 116], [18, 128], [26, 138], [46, 132], [53, 122]
    ], (x, y) => {
      const ang = Math.atan2(y - 119, x - 51);
      const bristle = Math.sin(ang * 24) * 0.2 + (hash(x, y) - 0.5) * 0.1;
      const dist = Math.hypot(x - 51, y - 119);
      return pick(STRAW, clamp(0.52 + bristle + (dist < 10 ? 0.18 : -0.05) + (119 - y) * 0.015, 0.08, 1), x, y, 0.28);
    });
    // Red/crimson cord binding bristles
    drawLine(50, 113, 53, 126, hx("#b82b47"), 4);
    drawLine(50, 113, 53, 126, hx("#f26179"), 1);
    end(OUT_W, hx("#7d5a26"), true);
  });

  // Back flowing dark cloak & fluttering legs/boots
  const body = capture(() => {
    // Trailing midnight-indigo witch cape!
    begin();
    fillPoly([
      [60, 82], [108, 82], [126, 120], [110, 127], [92, 120], [74, 126], [56, 118]
    ], (x, y) => {
      const fold = Math.sin((x - 84) * 0.24) * 0.14;
      const inner = y > 112 ? 0.12 : 0;
      return pick(CLOAK, clamp(0.32 + fold + inner + weave(x, y), 0, 1), x, y, 0.25);
    });
    end(OUT_C, hx("#43356b"));

    // Cute dangling floating boots
    for (const [bx, by, a] of [[73, 130, 0.15], [96, 127, -0.2]]) {
      begin();
      fillCap(bx, by - 12, bx + 2, by, 5.2, 4.8, (x, y, nx, ny, nz) => pick(PURP, clamp(0.38 - nx * 0.25 + nz * 0.25, 0.1, 0.8), x, y, 0.15));
      fillEll(bx + 4, by + 3, 7.8, 4.5, (x, y, u, v, nx, ny, nz) => pick(CLOAK, clamp(0.36 - ny * 0.28 + nz * 0.3, 0.1, 0.85), x, y, 0.18), a);
      drawLine(bx - 1, by, bx + 8, by, GOLD[3], 1);
      end(OUT_C, hx("#4c3c75"));
    }

    // Main ruffled witch tunic dress (black/plum + purple hem + gold sash)
    begin();
    fillPoly([
      [68, 82], [100, 82], [114, 118], [98, 123], [84, 119], [70, 123], [56, 116]
    ], (x, y) => {
      const d = (x - 84) / 30;
      const pleat = Math.sin(d * 8.0) * 0.15;
      if (y >= 115) return pick(PURP, clamp(0.55 - d * 0.25 + pleat, 0.15, 0.96), x, y, 0.24);
      return pick(CLOAK, clamp(0.45 - d * 0.28 + pleat + weave(x, y), 0, 1), x, y, 0.24);
    });
    // Lavender ruffled collar cloaklet
    fillPoly([
      [62, 81], [106, 81], [112, 95], [96, 93], [84, 99], [72, 93], [57, 95]
    ], (x, y) => {
      const d = (x - 84) / 28;
      if (y >= 92) return pick(GOLD, clamp(0.68 - d * 0.25, 0.3, 0.98), x, y, 0.15);
      return pick(PURP, clamp(0.56 - d * 0.25 + Math.sin(x * 0.4) * 0.1, 0.15, 0.95), x, y, 0.22);
    });
    // Neck golden star brooch clasp
    fillEll(84, 86, 3.8, 3.5, (x, y, u, v, nx, ny, nz) => pick(GOLD, clamp(0.65 + nz * 0.3, 0.25, 1), x, y, 0.1));
    pset(83, 85, hx("#ffffff"));
    // Waist belt with gold buckle
    drawLine(67, 102, 101, 102, PURP[2], 4);
    fillEll(84, 102, 3.6, 3.2, GOLD[4]);
    pset(84, 102, PURP[0]);
    end(OUT_C, hx("#534280"), true);
  });

  // Head + smiling face + wavy auburn hair
  const head = capture(() => {
    // Back wavy hair framing shoulders
    begin();
    fillPoly([[58, 52], [110, 52], [114, 84], [100, 88], [98, 69], [70, 69], [68, 88], [55, 84]], (x, y) => {
      const wave = Math.sin(y * 0.32 + x * 0.16) * 0.14;
      return pick(HAIR, clamp(0.45 - (x - 84) * 0.008 + wave, 0.08, 0.92), x, y, 0.22);
    });
    end(OUT_H, hx("#783a34"));

    // Cute cheerful face
    begin();
    fillEll(84, 65, 18, 16, (x, y, u, v, nx, ny, nz) => {
      const l = clamp(0.66 - nx * 0.2 - ny * 0.15 + nz * 0.26, 0, 1);
      const bl = Math.hypot((x - 71) / 4.2, (y - 69) / 2.6);
      const br = Math.hypot((x - 97) / 4.2, (y - 69) / 2.6);
      if (bl < 1 || br < 1) return pick(ramp(["#f2948a", "#ffb8ab", "#ffdbd2"]), 0.42 + (1 - Math.min(bl, br)) * 0.25, x, y, 0.18);
      return pick(SKIN, l, x, y, 0.18);
    });
    end(OUT_S, hx("#9c5844"), true);

    // Swept cute chestnut bangs
    begin();
    fillPoly([
      [62, 50], [106, 50], [108, 65], [101, 70], [99, 59], [91, 62],
      [85, 56], [78, 62], [70, 58], [67, 70], [60, 64]
    ], (x, y) => {
      const band = Math.exp(-Math.pow((y - 56) / 2.3, 2)) * 0.32;
      return pick(HAIR, clamp(0.5 + band + Math.sin(x * 0.55) * 0.1, 0.15, 0.98), x, y, 0.22);
    });
    end(OUT_H, hx("#8c443c"));

    // Sparkling big purple-amber witch eyes + happy open smile!
    for (const ex of [75, 93]) {
      for (let dy = -4; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const px = ex + dx, py = 65 + dy;
          if (dy === -4 && Math.abs(dx) <= 3) pset(px, py, hx("#2b1526"));
          else if (dy === -3 && Math.abs(dx) <= 2) pset(px, py, hx("#361b4f"));
          else if (Math.abs(dx) <= 2 && dy >= -2 && dy <= 2) {
            if (Math.abs(dx) <= 1 && dy <= 1) pset(px, py, dy < 0 ? hx("#3e1e66") : dy === 0 ? hx("#1a0c2e") : hx("#9c5ae0"));
            else pset(px, py, dy === 2 ? hx("#e3ddf0") : hx("#ffffff"));
          }
        }
      }
      pset(ex - 1, 63, hx("#ffffff"));
      pset(ex + 1, 66, hx("#ffd8fa"));
    }
    pset(84, 69, SKIN[2]);
    // Joyful little D-smile
    drawLine(81, 72, 87, 72, hx("#69222a"), 1);
    fillEll(84, 74, 3.2, 2.2, hx("#c9425a"));
    pset(83, 73, hx("#ff8ca1"));
    pset(84, 73, hx("#ff8ca1"));
  });

  // Oversized pointed purple witch hat (animated wobbling tip!)
  const hat = capture(() => {
    begin();
    fillEll(84, 51, 35, 10.5, (x, y, u, v, nx, ny, nz) => {
      const under = v > 0.12 ? -0.34 : 0.12;
      return pick(PURP, clamp(0.52 + under - u * 0.24 + nz * 0.2 + weave(x, y), 0, 1), x, y, 0.26);
    }, -0.07);
    // Pointed bent floppy wizard cone!
    fillPoly([
      [60, 49], [108, 48], [102, 31], [94, 17], [116, 12], [103, 21], [86, 15], [66, 30]
    ], (x, y) => {
      const d = (x - 84) / 26;
      const crease = Math.sin((y - 16) * 0.35) * 0.14;
      // Gold hat band & buckle
      if (y >= 42 && y <= 47) return pick(GOLD, clamp(0.68 - d * 0.26, 0.28, 0.98), x, y, 0.16);
      return pick(PURP, clamp(0.56 - d * 0.28 - (y - 14) * 0.008 + crease + weave(x, y), 0, 1), x, y, 0.28);
    });
    // Tiny cute star pinned onto hat crown!
    pset(80, 32, GOLD[4]); pset(81, 32, GOLD[4]); pset(79, 32, GOLD[3]);
    pset(80, 31, GOLD[4]); pset(80, 33, GOLD[3]);
    // Hat gold buckle square
    for (let y = 41; y <= 48; y++) for (let x = 76; x <= 84; x++) {
      const b = x <= 77 || x >= 83 || y <= 42 || y >= 47;
      pset(x, y, b ? GOLD[4] : PURP[0]);
    }
    end(OUT_P, hx("#7d4cb8"), true);
  });

  // Hugging arms wrapping around broomstick handle
  const frontArms = capture(() => {
    begin();
    fillCap(69, 90, 74, 106, 6.2, 5.4, (x, y, nx, ny, nz) => pick(CLOAK, clamp(0.45 - ny * 0.2 + nz * 0.25, 0.1, 0.85), x, y, 0.2));
    fillEll(74, 107, 4.5, 4.0, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.62 + nz * 0.28, 0.2, 0.95), x, y, 0.15));
    fillCap(98, 89, 114, 83, 6.2, 5.4, (x, y, nx, ny, nz) => pick(CLOAK, clamp(0.42 - ny * 0.22 + nz * 0.25, 0.1, 0.85), x, y, 0.2));
    fillEll(116, 82, 4.6, 4.2, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.62 + nz * 0.28, 0.2, 0.95), x, y, 0.15));
    end(OUT_C, hx("#534080"), true);
  });

  function putStar(cx, cy, r, core, tint) {
    cx |= 0; cy |= 0; r = Math.round(r);
    if (r < 1) return;
    const W = hx("#fffef2");
    const put = (x, y, c) => {
      if (x >= 5 && y >= 5 && x < N - 5 && y < N - 5) out[y * N + x] = c;
    };
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r >> 1) ? W : core;
      put(cx + i, cy, c);
      put(cx, cy + i, c);
    }
    if (r >= 3) {
      put(cx - 1, cy - 1, tint); put(cx + 1, cy - 1, tint);
      put(cx - 1, cy + 1, tint); put(cx + 1, cy + 1, tint);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.fill(0);

    // Gentle buoyant hovering wave!
    const hover = Math.round(Math.sin(ph * 2) * 3.8);
    const hatTipWobble = Math.sin(ph * 2 - 0.7) * 4.5;

    stamp(broom, 0, hover);
    stamp(body, 0, hover);
    stamp(head, 0, hover);
    stampShear(hat, 49, hatTipWobble, hover);
    stamp(frontArms, 0, hover);

    // Popping cute magic starlights!
    const pops = [
      [130, 34, 0, 5.8, hx("#ffe86b"), hx("#f09a38")],
      [138, 56, 16, 4.4, hx("#d49eff"), hx("#8e52d9")],
      [34, 58, 30, 4.8, hx("#ffe86b"), hx("#f09a38")],
      [44, 82, 8, 3.4, hx("#9ef0ff"), hx("#4ba8e0")],
      [120, 122, 22, 3.6, hx("#ffabe6"), hx("#c458b8")]
    ];
    for (const [sx, sy, off, maxR, c1, c2] of pops) {
      const t = ((f + off) % 24) / 24;
      const r = Math.round(Math.sin(t * Math.PI) * maxR);
      if (r >= 1) putStar(sx, sy - Math.round(t * 9), r, c1, c2);
    }

    img.data.set(new Uint8ClampedArray(out.buffer));
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return char_witch_apprentice_hi;
},
function(){
const char_doctor_white_hi = (() => {
  // お医者さん 12fps・48コマ
  const N = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let cur = fb;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hx = (s) => {
    const v = parseInt(s.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (arr) => arr.map(hx);
  const pick = (r, t, x, y, d = 0.25) => {
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    return r[clamp(Math.round(t * (r.length - 1) + b), 0, r.length - 1)];
  };

  const COAT = ramp(["#8f9eb8", "#b8c6db", "#dae4f2", "#eff4fc", "#ffffff"]);
  const SCRUB = ramp(["#1e5963", "#2b7e8a", "#42a3ad", "#6bc5cc", "#a2e0e3"]);
  const PANT = ramp(["#25354f", "#364c6e", "#4d6a91", "#6b8cb5"]);
  const SKIN = ramp(["#9c5b4a", "#cf856c", "#ebb091", "#fcd0b0", "#ffe7d1"]);
  const HAIR = ramp(["#2c1f1d", "#45302a", "#63463a", "#85624e", "#a88269"]);
  const SHOE = ramp(["#291712", "#47291e", "#693f2d", "#8c5940"]);
  const METAL = ramp(["#475266", "#73829c", "#a5b4cc", "#d9e3f2", "#ffffff"]);
  const BOARD = ramp(["#59381e", "#82542e", "#ab7242", "#cf935d"]);
  const OUT_C = hx("#334461");
  const OUT_S = hx("#69392c");
  const OUT_H = hx("#241816");
  const OUT_B = hx("#26150f");
  const OUT_T = hx("#173a42");

  const fabric = (x, y) => ((x + y) & 1 ? -0.02 : 0.015) + Math.sin(x * 0.25) * 0.025;
  const pset = (x, y, c) => {
    const X = x | 0, Y = y | 0;
    if (X >= 4 && Y >= 4 && X < N - 4 && Y < N - 4 && c) cur[Y * N + X] = c;
  };
  const begin = () => { lay.fill(0); cur = lay; };
  const end = (edge, edgeLit, drop = false) => {
    cur = fb;
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          fb[i] = (lay[i + 1] || lay[i + N]) && edgeLit ? edgeLit : edge;
        } else if (drop && (lay[i - N * 2] || lay[i - N - 1])) {
          const b = fb[i];
          if (b) fb[i] = pack((b & 255) * 0.78 | 0, ((b >> 8) & 255) * 0.8 | 0, ((b >> 16) & 255) * 0.88 | 0);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) { fb[i] = lay[i]; lay[i] = 0; }
  };
  const fillPoly = (pts, fn) => {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(4, Math.ceil(xs[k])); x <= Math.min(N - 5, Math.floor(xs[k + 1])); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillEll = (cx, cy, rx, ry, fn, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), d) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillCap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s), w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, ex / w, ey / w, Math.sqrt(1 - d), s) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const drawLine = (x0, y0, x1, y1, c, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) {
        const col = typeof c === "function" ? c(px + dx - h, py + dy - h, i / n) : c;
        pset(px + dx - h, py + dy - h, col);
      }
    }
  };
  const capture = (fn) => {
    fb.fill(0); lay.fill(0); cur = fb; fn();
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (fb[i]) { idx.push(i); col.push(fb[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  };
  const stamp = (buf, dx = 0, dy = 0) => {
    const ix = Math.round(dx), iy = Math.round(dy), id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k], x = (p % N) + ix, y = ((p / N) | 0) + iy;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  };

  // Lower legs & trousers & polished brown shoes
  const lowerBody = capture(() => {
    for (const [lx, dir] of [[72, -1], [98, 1]]) {
      begin();
      fillCap(lx, 114, lx + dir * 2, 138, 9.5, 8.2, (x, y, nx, ny, nz) => pick(PANT, clamp(0.45 - nx * 0.3 + nz * 0.28 + fabric(x, y), 0, 1), x, y, 0.2));
      fillEll(lx + dir * 4, 142, 11.5, 5.8, (x, y, u, v, nx, ny, nz) => {
        if (y >= 145) return SHOE[0];
        return pick(SHOE, clamp(0.48 - nx * 0.32 - ny * 0.3 + nz * 0.28, 0, 1), x, y, 0.16);
      });
      pset(lx + dir * 2, 139, SHOE[3]);
      end(OUT_B, hx("#4d3228"));
    }
  });

  // White lab coat over teal scrubs + stethoscope draped around neck!
  const torso = capture(() => {
    // Open lab coat panels flanking teal scrubs
    begin();
    fillPoly([
      [58, 76], [112, 76], [116, 128], [97, 131], [85, 116], [73, 131], [54, 128]
    ], (x, y) => {
      const d = (x - 85) / 34;
      // Inner teal surgical scrub shirt!
      if (Math.abs(x - 85) < 11 && y <= 116) {
        return pick(SCRUB, clamp(0.54 - d * 0.32 + Math.sin(x * 0.3) * 0.08 + fabric(x, y), 0, 1), x, y, 0.22);
      }
      const fold = Math.sin(d * 6.5) * 0.11;
      // Left coat chest pocket + tucked pens
      if (x >= 93 && x <= 106 && y >= 94 && y <= 102) {
        if (y <= 95) return COAT[0];
        if (x === 97 && y < 94) return hx("#3a6be0");
      }
      return pick(COAT, clamp(0.68 - d * 0.26 - (y - 76) * 0.004 + fold + fabric(x, y), 0, 1), x, y, 0.24);
    });
    // Crisp coat pockets on lower panels
    drawLine(59, 111, 71, 111, COAT[0], 1);
    drawLine(99, 111, 111, 111, COAT[0], 1);
    // Tucked blue & red pens in chest pocket
    drawLine(97, 89, 97, 94, hx("#3672e0"), 2);
    drawLine(101, 90, 101, 94, hx("#e04a5a"), 2);
    // Coat folded lapels (white)
    fillPoly([[70, 74], [83, 99], [73, 101], [64, 79]], (x, y) => pick(COAT, clamp(0.82 - (y - 74) * 0.008, 0.35, 1), x, y, 0.15));
    fillPoly([[100, 74], [87, 99], [97, 101], [106, 79]], (x, y) => pick(COAT, clamp(0.65 - (y - 74) * 0.008, 0.25, 0.95), x, y, 0.15));
    // Dark teal V-neck collar & white shirt peeking
    drawLine(77, 74, 85, 84, SCRUB[0], 3);
    drawLine(93, 74, 85, 84, SCRUB[0], 3);
    // Coat buttons
    for (const by of [104, 112]) {
      pset(75, by, COAT[0]); pset(76, by, COAT[2]);
    }
    end(OUT_C, hx("#697d9e"), true);

    // Classic doctor stethoscope draped warmly around neck!
    begin();
    drawLine(70, 76, 68, 92, OUT_T, 4);
    drawLine(70, 76, 68, 92, hx("#3a6e7a"), 2);
    drawLine(68, 92, 74, 102, OUT_T, 4);
    drawLine(68, 92, 74, 102, hx("#3a6e7a"), 2);
    drawLine(100, 76, 102, 92, OUT_T, 4);
    drawLine(100, 76, 102, 92, hx("#2d5863"), 2);
    drawLine(102, 92, 98, 103, OUT_T, 4);
    drawLine(102, 92, 98, 103, hx("#2d5863"), 2);
    // Silver round diaphragm chestpiece hanging left side
    fillEll(75, 105, 5.2, 5.2, (x, y, u, v, nx, ny, nz) => pick(METAL, clamp(0.62 - nx * 0.3 + nz * 0.35, 0.2, 1), x, y, 0.12));
    fillEll(75, 105, 2.5, 2.5, METAL[1]);
    pset(73, 103, METAL[4]);
    // Metal earpieces on right side
    fillEll(98, 104, 3.0, 4.0, (x, y, u, v, nx, ny, nz) => pick(METAL, clamp(0.62 + nz * 0.3, 0.2, 1), x, y, 0.1));
    end(OUT_T, hx("#4e8d99"));

    // Right arm resting relaxed at side
    begin();
    fillCap(111, 82, 118, 106, 7.6, 6.4, (x, y, nx, ny, nz) => pick(COAT, clamp(0.58 - nx * 0.25 + nz * 0.25 + fabric(x, y), 0.15, 1), x, y, 0.2));
    fillEll(118, 109, 5.0, 5.2, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.58 + nz * 0.28, 0.15, 0.95), x, y, 0.15));
    end(OUT_C, hx("#697d9e"), true);
  });

  // Kindly smiling head with round silver glasses (animated gentle nod!)
  const head = capture(() => {
    begin();
    fillCap(85, 67, 85, 78, 6, 6.8, (x, y, nx) => pick(SKIN, clamp(0.46 - nx * 0.2, 0.1, 0.8), x, y, 0.1));
    end(OUT_S, null);

    begin();
    fillEll(85, 53, 21, 19, (x, y, u, v, nx, ny, nz) => {
      const bl = Math.hypot((x - 71) / 4.2, (y - 59) / 2.6);
      const br = Math.hypot((x - 99) / 4.2, (y - 59) / 2.6);
      if (bl < 1 || br < 1) return pick(ramp(["#ee9b8a", "#ffbcb0", "#ffe0d6"]), 0.45 + (1 - Math.min(bl, br)) * 0.25, x, y, 0.16);
      return pick(SKIN, clamp(0.64 - nx * 0.2 - ny * 0.15 + nz * 0.26, 0.15, 1), x, y, 0.18);
    });
    fillEll(63, 55, 3.4, 4.8, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.52 + nz * 0.25, 0.1, 0.85), x, y, 0.14));
    fillEll(107, 55, 3.4, 4.8, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.38 + nz * 0.25, 0.1, 0.8), x, y, 0.14));
    end(OUT_S, hx("#9c5844"), true);

    // Warm neat parted brown hair
    begin();
    fillPoly([
      [62, 52], [61, 36], [71, 26], [86, 23], [102, 27], [110, 38], [108, 52],
      [103, 52], [101, 41], [93, 44], [87, 37], [77, 45], [68, 41], [66, 52]
    ], (x, y) => {
      const band = Math.exp(-Math.pow((y - 34) / 3.2, 2)) * 0.3;
      const strand = Math.sin(x * 0.52) * 0.1;
      return pick(HAIR, clamp(0.46 + band + strand - (x - 85) * 0.009, 0.1, 0.96), x, y, 0.22);
    });
    end(OUT_H, hx("#5c4237"), true);

    // Kind expressive eyes behind crisp shiny round glasses!
    for (const ex of [75, 95]) {
      for (let dy = -3; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) pset(ex + dx, 55 + dy, hx("#241c1d"));
          else if (dy === -3) pset(ex + dx, 55 + dy, hx("#362624"));
          else pset(ex + dx, 55 + dy, hx("#ffffff"));
        }
      }
      pset(ex - 1, 54, hx("#ffffff"));
      // Soft glasses lens glint line
      drawLine(ex - 4, 51, ex - 2, 50, hx("#d6eeff"), 1);
      // Round wire glasses frame!
      const R = 7.4;
      for (let a = 0; a < 36; a++) {
        const ang = (a / 36) * Math.PI * 2;
        const gx = Math.round(ex + Math.cos(ang) * R);
        const gy = Math.round(55 + Math.sin(ang) * (R - 0.5));
        pset(gx, gy, Math.sin(ang) < 0 ? METAL[1] : METAL[0]);
      }
      drawLine(ex - 3, 47, ex + 3, 47, HAIR[1], 1);
    }
    // Glasses bridge & side arms
    drawLine(82, 55, 88, 55, METAL[0], 2);
    drawLine(64, 54, 68, 54, METAL[0], 1);
    drawLine(102, 54, 106, 54, METAL[0], 1);
    // Warm gentle nose & reassuring smile
    pset(85, 59, SKIN[2]);
    drawLine(80, 64, 85, 66, hx("#9c4944"), 1);
    drawLine(85, 66, 90, 64, hx("#9c4944"), 1);
  });

  // Left arm holding medical clipboard chart with Red Cross!
  const chartArm = capture(() => {
    begin();
    fillCap(59, 82, 46, 103, 7.6, 6.2, (x, y, nx, ny, nz) => pick(COAT, clamp(0.7 - ny * 0.25 + nz * 0.24 + fabric(x, y), 0.2, 1), x, y, 0.2));
    end(OUT_C, hx("#697d9e"));

    // Wooden medical clipboard tilted slightly
    begin();
    fillPoly([[18, 82], [49, 77], [54, 114], [23, 119]], (x, y) => {
      return pick(BOARD, clamp(0.45 - (y - 77) * 0.008 + Math.sin(y * 0.35) * 0.08, 0.1, 0.9), x, y, 0.2);
    });
    // Crisp white chart paper
    fillPoly([[21, 85], [46, 81], [50, 111], [25, 115]], (x, y) => {
      const line = (y >= 98 && y <= 109 && y % 4 === 0 && x >= 27 && x <= 45);
      if (line) return hx("#89a2c4");
      return pick(COAT, clamp(0.88 - (y - 81) * 0.004, 0.5, 1), x, y, 0.15);
    });
    // Bright Red Cross icon on chart paper
    drawLine(32, 87, 33, 95, hx("#e03c4e"), 3);
    drawLine(28, 91, 37, 90, hx("#e03c4e"), 3);
    // Silver clip at top of board
    fillPoly([[28, 77], [39, 75], [40, 82], [29, 84]], (x, y) => pick(METAL, clamp(0.65 - (y - 75) * 0.06, 0.25, 1), x, y, 0.12));
    end(OUT_B, hx("#784d2c"), true);

    // Friendly fingers holding side of clipboard
    begin();
    fillEll(48, 102, 5.2, 4.6, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.62 + nz * 0.28, 0.2, 0.96), x, y, 0.15));
    drawLine(45, 99, 51, 100, OUT_S, 1);
    drawLine(45, 103, 51, 104, OUT_S, 1);
    end(OUT_S, hx("#9c5844"), true);
  });

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.fill(0);

    // Reassuring gentle nod & calm breathing!
    const breath = Math.round(Math.sin(ph * 2) * 1.1);
    const nod = (f >= 14 && f <= 26) ? Math.round(Math.sin(((f - 14) / 12) * Math.PI) * 2.8) : 0;
    const chartLift = Math.round(Math.sin(ph * 2 - 0.5) * 1.6);

    stamp(lowerBody, 0, 0);
    stamp(torso, 0, breath);
    stamp(head, 0, breath + nod);
    stamp(chartArm, 0, chartLift);

    // Subtle comforting gleam on glasses lens
    if (f >= 30 && f <= 38) {
      const t = (f - 30) / 8;
      const gx = Math.round(71 + t * 7), gy = Math.round(52 + breath + nod);
      if (gx >= 5 && gy >= 5 && gx < N - 5 && gy < N - 5) {
        out[gy * N + gx] = hx("#ffffff");
        out[(gy + 1) * N + gx] = hx("#d6eeff");
      }
    }

    img.data.set(new Uint8ClampedArray(out.buffer));
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return char_doctor_white_hi;
},
function(){
const char_nurse_cap_hi = (() => {
  // 看護師さん 12fps・36コマ
  const N = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let cur = fb;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hx = (s) => {
    const v = parseInt(s.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (arr) => arr.map(hx);
  const pick = (r, t, x, y, d = 0.24) => {
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    return r[clamp(Math.round(t * (r.length - 1) + b), 0, r.length - 1)];
  };

  const PINK = ramp(["#b35877", "#d97a99", "#f2a2bc", "#ffc7da", "#ffe3ed"]);
  const WHITE = ramp(["#8e94b0", "#b8bdd4", "#dbe0f0", "#f0f3fc", "#ffffff"]);
  const RED = ramp(["#8c1a2e", "#bd2840", "#e63e52", "#ff707c"]);
  const SKIN = ramp(["#9c5b4a", "#cf856c", "#ebb091", "#fcd0b0", "#ffe7d1"]);
  const HAIR = ramp(["#3d211d", "#63382e", "#8c5442", "#b37359", "#d49677"]);
  const OUT_P = hx("#6b2e47");
  const OUT_W = hx("#4c5170");
  const OUT_S = hx("#6e392d");
  const OUT_H = hx("#301814");
  const OUT_R = hx("#591220");

  const cloth = (x, y) => ((x + y) & 1 ? -0.02 : 0.015);
  const pset = (x, y, c) => {
    const X = x | 0, Y = y | 0;
    if (X >= 4 && Y >= 4 && X < N - 4 && Y < N - 4 && c) cur[Y * N + X] = c;
  };
  const begin = () => { lay.fill(0); cur = lay; };
  const end = (edge, edgeLit, drop = false) => {
    cur = fb;
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          fb[i] = (lay[i + 1] || lay[i + N]) && edgeLit ? edgeLit : edge;
        } else if (drop && (lay[i - N * 2] || lay[i - N - 1])) {
          const b = fb[i];
          if (b) fb[i] = pack((b & 255) * 0.8 | 0, ((b >> 8) & 255) * 0.76 | 0, ((b >> 16) & 255) * 0.82 | 0);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) { fb[i] = lay[i]; lay[i] = 0; }
  };
  const fillPoly = (pts, fn) => {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(4, Math.ceil(xs[k])); x <= Math.min(N - 5, Math.floor(xs[k + 1])); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillEll = (cx, cy, rx, ry, fn, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), d) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillCap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s), w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, ex / w, ey / w, Math.sqrt(1 - d), s) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const drawLine = (x0, y0, x1, y1, c, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) {
        const col = typeof c === "function" ? c(px + dx - h, py + dy - h, i / n) : c;
        pset(px + dx - h, py + dy - h, col);
      }
    }
  };
  const capture = (fn) => {
    fb.fill(0); lay.fill(0); cur = fb; fn();
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (fb[i]) { idx.push(i); col.push(fb[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  };
  const stamp = (buf, dx = 0, dy = 0) => {
    const ix = Math.round(dx), iy = Math.round(dy), id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k], x = (p % N) + ix, y = ((p / N) | 0) + iy;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  };

  // Separate left & right legs/shoes for gentle happy nurse stepping!
  const makeLeg = (lx) => capture(() => {
    begin();
    fillCap(lx, 122, lx, 137, 6.2, 5.2, (x, y, nx, ny, nz) => pick(WHITE, clamp(0.68 - nx * 0.25 + nz * 0.25, 0.2, 1), x, y, 0.15));
    fillEll(lx, 141, 10.5, 5.4, (x, y, u, v, nx, ny, nz) => {
      if (y >= 144) return PINK[0];
      return pick(WHITE, clamp(0.76 - nx * 0.28 - ny * 0.24 + nz * 0.25, 0.2, 1), x, y, 0.15);
    });
    drawLine(lx - 6, 140, lx + 6, 140, PINK[2], 2);
    end(OUT_W, hx("#7c82a3"));
  });
  const legL = makeLeg(69);
  const legR = makeLeg(95);

  // Soft pastel-pink nurse dress with clean white apron & collar
  const dress = capture(() => {
    begin();
    fillPoly([
      [58, 79], [106, 79], [116, 127], [98, 131], [82, 129], [66, 131], [48, 127]
    ], (x, y) => {
      const d = (x - 82) / 34;
      const pleat = Math.sin(d * 8.2) * 0.13;
      // Clean white lower hem stripe
      if (y >= 122 && y <= 126) return pick(WHITE, clamp(0.76 - d * 0.25 + pleat, 0.25, 1), x, y, 0.2);
      // White waist apron panel in front
      if (Math.abs(x - 82) < 16 && y >= 98) {
        return pick(WHITE, clamp(0.74 - d * 0.24 + pleat * 0.6 + cloth(x, y), 0.25, 1), x, y, 0.2);
      }
      return pick(PINK, clamp(0.66 - d * 0.25 + pleat + cloth(x, y), 0.15, 1), x, y, 0.24);
    });
    // Crisp white sailor-style rounded collar
    fillPoly([[63, 77], [101, 77], [96, 89], [82, 92], [68, 89]], (x, y) => {
      return pick(WHITE, clamp(0.8 - (x - 82) * 0.01 + cloth(x, y), 0.3, 1), x, y, 0.18);
    });
    drawLine(67, 87, 82, 90, PINK[2], 1);
    drawLine(82, 90, 97, 87, PINK[2], 1);
    // Apron waist tie belt
    drawLine(56, 98, 108, 98, WHITE[3], 4);
    drawLine(56, 100, 108, 100, WHITE[1], 1);
    end(OUT_P, hx("#9c4968"), true);
  });

  // Head + warm smile + fluffy brown hair + iconic nurse cap with Red Cross!
  const head = capture(() => {
    begin();
    fillCap(82, 69, 82, 79, 5.5, 6, (x, y, nx) => pick(SKIN, clamp(0.46 - nx * 0.2, 0.1, 0.8), x, y, 0.1));
    end(OUT_S, null);

    // Rounded brown bob hair behind face
    begin();
    fillPoly([[54, 48], [110, 48], [114, 79], [99, 82], [96, 65], [68, 65], [65, 82], [50, 79]], (x, y) => {
      const wave = Math.sin(y * 0.3 + x * 0.2) * 0.12;
      return pick(HAIR, clamp(0.48 - (x - 82) * 0.008 + wave, 0.1, 0.94), x, y, 0.2);
    });
    end(OUT_H, hx("#693d32"));

    // Sweet cheerful face
    begin();
    fillEll(82, 59, 19.5, 17, (x, y, u, v, nx, ny, nz) => {
      const bl = Math.hypot((x - 69) / 4.2, (y - 64) / 2.6);
      const br = Math.hypot((x - 95) / 4.2, (y - 64) / 2.6);
      if (bl < 1 || br < 1) return pick(ramp(["#f2948e", "#ffbab5", "#ffdedc"]), 0.44 + (1 - Math.min(bl, br)) * 0.22, x, y, 0.16);
      return pick(SKIN, clamp(0.66 - nx * 0.18 - ny * 0.14 + nz * 0.26, 0.2, 1), x, y, 0.16);
    });
    end(OUT_S, hx("#a35e4b"), true);

    // Sweeping soft bangs & side hair clips
    begin();
    fillPoly([
      [58, 44], [106, 44], [108, 60], [101, 66], [99, 54], [91, 57],
      [83, 50], [74, 57], [65, 53], [62, 66], [56, 60]
    ], (x, y) => {
      const band = Math.exp(-Math.pow((y - 50) / 2.4, 2)) * 0.3;
      return pick(HAIR, clamp(0.52 + band + Math.sin(x * 0.5) * 0.1, 0.15, 0.96), x, y, 0.2);
    });
    end(OUT_H, hx("#78463a"));

    // Warm sparkling eyes & cheerful smile
    for (const ex of [73, 91]) {
      for (let dy = -4; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const px = ex + dx, py = 59 + dy;
          if (dy === -4 && Math.abs(dx) <= 3) pset(px, py, hx("#361d1c"));
          else if (dy === -3 && Math.abs(dx) <= 3) pset(px, py, hx("#3b1e1c"));
          else if (Math.abs(dx) <= 2 && dy >= -2 && dy <= 2) {
            if (Math.abs(dx) <= 1 && dy <= 1) pset(px, py, dy < 0 ? hx("#5e3226") : dy === 0 ? hx("#241112") : hx("#b06246"));
            else pset(px, py, dy === 2 ? hx("#e6e3ed") : hx("#ffffff"));
          }
        }
      }
      pset(ex - 1, 57, hx("#ffffff"));
      pset(ex + 1, 60, hx("#ffe4d6"));
    }
    pset(82, 64, SKIN[2]);
    drawLine(78, 69, 86, 69, hx("#a33c50"), 1);
    fillEll(82, 70, 2.8, 1.8, hx("#e05e72"));

    // Iconic tall crisp white nurse cap angled slightly with glossy Red Cross!
    begin();
    fillPoly([
      [54, 44], [58, 22], [82, 16], [106, 22], [110, 44], [96, 47], [68, 47]
    ], (x, y) => {
      const d = (x - 82) / 28;
      if (y >= 40) return pick(PINK, clamp(0.68 - d * 0.24, 0.25, 0.96), x, y, 0.16);
      return pick(WHITE, clamp(0.84 - d * 0.22 - (y - 16) * 0.004 + cloth(x, y), 0.3, 1), x, y, 0.18);
    });
    // Crisp Red Cross emblem centered on cap
    fillPoly([[78, 24], [86, 24], [86, 38], [78, 38]], (x, y) => pick(RED, clamp(0.62 - (y - 24) * 0.02, 0.2, 0.95), x, y, 0.12));
    fillPoly([[74, 28], [90, 28], [90, 34], [74, 34]], (x, y) => pick(RED, clamp(0.65 - (x - 74) * 0.015, 0.2, 0.95), x, y, 0.12));
    end(OUT_W, hx("#7c82a3"), true);
  });

  // Both arms hugging clean white first-aid pouch with glowing Red Cross!
  const pouchArms = capture(() => {
    begin();
    fillPoly([[63, 93], [101, 93], [103, 117], [61, 117]], (x, y) => {
      if (y <= 97) return pick(PINK, clamp(0.66 - (x - 82) * 0.01, 0.2, 0.95), x, y, 0.15);
      return pick(WHITE, clamp(0.76 - (x - 82) * 0.012 - (y - 93) * 0.008, 0.25, 1), x, y, 0.18);
    });
    // Top carry handle
    drawLine(76, 89, 88, 89, PINK[1], 3);
    // Pouch latch clasp
    drawLine(79, 97, 85, 97, hx("#c9c0d4"), 2);
    // Red cross on front of first-aid bag
    fillPoly([[79, 100], [85, 100], [85, 113], [79, 113]], (x, y) => pick(RED, clamp(0.68 - (y - 100) * 0.025, 0.2, 1), x, y, 0.12));
    fillPoly([[75, 104], [89, 104], [89, 109], [75, 109]], (x, y) => pick(RED, clamp(0.68 - (x - 75) * 0.015, 0.2, 1), x, y, 0.12));
    end(OUT_W, hx("#7c82a3"), true);

    // Sleeves & hugging hands cradling pouch
    for (const [sx, hx0, dir] of [[56, 61, -1], [108, 103, 1]]) {
      begin();
      fillCap(sx, 83, hx0, 103, 7.2, 5.8, (x, y, nx, ny, nz) => pick(PINK, clamp(0.64 - ny * 0.24 - nx * dir * 0.15 + nz * 0.24, 0.15, 1), x, y, 0.2));
      drawLine(hx0 - 3, 98, hx0 + 3, 98, WHITE[3], 2);
      fillEll(hx0, 105, 4.8, 4.5, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.64 + nz * 0.26, 0.2, 0.96), x, y, 0.15));
      end(OUT_P, hx("#9c4968"), true);
    }
  });

  function putCrossSpark(cx, cy, r) {
    cx |= 0; cy |= 0; r = Math.round(r);
    if (r < 1) return;
    const put = (x, y, c) => {
      if (x >= 5 && y >= 5 && x < N - 5 && y < N - 5) out[y * N + x] = c;
    };
    const core = hx("#ffffff"), glow = hx("#ff8099");
    for (let i = -r; i <= r; i++) {
      put(cx + i, cy, Math.abs(i) <= Math.max(1, r >> 1) ? core : glow);
      put(cx, cy + i, Math.abs(i) <= Math.max(1, r >> 1) ? core : glow);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);

    // Gentle friendly stepping bounce!
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * 2.2);
    const stepL = Math.round(Math.max(0, Math.sin(ph * 2)) * 2.8);
    const stepR = Math.round(Math.max(0, -Math.sin(ph * 2)) * 2.8);

    stamp(legL, 0, -stepL);
    stamp(legR, 0, -stepR);
    stamp(dress, 0, -bob);
    stamp(head, 0, -bob);
    stamp(pouchArms, 0, -bob);

    // Glowing gentle sparkles around Red Cross pouch & floating heart-pink cross
    const s1 = Math.round(Math.sin(((f % 18) / 18) * Math.PI) * 5.0);
    if (s1 >= 1) putCrossSpark(82, 106 - bob, s1);
    const s2 = Math.round(Math.sin((((f + 9) % 18) / 18) * Math.PI) * 4.5);
    if (s2 >= 1) putCrossSpark(126, 46 - Math.round((f % 18) * 0.4), s2);
    const s3 = Math.round(Math.sin((((f + 4) % 18) / 18) * Math.PI) * 3.5);
    if (s3 >= 1) putCrossSpark(38, 60 - Math.round(((f + 4) % 18) * 0.3), s3);

    img.data.set(new Uint8ClampedArray(out.buffer));
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return char_nurse_cap_hi;
},
function(){
const char_police_officer_hi = (() => {
  // おまわりさん 12fps・36コマ
  const N = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let cur = fb;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hx = (s) => {
    const v = parseInt(s.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (arr) => arr.map(hx);
  const pick = (r, t, x, y, d = 0.24) => {
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    return r[clamp(Math.round(t * (r.length - 1) + b), 0, r.length - 1)];
  };

  const NAVY = ramp(["#111930", "#1c2b52", "#2b4275", "#3f5fa1", "#6186cc", "#8eb0eb"]);
  const SHIRT = ramp(["#6b8bb5", "#94b5de", "#bdd6f5", "#e0edfc"]);
  const GOLD = ramp(["#6e430f", "#a86c1b", "#db9e2c", "#f7cc4a", "#fff09e"]);
  const LEATH = ramp(["#181822", "#2a2b38", "#424354", "#606378"]);
  const SKIN = ramp(["#9c5b4a", "#cf856c", "#ebb091", "#fcd0b0", "#ffe7d1"]);
  const HAIR = ramp(["#1d171c", "#2e2429", "#47373c", "#634e50"]);
  const OUT_N = hx("#0c1124");
  const OUT_S = hx("#69392c");
  const OUT_G = hx("#4d2c08");
  const OUT_L = hx("#0f0f17");

  const wool = (x, y) => ((x + y) & 1 ? -0.02 : 0.015);
  const pset = (x, y, c) => {
    const X = x | 0, Y = y | 0;
    if (X >= 4 && Y >= 4 && X < N - 4 && Y < N - 4 && c) cur[Y * N + X] = c;
  };
  const begin = () => { lay.fill(0); cur = lay; };
  const end = (edge, edgeLit, drop = false) => {
    cur = fb;
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          fb[i] = (lay[i + 1] || lay[i + N]) && edgeLit ? edgeLit : edge;
        } else if (drop && (lay[i - N * 2] || lay[i - N - 1])) {
          const b = fb[i];
          if (b) fb[i] = pack((b & 255) * 0.72 | 0, ((b >> 8) & 255) * 0.72 | 0, ((b >> 16) & 255) * 0.8 | 0);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) { fb[i] = lay[i]; lay[i] = 0; }
  };
  const fillPoly = (pts, fn) => {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(4, Math.ceil(xs[k])); x <= Math.min(N - 5, Math.floor(xs[k + 1])); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillEll = (cx, cy, rx, ry, fn, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), d) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillCap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s), w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, ex / w, ey / w, Math.sqrt(1 - d), s) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const drawLine = (x0, y0, x1, y1, c, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) {
        const col = typeof c === "function" ? c(px + dx - h, py + dy - h, i / n) : c;
        pset(px + dx - h, py + dy - h, col);
      }
    }
  };
  const capture = (fn) => {
    fb.fill(0); lay.fill(0); cur = fb; fn();
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (fb[i]) { idx.push(i); col.push(fb[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  };
  const stamp = (buf, dx = 0, dy = 0) => {
    const ix = Math.round(dx), iy = Math.round(dy), id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k], x = (p % N) + ix, y = ((p / N) | 0) + iy;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  };

  // Standing neat navy trousers & glossy black duty boots
  const body = capture(() => {
    for (const [lx, dir] of [[70, -1], [96, 1]]) {
      begin();
      fillCap(lx, 112, lx + dir * 2, 138, 10, 8.8, (x, y, nx, ny, nz) => pick(NAVY, clamp(0.45 - nx * 0.28 + nz * 0.26 + wool(x, y), 0, 1), x, y, 0.2));
      fillEll(lx + dir * 4, 142, 12.2, 5.8, (x, y, u, v, nx, ny, nz) => {
        if (y >= 145) return LEATH[0];
        return pick(LEATH, clamp(0.5 - nx * 0.3 - ny * 0.35 + nz * 0.32, 0, 1), x, y, 0.14);
      });
      pset(lx + dir * 2, 139, hx("#a0adc4"));
      end(OUT_N, hx("#2d4578"));
    }

    // Navy uniform jacket with shoulder epaulettes, tie, gold buttons, badge, utility belt!
    begin();
    fillPoly([
      [58, 78], [108, 78], [112, 115], [54, 115]
    ], (x, y) => {
      const d = (x - 83) / 30;
      return pick(NAVY, clamp(0.52 - d * 0.26 + wool(x, y), 0, 1), x, y, 0.24);
    });
    // Light-blue collared shirt & dark navy necktie
    fillPoly([[75, 76], [91, 76], [85, 92], [81, 92]], (x, y) => pick(SHIRT, clamp(0.76 - (x - 83) * 0.02, 0.3, 1), x, y, 0.15));
    fillPoly([[81, 80], [85, 80], [87, 99], [83, 104], [79, 99]], hx("#131a30"));
    drawLine(82, 81, 82, 99, hx("#364d85"), 1);
    // Epaulettes with gold pips
    drawLine(58, 79, 69, 79, NAVY[4], 4);
    drawLine(97, 79, 108, 79, NAVY[3], 4);
    pset(63, 79, GOLD[4]); pset(103, 79, GOLD[4]);
    // Flap pockets + brass badge star on chest!
    for (const px of [62, 91]) {
      fillPoly([[px, 90], [px + 13, 90], [px + 13, 100], [px, 100]], (x, y) => pick(NAVY, y < 93 ? 0.62 : 0.42, x, y, 0.18));
      drawLine(px, 93, px + 13, 93, OUT_N, 1);
      pset(px + 6, 94, GOLD[4]);
    }
    // Star badge above right pocket
    fillEll(98, 86, 4.2, 4.2, (x, y, u, v, nx, ny, nz) => pick(GOLD, clamp(0.65 + nz * 0.35 - nx * 0.2, 0.25, 1), x, y, 0.12));
    pset(97, 85, GOLD[4]);
    // Duty belt with big brass buckle & pouches
    fillPoly([[54, 106], [112, 106], [112, 114], [54, 114]], (x, y) => pick(LEATH, clamp(0.45 + (110 - y) * 0.08, 0.1, 0.9), x, y, 0.15));
    for (let y = 106; y <= 114; y++) for (let x = 78; x <= 88; x++) {
      const b = x <= 79 || x >= 87 || y <= 107 || y >= 113;
      pset(x, y, b ? pick(GOLD, 0.72, x, y, 0.1) : LEATH[0]);
    }
    // Side utility radio pouch
    fillPoly([[100, 104], [109, 104], [109, 118], [100, 118]], (x, y) => pick(LEATH, 0.36 + (105 - x) * 0.04, x, y, 0.15));
    // Gold center uniform buttons
    for (const by of [86, 94, 102]) {
      pset(82, by, GOLD[4]); pset(83, by, GOLD[3]); pset(82, by + 1, GOLD[1]);
    }
    end(OUT_N, hx("#365391"), true);

    // Right arm resting smartly at side
    begin();
    fillCap(108, 82, 115, 107, 7.6, 6.2, (x, y, nx, ny, nz) => pick(NAVY, clamp(0.5 - nx * 0.26 + nz * 0.25 + wool(x, y), 0, 1), x, y, 0.2));
    drawLine(110, 104, 119, 104, GOLD[3], 2);
    fillEll(115, 111, 5.2, 5.4, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.58 + nz * 0.28, 0.15, 0.96), x, y, 0.15));
    end(OUT_N, hx("#365391"), true);
  });

  // Head + peaked police officer cap with shiny gold emblem!
  const head = capture(() => {
    begin();
    fillCap(83, 69, 83, 79, 6, 6.6, (x, y, nx) => pick(SKIN, clamp(0.46 - nx * 0.2, 0.1, 0.8), x, y, 0.1));
    end(OUT_S, null);

    begin();
    fillEll(83, 56, 19.5, 17, (x, y, u, v, nx, ny, nz) => {
      const sh = y < 48 ? -0.22 : 0;
      const bl = Math.hypot((x - 70) / 4.2, (y - 62) / 2.6);
      const br = Math.hypot((x - 96) / 4.2, (y - 62) / 2.6);
      if (bl < 1 || br < 1) return pick(ramp(["#f09986", "#ffbaa4", "#ffdad0"]), 0.44 + (1 - Math.min(bl, br)) * 0.2, x, y, 0.16);
      return pick(SKIN, clamp(0.65 + sh - nx * 0.2 - ny * 0.14 + nz * 0.26, 0.12, 1), x, y, 0.18);
    });
    fillEll(62, 58, 3.2, 4.4, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.52 + nz * 0.25, 0.1, 0.85), x, y, 0.14));
    fillEll(104, 58, 3.2, 4.4, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.38 + nz * 0.25, 0.1, 0.8), x, y, 0.14));
    end(OUT_S, hx("#9c5844"), true);

    // Neat short dark sideburns & bangs under visor
    begin();
    fillPoly([[61, 44], [105, 44], [106, 56], [100, 58], [98, 49], [68, 49], [66, 58], [60, 56]], (x, y) => {
      return pick(HAIR, clamp(0.45 - (x - 83) * 0.01, 0.1, 0.9), x, y, 0.2);
    });
    end(OUT_L, null);

    // Cheerful reliable eyes & big welcoming smile
    for (const ex of [74, 92]) {
      for (let dy = -3; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) pset(ex + dx, 57 + dy, hx("#1e2030"));
        else if (dy === -3) pset(ex + dx, 57 + dy, hx("#1c1a24"));
        else pset(ex + dx, 57 + dy, hx("#ffffff"));
      }
      pset(ex - 1, 56, hx("#ffffff"));
      drawLine(ex - 3, 52, ex + 3, 52, HAIR[1], 1);
    }
    pset(83, 61, SKIN[2]);
    drawLine(78, 66, 88, 66, hx("#963f3d"), 1);
    fillEll(83, 67, 3.2, 1.8, hx("#f7f4f2"));

    // Smart peaked police cap!
    begin();
    fillPoly([
      [50, 32], [66, 20], [83, 18], [100, 20], [116, 32], [106, 44], [60, 44]
    ], (x, y) => {
      const d = (x - 83) / 30;
      if (y >= 39) return pick(LEATH, clamp(0.48 - d * 0.2, 0.15, 0.85), x, y, 0.16);
      if (y >= 36) return pick(GOLD, clamp(0.72 - d * 0.25, 0.3, 1), x, y, 0.12);
      return pick(NAVY, clamp(0.56 - d * 0.28 + (30 - y) * 0.012 + wool(x, y), 0.1, 1), x, y, 0.22);
    });
    // Glossy curved black peak visor
    fillEll(83, 45, 25, 6.2, (x, y, u, v, nx, ny, nz) => {
      const sheen = Math.exp(-Math.pow((u + 0.35) * 2.8, 2)) * 0.42;
      return pick(LEATH, clamp(0.32 + sheen - v * 0.25, 0.05, 0.96), x, y, 0.15);
    });
    // Iconic shiny gold shield emblem badge on cap front!
    fillPoly([[77, 25], [89, 25], [88, 35], [83, 39], [78, 35]], (x, y) => {
      return pick(GOLD, clamp(0.7 - (x - 83) * 0.04 + (32 - y) * 0.025, 0.25, 1), x, y, 0.12);
    });
    pset(81, 28, GOLD[4]); pset(82, 28, GOLD[4]);
    end(OUT_N, hx("#4364ad"), true);
  });

  // Crisp saluting arm (animated subtle snappy up-down salute!)
  const saluteArm = capture(() => {
    begin();
    // Bent upper arm extending outward-left then sharp forearm up to visor brim!
    fillCap(60, 84, 38, 80, 7.6, 6.6, (x, y, nx, ny, nz) => pick(NAVY, clamp(0.62 - ny * 0.26 + nz * 0.25 + wool(x, y), 0.15, 1), x, y, 0.2));
    fillCap(38, 80, 56, 51, 6.4, 5.6, (x, y, nx, ny, nz) => pick(NAVY, clamp(0.64 - nx * 0.22 + nz * 0.25 + wool(x, y), 0.15, 1), x, y, 0.2));
    // Crisp gold cuff band
    drawLine(51, 52, 60, 56, GOLD[3], 3);
    // Flat crisp gloved/skin saluting hand meeting cap visor!
    fillPoly([[53, 52], [65, 44], [69, 48], [58, 56]], (x, y) => pick(SKIN, clamp(0.68 - (y - 44) * 0.02, 0.25, 1), x, y, 0.14));
    end(OUT_N, hx("#4567b0"), true);
  });

  function putGlint(cx, cy, r) {
    cx |= 0; cy |= 0; r = Math.round(r);
    if (r < 1) return;
    const put = (x, y, c) => {
      if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) out[y * N + x] = c;
    };
    const W = hx("#fffef2"), G = hx("#ffdc5e");
    for (let i = -r; i <= r; i++) {
      put(cx + i, cy, Math.abs(i) <= Math.max(1, r >> 1) ? W : G);
      put(cx, cy + i, Math.abs(i) <= Math.max(1, r >> 1) ? W : G);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);

    const bob = Math.round(Math.sin(ph * 2) * 1.0);
    const salute = Math.round(Math.sin(ph * 2 - 0.3) * 2.4);

    stamp(body, 0, bob);
    stamp(head, 0, bob);
    stamp(saluteArm, 0, bob + salute);

    // Sparkling gold badge & uniform buttons!
    const g1 = Math.round(Math.sin(((f % 18) / 18) * Math.PI) * 5.0);
    if (g1 >= 1) putGlint(83, 30 + bob, g1);
    const g2 = Math.round(Math.sin((((f + 7) % 18) / 18) * Math.PI) * 4.0);
    if (g2 >= 1) putGlint(98, 86 + bob, g2);
    const g3 = Math.round(Math.sin((((f + 12) % 18) / 18) * Math.PI) * 3.4);
    if (g3 >= 1) putGlint(82, 110 + bob, g3);

    img.data.set(new Uint8ClampedArray(out.buffer));
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return char_police_officer_hi;
},
function(){
const char_firefighter_hero_hi = (() => {
  // 消防士さん 12fps・48コマ
  const N = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let cur = fb;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hx = (s) => {
    const v = parseInt(s.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (arr) => arr.map(hx);
  const pick = (r, t, x, y, d = 0.25) => {
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    return r[clamp(Math.round(t * (r.length - 1) + b), 0, r.length - 1)];
  };

  const SUIT = ramp(["#1e202b", "#303342", "#464a5e", "#60667d", "#8087a1"]);
  const RED = ramp(["#59101a", "#8a1b24", "#bd282e", "#e3423f", "#f76d5e", "#ffa391"]);
  const YEL = ramp(["#7a5a12", "#bd901e", "#ebc72c", "#ffe65c", "#fff5a8"]);
  const BRASS = ramp(["#5e3b10", "#915f18", "#c98b26", "#edb63b", "#ffdd78"]);
  const SKIN = ramp(["#8f4e3d", "#bf7358", "#e09a79", "#f5be9c", "#ffdbc0"]);
  const HOSE = ramp(["#474b59", "#6c7282", "#979ead", "#c2c8d4"]);
  const WATER = ramp(["#2972bf", "#459ef0", "#7acbff", "#b8e9ff", "#ffffff"]);
  const OUT_S = hx("#14151e");
  const OUT_R = hx("#3d0c14");
  const OUT_B = hx("#3b240b");
  const OUT_K = hx("#5c2e20");
  const OUT_W = hx("#1d4e8c");

  const canvasTx = (x, y) => ((x + y) & 1 ? -0.025 : 0.02) + (hash(x >> 1, y >> 1) - 0.5) * 0.06;
  const pset = (x, y, c) => {
    const X = x | 0, Y = y | 0;
    if (X >= 4 && Y >= 4 && X < N - 4 && Y < N - 4 && c) cur[Y * N + X] = c;
  };
  const begin = () => { lay.fill(0); cur = lay; };
  const end = (edge, edgeLit, drop = false) => {
    cur = fb;
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          fb[i] = (lay[i + 1] || lay[i + N]) && edgeLit ? edgeLit : edge;
        } else if (drop && (lay[i - N * 2] || lay[i - N - 1])) {
          const b = fb[i];
          if (b) fb[i] = pack((b & 255) * 0.72 | 0, ((b >> 8) & 255) * 0.72 | 0, ((b >> 16) & 255) * 0.76 | 0);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) { fb[i] = lay[i]; lay[i] = 0; }
  };
  const fillPoly = (pts, fn) => {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(4, Math.ceil(xs[k])); x <= Math.min(N - 5, Math.floor(xs[k + 1])); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillEll = (cx, cy, rx, ry, fn, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), d) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillCap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s), w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, ex / w, ey / w, Math.sqrt(1 - d), s) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const drawLine = (x0, y0, x1, y1, c, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) {
        const col = typeof c === "function" ? c(px + dx - h, py + dy - h, i / n) : c;
        pset(px + dx - h, py + dy - h, col);
      }
    }
  };
  const capture = (fn) => {
    fb.fill(0); lay.fill(0); cur = fb; fn();
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (fb[i]) { idx.push(i); col.push(fb[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  };
  const stamp = (buf, dx = 0, dy = 0) => {
    const ix = Math.round(dx), iy = Math.round(dy), id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k], x = (p % N) + ix, y = ((p / N) | 0) + iy;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  };

  // Sturdy turnout boots & trousers with yellow reflective bands
  const legs = capture(() => {
    for (const [lx, dir] of [[49, -1], [77, 1]]) {
      begin();
      fillCap(lx, 114, lx + dir * 2, 138, 10.5, 9.2, (x, y, nx, ny, nz) => {
        if (y >= 127 && y <= 132) return pick(YEL, clamp(0.68 - nx * 0.25 + nz * 0.25, 0.2, 1), x, y, 0.14);
        return pick(SUIT, clamp(0.45 - nx * 0.28 + nz * 0.26 + canvasTx(x, y), 0, 1), x, y, 0.22);
      });
      fillEll(lx + dir * 4, 142, 13, 6.2, (x, y, u, v, nx, ny, nz) => {
        if (y >= 145) return SUIT[0];
        if (y <= 139) return pick(YEL, clamp(0.62 - nx * 0.2, 0.2, 0.96), x, y, 0.15);
        return pick(SUIT, clamp(0.4 - nx * 0.25 + nz * 0.3, 0.08, 0.9), x, y, 0.16);
      });
      end(OUT_S, hx("#3f4459"));
    }
  });

  // Heavy turnout coat, reflective stripes, resolute face, bright red firefighter helmet!
  const upper = capture(() => {
    begin();
    fillPoly([
      [37, 79], [89, 79], [94, 121], [32, 121]
    ], (x, y) => {
      const d = (x - 63) / 32;
      // Bright yellow-silver double reflective safety stripes!
      if ((y >= 111 && y <= 116) || (y >= 92 && y <= 95)) {
        return pick(YEL, clamp(0.7 - d * 0.24, 0.25, 1), x, y, 0.14);
      }
      // Vertical safety stripe center flap
      if (Math.abs(x - 63) < 4) return pick(SUIT, 0.26 + (x === 62 ? 0.18 : 0), x, y, 0.15);
      return pick(SUIT, clamp(0.48 - d * 0.26 + canvasTx(x, y), 0, 1), x, y, 0.24);
    });
    // Silver coat buckles down center
    for (const by of [86, 98, 108]) {
      drawLine(59, by, 67, by, BRASS[3], 2);
      pset(65, by, BRASS[4]);
    }
    end(OUT_S, hx("#4e546b"), true);

    // Brave resolute face beneath helmet
    begin();
    fillEll(63, 61, 18.5, 16.5, (x, y, u, v, nx, ny, nz) => {
      const sh = y < 53 ? -0.25 : 0;
      const bl = Math.hypot((x - 51) / 3.8, (y - 65) / 2.2);
      const br = Math.hypot((x - 75) / 3.8, (y - 65) / 2.2);
      if (bl < 1 || br < 1) return pick(ramp(["#e68a78", "#f7ae9c", "#ffd4c7"]), 0.42, x, y, 0.16);
      return pick(SKIN, clamp(0.62 + sh - nx * 0.2 + nz * 0.24, 0.15, 0.98), x, y, 0.18);
    });
    fillEll(44, 62, 3.2, 4.4, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.5 + nz * 0.24, 0.1, 0.85), x, y, 0.14));
    fillEll(82, 62, 3.2, 4.4, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.38 + nz * 0.24, 0.1, 0.8), x, y, 0.14));
    end(OUT_K, hx("#8f4f3c"), true);
    for (const ex of [55, 71]) {
      for (let dy = -3; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
        if (dy === -3) pset(ex + dx, 61 + dy, hx("#2e1c16"));
        else if (Math.abs(dx) <= 1 && dy >= -2 && dy <= 1) pset(ex + dx, 61 + dy, hx("#1e1a24"));
        else if (Math.abs(dx) <= 2 && dy >= -2 && dy <= 2) pset(ex + dx, 61 + dy, hx("#ffffff"));
      }
      pset(ex - 1, 59, hx("#ffffff"));
    }
    pset(63, 66, SKIN[1]);
    drawLine(58, 70, 68, 70, hx("#80322b"), 1);
    drawLine(59, 71, 67, 71, hx("#b8584e"), 1);

    // Iconic red firefighter helmet with curved brim & golden front shield!
    begin();
    // Rear extended neck flap brim
    fillPoly([[35, 44], [91, 44], [99, 54], [28, 53]], (x, y) => {
      const d = (x - 63) / 36;
      return pick(RED, clamp(0.45 - d * 0.28 + (52 - y) * 0.02, 0.1, 0.9), x, y, 0.22);
    });
    // Rounded glossy red helmet dome
    fillEll(63, 40, 25, 22, (x, y, u, v, nx, ny, nz) => {
      if (y > 49) return 0;
      const spec = Math.exp(-Math.pow((u + 0.3) * 3.0, 2) - Math.pow((v + 0.42) * 2.5, 2)) * 0.42;
      return pick(RED, clamp(0.58 - nx * 0.25 - ny * 0.2 + nz * 0.2 + spec, 0.12, 1), x, y, 0.22);
    });
    // Crest rib across crown
    drawLine(63, 19, 63, 30, RED[4], 5);
    drawLine(62, 19, 62, 30, RED[5], 1);
    // Yellow helmet safety stripe + front brass shield badge
    drawLine(40, 44, 86, 44, YEL[3], 3);
    fillPoly([[55, 29], [71, 29], [70, 42], [63, 47], [56, 42]], (x, y) => {
      return pick(YEL, clamp(0.68 - (x - 63) * 0.03 + (38 - y) * 0.02, 0.25, 1), x, y, 0.14);
    });
    drawLine(63, 33, 63, 41, RED[3], 2);
    drawLine(59, 37, 67, 37, RED[3], 2);
    end(OUT_R, hx("#8c1b28"), true);
  });

  // Arms bracing heavy canvas hose & brass fire nozzle!
  const hoseArm = capture(() => {
    // Trailing thick grey canvas hose curving back behind hero
    begin();
    drawLine(36, 102, 74, 102, HOSE[0], 11);
    drawLine(36, 102, 74, 102, (x, y) => {
      return pick(HOSE, clamp(0.52 + (102 - y) * 0.08 + canvasTx(x, y), 0.15, 0.92), x, y, 0.2);
    }, 8);
    drawLine(74, 102, 92, 97, HOSE[0], 11);
    drawLine(74, 102, 92, 97, (x, y) => pick(HOSE, clamp(0.55 + (98 - y) * 0.08, 0.15, 0.92), x, y, 0.2), 8);
    // Loop trailing down-left
    fillCap(36, 102, 32, 124, 5.2, 4.8, (x, y, nx, ny, nz) => pick(HOSE, clamp(0.45 - nx * 0.25 + nz * 0.25, 0.1, 0.9), x, y, 0.2));
    end(OUT_S, hx("#5c6375"), true);

    // Front brass firefighting nozzle!
    begin();
    fillPoly([[90, 91], [100, 90], [104, 100], [92, 102]], (x, y) => pick(BRASS, clamp(0.62 - (y - 90) * 0.03, 0.2, 1), x, y, 0.15));
    fillPoly([[100, 93], [116, 90], [117, 96], [102, 98]], (x, y) => pick(BRASS, clamp(0.68 - (y - 90) * 0.05, 0.25, 1), x, y, 0.15));
    drawLine(104, 91, 106, 85, RED[3], 3);
    end(OUT_B, hx("#8a5a18"), true);

    // Both arms gripping hose tightly with yellow cuffs & dark gloves
    begin();
    fillCap(41, 86, 56, 102, 7.6, 6.4, (x, y, nx, ny, nz) => {
      if (y >= 95) return pick(YEL, clamp(0.68 - nx * 0.2, 0.2, 1), x, y, 0.15);
      return pick(SUIT, clamp(0.55 - ny * 0.25 + nz * 0.25 + canvasTx(x, y), 0.15, 1), x, y, 0.2);
    });
    fillEll(58, 103, 5.8, 5.2, (x, y, u, v, nx, ny, nz) => pick(SUIT, clamp(0.32 + nz * 0.25, 0.08, 0.72), x, y, 0.15));
    fillCap(84, 84, 92, 97, 7.4, 6.2, (x, y, nx, ny, nz) => {
      if (y >= 91) return pick(YEL, clamp(0.65 - nx * 0.2, 0.2, 1), x, y, 0.15);
      return pick(SUIT, clamp(0.5 - ny * 0.25 + nz * 0.25 + canvasTx(x, y), 0.15, 1), x, y, 0.2);
    });
    fillEll(95, 97, 5.6, 5.0, (x, y, u, v, nx, ny, nz) => pick(SUIT, clamp(0.32 + nz * 0.25, 0.08, 0.72), x, y, 0.15));
    end(OUT_S, hx("#4e546b"), true);
  });

  // Animated pressurized water jet & sparkling splash spray!
  function drawWater(f, dy) {
    const put = (x, y, c) => {
      const X = Math.round(x), Y = Math.round(y);
      if (X >= 5 && Y >= 5 && X < N - 5 && Y < N - 5) out[Y * N + X] = c;
    };
    const nx = 117, ny = 92 + dy;
    const phase = (f / 48) * Math.PI * 2;
    // Main foaming cone jet
    for (let dx = 0; dx <= 34; dx++) {
      const t = dx / 34;
      const spread = 2.6 + t * 11.5;
      const drop = t * t * 9.0 + Math.sin(phase * 6 - dx * 0.35) * 1.4;
      const yMid = ny + drop;
      for (let j = -Math.ceil(spread); j <= Math.ceil(spread); j++) {
        const edge = Math.abs(j) / spread;
        if (edge > 1) continue;
        const streak = Math.sin(dx * 0.45 - f * 0.9 + j * 0.8);
        if (t > 0.7 && streak < -0.25 && edge > 0.45) continue;
        let col = WATER[2];
        if (edge > 0.85) col = OUT_W;
        else if (streak > 0.35 || edge < 0.25) col = WATER[4];
        else if (streak > -0.1) col = WATER[3];
        else col = WATER[1];
        put(nx + dx, yMid + j, col);
      }
    }
    // Crisp leaping spray droplets!
    for (let i = 0; i < 8; i++) {
      const t = ((f * 0.08 + i * 0.13) % 1);
      const sx = nx + 18 + t * 24;
      const sy = ny - 8 + Math.sin(t * Math.PI) * -9 + t * 16 + (i % 3) * 3;
      const r = t < 0.8 ? 2 : 1;
      for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) {
        if (Math.abs(a) + Math.abs(b) <= r) put(sx + a, sy + b, a < 0 && b < 0 ? WATER[4] : WATER[2]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.fill(0);

    // Bracing stance recoil pulse from strong water stream!
    const recoil = Math.round(Math.sin(ph * 4) * 1.1);
    const hoseY = Math.round(Math.sin(ph * 4 + 0.5) * 1.4);

    stamp(legs, 0, 0);
    stamp(upper, recoil, 0);
    stamp(hoseArm, recoil, hoseY);
    drawWater(f, hoseY);

    img.data.set(new Uint8ClampedArray(out.buffer));
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return char_firefighter_hero_hi;
},
function(){
const char_basketball_player_hi = (() => {
  // バスケ選手 12fps・24コマ
  const N = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let cur = fb;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hx = (s) => {
    const v = parseInt(s.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (arr) => arr.map(hx);
  const pick = (r, t, x, y, d = 0.25) => {
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    return r[clamp(Math.round(t * (r.length - 1) + b), 0, r.length - 1)];
  };

  const RED = ramp(["#590f19", "#8c1a25", "#c42934", "#e84846", "#ff7c6e"]);
  const WHITE = ramp(["#8e94ad", "#b8bfd6", "#dce2f2", "#f5f8ff", "#ffffff"]);
  const SKIN = ramp(["#7a4132", "#a85f46", "#cf8161", "#eb9e7a", "#ffbe99"]);
  const HAIR = ramp(["#17131a", "#261f29", "#3c3240", "#544759"]);
  const BALL = ramp(["#4f1b0a", "#85310f", "#bf4d17", "#e86e20", "#ff9b3d", "#ffd085"]);
  const SHOE = ramp(["#1d1d26", "#363847", "#56596e"]);
  const OUT_R = hx("#3d0c14");
  const OUT_S = hx("#4d251b");
  const OUT_H = hx("#120e14");
  const OUT_B = hx("#361206");

  const mesh = (x, y) => ((x & 1) !== (y & 1) ? -0.04 : 0.03);
  const pset = (x, y, c) => {
    const X = x | 0, Y = y | 0;
    if (X >= 4 && Y >= 4 && X < N - 4 && Y < N - 4 && c) cur[Y * N + X] = c;
  };
  const begin = () => { lay.fill(0); cur = lay; };
  const end = (edge, edgeLit, drop = false) => {
    cur = fb;
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          fb[i] = (lay[i + 1] || lay[i + N]) && edgeLit ? edgeLit : edge;
        } else if (drop && (lay[i - N * 2] || lay[i - N - 1])) {
          const b = fb[i];
          if (b) fb[i] = pack((b & 255) * 0.72 | 0, ((b >> 8) & 255) * 0.7 | 0, ((b >> 16) & 255) * 0.74 | 0);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) { fb[i] = lay[i]; lay[i] = 0; }
  };
  const fillPoly = (pts, fn) => {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(4, Math.ceil(xs[k])); x <= Math.min(N - 5, Math.floor(xs[k + 1])); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillEll = (cx, cy, rx, ry, fn, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), d) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillCap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s), w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, ex / w, ey / w, Math.sqrt(1 - d), s) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const drawLine = (x0, y0, x1, y1, c, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) {
        const col = typeof c === "function" ? c(px + dx - h, py + dy - h, i / n) : c;
        pset(px + dx - h, py + dy - h, col);
      }
    }
  };
  const capture = (fn) => {
    fb.fill(0); lay.fill(0); cur = fb; fn();
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (fb[i]) { idx.push(i); col.push(fb[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  };
  const stamp = (buf, dx = 0, dy = 0) => {
    const ix = Math.round(dx), iy = Math.round(dy), id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k], x = (p % N) + ix, y = ((p / N) | 0) + iy;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  };

  // Athletic legs, tall crew socks, crisp high-top red & white sneakers
  const legs = capture(() => {
    for (const [lx, kx, fx, dir] of [[52, 48, 50, -1], [82, 86, 84, 1]]) {
      begin();
      fillCap(lx, 118, kx, 128, 7.2, 6.2, (x, y, nx, ny, nz) => pick(SKIN, clamp(0.55 - nx * 0.25 + nz * 0.28, 0.15, 0.96), x, y, 0.18));
      // White striped crew sock
      fillCap(kx, 126, fx, 138, 6.4, 5.8, (x, y, nx, ny, nz) => {
        if (y === 128 || y === 129) return RED[3];
        return pick(WHITE, clamp(0.76 - nx * 0.2 + nz * 0.22, 0.25, 1), x, y, 0.15);
      });
      // High-top basketball sneaker
      fillEll(fx + dir * 4, 141, 13.5, 6.0, (x, y, u, v, nx, ny, nz) => {
        if (y >= 143) return pick(WHITE, clamp(0.8 - nx * 0.2, 0.3, 1), x, y, 0.12);
        if (x * dir > (fx + dir * 2) * dir && y > 138) return pick(RED, clamp(0.65 - ny * 0.25 + nz * 0.25, 0.2, 1), x, y, 0.15);
        return pick(RED, clamp(0.56 - nx * 0.26 + nz * 0.28, 0.15, 0.96), x, y, 0.18);
      });
      drawLine(fx - 2 + dir * 2, 137, fx + 4 + dir * 2, 137, WHITE[4], 1);
      end(OUT_R, hx("#8c1e2a"));
    }
  });

  // Dynamic bent-knee jersey #7 torso, headband & expressive grin!
  const upper = capture(() => {
    // Basketball shorts
    begin();
    fillPoly([
      [44, 104], [90, 104], [97, 124], [73, 125], [67, 118], [61, 125], [37, 124]
    ], (x, y) => {
      const sideStripe = Math.abs(x - 41) < 3 || Math.abs(x - 93) < 3;
      if (sideStripe || y >= 121) return pick(WHITE, clamp(0.76 - (x - 67) * 0.008, 0.25, 1), x, y, 0.16);
      return pick(RED, clamp(0.56 - (x - 67) * 0.012 + mesh(x, y), 0.12, 0.98), x, y, 0.22);
    });
    end(OUT_R, hx("#9c2230"), true);

    // Sleeveless red mesh jersey #7!
    begin();
    fillPoly([
      [49, 75], [85, 75], [90, 107], [44, 107]
    ], (x, y) => {
      const d = (x - 67) / 24;
      // White shoulder trim & neckline
      if (y <= 78 && Math.abs(x - 67) < 10) return WHITE[4];
      return pick(RED, clamp(0.58 - d * 0.25 + mesh(x, y), 0.15, 0.98), x, y, 0.22);
    });
    // Crisp bold white jersey number "7"
    drawLine(61, 84, 73, 84, WHITE[4], 3);
    drawLine(72, 85, 65, 101, WHITE[4], 3);
    end(OUT_R, hx("#9c2230"), true);

    // Left arm swung out for balance with white wristband
    begin();
    fillCap(49, 80, 32, 95, 6.8, 5.6, (x, y, nx, ny, nz) => pick(SKIN, clamp(0.58 - ny * 0.22 + nz * 0.28, 0.15, 0.95), x, y, 0.18));
    fillCap(32, 95, 25, 105, 5.6, 5.0, (x, y, nx, ny, nz) => pick(SKIN, clamp(0.55 + nz * 0.28, 0.15, 0.95), x, y, 0.18));
    drawLine(25, 100, 31, 104, WHITE[4], 4);
    drawLine(25, 101, 31, 105, RED[3], 1);
    fillEll(23, 108, 5.2, 4.6, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.58 + nz * 0.28, 0.15, 0.95), x, y, 0.16));
    end(OUT_S, hx("#8a4b38"), true);

    // Head + sporty white headband + spiky athletic hair!
    begin();
    fillCap(67, 67, 67, 76, 6, 6.5, (x, y, nx) => pick(SKIN, clamp(0.45 - nx * 0.2, 0.1, 0.8), x, y, 0.1));
    fillEll(67, 52, 20, 17, (x, y, u, v, nx, ny, nz) => {
      return pick(SKIN, clamp(0.64 - nx * 0.2 - ny * 0.16 + nz * 0.26, 0.15, 1), x, y, 0.18);
    });
    fillEll(46, 54, 3.2, 4.4, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.5 + nz * 0.25, 0.1, 0.85), x, y, 0.14));
    fillEll(88, 54, 3.2, 4.4, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.38 + nz * 0.25, 0.1, 0.8), x, y, 0.14));
    end(OUT_S, hx("#8a4b38"), true);

    // Spiky cool athletic crown hair + white/red sweatband!
    begin();
    fillPoly([
      [44, 46], [42, 29], [53, 21], [59, 28], [67, 17], [76, 26], [85, 20], [92, 31], [90, 46]
    ], (x, y) => pick(HAIR, clamp(0.48 + (36 - y) * 0.015 - (x - 67) * 0.008, 0.1, 0.96), x, y, 0.2));
    // Headband wrapped across brow
    fillPoly([[45, 39], [89, 39], [89, 46], [45, 46]], (x, y) => {
      if (y === 42) return RED[3];
      return pick(WHITE, clamp(0.84 - (x - 67) * 0.01, 0.35, 1), x, y, 0.15);
    });
    end(OUT_H, hx("#362b3d"), true);

    // Determined cheerful eyes & big excited grin
    for (const ex of [58, 76]) {
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        if (dy === -3 && Math.abs(dx) <= 3) pset(ex + dx, 54 + dy, hx("#1a141c"));
        else if (Math.abs(dx) <= 1 && dy >= -2 && dy <= 1) pset(ex + dx, 54 + dy, dy === 1 ? hx("#4f281a") : hx("#1c1720"));
        else if (Math.abs(dx) <= 2 && dy >= -2 && dy <= 2) pset(ex + dx, 54 + dy, hx("#ffffff"));
      }
      pset(ex - 1, 52, hx("#ffffff"));
      drawLine(ex - 3, 49, ex + 3, 50, HAIR[1], 1);
    }
    pset(67, 58, SKIN[1]); pset(68, 59, SKIN[0]);
    drawLine(61, 63, 73, 63, hx("#692226"), 1);
    fillEll(67, 65, 5.2, 2.5, hx("#f7f4f2"));
  });

  // Right dribbling arm & hand (animated pumping down/up with basketball!)
  const makeDribbleArm = (dropY) => {
    const buf = capture(() => {
      const hy = 98 + dropY;
      begin();
      fillCap(85, 80, 108, 88 + Math.round(dropY * 0.5), 6.8, 5.8, (x, y, nx, ny, nz) => pick(SKIN, clamp(0.58 - ny * 0.22 + nz * 0.28, 0.15, 0.95), x, y, 0.18));
      fillCap(108, 88 + Math.round(dropY * 0.5), 118, hy, 5.6, 5.0, (x, y, nx, ny, nz) => pick(SKIN, clamp(0.56 + nz * 0.28, 0.15, 0.95), x, y, 0.18));
      drawLine(111, hy - 5, 118, hy - 5, WHITE[4], 3);
      // Open downward-slapping palm above basketball!
      fillEll(120, hy + 2, 7.6, 4.4, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.64 - ny * 0.2 + nz * 0.28, 0.2, 0.98), x, y, 0.16));
      end(OUT_S, hx("#8a4b38"), true);
    });
    return buf;
  };
  const arms = [0, 3, 6, 9].map(makeDribbleArm);

  // Textured orange basketball with crisp curved rubber seams!
  function drawBall(cx, cy, sqX, sqY, rot) {
    const rx = 18.5 * sqX, ry = 18.5 * sqY;
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1.13) continue;
        if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) continue;
        if (d > 1) {
          out[y * N + x] = v > 0.3 ? OUT_B : hx("#6b260c");
          continue;
        }
        const nz = Math.sqrt(1 - d);
        const pebble = (hash(x, y) - 0.5) * 0.08;
        // Rotated basketball seams
        const ur = u * Math.cos(rot) - v * Math.sin(rot);
        const vr = u * Math.sin(rot) + v * Math.cos(rot);
        const s1 = Math.abs(ur) < 0.075;
        const s2 = Math.abs(vr) < 0.075;
        const s3 = Math.abs(Math.abs(ur) - 0.52 - vr * vr * 0.34) < 0.07;
        if (s1 || s2 || s3) {
          out[y * N + x] = OUT_B;
        } else {
          const spec = Math.exp(-Math.pow((u + 0.32) * 2.8, 2) - Math.pow((v + 0.36) * 2.8, 2)) * 0.38;
          const lit = clamp(0.45 - u * 0.3 - v * 0.32 + nz * 0.28 + spec + pebble, 0, 1);
          out[y * N + x] = pick(BALL, lit, x, y, 0.24);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 24) + 24) % 24;
    const ph = (f / 24) * Math.PI * 2;
    out.fill(0);

    // Classic crisp parabolic bounce + floor squash!
    const bounceWave = Math.abs(Math.sin(ph)); // 1=top, 0=bottom impact
    const by = Math.round(126 - bounceWave * 30);
    const sqImpact = bounceWave < 0.16 ? (0.16 - bounceWave) / 0.16 : 0;
    const sqX = 1 + sqImpact * 0.18;
    const sqY = 1 - sqImpact * 0.16;

    const crouch = Math.round((1 - bounceWave) * 3.0);
    const armIdx = clamp(Math.floor((1 - bounceWave) * 3.9), 0, 3);

    stamp(legs, 0, 0);
    stamp(upper, 0, crouch);
    stamp(arms[armIdx], 0, crouch);
    drawBall(122, by, sqX, sqY, ph);

    img.data.set(new Uint8ClampedArray(out.buffer));
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return char_basketball_player_hi;
}
]);
