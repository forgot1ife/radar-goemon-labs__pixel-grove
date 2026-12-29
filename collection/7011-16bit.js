window.pixelBatch("7011-16bit",[
function(){
const vintage_fire_pumper_16bit = (() => {
  // 真鍮ボイラーの馬引き蒸気消防車　12fps・48コマ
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
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = rgb("#26121b");
  const RED = [rgb("#611220"), rgb("#961c2a"), rgb("#c92d34"), rgb("#eb5446"), rgb("#ff856e")];
  const BRASS = [rgb("#5c330c"), rgb("#995c16"), rgb("#cf8e23"), rgb("#f2c23d"), rgb("#ffe67d"), rgb("#fff8c7")];
  const IRON = [rgb("#232533"), rgb("#3e4359"), rgb("#636b87"), rgb("#959eb8")];
  const WOOD = [rgb("#3b2114"), rgb("#663820"), rgb("#945530")];
  const STEAM = [rgb("#b2b8d4"), rgb("#dce2f5"), rgb("#f7f9ff")];
  const COPPER = [rgb("#732e1c"), rgb("#b8512a"), rgb("#e8844c")];
  const LAMP = rgb("#ffef94");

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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function oval(cx, cy, rx, ry, cFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof cFn === "function" ? cFn(x, y, u, v) : cFn);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawWheel(cx, cy, outerR, spokeCount, rot) {
    part(() => {
      // Rotating wooden/iron spokes
      for (let s = 0; s < spokeCount; s++) {
        const a = rot + (s * Math.PI * 2) / spokeCount;
        const x1 = cx + Math.cos(a) * (outerR - 1.5);
        const y1 = cy + Math.sin(a) * (outerR - 1.5);
        seg(cx, cy, x1, y1, s % 2 ? BRASS[2] : RED[2]);
        // Slight highlight side
        seg(cx + Math.cos(a + 0.2), cy + Math.sin(a + 0.2), x1, y1, RED[3]);
      }
      // Red painted wooden felloe rim + iron tire outer ring
      for (let y = Math.floor(cy - outerR - 1); y <= Math.ceil(cy + outerR + 1); y++) {
        for (let x = Math.floor(cx - outerR - 1); x <= Math.ceil(cx + outerR + 1); x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (d >= outerR - 0.9 && d <= outerR + 0.4) {
            px(x, y, y < cy ? IRON[2] : IRON[0]);
          } else if (d >= outerR - 2.3 && d < outerR - 0.9) {
            px(x, y, y < cy - 2 ? RED[3] : (y > cy + 2 ? RED[0] : RED[2]));
          }
        }
      }
      // Gleaming brass hubcap
      oval(cx, cy, outerR > 9 ? 3.2 : 2.6, outerR > 9 ? 3.2 : 2.6, (x, y, u, v) => {
        if (u < -0.2 && v < -0.2) return BRASS[5];
        if (u > 0.3 || v > 0.3) return BRASS[0];
        return BRASS[3];
      });
    }, K);
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    const bounce = Math.round(Math.sin(a * 4) * 0.55); // lively chugging bounce
    const rot = -a * 2; // smooth continuous spoke rotation

    // 1. Billowing white-lavender steam puffs chugging from smokestack top (rear-right x=46, y=15)
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 12) % 48) / 48; // 0 emerging -> 1 fading high right
      if (t > 0.92) continue;
      const sx = 47 + t * 11 + Math.sin(t * 7 + i) * 1.2;
      const sy = 15 - t * 9.5 + bounce * 0.3;
      const r = 2.0 + Math.sin(t * Math.PI) * 3.0;
      if (r >= 1.1) {
        part(() => {
          oval(sx, sy, r * 1.15, r * 0.95, (x, y, u, v) => {
            if (v > 0.3 || u > 0.35) return STEAM[0];
            if (v < -0.25 && u < 0.1) return STEAM[2];
            return STEAM[1];
          });
        }, rgb("#575c78"));
      }
    }

    // 2. Curved hitch shaft stub extending left for horse harness
    part(() => {
      seg(6, 44 + bounce, 19, 43 + bounce, WOOD[1], 2);
      px(6, 44 + bounce, BRASS[3]);
      px(7, 44 + bounce, BRASS[4]);
    }, K);

    // 3. Red wooden rear hose deck, undercarriage & tall driver box seat
    const by = bounce;
    part(() => {
      // Main chassis frame beam spanning axles
      rect(14, 41 + by, 44, 6, RED[1]);
      rect(14, 41 + by, 44, 2, RED[3]);
      rect(14, 45 + by, 44, 2, RED[0]);
      // Gold pinstripe trim
      for (let x = 16; x <= 56; x += 2) px(x, 43 + by, BRASS[3]);
      // Front elevated driver seat & wooden footwell
      rect(11, 34 + by, 13, 8, RED[2]);
      rect(11, 34 + by, 13, 2, RED[4]);
      rect(11, 39 + by, 13, 2, RED[0]);
      // Leather seat cushion & curved backrest
      rect(13, 30 + by, 9, 4, WOOD[1]);
      rect(13, 30 + by, 8, 1, WOOD[2]);
      rect(19, 27 + by, 3, 6, WOOD[0]);
      // Curved brass grab-rail & hanging warning bell
      seg(12, 33 + by, 12, 26 + by, BRASS[3]);
      px(12, 26 + by, BRASS[5]);
      // Rear footboard deck behind boiler
      rect(53, 38 + by, 6, 4, WOOD[1]);
      rect(53, 38 + by, 6, 1, WOOD[2]);
    }, K);

    // 4. Coiled copper suction hose mounted mid-chassis & pump piston valve
    part(() => {
      rect(26, 36 + by, 11, 6, IRON[1]);
      rect(27, 36 + by, 9, 2, IRON[2]);
      // Gleaming brass pressure dome above pump
      oval(31, 32 + by, 4.0, 4.5, (x, y, u, v) => {
        const l = 2.4 - u * 1.8 - v * 0.9;
        return BRASS[Math.max(0, Math.min(5, Math.floor(l)))];
      });
      // Copper hose pipe loop
      seg(25, 42 + by, 36, 42 + by, COPPER[1], 2);
      seg(25, 42 + by, 36, 42 + by, COPPER[2]);
      // Small brass side lantern glowing near driver seat
      rect(21, 30 + by, 3, 4, BRASS[3]);
      px(22, 31 + by, f % 24 < 12 ? LAMP : BRASS[5]);
    }, K);

    // 5. Iconic gleaming vertical brass boiler tower & flaring iron smokestack!
    const shPos = ((f * 1.5) % 48) / 48;
    part(() => {
      // Flaring iron chimney funnel crown
      for (let y = 16 + by; y <= 23 + by; y++) {
        const t = (y - (16 + by)) / 7;
        const hw = Math.round(5.2 - t * 1.8);
        for (let x = 46 - hw; x <= 46 + hw; x++) {
          const u = (x - 46) / (hw || 1);
          px(x, y, IRON[Math.max(0, Math.min(3, Math.round(1.6 - u * 1.4)))]);
        }
      }
      rect(40, 15 + by, 13, 2, BRASS[3]); // brass crown rim lip
      rect(41, 15 + by, 6, 1, BRASS[5]);

      // Tall cylindrical gleaming brass boiler tank
      for (let y = 23 + by; y <= 41 + by; y++) {
        const hw = y < 25 + by ? 6.5 : 8.5;
        for (let x = Math.round(46 - hw); x <= Math.round(46 + hw); x++) {
          const u = (x - 46) / hw;
          // Curved metallic specular sheen band
          const specShift = -0.35 + Math.sin(shPos * Math.PI * 2) * 0.14;
          let lum = 2.6 + Math.exp(-Math.pow((u - specShift) / 0.25, 2)) * 2.9 - Math.max(0, u - 0.25) * 2.2;
          // Horizontal riveted brass seam bands
          if (y === 29 + by || y === 36 + by) {
            lum -= 1.0;
            if ((x - 46) % 3 === 0) lum += 1.6;
          }
          // Glowing red firebox slit peeking at boiler bottom
          if (y >= 38 + by && y <= 40 + by && Math.abs(x - 46) <= 2) {
            px(x, y, (f % 16 < 8) ? RED[4] : BRASS[4]);
            continue;
          }
          px(x, y, BRASS[Math.max(0, Math.min(5, Math.floor(lum)))]);
        }
      }
      // Small side pressure gauge dial
      oval(38, 28 + by, 2.2, 2.2, BRASS[4]);
      px(38, 28 + by, RED[2]);
    }, K);

    // 6. Iconic oversized rear spoke wheel & agile front spoke wheel
    drawWheel(17, 50, 7.6, 8, rot * 1.35);
    drawWheel(46, 47, 10.6, 10, rot);

    // Subtle tiny road dust puffs behind rolling rear wheel
    const dStep = f % 16;
    if (dStep < 10) {
      const dx = 55 + dStep * 0.9;
      const dy = 56 - dStep * 0.3;
      px(dx, dy, STEAM[1]);
      if (dStep < 6) px(dx + 1, dy - 1, STEAM[0]);
    }
    // Crisp sunlight sparkle on golden boiler dome
    if (f % 24 < 6) {
      const r = [0, 1, 2, 2, 1, 0][f % 24];
      if (r > 0) {
        part(() => {
          px(42, 27 + by, BRASS[5]);
          for (let i = 1; i <= r; i++) {
            px(42 - i, 27 + by, BRASS[4]); px(42 + i, 27 + by, BRASS[4]);
            px(42, 27 + by - i, BRASS[4]); px(42, 27 + by + i, BRASS[4]);
          }
        }, K);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vintage_fire_pumper_16bit;
},
function(){
const nesting_wooden_tables_16bit = (() => {
  // 入れ子になる三連の木製小机　12fps・48コマ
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
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = rgb("#241512");
  // Three harmonious wood stains: warm walnut (large), honey oak (medium), pale birch/maple (small)
  const WALNUT = [rgb("#45271a"), rgb("#693b25"), rgb("#8f5434"), rgb("#b57045"), rgb("#d69160")];
  const OAK    = [rgb("#593118"), rgb("#804923"), rgb("#ad6a34"), rgb("#d18c4a"), rgb("#ebb26e")];
  const MAPLE  = [rgb("#784b26"), rgb("#a66e3a"), rgb("#cf9556"), rgb("#ebbc7b"), rgb("#ffdaa0")];
  const GLINT  = rgb("#fff3d1");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, cFn) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof cFn === "function" ? cFn(x, y) : cFn);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w >= 2) px(x + 1, y, c);
      if (w >= 3) px(x - 1, y, c);
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Draw one charming 3/4 oblique wooden side table with tapered legs & wood grain
  function drawTable(ox, oy, w, depth, h, pal, thick = 3, slideHighlight = 0) {
    // Isometric-leaning 3/4 corners: top slab parallelogram slanted gently up-right
    const skewX = depth * 0.65;
    const skewY = depth * 0.42;
    const fl = [ox, oy];                   // front-left corner of top surface
    const fr = [ox + w, oy];               // front-right
    const br = [ox + w + skewX, oy - skewY]; // back-right
    const bl = [ox + skewX, oy - skewY];   // back-left
    const floorY = oy + h;

    // 4 tapered angled legs (draw back legs first, then underside skirt, then front legs, then top slab!)
    part(() => {
      // Back-left leg
      seg(bl[0] + 2, bl[1] + thick, bl[0] + 1, floorY - skewY + 1, pal[0], 2);
      // Back-right leg
      seg(br[0] - 3, br[1] + thick, br[0] - 2, floorY - skewY + 1, pal[0], 2);

      // Front-left leg
      seg(fl[0] + 2, fl[1] + thick, fl[0] + 1, floorY, pal[1], 3);
      seg(fl[0] + 2, fl[1] + thick, fl[0] + 1, floorY, pal[2], 1);
      // Front-right leg
      seg(fr[0] - 3, fr[1] + thick, fr[0] - 2, floorY, pal[0], 3);
      seg(fr[0] - 3, fr[1] + thick, fr[0] - 2, floorY, pal[2], 1);

      // Right side fascia edge of tabletop
      poly([
        [fr[0], fr[1]],
        [br[0], br[1]],
        [br[0], br[1] + thick],
        [fr[0], fr[1] + thick]
      ], (x, y) => y < fr[1] + 1 ? pal[1] : pal[0]);

      // Front fascia edge apron of tabletop
      poly([
        [fl[0], fl[1]],
        [fr[0], fr[1]],
        [fr[0], fr[1] + thick],
        [fl[0], fl[1] + thick]
      ], (x, y) => {
        const g = ((x + y * 3) % 9 === 0) ? -1 : 0;
        return pal[Math.max(0, Math.min(2, (y === fl[1] + thick ? 0 : 1) + g))];
      });

      // Top polished wooden slab with rich planks & fine woodgrain lines
      poly([fl, fr, br, bl], (x, y) => {
        const ty = (oy - y) / (skewY || 1);
        const grain = Math.sin((y - oy) * 1.4 + Math.sin(x * 0.22) * 1.2) > 0.48 ? 1 : 0;
        const seam = Math.abs(Math.round((oy - y) / 4) * 4 - (oy - y)) < 0.35 ? -1 : 0;
        let lum = 2.6 + grain * 0.8 + seam * 0.65 + (ty > 0.65 ? -0.45 : 0.2);
        // Subtle bevel lip on front edge
        if (Math.abs(y - oy) <= 0.6) lum += 1.0;
        // Soft gleam wave when smallest table glides
        if (slideHighlight > 0 && Math.abs((x - ox) - w * slideHighlight) < 3.5) {
          lum += 1.2;
        }
        return pal[Math.max(0, Math.min(4, Math.floor(lum)))];
      });
    }, K);
  }

  function render(f) {
    // Smooth ease-in-out glide: small table pulls out to front-left, pauses, slides back in!
    const t = (f % 48) / 48;
    let slide = 0;
    if (t < 0.38) {
      const u = t / 0.38;
      slide = u * u * (3 - 2 * u);
    } else if (t < 0.56) {
      slide = 1;
    } else if (t < 0.94) {
      const u = (t - 0.56) / 0.38;
      slide = 1 - u * u * (3 - 2 * u);
    } else {
      slide = 0;
    }

    // 1. Large walnut table (tall back frame)
    drawTable(25, 22, 26, 15, 27, WALNUT, 3, 0);

    // 2. Medium oak table nestled neatly forward-left (very slight sympathetic wiggle!)
    const medShift = slide * 1.8;
    drawTable(19 - medShift * 0.45, 31 + medShift * 0.3, 23, 13, 21, OAK, 3, 0);

    // 3. Small maple/birch table actively gliding forward-left out from under!
    const smDx = -slide * 6.5;
    const smDy = slide * 3.5;
    const sx = 15 + smDx;
    const sy = 39 + smDy;
    const shPos = slide > 0.05 && slide < 0.98 ? slide : 0;
    drawTable(sx, sy, 19, 10, 15, MAPLE, 3, shPos);

    // Subtle crisp glide-motion sparkle / dust ticks showing sliding motion
    if (t > 0.1 && t < 0.34) {
      const px0 = sx + 22;
      const py0 = sy + 16;
      px(px0 + 1, py0 - 1, GLINT);
      px(px0 + 3, py0, MAPLE[3]);
    }
    if (t > 0.42 && t < 0.54) {
      const gx = sx + 6, gy = sy - 2;
      const r = t < 0.48 ? 2 : 1;
      part(() => {
        px(gx, gy, GLINT);
        for (let i = 1; i <= r; i++) {
          px(gx - i, gy, MAPLE[4]); px(gx + i, gy, MAPLE[4]);
          px(gx, gy - i, MAPLE[4]); px(gx, gy + i, MAPLE[4]);
        }
      }, K);
    }
    if (t > 0.62 && t < 0.88) {
      const px0 = sx - 1;
      const py0 = sy + 15;
      px(px0 - 1, py0 + 1, GLINT);
      px(px0 - 3, py0 + 2, MAPLE[3]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nesting_wooden_tables_16bit;
},
function(){
const carbon_transfer_sheet_16bit = (() => {
  // 青く複写するカーボン紙セット　12fps・48コマ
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
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = rgb("#16192e");
  const PAPER = [rgb("#b8b3a8"), rgb("#d9d4ca"), rgb("#f2efe6"), rgb("#fffdf7")];
  const CREAM = [rgb("#bfb49b"), rgb("#dfd4b8"), rgb("#f7eed8"), rgb("#fff8e8")];
  const RULED = rgb("#a9c4de");
  const CARBON = [rgb("#0e1a4a"), rgb("#192e7a"), rgb("#2948a8"), rgb("#466fd4"), rgb("#7ba7f7")];
  const INK_BLUE = rgb("#2047b8");
  const INK_DARK = rgb("#323a52");
  const PENCIL_R = [rgb("#6e1424"), rgb("#b52634"), rgb("#e64c4a"), rgb("#ff8a7a")];
  const WOOD = [rgb("#946238"), rgb("#cfa06d"), rgb("#f0cf9e")];
  const LEAD = rgb("#262b3d");
  const FERRULE = [rgb("#7d8799"), rgb("#c6d0de"), rgb("#f2f6fc")];
  const ERASER = [rgb("#c45c6a"), rgb("#ed8c97")];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, cFn) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof cFn === "function" ? cFn(x, y) : cFn);
        }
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
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Smooth handwriting stroke progress along bottom & top sheet
  function strokePoint(u) {
    // Sweeps left-to-right drawing a charming cursive wave
    const lx = u * 21;
    const ly = Math.sin(u * Math.PI * 5) * 1.9 + u * 2.2;
    return [lx, ly];
  }

  function render(f) {
    // Shift start phase so at frame 0 the pencil is actively drawing AND showing the blue copy!
    const t = ((f + 18) % 48) / 48;
    // Write forward smoothly from 0..0.72, pause admiring crisp copy 0.72..0.90, wipe/fade reset 0.90..1
    const writeP = t < 0.72 ? t / 0.72 : (t < 0.92 ? 1.0 : 1.0 - (t - 0.92) / 0.08);
    const sheenShift = ((f * 1.5) % 48) / 48;

    // 1. Bottom warm cream copy paper peeking strongly out below-left showing vivid blue transferred writing!
    part(() => {
      poly([[7, 26], [42, 23], [46, 58], [10, 61]], (x, y) => {
        if (y > 56) return CREAM[0];
        if (x < 13 && y > 40) return CREAM[1];
        return CREAM[2];
      });
      // Printed faint heading bar on bottom copy sheet
      seg(13, 47, 26, 46, CREAM[0]);
      // Blue transferred cursive line matching what the red pencil draws!
      if (writeP > 0.04) {
        const steps = Math.floor(writeP * 32);
        let prev = null;
        for (let i = 0; i <= steps; i++) {
          const [lx, ly] = strokePoint(i / 32);
          const wx = 14 + lx;
          const wy = 52 + ly;
          if (prev) seg(prev[0], prev[1], wx, wy, INK_BLUE);
          prev = [wx, wy];
        }
      }
      // Subtle static transferred signature line above
      seg(12, 41, 18, 40, INK_BLUE);
      seg(21, 40, 29, 39, INK_BLUE);
    }, K);

    // 2. Middle deep glossy ultramarine carbon transfer paper fanning right-down!
    part(() => {
      poly([[15, 20], [52, 16], [56, 50], [19, 54]], (x, y) => {
        const d = (x + y - 34) / 70;
        const sheen = Math.exp(-Math.pow((d - sheenShift) / 0.14, 2)) * 2.1;
        let lum = 1.6 + Math.sin((x - y) * 0.14) * 0.4 + sheen;
        if (y > 49) lum -= 0.7;
        return CARBON[Math.max(0, Math.min(4, Math.floor(lum)))];
      });
      // Subtle waxy diagonal sheen band across exposed blue corner
      seg(22, 47, 49, 25, CARBON[3]);
      seg(25, 48, 50, 28, CARBON[4]);
    }, K);

    // 3. Top crisp white letter paper (slightly curled lower-right edge revealing the dark blue carbon sheet underneath!)
    part(() => {
      poly([[11, 14], [49, 12], [50, 38], [39, 44], [14, 46]], (x, y) => {
        if (x > 46 && y > 32) return PAPER[1];
        if (y > 43) return PAPER[1];
        return (x + y) % 13 === 0 ? PAPER[2] : PAPER[3];
      });
      // Subtle pale blue horizontal ruled notebook lines
      for (const ry of [21, 27, 33, 39]) {
        seg(15, ry, 45, ry - 1.5, RULED);
      }
      // Subtle pink/red left margin accent
      seg(17, 16, 19, 43, rgb("#e89aa4"));
      // Curled triangular white corner flap peeling upward to show blue carbon beneath!
      poly([[39, 44], [41, 35], [50, 38]], (x, y) => y < 38 ? PAPER[3] : PAPER[0]);

      // Dark graphite line drawn live on the top sheet!
      if (writeP > 0.04) {
        const steps = Math.floor(writeP * 32);
        let prev = null;
        for (let i = 0; i <= steps; i++) {
          const [lx, ly] = strokePoint(i / 32);
          const wx = 20 + lx;
          const wy = 29 + ly * 0.9;
          if (prev) seg(prev[0], prev[1], wx, wy, INK_DARK);
          prev = [wx, wy];
        }
      }
      // First already-written line
      seg(20, 22, 26, 21, INK_DARK);
      seg(29, 21, 37, 20, INK_DARK);
    }, K);

    // 4. Bold tilted classic crimson-red wooden pencil writing on the top sheet!
    const [lx, ly] = strokePoint(Math.min(1, writeP));
    const tipX = 20 + lx;
    const tipY = 29 + ly * 0.9;
    const ang = -0.78 + Math.sin(t * Math.PI * 10) * 0.03; // pointing down-left toward tip
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;

    part(() => {
      // Graphite lead tip cone
      for (let d = 0; d <= 26; d++) {
        let hw = 2.6;
        if (d < 6) hw = d * 0.42;
        for (let w = -Math.ceil(hw); w <= Math.ceil(hw); w++) {
          const wx = tipX + ca * d + nx * w;
          const wy = tipY + sa * d + ny * w;
          let col;
          if (d < 2.3) {
            col = LEAD;
          } else if (d < 6.5) {
            col = w < -0.5 ? WOOD[2] : (w > 0.8 ? WOOD[0] : WOOD[1]);
          } else if (d < 20.5) {
            // Hexagonal red lacquer facets
            if (w < -1.0) col = PENCIL_R[3];
            else if (w < 0.8) col = PENCIL_R[2];
            else if (w < 1.9) col = PENCIL_R[1];
            else col = PENCIL_R[0];
          } else if (d < 23.5) {
            // Metal silver ferrule ring
            col = w < -0.5 ? FERRULE[2] : (w > 1.0 ? FERRULE[0] : FERRULE[1]);
          } else {
            // Cute pink eraser cap
            col = w < 0 ? ERASER[1] : ERASER[0];
          }
          px(wx, wy, col);
        }
      }
    }, K);

    // Subtle crisp blue transfer sparkle appearing beside newly copied ink on bottom sheet!
    if (writeP > 0.2 && writeP < 0.92 && (f % 12 < 6)) {
      const sx = 14 + lx + 1;
      const sy = 52 + ly - 2;
      const r = f % 12 < 3 ? 2 : 1;
      part(() => {
        px(sx, sy, PAPER[3]);
        for (let i = 1; i <= r; i++) {
          px(sx - i, sy, CARBON[4]); px(sx + i, sy, CARBON[4]);
          px(sx, sy - i, CARBON[4]); px(sx, sy + i, CARBON[4]);
        }
      }, K);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return carbon_transfer_sheet_16bit;
},
function(){
const enamel_bread_bin_box_16bit = (() => {
  // 丸蓋が開くクリーム色のブレッド缶　12fps・48コマ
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
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = rgb("#2b1c1b");
  const CREAM = [rgb("#8f7c66"), rgb("#b5a086"), rgb("#d9c8ae"), rgb("#efe3ca"), rgb("#faf3e3"), rgb("#fffdf5")];
  const RED = [rgb("#6e1420"), rgb("#b32430"), rgb("#e04642"), rgb("#ff8578")];
  const INSIDE = [rgb("#1f1615"), rgb("#33221d"), rgb("#4a3228")];
  const LOAF = [rgb("#5c2e12"), rgb("#914d1e"), rgb("#c4752b"), rgb("#e8a848"), rgb("#ffd478")];
  const TEAL_TRIM = [rgb("#284e57"), rgb("#467d87")];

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
  function oval(cx, cy, rx, ry, cFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof cFn === "function" ? cFn(x, y, u, v) : cFn);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    // Shift start slightly so frame 0 shows the roll lid peeking ajar revealing the crusty golden bread loaf!
    const t = ((f + 10) % 48) / 48;
    // Smooth roll-top lid lifts slightly up & back, pauses showing golden loaf peeking inside, then closes
    let open = 0;
    if (t < 0.34) {
      const u = t / 0.34;
      open = u * u * (3 - 2 * u);
    } else if (t < 0.56) {
      open = 1.0;
    } else if (t < 0.90) {
      const u = (t - 0.56) / 0.34;
      open = 1.0 - u * u * (3 - 2 * u);
    }

    // 1. Back rounded cream enamel shell & side cheek walls (3/4 oblique view, broadened for ~82% occ)
    part(() => {
      for (let y = 16; y <= 53; y++) {
        const topCurve = y < 30 ? Math.sqrt(Math.max(0, 1 - Math.pow((30 - y) / 14, 2))) : 1;
        const leftEdge = Math.round(9 + (1 - topCurve) * 4.5);
        const rightEdge = Math.round(59 - (1 - topCurve) * 1.5);
        for (let x = leftEdge; x <= rightEdge; x++) {
          if (x >= 50) {
            let idx = 1;
            if (y < 27) idx = 2;
            if (y > 47) idx = 0;
            px(x, y, CREAM[idx]);
          } else {
            const ny = (y - 16) / 16;
            let idx = 3;
            if (ny < 0.3) idx = 5;
            else if (ny < 0.55) idx = 4;
            else if (y > 47) idx = 2;
            px(x, y, CREAM[idx]);
          }
        }
      }
      rect(8, 51, 52, 4, CREAM[1]);
      rect(8, 53, 52, 2, CREAM[0]);
      rect(8, 50, 52, 1, RED[1]);
      rect(53, 33, 4, 9, CREAM[0]);
      rect(54, 34, 2, 7, CREAM[2]);
      rect(11, 55, 7, 2, CREAM[0]);
      rect(48, 55, 7, 2, CREAM[0]);
    }, K);

    // 2. Dark warm interior recess visible behind roll-top front edge + cozy peeking golden bread loaf!
    part(() => {
      for (let y = 28; y <= 49; y++) {
        for (let x = 11; x <= 49; x++) {
          const d = Math.hypot((x - 30) / 20, (y - 46) / 17);
          px(x, y, d < 0.55 ? INSIDE[2] : (d < 0.85 ? INSIDE[1] : INSIDE[0]));
        }
      }
      oval(28, 44, 12.5, 6.8, (x, y, u, v) => {
        if (v > 0.3) return LOAF[0];
        if (u < -0.2 && v < -0.2) return LOAF[4];
        if (v < -0.1) return LOAF[3];
        return LOAF[2];
      });
      for (let s = -1; s <= 1; s++) {
        const sx = 28 + s * 5.5;
        px(sx - 1, 41, LOAF[4]); px(sx, 40, LOAF[4]); px(sx + 1, 42, LOAF[1]);
      }
      oval(41, 45, 5.8, 5.0, (x, y, u, v) => v < -0.2 ? LOAF[3] : (v > 0.3 ? LOAF[0] : LOAF[2]));
    }, K);

    // 3. Curved roll-top enamel front lid sliding smoothly up along the front arc!
    const lift = Math.round(open * 12);
    const lidTopY = 20;
    const lidBotY = 49 - lift;

    part(() => {
      for (let y = lidTopY; y <= lidBotY; y++) {
        const tArc = (y - lidTopY) / Math.max(1, 49 - lidTopY);
        const x0 = 9 + Math.round((1 - Math.sin(Math.min(1, tArc + 0.15) * Math.PI * 0.5)) * 2.5);
        const x1 = 50;
        for (let x = x0; x <= x1; x++) {
          const u = (x - x0) / (x1 - x0);
          let lum = 3.2 - tArc * 0.8 + (u < 0.25 ? 0.6 : (u > 0.82 ? -0.8 : 0));
          if (Math.abs(tArc - 0.18) < 0.1) lum += 1.6;
          if (Math.abs(tArc - 0.26) < 0.04) lum += 0.7;
          if (y === lidBotY) lum = 0.6;
          if (y === lidBotY - 1) lum = 2.0;
          px(x, y, CREAM[Math.max(0, Math.min(5, Math.floor(lum)))]);
        }
      }
      // Clean retro teal pinstripe + cozy red oval wheat-loaf crest plaque!
      const stripeY = lidBotY - 11;
      if (stripeY > lidTopY + 3) {
        rect(12, stripeY, 37, 2, TEAL_TRIM[1]);
        rect(12, stripeY + 2, 37, 1, TEAL_TRIM[0]);
        oval(30, stripeY + 1, 7.5, 3.0, (x, y, u, v) => Math.abs(u) > 0.85 || Math.abs(v) > 0.78 ? RED[1] : CREAM[5]);
        oval(30, stripeY + 1, 4.2, 1.5, LOAF[2]);
        px(29, stripeY, LOAF[4]); px(31, stripeY, LOAF[4]);
      }

      const gx = 14 + Math.round(open * 4);
      for (let y = lidTopY + 2; y <= Math.min(lidBotY - 3, lidTopY + 13); y++) {
        px(gx, y, CREAM[5]);
        px(gx + 1, y, CREAM[4]);
      }
    }, K);

    // 4. Shiny cherry-red round knob handle centered along bottom lip of roll-top lid!
    const knobY = lidBotY - 2;
    part(() => {
      oval(30, knobY, 4.8, 4.0, (x, y, u, v) => {
        if (u < -0.25 && v < -0.25) return CREAM[5];
        if (u < 0.05 && v < 0.1) return RED[3];
        if (u > 0.35 || v > 0.35) return RED[0];
        return RED[2];
      });
    }, K);

    // Subtle sparkle on red knob when open or freshly shut
    if ((f + 4) % 24 < 6) {
      const r = [0, 1, 2, 2, 1, 0][(f + 4) % 24];
      if (r > 0) {
        part(() => {
          px(26, knobY - 3, CREAM[5]);
          for (let i = 1; i <= r; i++) {
            px(26 - i, knobY - 3, CREAM[4]); px(26 + i, knobY - 3, CREAM[4]);
            px(26, knobY - 3 - i, CREAM[4]); px(26, knobY - 3 + i, CREAM[4]);
          }
        }, K);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return enamel_bread_bin_box_16bit;
},
function(){
const convex_lens_ray_focus_16bit = (() => {
  // 光を集める凸レンズ光路実験　12fps・48コマ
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
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = rgb("#172038");
  const LENS = [rgb("#2969a8"), rgb("#4a96db"), rgb("#7ac2f5"), rgb("#b0e2ff"), rgb("#e0f5ff"), rgb("#ffffff")];
  const STAND = [rgb("#2c344d"), rgb("#495575"), rgb("#7180a6"), rgb("#9eb0d6")];
  const RAY = [rgb("#c97e12"), rgb("#f0ae1e"), rgb("#ffd940"), rgb("#fff299"), rgb("#ffffff")];
  const AXIS = rgb("#697d9e");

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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w >= 2) { px(x, y - 1, c); px(x, y + 1, c); }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    const lensCx = 28;
    const lensCy = 32;
    const focusX = 56;
    const focusY = 32;
    const rayYs = [20, 32, 44];
    const pulsePos = (f % 48) / 48; // smooth continuous wave across full 48 frames
    const pulsePos2 = ((f + 24) % 48) / 48;

    // 1. Subtle dashed optical axis & minimalist laboratory bench rail under lens & focus marker
    for (let x = 7; x <= 60; x += 3) {
      px(x, 32, AXIS);
    }
    part(() => {
      // Sturdy dark slate optical bench rail along bottom
      rect(7, 55, 54, 4, STAND[1]);
      rect(7, 55, 54, 1, STAND[2]);
      rect(7, 58, 54, 1, STAND[0]);
      // Lens holder pedestal base centered at x=28
      rect(22, 51, 12, 5, STAND[1]);
      rect(23, 51, 10, 1, STAND[3]);
      // Tiny focal point target pin on right rail at x=56
      rect(54, 51, 4, 4, STAND[2]);
      rect(55, 48, 2, 4, RAY[1]);
    }, K);

    // 2. Crisp left parallel golden rays approaching the lens (x=7..28)
    for (const ry of rayYs) {
      part(() => {
        seg(7, ry, lensCx - 2, ry, RAY[1], 2);
        seg(7, ry, lensCx - 2, ry, RAY[2]);
        // Traveling bright energy wave pulses moving left -> right
        for (const p of [pulsePos, pulsePos2]) {
          if (p < 0.45) {
            const u = p / 0.45;
            const bx = 7 + u * (lensCx - 9);
            rect(bx - 1, ry - 1, 4, 3, RAY[3]);
            rect(bx, ry, 3, 1, RAY[4]);
            // Tiny crisp arrow chevron pointing right
            px(bx + 2, ry - 2, RAY[2]);
            px(bx + 2, ry + 2, RAY[2]);
          }
        }
      }, K);
    }

    // 3. Thick gleaming sky-blue biconvex glass lens (ZERO alpha translucency!)
    const lensFlash = (pulsePos > 0.38 && pulsePos < 0.56) || (pulsePos2 > 0.38 && pulsePos2 < 0.56);
    part(() => {
      for (let y = 11; y <= 53; y++) {
        const v = (y - lensCy) / 21.5; // -1..1
        const hw = Math.max(0, 1 - v * v) * 6.8;
        if (hw < 0.4) continue;
        for (let x = Math.round(lensCx - hw); x <= Math.round(lensCx + hw); x++) {
          const u = (x - lensCx) / hw; // -1 left face .. 1 right face
          // Thick glass edge bevel + clean sky refraction bands
          let idx = 3;
          if (Math.abs(u) > 0.72) idx = 0;
          else if (u < -0.35) idx = 4;
          else if (u > 0.35) idx = 1;
          else idx = 2;
          // Curved bright white specular reflection crescent near top-left face
          if (u > -0.68 && u < -0.25 && v > -0.82 && v < -0.15) idx = 5;
          if (u > -0.58 && u < -0.32 && v > 0.25 && v < 0.65) idx = 4;
          // Subtle refracted golden ray bands glowing through the solid glass!
          let hitRay = false;
          for (const ry of rayYs) {
            const localY = ry + ((x - (lensCx - hw)) / (2 * hw + 0.1)) * (focusY - ry) * 0.22;
            if (Math.abs(y - localY) < 1.1) {
              hitRay = true;
              break;
            }
          }
          if (hitRay) {
            px(x, y, lensFlash ? RAY[4] : RAY[3]);
          } else {
            px(x, y, LENS[idx]);
          }
        }
      }
      // Lens clamping brass/steel bracket collar top & bottom
      rect(lensCx - 2, 10, 4, 2, STAND[2]);
      rect(lensCx - 3, 52, 6, 2, STAND[2]);
    }, K);

    // 4. Refracted converging beams exiting right face straight into focal point (56, 32)!
    for (const ry of rayYs) {
      const startY = ry + (focusY - ry) * 0.16;
      const startX = lensCx + 3;
      part(() => {
        seg(startX, startY, focusX, focusY, RAY[1], 2);
        seg(startX, startY, focusX, focusY, RAY[2]);
        for (const p of [pulsePos, pulsePos2]) {
          if (p >= 0.45 && p <= 0.96) {
            const u = (p - 0.45) / 0.51;
            const bx = startX + u * (focusX - startX);
            const by = startY + u * (focusY - startY);
            rect(bx - 1, by - 1, 3, 3, RAY[3]);
            px(bx, by, RAY[4]);
          }
        }
      }, K);
    }

    // 5. Radiant pulsing focal point star flare right at x=56, y=32!
    const fPulse = Math.max(
      Math.max(0, 1 - Math.abs(pulsePos - 0.92) / 0.16),
      Math.max(0, 1 - Math.abs(pulsePos2 - 0.92) / 0.16)
    );
    const r = Math.round(3 + fPulse * 3.5);
    part(() => {
      // Soft bright core diamond
      rect(focusX - 1, focusY - 1, 3, 3, RAY[4]);
      px(focusX - 2, focusY, RAY[3]); px(focusX + 2, focusY, RAY[3]);
      px(focusX, focusY - 2, RAY[3]); px(focusX, focusY + 2, RAY[3]);
      // Cross star flare rays
      for (let i = 1; i <= r; i++) {
        const col = i === r ? RAY[1] : (i >= r - 1 ? RAY[2] : RAY[4]);
        px(focusX - i, focusY, col);
        px(focusX + i, focusY, col);
        px(focusX, focusY - i, col);
        px(focusX, focusY + i, col);
      }
      // Subtle diagonal rays when peaking
      if (fPulse > 0.35) {
        for (let i = 2; i <= Math.min(4, r - 1); i++) {
          px(focusX - i, focusY - i, RAY[3]);
          px(focusX + i, focusY - i, RAY[3]);
          px(focusX - i, focusY + i, RAY[3]);
          px(focusX + i, focusY + i, RAY[3]);
        }
      }
    }, K);
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return convex_lens_ray_focus_16bit;
},
function(){
const iced_plum_syrup_water_16bit = (() => {
  // 青梅が一粒沈む冷たい梅ジュース　12fps・48コマ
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
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = rgb("#192a47");
  // NO translucency: simulate crisp clear kiriko cut glass with opaque sky-blue/white tints
  const GLASS = [rgb("#4574a8"), rgb("#7ab0de"), rgb("#b5ddf5"), rgb("#e1f3ff"), rgb("#ffffff")];
  const SYRUP = [rgb("#9c5212"), rgb("#c7781c"), rgb("#e6a230"), rgb("#f7ca57"), rgb("#ffe994")];
  const PLUM = [rgb("#265221"), rgb("#417d2c"), rgb("#6cb03a"), rgb("#a3db5c"), rgb("#d9f79c")];
  const PLUM_SUB = [rgb("#3c5e1f"), rgb("#598229"), rgb("#87b03a"), rgb("#c2db63")];
  const ICE = [rgb("#7ab6de"), rgb("#b5e0fa"), rgb("#e0f4ff"), rgb("#ffffff")];
  const BUBBLE = rgb("#fff8d6");
  const DROPLET = rgb("#eaf8ff");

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
  function oval(cx, cy, rx, ry, cFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof cFn === "function" ? cFn(x, y, u, v) : cFn);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Tapered cut-glass tumbler geometry helper (slightly wider & taller for ~82% occ)
  function halfWidthAt(y) {
    const t = (y - 9) / 51; // 0 top .. 1 base
    return 20.0 - t * 4.2;
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    const sweep = ((f * 1.4) % 48) / 48; // diagonal light sheen sweeping across glass
    const bob1 = Math.sin(a) * 1.4;
    const bob2 = Math.sin(a + 2.1) * 1.3;
    const cx = 34;

    // 1. Tumbler glass back rim & solid glass body shell with clear amber syrup fill
    part(() => {
      // Back rim wall (empty clear upper space above liquid)
      for (let y = 9; y <= 60; y++) {
        const hw = halfWidthAt(y);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          // Thick faceted glass bottom foot
          if (y >= 54) {
            const facet = ((Math.round((x - cx + 22) / 4)) % 2 === 0) ? 1 : 0;
            let gi = u < -0.5 ? 3 : (u > 0.5 ? 0 : (facet ? 2 : 1));
            if (y === 60) gi = 0;
            if (y === 54) gi = 3;
            px(x, y, GLASS[gi]);
            continue;
          }
          // Above liquid surface: clear icy air space with crisp side glass walls
          const liqY = 21 + Math.sin(u * 2.5 + a * 2) * 0.8;
          if (y < liqY) {
            const wall = Math.abs(u) > 0.85;
            if (wall) {
              px(x, y, u < 0 ? GLASS[3] : GLASS[1]);
            } else {
              px(x, y, GLASS[2]);
            }
          } else {
            // Glowing honey-amber ume syrup water filling the glass!
            const v = (y - liqY) / (54 - liqY);
            let si = 2;
            if (v < 0.14) si = 3;
            else if (v < 0.45) si = 2;
            else if (v < 0.78) si = 1;
            else si = 0;
            if (Math.abs(u) < 0.45 && v > 0.15 && v < 0.7) si = Math.min(3, si + 1);
            if (Math.abs(u) > 0.88) {
              px(x, y, u < 0 ? GLASS[3] : GLASS[1]);
            } else {
              px(x, y, SYRUP[si]);
            }
          }
        }
      }

      // Crisp pale amber meniscus top ellipse
      oval(cx, 21, 17.5, 3.2, (x, y, u, v) => {
        if (Math.abs(v) > 0.75 || Math.abs(u) > 0.88) return SYRUP[4];
        if (Math.sin(u * 4 + a * 2) > 0.6) return SYRUP[4];
        return SYRUP[3];
      });

      // Plump glossy submerged green plum (青梅) resting on the cut-glass floor!
      const px0 = cx - 1, py0 = 46;
      oval(px0, py0, 8.2, 7.2, (x, y, u, v) => {
        let pi = 2;
        if (u < -0.25 && v < -0.2) pi = 4;
        else if (u < 0.05 && v < 0.15) pi = 3;
        else if (u > 0.35 || v > 0.35) pi = 0;
        else if (u > 0.15 || v > 0.15) pi = 1;
        if (v > 0.55) return PLUM_SUB[0];
        return PLUM[pi];
      });
      px(px0 + 1, py0 - 5, PLUM[0]);
      px(px0 + 2, py0 - 4, PLUM[0]);
      px(px0 - 4, py0 - 3, PLUM[4]);
      px(px0 - 3, py0 - 4, GLASS[4]);

      // Two beveled floating ice cubes gently bobbing and tilting near the top surface!
      const i2x = cx + 6.0 + Math.sin(a + 1.5) * 0.6;
      const i2y = 24.5 + bob2;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const rot = Math.sin(a + 2.1) * 0.14;
          const rx = dx * Math.cos(rot) - dy * Math.sin(rot);
          const ry = dx * Math.sin(rot) + dy * Math.cos(rot);
          if (Math.abs(rx) > 4.8 || Math.abs(ry) > 4.4) continue;
          if (Math.abs(rx) + Math.abs(ry) > 7.9) continue;
          let ii = 1;
          if (ry < -1.5 || rx < -2) ii = 2;
          if (ry < -2.6 && rx < 1) ii = 3;
          if (ry > 2.2 || rx > 2.5) ii = 0;
          px(i2x + dx, i2y + dy, ICE[ii]);
        }
      }
      const i1x = cx - 5.8 - Math.sin(a) * 0.5;
      const i1y = 23 + bob1;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const rot = -Math.sin(a) * 0.16;
          const rx = dx * Math.cos(rot) - dy * Math.sin(rot);
          const ry = dx * Math.sin(rot) + dy * Math.cos(rot);
          if (Math.abs(rx) > 5.2 || Math.abs(ry) > 4.6) continue;
          if (Math.abs(rx) + Math.abs(ry) > 8.4) continue;
          let ii = 1;
          if (ry < -1.5 || rx < -2) ii = 2;
          if (ry < -2.7 && rx < 1.5) ii = 3;
          if (ry > 2.5 || rx > 2.8) ii = 0;
          px(i1x + dx, i1y + dy, ICE[ii]);
        }
      }

      // Traditional Edo Kiriko diagonal diamond cut-glass facets flanking lower sides (keeps plum clear!)
      for (let y = 39; y <= 53; y++) {
        const hw = halfWidthAt(y) - 1.5;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const dx = x - cx;
          const d1 = (dx + y) % 8;
          const d2 = (dx - y + 80) % 8;
          if (Math.abs(dx) > 8.5 || y > 51) {
            if (Math.abs(d1) === 0 || Math.abs(d2) === 0) px(x, y, GLASS[2]);
            if (Math.abs(d1) === 0 && Math.abs(d2) === 0 && Math.abs(dx) > 8) px(x, y, GLASS[4]);
          }
        }
      }

      // Top glass rim oval opening (bright crisp white-blue front & back lips)
      for (let x = cx - 20; x <= cx + 20; x++) {
        const u = (x - cx) / 20;
        if (Math.abs(u) > 1) continue;
        const arcY = Math.sqrt(Math.max(0, 1 - u * u)) * 3.8;
        px(x, Math.round(9 - arcY), GLASS[3]);
        px(x, Math.round(9 + arcY), GLASS[4]);
        px(x, Math.round(10 + arcY), GLASS[2]);
      }

      // Rising fine chilled bubbles drifting up past the green plum!
      const bubbles = [
        [cx - 8, 49, 0], [cx + 7, 50, 14], [cx - 3, 41, 26], [cx + 3, 44, 38], [cx - 6, 35, 8]
      ];
      for (const [bx, by0, off] of bubbles) {
        const t = ((f + off) % 48) / 48;
        const by = by0 - t * 20;
        if (by > 25 && by < 52) {
          const wx = bx + Math.sin(t * Math.PI * 4 + off) * 1.1;
          px(wx, by, BUBBLE);
        }
      }

      // Traveling crisp diagonal refreshing glass reflection gleam sweeping smoothly downward!
      const sweepY = 14 + sweep * 40;
      for (let dy = -3; dy <= 3; dy++) {
        const y = Math.round(sweepY + dy);
        if (y >= 15 && y <= 52) {
          const hw = halfWidthAt(y) - 3;
          const xL = Math.round(cx - hw + 1);
          px(xL, y, GLASS[4]);
          px(xL + 1, y, GLASS[3]);
        }
      }
      // Static crisp white vertical specular edge highlight on left glass curve
      for (let y = 16; y <= 49; y += 2) {
        const hw = halfWidthAt(y) - 2.2;
        px(Math.round(cx - hw), y, GLASS[4]);
      }

      // Tiny chilled condensation droplets clinging to outer glass edge
      for (const [dx, dy] of [[cx + 15.5, 31], [cx - 14.5, 37], [cx + 14.2, 43]]) {
        px(dx, dy, DROPLET);
        px(dx, dy + 1, GLASS[1]);
      }
    }, K);

    // Crisp cooling sparkle stars outside rim & near liquid sheen
    const sp1 = (f + 6) % 48;
    if (sp1 < 8) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][sp1];
      if (r > 0) {
        part(() => {
          px(13, 19, GLASS[4]);
          for (let i = 1; i <= r; i++) {
            px(13 - i, 19, GLASS[3]); px(13 + i, 19, GLASS[3]);
            px(13, 19 - i, GLASS[3]); px(13, 19 + i, GLASS[3]);
          }
        }, K);
      }
    }
    const sp2 = (f + 28) % 48;
    if (sp2 < 7) {
      const r = [0, 1, 2, 2, 1, 0, 0][sp2];
      if (r > 0) {
        part(() => {
          px(54, 34, GLASS[4]);
          for (let i = 1; i <= r; i++) {
            px(54 - i, 34, SYRUP[4]); px(54 + i, 34, SYRUP[4]);
            px(54, 34 - i, SYRUP[4]); px(54, 34 + i, SYRUP[4]);
          }
        }, K);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_plum_syrup_water_16bit;
},
function(){
const electric_tea_kettle_brew_16bit = (() => {
  // 茶こし内蔵のガラス電気ティー器　12fps・48コマ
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
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = rgb("#1a2233");
  // NO translucency: crisp clear glass + warm amber tea + brushed silver infuser
  const GLASS = [rgb("#517ea3"), rgb("#87b8db"), rgb("#c2e2f7"), rgb("#eef8ff"), rgb("#ffffff")];
  const TEA = [rgb("#6e290b"), rgb("#9e4414"), rgb("#cf6b1d"), rgb("#f09b32"), rgb("#ffcb63")];
  const LEAF = [rgb("#2e421d"), rgb("#4a6328"), rgb("#6e3e1c")];
  const SILVER = [rgb("#4f5b70"), rgb("#7d8ca6"), rgb("#aebdd4"), rgb("#dbe6f5"), rgb("#ffffff")];
  const BASE = [rgb("#1f2430"), rgb("#343b4d"), rgb("#535d75"), rgb("#7e89a3")];
  const LED = [rgb("#e64a30"), rgb("#ff9c66"), rgb("#fff0b5")];
  const STEAM = [rgb("#b8c2d9"), rgb("#dfe7f7"), rgb("#ffffff")];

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
  function oval(cx, cy, rx, ry, cFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof cFn === "function" ? cFn(x, y, u, v) : cFn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    const cx = 32;

    // 1. Delicate white steam wisps drifting gracefully up from pouring spout (left)
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 16) % 48) / 48;
      if (t > 0.88) continue;
      const sx = 12 - t * 2 + Math.sin(t * 7 + i) * 1.4;
      const sy = 21 - t * 13;
      const r = 1.6 + Math.sin(t * Math.PI) * 1.6;
      part(() => {
        oval(sx, sy, r * 1.1, r * 0.9, (x, y, u, v) => v > 0.25 ? STEAM[0] : (v < -0.2 ? STEAM[2] : STEAM[1]));
      }, rgb("#697691"));
    }

    // 2. Curved black ergonomic kettle handle attached to right side
    part(() => {
      for (let t = 0; t <= 40; t++) {
        const u = t / 40; // 0 top .. 1 bottom
        const hx = 47 + Math.sin(u * Math.PI) * 10.5;
        const hy = 22 + u * 23;
        for (let w = -2.2; w <= 2.2; w += 0.8) {
          const bi = w < -0.7 ? 2 : (w > 1.0 ? 0 : 1);
          px(hx + w, hy, BASE[bi]);
        }
      }
      // Handle upper & lower mounting collars
      rect(45, 20, 6, 4, SILVER[2]);
      rect(45, 43, 6, 4, SILVER[2]);
    }, K);

    // 3. Delicate glass pouring spout jutting upper-left
    part(() => {
      for (let t = 0; t <= 12; t++) {
        const u = t / 12;
        const sx = 19 - u * 8.5;
        const sy = 27 - u * 5.0;
        const hw = 4.2 - u * 1.8;
        for (let w = -hw; w <= hw; w++) {
          px(sx, sy + w, w < -1 ? GLASS[4] : (w > 1 ? GLASS[0] : GLASS[2]));
        }
      }
      px(10, 21, GLASS[4]);
    }, K);

    // 4. Rounded clear borosilicate glass kettle body containing amber tea & stainless mesh tea infuser!
    part(() => {
      // Lower heating base flange rim inside kettle floor
      const potTop = 19, potBot = 49;
      for (let y = potTop; y <= potBot; y++) {
        const v = (y - 35) / 16.5; // rounded bell profile
        const hw = 17.5 * Math.sqrt(Math.max(0.45, 1 - Math.pow(v * 0.78, 2)));
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          // Liquid surface ripples softly from boiling bubbles
          const liqY = 26 + Math.sin(u * 3.5 + a * 3) * 0.7;
          if (y < liqY) {
            if (Math.abs(u) > 0.85) px(x, y, u < 0 ? GLASS[4] : GLASS[0]);
            else px(x, y, GLASS[2]);
          } else {
            // Glowing rich amber brewed tea filling glass body
            const tv = (y - liqY) / (potBot - liqY);
            let ti = 2;
            if (tv < 0.14) ti = 4;
            else if (tv < 0.42) ti = 3;
            else if (tv < 0.75) ti = 2;
            else ti = 1;
            if (Math.abs(u) > 0.65) ti = Math.max(0, ti - 1);
            if (Math.abs(u) > 0.89) {
              px(x, y, u < 0 ? GLASS[3] : GLASS[0]);
            } else {
              px(x, y, TEA[ti]);
            }
          }
        }
      }

      // Stainless-steel internal cylindrical perforated tea infuser basket centered inside!
      const infTop = 19, infBot = 43, infHw = 5.2;
      for (let y = infTop; y <= infBot; y++) {
        for (let x = cx - 5; x <= cx + 5; x++) {
          const u = (x - cx) / infHw;
          // Mesh rim frame top/bottom/mid rings
          const isRing = y === infTop || y === infBot || y === infTop + 6 || y === infBot - 1;
          if (isRing) {
            const si = u < -0.25 ? 4 : (u > 0.35 ? 0 : 2);
            px(x, y, SILVER[si]);
          } else {
            // Perforated silver steel mesh dots revealing dark floating tea leaves inside
            const isHole = ((x - cx) % 2 === 0) && ((y - infTop) % 2 === 0);
            if (isHole) {
              // Dancing steeped tea leaves visible through mesh!
              const leafWave = Math.sin(y * 0.6 + a * 2 + x * 0.9);
              px(x, y, y > 33 || leafWave > 0.25 ? LEAF[0] : TEA[1]);
            } else {
              const si = u < -0.35 ? 3 : (u > 0.35 ? 0 : (u < 0 ? 2 : 1));
              px(x, y, SILVER[si]);
            }
          }
        }
      }

      // Dancing amber tea leaves swirling softly inside the glass outside the infuser!
      const leaves = [
        [cx - 10, 42, 0], [cx + 10, 40, 12], [cx - 8, 35, 24], [cx + 8, 37, 36], [cx - 11, 46, 18]
      ];
      for (const [lx0, ly0, off] of leaves) {
        const ang = a * 2 + off * 0.3;
        const lx = lx0 + Math.sin(ang) * 1.8;
        const ly = ly0 - Math.abs(Math.sin(ang * 0.5)) * 6.5;
        if (ly > 28 && ly < 48) {
          px(lx, ly, LEAF[off % 2]);
          px(lx + 1, ly, LEAF[2]);
        }
      }

      // Continuous rising boiling bubbles streaming up from metallic bottom heater plate!
      for (let i = 0; i < 10; i++) {
        const t = ((f + i * 5) % 48) / 48;
        const side = i % 2 === 0 ? -1 : 1;
        const spread = 6.5 + (i % 4) * 2.2;
        const bx = cx + side * spread + Math.sin(t * Math.PI * 5 + i) * 1.2;
        const by = 48 - t * 21;
        if (by > 26 && by < 48) {
          px(bx, by, t > 0.7 ? TEA[4] : GLASS[4]);
          if (i % 3 === 0 && t > 0.15) px(bx, by + 1, TEA[3]);
        }
      }

      // Bright top surface foam/meniscus shimmer ring
      for (let x = cx - 15; x <= cx + 15; x++) {
        const u = (x - cx) / 15;
        if (Math.abs(x - cx) > 5) {
          px(x, 26 + Math.round(Math.sin(u * 4 + a * 3) * 0.6), TEA[4]);
        }
      }

      // Crisp curved vertical borosilicate glass specular highlight arc on left side
      for (let y = 22; y <= 45; y++) {
        const v = (y - 35) / 16.5;
        const hw = 17.5 * Math.sqrt(Math.max(0.45, 1 - Math.pow(v * 0.78, 2)));
        const gx = Math.round(cx - hw + 2.8);
        if (y < 43) {
          px(gx, y, GLASS[4]);
          if (y < 36) px(gx + 1, y, GLASS[3]);
        }
      }
      // Secondary faint right rim reflection
      for (let y = 28; y <= 42; y += 2) {
        const v = (y - 35) / 16.5;
        const hw = 17.5 * Math.sqrt(Math.max(0.45, 1 - Math.pow(v * 0.78, 2)));
        px(Math.round(cx + hw - 2.0), y, GLASS[3]);
      }
    }, K);

    // 5. Sleek stainless & charcoal top lid with rounded knob
    part(() => {
      rect(cx - 12, 16, 24, 4, SILVER[1]);
      rect(cx - 11, 16, 18, 2, SILVER[3]);
      rect(cx - 10, 15, 20, 2, BASE[2]);
      // Knob finial
      oval(cx, 12.5, 4.2, 2.2, (x, y, u, v) => v < -0.2 ? BASE[3] : (u > 0.3 ? BASE[0] : BASE[1]));
      rect(cx - 2, 13.5, 4, 2, BASE[1]);
    }, K);

    // 6. Electric warming power base plate with glowing breathing amber/red power LED!
    part(() => {
      // Brushed stainless collar connecting kettle bottom to base
      rect(cx - 16, 48, 32, 3, SILVER[2]);
      rect(cx - 15, 48, 12, 1, SILVER[4]);
      rect(cx + 6, 48, 10, 2, SILVER[0]);
      // Charcoal electric heating dock base
      rect(cx - 19, 51, 38, 6, BASE[1]);
      rect(cx - 18, 51, 36, 1, BASE[3]);
      rect(cx - 19, 56, 38, 2, BASE[0]);
      // Rubberized foot pads
      rect(cx - 16, 58, 5, 1, BASE[0]);
      rect(cx + 11, 58, 5, 1, BASE[0]);
      // Glowing pulsing power LED indicator button
      const ledIdx = Math.sin(a * 2) > 0.25 ? 2 : (Math.sin(a * 2) > -0.35 ? 1 : 0);
      rect(cx - 2, 53, 4, 2, LED[ledIdx]);
      px(cx - 1, 53, LED[2]);
    }, K);
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_tea_kettle_brew_16bit;
},
function(){
const moss_temple_rain_garden_16bit = (() => {
  // 雨に濡れる苔庭と小さな濡れ縁　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const FRAME_K = rgb("#161f1e");
  const FRAME_W = [rgb("#2e201b"), rgb("#4a332a"), rgb("#6e4c3d")];
  const SKY = [rgb("#253b45"), rgb("#314d57"), rgb("#41636b"), rgb("#547980")];
  const BAMBOO = [rgb("#1a3829"), rgb("#275438"), rgb("#3f784d"), rgb("#63a369")];
  const MOSS = [rgb("#0e2e23"), rgb("#154734"), rgb("#216645"), rgb("#358a56"), rgb("#54b36d"), rgb("#87d690")];
  const STONE = [rgb("#2e383d"), rgb("#47565c"), rgb("#687b82"), rgb("#91a6ab"), rgb("#b8ccd1")];
  const ENGAWA = [rgb("#261612"), rgb("#3d241c"), rgb("#5c382a"), rgb("#7d4f3a")];
  const WET_SHEEN = [rgb("#5c7e91"), rgb("#8cb6cc"), rgb("#cbe8f5")];
  const LANTERN_GLOW = [rgb("#e68c2e"), rgb("#ffcf63"), rgb("#fff4b8")];
  const RAIN = [rgb("#9ac4db"), rgb("#cfeaf7"), rgb("#ffffff")];
  const MAPLE = [rgb("#386631"), rgb("#528f42"), rgb("#7bb85a")];

  // Crisp rounded-rectangle diorama mask: outer bounds [5..62, 6..61] -> 58x56 (~85.3% occ, >=5px margin!)
  const X0 = 5, Y0 = 6, X1 = 62, Y1 = 61, RAD = 5;

  function insideRoundedRect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const cx = x < x0 + r ? x0 + r : (x > x1 - r ? x1 - r : x);
    const cy = y < y0 + r ? y0 + r : (y > y1 - r ? y1 - r : y);
    const dx = x - cx, dy = y - cy;
    return dx * dx + dy * dy <= r * r + 0.5;
  }

  function pxClip(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!insideRoundedRect(x, y, X0 + 2, Y0 + 2, X1 - 2, Y1 - 2, RAD - 1)) return;
    main[y * N + x] = c;
  }

  function ovalClip(cx, cy, rx, ry, cFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) pxClip(x, y, typeof cFn === "function" ? cFn(x, y, u, v) : cFn);
      }
    }
  }

  // Seeded rain streaks for clean deterministic 48-frame loop
  const drops = [];
  for (let i = 0; i < 18; i++) {
    drops.push({
      bx: (i * 19 + 7) % 56 + 6,
      phase: (i * 7) % 48,
      speed: 1.8 + (i % 3) * 0.45,
      len: 4 + (i % 3)
    });
  }
  // Splash ripple coordinates on moss & stepping stones (keep cedar engawa clean)
  const ripples = [
    [20, 40, 0, true],
    [41, 36, 12, true],
    [31, 44, 24, false],
    [52, 41, 18, true]
  ];

  function render(f) {
    const a = f * Math.PI * 2 / 48;

    // 1. Deep misty rainy sky & garden background wall
    for (let y = Y0 + 2; y <= Y1 - 2; y++) {
      for (let x = X0 + 2; x <= X1 - 2; x++) {
        if (!insideRoundedRect(x, y, X0 + 2, Y0 + 2, X1 - 2, Y1 - 2, RAD - 1)) continue;
        const t = (y - Y0) / 26;
        const si = t < 0.35 ? 0 : (t < 0.65 ? 1 : (t < 0.88 ? 2 : 3));
        main[y * N + x] = SKY[si];
      }
    }

    // 2. Distant layered misty bamboo grove silhouettes & mid-ground stalks
    const stalkXs = [14, 22, 30, 40, 49, 55];
    for (let i = 0; i < stalkXs.length; i++) {
      const sx = stalkXs[i];
      const far = i % 2 === 0;
      const w = far ? 2 : 3;
      const sway = Math.round(Math.sin(a + i) * 0.45);
      for (let y = Y0 + 2; y <= 32; y++) {
        const isNode = y % 7 === 0;
        for (let k = 0; k < w; k++) {
          const col = far ? BAMBOO[isNode ? 1 : 0] : BAMBOO[isNode ? 3 : (k === 0 ? 2 : 1)];
          pxClip(sx + k + (y < 18 ? sway : 0), y, col);
        }
      }
    }
    // Overhanging soft green temple garden maple/momiji leaves at upper-left
    const leafSway = Math.sin(a * 2) * 0.8;
    const clusters = [[12, 13, 6], [19, 11, 5], [24, 15, 4], [10, 19, 4]];
    for (const [lx, ly, r] of clusters) {
      ovalClip(lx + leafSway * 0.5, ly + Math.abs(leafSway) * 0.3, r, r * 0.7, (x, y, u, v) => {
        if (v > 0.35) return MAPLE[0];
        if (u < -0.1 && v < -0.1) return MAPLE[2];
        return MAPLE[1];
      });
    }

    // 3. Rolling velvety emerald-jade moss mounds (kokedera floor!)
    for (let y = 26; y <= 49; y++) {
      for (let x = X0 + 2; x <= X1 - 2; x++) {
        // Three undulating moss hills
        const h1 = 29 + Math.sin(x * 0.14) * 2.5 + Math.cos(x * 0.08 + 1.2) * 1.8;
        if (y < h1) continue;
        // Soft plush velvety moss texture grain
        const lump = Math.sin(x * 0.38) * Math.cos(y * 0.42);
        const dither = ((x * 5 + y * 11) % 7 === 0) ? 1 : 0;
        let mi = 2;
        if (y < h1 + 3) mi = 4;
        else if (y < 36) mi = 3;
        else if (y > 44) mi = 1;
        mi += (lump > 0.45 ? 1 : (lump < -0.45 ? -1 : 0)) + (dither && mi < 4 ? 1 : 0);
        // Subtle darker moss recess right beside far ridge
        if (y === Math.ceil(h1)) mi = 5;
        pxClip(x, y, MOSS[Math.max(0, Math.min(5, mi))]);
      }
    }

    // 4. Tiny mossy stone lantern (tōrō) nestled on upper-right mound with warm breathing candle glow!
    const lx = 46, ly = 26;
    // Pedestal & shaft
    for (let y = ly + 1; y <= ly + 8; y++) {
      pxClip(lx - 1, y, STONE[1]); pxClip(lx, y, STONE[2]); pxClip(lx + 1, y, STONE[0]);
    }
    // Firebox & warm breathing lantern glow inside!
    const glowIdx = Math.sin(a * 2) > 0.2 ? 2 : (Math.sin(a * 2) > -0.4 ? 1 : 0);
    for (let y = ly - 3; y <= ly; y++) {
      pxClip(lx - 2, y, STONE[1]);
      pxClip(lx - 1, y, LANTERN_GLOW[glowIdx]);
      pxClip(lx, y, LANTERN_GLOW[Math.min(2, glowIdx + 1)]);
      pxClip(lx + 1, y, LANTERN_GLOW[glowIdx]);
      pxClip(lx + 2, y, STONE[0]);
    }
    // Curved stone roof hat dusted with bright emerald moss
    for (let x = lx - 4; x <= lx + 4; x++) {
      const dx = Math.abs(x - lx);
      pxClip(x, ly - 4, dx > 2 ? STONE[1] : STONE[3]);
      if (dx <= 3) pxClip(x, ly - 5, x < lx ? MOSS[4] : STONE[2]);
    }
    pxClip(lx, ly - 6, STONE[3]);

    // 5. Wet smooth flat stepping stones (tobi-ishi) winding through the emerald moss
    const stones = [
      [21, 39, 6.2, 2.8],
      [32, 43, 5.5, 2.5],
      [39, 36, 4.6, 2.1],
      [14, 44, 4.4, 2.0],
      [50, 42, 4.8, 2.2]
    ];
    for (const [sx, sy, rx, ry] of stones) {
      // Soft dark damp moss halo under stone edge
      ovalClip(sx, sy + 1.1, rx + 0.8, ry + 0.6, MOSS[0]);
      ovalClip(sx, sy, rx, ry, (x, y, u, v) => {
        if (v > 0.45) return STONE[0];
        if (u < -0.25 && v < -0.2) return STONE[4]; // wet sky sheen
        if (v < -0.1) return STONE[3];
        return STONE[2];
      });
    }

    // 6. Dark cedar wooden veranda deck (engawa 濡れ縁) along bottom edge catching rain sheen!
    const deckTop = 48;
    for (let y = deckTop; y <= Y1 - 2; y++) {
      const plankIdx = Math.floor((y - deckTop) / 4);
      const isSeam = (y - deckTop) % 4 === 0;
      for (let x = X0 + 2; x <= X1 - 2; x++) {
        if (y === deckTop) {
          pxClip(x, y, WET_SHEEN[1]); // glistening front cedar bevel edge
        } else if (isSeam) {
          pxClip(x, y, ENGAWA[0]);
        } else {
          const grain = ((x + plankIdx * 13) % 11 === 0) ? 1 : 0;
          const wetBand = Math.sin(x * 0.16 + y * 0.35) > 0.80 && y > deckTop && y < 56;
          if (wetBand) {
            pxClip(x, y, WET_SHEEN[0]);
          } else {
            pxClip(x, y, ENGAWA[plankIdx === 0 ? 2 + (grain ? 1 : 0) : 1 + grain]);
          }
        }
      }
    }
    // Corner cedar pillar post rising softly on far right framing the veranda
    for (let y = Y0 + 2; y <= Y1 - 2; y++) {
      pxClip(57, y, ENGAWA[1]);
      pxClip(58, y, ENGAWA[2]);
      pxClip(59, y, ENGAWA[0]);
      pxClip(60, y, ENGAWA[0]);
    }

    // 7. Expanding shimmering raindrop ripples on moss, stepping stones & wet engawa!
    for (const [rx, ry, off, isMoss] of ripples) {
      const t = ((f + off) % 24) / 24;
      if (t < 0.78) {
        const rad = 1.0 + t * 4.2;
        const col = t < 0.35 ? RAIN[2] : (isMoss ? WET_SHEEN[2] : WET_SHEEN[1]);
        for (let k = 0; k < 16; k++) {
          const ra = k * Math.PI / 8;
          const wx = rx + Math.cos(ra) * rad;
          const wy = ry + Math.sin(ra) * (rad * 0.42);
          pxClip(wx, wy, col);
        }
        // Tiny vertical bounce droplet right at splash start
        if (t < 0.16) {
          pxClip(rx, ry - 2, RAIN[2]);
        }
      }
    }

    // Subtle raindrop patters glistening softly on wet cedar engawa planks
    for (const [ex, ey, eoff] of [[18, 51, 6], [44, 54, 18]]) {
      const et = ((f + eoff) % 24) / 24;
      if (et < 0.55) {
        const er = 1.0 + et * 2.5;
        const ecol = et < 0.25 ? WET_SHEEN[2] : WET_SHEEN[1];
        pxClip(ex - er, ey, ecol);
        pxClip(ex + er, ey, ecol);
        if (et < 0.3) pxClip(ex, ey - 1, WET_SHEEN[2]);
      }
    }

    // 8. Fine diagonal animated rain streaks falling across the whole diorama!
    for (const d of drops) {
      const t = ((f + d.phase) % 24) / 24;
      const yHead = Y0 + 2 + t * 56;
      const xHead = d.bx - t * 14;
      for (let k = 0; k < d.len; k++) {
        const sx = xHead + k * 0.25;
        const sy = yHead - k;
        pxClip(sx, sy, k === 0 ? RAIN[2] : (k < 2 ? RAIN[1] : RAIN[0]));
      }
    }

    // 9. Crisp dark rounded-rect outer diorama frame border (>=2px margin everywhere!)
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const inOuter = insideRoundedRect(x, y, X0, Y0, X1, Y1, RAD);
        if (!inOuter) continue;
        const inInner = insideRoundedRect(x, y, X0 + 2, Y0 + 2, X1 - 2, Y1 - 2, RAD - 1);
        if (inInner) continue;
        const inMid = insideRoundedRect(x, y, X0 + 1, Y0 + 1, X1 - 1, Y1 - 1, RAD - 0.5);
        if (!inMid) {
          main[y * N + x] = FRAME_K;
        } else {
          // Warm dark cedar inner frame bevel
          const topLight = y <= Y0 + 3 || x <= X0 + 3;
          main[y * N + x] = topLight ? FRAME_W[2] : FRAME_W[0];
        }
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moss_temple_rain_garden_16bit;
},
function(){
const curled_goat_ears_16bit = (() => {
  // ふわふわ横向きのヤギ耳　12fps・48コマ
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
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = rgb("#2e1e1c");
  const CREAM = [rgb("#9c7e65"), rgb("#bfa184"), rgb("#dec6a9"), rgb("#f2e4ce"), rgb("#fff8eb")];
  const INNER = [rgb("#a86560"), rgb("#d18980"), rgb("#edada2"), rgb("#fcd3cb")];
  const HORN = [rgb("#5e4736"), rgb("#876b54"), rgb("#b09276"), rgb("#d4b99b")];
  const TICK = [rgb("#d4a448"), rgb("#ffe082")];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, cFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof cFn === "function" ? cFn(x, y, u, v) : cFn);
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
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Draw one wide fluffy sideways curled goat ear extending outward from (baseX, baseY)
  function drawEar(side, baseX, baseY, perk, curl) {
    part(() => {
      // Sample smooth ear spine from skull attachment outward (~18.5px long) for ~84% occupancy!
      const len = 18.2;
      const steps = 44;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps; // 0 base .. 1 fluffy tip
        // Sideways outward sweep with slight droop mid-ear and cute curled-up tip when perked!
        const ex = baseX + side * (t * len);
        const droop = Math.sin(t * Math.PI) * (3.6 - perk * 4.2);
        const tipCurl = Math.pow(t, 2.2) * (-2.6 - perk * 4.5 - curl * 2.2);
        const ey = baseY + droop + tipCurl;
        // Plush broad middle tapering to rounded ear tip
        const hw = 4.6 * Math.sin(Math.pow(t, 0.58) * Math.PI * 0.92) + (1 - t) * 2.1;
        // Subtle fluffy fur wave bumps along lower outer rim
        const fluff = Math.sin(t * 16) * 0.65;

        for (let dy = -Math.ceil(hw + 1.5); dy <= Math.ceil(hw + 1.5); dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const v = dy / (hw || 1);
            if (Math.abs(dy) > hw + (dy > 0 ? fluff : 0.2)) continue;
            // Inner soft blush ear hollow occupies center-lower face from base to t=0.82
            const inEar = t > 0.08 && t < 0.84 && v > -0.45 && v < 0.55;
            if (inEar) {
              const iv = (v - 0.05) / 0.5;
              let ii = 2;
              if (iv < -0.35 || t > 0.72) ii = 1;
              if (t < 0.28) ii = 0;
              if (iv > 0.25 && t < 0.65) ii = 3;
              px(ex + dx, ey + dy, INNER[ii]);
            } else {
              // Fluffy cream wool edge rim
              let ci = 3;
              if (dy < -hw * 0.45) ci = 4;
              else if (dy > hw * 0.52) ci = 1;
              else if (dy > hw * 0.18) ci = 2;
              if (t > 0.86 && dy < 0) ci = 4;
              px(ex + dx, ey + dy, CREAM[ci]);
            }
          }
        }
      }
      // Cute fluffy cream wool tuft curling right into the base of the ear!
      oval(baseX + side * 3.5, baseY + 0.5 - perk * 0.8, 3.2, 2.5, (x, y, u, v) => v < -0.2 ? CREAM[4] : (v > 0.4 ? CREAM[1] : CREAM[3]));
      oval(baseX + side * 6.5, baseY - 0.5 - perk * 1.1, 2.2, 1.8, CREAM[3]);
    }, K);
  }

  function render(f) {
    // Alternating attentive goat-ear listening flicks!
    const t = (f % 48) / 48;
    // Left ear perks briskly around t=0.10..0.38
    const lWave = t > 0.05 && t < 0.42 ? Math.sin(((t - 0.05) / 0.37) * Math.PI) : 0;
    const lPerk = Math.pow(lWave, 1.2) * (0.85 + 0.15 * Math.sin(t * Math.PI * 10));
    // Right ear perks briskly around t=0.55..0.92
    const rWave = t > 0.52 && t < 0.89 ? Math.sin(((t - 0.52) / 0.37) * Math.PI) : 0;
    const rPerk = Math.pow(rWave, 1.2) * (0.85 + 0.15 * Math.sin(t * Math.PI * 10));

    const crownY = 36 - (lPerk + rPerk) * 0.6;

    // 1. Two cute tiny ribbed goat horn nubs curving gracefully upward-outward from the forehead crown
    for (const side of [-1, 1]) {
      const sway = side < 0 ? lPerk * 0.8 : rPerk * 0.8;
      part(() => {
        for (let i = 0; i <= 16; i++) {
          const u = i / 16;
          const hx = 34 + side * (5.2 + u * 4.8);
          const hy = crownY - 6.5 - u * 10.5 + sway;
          const rad = 2.6 * (1 - u * 0.68);
          oval(hx, hy, rad, rad, (x, y, ux, uy) => {
            // Subtle characteristic ribbed ring grooves on goat horns
            const rib = (Math.floor(u * 5.5) % 2 === 0) ? 0 : 1;
            if (ux < -0.25 && uy < -0.1) return HORN[3];
            if (ux > 0.35) return HORN[0];
            return HORN[1 + rib];
          });
        }
      }, K);
    }

    // 2. Wide fluffy sideways curled goat ears! (Spanning ~57px -> ~84% width occupancy!)
    drawEar(-1, 28, crownY + 0.5, lPerk, Math.sin(t * Math.PI * 2) * 0.25);
    drawEar(1, 40, crownY + 0.5, rPerk, Math.sin(t * Math.PI * 2 + Math.PI) * 0.25);

    // 3. Cute soft curved cream forehead/crown patch connecting both ears unmistakably as goat ears!
    part(() => {
      oval(34, crownY + 1, 11.5, 7.6, (x, y, u, v) => {
        if (v > 0.45) return CREAM[1];
        if (v > 0.15) return CREAM[2];
        if (u < -0.15 && v < -0.25) return CREAM[4];
        return CREAM[3];
      });
      // Fluffy curly center crown tufts / bangs
      oval(34, crownY - 5.5, 6.2, 3.6, (x, y, u, v) => v < -0.1 ? CREAM[4] : CREAM[3]);
      oval(28.5, crownY - 3.5, 3.8, 3.0, (x, y, u, v) => v < -0.15 ? CREAM[4] : CREAM[2]);
      oval(39.5, crownY - 3.5, 3.8, 3.0, (x, y, u, v) => v < -0.15 ? CREAM[4] : CREAM[2]);
      // Subtle soft brow wisps suggesting goat forehead contour without stealing focus from the ears!
      oval(31, crownY + 4.5, 2.2, 1.5, CREAM[2]);
      oval(37, crownY + 4.5, 2.2, 1.5, CREAM[2]);
      oval(34, crownY + 6.0, 4.5, 2.0, (x, y, u, v) => v > 0.3 ? CREAM[0] : CREAM[2]);
      // Delicate tuft crease lines
      px(33, crownY - 7, CREAM[2]);
      px(35, crownY - 6, CREAM[1]);
    }, K);

    // 4. Playful little listening flick ticks popping beside whichever ear just twitched up!
    if (lPerk > 0.45) {
      part(() => {
        seg(10, 22, 13, 25, TICK[1]);
        seg(14, 19, 15, 23, TICK[0]);
      }, K);
    }
    if (rPerk > 0.45) {
      part(() => {
        seg(58, 22, 55, 25, TICK[1]);
        seg(54, 19, 53, 23, TICK[0]);
      }, K);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return curled_goat_ears_16bit;
},
function(){
const woven_wheat_harvest_knot_16bit = (() => {
  // 黄金の麦穂で編んだ収穫の飾り　12fps・48コマ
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
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = rgb("#2e1a12");
  const WHEAT = [rgb("#6e3b14"), rgb("#9c5b1b"), rgb("#c98324"), rgb("#ebb230"), rgb("#ffd95e"), rgb("#fff5ad")];
  const RIBBON = [rgb("#5e0f20"), rgb("#9c1c2e"), rgb("#d1323b"), rgb("#f25c54"), rgb("#ff9c8f")];
  const TWINE = [rgb("#5c3a1e"), rgb("#946336"), rgb("#c99455")];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, cFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof cFn === "function" ? cFn(x, y, u, v) : cFn);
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
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Draw one plump sculpted golden wheat grain kernel rotated along stalk angle
  function drawKernel(cx, cy, ang, gleam) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let ly = -1.3; ly <= 1.3; ly += 0.65) {
      for (let lx = -2.2; lx <= 2.2; lx += 0.65) {
        if ((lx * lx) / 5.0 + (ly * ly) / 1.9 > 1) continue;
        const wx = cx + lx * ca - ly * sa;
        const wy = cy + lx * sa + ly * ca;
        let wi = ly < -0.25 ? 4 : (ly > 0.45 ? 1 : 3);
        if (lx < -0.8) wi = Math.max(0, wi - 1);
        if (gleam > 0.45) wi = Math.min(5, wi + (gleam > 0.72 ? 2 : 1));
        px(wx, wy, WHEAT[wi]);
      }
    }
  }

  // Draw a fanning golden wheat ear head with crisp whiskers/awns
  function drawWheatHead(bx, by, ang, len, wavePos, key) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const gleam = Math.max(0, 1 - Math.abs(key - wavePos) / 0.16);
    part(() => {
      // Stalk stem spine
      seg(bx, by, bx + ca * (len + 3), by + sa * (len + 3), WHEAT[1]);
      // Delicate golden wheat awns/whiskers flaring off tip
      for (const s of [-0.25, 0, 0.25]) {
        const ax = bx + ca * len + nx * (s * 4);
        const ay = by + sa * len + ny * (s * 4);
        seg(ax, ay, ax + Math.cos(ang + s) * 5.2, ay + Math.sin(ang + s) * 5.2, WHEAT[gleam > 0.4 ? 5 : 4]);
      }
      // Paired plump overlapping wheat kernels running down the ear
      const pairs = 4;
      for (let p = 0; p < pairs; p++) {
        const t = 0.22 + (p / pairs) * 0.72;
        const px0 = bx + ca * (len * t);
        const py0 = by + sa * (len * t);
        const spread = 2.0 + Math.sin(t * Math.PI) * 0.7;
        drawKernel(px0 + nx * spread, py0 + ny * spread, ang + 0.52, gleam);
        drawKernel(px0 - nx * spread, py0 - ny * spread, ang - 0.52, gleam * 0.9);
      }
    }, K);
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    const sway = Math.sin(a) * 2.2;
    const wavePos = ((f * 1.3) % 48) / 48;
    const cx = 34;

    // 1. Small rustic hanging twine loop crowning top of wheat wreath (tightened vertical span -> ~82% occ)
    part(() => {
      for (let t = 0; t <= 16; t++) {
        const u = t / 16;
        const ang = Math.PI + u * Math.PI;
        px(cx + Math.cos(ang) * 4.0, 13 + Math.sin(ang) * 4.5, TWINE[u < 0.5 ? 2 : 1]);
        px(cx + Math.cos(ang) * 3.0, 13 + Math.sin(ang) * 3.5, TWINE[0]);
      }
    }, K);

    // 2. Braided oval harvest wheat wreath knot (crisscross golden plaited loop!)
    const ringCx = cx, ringCy = 25.5, rx = 12.6, ry = 11.2;
    part(() => {
      // Delicate outer golden wheat crown awns radiating behind wreath top
      for (let i = -3; i <= 3; i++) {
        const ang = -Math.PI / 2 + i * 0.36;
        const sx = ringCx + Math.cos(ang) * (rx + 2);
        const sy = ringCy + Math.sin(ang) * (ry + 2);
        seg(sx, sy, sx + Math.cos(ang) * 4.5, sy + Math.sin(ang) * 4.5, WHEAT[i % 2 === 0 ? 4 : 3]);
      }

      // Lush woven golden plait ring around ellipse
      const segs = 28;
      for (let i = 0; i < segs; i++) {
        const t = i / segs;
        const ang = t * Math.PI * 2;
        const wx = ringCx + Math.cos(ang) * rx;
        const wy = ringCy + Math.sin(ang) * ry;
        const gleam = Math.max(0, 1 - Math.abs(t - wavePos) / 0.14);
        // Alternating herringbone grain pairs weaving tightly around the loop
        const tang = ang + Math.PI / 2;
        const nx = Math.cos(ang), ny = Math.sin(ang);
        drawKernel(wx + nx * 1.9, wy + ny * 1.9, tang + 0.55, gleam);
        drawKernel(wx - nx * 1.9, wy - ny * 1.9, tang - 0.55, gleam * 0.85);
      }
    }, K);

    // 3. Lower fanned tassel of heavy golden wheat heads bursting below the tied waist!
    const waistY = 37;
    drawWheatHead(cx - 2, waistY + 2, Math.PI * 0.72, 13, wavePos, 0.18);
    drawWheatHead(cx + 2, waistY + 2, Math.PI * 0.28, 13, wavePos, 0.82);
    drawWheatHead(cx - 1, waistY + 3, Math.PI * 0.60, 14, wavePos, 0.38);
    drawWheatHead(cx + 1, waistY + 3, Math.PI * 0.40, 14, wavePos, 0.62);
    drawWheatHead(cx, waistY + 4, Math.PI * 0.50, 14.5, wavePos, 0.50);

    // 4. Vibrant crimson satin ribbon waist wrap, fluttering tails & charming bow!
    part(() => {
      // Swaying swallowtail ribbon streamers hanging gracefully down sides
      for (const side of [-1, 1]) {
        const tailSway = sway * (side < 0 ? 1.0 : 0.82);
        for (let t = 0; t <= 16; t++) {
          const u = t / 16;
          const tx = cx + side * (3.5 + u * 6.5) + tailSway * u * u;
          const ty = waistY + 2 + u * 16.5;
          const hw = 2.0 + u * 0.9;
          for (let w = -hw; w <= hw; w++) {
            // Swallowtail V-notch cutout at tip
            if (u > 0.85 && Math.abs(w) < (u - 0.85) * 14) continue;
            let ri = 2;
            if (w < -0.5) ri = 3;
            if (w < -1.3) ri = 4;
            if (w > 1.2) ri = 1;
            px(tx + w, ty, RIBBON[ri]);
          }
        }
      }
      // Tied waist sash collar
      for (let y = waistY - 3; y <= waistY + 3; y++) {
        for (let x = cx - 7; x <= cx + 7; x++) {
          const v = (y - waistY) / 3;
          px(x, y, RIBBON[v < -0.35 ? 3 : (v > 0.45 ? 0 : 2)]);
        }
      }
      // Plump left & right bow loops gently bobbing with the breeze!
      const lLift = sway * 0.35;
      oval(cx - 8.5, waistY - 0.5 - lLift, 6.2, 4.2, (x, y, u, v) => {
        if (Math.abs(u) < 0.3 && Math.abs(v) < 0.28) return RIBBON[0];
        if (v < -0.3) return RIBBON[3];
        if (v > 0.38) return RIBBON[1];
        return RIBBON[2];
      });
      oval(cx + 8.5, waistY - 0.5 + lLift, 6.2, 4.2, (x, y, u, v) => {
        if (Math.abs(u) < 0.3 && Math.abs(v) < 0.28) return RIBBON[0];
        if (v < -0.3) return RIBBON[3];
        if (v > 0.38) return RIBBON[1];
        return RIBBON[2];
      });
      // Center satin knot highlight
      oval(cx, waistY, 3.6, 3.2, (x, y, u, v) => {
        if (u < -0.2 && v < -0.2) return RIBBON[4];
        if (v > 0.35) return RIBBON[0];
        return RIBBON[2];
      });
    }, K);

    // 5. Crisp harvest twinkle stars shimmering around golden wheat wreath!
    const sp1 = (f + 4) % 48;
    if (sp1 < 8) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][sp1];
      if (r > 0) {
        part(() => {
          px(18, 17, WHEAT[5]);
          for (let i = 1; i <= r; i++) {
            px(18 - i, 17, WHEAT[4]); px(18 + i, 17, WHEAT[4]);
            px(18, 17 - i, WHEAT[4]); px(18, 17 + i, WHEAT[4]);
          }
        }, K);
      }
    }
    const sp2 = (f + 28) % 48;
    if (sp2 < 7) {
      const r = [0, 1, 2, 2, 1, 0, 0][sp2];
      if (r > 0) {
        part(() => {
          px(50, 29, WHEAT[5]);
          for (let i = 1; i <= r; i++) {
            px(50 - i, 29, WHEAT[4]); px(50 + i, 29, WHEAT[4]);
            px(50, 29 - i, WHEAT[4]); px(50, 29 + i, WHEAT[4]);
          }
        }, K);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return woven_wheat_harvest_knot_16bit;
}
]);
