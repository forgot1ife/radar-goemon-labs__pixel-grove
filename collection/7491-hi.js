window.pixelBatch("7491-hi",[
function(){
const coastal_wave_cut_notch_hi = (() => {
  // 海岸の波食窪み崖　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_ROCK = rgb("#26171f");
  const K_SEA = rgb("#12395e");
  const ROCK = [
    rgb("#2b181c"), rgb("#422523"), rgb("#5c352b"), rgb("#784633"),
    rgb("#965b3d"), rgb("#b5734a"), rgb("#d19260"), rgb("#e8b482"), rgb("#f5cfa2")
  ];
  const WET_DARK = rgb("#1f141c");
  const WET_MID = rgb("#302129");
  const BARNACLE = rgb("#8c837c");
  const GRASS = [
    rgb("#153822"), rgb("#21522c"), rgb("#337338"), rgb("#4f9642"),
    rgb("#76ba4e"), rgb("#a7db69"), rgb("#d6f296")
  ];
  const SEA = [
    rgb("#092445"), rgb("#0e3a69"), rgb("#165691"), rgb("#2178ba"),
    rgb("#389fe0"), rgb("#6cc7f5"), rgb("#ade8ff"), rgb("#e0f8ff")
  ];
  const FOAM = [rgb("#b8e7f7"), rgb("#dff8ff"), rgb("#ffffff")];
  const DAISY_W = rgb("#fff8db");
  const DAISY_Y = rgb("#ffcf40");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d = 0.42) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const fn = typeof c === "function";
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? c(x, y) : c);
      }
    }
  }

  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const qx = x0 + (x1 - x0) * i / n, qy = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(qx, qy, c);
      else for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx * dx + dy * dy <= 1) px(qx + dx, qy + dy, c);
    }
  }

  function part(fn, edge = K_ROCK) {
    cur = tmp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = fb;
    if (x1b < x0b) return;
    const lx0 = Math.max(4, x0b - 1), lx1 = Math.min(N - 5, x1b + 1);
    const ly0 = Math.max(4, y0b - 1), ly1 = Math.min(N - 5, y1b + 1);
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * N + x;
        if (tmp[i]) { fb[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) fb[i] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) tmp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function sandstoneShade(x, y) {
    const warp = vnoise(x * 0.08, y * 0.08) * 3.5;
    const bed = (y + x * 0.14 + Math.sin(x * 0.11) * 3.2 + warp) / 9.2;
    const bedFrac = bed - Math.floor(bed);
    const grit = vnoise(x * 0.35, y * 0.35);
    const fine = hash2(x, y);
    let lum = 0.44 + (Math.floor(bed) % 3) * 0.13 + (grit - 0.5) * 0.18;
    // Sedimentary dark bedding seam lines
    if (bedFrac < 0.13) lum -= 0.28;
    else if (bedFrac > 0.86) lum += 0.10;
    if (fine > 0.94) lum -= 0.12;
    else if (fine < 0.05) lum += 0.10;

    // Deep recessed shadowed crescent wave-cut notch cavity
    const nd = Math.pow((x - 99) / 31, 2) + Math.pow((y - 94) / 21, 2);
    if (nd < 1.3 && x < 112 && y > 68 && y < 114) {
      if (y > 101) {
        if (fine > 0.86 && x > 92 && y < 109) return BARNACLE;
        return bayer(x, y) > 0.45 ? WET_DARK : WET_MID;
      }
      lum = nd < 0.72 ? 0.08 + (grit * 0.1) : lum * 0.42;
    }
    // Sunlit upper sandstone overhang lip
    if (x < 68 && y > 40 && y < 65) lum += 0.18;
    if (x > 134) lum -= 0.16;
    return pick(ROCK, lum, x, y, 0.48);
  }

  // Precompute static sandstone cliff & cutaway rock seabed
  fb.fill(0);
  part(() => {
    const cliff = [
      [47, 40], [84, 28], [136, 30], [146, 42], [146, 128],
      [104, 134], [65, 123],
      // Deep crescent wave-cut notch carving inward!
      [81, 113], [108, 108], [118, 96], [111, 80], [85, 70],
      [51, 68], [37, 61], [40, 47]
    ];
    poly(cliff, sandstoneShade);

    // Chiseled sedimentary fracture seams & vertical stress fissures
    seg(80, 35, 136, 39, ROCK[1], 1);
    seg(54, 49, 132, 52, ROCK[1], 1);
    seg(46, 61, 109, 63, ROCK[2], 1);
    seg(115, 64, 142, 66, ROCK[1], 1);
    seg(120, 82, 144, 84, ROCK[1], 1);
    seg(118, 101, 142, 104, ROCK[0], 1);
    seg(59, 44, 57, 65, ROCK[1], 1);
    seg(98, 42, 101, 69, ROCK[1], 1);
    seg(129, 52, 127, 99, ROCK[1], 1);

    // Glistening wet dark band & tiny white mineral drip streaks on notch interior
    for (let y = 78; y <= 108; y++) {
      const wx = 110 + Math.round(Math.sin(y * 0.25) * 3);
      px(wx, y, WET_DARK);
      px(wx + 1, y, ROCK[0]);
      if (y % 5 === 0) px(wx - 1, y, SEA[5]);
    }
    // Bright sunlit upper overhang rim highlight
    seg(42, 51, 58, 51, ROCK[8], 2);
    seg(44, 54, 72, 54, ROCK[7], 1);
    // Tiny subtle pebble shelves at notch lip
    px(44, 62, ROCK[8]); px(45, 62, ROCK[6]);
  });
  const staticCliff = new Uint32Array(fb);

  // Precompute base grass turf crown (static part)
  fb.fill(0);
  part(() => {
    poly([
      [37, 45], [52, 30], [83, 23], [116, 23], [142, 30],
      [146, 40], [130, 44], [108, 40], [87, 45], [63, 42], [42, 49]
    ], (x, y) => {
      const n = vnoise(x * 0.22, y * 0.22);
      const t = (y - 23) / 26;
      let lum = 0.88 - t * 0.72 + (n - 0.5) * 0.26;
      if (y < 28) lum += 0.14;
      if (y > 41) lum -= 0.16;
      return pick(GRASS, lum, x, y, 0.44);
    });
    // Overhanging shaggy turf clumps hugging cliff lip
    for (const tx of [46, 62, 84, 106, 125, 138]) {
      poly([[tx - 4, 42], [tx + 4, 42], [tx + 2, 47], [tx - 1, 49]], (x, y) => pick(GRASS, y < 44 ? 0.45 : 0.15, x, y));
    }
    // Tiny wild coastal daisies perched along sunlit turf
    for (const [dx, dy] of [[73, 30], [103, 28], [120, 32], [58, 34]]) {
      px(dx - 1, dy, DAISY_W); px(dx + 1, dy, DAISY_W);
      px(dx, dy - 1, DAISY_W); px(dx, dy + 1, DAISY_W);
      px(dx, dy, DAISY_Y);
    }
  }, rgb("#152c1c"));
  const staticTurf = new Uint32Array(fb);

  function render(f) {
    fb.fill(0);
    const ph = (f / 48) * Math.PI * 2;
    const surge = 0.5 - 0.5 * Math.cos(ph); // 0 pulled back, 1 surging deep into notch
    const breeze = Math.sin(ph);

    for (let i = 0; i < N * N; i++) {
      if (staticCliff[i]) fb[i] = staticCliff[i];
      else if (staticTurf[i]) fb[i] = staticTurf[i];
    }

    // Gentle swaying meadow grass blades along cliff crown
    const tufts = [[49, 32], [67, 26], [89, 24], [112, 24], [131, 28]];
    for (let i = 0; i < tufts.length; i++) {
      const [tx, ty] = tufts[i];
      const sw = Math.round(Math.sin(ph + i * 0.7) * 2.2);
      seg(tx, ty, tx + sw, ty - 5, GRASS[4], 1);
      px(tx + sw, ty - 5, GRASS[6]);
      seg(tx + 3, ty + 1, tx + 3 + sw, ty - 3, GRASS[3], 1);
    }

    // Cutaway translucent ocean water slab entering right into the notch floor!
    part(() => {
      poly([
        [16, 108], [65, 106], [111, 106], [113, 116], [106, 136], [23, 136], [16, 122]
      ], (x, y) => {
        const v = (y - 106) / 30;
        const caustic = Math.sin(x * 0.19 - ph * 2 + Math.sin(y * 0.25) * 1.3) * 0.08;
        let lum = 0.68 - v * 0.58 + caustic;
        if (x > 88 && y < 120) lum -= 0.14; // recessed overhang water shadow
        return pick(SEA, lum, x, y, 0.4);
      });
      // Rocky cutaway seabed ledge on lower right
      poly([[98, 122], [115, 116], [144, 120], [146, 128], [106, 136]], (x, y) => {
        const n = vnoise(x * 0.25, y * 0.25);
        return pick(ROCK, 0.18 + (136 - y) * 0.015 + (n - 0.5) * 0.12, x, y, 0.42);
      });
      // Subtle shimmering water surface ripple bands across slab top
      for (let x = 20; x <= 104; x++) {
        const wOff = Math.sin(x * 0.19 - ph * 2) * 2.3;
        const wy = Math.round(106 + wOff);
        px(x, wy, SEA[6]);
        px(x, wy + 1, SEA[5]);
        if ((x + Math.floor(f * 0.8)) % 14 < 4) px(x, wy, FOAM[1]);
      }
      // Subsurface flowing light streaks
      for (let k = 0; k < 4; k++) {
        const lx = 24 + ((k * 23 + f * 1.4) % 72);
        const ly = 117 + (k % 3) * 5;
        seg(lx, ly, lx + 8, ly, SEA[4], 1);
      }
    }, K_SEA);

    // Lively curling white-crested wave surging deeply INTO the wave-cut notch!
    const wx = Math.round(28 + surge * 68);
    const waveH = Math.round(6 + Math.sin(surge * Math.PI) * 14);
    part(() => {
      const crest = [
        [Math.max(18, wx - 26), 108],
        [Math.max(22, wx - 14), 103 - waveH],
        [wx + 4, 99 - waveH],
        [wx + 9, 108],
        [Math.max(18, wx - 18), 111]
      ];
      poly(crest, (x, y) => {
        if (y <= 101 - waveH) return FOAM[2];
        const curlDist = Math.hypot(x - wx, y - (100 - waveH));
        if (curlDist < 6.5) return FOAM[2];
        if (curlDist < 11.5 || x >= wx - 5) return bayer(x, y) > 0.3 ? FOAM[1] : SEA[6];
        const d = (y - (99 - waveH)) / (waveH + 10);
        return pick(SEA, 0.85 - d * 0.35, x, y, 0.38);
      });
      // Lacy curling foam crest puffs along lip
      for (let i = -8; i <= 8; i++) {
        const fx = wx + i;
        const fy = Math.round(101 - waveH + Math.abs(i) * 0.52 + Math.sin(i * 0.9 + f * 0.5) * 0.8);
        if (fx > 18 && fx < 115) {
          px(fx, fy, FOAM[2]);
          px(fx, fy + 1, FOAM[1]);
          if ((i & 1) === 0) px(fx, fy - 1, FOAM[2]);
        }
      }
    }, SEA[1]);

    // Sparkling spray droplets arcing inside the shadowed notch cavity at wave peak!
    if (surge > 0.50) {
      const sp = (surge - 0.50) / 0.50;
      const drops = [
        [100, 82, -7, -8, 2], [106, 80, -3, -12, 2], [93, 84, -12, -5, 1],
        [110, 87, -5, -10, 2], [89, 89, -9, -3, 1], [103, 76, -8, -6, 1],
        [96, 92, -14, -6, 2]
      ];
      for (const [dx0, dy0, vx, vy, sz] of drops) {
        const qx = Math.round(dx0 + vx * sp);
        const qy = Math.round(dy0 + vy * sp + sp * sp * 14);
        if (qy > 68 && qy < 105 && qx > 22 && qx < 120) {
          px(qx, qy, sp < 0.65 ? FOAM[2] : FOAM[1]);
          if (sz === 2 && sp < 0.72) {
            px(qx + 1, qy, FOAM[1]);
            px(qx, qy + 1, SEA[6]);
          }
        }
      }
    }

    // Calm receding foam lace ribbons drifting back left
    const fBase = Math.round(82 - surge * 24);
    for (let k = 0; k < 5; k++) {
      const fx = Math.max(20, fBase - k * 12);
      const fy = 110 + (k % 2) * 3;
      seg(fx, fy, fx + 4, fy, FOAM[k % 2 === 0 ? 2 : 1], 1);
    }

    screen.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return coastal_wave_cut_notch_hi;
},
function(){
const bg_cork_oak_harvest_grove_hi = (() => {
  // コルク樫の森　12fps・48コマ（額縁付き背景カード・端12px透明余白）
  const N = 164;
  const X0 = 12, Y0 = 12, X1 = 151, Y1 = 151; // 140x140 => 85.4% occ, 12px margin
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const FRAME = rgb("#2b191b");
  const FRAME_HI = rgb("#593933");
  const SKY = [
    rgb("#4a9be0"), rgb("#6bb1e8"), rgb("#8fc7f0"),
    rgb("#b5dcf5"), rgb("#dbeff7"), rgb("#fff0c9")
  ];
  const CLOUD = [rgb("#cce4f5"), rgb("#e8f4fc"), rgb("#f7fbff"), rgb("#fffdf2")];
  const DHILL = [rgb("#5c7d45"), rgb("#759650"), rgb("#91af5d"), rgb("#b0c76f")];
  const GRASS = [
    rgb("#4a6e2b"), rgb("#638a36"), rgb("#82a642"),
    rgb("#a3be50"), rgb("#c4cf60"), rgb("#e0cf72")
  ];
  const PATH = [rgb("#94693a"), rgb("#b5864e"), rgb("#d1a66a"), rgb("#e8c88e")];
  // Warm freshly stripped terracotta-red cork oak trunks
  const CORK = [
    rgb("#3d1614"), rgb("#63231d"), rgb("#8f3425"),
    rgb("#ba4c2f"), rgb("#de6e3e"), rgb("#f2975e"), rgb("#ffbf88")
  ];
  // Rugged unstripped grey-brown cork bark above cut line
  const BARK = [rgb("#302824"), rgb("#4f433a"), rgb("#706053"), rgb("#948070")];
  // Mediterranean olive-emerald canopy foliage
  const LEAF = [
    rgb("#163624"), rgb("#244f2f"), rgb("#396e39"),
    rgb("#589143"), rgb("#80b550"), rgb("#add467"), rgb("#daf095")
  ];
  const SUN_A = rgb("#fff8c4");
  const SUN_B = rgb("#ffe378");
  const POPPY = rgb("#e64539");
  const BUTTER = rgb("#ffe359");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d = 0.48) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < X0 + 1 || x > X1 - 1 || y < Y0 + 1 || y > Y1 - 1 || !c) return;
    buf[y * N + x] = c;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function drawCanopy(cx, cy, w, h, sway, sunBoost) {
    const clusters = [
      [cx - w * 0.46 + sway, cy + 3, w * 0.42, h * 0.54],
      [cx + w * 0.44 + sway, cy + 4, w * 0.40, h * 0.52],
      [cx - w * 0.22 + sway, cy - h * 0.24, w * 0.42, h * 0.48],
      [cx + w * 0.25 + sway, cy - h * 0.20, w * 0.38, h * 0.44],
      [cx + sway, cy - 3, w * 0.56, h * 0.62]
    ];
    for (const [qx, qy, rx, ry] of clusters) {
      ellipse(qx, qy, rx, ry, (x, y, u, v) => {
        const n = vnoise(x * 0.24, y * 0.24);
        const lit = 0.54 - u * 0.34 - v * 0.58 + (n - 0.5) * 0.36 + sunBoost;
        return pick(LEAF, lit, x, y, 0.55);
      });
    }
    // Crisp individual sunlit leaf flecks along top canopy rim
    for (let i = 0; i < 16; i++) {
      const ang = Math.PI * (1.08 + (i / 15) * 0.84);
      const lx = Math.round(cx + sway + Math.cos(ang) * w * 0.68);
      const ly = Math.round(cy - 3 + Math.sin(ang) * h * 0.72);
      if (hash2(lx, i) > 0.35) px(lx, ly, LEAF[6]);
    }
  }

  function drawCorkOak(cx, yBase, tw, th, cw, ch, sway, fg) {
    const forkY = yBase - th;
    const stripY = forkY + Math.round(th * 0.25);

    // Dappled oval canopy shadow on meadow floor
    ellipse(cx + (fg ? 7 : 4), yBase + 2, cw * 0.58, fg ? 6 : 3.5, (x, y) => {
      return (hash2(x, y) > 0.28) ? GRASS[0] : GRASS[1];
    });

    // Trunk (lower vivid terracotta-red stripped cork; upper rugged grey cork bark!)
    for (let y = forkY - 4; y <= yBase; y++) {
      const t = (y - forkY) / Math.max(1, th);
      const flare = t > 0.74 ? Math.pow((t - 0.74) / 0.26, 2) * (fg ? 5.2 : 2.2) : 0;
      const swayTrunk = Math.sin(t * 2.5 + cx * 0.1) * (fg ? 1.4 : 0.4);
      const hw = tw * 0.5 + flare;
      for (let x = Math.floor(cx + swayTrunk - hw); x <= Math.ceil(cx + swayTrunk + hw); x++) {
        const u = (x - (cx + swayTrunk)) / Math.max(0.5, hw);
        const n = vnoise(x * 0.32, y * 0.20);
        if (y < stripY) {
          // Fissured grey-brown cork bark above harvest cut line
          const furrow = Math.sin(x * 0.9 + n * 2.5) * 0.15;
          px(x, y, pick(BARK, 0.54 - u * 0.38 + furrow, x, y, 0.4));
        } else {
          // Warm freshly stripped glowing terracotta-red trunk!
          if (y === stripY) { px(x, y, CORK[0]); continue; }
          if (y === stripY + 1) { px(x, y, CORK[1]); continue; }
          const grain = (hash2(x, Math.floor(y * 0.35)) - 0.5) * 0.12;
          let lit = 0.56 - u * 0.48 + (n - 0.5) * 0.16 + grain;
          if (u < -0.45 && u > -0.78) lit += 0.18; // warm morning sun rim
          if (y > yBase - 4) lit -= 0.18;
          px(x, y, pick(CORK, lit, x, y, 0.42));
        }
      }
    }

    // Spreading upper grey-bark branches reaching into foliage
    for (const dir of [-1, 1]) {
      const len = fg ? 16 : 8;
      for (let s = 0; s <= len; s++) {
        const bx = cx + dir * s;
        const by = forkY - s * 0.58;
        px(bx, by, dir < 0 ? BARK[3] : BARK[0]);
        px(bx, by + 1, BARK[1]);
        if (fg) px(bx, by + 2, BARK[0]);
      }
    }

    drawCanopy(cx, forkY - Math.round(ch * 0.62), cw, ch, sway, fg ? 0.08 : -0.05);
  }

  // Precompute static sky, distant olive hills, base meadow & winding ochre trail
  const staticBg = new Uint32Array(N * N);
  buf.fill(0);
  for (let y = Y0 + 1; y <= 82; y++) {
    const t = (y - (Y0 + 1)) / 69;
    for (let x = X0 + 1; x <= X1 - 1; x++) {
      px(x, y, pick(SKY, t, x, y, 0.62));
    }
  }
  for (let x = X0 + 1; x <= X1 - 1; x++) {
    const h1 = 72 + Math.sin(x * 0.042) * 8 + Math.cos(x * 0.021) * 4.5;
    const h2 = 90 + Math.sin(x * 0.05 + 1.8) * 7;
    for (let y = Math.round(h1); y <= Y1 - 1; y++) {
      const n = vnoise(x * 0.18, y * 0.18);
      if (y === Math.round(h1)) { px(x, y, DHILL[3]); continue; }
      const lum = y < h2 - 6 ? 0.68 + (n - 0.5) * 0.22 : 0.26 + (n - 0.5) * 0.2;
      px(x, y, pick(DHILL, lum, x, y, 0.45));
    }
  }
  for (let x = X0 + 1; x <= X1 - 1; x++) {
    const hy = 94 + Math.sin(x * 0.036 + 0.5) * 7.2;
    for (let y = Math.round(hy); y <= Y1 - 1; y++) {
      const t = (y - hy) / 55;
      const n = vnoise(x * 0.16, y * 0.16);
      const pathC = 78 + Math.sin(y * 0.07) * 18;
      const pathW = 4.8 + t * 11.5;
      if (Math.abs(x - pathC) < pathW) {
        const edge = Math.abs(x - pathC) > pathW - 2.2;
        if (edge) px(x, y, PATH[0]);
        else {
          const pTex = (hash2(x, y) - 0.5) * 0.24 + (n - 0.5) * 0.18;
          px(x, y, pick(PATH, 0.62 - t * 0.18 + pTex, x, y, 0.42));
        }
        continue;
      }
      const lum = 0.85 - t * 0.66 + (n - 0.5) * 0.24;
      px(x, y, pick(GRASS, lum, x, y, 0.48));
    }
  }
  // Tiny sunlit pebbles resting along the ochre dirt trail
  for (let i = 0; i < 18; i++) {
    const py = 104 + Math.floor(hash2(i, 7) * 44);
    const pathC = 78 + Math.sin(py * 0.07) * 18;
    const px0 = Math.round(pathC + (hash2(i, 13) - 0.5) * 14);
    px(px0, py, PATH[3]); px(px0 + 1, py + 1, PATH[0]);
  }
  staticBg.set(buf);

  function render(f) {
    buf.set(staticBg);
    const ph = (f / 48) * Math.PI * 2;
    const swayA = Math.round(Math.sin(ph) * 2.0);
    const swayB = Math.round(Math.sin(ph + 1.4) * 2.0);
    const cloudDrift = (f / 48) * 136;

    // 1. Drifting sculpted sunlit Mediterranean clouds
    for (const [bx, by, rw, rh] of [[32, 33, 18, 7.5], [104, 27, 22, 8.5]]) {
      let cx = X0 + 8 + ((bx - X0 + cloudDrift) % 136);
      const drawCloudAt = (ox) => {
        ellipse(ox, by, rw, rh, (x, y, u, v) => pick(CLOUD, 0.65 - v * 0.55 - u * 0.12, x, y, 0.48));
        ellipse(ox - rw * 0.35, by - 3.5, rw * 0.48, rh * 0.72, (x, y, u, v) => pick(CLOUD, 0.85 - v * 0.4, x, y, 0.4));
        ellipse(ox + rw * 0.32, by - 2.5, rw * 0.42, rh * 0.64, (x, y, u, v) => pick(CLOUD, 0.80 - v * 0.4, x, y, 0.4));
      };
      drawCloudAt(cx);
      if (cx + rw > X1 - 1) drawCloudAt(cx - 136);
      if (cx - rw < X0 + 1) drawCloudAt(cx + 136);
    }

    // 2. Gentle swaying dappled golden sun patches on meadow grass
    for (let y = 104; y < Y1 - 1; y += 2) {
      for (let x = X0 + 2; x < X1 - 2; x += 2) {
        const dap = Math.sin(x * 0.11 + y * 0.14 + ph) * Math.cos(x * 0.06 - ph);
        if (dap > 0.68 && buf[y * N + x] !== PATH[1] && buf[y * N + x] !== PATH[2]) {
          px(x, y, GRASS[5]);
        }
      }
    }

    // 3. Distant background cork oaks
    drawCorkOak(53, 97, 5.2, 19, 21, 16, swayB * 0.5, false);
    drawCorkOak(103, 99, 5.6, 21, 23, 17, swayA * 0.5, false);
    drawCorkOak(137, 102, 4.8, 17, 19, 14, swayB * 0.5, false);

    // 4. Hero foreground & midground cork oaks with glowing terracotta-red stripped bark!
    drawCorkOak(36, 128, 11.5, 51, 44, 30, swayA, true);
    drawCorkOak(87, 117, 8.2, 36, 33, 23, swayB, true);
    drawCorkOak(126, 138, 12.2, 56, 46, 32, swayA, true);

    // 5. Wild poppies & buttercups swaying gently in foreground meadow
    const wf = swayA > 0 ? 1 : 0;
    for (const [fx, fy, col] of [[24, 140, POPPY], [49, 135, BUTTER], [64, 144, POPPY], [100, 131, BUTTER], [109, 145, POPPY], [139, 144, BUTTER]]) {
      px(fx + wf, fy, col); px(fx + wf + 1, fy, col);
      px(fx + wf, fy + 1, col);
      px(fx, fy + 2, LEAF[2]);
    }

    // 6. Soft diagonal dithered golden sunbeam shafts & drifting pollen motes
    for (let k = 0; k < 3; k++) {
      const bx = 42 + k * 40 + Math.sin(ph + k) * 6;
      for (let s = 0; s < 96; s++) {
        const sx = Math.round(bx + s * 0.42);
        const sy = Math.round(Y0 + 3 + s * 1.15);
        if ((sx + sy + Math.floor(f / 3)) % 9 === 0) {
          px(sx, sy, s < 36 ? SUN_A : SUN_B);
        }
      }
    }
    // Fluttering golden cork oak leaf gliding smoothly across grove
    const lt = (f % 48) / 48;
    const lx = Math.round(64 + lt * 42 + Math.sin(lt * Math.PI * 4) * 6);
    const ly = Math.round(58 + lt * 70);
    px(lx, ly, LEAF[5]); px(lx + 1, ly, SUN_B); px(lx + 2, ly + 1, LEAF[4]);

    // 7. Crisp framed card border (12px transparent margin on all sides => edge=0!)
    for (let x = X0; x <= X1; x++) {
      buf[Y0 * N + x] = FRAME;
      buf[(Y0 + 1) * N + x] = FRAME_HI;
      buf[Y1 * N + x] = FRAME;
      buf[(Y1 - 1) * N + x] = FRAME;
    }
    for (let y = Y0; y <= Y1; y++) {
      buf[y * N + X0] = FRAME;
      buf[y * N + (X0 + 1)] = FRAME_HI;
      buf[y * N + X1] = FRAME;
      buf[y * N + (X1 - 1)] = FRAME;
    }
    // Gently beveled rounded corners
    const corners = [[X0, Y0], [X1, Y0], [X0, Y1], [X1, Y1]];
    for (const [cx, cy] of corners) {
      buf[cy * N + cx] = 0;
      const dx = cx === X0 ? 1 : -1, dy = cy === Y0 ? 1 : -1;
      buf[cy * N + (cx + dx)] = 0;
      buf[(cy + dy) * N + cx] = 0;
      buf[(cy + dy) * N + (cx + dx)] = FRAME;
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return bg_cork_oak_harvest_grove_hi;
},
function(){
const tin_space_rocket_toy_hi = (() => {
  // ブリキ宇宙船　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = rgb("#211626");
  const K_FLAME = rgb("#821d0c");
  const TIN = [
    rgb("#212838"), rgb("#364157"), rgb("#52607a"), rgb("#73839e"),
    rgb("#97a7c2"), rgb("#bccae0"), rgb("#dce6f2"), rgb("#f2f7fc"), rgb("#ffffff")
  ];
  const RED = [
    rgb("#420b18"), rgb("#6e1424"), rgb("#9c202e"), rgb("#c92c34"),
    rgb("#e84945"), rgb("#fa7766"), rgb("#ffb39e"), rgb("#ffe0d6")
  ];
  const GLASS = [
    rgb("#0c1830"), rgb("#142a52"), rgb("#1f4782"),
    rgb("#3675b8"), rgb("#6ec0f5"), rgb("#d1f4ff")
  ];
  const FLAME = [rgb("#99210c"), rgb("#d64b15"), rgb("#f7831e"), rgb("#ffc13b"), rgb("#fff28c"), rgb("#ffffff")];
  const RIVET = rgb("#2e374a");
  const SPARK = rgb("#fffce0");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d = 0.36) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const fn = typeof c === "function";
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? c(x, y) : c);
      }
    }
  }

  function part(fn, edge = K_OUT) {
    cur = tmp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = fb;
    if (x1b < x0b) return;
    const lx0 = Math.max(4, x0b - 1), lx1 = Math.min(N - 5, x1b + 1);
    const ly0 = Math.max(4, y0b - 1), ly1 = Math.min(N - 5, y1b + 1);
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * N + x;
        if (tmp[i]) { fb[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) fb[i] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) tmp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function halfW(y) {
    if (y < 0 || y > 82) return 0;
    const t = y / 82;
    if (t < 0.25) return Math.pow(t / 0.25, 0.72) * 20.5;
    if (t < 0.65) return 20.5 + Math.sin((t - 0.25) / 0.40 * Math.PI) * 5.2;
    return 20.5 - (t - 0.65) / 0.35 * 7.2;
  }

  const cx = 82;

  // Precompute static rocket hull (shifted cleanly by bob offset every frame!)
  fb.fill(0);
  const hullTop = 32;

  // Left & right sweeping red retro tail fins
  part(() => {
    poly([[cx - 17, 84], [cx - 41, 106], [cx - 41, 128], [cx - 26, 118], [cx - 15, 108]], (x, y) => {
      const u = (x - (cx - 41)) / 26;
      const v = (y - 84) / 44;
      if (x < cx - 38 && y < 124) return RED[6];
      let lum = 0.72 - u * 0.16 - v * 0.36;
      if (y > 116) lum -= 0.16;
      return pick(RED, lum, x, y, 0.36);
    });
    // Fin stamped tin crease lines
    for (let s = 0; s < 16; s++) {
      px(cx - 38 + s, 108 + s * 0.4, RED[6]);
      px(cx - 38 + s, 119 - s * 0.25, RED[1]);
    }

    poly([[cx + 17, 84], [cx + 41, 106], [cx + 41, 128], [cx + 26, 118], [cx + 15, 108]], (x, y) => {
      const u = (x - (cx + 15)) / 26;
      const v = (y - 84) / 44;
      let lum = 0.48 - u * 0.26 - v * 0.30;
      if (y < 96 && x < cx + 26) lum += 0.14;
      return pick(RED, lum, x, y, 0.36);
    });
    for (let s = 0; s < 16; s++) {
      px(cx + 38 - s, 108 + s * 0.4, RED[0]);
    }
  });

  // Dark exhaust nozzle bell
  part(() => {
    poly([[cx - 12, 111], [cx + 12, 111], [cx + 15, 120], [cx - 15, 120]], (x, y) => {
      const u = (x - cx) / 15;
      return pick(TIN, 0.36 - u * 0.24 - (y > 117 ? 0.14 : 0), x, y, 0.34);
    });
    // Nozzle rim ridge
    for (let x = cx - 14; x <= cx + 14; x++) px(x, 118, TIN[0]);
  });

  // Main bulbous streamlined silver & crimson tin-plate fuselage + antenna finial
  part(() => {
    // Slender chrome antenna needle
    for (let y = 21; y <= 33; y++) {
      px(cx - 1, y, TIN[7]); px(cx, y, TIN[8]); px(cx + 1, y, TIN[4]);
    }
    // Glossy spherical red nose finial
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d2 = (dx * dx + dy * dy) / 16;
      if (d2 <= 1) {
        const z = Math.sqrt(1 - d2);
        const lum = 0.28 + 0.72 * Math.max(0, -0.45 * dx / 4 - 0.55 * dy / 4 + 0.65 * z);
        px(cx + dx, 20 + dy, (dx === -1 && dy === -2) ? RED[7] : pick(RED, lum, cx + dx, 20 + dy, 0.3));
      }
    }

    for (let dy = 0; dy <= 82; dy++) {
      const y = hullTop + dy;
      const hw = halfW(dy);
      const isRed = (dy <= 18) || (dy >= 57 && dy <= 63);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / Math.max(1, hw);
        const specBand = Math.exp(-Math.pow((u + 0.36) / 0.18, 2));
        let lum = 0.52 - u * 0.44 + specBand * 0.34;
        if (dy === 19 || dy === 56 || dy === 64) lum -= 0.18; // lap seam shadow
        if (dy === 20 || dy === 65) lum += 0.12;
        if (dy >= 79) lum -= 0.14;
        // Subtle tin-plate bounce reflection on far right edge
        if (u > 0.72 && u < 0.90) lum += 0.14;
        px(x, y, isRed ? pick(RED, lum, x, y, 0.34) : pick(TIN, lum, x, y, 0.34));
      }
    }

    // Tin-plate lap seam vertical center joint & raised miniature rivets
    for (let dy = 21; dy <= 55; dy += 2) {
      px(cx - 15, hullTop + dy, RIVET);
      px(cx + 15, hullTop + dy, RIVET);
    }
    const rivets = [
      [-10, 22], [10, 22], [-15, 33], [15, 33], [-16, 46], [16, 46],
      [-13, 66], [13, 66], [-9, 77], [9, 77]
    ];
    for (const [rx, ry] of rivets) {
      px(cx + rx, hullTop + ry, RIVET);
      px(cx + rx - 1, hullTop + ry - 1, TIN[8]);
    }
  });

  // Sculpted front central red fin facing viewer
  part(() => {
    poly([[cx - 5, 92], [cx + 5, 92], [cx + 5, 127], [cx, 134], [cx - 5, 127]], (x, y) => {
      const u = (x - cx) / 5;
      let lum = 0.62 - u * 0.34 - (y - 92) / 65 * 0.16;
      if (x === cx - 3) lum += 0.22;
      return pick(RED, lum, x, y, 0.3);
    });
  });

  // Big round chrome-bezeled starry indigo porthole glass
  part(() => {
    const py = 72;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 13.0) continue;
        if (d >= 9.2) {
          // Polished chrome rivet bezel ring
          const lum = 0.56 - (dx + dy) / 22 * 0.45 + (d > 11.4 ? -0.15 : 0.12);
          px(cx + dx, py + dy, pick(TIN, lum, cx + dx, py + dy, 0.28));
        } else {
          // Starry night-blue curved porthole glass
          const u = dx / 9.2, v = dy / 9.2;
          let lum = 0.46 - u * 0.28 - v * 0.38;
          if (Math.hypot(dx + 3.8, dy + 3.8) < 2.2) lum = 1.0;
          else if (dx + dy < -5 && d < 7.6) lum += 0.22;
          px(cx + dx, py + dy, pick(GLASS, lum, cx + dx, py + dy, 0.32));
        }
      }
    }
    // Tiny star specks inside porthole & chrome bezel bolts
    px(cx + 3, py + 2, SPARK); px(cx + 4, py - 2, GLASS[5]);
    px(cx - 2, py + 4, GLASS[5]);
    for (const [bx, by] of [[0, -11], [0, 11], [-11, 0], [11, 0], [-8, -8], [8, -8], [-8, 8], [8, 8]]) {
      px(cx + bx, py + by, RIVET);
      px(cx + bx - 1, py + by - 1, TIN[8]);
    }
  });
  const staticHull = new Uint32Array(fb);

  function render(f) {
    fb.fill(0);
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 5.0);

    // 1. Crackling orange-gold retro exhaust spark flame cone beneath nozzle!
    part(() => {
      const fLen = 19 + Math.round(Math.sin(f * 1.15) * 6.0);
      poly([
        [cx - 12, 118 + bob],
        [cx + 12, 118 + bob],
        [cx + 8, 131 + bob + Math.round(fLen * 0.42)],
        [cx, 123 + bob + fLen],
        [cx - 8, 131 + bob + Math.round(fLen * 0.42)]
      ], (x, y) => {
        const dx = Math.abs(x - cx) / 12;
        const dy = (y - (118 + bob)) / Math.max(1, fLen + 5);
        const heat = 1.0 - dy * 0.85 - dx * 0.62;
        return pick(FLAME, heat, x, y, 0.36);
      });
      // Lively crackling detached retro spark droplets
      const pips = [
        [-13, 133, 0, 2], [13, 131, 2, 2], [-5, 142, 4, 2],
        [9, 139, 6, 1], [1, 145, 1, 2], [-10, 140, 3, 1]
      ];
      for (const [sx, sy, st, sz] of pips) {
        if (((f + st) % 6) < 3) {
          const py = clamp(sy + bob - ((f + st) % 4) * 2, 120, 152);
          px(cx + sx, py, (f + st) % 2 === 0 ? FLAME[4] : FLAME[3]);
          if (sz === 2) px(cx + sx + 1, py, FLAME[2]);
        }
      }
    }, K_FLAME);

    // 2. Blit precomputed tin rocket hull at vertical bob offset
    for (let y = 0; y < N; y++) {
      const ty = y + bob;
      if (ty < 4 || ty > N - 5) continue;
      const srcRow = y * N, dstRow = ty * N;
      for (let x = 0; x < N; x++) {
        const c = staticHull[srcRow + x];
        if (c) fb[dstRow + x] = c;
      }
    }

    // 3. Traveling glossy tin glint sliding down fuselage curve
    const glintY = Math.round(54 + ((f % 24) * 1.4));
    if (glintY < 86) {
      px(cx - 8, glintY + bob, TIN[8]);
      px(cx - 8, glintY + 1 + bob, TIN[8]);
      px(cx - 7, glintY + bob, TIN[7]);
    }
    if (f >= 10 && f <= 16) {
      const r = [0, 2, 5, 6, 3, 1, 0][f - 10];
      if (r > 0) {
        const sx = cx + 23, sy = 34 + bob;
        px(sx, sy, SPARK);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? FLAME[4] : SPARK;
          px(sx - k, sy, c); px(sx + k, sy, c);
          px(sx, sy - k, c); px(sx, sy + k, c);
        }
      }
    }

    screen.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return tin_space_rocket_toy_hi;
},
function(){
const disc_golf_chain_basket_hi = (() => {
  // ディスクゴルフ籠　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = rgb("#1e1826");
  const YEL = [
    rgb("#5c3705"), rgb("#8c5809"), rgb("#bd7f0d"), rgb("#e3ac17"),
    rgb("#f7d034"), rgb("#ffe96e"), rgb("#fff8bd")
  ];
  const STEEL = [
    rgb("#2d3645"), rgb("#4a576b"), rgb("#6e7e96"), rgb("#94a4bd"),
    rgb("#bccae0"), rgb("#dee6f2"), rgb("#ffffff")
  ];
  const CHAIN = [rgb("#364254"), rgb("#677791"), rgb("#a0b0c9"), rgb("#dae4f2"), rgb("#ffffff")];
  const DISC = [
    rgb("#0f2b5c"), rgb("#184994"), rgb("#246cc7"),
    rgb("#4097eb"), rgb("#7ac5fa"), rgb("#c2eeff"), rgb("#ffffff")
  ];
  const SPK = rgb("#ffe866");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d = 0.34) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }
  function ease(t) { return t * t * (3 - 2 * t); }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function box(x, y, w, h, c) {
    const fn = typeof c === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, fn ? c(x + i, y + j) : c);
  }

  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const qx = x0 + (x1 - x0) * i / n, qy = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(qx, qy, c);
      else box(Math.round(qx - w * 0.5), Math.round(qy - w * 0.5), w, w, c);
    }
  }

  function ellRing(cx, cy, rx, ry, a0, a1, c, thick = 2) {
    const steps = Math.max(48, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      const qx = cx + Math.cos(a) * rx;
      const qy = cy + Math.sin(a) * ry;
      for (let t = 0; t < thick; t++) px(qx, qy + t, c);
    }
  }

  function part(fn, edge = K_OUT) {
    cur = tmp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = fb;
    if (x1b < x0b) return;
    const lx0 = Math.max(4, x0b - 1), lx1 = Math.min(N - 5, x1b + 1);
    const ly0 = Math.max(4, y0b - 1), ly1 = Math.min(N - 5, y1b + 1);
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * N + x;
        if (tmp[i]) { fb[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) fb[i] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) tmp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  const cx = 86;

  // Precompute static pole, base stand, back basket & sunny yellow top deflector band
  fb.fill(0);
  part(() => {
    // Round flat galvanized steel pedestal base ring
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -28; dx <= 28; dx++) {
        const d = (dx / 28) * (dx / 28) + (dy / 7.6) * (dy / 7.6);
        if (d <= 1) {
          const lum = 0.56 - (dy / 8) * 0.34 - (dx / 28) * 0.14;
          px(cx + dx, 139 + dy, pick(STEEL, lum, cx + dx, 139 + dy, 0.32));
        }
      }
    }
    // Diagonal weld gusset braces
    seg(cx - 19, 136, cx - 5, 129, STEEL[4], 2);
    seg(cx + 19, 136, cx + 5, 129, STEEL[1], 2);
    // Tall cylindrical galvanized steel center pole
    box(cx - 4, 41, 9, 98, (x, y) => {
      const u = (x - cx) / 4.5;
      return pick(STEEL, 0.56 - u * 0.42 + (x === cx - 2 ? 0.22 : 0), x, y, 0.28);
    });
    // Sliding chain-anchor collar ring above basket
    box(cx - 9, 69, 19, 6, (x, y) => (y === 69 ? STEEL[6] : (y >= 73 ? STEEL[0] : STEEL[3])));
  });
  part(() => {
    // Back half of wire catching basket
    ellRing(cx, 84, 38, 10, Math.PI, Math.PI * 2, STEEL[2], 3);
    ellRing(cx, 105, 29, 7.5, Math.PI, Math.PI * 2, STEEL[1], 2);
    for (const a of [-2.75, -2.25, -1.85, -1.57, -1.25, -0.85, -0.4]) {
      seg(cx + Math.cos(a) * 38, 84 + Math.sin(a) * 10, cx + Math.cos(a) * 29, 105 + Math.sin(a) * 7.5, STEEL[1], 2);
    }
  });
  const staticBack = new Uint32Array(fb);

  fb.fill(0);
  part(() => {
    // Sunny yellow dome ellipse top
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -36; dx <= 36; dx++) {
        if ((dx / 36) * (dx / 36) + (dy / 7.2) * (dy / 7.2) <= 1) {
          const lum = 0.78 - (dx / 36) * 0.24 - (dy / 7.2) * 0.18;
          px(cx + dx, 27 + dy, pick(YEL, lum, cx + dx, 27 + dy, 0.32));
        }
      }
    }
    // Yellow cylindrical deflector band front wall
    for (let y = 27; y <= 41; y++) {
      for (let dx = -36; dx <= 36; dx++) {
        const u = dx / 36;
        let lum = 0.58 - u * 0.44 + Math.exp(-Math.pow((u + 0.35) / 0.18, 2)) * 0.28;
        if (y === 41 || y === 40) lum -= 0.24;
        if (y === 27) lum += 0.14;
        px(cx + dx, y, pick(YEL, lum, cx + dx, y, 0.34));
      }
    }
    // Top center bolt cap & band seam rivets
    box(cx - 2, 21, 5, 4, STEEL[5]); px(cx - 1, 21, STEEL[6]);
    for (const rx of [-26, -13, 13, 26]) {
      px(cx + rx, 34, YEL[1]); px(cx + rx - 1, 33, YEL[6]);
    }
  });
  const staticTopBand = new Uint32Array(fb);

  fb.fill(0);
  part(() => {
    // Front bottom wire floor ring
    ellRing(cx, 105, 29, 7.6, 0, Math.PI, STEEL[4], 3);
    // Front vertical curved wire basket ribs
    for (const a of [0.22, 0.65, 1.05, 1.57, 2.08, 2.48, 2.92]) {
      const c = a < 1.57 ? STEEL[2] : (a > 2.2 ? STEEL[5] : STEEL[4]);
      seg(cx + Math.cos(a) * 38, 84 + Math.sin(a) * 10, cx + Math.cos(a) * 29, 105 + Math.sin(a) * 7.5, c, 2);
    }
    // Horizontal middle ring & heavy top outer rim ring
    ellRing(cx, 94.5, 34, 9, 0, Math.PI, STEEL[3], 2);
    ellRing(cx, 84, 38, 10, 0, Math.PI, STEEL[5], 3);
    ellRing(cx, 86, 38, 10, 0.18, Math.PI - 0.18, STEEL[2], 1);
  });
  const staticFrontBasket = new Uint32Array(fb);

  function drawChainLink(x, y, faceOn, bright) {
    if (faceOn) {
      // Open oval metal ring
      px(x - 1, y - 2, bright ? CHAIN[4] : CHAIN[2]);
      px(x, y - 2, CHAIN[3]); px(x + 1, y - 2, CHAIN[1]);
      px(x - 1, y - 1, CHAIN[3]); px(x + 1, y - 1, CHAIN[0]);
      px(x - 1, y, CHAIN[2]); px(x + 1, y, CHAIN[0]);
      px(x - 1, y + 1, CHAIN[1]); px(x, y + 1, CHAIN[0]); px(x + 1, y + 1, CHAIN[0]);
    } else {
      // Edge-on vertical interlocking link
      px(x, y - 1, bright ? CHAIN[4] : CHAIN[3]);
      px(x, y, CHAIN[2]);
      px(x, y + 1, CHAIN[0]);
    }
  }

  function drawDisc(dx, dy, rx, ry, tilt) {
    part(() => {
      const ca = Math.cos(tilt), sa = Math.sin(tilt);
      for (let y = Math.floor(dy - ry - 5); y <= Math.ceil(dy + ry + 5); y++) {
        for (let x = Math.floor(dx - rx - 5); x <= Math.ceil(dx + rx + 5); x++) {
          const lx = (x - dx) * ca + (y - dy) * sa;
          const ly = (y - dy) * ca - (x - dx) * sa;
          const u = lx / rx, v = ly / ry;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          let lum = 0.56 - v * 0.42 - u * 0.20;
          if (d2 > 0.72 && v > 0.1) lum -= 0.30;
          if (v < -0.58 && u > -0.45 && u < 0.15) lum = 0.96;
          px(x, y, pick(DISC, lum, x, y, 0.3));
        }
      }
    });
  }

  function render(f) {
    fb.set(staticBack);
    let swing = 0;
    if (f >= 11 && f < 38) {
      const t = (f - 11) / 27;
      swing = Math.sin(t * Math.PI * 5.2) * Math.exp(-t * 3.1) * 13.0;
    }

    // Back hanging silver chains
    part(() => {
      const strands = [-23, -11, 0, 11, 23];
      for (const ox of strands) {
        for (let s = 0; s < 10; s++) {
          const u = s / 9;
          const sx = cx + ox * (1 - u * 0.62) + swing * 0.55 * Math.sin(u * Math.PI);
          const sy = 42 + u * 30;
          drawChainLink(Math.round(sx), Math.round(sy), (s & 1) === 0, false);
        }
      }
    });

    // Disc trajectory
    let disc = null;
    if (f < 11) {
      const t = ease(f / 11);
      disc = { x: 28 + t * 51, y: 39 + t * 12, rx: 14.5, ry: 5.4, tilt: -0.22 + t * 0.12 };
    } else if (f < 21) {
      const t = ease((f - 11) / 10);
      disc = { x: 79 + Math.sin(t * Math.PI) * 7, y: 51 + t * 44, rx: 14.0, ry: 5.1, tilt: 0.35 * (1 - t) - 0.08 };
    } else if (f < 41) {
      const settle = Math.sin((f - 21) / 5 * Math.PI) * (f < 26 ? 2.2 : 0);
      disc = { x: 84, y: 95 - settle, rx: 14.2, ry: 5.1, tilt: -0.08 };
    } else {
      const u = (f - 41) / 7;
      if (u < 0.6) {
        const s = 1 - u / 0.6;
        disc = { x: 84, y: 93, rx: Math.max(3, 14.2 * s), ry: Math.max(2, 5.1 * s), tilt: -0.08 };
      }
    }

    if (disc && f >= 14) drawDisc(disc.x, disc.y, disc.rx, disc.ry, disc.tilt);

    // Front shimmering curtain of interlocking steel chain links whipping on hit!
    part(() => {
      const strands = [-28, -19, -9, 0, 9, 19, 28];
      for (let i = 0; i < strands.length; i++) {
        const ox = strands[i];
        const phaseLag = (i - 3) * 0.22;
        const localSwing = swing * Math.cos(phaseLag * 0.5) * (ox < 0 ? 1.15 : 0.85);
        for (let s = 0; s < 10; s++) {
          const u = s / 9;
          const sx = cx + ox * (1 - u * 0.72) + localSwing * Math.sin(u * Math.PI * 0.88);
          const sy = 42 + u * 34;
          drawChainLink(Math.round(sx), Math.round(sy), (s & 1) === 0, (s % 3 === 0));
        }
      }
    });

    // Blit top yellow band & front wire basket cage
    for (let i = 0; i < N * N; i++) {
      if (staticTopBand[i]) fb[i] = staticTopBand[i];
      if (staticFrontBasket[i]) fb[i] = staticFrontBasket[i];
    }

    // Incoming blue disc drawn over front cage with speed streaks
    if (disc && f < 14) {
      if (f < 11) {
        const sx = Math.round(disc.x - 19);
        const sy = Math.round(disc.y - 2);
        seg(Math.max(8, sx - 12), sy - 2, sx, sy, DISC[5], 1);
        seg(Math.max(8, sx - 7), sy + 5, sx + 2, sy + 5, DISC[6], 1);
      }
      drawDisc(disc.x, disc.y, disc.rx, disc.ry, disc.tilt);
    }

    // Metallic jangle "jaran!" ticks & impact sparkles
    if (f >= 11 && f <= 18) {
      const sp = f - 11;
      if (sp < 5) {
        seg(cx + 39, 49, cx + 44, 46, SPK, 1);
        seg(cx + 40, 56, cx + 46, 56, DISC[6], 1);
        seg(cx - 40, 53, cx - 45, 50, SPK, 1);
      }
      if (sp >= 2 && sp < 7) {
        px(cx + 45, 61, DISC[6]); px(cx + 47, 59, SPK);
      }
    }
    if (f >= 43 && f <= 47) {
      const r = [2, 5, 6, 3, 0][f - 43];
      if (r > 0) {
        const sx = 84, sy = 93;
        px(sx, sy, DISC[6]);
        for (let k = 1; k <= r; k++) {
          px(sx - k, sy, DISC[5]); px(sx + k, sy, DISC[5]);
          px(sx, sy - k, DISC[6]); px(sx, sy + k, DISC[6]);
        }
      }
    }

    screen.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return disc_golf_chain_basket_hi;
},
function(){
const scottish_tam_oshanter_hi = (() => {
  // タータンベレー帽　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_WOOL = rgb("#1f1520");
  const GREEN = [rgb("#0a1f15"), rgb("#123624"), rgb("#1d5236"), rgb("#2e734b"), rgb("#4a9664"), rgb("#73bd85")];
  const RED = [rgb("#450d19"), rgb("#6e1424"), rgb("#9c202e"), rgb("#c9303b"), rgb("#eb5454"), rgb("#ff9487")];
  const NAVY = [rgb("#0d1221"), rgb("#172038"), rgb("#243252"), rgb("#374a70")];
  const GOLD = [rgb("#875f14"), rgb("#c29327"), rgb("#ebc449"), rgb("#fff29e")];
  const RIB = [rgb("#0a1a12"), rgb("#122b1e"), rgb("#1c422e"), rgb("#2d5e43"), rgb("#467d5d")];
  const POM = [rgb("#4d0e1a"), rgb("#7d1828"), rgb("#b02433"), rgb("#db3942"), rgb("#f7655e"), rgb("#ffa999")];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d = 0.34) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function part(fn, edge = K_WOOL) {
    cur = tmp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = fb;
    if (x1b < x0b) return;
    const lx0 = Math.max(4, x0b - 1), lx1 = Math.min(N - 5, x1b + 1);
    const ly0 = Math.max(4, y0b - 1), ly1 = Math.min(N - 5, y1b + 1);
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * N + x;
        if (tmp[i]) { fb[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) fb[i] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) tmp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  // Authentic diagonal 2x2 woven Scottish tartan twill!
  function tartanWeave(u, v, light, x, y) {
    const twillDiag = ((x + y) & 3) < 2 ? 0.08 : -0.06;
    const crossFiber = ((x ^ y) & 1) ? 0.02 : -0.02;
    const L = clamp(light + twillDiag + crossFiber, 0, 1);

    const period = 18.0;
    const su = (((u * period) % period) + period) % period;
    const sv = (((v * period) % period) + period) % period;

    const rU = su >= 2.8 && su < 7.2;
    const rV = sv >= 2.8 && sv < 7.2;
    const nU = su >= 11.4 && su < 15.6;
    const nV = sv >= 11.4 && sv < 15.6;
    const gU = su >= 13.1 && su < 14.0;
    const gV = sv >= 13.1 && sv < 14.0;

    if (gU || gV) return pick(GOLD, L * 1.15, x, y, 0.25);
    if (rU && rV) return pick(RED, L * 1.05, x, y, 0.3);
    if (rU || rV) {
      if (nU || nV) return pick(RED, L * 0.62, x, y, 0.3);
      return pick(RED, L * 0.85, x, y, 0.32);
    }
    if (nU && nV) return pick(NAVY, L * 0.95, x, y, 0.3);
    if (nU || nV) return (su + sv) % 2 < 1 ? pick(GREEN, L * 0.55, x, y, 0.3) : pick(NAVY, L * 0.72, x, y, 0.3);
    return pick(GREEN, L, x, y, 0.36);
  }

  // Precompute static ribbed headband tucked seamlessly beneath the tilted beret crown
  fb.fill(0);
  part(() => {
    for (let y = 96; y <= 130; y++) {
      const t = (y - 96) / 34;
      const hw = 43.0 + Math.sin(t * Math.PI) * 2.0 - t * 2.2;
      for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
        const u = (x - 82) / hw;
        const tilt = Math.round((x - 82) * 0.11);
        const arch = Math.round((1 - u * u) * 5.5);
        // Individual vertical knit V-rib stitch ridges
        const ribPhase = (x - 82) % 4;
        const chevron = ((y + (ribPhase === 1 ? 1 : 0)) % 3) === 0;
        let lum = (ribPhase < 2 ? 0.64 : 0.34) - u * 0.24;
        if (chevron) lum -= 0.08;
        if (y >= 126) lum -= 0.24;
        if (y <= 104) lum -= 0.22;
        px(x, y + arch + tilt, pick(RIB, lum, x, y, 0.28));
      }
    }
    // Decorative crimson piping stitch nestled along lower brim fold
    for (let x = 39; x <= 125; x++) {
      const u = (x - 82) / 43;
      const tilt = Math.round((x - 82) * 0.11);
      const py = 109 + Math.round((1 - u * u) * 5.5) + tilt;
      px(x, py, (x % 6 < 3) ? RED[2] : RIB[0]);
      px(x, py + 1, RIB[0]);
    }
  });
  const staticBand = new Uint32Array(fb);

  fb.fill(0);
  part(() => {
    const cx = 82, cy = 83, rx = 62, ry = 36;
    for (let y = 40; y <= 126; y++) {
      for (let x = 16; x <= 148; x++) {
        // Jaunty Scottish tilt angle slightly right
        const lx = (x - cx) * 0.99 + (y - cy) * 0.14;
        const ly = (y - cy) * 0.99 - (x - cx) * 0.14;
        const ryEff = ly > 0 ? ry * 0.90 : ry * 1.04;
        const ang = Math.atan2(ly, lx);
        // Soft pleated cloth lobes along outer beret silhouette
        const lobe = Math.cos(ang * 6) * 0.036 + Math.cos(ang * 12) * 0.014;
        const d2 = (lx / rx) * (lx / rx) + (ly / ryEff) * (ly / ryEff);
        if (d2 > 1 + lobe) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2));
        // Soft directional top-left wool shading + pleated crease waves
        const pleat = Math.cos(ang * 6) * (d2 * 0.12);
        const light = 0.26 + 0.72 * Math.max(0, -0.45 * (lx / rx) - 0.55 * (ly / ryEff) + 0.65 * z) + pleat;
        // Spherically warped coordinates so tartan bands curve organically around dome
        const u = Math.asin(clamp(lx / (rx * 1.03), -1, 1)) * 1.25 + 0.5;
        const v = Math.asin(clamp(ly / (ryEff * 1.03), -1, 1)) * 1.15 + 0.3;
        let col = tartanWeave(u, v, light, x, y);
        // Deep tucked cloth shadow right above headband
        if (ly > 24.5) col = GREEN[0];
        px(x, y, col);
      }
    }
    // Delicate crease shadow tucks radiating down near lower brim
    for (const [fx, fy] of [[50, 102], [108, 98]]) {
      px(fx, fy, GREEN[0]); px(fx + 1, fy + 1, GREEN[0]); px(fx + 2, fy + 2, GREEN[0]);
    }
  });
  const staticCrown = new Uint32Array(fb);

  function render(f) {
    fb.set(staticBand);
    const ph = (f / 48) * Math.PI * 2;
    const sway = Math.sin(ph * 2) * 9.5;
    const bounce = Math.abs(Math.sin(ph * 2)) * 3.5;
    const hatShift = Math.round(sway * 0.18);

    // Blit shifted woven tartan crown
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 4; x <= N - 5; x++) {
        const c = staticCrown[row + x];
        if (!c) continue;
        const tx = x + hatShift;
        if (tx >= 4 && tx <= N - 5) fb[row + tx] = c;
      }
    }

    // Small woven crimson stalk button connecting crown top to pom-pom
    px(82 + Math.round(sway * 0.3), 53, POM[0]);
    px(82 + Math.round(sway * 0.4), 51, POM[1]);
    px(82 + Math.round(sway * 0.5), 49, POM[2]);

    // Fluffy springy crimson yarn pom-pom ("toorie") bouncing joyfully!
    const pxC = 82 + sway;
    const pyC = 42 - bounce;
    const sqX = 1 + Math.abs(Math.sin(ph * 2)) * 0.10;
    const sqY = 1 - Math.abs(Math.sin(ph * 2)) * 0.08;
    part(() => {
      const baseR = 13.5;
      for (let dy = -17; dy <= 17; dy++) {
        for (let dx = -17; dx <= 17; dx++) {
          const ang = Math.atan2(dy, dx);
          // Multi-layered fluffy scalloped yarn tufts around edge!
          const tuft = Math.cos(ang * 8 + sway * 0.15) * 1.9 + Math.cos(ang * 15) * 0.9;
          const dist = Math.hypot(dx / sqX, dy / sqY);
          if (dist > baseR + tuft) continue;
          // Radial individual yarn strand shading!
          const strand = Math.sin(ang * 18 + dist * 0.35) * 0.09;
          const lum = 0.44 - 0.32 * (dx / baseR) - 0.45 * (dy / baseR) + (dist < 4.5 ? 0.25 : 0) + strand;
          px(pxC + dx, pyC + dy, pick(POM, lum, Math.round(pxC + dx), Math.round(pyC + dy), 0.36));
        }
      }
      // Crisp bright fluffy wool highlight tuft dots
      px(pxC - 4, pyC - 5, POM[5]); px(pxC - 3, pyC - 6, POM[5]);
      px(pxC - 5, pyC - 4, POM[5]); px(pxC - 2, pyC - 5, POM[5]);
    });

    screen.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return scottish_tam_oshanter_hi;
},
function(){
const soba_tea_buckwheat_hi = (() => {
  // そば茶湯呑み　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = rgb("#261c21");
  const GLAZE = [
    rgb("#2d332b"), rgb("#454d3f"), rgb("#616b57"), rgb("#808c73"),
    rgb("#a1ad90"), rgb("#c2ccb0"), rgb("#dee3cc"), rgb("#f4f6e8")
  ];
  const CLAY = [rgb("#362219"), rgb("#543628"), rgb("#754d39"), rgb("#9c6d52"), rgb("#bf9173")];
  const TEA = [
    rgb("#61380a"), rgb("#8c5612"), rgb("#b87b1b"),
    rgb("#de9f28"), rgb("#f5c647"), rgb("#ffe57f"), rgb("#fff7c4")
  ];
  const SEED = [rgb("#2b180d"), rgb("#4a2b16"), rgb("#6e4120"), rgb("#996136")];
  const CRACKLE = rgb("#464d3e");
  const W = rgb("#fffdf2");
  const STEAM = rgb("#f7f8ff");
  const STEAM_RIM = rgb("#9d97b8");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d = 0.4) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function part(fn, edge = K_OUT) {
    cur = tmp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = fb;
    if (x1b < x0b) return;
    const lx0 = Math.max(4, x0b - 1), lx1 = Math.min(N - 5, x1b + 1);
    const ly0 = Math.max(4, y0b - 1), ly1 = Math.min(N - 5, y1b + 1);
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * N + x;
        if (tmp[i]) { fb[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) fb[i] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) tmp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  const cx = 82;

  // Precompute hand-thrown ash-glazed yunomi teacup with organic crackle crazing (kannyu) & stoneware kodai
  fb.fill(0);
  part(() => {
    // Unglazed stoneware clay foot ring (kodai)
    for (let y = 130; y <= 143; y++) {
      const t = (y - 130) / 13;
      const hw = 26.0 - t * 1.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const grit = (hash2(x, y) - 0.5) * 0.22;
        const lum = 0.52 - u * 0.36 - t * 0.24 + grit;
        px(x, y, pick(CLAY, lum, x, y, 0.42));
      }
    }

    // Tapered organic stoneware teacup body with horizontal wheel-throwing ribs
    for (let y = 63; y <= 132; y++) {
      const t = (y - 63) / 69;
      const rib = Math.sin(y * 0.46) * 1.0;
      const hw = 41.0 + Math.sin(t * Math.PI * 0.85) * 2.1 - Math.pow(t, 1.85) * 13.0 + rib;
      const arch = Math.sin(t * 1.15) * 9.0;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const py = Math.round(y + arch * 0.45);
        // Organic dripping glaze edge halting above raw clay base
        const dripWave = Math.sin(x * 0.24) * 5.2 + Math.cos(x * 0.62) * 2.8 + vnoise(x * 0.14, 2.0) * 6.0;
        const dripY = 114 + dripWave;
        if (y > dripY) {
          const grit = (hash2(x, y) - 0.5) * 0.22;
          const clayLum = 0.56 - u * 0.38 - (y - dripY) * 0.015 + grit;
          px(x, py, pick(CLAY, clayLum, x, py, 0.42));
          continue;
        }
        // Subtle olive-ash glaze thick drip beads right along bottom rim
        const bead = y > dripY - 3.5 ? 0.14 : 0;
        const throwRing = Math.sin(y * 0.48) * 0.06;
        const spec = Math.exp(-Math.pow((u + 0.44) / 0.16, 2)) * 0.28 * (y < 108 ? 1 : 0.45);
        const iron = hash2(x * 3, y * 7) > 0.965 ? -0.35 : 0;
        let lum = 0.56 - u * 0.42 + throwRing + spec + bead + iron;
        // Organic ash drip rivulets running downward
        if (y > 76 && y < dripY - 2 && Math.abs(Math.sin(x * 0.35 + vnoise(x * 0.1, y * 0.1) * 1.5)) > 0.94 && u > -0.5 && u < 0.45) {
          lum += 0.16;
        }
        // Fine crackle crazing network (kannyu) across ceramic glaze
        const cn = Math.abs(Math.sin((x + vnoise(x * 0.09, y * 0.09) * 14) * 0.26) * Math.cos((y + vnoise(x * 0.08, y * 0.08 + 7) * 14) * 0.28));
        if (cn < 0.032 && u > -0.75 && u < 0.72 && y > 74) {
          px(x, py, CRACKLE);
          continue;
        }
        px(x, py, pick(GLAZE, lum, x, py, 0.38));
      }
    }

    // Flared ceramic lip rim ellipse (elevated 3/4 view)
    const rimY = 63, rx = 42.5, ry = 18.8;
    for (let dy = -ry - 2; dy <= ry + 2; dy++) {
      for (let dx = -rx - 2; dx <= rx + 2; dx++) {
        const d = (dx / rx) * (dx / rx) + (dy / ry) * (dy / ry);
        if (d <= 1.06 && d >= 0.70) {
          const lum = 0.68 - (dx / rx) * 0.28 + (dy < -4 ? 0.18 : (dy > 7 ? 0.12 : -0.05));
          px(cx + dx, rimY + dy, pick(GLAZE, lum, cx + dx, rimY + dy, 0.34));
        }
      }
    }
  });
  const staticCup = new Uint32Array(fb);

  function render(f) {
    fb.set(staticCup);
    const ph = (f / 48) * Math.PI * 2;
    const rimY = 65.0;
    const rxT = 36.2, ryT = 15.0;

    // 1. Luminous clear golden soba tea surface + subtle inner stoneware wall + animated ripples
    for (let dy = -Math.ceil(ryT); dy <= Math.ceil(ryT); dy++) {
      for (let dx = -Math.ceil(rxT); dx <= Math.ceil(rxT); dx++) {
        const u = dx / rxT, v = dy / ryT;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        // Exposed inner glazed stoneware back wall peeking above tea meniscus
        if (v < -0.56) {
          const lum = 0.52 - u * 0.26 - (v + 1) * 0.22;
          px(cx + dx, rimY + dy, pick(GLAZE, lum, cx + dx, Math.round(rimY + dy), 0.32));
          continue;
        }
        // Rich translucent amber-gold depth gradient
        let lum = 0.56 + v * 0.18 - d2 * 0.16;
        if (u < -0.35 && v < 0.15) lum += 0.18;
        if (d2 < 0.28 && v > -0.1) lum -= 0.14;
        // Gentle concentric shimmer ripples expanding across tea surface
        const dist = Math.hypot(dx * 0.72, dy * 1.48);
        const ripple = Math.sin(dist * 0.42 - ph * 2);
        if (ripple > 0.84 && d2 > 0.08 && d2 < 0.84 && Math.abs(dx) > 4) lum += 0.30;
        px(cx + dx, rimY + dy, pick(TEA, lum, cx + dx, Math.round(rimY + dy), 0.36));
      }
    }

    // Crisp curved meniscus specular arc along front-left lip
    for (let a = 1.65; a <= 3.12; a += 0.05) {
      px(cx + Math.cos(a) * 32.5, rimY + Math.sin(a) * 12.2, TEA[6]);
    }
    px(cx - 19, rimY - 2, W); px(cx - 18, rimY - 2, W); px(cx - 17, rimY - 2, TEA[6]);

    // 2. Roasted triangular buckwheat soba grains resting softly beneath surface
    const gBob = Math.sin(ph) * 1.1;
    const grains = [
      [-10, 2.5 + gBob, 0.2], [2, 5.2, -0.4], [12, 1.0 - gBob, 0.5],
      [-3, 7.0, 0.8], [-15, 4.8, -0.2], [7, 7.2, 0.1], [-1, 0.8, -0.6],
      [16, 4.0, 0.3]
    ];
    for (const [gx, gy, rot] of grains) {
      const sx = cx + gx, sy = Math.round(rimY + gy);
      const ca = Math.cos(rot), sa = Math.sin(rot);
      for (let ly = -2; ly <= 2; ly++) {
        for (let lx = -2; lx <= 2; lx++) {
          if (Math.abs(lx) + Math.abs(ly) <= 2.3 && ly >= -1) {
            const rx = sx + lx * ca - ly * sa;
            const ry = sy + lx * sa + ly * ca;
            const c = ly < 0 ? SEED[3] : (lx < 0 ? SEED[2] : (lx > 0 ? SEED[0] : SEED[1]));
            px(rx, ry, c);
          }
        }
      }
    }

    // 3. Delicate curling white aromatic steam wisps with solid soft-lavender outer rims!
    const wisps = [
      { x: cx - 17, h: 36, seed: 0 },
      { x: cx, h: 43, seed: 2.1 },
      { x: cx + 17, h: 33, seed: 4.2 }
    ];
    const mist = [];
    for (const wp of wisps) {
      for (let k = 0; k < wp.h; k++) {
        const gap = ((k - Math.floor(f * 1.1) + Math.round(wp.seed * 6) + 96) % 24);
        if (gap >= 14) continue;
        const wx = Math.round(wp.x + Math.sin(k * 0.21 - ph * 2 + wp.seed) * 4.5);
        const wy = Math.round(56 - k);
        if (wy < 15) continue;
        const half = k < wp.h - 10 ? 2 : 1;
        for (let dx = -half; dx <= half; dx++) mist.push([wx + dx, wy]);
      }
    }
    for (const [mx, my] of mist) {
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const tx = mx + ox, ty = my + oy;
        if (tx >= 4 && ty >= 4 && tx <= N - 5 && ty <= N - 5 && !fb[ty * N + tx]) {
          fb[ty * N + tx] = STEAM_RIM;
        }
      }
    }
    for (const [mx, my] of mist) {
      if (mx >= 4 && my >= 4 && mx <= N - 5 && my <= N - 5) fb[my * N + mx] = STEAM;
    }

    screen.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return soba_tea_buckwheat_hi;
},
function(){
const porcelain_cat_figurine_hi = (() => {
  // 白磁の座り猫像　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const sheenMask = new Uint8Array(N * N);
  let cur = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = rgb("#2b263d");
  const PORC = [
    rgb("#5a6982"), rgb("#7686a1"), rgb("#95a5bf"), rgb("#b5c3d9"),
    rgb("#cfdae9"), rgb("#e3ebf5"), rgb("#f2f6fc"), rgb("#fafcff"), rgb("#ffffff")
  ];
  const EAR_PINK = [rgb("#d4b4c0"), rgb("#e6c9d4"), rgb("#f5dee7")];
  const CORD = [rgb("#520d1b"), rgb("#871828"), rgb("#bf2a38"), rgb("#e3474f"), rgb("#ff857d")];
  const GOLD = [rgb("#5e3907"), rgb("#996510"), rgb("#cf9821"), rgb("#f2cb4b"), rgb("#fff09c"), rgb("#fffce0")];
  const EYE = rgb("#221b30");
  const NOSE = rgb("#c9899b");
  const W = rgb("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d = 0.34) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c, sheenable = false) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    const idx = y * N + x;
    cur[idx] = c;
    if (cur === tmp && sheenable) sheenMask[idx] = 1;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, fn, sheenable = true) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d2) : fn;
          if (c) px(x, y, c, sheenable);
        }
      }
    }
  }

  function poly(pts, c, sheenable = true) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const fn = typeof c === "function";
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? c(x, y) : c, sheenable);
      }
    }
  }

  const finalSheen = new Uint8Array(N * N);
  function part(fn, edge = K_OUT) {
    cur = tmp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = fb;
    if (x1b < x0b) return;
    const lx0 = Math.max(4, x0b - 1), lx1 = Math.min(N - 5, x1b + 1);
    const ly0 = Math.max(4, y0b - 1), ly1 = Math.min(N - 5, y1b + 1);
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * N + x;
        if (tmp[i]) {
          fb[i] = tmp[i];
          finalSheen[i] = sheenMask[i];
          continue;
        }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) {
          fb[i] = edge;
          finalSheen[i] = 0;
        }
      }
    }
    for (let y = y0b; y <= y1b; y++) {
      tmp.fill(0, y * N + x0b, y * N + x1b + 1);
      sheenMask.fill(0, y * N + x0b, y * N + x1b + 1);
    }
  }

  function glaze(x, y, u, v, d2) {
    const z = Math.sqrt(Math.max(0, 1 - d2));
    const lit = 0.24 + 0.78 * Math.max(0, -0.45 * u - 0.50 * v + 0.72 * z);
    return pick(PORC, lit, x, y, 0.34);
  }

  // Precompute graceful white porcelain seated cat figurine on oval plinth base
  fb.fill(0);
  // 1. Sleek oval glazed porcelain plinth pedestal
  part(() => {
    ell(82, 138, 41, 10.5, (x, y, u, v, d2) => (v > 0.32 ? pick(PORC, 0.35 - u * 0.14, x, y) : glaze(x, y, u, v, d2)));
    ell(82, 133, 39, 8.6, glaze);
  });

  // 2. Graceful curled porcelain tail wrapping around right haunch
  part(() => {
    for (let i = 0; i <= 64; i++) {
      const t = i / 64;
      const a = Math.PI * 0.08 + t * Math.PI * 0.94;
      const tx = 86 + Math.cos(a) * 34 * (1 - t * 0.25);
      const ty = 117 - Math.sin(a) * 28.5;
      const r = 7.8 - t * 2.8;
      ell(tx, ty, r, r, glaze);
    }
    ell(113, 87, 5.2, 6.8, glaze);
  });

  // 3. Poised upright torso, rounded sitting haunches, arched chest & front paws
  part(() => {
    ell(87, 112, 25.5, 23.0, glaze);
    poly([[65, 62], [94, 60], [104, 96], [101, 130], [60, 130], [62, 94]], (x, y) => {
      const u = (x - 82) / 22;
      const lum = 0.62 - u * 0.44 - (y > 118 ? 0.10 : 0);
      return pick(PORC, lum, x, y, 0.32);
    });
    // Graceful puffed porcelain chest curve
    ell(73, 82, 12.6, 17.5, glaze);
    // Slender touching front legs & delicate paws
    ell(71, 128, 8.0, 5.2, glaze);
    ell(85.5, 128, 8.0, 5.2, glaze);
    for (let y = 82; y <= 128; y++) {
      px(78, y, y > 114 ? PORC[0] : PORC[3], false);
      px(79, y, y > 114 ? PORC[1] : PORC[4], false);
      px(66, y, W, true);
    }
    // Delicate toe crease marks on paws
    for (const tx of [68, 73, 83, 88]) {
      px(tx, 129, PORC[2], false); px(tx, 130, PORC[1], false);
    }
  });

  // 4. Sculpted poised cat head, pointed pink-tinted ears & serene painted face
  part(() => {
    poly([[60, 46], [58, 22], [75, 34]], (x, y) => {
      if (x > 63 && x < 72 && y > 29) return pick(EAR_PINK, 0.8 - (y - 29) * 0.04, x, y, 0.3);
      return pick(PORC, 0.92 - (x - 58) * 0.015, x, y, 0.3);
    });
    poly([[82, 34], [99, 22], [97, 46]], (x, y) => {
      if (x > 85 && x < 94 && y > 29) return pick(EAR_PINK, 0.65 - (y - 29) * 0.04, x, y, 0.3);
      return pick(PORC, 0.72 - (x - 82) * 0.018, x, y, 0.3);
    });
    ell(78.5, 49.5, 19.8, 17.2, glaze);
    // Sculpted porcelain muzzle cheek puffs
    ell(72.5, 55.5, 7.6, 5.2, W);
    ell(83.5, 55.5, 7.6, 5.2, PORC[6]);
    // Serene arched painted porcelain eyes & dainty nose/mouth
    for (let i = -2; i <= 2; i++) {
      px(68 + i, 48 + Math.abs(i) * 0.35, EYE, false);
      px(68 + i, 49 + Math.abs(i) * 0.35, EYE, false);
      px(87 + i, 48 + Math.abs(i) * 0.35, EYE, false);
      px(87 + i, 49 + Math.abs(i) * 0.35, EYE, false);
    }
    px(67, 48, W, false); px(86, 48, W, false);
    px(77, 53, NOSE, false); px(78, 53, NOSE, false); px(79, 53, NOSE, false);
    px(78, 54, NOSE, false);
    px(75, 57, PORC[2], false); px(76, 58, PORC[2], false); px(78, 56, PORC[2], false);
    px(80, 58, PORC[2], false); px(81, 57, PORC[2], false);
    // Soft forehead specular porcelain catchlight
    ell(69, 39, 4.2, 2.2, W);
  });

  // 5. Vivid crimson braided silk collar cord (kumihimo) & gleaming golden bell!
  part(() => {
    for (let dx = -17; dx <= 17; dx++) {
      const cy = 66.5 + (1 - (dx / 17) * (dx / 17)) * 5.2;
      for (let t = -2; t <= 2; t++) {
        const knot = Math.sin((dx * 0.9) + t * 0.85) * 0.14;
        const lum = 0.62 - (dx / 17) * 0.22 - (t / 2) * 0.28 + knot;
        px(78.5 + dx, cy + t, pick(CORD, lum, Math.round(78.5 + dx), Math.round(cy + t), 0.28), false);
      }
    }
    // Small brass loop & glossy golden round bell suspended at chest center
    px(78, 72, GOLD[4], false); px(79, 72, GOLD[3], false);
    ell(78, 77.5, 7.2, 7.2, (x, y, u, v, d2) => {
      const z = Math.sqrt(Math.max(0, 1 - d2));
      const lum = 0.28 + 0.72 * Math.max(0, -0.45 * u - 0.55 * v + 0.68 * z);
      return pick(GOLD, lum, x, y, 0.3);
    }, false);
    // Bell acoustic slit line & sound hole
    for (let dx = -3; dx <= 3; dx++) px(78 + dx, 80, GOLD[0], false);
    px(78, 79, K_OUT, false); px(78, 80, K_OUT, false);
    px(75, 74, GOLD[5], false); px(76, 74, GOLD[5], false);
  });

  const staticCat = new Uint32Array(fb);

  function render(f) {
    // Diagonal traveling glossy glaze sheen ribbon sweeping across white porcelain!
    const sweep = (f / 48) * 218 - 34;
    for (let i = 0; i < N * N; i++) {
      const base = staticCat[i];
      if (!base) { fb[i] = 0; continue; }
      if (finalSheen[i]) {
        const x = i % N, y = (i / N) | 0;
        const d = Math.abs((x * 0.60 + y * 0.90) - sweep);
        if (d < 4.5) { fb[i] = W; continue; }
        if (d < 7.8 && base !== PORC[0]) { fb[i] = PORC[7]; continue; }
      }
      fb[i] = base;
    }

    // Crisp porcelain glint twinkles hopping from ear edge to golden bell!
    if (f >= 14 && f <= 21) {
      const r = [0, 2, 5, 7, 5, 3, 1, 0][f - 14];
      if (r > 0) {
        const sx = 58, sy = 36;
        px(sx, sy, W);
        for (let k = 1; k <= r; k++) {
          const c = k >= r - 1 ? PORC[5] : W;
          px(sx - k, sy, c); px(sx + k, sy, c);
          px(sx, sy - k, c); px(sx, sy + k, c);
        }
      }
    }
    if (f >= 30 && f <= 37) {
      const r = [0, 2, 5, 6, 3, 1, 0, 0][f - 30];
      if (r > 0) {
        const sx = 77, sy = 76;
        px(sx, sy, W);
        for (let k = 1; k <= r; k++) {
          const c = k >= r - 1 ? GOLD[4] : W;
          px(sx - k, sy, c); px(sx + k, sy, c);
          px(sx, sy - k, c); px(sx, sy + k, c);
        }
      }
    }

    screen.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return porcelain_cat_figurine_hi;
},
function(){
const rhodonite_pink_slab_hi = (() => {
  // バラ輝石の原石　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = rgb("#21141e");
  const ROSE = [
    rgb("#5e1a30"), rgb("#822644"), rgb("#a63657"), rgb("#c74b6e"),
    rgb("#e06989"), rgb("#f08da6"), rgb("#f7b2c3"), rgb("#ffd9e2")
  ];
  const QUARTZ = [rgb("#cfa3a0"), rgb("#e6c3bf"), rgb("#f7dfd9"), rgb("#fff2ed")];
  const VEIN = [rgb("#120d17"), rgb("#241b2e"), rgb("#3d2f47"), rgb("#59445e")];
  const CRUST = [rgb("#261822"), rgb("#3b2833"), rgb("#543d48"), rgb("#705560"), rgb("#8f717a")];
  const W = rgb("#ffffff");
  const WS = rgb("#fff0f4");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d = 0.42) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const fn = typeof c === "function";
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? c(x, y) : c);
      }
    }
  }

  function distSegNorm(qx, qy, x0, y0, x1, y1, invW2) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((qx - x0) * dx + (qy - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    const rx = qx - (x0 + t * dx), ry = qy - (y0 + t * dy);
    return (rx * rx + ry * ry) * invW2;
  }

  const veins = [
    [30, 74, 59, 64, 1 / (3.6 * 3.6)], [59, 64, 86, 79, 1 / (3.1 * 3.1)], [86, 79, 113, 60, 1 / (2.7 * 2.7)],
    [113, 60, 138, 52, 1 / (2.2 * 2.2)], [59, 64, 69, 37, 1 / (2.4 * 2.4)], [86, 79, 76, 111, 1 / (2.9 * 2.9)],
    [76, 111, 52, 123, 1 / (2.2 * 2.2)], [86, 79, 118, 103, 1 / (2.6 * 2.6)], [118, 103, 135, 92, 1 / (1.8 * 1.8)],
    [44, 94, 67, 86, 1 / (1.7 * 1.7)], [99, 46, 113, 60, 1 / (1.9 * 1.9)], [74, 99, 96, 114, 1 / (1.8 * 1.8)],
    [48, 52, 59, 64, 1 / (1.5 * 1.5)], [106, 86, 118, 103, 1 / (1.4 * 1.4)], [64, 70, 78, 72, 1 / (1.2 * 1.2)]
  ];

  const facePoly = [
    [43, 30], [87, 25], [131, 40], [141, 74],
    [129, 111], [89, 126], [40, 118], [21, 86], [26, 49]
  ];
  const crustPoly = [
    [43, 30], [87, 25], [131, 40], [146, 69], [146, 94],
    [131, 126], [92, 141], [43, 136], [21, 106], [21, 86], [26, 49]
  ];

  // Precompute rough chiseled crust backing + mirror-polished rose-pink face with dendritic black veins
  const baseFace = new Uint32Array(N * N);
  const faceDark = new Uint8Array(N * N);
  fb.fill(0);
  {
    let lo = N, hi = 0;
    for (const q of facePoly) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = lo; y <= hi; y++) {
      const sy = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < facePoly.length; i++) {
        const a = facePoly[i], b = facePoly[(i + 1) % facePoly.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const n1 = vnoise(x * 0.075, y * 0.075);
          const n2 = vnoise(x * 0.22 + 5, y * 0.22 - 3);
          const mottle = (n1 - 0.5) * 0.45 + (n2 - 0.5) * 0.22;
          const grad = 0.78 - (y - 25) / 108 * 0.48 - (x - 21) / 130 * 0.16 + mottle;
          let col = pick(ROSE, grad, x, y, 0.44);

          // Creamy-peach quartz inclusion clouds
          const q1 = Math.hypot((x - 102) * 0.9, (y - 58) * 1.25) + (n2 - 0.5) * 6.0;
          if (q1 < 13.0) col = pick(QUARTZ, 0.85 - q1 / 16, x, y, 0.4);
          const q2 = Math.hypot((x - 48) * 1.0, (y - 99) * 1.15) + (n2 - 0.5) * 4.5;
          if (q2 < 9.5) col = pick(QUARTZ, 0.80 - q2 / 12, x, y, 0.4);

          // Branching ink-black dendritic manganese oxide veins
          const wx = x + (n2 - 0.5) * 4.8 + Math.sin(y * 0.24) * 1.3;
          const wy = y + (n1 - 0.5) * 4.8 + Math.cos(x * 0.24) * 1.3;
          let minD2 = 9999;
          for (let k = 0; k < veins.length; k++) {
            const v = veins[k];
            const d2 = distSegNorm(wx, wy, v[0], v[1], v[2], v[3], v[4]);
            if (d2 < minD2) minD2 = d2;
          }
          if (minD2 < 0.25) { col = VEIN[0]; faceDark[y * N + x] = 1; }
          else if (minD2 < 0.7056) col = VEIN[1];
          else if (minD2 < 1.3924) col = VEIN[2];
          else if (minD2 < 2.1904 && n2 > 0.45) col = VEIN[3];
          baseFace[y * N + x] = col;
        }
      }
    }
  }

  // Crust backing outline pass
  cur = tmp; x0b = y0b = N; x1b = y1b = 0;
  poly(crustPoly, (x, y) => {
    const n = vnoise(x * 0.25, y * 0.25);
    const facet = Math.sin(x * 0.14 + y * 0.21) * 0.12;
    let lum = 0.48 - (y > 124 ? 0.24 : 0) - (x > 130 ? 0.12 : 0) + (n - 0.5) * 0.28 + facet;
    return pick(CRUST, lum, x, y, 0.46);
  });
  cur = fb;
  for (let y = y0b - 1; y <= y1b + 1; y++) {
    for (let x = x0b - 1; x <= x1b + 1; x++) {
      const i = y * N + x;
      if (tmp[i]) fb[i] = tmp[i];
      else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) fb[i] = K_OUT;
    }
  }
  const staticCrust = new Uint32Array(fb);

  function render(f) {
    fb.set(staticCrust);
    // Diagonal white glossy reflection band gliding smoothly across polished stone
    const sweep = (f / 48) * 280 - 58;

    for (let i = 0; i < N * N; i++) {
      const base = baseFace[i];
      if (!base) continue;
      const x = i % N, y = (i / N) | 0;
      const d = Math.abs(x * 0.85 + y * 0.55 - sweep);
      if (d < 5.2) fb[i] = faceDark[i] ? VEIN[3] : W;
      else if (d < 10.5 && !faceDark[i]) fb[i] = WS;
      else fb[i] = base;
    }

    // Crisp dark border around polished face edge + beveled rim glint
    for (let y = 24; y <= 128; y++) {
      for (let x = 20; x <= 143; x++) {
        const i = y * N + x;
        if (!baseFace[i] && (baseFace[i - 1] || baseFace[i + 1] || baseFace[i - N] || baseFace[i + N])) {
          fb[i] = K_OUT;
        }
      }
    }
    for (let i = 0; i < facePoly.length; i++) {
      if (i >= 3 && i <= 5) continue;
      const a = facePoly[i], b = facePoly[(i + 1) % facePoly.length];
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let s = 0; s <= steps; s++) {
        const rx = a[0] + (b[0] - a[0]) * s / steps;
        const ry = a[1] + (b[1] - a[1]) * s / steps;
        const lit = Math.abs(rx * 0.85 + ry * 0.55 - sweep) < 28;
        px(rx, ry, lit ? W : ROSE[7]);
      }
    }

    // Delicate crystal sparkle twinkles on polished rose-pink face
    if (f >= 12 && f <= 19) {
      const r = [0, 2, 5, 7, 5, 3, 1, 0][f - 12];
      if (r > 0) {
        const sx = 50, sy = 45;
        px(sx, sy, W);
        for (let k = 1; k <= r; k++) {
          const c = k >= r - 1 ? ROSE[7] : W;
          px(sx - k, sy, c); px(sx + k, sy, c);
          px(sx, sy - k, c); px(sx, sy + k, c);
        }
      }
    }
    if (f >= 32 && f <= 39) {
      const r = [0, 2, 5, 6, 3, 1, 0, 0][f - 32];
      if (r > 0) {
        const sx = 108, sy = 60;
        px(sx, sy, W);
        for (let k = 1; k <= r; k++) {
          const c = k >= r - 1 ? QUARTZ[3] : W;
          px(sx - k, sy, c); px(sx + k, sy, c);
          px(sx, sy - k, c); px(sx, sy + k, c);
        }
      }
    }

    screen.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return rhodonite_pink_slab_hi;
},
function(){
const viola_da_gamba_hi = (() => {
  // ヴィオラダガンバ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = rgb("#26151a");
  const WOOD = [
    rgb("#36180a"), rgb("#592b12"), rgb("#7d401b"), rgb("#a35924"),
    rgb("#c47330"), rgb("#de8e3e"), rgb("#f0ae59"), rgb("#fad082"), rgb("#ffe8ab")
  ];
  const EBONY = [rgb("#120f17"), rgb("#211b29"), rgb("#332b40"), rgb("#4c415c")];
  const FRET = rgb("#e6cfa1");
  const STR_A = rgb("#e3d8be");
  const STR_B = rgb("#fffcf2");
  const STR_VIB = rgb("#fff29c");
  const BOW = [rgb("#3b1a0c"), rgb("#6e3516"), rgb("#a35726"), rgb("#d18141")];
  const HAIR = rgb("#f5efe0");
  const NOTE = rgb("#ffe47a");
  const PURF_L = rgb("#f2cfa0");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d = 0.34) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function box(x, y, w, h, c) {
    const fn = typeof c === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, fn ? c(x + i, y + j) : c);
  }

  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const qx = x0 + (x1 - x0) * i / n, qy = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(qx, qy, c);
      else box(Math.round(qx - w * 0.5), Math.round(qy - w * 0.5), w, w, c);
    }
  }

  function part(fn, edge = K_OUT) {
    cur = tmp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = fb;
    if (x1b < x0b) return;
    const lx0 = Math.max(4, x0b - 1), lx1 = Math.min(N - 5, x1b + 1);
    const ly0 = Math.max(4, y0b - 1), ly1 = Math.min(N - 5, y1b + 1);
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * N + x;
        if (tmp[i]) { fb[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) fb[i] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) tmp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  // Authentic sloping-shoulder viola da gamba body profile
  function bodyHalf(y) {
    if (y < 61 || y > 144) return 0;
    const t = (y - 61) / 83;
    if (t < 0.16) return 7.5 + (t / 0.16) * 16.0; // graceful sloping shoulders
    if (t < 0.36) return 23.5 + Math.sin((t - 0.16) / 0.20 * Math.PI) * 3.5; // upper bout
    if (t < 0.56) return 23.5 - Math.sin((t - 0.36) / 0.20 * Math.PI) * 6.8; // pinched C-bouts
    if (t < 0.85) return 23.5 + Math.sin((t - 0.56) / 0.29 * Math.PI) * 10.6; // broad lower bout
    return Math.max(0, 23.5 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.85) / 0.15, 2))));
  }

  const cx = 82;

  // Precompute static ornate pegbox, honey-amber wood body, C-soundholes, purfling, bridge, tailpiece & fretted fingerboard
  fb.fill(0);
  part(() => {
    // Pegbox & neck wood
    box(cx - 7, 23, 14, 24, (x) => pick(WOOD, x < cx ? 0.62 : 0.26, x, 30, 0.3));
    box(cx - 4, 26, 8, 19, WOOD[0]);
    // Carved ornate volute scroll finial
    for (let dy = -8; dy <= 7; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx / 9, dy / 7.5);
        if (d <= 1) {
          const spiral = Math.sin(Math.atan2(dy, dx) + d * 6.0) * 0.22;
          px(cx + dx, 19 + dy, pick(WOOD, 0.64 - dx * 0.03 + spiral, cx + dx, 19 + dy, 0.3));
        }
      }
    }
    px(cx - 2, 18, WOOD[8]); px(cx, 19, WOOD[0]);
    // 6 lateral ebony tuning pegs (3 left, 3 right!)
    for (const py of [28, 35, 42]) {
      seg(cx - 17, py, cx - 7, py, EBONY[2], 2);
      box(cx - 19, py - 3, 4, 6, (x, y) => (y < py ? EBONY[3] : EBONY[0]));
      seg(cx + 7, py, cx + 17, py, EBONY[2], 2);
      box(cx + 15, py - 3, 4, 6, (x, y) => (y < py ? EBONY[3] : EBONY[0]));
    }
    box(cx - 6, 46, 13, 19, (x) => pick(WOOD, x < cx ? 0.56 : 0.26, x, 50, 0.28));
  });

  part(() => {
    for (let y = 61; y <= 144; y++) {
      const hw = bodyHalf(y);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / Math.max(1, hw);
        const distRim = hw - Math.abs(x - cx);
        // Fine vertical spruce soundboard wood grain rings
        const spruce = Math.sin(Math.abs(x - cx) * 1.15 + Math.sin(y * 0.05) * 0.6) * 0.055;
        let lum = 0.62 - u * 0.32 + spruce;
        // Varnished glossy curved highlight lobes on left upper & lower bouts
        if (u < -0.30 && u > -0.70) {
          if (y > 76 && y < 91) lum += 0.22;
          if (y > 109 && y < 129) lum += 0.22;
        }
        // Darkened beveled edge thickness shadow
        if (distRim < 3.6) lum = u < 0 ? 0.42 : 0.14;
        // Ornate inlaid double purfling decorative border lines inside rim
        if (distRim >= 3.8 && distRim < 5.2 && y > 67 && y < 139) { px(x, y, WOOD[0]); continue; }
        if (distRim >= 5.2 && distRim < 6.4 && y > 67 && y < 139) { px(x, y, PURF_L); continue; }
        if (distRim >= 6.4 && distRim < 7.6 && y > 67 && y < 139) { px(x, y, WOOD[1]); continue; }
        px(x, y, pick(WOOD, lum, x, y, 0.34));
      }
    }

    // Authentic mirror-facing C-shaped soundholes flanking the bridge!
    for (const side of [-1, 1]) {
      for (let s = -11; s <= 11; s++) {
        const sy = 111 + s;
        const curve = Math.abs(s) >= 8 ? -3.4 : (Math.abs(s) >= 3 ? 1.4 : 2.9);
        const sx = Math.round(cx + side * (17.0 + curve));
        px(sx, sy, WOOD[0]);
        px(sx + side, sy, K_OUT);
        px(sx + side * 2, sy, K_OUT);
      }
      // Round soundhole curl tips
      for (const tipY of [100, 122]) {
        box(cx + side * 14 - 1, tipY - 1, 3, 3, K_OUT);
      }
    }

    // Ornate carved maple bridge with delicate arch cutouts
    box(cx - 10, 108, 21, 5, (x, y) => (y === 108 ? WOOD[7] : (y >= 111 ? WOOD[1] : WOOD[5])));
    px(cx - 5, 112, WOOD[0]); px(cx + 5, 112, WOOD[0]);
    px(cx, 111, WOOD[0]);

    // Tapered ebony tailpiece anchored at bottom endpin button
    for (let y = 123; y <= 141; y++) {
      const tw = 7.6 - (y - 123) * 0.22;
      for (let x = Math.round(cx - tw); x <= Math.round(cx + tw); x++) {
        const u = (x - cx) / Math.max(1, tw);
        px(x, y, pick(EBONY, 0.56 - u * 0.42, x, y, 0.25));
      }
    }
    box(cx - 2, 142, 5, 3, WOOD[1]);
  });

  // Ebony fingerboard & 7 tied pale gut frets!
  part(() => {
    for (let y = 45; y <= 92; y++) {
      const t = (y - 45) / 47;
      const hw = 6.2 + t * 3.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        px(x, y, pick(EBONY, 0.52 - u * 0.42, x, y, 0.26));
      }
      if ([50, 55, 61, 67, 74, 81, 88].includes(y)) {
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          px(x, y, FRET);
          px(x, y + 1, EBONY[0]);
        }
      }
    }
  });
  const staticGamba = new Uint32Array(fb);

  function render(f) {
    fb.set(staticGamba);
    const ph = (f / 48) * Math.PI * 2;
    const bowShift = Math.sin(ph) * 16.0;
    const vib = Math.sin(f * 2.4);

    // 1. Six crisp taut gut strings stretching from tailpiece across bridge to pegbox!
    const sOffsets = [-5.8, -3.5, -1.2, 1.2, 3.5, 5.8];
    for (let i = 0; i < 6; i++) {
      const xTop = cx + sOffsets[i] * 0.80;
      const xBot = cx + sOffsets[i] * 1.18;
      for (let y = 37; y <= 125; y++) {
        const u = (y - 37) / 88;
        let sx = xTop + (xBot - xTop) * u;
        let sc = (i % 2 === 0) ? STR_B : STR_A;
        if (y > 93 && y < 108 && (i === 1 || i === 3 || i === 4)) {
          sx += ((y & 1) ? 1 : -1) * vib * 0.65;
          sc = STR_VIB;
        }
        px(sx, y, sc);
      }
    }

    // 2. Curved Baroque wooden stick bow sweeping smoothly low across strings!
    const bx = cx + bowShift;
    const by = 102.5;
    part(() => {
      // Taut pale horsehair ribbon
      seg(bx - 36, by + 3.5, bx + 36, by - 1.5, HAIR, 2);
      // Graceful convex Baroque bow stick arcing above hair
      for (let i = -36; i <= 36; i++) {
        const u = i / 36;
        const stickY = by - 5.2 - (1 - u * u) * 2.6 + (-u * 1.2);
        px(bx + i, stickY - 1, u < 0 ? BOW[3] : BOW[2]);
        px(bx + i, stickY, BOW[1]);
        px(bx + i, stickY + 1, BOW[0]);
      }
      // Carved ebony frog handle & tapered tip
      box(Math.round(bx - 40), Math.round(by - 4), 6, 9, (x, y) => (y < by ? EBONY[3] : EBONY[1]));
      seg(bx + 36, by - 5, bx + 39, by - 1, BOW[2], 2);
      px(bx + 38, by - 1, HAIR);
    });

    // 3. Delicate floating golden note/sparkle motes drifting up from C-holes!
    for (const [ox, off] of [[-28, 0], [28, 24]]) {
      const mt = ((f + off) % 48) / 48;
      if (mt < 0.72) {
        const mx = Math.round(cx + ox + Math.sin(mt * Math.PI * 3) * 5.5);
        const my = Math.round(104 - mt * 52);
        box(mx, my, 3, 2, NOTE);
        if (mt < 0.45) {
          seg(mx + 2, my, mx + 2, my - 7, NOTE, 1);
          px(mx + 3, my - 6, STR_B);
        }
      }
    }

    screen.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return viola_da_gamba_hi;
},
function(){
const cherry_pitter_press_hi = (() => {
  // さくらんぼの種抜き器　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = rgb("#261522");
  const RED = [
    rgb("#420b18"), rgb("#6e1424"), rgb("#9c1f2e"), rgb("#c92c38"),
    rgb("#e84947"), rgb("#fa7364"), rgb("#ffaa96"), rgb("#ffd9cc")
  ];
  const STEEL = [
    rgb("#2d3647"), rgb("#4c5870"), rgb("#718099"), rgb("#99a9c2"),
    rgb("#c2d0e3"), rgb("#e3ecf7"), rgb("#ffffff")
  ];
  const CHERRY = [
    rgb("#360510"), rgb("#610b1c"), rgb("#941226"), rgb("#c71c31"),
    rgb("#eb384a"), rgb("#ff737d")
  ];
  const LEAF = [rgb("#1a421f"), rgb("#306e2e"), rgb("#529940"), rgb("#87cc5e"), rgb("#bef08a")];
  const PIT = [rgb("#4f311b"), rgb("#7a5030"), rgb("#a8764c"), rgb("#d4a678"), rgb("#f2d5ad"), rgb("#fff0d6")];
  const W = rgb("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d = 0.34) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }
  function ease(t) { return t * t * (3 - 2 * t); }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d2) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const fn = typeof c === "function";
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? c(x, y) : c);
      }
    }
  }

  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const qx = x0 + (x1 - x0) * i / n, qy = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(qx, qy, c);
      else for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx * dx + dy * dy <= 1) px(qx + dx, qy + dy, c);
    }
  }

  function part(fn, edge = K_OUT) {
    cur = tmp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = fb;
    if (x1b < x0b) return;
    const lx0 = Math.max(4, x0b - 1), lx1 = Math.min(N - 5, x1b + 1);
    const ly0 = Math.max(4, y0b - 1), ly1 = Math.min(N - 5, y1b + 1);
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * N + x;
        if (tmp[i]) { fb[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) fb[i] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) tmp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }

  const pivX = 121, pivY = 82;

  // Precompute static lower red enamel arm & cupped cherry cradle
  fb.fill(0);
  part(() => {
    // Lower curved ergonomic handle extending right
    poly([[53, 89], [123, 84], [142, 106], [133, 116], [116, 99], [55, 101]], (x, y) => {
      const top = y <= 90 || (x > 120 && y < 105);
      const lum = top ? 0.72 : (y >= 100 && x < 118 ? 0.22 : 0.48 - (y - 84) * 0.012);
      return pick(RED, lum, x, y, 0.34);
    });
    seg(58, 91, 118, 86, RED[6], 2);
    seg(58, 99, 114, 96, RED[1], 1);
    // Rounded cherry cradle bowl
    ell(51, 92, 22.8, 12.6, (x, y, u, v, d2) => {
      const z = Math.sqrt(Math.max(0, 1 - d2));
      return pick(RED, 0.32 + 0.68 * Math.max(0, -0.35 * u - 0.55 * v + 0.65 * z), x, y, 0.34);
    });
    // Bottom cylindrical exit spout for cherry pit
    poly([[44, 101], [58, 101], [56, 111], [46, 111]], (x, y) => {
      const u = (x - 51) / 7;
      return pick(RED, 0.52 - u * 0.38 - (y > 108 ? 0.16 : 0), x, y, 0.3);
    });
    // Coiled stainless return spring tucked near hinge
    for (let sy = 75; sy <= 85; sy += 3) {
      seg(101, sy, 109, sy, STEEL[5], 1);
      seg(101, sy + 1, 109, sy + 1, STEEL[1], 1);
    }
    // Dark recessed interior cup cavity
    ell(51, 85.5, 14.8, 5.2, RED[0]);
  });
  const staticLower = new Uint32Array(fb);

  function render(f) {
    fb.set(staticLower);
    let close = 0;
    if (f >= 8 && f < 19) close = ease((f - 8) / 11);
    else if (f >= 19 && f < 28) close = 1;
    else if (f >= 28 && f < 42) close = 1 - ease((f - 28) / 14);

    const armAng = (1 - close) * 0.24;
    const squish = close > 0.65 ? (close - 0.65) * 6.5 : 0;

    // 1. Plump glossy ruby-red cherry nested snugly inside cradle bowl!
    part(() => {
      // Dainty curved stem & veined green cherry leaf
      seg(41, 65 + squish, 27, 48 + squish, LEAF[2], 2);
      seg(27, 48 + squish, 20, 53 + squish, LEAF[0], 2);
      ell(33, 53 + squish, 7.8, 3.6, (x, y, u, v) => {
        if (Math.abs(v) < 0.18) return LEAF[4];
        return pick(LEAF, 0.62 - v * 0.45 - u * 0.18, x, y, 0.34);
      });
      // Glossy plump ruby cherry sphere
      ell(51, 77 + squish, 14.8 + squish * 0.8, 13.4 - squish * 0.7, (x, y, u, v, d2) => {
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const lit = 0.24 + 0.76 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
        return pick(CHERRY, lit, x, y, 0.34);
      });
      // Curved glossy specular highlight patch
      ell(44, 70 + squish, 2.8, 1.8, W);
      px(42, 72 + squish, CHERRY[5]); px(43, 73 + squish, CHERRY[5]);
    });

    // 2. Slender brushed-steel coring plunger rod bolted to upper arm collar
    const capPos = rot(51, 53, pivX, pivY, armAng);
    const tipX = 51;
    const tipY = 63 + close * 28;
    part(() => {
      poly([
        [capPos[0] - 3.6, capPos[1] + 2],
        [capPos[0] + 3.6, capPos[1] + 2],
        [tipX + 3.6, tipY],
        [tipX - 3.6, tipY]
      ], (x) => {
        const mid = (capPos[0] + tipX) * 0.5;
        const u = (x - mid) / 3.6;
        return pick(STEEL, 0.64 - u * 0.42 + (x < mid ? 0.16 : 0), Math.round(x), 70, 0.28);
      });
      // Beveled coring cross tip
      seg(tipX - 3, tipY, tipX + 3, tipY, STEEL[6], 1);
      px(tipX, tipY + 2, STEEL[4]);
    });

    // 3. Upper hinged glossy red lever handle squeezing smoothly down!
    part(() => {
      const rp = (x, y) => rot(x, y, pivX, pivY, armAng);
      poly([
        rp(36, 55), rp(123, 70), rp(142, 53), rp(133, 43), rp(116, 60), rp(38, 43)
      ], (x, y) => {
        const ref = rp(82, 53);
        const lum = y < ref[1] ? 0.78 : (y > ref[1] + 13 ? 0.26 : 0.52);
        return pick(RED, lum, x, y, 0.34);
      });
      // Crisp glossy rim highlight along top handle curve
      const h0 = rp(43, 45), h1 = rp(114, 60);
      seg(h0[0], h0[1], h1[0], h1[1], RED[7], 2);
      // Rounded cap collar bolted to plunger rod
      ell(capPos[0], capPos[1], 9.2, 6.8, (x, y, u, v) => pick(RED, 0.62 - v * 0.38 - u * 0.15, x, y, 0.32));
      // Sturdy machined steel pivot rivet bolt joining both arms
      ell(pivX, pivY, 7.8, 7.8, (x, y, u, v, d2) => {
        const z = Math.sqrt(Math.max(0, 1 - d2));
        return pick(STEEL, 0.28 + 0.72 * Math.max(0, -0.45 * u - 0.5 * v + 0.65 * z), x, y, 0.28);
      });
      px(pivX - 2, pivY - 2, W); px(pivX - 1, pivY - 2, W);
    });

    // 4. Sculpted tan cherry pit popping cheerfully ("pon!") out bottom spout!
    if (f >= 18 && f <= 35) {
      const u = (f - 18) / 17;
      const py = Math.round(112 + u * 31);
      const pxP = Math.round(51 + Math.sin(u * Math.PI) * 6.0);
      if (py <= 145) {
        part(() => {
          ell(pxP, py, 6.4, 7.4, (x, y, uu, vv, d2) => {
            const z = Math.sqrt(Math.max(0, 1 - d2));
            const seam = Math.abs(uu) < 0.14 ? -0.22 : 0;
            return pick(PIT, 0.30 + 0.70 * Math.max(0, -0.42 * uu - 0.48 * vv + 0.68 * z) + seam, x, y, 0.32);
          });
          px(pxP - 2, py - 3, PIT[5]);
        });
      }
      // Crisp tiny "pop!" cherry juice droplets right at exit!
      if (f >= 18 && f <= 23) {
        const sp = (f - 18) * 2.2;
        px(39 - sp, 116 + sp * 0.5, CHERRY[5]); px(40 - sp, 116 + sp * 0.5, CHERRY[4]);
        px(63 + sp, 114 + sp * 0.5, CHERRY[5]); px(64 + sp, 114 + sp * 0.5, CHERRY[4]);
        px(51, 123 + sp, W);
      }
    }

    screen.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return cherry_pitter_press_hi;
}
]);
