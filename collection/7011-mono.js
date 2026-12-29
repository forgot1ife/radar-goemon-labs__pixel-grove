window.pixelBatch("7011-mono",[
function(){
const vintage_fire_pumper_mono = (() => {
  // 真鍮ボイラーの馬引き蒸気消防車　12fps・48コマ
  const N = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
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
  function roundRect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i, 0, i - (w - 1 - r));
        const dy = Math.max(r - j, 0, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + 0.5) px(x + i, y + j, c);
      }
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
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
      else rect(Math.round(x - w / 2 + 0.5), Math.round(y - w / 2 + 0.5), w, w, c);
    }
  }
  function part(draw, edge = BLACK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(t, bx0 - t), xEnd = Math.min(N - 1 - t, bx1 + t);
    const yStart = Math.max(t, by0 - t), yEnd = Math.min(N - 1 - t, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6 && temp[(y + dy) * N + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawSpokedWheel(cx, cy, rOuter, rInner, spokeCount, spin) {
    part(() => {
      // Wooden spokes spinning smoothly
      for (let i = 0; i < spokeCount; i++) {
        const a = spin + (i / spokeCount) * Math.PI * 2;
        const x1 = cx + Math.cos(a) * (rInner - 1);
        const y1 = cy + Math.sin(a) * (rInner - 1);
        // Dark outer outline spoke + bright inner bevel line
        line(cx, cy, x1, y1, BLACK, 4);
        line(cx - Math.sin(a) * 0.6, cy + Math.cos(a) * 0.6, x1, y1, WHITE, 1);
      }
      // Thick tire rim & wooden felloe ring
      for (let y = Math.floor(cy - rOuter); y <= Math.ceil(cy + rOuter); y++) {
        for (let x = Math.floor(cx - rOuter); x <= Math.ceil(cx + rOuter); x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (d >= rInner && d <= rOuter) {
            const f = (d - rInner) / (rOuter - rInner);
            if (f > 0.72) px(x, y, BLACK); // dark iron outer tire
            else if (f > 0.25 && f < 0.56) {
              px(x, y, bayer(x, y) < 0.62 - (y - cy) / rOuter * 0.25 ? WHITE : BLACK); // light wood rim
            } else {
              px(x, y, BLACK);
            }
          }
        }
      }
      // Central brass axle hub cap
      oval(cx, cy, Math.round(rOuter * 0.28), Math.round(rOuter * 0.28), (x, y) => {
        const u = (x - cx) / (rOuter * 0.28);
        const v = (y - cy) / (rOuter * 0.28);
        return (u < -0.1 && v < -0.1) ? WHITE : (bayer(x, y) < 0.35 ? WHITE : BLACK);
      });
      oval(cx, cy, Math.max(2, Math.round(rOuter * 0.11)), Math.max(2, Math.round(rOuter * 0.11)), WHITE);
    }, BLACK, 2);
  }

  function render(t) {
    const ang = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ang * 4) * 1.4); // lively steam boiler chug!
    const spin = -ang * 2; // rolling LEFT

    // 1. Billowing woodcut-shaded white steam puffs rising from smokestack
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % 48) / 48;
      const sx = 109 + Math.sin(p * Math.PI * 2 + i) * 3 + p * 12;
      const sy = 44 - p * 27;
      const sr = 5 + Math.sin(p * Math.PI) * 6;
      if (sr > 2.5) {
        part(() => {
          oval(sx, sy, sr, sr * 0.82, (x, y) => {
            const v = (y - sy) / (sr * 0.82);
            const u = (x - sx) / sr;
            // Crisp snowy top with delicate stippled lower puff shade
            if (v > 0.38 || (u > 0.45 && v > 0.0)) return bayer(x, y) < 0.48 - p * 0.25 ? WHITE : BLACK;
            return WHITE;
          });
        }, BLACK, 2);
      }
    }

    // 2. Front hitch pole & red chassis frame (facing LEFT)
    part(() => {
      // Tow bar sticking left
      rect(18, 102 + bob, 16, 5, (x, y) => y < 104 + bob ? WHITE : BLACK);
      rect(16, 100 + bob, 5, 9, BLACK);
      // Horizontal riveted steel/wood frame beam
      roundRect(30, 96 + bob, 92, 10, 2, (x, y) => {
        const v = (y - (96 + bob)) / 10;
        if (v < 0.30) return WHITE;
        return bayer(x, y) < 0.32 ? WHITE : BLACK;
      });
      // Red front fender arc & toolbox body
      poly([[31, 96 + bob], [31, 79 + bob], [66, 79 + bob], [76, 89 + bob], [90, 89 + bob], [90, 96 + bob]], (x, y) => {
        const v = (y - (79 + bob)) / 17;
        // Stippled mid-dark red lacquer with crisp white trim pinstripe
        if (Math.abs(y - (84 + bob)) < 1.2 && x > 34 && x < 63) return WHITE;
        if (Math.abs(y - (92 + bob)) < 1.1 && x > 34 && x < 86) return WHITE;
        return bayer(x, y) < (0.42 - v * 0.22) ? WHITE : BLACK;
      });
      // Vertical driver seat backrest & cushion on far left
      roundRect(27, 68 + bob, 10, 14, 2, (x, y) => bayer(x, y) < 0.28 ? WHITE : BLACK);
      // Small brass bell / pressure lamp mounted at front bow
      oval(41, 73 + bob, 5, 5, (x, y) => (x < 41 && y < 73 + bob) ? WHITE : BLACK);
      // Curved brass goose-neck pipe feeding pump
      line(56, 79 + bob, 56, 70 + bob, WHITE, 4);
      line(56, 70 + bob, 69, 70 + bob, WHITE, 4);
      line(69, 70 + bob, 69, 86 + bob, WHITE, 4);
      // Central brass dome / air chamber on mid chassis
      oval(77, 81 + bob, 10, 13, (x, y) => {
        const u = (x - 77) / 10;
        const v = (y - (81 + bob)) / 13;
        if (Math.abs(u + 0.35) < 0.24 && v < 0.4) return WHITE;
        return bayer(x, y) < 0.56 - u * 0.40 - v * 0.12 ? WHITE : BLACK;
      });
      // Little top finial tip on brass dome
      rect(75, 65 + bob, 4, 4, WHITE);
      // Brass side railing bar
      line(34, 72 + bob, 48, 72 + bob, WHITE, 2);
      // Vertical pump cylinder linkage rod
      rect(63, 72 + bob, 5, 16, (x, y) => x < 65 ? WHITE : BLACK);
      // Rear footstep plate
      rect(118, 99 + bob, 10, 4, WHITE);
    }, BLACK, 2);

    // 3. Tall gleaming vertical cylindrical BRASS BOILER on right!
    part(() => {
      const bx = 87, bw = 34, byTop = 53 + bob, byBot = 104 + bob;
      // Flared chimney cap & upper flue stack
      poly([[94, 53 + bob], [114, 53 + bob], [111, 39 + bob], [97, 39 + bob]], (x, y) => {
        const u = (x - 104) / 10;
        return bayer(x, y) < (u < -0.2 ? 0.90 : u < 0.35 ? 0.38 : 0.15) ? WHITE : BLACK;
      });
      // Flared crown lip
      roundRect(94, 37 + bob, 20, 4, 1, (x, y) => x < 102 ? WHITE : BLACK);
      // Domed boiler shoulder cap
      oval(104, byTop + 4, 18, 9, (x, y) => {
        const u = (x - 104) / 18;
        return bayer(x, y) < 0.72 - u * 0.48 ? WHITE : BLACK;
      });
      // Main tall cylindrical brass boiler body with rich chrome/brass vertical reflections!
      roundRect(bx, byTop + 3, bw, byBot - byTop - 3, 2, (x, y) => {
        const u = (x - (bx + bw / 2)) / (bw / 2); // -1..1
        let lum;
        if (Math.abs(u + 0.42) < 0.19) lum = 0.98; // brilliant specular vertical gleam!
        else if (u > 0.18 && u < 0.46) lum = 0.16; // sharp dark reflection stripe
        else if (u >= 0.46) lum = 0.46 + (1 - u) * 0.25; // warm bounce highlight
        else lum = 0.72 - Math.abs(u + 0.42) * 0.5;
        // Horizontal riveted brass strapping bands
        if (Math.abs(y - (66 + bob)) < 2.2 || Math.abs(y - (84 + bob)) < 2.2) {
          lum = ((x - bx) % 5 === 0) ? 0.10 : lum - 0.16;
          if (Math.abs(y - (64 + bob)) < 1 || Math.abs(y - (82 + bob)) < 1) lum = 0.96;
        }
        // Dark lower firebox grate hatch vents near bottom
        if (y > byBot - 11 && y < byBot - 3) {
          if (Math.abs(u) < 0.52 && (x % 4 === 0)) lum = 0.06;
          else lum -= 0.18;
        }
        return bayer(x, y) < clamp(lum, 0.04, 0.98) ? WHITE : BLACK;
      });
      // Crisp bottom soot-box base collar
      roundRect(bx - 2, byBot - 2, bw + 4, 6, 1, BLACK);
      line(bx, byBot, bx + bw - 2, byBot, WHITE, 1);
      // Small side pressure gauge dial facing slightly left
      oval(87, 68 + bob, 4, 4, WHITE);
      px(87, 68 + bob, BLACK);
      px(88, 67 + bob, BLACK);
    }, BLACK, 3);

    // 4. Crisp rotating spoked wheels (front smaller left, rear larger right)
    drawSpokedWheel(45, 114, 18, 13, 10, spin * 1.45);
    drawSpokedWheel(106, 108, 25, 19, 12, spin);
  }

  return function(frame = 0) {
    main.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vintage_fire_pumper_mono;
},
function(){
const nesting_wooden_tables_mono = (() => {
  // 入れ子になる三連の木製小机　12fps・48コマ
  const N = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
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
      else for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(x + dx, y + dy, c);
    }
  }
  function part(draw, edge = BLACK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(t, bx0 - t), xEnd = Math.min(N - 1 - t, bx1 + t);
    const yStart = Math.max(t, by0 - t), yEnd = Math.min(N - 1 - t, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6 && temp[(y + dy) * N + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Reusable perspective wooden table with rich plank grain, bevel edges, aprons & shaded legs!
  function drawTable(x0, y0, w, dX, dY, height, thick, legW, brightBoost) {
    // Top polygon corners: back-left (BL), back-right (BR), front-right (FR), front-left (FL)
    const bl = [x0 + dX, y0 - dY];
    const br = [x0 + dX + w, y0 - dY - 4];
    const fr = [x0 + w, y0 - 4];
    const fl = [x0, y0];

    // Draw back legs first (behind apron)
    const legTop = (p) => [p[0], p[1] + thick];
    function drawLeg(p, shiftX, h, darkShade) {
      const lx = p[0] + shiftX, ly = p[1] + thick;
      part(() => {
        // Left lit face
        poly([[lx, ly], [lx + legW * 0.6, ly], [lx + legW * 0.6, ly + h], [lx, ly + h]], (x, y) => {
          const grain = (y % 9 === 0 && (x - lx) > 1);
          return (grain || bayer(x, y) < (darkShade ? 0.34 : 0.68)) ? BLACK : WHITE;
        });
        // Right cross-hatched shadow face
        poly([[lx + legW * 0.6, ly], [lx + legW, ly - 1], [lx + legW, ly + h - 1], [lx + legW * 0.6, ly + h]], (x, y) => {
          const hatch = ((x + y) % 3 === 0);
          return (hatch || bayer(x, y) < (darkShade ? 0.85 : 0.68)) ? BLACK : WHITE;
        });
        // Slight under-apron cast shadow at top of leg
        poly([[lx, ly], [lx + legW, ly - 1], [lx + legW, ly + 8], [lx, ly + 8]], BLACK);
      }, BLACK, 2);
    }

    // Back-left & back-right legs
    drawLeg(bl, 4, height - 6, true);
    drawLeg(br, -legW - 3, height - 5, true);

    // Front-right and front-left legs
    drawLeg(fr, -legW - 2, height, false);
    drawLeg(fl, 2, height, false);

    // Tabletop aprons + bevel rim + rich grained wood surface
    part(() => {
      // Side right apron face (dark cross-hatched)
      poly([fr, br, [br[0], br[1] + thick + 5], [fr[0], fr[1] + thick + 5]], (x, y) => {
        const hatch = ((x - y) % 3 === 0);
        return (hatch || bayer(x, y) < 0.72) ? BLACK : WHITE;
      });
      // Front apron face (warm mid-dark woodgrain)
      poly([fl, fr, [fr[0], fr[1] + thick + 4], [fl[0], fl[1] + thick + 4]], (x, y) => {
        const v = (y - fl[1]) / (thick + 4);
        const plankEdge = v < 0.25;
        if (plankEdge) return WHITE;
        const grain = ((x + Math.round(Math.sin(y * 0.8) * 3)) % 13 === 0);
        return (grain || bayer(x, y) < 0.56 - brightBoost * 0.08) ? BLACK : WHITE;
      });
      // Tabletop surface (clean woodcut plank lines + bright top-left highlight!)
      poly([bl, br, fr, fl], (x, y) => {
        const u = (x - fl[0]) / (w + dX);
        const v = (y - br[1]) / (dY + 6);
        let lum = 0.64 + brightBoost * 0.14 - u * 0.18 + (1 - v) * 0.10;
        // Wavy parallel woodcut grain lines running along plank width
        const wave = Math.sin(x * 0.09 + y * 0.25) * 1.4;
        const gRow = (y + x * 0.05 + wave) % 6.0;
        if (gRow < 1.15) lum -= 0.42;
        else if (gRow > 2.4 && gRow < 3.1 && ((Math.floor(x / 8) + Math.floor(y)) & 1)) lum -= 0.22;
        // Subtle horizontal plank seam line
        if (Math.abs(v - 0.48) < 0.04) lum = 0.10;
        return bayer(x, y) < clamp(lum, 0.06, 0.96) ? WHITE : BLACK;
      });
      // Crisp bright bevel edge highlight along front & left edges
      line(fl[0] + 1, fl[1], fr[0] - 1, fr[1], WHITE, 2);
      line(fl[0] + 1, fl[1] + 1, bl[0] + 1, bl[1] + 1, WHITE, 1);
      // Dark crisp rim contour dividing top surface from front apron
      line(fl[0], fl[1] + 2, fr[0], fr[1] + 2, BLACK, 1);
      line(fr[0], fr[1], br[0], br[1], BLACK, 2);
    }, BLACK, 2);
  }

  // Precompute Large (back-right) and Medium (middle) static wooden tables into `base`
  drawTable(54, 43, 60, 22, 16, 73, 6, 8, -0.1);
  drawTable(40, 67, 53, 19, 14, 54, 6, 7, 0.2);
  base.set(main);

  // Small front-left table smoothly glides forward-left and slides back under the nest!
  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    // Smooth ease-in-out pullout curve (frame 0 starts mid-glide showing crisp layered silhouette!)
    const pull = 0.5 - 0.5 * Math.cos(((t + 10) / 48) * Math.PI * 2);
    const sx = -Math.round(pull * 13);
    const sy = Math.round(pull * 10);

    main.set(base);
    // Cast subtle contact shadow line on the floor beneath the pulled-out legs
    const fx = 28 + sx, fy = 91 + sy;
    drawTable(fx, fy, 45, 16, 11, 34, 5, 7, 0.65);

    // Subtle crisp movement tick lines when sliding swiftly out or back
    const vel = Math.sin(((t + 10) / 48) * Math.PI * 2);
    if (Math.abs(vel) > 0.72) {
      const mx = fx - 5, my = fy + 26;
      for (let i = 0; i < 2; i++) {
        line(mx - i * 2, my + i * 7, mx + 4 - i * 2, my - 3 + i * 7, BLACK, 2);
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nesting_wooden_tables_mono;
},
function(){
const carbon_transfer_sheet_mono = (() => {
  // 青く複写するカーボン紙セット　12fps・48コマ
  const N = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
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
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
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
      else rect(Math.round(x - w / 2 + 0.5), Math.round(y - w / 2 + 0.5), w, w, c);
    }
  }
  function part(draw, edge = BLACK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(t, bx0 - t), xEnd = Math.min(N - 1 - t, bx1 + t);
    const yStart = Math.max(t, by0 - t), yEnd = Math.min(N - 1 - t, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6 && temp[(y + dy) * N + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy);
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, WHITE); px(cx, cy + i, WHITE); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, WHITE);
    }, BLACK, 1);
  }

  // Build static layered paper + carbon transfer sheet stack!
  // 1. Bottom cream backing sheet peeking at bottom-left
  part(() => {
    poly([[26, 86], [96, 88], [102, 134], [29, 132]], (x, y) => {
      const v = (y - 86) / 48;
      // Soft matte backing sheet shade
      return bayer(x, y) < 0.88 - v * 0.16 ? WHITE : BLACK;
    });
    // Tiny carbon-transferred preview squiggle peeking onto bottom backing sheet!
    line(48, 114, 62, 112, BLACK, 2);
    line(62, 112, 74, 118, BLACK, 2);
  }, BLACK, 3);

  // 2. Deep-blue glossy carbon transfer sheet sandwiched in the middle
  part(() => {
    poly([[35, 56], [122, 49], [134, 114], [46, 122]], (x, y) => {
      // Glossy dark carbon coating: dense diagonal cross-hatching + bright glossy slash!
      const slash = Math.abs((x - 95) * 0.65 + (y - 82) * 0.75);
      if (slash < 7) return bayer(x, y) < 0.84 ? WHITE : BLACK;
      if (slash < 13) return bayer(x, y) < 0.45 ? WHITE : BLACK;
      const hatch = ((x + y) % 3 === 0) || ((x - y) % 5 === 0);
      return (hatch || bayer(x, y) < 0.78) ? BLACK : WHITE;
    });
    // Slight bright white folded corner tip highlight at lower-right
    poly([[122, 102], [134, 114], [121, 115]], WHITE);
    line(122, 102, 121, 115, BLACK, 2);
  }, BLACK, 3);

  // 3. Top crisp snowy white lined writing paper sheet (tilted slightly!)
  part(() => {
    poly([[20, 34], [93, 25], [107, 94], [32, 103]], (x, y) => {
      // Clean snowy white paper with slight shadow along right edge
      const u = (x - 20) / 87;
      if (u > 0.88 && bayer(x, y) < 0.35) return BLACK;
      // Subtle ruled writing lines following paper tilt (-7.5 deg)
      const localY = (y - 34) + (x - 20) * 0.12;
      if (localY > 14 && Math.abs((localY % 11) - 5.5) < 0.65 && x > 28 && x < 98) {
        return ((x + y) & 1) ? BLACK : WHITE;
      }
      return WHITE;
    });
    // Crisp margin line parallel to left edge
    line(34, 34, 46, 100, (x, y) => (y % 2 === 0 ? BLACK : WHITE), 1);
    // Faint curl highlight along top edge
    line(22, 35, 92, 26, WHITE, 1);
  }, BLACK, 3);

  base.set(main);

  // Precompute wavy carbon trace curve written across the paper
  function tracePt(s) {
    // s in [0..1]
    const x = 44 + s * 36 + Math.sin(s * Math.PI * 2.5) * 4;
    const y = 51 + s * 22 - Math.cos(s * Math.PI * 2.5) * 6;
    return [x, y];
  }

  // Draw chunky hex wooden red pencil tilted diagonally toward (tx, ty)
  function drawPencil(tx, ty) {
    part(() => {
      // Unit vector pointing back up-right along pencil shaft
      const ux = 0.72, uy = -0.69;
      const nx = -uy, ny = ux;
      function pt(a, b) { return [tx + ux * a + nx * b, ty + uy * a + ny * b]; }

      // 1. Sharp wood-shaved cone + dark graphite tip at (0..18)
      poly([pt(0, 0), pt(18, -7), pt(18, 7)], (x, y) => {
        const d = Math.hypot(x - tx, y - ty);
        if (d < 6.5) return BLACK; // graphite tip!
        const side = (x - tx) * nx + (y - ty) * ny;
        return bayer(x, y) < (side < 0 ? 0.92 : 0.45) ? WHITE : BLACK;
      });
      // 2. Hexagonal lacquered red pencil barrel (18..64) with crisp 3-facet woodcut tones!
      poly([pt(18, -7), pt(64, -7), pt(64, -2.5), pt(18, -2.5)], WHITE); // lit upper facet
      poly([pt(18, -2.5), pt(64, -2.5), pt(64, 2.5), pt(18, 2.5)], (x, y) => {
        return bayer(x, y) < 0.46 ? WHITE : BLACK; // midtone center facet
      });
      poly([pt(18, 2.5), pt(64, 2.5), pt(64, 7), pt(18, 7)], (x, y) => {
        return ((x + y) % 3 === 0 || bayer(x, y) < 0.78) ? BLACK : WHITE; // dark lower facet
      });
      // Facet ridge lines
      const l1a = pt(18, -2.5), l1b = pt(64, -2.5);
      const l2a = pt(18, 2.5), l2b = pt(64, 2.5);
      line(l1a[0], l1a[1], l1b[0], l1b[1], BLACK, 1);
      line(l2a[0], l2a[1], l2b[0], l2b[1], BLACK, 1);
      // 3. Crimped silver metal ferrule collar (64..74)
      poly([pt(64, -7.2), pt(74, -7.2), pt(74, 7.2), pt(64, 7.2)], (x, y) => {
        const a = (x - tx) * ux + (y - ty) * uy;
        const b = (x - tx) * nx + (y - ty) * ny;
        if (Math.abs(a - 67) < 0.9 || Math.abs(a - 71) < 0.9) return BLACK;
        return b < 0 ? WHITE : (bayer(x, y) < 0.35 ? WHITE : BLACK);
      });
      // 4. Rounded rubber eraser tip (74..83)
      poly([pt(74, -6.8), pt(82, -5.5), pt(83, 0), pt(82, 5.5), pt(74, 6.8)], (x, y) => {
        const b = (x - tx) * nx + (y - ty) * ny;
        return bayer(x, y) < 0.78 - b * 0.05 ? WHITE : BLACK;
      });
    }, BLACK, 2);
  }

  return function(frame = 0) {
    const t = ((frame + 22) % 48 + 48) % 48;
    const progress = t < 38 ? t / 37 : 1 - (t - 38) / 10;
    const drawEnd = t < 38 ? progress : 1;

    main.set(base);

    // Draw bold carbon-inked line trailing smoothly behind the pencil tip!
    const steps = Math.max(2, Math.floor(drawEnd * 40));
    for (let i = 1; i <= steps; i++) {
      const a = tracePt((i - 1) / 40);
      const b = tracePt(i / 40);
      line(a[0], a[1], b[0], b[1], BLACK, 3);
      // Crisp carbon echo line peeking slightly shifted on bottom backing sheet
      if (a[1] > 56) line(a[0] + 6, a[1] + 44, b[0] + 6, b[1] + 44, (x, y) => ((x + y) & 1 ? BLACK : WHITE), 1);
    }

    // Pencil tip hovers gracefully along the trace curve
    const tip = tracePt(progress);
    const lift = t >= 38 ? Math.sin(((t - 38) / 10) * Math.PI) * -5 : 0;
    drawPencil(tip[0], tip[1] + lift);

    // Crisp sparkle star glinting at bottom-right carbon corner & tip
    const sp = Math.max(0, 1 - Math.abs(((t + 10) % 48) - 24) / 7);
    if (sp > 0.25) sparkle(108, 106, Math.round(sp * 7));

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return carbon_transfer_sheet_mono;
},
function(){
const enamel_bread_bin_box_mono = (() => {
  // 丸蓋が開くクリーム色のブレッド缶　12fps・48コマ
  const N = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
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
  function roundRect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i, 0, i - (w - 1 - r));
        const dy = Math.max(r - j, 0, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + 0.5) px(x + i, y + j, c);
      }
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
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
      else rect(Math.round(x - w / 2 + 0.5), Math.round(y - w / 2 + 0.5), w, w, c);
    }
  }
  function part(draw, edge = BLACK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(t, bx0 - t), xEnd = Math.min(N - 1 - t, bx1 + t);
    const yStart = Math.max(t, by0 - t), yEnd = Math.min(N - 1 - t, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6 && temp[(y + dy) * N + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Smooth open/close timing curve (closed -> glide open -> hold -> glide shut)
  function lidAmount(t) {
    if (t < 8) return 0;
    if (t < 20) {
      const f = (t - 8) / 12;
      return 0.5 - 0.5 * Math.cos(f * Math.PI);
    }
    if (t < 31) return 1;
    if (t < 43) {
      const f = (t - 31) / 12;
      return 0.5 + 0.5 * Math.cos(f * Math.PI);
    }
    return 0;
  }

  function render(t) {
    // Shift initial phase so frame 0 opens slightly, peeking crusty loaf inside!
    const open = lidAmount((t + 14) % 48);
    const liftPx = Math.round(open * 31); // roll-top lifts cleanly upward!

    // 1. Ground contact plinth shadow strip
    part(() => {
      oval(78, 127, 56, 7, (x, y) => bayer(x, y) < 0.72 ? BLACK : WHITE);
    }, BLACK, 1);

    // 2. Main rounded vintage cream enamel bread bin body (front + right side!)
    part(() => {
      // Side panel (right depth wall in slightly darker stippled enamel)
      poly([[112, 34], [129, 39], [134, 52], [134, 114], [116, 123], [112, 123]], (x, y) => {
        const u = (x - 112) / 22;
        const v = (y - 34) / 89;
        let lum = 0.58 - u * 0.22 - v * 0.16;
        // Side recessed carry grip groove
        if (x > 118 && x < 129 && y > 68 && y < 78) lum = 0.16;
        return bayer(x, y) < clamp(lum, 0.08, 0.85) ? WHITE : BLACK;
      });
      // Main rounded upper enamel hood & outer shell
      roundRect(22, 30, 96, 94, 18, (x, y) => {
        const u = (x - 22) / 96;
        const v = (y - 30) / 94;
        // Snowy enamel crown with crisp curved highlight + subtle bottom rim bevel
        let lum = 0.94 - v * 0.16 - u * 0.08;
        if (v < 0.16 && u > 0.08 && u < 0.82) lum = 0.99; // clean enamel sheen
        if (v > 0.86) lum = 0.58; // lower plinth lip
        return bayer(x, y) < clamp(lum, 0.15, 0.99) ? WHITE : BLACK;
      });
      // Subtle molded bottom foot rim base band
      roundRect(20, 117, 114, 9, 3, (x, y) => {
        const v = (y - 117) / 9;
        return bayer(x, y) < (v < 0.35 ? 0.72 : 0.24) ? WHITE : BLACK;
      });
      // Dark rounded interior bread chamber opening behind roll-top door!
      roundRect(29, 55, 82, 58, 8, (x, y) => {
        const hatch = ((x + y) % 3 === 0);
        return (hatch || bayer(x, y) < 0.86) ? BLACK : WHITE;
      });
      // Warm crusty loaf of artisan bread resting inside the dark chamber!
      oval(70, 102, 31, 17, (x, y) => {
        const u = (x - 70) / 31;
        const v = (y - 102) / 17;
        // Crisp crust scoring slashes across loaf top
        const score = Math.abs(((u * 3.5 + v * 1.1) % 1) - 0.5) < 0.11 && v < -0.15;
        if (score) return WHITE;
        return bayer(x, y) < 0.62 - v * 0.35 - u * 0.18 ? WHITE : BLACK;
      });
      // Side recessed front edge separator lip
      line(115, 35, 115, 121, BLACK, 2);
      // Small retro horizontal enamel trim accent band on upper brow
      rect(30, 44, 80, 5, (x, y) => bayer(x, y) < 0.32 ? WHITE : BLACK);
      rect(30, 45, 80, 2, WHITE);
    }, BLACK, 3);

    // 3. Sliding curved roll-top front door + glossy round dark knob!
    const doorTop = 53 - liftPx;
    const doorBot = 113 - liftPx;
    const visTop = Math.max(33, doorTop);
    part(() => {
      // Curved ribbed front enamel roll-top flap
      roundRect(28, visTop, 84, doorBot - visTop, 6, (x, y) => {
        const u = (x - 28) / 84;
        const v = (y - visTop) / Math.max(1, doorBot - visTop);
        let lum = 0.90 - v * 0.18 - Math.abs(u - 0.32) * 0.12;
        // Subtle horizontal embossed enamel slat lines
        if (y % 11 === 0 && y < doorBot - 10) lum -= 0.18;
        // Crisp specular horizontal band across mid-door
        if (y > doorBot - 35 && y < doorBot - 22 && u > 0.10 && u < 0.85) {
          lum = 0.97;
        }
        // Decorative dark vintage badge plate near upper front
        if (y > doorBot - 34 && y < doorBot - 25 && x > 56 && x < 84) {
          lum = 0.28;
          if (y === doorBot - 30 && x > 60 && x < 80 && (x % 3 !== 0)) lum = 0.98;
        }
        // Dark bottom grip flange edge
        if (y > doorBot - 6) lum = 0.36;
        return bayer(x, y) < clamp(lum, 0.12, 0.99) ? WHITE : BLACK;
      });
      // Crisp white bottom door lip highlight
      line(31, doorBot - 7, 109, doorBot - 7, WHITE, 1);

      // Glossy round front knob handle (dark stippled ball with crisp specular dot!)
      const kx = 70, ky = doorBot - 11;
      oval(kx + 2, ky + 3, 10, 9, (x, y) => bayer(x, y) < 0.55 ? BLACK : WHITE); // shadow cast below knob
      oval(kx, ky, 10, 10, (x, y) => {
        const u = (x - kx) / 10;
        const v = (y - ky) / 10;
        if (Math.hypot(u + 0.34, v + 0.36) < 0.34) return WHITE; // glossy enamel dot!
        return bayer(x, y) < 0.32 - u * 0.22 - v * 0.24 ? WHITE : BLACK;
      });
    }, BLACK, 3);

    // Subtle rising warm aroma curl wisps peeking out when lid is open!
    if (open > 0.55) {
      for (let i = 0; i < 2; i++) {
        const wx = 56 + i * 24;
        const wy = 92 - ((t + i * 6) % 14);
        line(wx, wy + 5, wx + 2, wy + 2, WHITE, 2);
        line(wx + 2, wy + 2, wx - 1, wy - 2, WHITE, 2);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return enamel_bread_bin_box_mono;
},
function(){
const convex_lens_ray_focus_mono = (() => {
  // 光を集める凸レンズ光路実験　12fps・48コマ
  const N = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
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
  function roundRect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i, 0, i - (w - 1 - r));
        const dy = Math.max(r - j, 0, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + 0.5) px(x + i, y + j, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - w / 2 + 0.5), Math.round(y - w / 2 + 0.5), w, w, c);
    }
  }
  function part(draw, edge = BLACK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(t, bx0 - t), xEnd = Math.min(N - 1 - t, bx1 + t);
    const yStart = Math.max(t, by0 - t), yEnd = Math.min(N - 1 - t, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6 && temp[(y + dy) * N + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy);
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, WHITE); px(cx, cy + i, WHITE); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, WHITE);
      // Crisp diagonal rays at peak focus flare
      const d = Math.round(r * 0.55);
      for (let i = -d; i <= d; i++) { px(cx + i, cy + i, WHITE); px(cx + i, cy - i, WHITE); }
    }, BLACK, 2);
  }

  // Static optical bench, lens holder clamp, and crisp glass biconvex lens!
  const lensX = 68;
  const lensY = 69;
  const focusX = 128;
  const focusY = 69;

  // 1. Sturdy dark optical bench rail & vertical clamp stand
  part(() => {
    // Long optical bench track base
    roundRect(18, 123, 120, 11, 2, (x, y) => {
      const v = (y - 123) / 11;
      if (v < 0.28) return WHITE; // crisp metallic top rail highlight
      // Subtle ruler graduation notches along bench rail!
      if (v > 0.35 && v < 0.58 && (x % 8 === 0)) return WHITE;
      return bayer(x, y) < 0.30 ? WHITE : BLACK;
    });
    // Left & right raised end bumper stops
    roundRect(18, 117, 9, 17, 2, (x, y) => x < 21 ? WHITE : BLACK);
    roundRect(126, 114, 12, 20, 2, (x, y) => {
      const v = (y - 114) / 20;
      if (x < 130 && v < 0.7) return WHITE;
      return bayer(x, y) < 0.35 ? WHITE : BLACK;
    });
    // Target screen post tip right below focus point
    rect(129, 86, 5, 30, (x, y) => x < 131 ? WHITE : BLACK);
    // Central lens holder collar post rising to cradle lens
    rect(lensX - 5, 112, 10, 14, (x, y) => x < lensX ? WHITE : BLACK);
    roundRect(lensX - 11, 108, 22, 8, 2, (x, y) => y < 111 ? WHITE : BLACK);
  }, BLACK, 2);

  // 2. Crisp biconvex glass lens centered at (68, 69)
  part(() => {
    const lensH = 44; // half-height
    const halfW = 13; // max half-thickness
    for (let y = lensY - lensH; y <= lensY + lensH; y++) {
      const v = (y - lensY) / lensH;
      const w = halfW * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.round(lensX - w); x <= Math.round(lensX + w); x++) {
        const u = w > 0.5 ? (x - lensX) / w : 0;
        let lum = 0.88;
        // Crisp glass refraction rim shadows & diagonal hatch reflections
        if (Math.abs(u) > 0.82) lum = 0.16;
        else if (u < -0.35 && u > -0.68 && Math.abs(v) < 0.85) lum = 0.99; // clean vertical white glint!
        else if (u > 0.20 && u < 0.60) {
          // Subtle glass tone shading on far right curve
          lum = ((x + y) % 4 === 0) ? 0.12 : 0.68;
        } else if (Math.abs((y + x * 0.8) % 15) < 1.5 && Math.abs(u) < 0.6) {
          lum = 0.42; // delicate engraved glass reflection line
        }
        px(x, y, bayer(x, y) < lum ? WHITE : BLACK);
      }
    }
    // Small top brass lens pin cap
    roundRect(lensX - 4, 21, 8, 6, 2, (x, y) => x < lensX ? WHITE : BLACK);
  }, BLACK, 3);

  base.set(main);

  // Optical ray paths: three parallel horizontal beams entering left, refracting cleanly to (128, 69)!
  const rayYs = [42, 69, 96];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const pulseShift = (t / 48) * 18;
    main.set(base);

    // Draw bold crisp 1-bit rays with bright white cores + traveling energy pulses!
    for (const ry of rayYs) {
      part(() => {
        // Incoming horizontal beam x: 18 -> lensX
        line(19, ry, lensX, ry, (x, y) => {
          const dash = ((x - pulseShift) % 18 + 18) % 18;
          return dash < 11 ? WHITE : (bayer(x, y) < 0.6 ? WHITE : BLACK);
        }, 4);
        // Converging refracted beam lensX -> focus point (128, 69)
        line(lensX, ry, focusX, focusY, (x, y) => {
          const dash = ((x - pulseShift) % 18 + 18) % 18;
          return dash < 11 ? WHITE : (bayer(x, y) < 0.6 ? WHITE : BLACK);
        }, 4);
      }, BLACK, 2);

      // Tiny crisp light arrowhead indicator entering from left
      const ax = 22 + ((t * 1.4) % 34);
      part(() => {
        line(ax - 3, ry - 3, ax, ry, WHITE, 2);
        line(ax - 3, ry + 3, ax, ry, WHITE, 2);
      }, BLACK, 1);
    }

    // Crisp pulsing concentric focal ring & brilliant 4-point starburst at right focus!
    const flare = 0.72 + 0.28 * Math.sin((t / 48) * Math.PI * 4);
    sparkle(focusX, focusY, Math.round(12 * flare));

    // Tiny subtle inner optical axis hairline through center
    if ((t & 3) < 2) {
      px(lensX, lensY, WHITE);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return convex_lens_ray_focus_mono;
},
function(){
const iced_plum_syrup_water_mono = (() => {
  // 青梅が一粒沈む冷たい梅ジュース　12fps・48コマ
  const N = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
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
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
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
      else rect(Math.round(x - w / 2 + 0.5), Math.round(y - w / 2 + 0.5), w, w, c);
    }
  }
  function part(draw, edge = BLACK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(t, bx0 - t), xEnd = Math.min(N - 1 - t, bx1 + t);
    const yStart = Math.max(t, by0 - t), yEnd = Math.min(N - 1 - t, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6 && temp[(y + dy) * N + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy);
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, WHITE); px(cx, cy + i, WHITE); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, WHITE);
    }, BLACK, 1);
  }

  function glassHalfW(y) {
    const f = clamp((y - 20) / (135 - 20), 0, 1);
    return 39 - f * 10; // tapers smoothly from 78px wide rim to 58px base
  }

  function drawIceCube(cx, cy, size, tilt) {
    const c = Math.cos(tilt), s = Math.sin(tilt);
    function r(lx, ly) { return [cx + lx * c - ly * s, cy + lx * s + ly * c]; }
    part(() => {
      poly([r(-size, -size * 0.72), r(size, -size * 0.72), r(size, size * 0.72), r(-size, size * 0.72)], (x, y) => {
        const dx = (x - cx) * c + (y - cy) * s;
        const dy = -(x - cx) * s + (y - cy) * c;
        if (dy < -size * 0.25) return WHITE; // icy bright top plane
        if (dx < -size * 0.25) return WHITE; // bright left corner refraction
        return bayer(x, y) < 0.70 ? WHITE : BLACK;
      });
      // Crisp diagonal icy specular corner edge
      const p1 = r(-size * 0.7, -size * 0.5), p2 = r(size * 0.5, -size * 0.5);
      const p3 = r(-size * 0.5, size * 0.5);
      line(p1[0], p1[1], p2[0], p2[1], BLACK, 1);
      line(p1[0], p1[1], p3[0], p3[1], BLACK, 1);
    }, BLACK, 2);
  }

  function render(t) {
    const ang = (t / 48) * Math.PI * 2;
    const gleamX = 48 + ((t / 48) * 60);

    // 1. Main cut-glass tumbler silhouette + amber syrup liquid + sunken green plum + Kiriko facets!
    part(() => {
      const cx = 78;
      // Outer glass body wall
      for (let y = 19; y <= 135; y++) {
        const hw = glassHalfW(y);
        const curveDip = Math.sqrt(Math.max(0, 1)) * 0;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          // Curved bottom bevel rounding
          if (y > 128 && Math.abs(u) > 1 - (y - 128) * 0.04) continue;
          // Top open rim interior concavity
          const rimY = 20 + Math.sqrt(Math.max(0, 1 - u * u)) * 8;
          const backRimY = 20 - Math.sqrt(Math.max(0, 1 - u * u)) * 7;
          if (y < backRimY) continue;

          // Region separation inside tumbler:
          const innerHW = hw - 4.5;
          const isGlassWall = Math.abs(x - cx) > innerHW;
          const isFoot = y > 121;
          const liquidY = 47 + Math.sin(ang + u * 2.2) * 1.6;
          const isLiquid = !isGlassWall && !isFoot && y >= liquidY;

          if (isFoot) {
            // Heavy solid cut-glass base with dramatic internal prism reflections!
            const facet = Math.sin(u * 10) > 0.35;
            const lum = (y > 130) ? 0.14 : (y < 124 ? 0.94 : (facet ? 0.92 : 0.30));
            px(x, y, bayer(x, y) < lum ? WHITE : BLACK);
          } else if (isGlassWall) {
            // Thick crisp vertical glass walls catching pure white rim highlights!
            let lum = Math.abs(u) > 0.94 ? 0.15 : (u < 0 ? 0.95 : 0.56);
            if (u < -0.78 && u > -0.92) lum = 0.99;
            if (u > 0.78 && u < 0.89 && y > 30) lum = 0.96;
            px(x, y, bayer(x, y) < lum ? WHITE : BLACK);
          } else if (isLiquid) {
            // Amber plum syrup liquid (rich midtone stipple gradient!)
            const vLiq = clamp((y - liquidY) / (121 - liquidY), 0, 1);
            let lum = 0.74 - vLiq * 0.32 - Math.abs(u) * 0.14;

            // Sunken glossy round green plum (ume) resting inside liquid near bottom!
            const pxDist = Math.hypot((x - 78) / 14.5, (y - 103) / 13.5);
            if (pxDist <= 1.0) {
              const pu = (x - 78) / 14.5, pv = (y - 103) / 13.5;
              // Deep dark olive-green stippled plum with bright curved glossy specular!
              if (Math.hypot(pu + 0.36, pv + 0.34) < 0.30) lum = 0.99;
              else if (Math.hypot(pu - 0.15, pv + 0.52) < 0.16) lum = 0.08; // stem dimple
              else lum = 0.38 - pu * 0.22 - pv * 0.26;
              if (pxDist > 0.88) lum = 0.06; // crisp inner edge contour around plum
            }

            // Crisp Kiriko diamond cross-hatch crystal facet cuts along lower half of glass!
            if (y > 76 && y < 121) {
              const c1 = Math.abs(((x - cx) * 0.85 + (y - 98) * 0.85) % 14 - 7);
              const c2 = Math.abs(((x - cx) * 0.85 - (y - 98) * 0.85) % 14 - 7);
              // Bright V-grooves carved deeply into glass catch pure white & crisp ink lines!
              if (c1 < 1.0 || c2 < 1.0) lum = 0.98;
              else if (c1 < 2.1 || c2 < 2.1) lum = 0.12;
            }

            // Crisp sweeping glass refraction gleam running across front curve
            if (Math.abs(x - gleamX) < 3.5 && ((x + y) & 1) === 0 && pxDist > 1.05) {
              lum = 0.98;
            }

            px(x, y, bayer(x, y) < clamp(lum, 0.04, 0.99) ? WHITE : BLACK);
          } else {
            // Empty upper clear glass throat above syrup meniscus
            let lum = 0.95;
            if (Math.abs(u) > 0.72) lum = 0.68;
            if (y < rimY + 2 && y > backRimY) lum = 0.92;
            // Subtle crisp diagonal glass sheen line
            if (Math.abs((x - cx) + 21) < 3 && y > 26 && y < 52) lum = 0.99;
            px(x, y, bayer(x, y) < lum ? WHITE : BLACK);
          }
        }
      }
      // Crisp bright oval glass rim opening lip & wavy syrup meniscus line
      for (let x = 40; x <= 116; x++) {
        const u = (x - 78) / 38;
        if (Math.abs(u) <= 1) {
          const d = Math.sqrt(1 - u * u) * 7.5;
          px(x, Math.round(20 - d), BLACK);
          px(x, Math.round(20 + d), BLACK);
          px(x, Math.round(20 + d + 1.5), WHITE);
        }
      }
      for (let x = 47; x <= 109; x++) {
        const u = (x - 78) / 31;
        const my = Math.round(47 + Math.sin(ang + u * 2.2) * 1.6 + Math.sqrt(Math.max(0, 1 - u * u)) * 3.0);
        px(x, my, BLACK);
        px(x, my - 1, WHITE);
      }
      // Sharp vertical outer rim specular slash on left side
      line(46, 30, 51, 114, WHITE, 3);
      line(49, 30, 54, 114, (x, y) => (y % 3 === 0 ? BLACK : WHITE), 1);
    }, BLACK, 3);

    // 2. Two bobbing translucent ice cubes floating gently on the amber surface!
    const bob1 = Math.sin(ang) * 2.5;
    const bob2 = Math.cos(ang + 0.6) * 2.2;
    drawIceCube(65, 51 + bob1, 9.5, -0.18 + Math.sin(ang) * 0.08);
    drawIceCube(92, 56 + bob2, 8.5, 0.22 - Math.cos(ang) * 0.08);

    // 3. Delicate rising syrup bubbles drifting upward from bottom plum
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % 48) / 48;
      const bx = 66 + (i * 11) % 26 + Math.sin(p * Math.PI * 2 + i) * 3;
      const by = 104 - p * 48;
      if (by > 56 && by < 106) {
        oval(bx, by, 2, 2, BLACK);
        px(bx, by, WHITE);
      }
    }

    // 4. Crisp sparkling star highlights on Kiriko facets & upper rim!
    const sp1 = Math.max(0, 1 - Math.abs(((t + 4) % 48) - 14) / 7);
    if (sp1 > 0.25) sparkle(57, 94, Math.round(sp1 * 7));
    const sp2 = Math.max(0, 1 - Math.abs(((t + 26) % 48) - 14) / 7);
    if (sp2 > 0.25) sparkle(102, 34, Math.round(sp2 * 6));
  }

  return function(frame = 0) {
    main.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_plum_syrup_water_mono;
},
function(){
const electric_tea_kettle_brew_mono = (() => {
  // 茶こし内蔵のガラス電気ティー器　12fps・48コマ
  const N = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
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
  function roundRect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i, 0, i - (w - 1 - r));
        const dy = Math.max(r - j, 0, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + 0.5) px(x + i, y + j, c);
      }
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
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
      else rect(Math.round(x - w / 2 + 0.5), Math.round(y - w / 2 + 0.5), w, w, c);
    }
  }
  function part(draw, edge = BLACK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(t, bx0 - t), xEnd = Math.min(N - 1 - t, bx1 + t);
    const yStart = Math.max(t, by0 - t), yEnd = Math.min(N - 1 - t, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6 && temp[(y + dy) * N + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(t) {
    const ang = (t / 48) * Math.PI * 2;
    const cx = 75, cy = 83;

    // 1. Small billowing white steam puffs curling up out of the pouring spout
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 16) % 48) / 48;
      const sx = 31 - Math.sin(p * Math.PI * 2 + i) * 3;
      const sy = 44 - p * 25;
      const sr = 3.2 + Math.sin(p * Math.PI) * 4.5;
      if (sr > 2.2) {
        part(() => {
          oval(sx, sy, sr, sr * 0.85, (x, y) => {
            const v = (y - sy) / (sr * 0.85);
            return v > 0.35 ? (bayer(x, y) < 0.48 - p * 0.2 ? WHITE : BLACK) : WHITE;
          });
        }, BLACK, 2);
      }
    }

    // 2. Curved black ergonomic kettle handle on the RIGHT
    part(() => {
      // Smooth curved outer grip arc
      for (let a = -0.95; a <= 1.05; a += 0.04) {
        const hx = cx + 29 + Math.cos(a) * 28;
        const hy = cy - 1 + Math.sin(a) * 29;
        oval(hx, hy, 6.2, 6.2, (x, y) => {
          const u = (x - hx) / 6.2;
          if (u > 0.25 && Math.abs(a) < 0.7) return bayer(x, y) < 0.65 ? WHITE : BLACK; // crisp rim sheen
          return bayer(x, y) < 0.20 ? WHITE : BLACK;
        });
      }
      // Upper & lower handle mounting collars gripping the glass body
      roundRect(102, 54, 15, 11, 2, (x, y) => y < 58 ? WHITE : BLACK);
      roundRect(100, 102, 16, 10, 2, (x, y) => y < 105 ? WHITE : BLACK);
    }, BLACK, 3);

    // 3. Short pouring glass spout on upper-LEFT
    part(() => {
      poly([[29, 53], [48, 56], [48, 72], [35, 65]], (x, y) => {
        const v = (y - 53) / 18;
        return v < 0.35 ? WHITE : (bayer(x, y) < 0.66 ? WHITE : BLACK);
      });
      line(31, 56, 46, 59, WHITE, 2);
    }, BLACK, 2);

    // 4. Rounded dark electric heating base pedestal + glowing power indicator!
    part(() => {
      // Power base platform
      roundRect(41, 116, 68, 17, 6, (x, y) => {
        const u = (x - 75) / 34;
        const v = (y - 116) / 17;
        let lum = 0.26 - u * 0.14 - v * 0.18;
        if (v < 0.24) lum = 0.78; // crisp chrome base rim
        return bayer(x, y) < clamp(lum, 0.05, 0.90) ? WHITE : BLACK;
      });
      // Small gleaming power indicator LED on right-front base
      oval(96, 126, 3.2, 2.5, (t & 15) < 12 ? WHITE : BLACK);
      // Center brushed metallic trim collar directly beneath glass pot
      roundRect(43, 113, 64, 6, 2, (x, y) => {
        const u = (x - 75) / 32;
        return bayer(x, y) < (u < -0.2 ? 0.95 : u < 0.3 ? 0.45 : 0.22) ? WHITE : BLACK;
      });
    }, BLACK, 3);

    // 5. Clear bulbous glass kettle pot filled with amber brewed tea + PERFORATED MESH INFUSER!
    part(() => {
      const rx = 36, ry = 33;
      for (let y = 50; y <= 115; y++) {
        const dy = (y - cy) / ry;
        const hw = y < 56 ? 25 + (y - 50) * 1.1 : rx * Math.sqrt(Math.max(0, 1 - dy * dy * 0.85));
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          const teaLevel = 62 + Math.sin(ang * 2 + u * 2.5) * 1.2;
          const isGlassRim = Math.abs(x - cx) > hw - 3.6;

          // Center vertical stainless steel perforated infuser basket!
          const inInfuser = Math.abs(x - cx) <= 10.5 && y >= 50 && y <= 105;

          if (isGlassRim) {
            let lum = u < 0 ? 0.96 : 0.48;
            if (Math.abs(u) > 0.94) lum = 0.14;
            px(x, y, bayer(x, y) < lum ? WHITE : BLACK);
          } else if (inInfuser) {
            // Solid steel top/bottom caps on infuser cylinder
            if (y < 55 || y > 100) {
              const iu = (x - cx) / 10.5;
              px(x, y, bayer(x, y) < (iu < -0.2 ? 0.95 : 0.26) ? WHITE : BLACK);
            } else {
              // Crisp 1-bit perforated mesh dot-grid holes showing dark tea behind!
              const hx = (x - cx + 12) % 4;
              const hy = (y - 55) % 4;
              const isHole = (hx === 1 || hx === 2) && (hy === 1 || hy === 2);
              const iu = (x - cx) / 10.5;
              if (isHole) {
                px(x, y, bayer(x, y) < 0.30 ? WHITE : BLACK); // dark tea inside holes!
              } else {
                // Bright metallic perforated wire lattice!
                px(x, y, bayer(x, y) < (iu < 0.15 ? 0.96 : 0.56) ? WHITE : BLACK);
              }
            }
          } else if (y >= teaLevel) {
            // Amber brewed tea surrounding infuser basket (rich midtone Bayer gradient!)
            const vTea = clamp((y - teaLevel) / (115 - teaLevel), 0, 1);
            let lum = 0.68 - vTea * 0.26 - Math.abs(u) * 0.12;
            // Curved bright white glass reflection arc along left flank!
            if (u > -0.78 && u < -0.56 && y > 62 && y < 104) lum = 0.98;
            // Thin vertical shadow beside infuser cylinder wall
            if (Math.abs(Math.abs(x - cx) - 12.5) < 1.5) lum = 0.22;
            px(x, y, bayer(x, y) < clamp(lum, 0.05, 0.98) ? WHITE : BLACK);
          } else {
            // Clear upper glass shoulder above tea level
            let lum = 0.94;
            if (Math.abs(u) > 0.72) lum = 0.68;
            px(x, y, bayer(x, y) < lum ? WHITE : BLACK);
          }
        }
      }

      // Crisp wavy meniscus line across tea surface (split cleanly around central infuser!)
      for (let x = 44; x <= 106; x++) {
        if (Math.abs(x - cx) <= 11) continue;
        const u = (x - cx) / 36;
        const my = Math.round(62 + Math.sin(ang * 2 + u * 2.5) * 1.2);
        px(x, my, BLACK);
        px(x, my - 1, WHITE);
      }

      // Dancing tea leaf flecks & rising boiling bubbles inside the amber tea!
      for (let i = 0; i < 6; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const p = ((t + i * 8) % 48) / 48;
        const bx = cx + side * (16 + Math.sin(p * Math.PI * 2 + i) * 6);
        const by = 111 - p * 44;
        if (by > 66 && by < 112) {
          // Tiny boiling white bubble with dark rim
          oval(bx, by, 2, 2, BLACK);
          px(bx, by, WHITE);
        }
      }
      for (let i = 0; i < 4; i++) {
        const side = i < 2 ? -1 : 1;
        const ph = ang + i * 1.57;
        const lx = cx + side * (19 + Math.cos(ph) * 6);
        const ly = 86 + Math.sin(ph) * 12;
        if (Math.abs(lx - cx) > 13 && Math.abs(lx - cx) < 31) {
          line(lx - 2, ly, lx + 2, ly + (i % 2 ? 1 : -1), BLACK, 2);
        }
      }
    }, BLACK, 3);

    // 6. Dark domed lid & rounded top knob sealing kettle
    part(() => {
      // Main lid flange rim
      roundRect(47, 46, 56, 8, 3, (x, y) => {
        const u = (x - 75) / 28;
        return bayer(x, y) < (u < -0.15 ? 0.72 : 0.22) ? WHITE : BLACK;
      });
      // Domed upper cap
      oval(75, 45, 22, 6, (x, y) => {
        const u = (x - 75) / 22;
        return bayer(x, y) < 0.34 - u * 0.20 ? WHITE : BLACK;
      });
      // Top handle knob
      roundRect(68, 33, 14, 9, 4, (x, y) => {
        const u = (x - 75) / 7;
        const v = (y - 33) / 9;
        return (u < 0.1 && v < 0.45) ? WHITE : (bayer(x, y) < 0.25 ? WHITE : BLACK);
      });
    }, BLACK, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_tea_kettle_brew_mono;
},
function(){
const moss_temple_rain_garden_mono = (() => {
  // 雨に濡れる苔庭と小さな濡れ縁　12fps・36コマ
  const N = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0=empty, 1=white, 2=black
  const insideVig = new Uint8Array(N * N); // 1 when inside rounded vignette frame

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Rounded-rectangle vignette bounds: x=11..144, y=11..144 -> 134x134 (85.9%, margin 11px!)
  const X0 = 11, Y0 = 11, X1 = 144, Y1 = 144, R = 18;
  function vigSDF(x, y) {
    const cx = clamp(x, X0 + R, X1 - R);
    const cy = clamp(y, Y0 + R, Y1 - R);
    const dIn = Math.hypot(x - cx, y - cy) - R;
    return dIn;
  }

  // Bamboo trunks in background
  const bamboos = [
    { x: 24, w: 6, lum: 0.34 },
    { x: 40, w: 8, lum: 0.24 },
    { x: 64, w: 7, lum: 0.32 },
    { x: 87, w: 9, lum: 0.20 },
    { x: 109, w: 6, lum: 0.30 },
    { x: 132, w: 8, lum: 0.22 }
  ];

  // Stepping stones nestled across the mossy mounds
  const stones = [
    { cx: 52, cy: 105, rx: 14, ry: 7.5 },
    { cx: 88, cy: 96, rx: 15, ry: 7.5 },
    { cx: 66, cy: 84, rx: 11, ry: 5.5 }
  ];

  // Precompute complete static Japanese moss garden vignette into `base`!
  for (let y = Y0 - 1; y <= Y1 + 1; y++) {
    for (let x = X0 - 1; x <= X1 + 1; x++) {
      const idx = y * N + x;
      const sdf = vigSDF(x, y);
      if (sdf > 0) continue; // transparent outside rounded-rect frame!

      // Crisp bold 3px woodcut border frame with thin inner white hairline
      if (sdf > -3.0) { base[idx] = 2; continue; }
      if (sdf > -4.3) { base[idx] = 1; continue; }

      insideVig[idx] = 1;

      // 1. Slatted dark wooden engawa veranda along bottom-right corner!
      const verandaLine = 114 - (x - 42) * 0.14;
      if (y > verandaLine + 12 && x > 14 && y > 116) {
        // Horizontal wooden planks receding subtly with wet sheen!
        const pIdx = Math.floor((y - 116) / 6);
        const pFrac = (y - 116) % 6;
        if (pFrac === 0) { base[idx] = 2; continue; }
        const sheen = Math.abs(x - 74) < 28 && pIdx < 2;
        const grain = ((x + pIdx * 11) % 13 === 0);
        const lum = sheen ? 0.56 : (0.28 - pIdx * 0.05);
        base[idx] = (grain || bayer(x, y) > lum) ? 2 : 1;
        continue;
      }
      // Veranda front stone skirt lip
      if (y >= 113 && y <= 116 && x > 14) {
        base[idx] = (y === 113 || y === 116) ? 2 : 1;
        continue;
      }

      // 2. Soft lush rolling moss mounds (mid-to-foreground)
      const hill1 = 76 + Math.sin((x - 12) * 0.055) * 9 - Math.cos(x * 0.025) * 5;
      const hill2 = 91 + Math.cos((x - 30) * 0.068) * 7;
      if (y >= hill1) {
        let onStone = false;
        for (const s of stones) {
          const dx = (x - s.cx) / s.rx, dy = (y - s.cy) / s.ry;
          const d = dx * dx + dy * dy;
          if (d <= 1.0) {
            // Wet dark stepping stone with crisp bright top rain-sheen!
            if (d > 0.80) base[idx] = 2;
            else {
              const lum = dy < -0.15 ? 0.72 : (dy < 0.25 ? 0.44 : 0.20);
              base[idx] = bayer(x, y) < lum ? 1 : 2;
            }
            onStone = true;
            break;
          }
        }
        if (onStone) continue;

        // Lush rich moss mound Bayer stippling with bright upper ridges & dark valley crevices!
        const isFrontMound = y >= hill2;
        const localTop = isFrontMound ? hill2 : hill1;
        const depth = clamp((y - localTop) / 24, 0, 1);
        let lum = (isFrontMound ? 0.62 : 0.48) - depth * 0.30;
        // Crisp sunlit moss crest rim along each rolling hill ridge
        if (y < localTop + 3.0) lum = 0.82;
        // Dark valley separator contour line
        if (Math.abs(y - hill2) < 1.2) lum = 0.06;
        // Fine engraved moss tuft dashes
        if (hash2(x >> 1, y >> 1) > 0.84 && (x & 1) === 0) lum += 0.25;
        if (hash2(x >> 1, (y + 11) >> 1) < 0.14 && (y & 1) === 1) lum -= 0.24;

        base[idx] = bayer(x, y) < clamp(lum, 0.06, 0.90) ? 1 : 2;
        continue;
      }

      // 3. Misty rainy temple garden backdrop + dark vertical bamboo trunks
      let lum = 0.22 + clamp((y - 16) / 60, 0, 1) * 0.24; // moody rainy mist lighter near ground
      for (const b of bamboos) {
        if (Math.abs(x - b.x) <= b.w / 2) {
          const u = (x - b.x) / (b.w / 2);
          const isNode = Math.abs((y + b.x * 2) % 24) < 1.5;
          lum = isNode ? 0.82 : (u < -0.25 ? b.lum + 0.38 : b.lum * 0.6);
          if (Math.abs(u) > 0.82) lum = 0.06;
          break;
        }
      }
      // Subtle diagonal bamboo leaves silhouette in upper corners
      const leaf1 = Math.abs((x - 32) * 0.5 + (y - 30) * 1.1) < 3.5 && x > 18 && x < 54 && y < 44;
      const leaf2 = Math.abs((x - 102) * 0.5 - (y - 26) * 1.0) < 3.0 && x > 80 && x < 126 && y < 40;
      if (leaf1 || leaf2) lum = 0.06;

      base[idx] = bayer(x, y) < clamp(lum, 0.04, 0.92) ? 1 : 2;
    }
  }

  // Stamp traditional glowing Japanese stone lantern (Yukimi/Kasuga toro) on the right mid-ground!
  function plotBase(x, y, val) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= X0 + 4 && xi <= X1 - 4 && yi >= Y0 + 4 && yi <= Y1 - 4) base[yi * N + xi] = val;
  }
  const lx = 116, ly = 64;
  // Stone lantern pedestal column
  for (let y = ly + 6; y <= ly + 26; y++) {
    for (let x = lx - 4; x <= lx + 4; x++) {
      plotBase(x, y, (x === lx - 4 || x === lx + 4) ? 2 : (x < lx ? 1 : 2));
    }
  }
  // Firebox glowing warmly with bright pure white aperture!
  for (let y = ly - 5; y <= ly + 6; y++) {
    for (let x = lx - 6; x <= lx + 6; x++) {
      const isWin = Math.abs(x - lx) <= 3 && Math.abs(y - ly) <= 3;
      if (isWin) plotBase(x, y, 1);
      else plotBase(x, y, (Math.abs(x - lx) === 6 || y === ly - 5 || y === ly + 6) ? 2 : (bayer(x, y) < 0.45 ? 1 : 2));
    }
  }
  // Curved wide stone pagoda lantern roof (crisp dark eaves contrasting with glowing firebox!)
  for (let dy = -7; dy <= 0; dy++) {
    const ry = ly - 5 + dy;
    const hw = 4 + (dy + 7) * 1.4;
    for (let x = Math.round(lx - hw); x <= Math.round(lx + hw); x++) {
      plotBase(x, ry, (dy === -7 || dy === 0 || Math.abs(x - lx) >= hw - 1) ? 2 : (x < lx && bayer(x, ry) < 0.45 ? 1 : 2));
    }
  }
  // Soft stippled white light halo radiating subtly around the lantern glow!
  for (let y = ly - 14; y <= ly + 14; y++) {
    for (let x = lx - 14; x <= lx + 14; x++) {
      const d = Math.hypot(x - lx, y - ly);
      if (d > 6.5 && d < 14 && ((x + y) & 1) === 0 && bayer(x, y) < (14 - d) / 14 * 0.72) {
        if (base[y * N + x] === 2) plotBase(x, y, 1);
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= X0 && xi <= X1 && yi >= Y0 && yi <= Y1 && insideVig[yi * N + xi]) {
      out[yi * N + xi] = col;
    }
  }

  // Deterministic falling rain streaks
  const drops = [];
  for (let i = 0; i < 34; i++) {
    drops.push({
      x0: 14 + (i * 37) % 128,
      y0: 14 + (i * 53) % 116,
      len: 9 + (i % 4) * 3,
      speed: 2 + (i % 2)
    });
  }
  const ripples = [
    { cx: 52, cy: 105, lag: 0 },
    { cx: 88, cy: 96, lag: 9 },
    { cx: 66, cy: 84, lag: 18 },
    { cx: 104, cy: 127, lag: 27 },
    { cx: 42, cy: 125, lag: 14 }
  ];

  return function(frame = 0) {
    const t = ((frame % 36) + 36) % 36;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Crisp animated white diagonal rain streaks!
    for (const d of drops) {
      const p = ((t * d.speed + d.y0) % 128) / 128;
      const rx = d.x0 - p * 26;
      const ry = 14 + p * 124;
      const wx = rx < 15 ? rx + 124 : rx;
      for (let k = 0; k < d.len; k++) {
        const pxX = wx - k * 0.28;
        const pxY = ry + k * 0.95;
        // White streak reads sharply against dark bamboo & wet moss!
        plot(pxX, pxY, WHITE);
      }
    }

    // Expanding concentric white rain ripples on wet stones & veranda planks!
    for (const rp of ripples) {
      const p = ((t + rp.lag) % 18) / 18;
      const rx = 2 + p * 9;
      const ry = 1 + p * 4;
      if (p < 0.85) {
        const steps = Math.max(8, Math.round(rx * 5));
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          if (p > 0.55 && (i & 1)) continue;
          plot(rp.cx + Math.cos(a) * rx, rp.cy + Math.sin(a) * ry, WHITE);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moss_temple_rain_garden_mono;
},
function(){
const curled_goat_ears_mono = (() => {
  // ふわふわ横向きのヤギ耳　12fps・48コマ
  const N = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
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
      else for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(x + dx, y + dy, c);
    }
  }
  function part(draw, edge = BLACK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(t, bx0 - t), xEnd = Math.min(N - 1 - t, bx1 + t);
    const yStart = Math.max(t, by0 - t), yEnd = Math.min(N - 1 - t, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6 && temp[(y + dy) * N + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Smooth flick pulse for ear tip twitching
  function flick(t, start, peak, end) {
    if (t < start || t > end) return 0;
    if (t < peak) return Math.sin(((t - start) / (peak - start)) * (Math.PI / 2));
    return Math.sin(((end - t) / (end - peak)) * (Math.PI / 2));
  }

  // Draw one soft curled fluffy horizontal goat ear!
  function drawEar(side, liftDeg, bobY) {
    // side: -1 left, +1 right
    const bx = 78 + side * 17;
    const by = 76 + bobY;
    const rad = (side * (-liftDeg) * Math.PI) / 180;
    const c = Math.cos(rad), s = Math.sin(rad);
    function rot(lx, ly) {
      return [bx + lx * side * c - ly * s, by + lx * side * s + ly * c];
    }

    part(() => {
      // Soft slightly drooping leaf/tulip-shaped goat ear silhouette!
      const outer = [
        rot(-2, -10), rot(12, -14), rot(26, -12), rot(38, -5), rot(44, 5),
        rot(41, 14), rot(31, 16), rot(20, 12), rot(9, 10), rot(-2, 8)
      ];
      poly(outer, (x, y) => {
        // Transform back to ear-local coords for crisp inner hollow shading!
        const dx = x - bx, dy = y - by;
        const lx = (dx * c + dy * s) * side;
        const ly = -dx * s + dy * c;
        // Creamy snowy white outer fur with delicate soft Bayer shade on lower lip curl
        let lum = 0.96;
        if (ly > 7 && lx > 4) lum = 0.62 - (ly - 7) * 0.04;
        // Soft curved inner ear hollow (rich warm stippled pink-gray tone in 1-bit!)
        const inU = (lx - 21) / 16.5;
        const inV = (ly - 1.5) / 8.5;
        const dIn = inU * inU + inV * inV;
        if (dIn < 1.0 && lx > 4) {
          lum = 0.72 - (1 - dIn) * 0.24 - inV * 0.10;
          // Crisp feathery fur tufts sweeping over inner canal opening
          const tuft = Math.sin(ly * 1.1 + lx * 0.35) > 0.45 && lx < 16;
          if (tuft) lum = 0.96;
        }
        return bayer(x, y) < clamp(lum, 0.08, 0.98) ? WHITE : BLACK;
      });
      // Delicate curved ink fold ridge along upper ear margin
      const f0 = rot(5, -8), f1 = rot(20, -7), f2 = rot(34, -1);
      line(f0[0], f0[1], f1[0], f1[1], BLACK, 2);
      line(f1[0], f1[1], f2[0], f2[1], BLACK, 1);
      // Tiny fluffy white tufts poking inside base of ear hollow
      const t0 = rot(5, -2), t1 = rot(12, 1), t2 = rot(6, 4), t3 = rot(14, 5);
      line(t0[0], t0[1], t1[0], t1[1], WHITE, 2);
      line(t2[0], t2[1], t3[0], t3[1], WHITE, 2);
    }, BLACK, 3);
  }

  // Cute small curved ribbed dark goat horn rising from forehead
  function drawHorn(side, bobY) {
    const ox = 78 + side * 12;
    const oy = 59 + bobY;
    part(() => {
      const pts = [
        [ox - side * 5, oy + 4],
        [ox - side * 3, oy - 8],
        [ox + side * 3, oy - 18],
        [ox + side * 7, oy - 19],
        [ox + side * 8, oy - 11],
        [ox + side * 6, oy + 3]
      ];
      poly(pts, (x, y) => {
        const h = oy + 4 - y; // height from base
        const u = ((x - ox) * side) / 7;
        // Classic goat horn horizontal growth ridge bands!
        const ridge = Math.sin(h * 0.95) > 0.35;
        let lum = 0.28 + (u < -0.1 ? 0.32 : -0.05) + (ridge ? 0.18 : -0.18);
        return bayer(x, y) < clamp(lum, 0.05, 0.88) ? WHITE : BLACK;
      });
    }, BLACK, 3);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const bobY = Math.round(Math.sin((t / 48) * Math.PI * 2) * 1.5);
    // Alternating gentle listening flicks!
    const fL = flick(t, 4, 8, 15) * 14 + flick(t, 15, 19, 24) * 6;
    const fR = flick(t, 26, 30, 37) * 14 + flick(t, 37, 41, 46) * 6;

    main.fill(0);

    // 1. Two small curved ribbed goat horns peeking behind the crown fluff
    drawHorn(-1, bobY);
    drawHorn(1, bobY);

    // 2. Left & right fluffy horizontal curled ears with alternating twitch!
    drawEar(-1, fL, bobY);
    drawEar(1, fR, bobY);

    // 3. Soft rounded cream forehead crown fluff & fluffy cheek tufts!
    part(() => {
      oval(78, 79 + bobY, 22, 20, (x, y) => {
        const u = (x - 78) / 22;
        const v = (y - (79 + bobY)) / 20;
        let lum = 0.96;
        // Soft subtle shading beneath rounded fluffy chin/crown sides
        if (v > 0.45) lum = 0.72 - (v - 0.45) * 0.55;
        if (Math.abs(u) > 0.72 && v > 0.0) lum -= 0.16;
        return bayer(x, y) < clamp(lum, 0.25, 0.99) ? WHITE : BLACK;
      });
      // Cute fluffy tufted crown peak right between horns
      oval(78, 61 + bobY, 10, 7, WHITE);
      oval(70, 64 + bobY, 7, 5, WHITE);
      oval(86, 64 + bobY, 7, 5, WHITE);
      // Soft side cheek fluff puffs anchoring ears
      oval(58, 86 + bobY, 8, 6, (x, y) => bayer(x, y) < 0.85 ? WHITE : BLACK);
      oval(98, 86 + bobY, 8, 6, (x, y) => bayer(x, y) < 0.85 ? WHITE : BLACK);
      // Subtle engraved tuft curves on forehead wool
      line(73, 66 + bobY, 76, 71 + bobY, BLACK, 1);
      line(83, 67 + bobY, 80, 71 + bobY, BLACK, 1);
      line(65, 92 + bobY, 74, 95 + bobY, BLACK, 1);
      line(91, 92 + bobY, 82, 95 + bobY, BLACK, 1);
    }, BLACK, 3);

    // 4. Crisp comic flick ticks above ear tips during perking motion!
    if (fL > 7) {
      line(21, 56 + bobY, 17, 50 + bobY, BLACK, 2);
      line(29, 53 + bobY, 27, 46 + bobY, BLACK, 2);
    }
    if (fR > 7) {
      line(135, 56 + bobY, 139, 50 + bobY, BLACK, 2);
      line(127, 53 + bobY, 129, 46 + bobY, BLACK, 2);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return curled_goat_ears_mono;
},
function(){
const woven_wheat_harvest_knot_mono = (() => {
  // 黄金の麦穂で編んだ収穫の飾り　12fps・48コマ
  const N = 156;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  const wheatLit = new Uint8Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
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
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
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
      else rect(Math.round(x - w / 2 + 0.5), Math.round(y - w / 2 + 0.5), w, w, c);
    }
  }
  function part(draw, edge = BLACK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(t, bx0 - t), xEnd = Math.min(N - 1 - t, bx1 + t);
    const yStart = Math.max(t, by0 - t), yEnd = Math.min(N - 1 - t, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6 && temp[(y + dy) * N + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy);
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, WHITE); px(cx, cy + i, WHITE); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, WHITE);
    }, BLACK, 1);
  }

  // Draw one plump oval wheat kernel rotated smoothly along angle `a`
  function drawKernel(kx, ky, a, rx, ry, bright) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let dy = -Math.ceil(rx + 2); dy <= Math.ceil(rx + 2); dy++) {
      for (let dx = -Math.ceil(rx + 2); dx <= Math.ceil(rx + 2); dx++) {
        const lx = dx * c + dy * s;
        const ly = -dx * s + dy * c;
        const d = (lx / rx) * (lx / rx) + (ly / ry) * (ly / ry);
        if (d <= 1.0) {
          const xi = Math.round(kx + dx), yi = Math.round(ky + dy);
          if (d > 0.72) px(xi, yi, BLACK);
          else {
            const lum = bright + (lx < 0 ? 0.14 : -0.10) - (ly > 0 ? 0.22 : -0.10);
            px(xi, yi, bayer(xi, yi) < clamp(lum, 0.18, 0.98) ? WHITE : BLACK);
            if (lum > 0.65 && xi >= 0 && yi >= 0 && xi < N && yi < N) {
              wheatLit[yi * N + xi] = 1;
            }
          }
        }
      }
    }
  }

  const cx = 78, ringCY = 49;

  // 1. Radiating delicate golden wheat awns poking outward from ring & bottom sheaf
  part(() => {
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const rx = cx + Math.cos(a) * 26;
      const ry = ringCY + Math.sin(a) * 29;
      const ex = cx + Math.cos(a + 0.08) * (32 + (i % 2) * 3);
      const ey = ringCY + Math.sin(a + 0.08) * (35 + (i % 2) * 3);
      line(rx, ry, ex, ey, BLACK, 1);
    }
    // Bottom fan radiating awns
    for (let i = -7; i <= 7; i++) {
      const a = Math.PI / 2 + i * 0.095;
      const sx = cx + i * 3.8;
      const sy = 122 + Math.abs(i) * -1.2;
      line(sx, sy, sx + Math.cos(a) * 12, sy + Math.sin(a) * 12, BLACK, 1);
    }
  }, BLACK, 1);

  // 2. Braided golden wheat knot ring loop (hollow center!)
  part(() => {
    // Inner straw core ring base
    for (let y = 16; y <= 84; y++) {
      for (let x = 44; x <= 112; x++) {
        const u = (x - cx) / 26;
        const v = (y - ringCY) / 28;
        const d = Math.hypot(u, v);
        if (d >= 0.56 && d <= 1.02) {
          px(x, y, bayer(x, y) < 0.80 - u * 0.14 ? WHITE : BLACK);
        }
      }
    }
    // Interlocking herringbone wheat kernels woven densely around the ring!
    const count = 24;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const bx = cx + Math.cos(a) * 21.5;
      const by = ringCY + Math.sin(a) * 23;
      const bright = 0.82 - Math.cos(a) * 0.14 - Math.sin(a) * 0.08;
      drawKernel(bx - Math.cos(a) * 3, by - Math.sin(a) * 3, a + 0.55, 5.2, 3.0, bright - 0.06);
      drawKernel(bx + Math.cos(a) * 3, by + Math.sin(a) * 3, a - 0.55, 5.2, 3.0, bright + 0.08);
    }
  }, BLACK, 3);

  // 3. Abundant fanned lower wheat sheaf spraying downward beneath the bow!
  part(() => {
    // Underlying straw bundle silhouette
    poly([[64, 78], [92, 78], [108, 122], [78, 132], [48, 122]], (x, y) => {
      const u = (x - cx) / 30;
      return bayer(x, y) < 0.80 - u * 0.14 ? WHITE : BLACK;
    });
    // 5 fanned golden wheat ears stacked with plump herringbone kernels!
    const ears = [-0.46, -0.23, 0, 0.23, 0.46];
    for (const tilt of ears) {
      for (let k = 0; k < 5; k++) {
        const dist = 16 + k * 7.2;
        const ex = cx + Math.sin(tilt) * dist * 1.15;
        const ey = 77 + Math.cos(tilt) * dist;
        const br = 0.88 - tilt * 0.20 - k * 0.02;
        drawKernel(ex - 2.5, ey, Math.PI / 2 - tilt + 0.45, 5.0, 2.8, br);
        drawKernel(ex + 2.5, ey, Math.PI / 2 - tilt - 0.45, 5.0, 2.8, br - 0.06);
      }
    }
  }, BLACK, 3);

  base.set(main);

  // 4. Red decorative ribbon bow tied at the waist with gently fluttering swallowtail tails!
  function drawRibbonBow(sway) {
    part(() => {
      // Left & right swallowtail notched ribbon tails fluttering softly downward
      const lTipX = 56 + sway * 1.2, rTipX = 100 + sway * 1.2;
      poly([[71, 86], [79, 86], [lTipX + 8, 120], [lTipX + 2, 114], [lTipX - 4, 122]], (x, y) => {
        const v = (y - 86) / 36;
        return bayer(x, y) < 0.46 - v * 0.14 ? WHITE : BLACK;
      });
      poly([[77, 86], [85, 86], [rTipX + 4, 122], [rTipX - 2, 114], [rTipX - 8, 120]], (x, y) => {
        const v = (y - 86) / 36;
        return bayer(x, y) < 0.34 - v * 0.10 ? WHITE : BLACK;
      });
      // Left plump rounded ribbon loop
      oval(61, 82, 16, 10, (x, y) => {
        const u = (x - 61) / 16, v = (y - 82) / 10;
        if (Math.abs(v) < 0.22 && Math.abs(u) < 0.48) return BLACK; // deep pinched crease!
        if (v < -0.35) return bayer(x, y) < 0.72 ? WHITE : BLACK; // crisp top ribbon sheen
        return bayer(x, y) < 0.38 - u * 0.10 ? WHITE : BLACK;
      });
      // Right plump rounded ribbon loop
      oval(95, 82, 16, 10, (x, y) => {
        const u = (x - 95) / 16, v = (y - 82) / 10;
        if (Math.abs(v) < 0.22 && Math.abs(u) < 0.48) return BLACK; // deep pinched crease!
        if (v < -0.35) return bayer(x, y) < 0.56 ? WHITE : BLACK;
        return bayer(x, y) < 0.28 ? WHITE : BLACK;
      });
      // Center knotted ribbon tie wrapping waist
      oval(78, 82, 7.5, 8.5, (x, y) => {
        const u = (x - 78) / 7.5, v = (y - 82) / 8.5;
        return (u < -0.1 && v < 0.1) ? WHITE : (bayer(x, y) < 0.26 ? WHITE : BLACK);
      });
      // Subtle crisp ribbon edge highlights
      line(51, 76, 68, 76, WHITE, 1);
      line(88, 76, 104, 76, WHITE, 1);
    }, BLACK, 3);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const sway = Math.sin((t / 48) * Math.PI * 2) * 3.5;

    main.set(base);

    // Sequential shimmering gold wave sweeping down the wheat harvest knot!
    const waveY = 18 + (t / 48) * 124;
    for (let y = Math.max(0, Math.floor(waveY - 6)); y <= Math.min(N - 1, Math.ceil(waveY + 6)); y++) {
      for (let x = 38; x <= 118; x++) {
        const idx = y * N + x;
        if (wheatLit[idx] && ((x + y) & 1) === 0) main[idx] = WHITE;
      }
    }

    drawRibbonBow(sway);

    // Crisp twinkling sparkle stars on braided ring & lower ears
    const sp1 = Math.max(0, 1 - Math.abs(((t + 2) % 48) - 12) / 6);
    if (sp1 > 0.25) sparkle(63, 30, Math.round(sp1 * 6));
    const sp2 = Math.max(0, 1 - Math.abs(((t + 20) % 48) - 12) / 6);
    if (sp2 > 0.25) sparkle(98, 49, Math.round(sp2 * 6));
    const sp3 = Math.max(0, 1 - Math.abs(((t + 36) % 48) - 12) / 6);
    if (sp3 > 0.25) sparkle(70, 114, Math.round(sp3 * 6));

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return woven_wheat_harvest_knot_mono;
}
]);
