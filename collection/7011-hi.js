window.pixelBatch("7011-hi",[
function(){
const vintage_fire_pumper_hi = (() => {
  // 真鍮ボイラーの馬引き蒸気消防車　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Polished Victorian brass boiler & trim ramp
  const BRASS = R(
    "#361c07", "#542e0c", "#784611", "#9e6318", "#c28322",
    "#e0a430", "#f5c446", "#ffdc6b", "#fff0a0", "#fffbe0"
  );
  // Crimson lacquered fire-engine coach paint ramp
  const RED = R(
    "#30070e", "#520e19", "#781523", "#a21e2b", "#ca2c35",
    "#e64546", "#f76d63", "#ff9d8c"
  );
  // Forged gunmetal / soot ironwork & smokestack
  const IRON = R(
    "#131720", "#212836", "#333d50", "#49566e", "#63728d",
    "#8293ad", "#a7b7ce", "#d2ddeb"
  );
  // Warm mahogany coach seat wood
  const WOOD = R("#2d180e", "#4a2715", "#6c3b1e", "#8e5128", "#b56e38", "#d69254");
  // Fluffy pressurized steam puff ramp (cool lavender-blue shadow -> pure bright white)
  const STEAM = R("#76809e", "#9aa5c2", "#bcc5dc", "#d9dfee", "#edf1f8", "#ffffff");
  const OUT_DK = hex("#1b1116");
  const DIAL_FACE = hex("#fff8e3");

  const part = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N); // 1=chassis, 2=brass, 3=iron, 4=wheel, 5=steam

  function setP(x, y, c, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
    const i = y * N + x;
    part[i] = c;
    tag[i] = t;
  }

  function fillRect(x0, y0, w, h, fn, t) {
    for (let y = Math.floor(y0); y < Math.ceil(y0 + h); y++) {
      for (let x = Math.floor(x0); x < Math.ceil(x0 + w); x++) {
        if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) continue;
        const c = fn(x, y, (x - x0) / Math.max(1, w), (y - y0) / Math.max(1, h));
        if (c) { part[y * N + x] = c; tag[y * N + x] = t; }
      }
    }
  }

  function drawLine(x0, y0, x1, y1, r, fn, t) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const rr = r * r, lim = Math.ceil(r);
    const invR = 1 / Math.max(0.5, r);
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const cx = Math.round(x0 + (x1 - x0) * k), cy = Math.round(y0 + (y1 - y0) * k);
      for (let dy = -lim; dy <= lim; dy++) {
        const py = cy + dy;
        if (py < 3 || py >= N - 3) continue;
        const dy2 = dy * dy;
        for (let dx = -lim; dx <= lim; dx++) {
          if (dx * dx + dy2 <= rr) {
            const px = cx + dx;
            if (px < 3 || px >= N - 3) continue;
            const c = fn(px, py, dx * invR, dy * invR);
            if (c) { part[py * N + px] = c; tag[py * N + px] = t; }
          }
        }
      }
    }
  }

  function drawSpokedWheel(cx, cy, rOuter, rInner, numSpokes, spinAng) {
    cx = Math.round(cx); cy = Math.round(cy);
    const rOut2 = rOuter * rOuter, rIn2 = rInner * rInner;
    // 1) Rotating wooden/crimson spokes drawn behind rim & hub
    for (let s = 0; s < numSpokes; s++) {
      const a = spinAng + (s / numSpokes) * Math.PI * 2;
      const x1 = cx + Math.cos(a) * (rInner - 1);
      const y1 = cy + Math.sin(a) * (rInner - 1);
      const lit = Math.max(0, -Math.sin(a) * 0.5 - Math.cos(a) * 0.2 + 0.55);
      const sc = 0.34 + 0.36 * lit;
      drawLine(cx, cy, x1, y1, 1.4, (px, py, dx, dy) =>
        pick(RED, sc - 0.14 * dy, px, py, 0.3), 4);
    }
    // 2) Heavy iron outer tire + crimson painted wooden felloe rim
    const rLim = Math.ceil(rOuter);
    for (let dy = -rLim; dy <= rLim; dy++) {
      const dy2 = dy * dy;
      const vn = dy / rOuter;
      for (let dx = -rLim; dx <= rLim; dx++) {
        const d2 = dx * dx + dy2;
        if (d2 > rOut2 || d2 < rIn2) continue;
        const d = Math.sqrt(d2);
        const px = cx + dx, py = cy + dy;
        const light = 0.48 - 0.30 * vn - 0.18 * (dx / rOuter);
        let col;
        if (d > rOuter - 2.6) col = pick(IRON, light + 0.04, px, py, 0.35);
        else if (d > rOuter - 4.0) col = pick(BRASS, light + 0.22, px, py, 0.3);
        else col = pick(RED, light + 0.12, px, py, 0.4);
        setP(px, py, col, 4);
      }
    }
    // 3) Turned brass hub cap & axle bolt
    const rHub = rOuter > 22 ? 7.2 : 5.4;
    const hLim = Math.ceil(rHub), h2 = rHub * rHub;
    for (let dy = -hLim; dy <= hLim; dy++) {
      const dy2 = dy * dy;
      for (let dx = -hLim; dx <= hLim; dx++) {
        const d2 = dx * dx + dy2;
        if (d2 > h2) continue;
        const px = cx + dx, py = cy + dy;
        const u = dx / rHub, v = dy / rHub;
        const z = Math.sqrt(Math.max(0, 1 - d2 / h2));
        const lv = 0.22 + 0.72 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z);
        const col = d2 < 4.8 ? pick(IRON, 0.28 + (dx < 0 ? 0.22 : 0), px, py, 0.3) : pick(BRASS, lv, px, py, 0.35);
        setP(px, py, col, 4);
      }
    }
  }

  function renderPumper(t) {
    part.fill(0);
    tag.fill(0);
    const ph = (t / PERIOD) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 4) * 1.2); // crisp chug vibration!
    const spin = -ph * 2; // rotates briskly forward (counter-clockwise facing left!)
    const pistonOff = Math.sin(ph * 4) * 3.5;

    // 1) BILLOWING FLUFFY STEAM PUFFS rising from smokestack (clipped neatly >= 9px top/right!)
    const puffs = [
      { p: 0.00 }, { p: 0.25 }, { p: 0.50 }, { p: 0.75 }
    ];
    for (let i = 0; i < puffs.length; i++) {
      const u = ((t / PERIOD) + puffs[i].p) % 1;
      const sx = 111 + u * 22 + Math.sin(u * Math.PI * 2 + i) * 3.0;
      const sy = 25 - u * 12;
      const rad = 4.5 + Math.sin(u * Math.PI) * 8.0 + u * 2.0;
      if (u > 0.90) continue;
      // Draw cloud cluster from 3 overlapping organic circles
      const lobes = [
        [0, 0, rad],
        [-rad * 0.55, rad * 0.18, rad * 0.72],
        [rad * 0.52, -rad * 0.10, rad * 0.68]
      ];
      for (const [lx, ly, lr] of lobes) {
        const cx = sx + lx, cy = sy + ly;
        const lim = Math.ceil(lr), lr2 = lr * lr;
        for (let dy = -lim; dy <= lim; dy++) {
          const py = Math.round(cy + dy);
          if (py < 9 || py > 56) continue;
          const dy2 = dy * dy, vn = dy / lr;
          for (let dx = -lim; dx <= lim; dx++) {
            const d2 = dx * dx + dy2;
            if (d2 > lr2) continue;
            const px = Math.round(cx + dx);
            if (px < 10 || px > 152) continue;
            const un = dx / lr;
            const z = Math.sqrt(Math.max(0, 1 - d2 / lr2));
            const lv = 0.22 + 0.76 * Math.max(0, -0.45 * un - 0.65 * vn + 0.62 * z) - u * 0.22;
            const idx = py * N + px;
            if (tag[idx] === 0 || (tag[idx] === 5 && lv > 0.55)) {
              part[idx] = pick(STEAM, lv, px, py, 0.55);
              tag[idx] = 5;
            }
          }
        }
      }
    }

    // 2) REAR IRON CHASSIS STEP, HITCH POLE & UNDERCARRIAGE (facing LEFT!)
    // Long horse-hitch shaft extending left
    drawLine(17, 106 + bob, 48, 108 + bob, 2.2, (x, y, dx, dy) =>
      pick(WOOD, 0.58 - 0.35 * dy, x, y, 0.35), 1);
    // Brass hitch tip ring cap
    fillRect(15, 103 + bob, 5, 6, (x, y, u, v) =>
      pick(BRASS, 0.78 - 0.45 * v, x, y, 0.3), 2);
    // Iron front gooseneck drop bracket
    drawLine(34, 102 + bob, 46, 122, 3.0, (x, y, dx, dy) =>
      pick(IRON, 0.44 - 0.24 * dx, x, y, 0.35), 3);
    // Lower iron chassis beam spanning front-to-back
    fillRect(28, 103 + bob, 104, 8, (x, y, u, v) =>
      pick(IRON, 0.36 - 0.22 * v + (v < 0.25 ? 0.18 : 0), x, y, 0.4), 3);
    // Curved rear firefighter footplate behind boiler
    fillRect(126, 103 + bob, 14, 5, (x, y, u, v) =>
      pick(IRON, 0.48 - 0.28 * v, x, y, 0.35), 3);
    // Rear crimson mudguard step plate
    fillRect(124, 98 + bob, 12, 5, (x, y, u, v) =>
      pick(RED, 0.62 - 0.30 * v, x, y, 0.35), 1);

    // 3) FRONT DRIVER'S SEAT BOX & CRIMSON COACHWORK
    // Curved front foot dashboard
    fillRect(26, 78 + bob, 6, 26, (x, y, u, v) =>
      pick(RED, 0.64 - 0.30 * u - 0.14 * v, x, y, 0.35), 1);
    // Main crimson front seat body
    fillRect(30, 82 + bob, 29, 23, (x, y, u, v) => {
      let lv = 0.56 - 0.26 * v - 0.10 * u;
      // Recessed gold-pinstriped decorative panel!
      if (u > 0.12 && u < 0.88 && v > 0.18 && v < 0.82) {
        if (u < 0.18 || u > 0.82 || v < 0.26 || v > 0.74) {
          return pick(BRASS, 0.72 - 0.22 * v, x, y, 0.3);
        }
        lv = 0.44 - 0.18 * v;
      }
      if (v < 0.14) lv += 0.18;
      return pick(RED, lv, x, y, 0.4);
    }, 1);
    // Leather seat cushion & backrest
    fillRect(34, 76 + bob, 22, 6, (x, y, u, v) =>
      pick(WOOD, 0.60 - 0.32 * v + Math.sin(u * Math.PI) * 0.14, x, y, 0.4), 1);
    fillRect(50, 62 + bob, 6, 16, (x, y, u, v) =>
      pick(WOOD, 0.56 - 0.26 * u - 0.18 * v, x, y, 0.4), 1);
    // Brass carriage seat armrest rail
    drawLine(36, 71 + bob, 50, 71 + bob, 1.3, (x, y) => pick(BRASS, 0.82, x, y, 0.2), 2);
    // Brass front headlamp lantern mounted at bow!
    fillRect(21, 70 + bob, 8, 10, (x, y, u, v) => {
      if (u < 0.32 && v > 0.22 && v < 0.78) return hex("#fff8c4");
      return pick(BRASS, 0.68 - 0.35 * v - 0.18 * u, x, y, 0.3);
    }, 2);
    // Brass warning bell hanging above front axle
    for (let dy = 0; dy <= 7; dy++) {
      const hw = 2 + dy * 0.55;
      for (let dx = -hw; dx <= hw; dx++) {
        setP(36 + dx, 63 + dy + bob, pick(BRASS, 0.66 - (dx / hw) * 0.28 + (dy === 7 ? 0.15 : 0), 36 + dx, 63 + dy + bob, 0.3), 2);
      }
    }

    // 4) MIDSHIP BRASS PUMP CYLINDER & STEAM PISTON CHAMBER
    // Red equipment deck bridging seat to boiler
    fillRect(56, 91 + bob, 36, 14, (x, y, u, v) => {
      let lv = 0.52 - 0.26 * v;
      if (v > 0.12 && v < 0.24) return pick(BRASS, 0.76, x, y, 0.25); // gold stripe
      return pick(RED, lv, x, y, 0.4);
    }, 1);
    // Shining copper/brass air dome pump chamber!
    for (let dy = -12; dy <= 14; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const u = dx / 8;
        const inCap = dy < 0 ? (u * u + (dy / 10) ** 2 <= 1) : true;
        if (!inCap) continue;
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        let lv = 0.24 + 0.72 * Math.max(0, -0.58 * u + 0.65 * z - (dy < -4 ? -0.18 : 0));
        if (Math.abs(dy - 2) < 1.2) lv -= 0.22; // bolted flange ring
        setP(72 + dx, 78 + dy + bob, pick(BRASS, lv, 72 + dx, 78 + dy + bob, 0.38), 2);
      }
    }
    // Animated steel piston rod pumping smoothly back & forth between pump & boiler!
    fillRect(72, 76 + bob + pistonOff, 22, 3, (x, y, u, v) =>
      pick(IRON, 0.80 - 0.38 * v, x, y, 0.25), 3);
    // Curved side hose pipe & brass coupling nozzle
    drawLine(58, 96 + bob, 86, 86 + bob, 2.2, (x, y, dx, dy) =>
      pick(IRON, 0.45 - 0.32 * dy, x, y, 0.35), 3);
    // Brass handrail pipe along upper side deck
    drawLine(56, 68 + bob, 88, 68 + bob, 1.3, (x, y) => pick(BRASS, 0.86, x, y, 0.25), 2);
    fillRect(58, 68 + bob, 3, 22, (x, y, u) => pick(BRASS, 0.76 - 0.3 * u, x, y, 0.25), 2);
    fillRect(82, 68 + bob, 3, 22, (x, y, u) => pick(BRASS, 0.76 - 0.3 * u, x, y, 0.25), 2);

    // 5) MAGNIFICENT TALL VERTICAL RIVETED BRASS BOILER!
    const bx = 109, bHalf = 19, bTop = 48 + bob, bBot = 105 + bob;
    // Ornate iron firebox ash-grate base underneath brass jacket
    fillRect(bx - 18, bBot - 4, 36, 12, (x, y, u, v) => {
      if (v > 0.2 && v < 0.8 && u > 0.16 && u < 0.84 && (x & 3) === 0) return hex("#ff9e38"); // warm ember peek!
      return pick(IRON, 0.34 - 0.22 * v - 0.12 * u, x, y, 0.38);
    }, 3);

    // Main gleaming cylindrical brass boiler drum
    for (let y = bTop; y <= bBot; y++) {
      const v = (y - bTop) / (bBot - bTop);
      // Tapered domed shoulders at very top of boiler
      let hw = bHalf;
      if (v < 0.18) {
        const k = 1 - v / 0.18;
        hw = bHalf * Math.sqrt(Math.max(0.28, 1 - k * k * 0.65));
      }
      for (let x = Math.floor(bx - hw); x <= Math.ceil(bx + hw); x++) {
        const u = (x - bx) / hw;
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        // Classic curved cylinder reflection (bright warm specular band on left-center + dark edge + bounce right!)
        const spec = Math.exp(-Math.pow((u + 0.42) / 0.26, 2));
        const spec2 = Math.exp(-Math.pow((u - 0.72) / 0.22, 2)) * 0.32;
        const gleamShift = Math.sin(ph) * 0.08;
        let lv = 0.22 + 0.56 * spec + spec2 + 0.14 * z - 0.16 * u + gleamShift * (u < 0 ? 1 : -0.5);
        // Subtle vertical hammered sheen noise
        lv += (hash2(x, y) - 0.5) * 0.04;
        // Three horizontal riveted steel-brass hoop bands!
        const isBand = Math.abs(v - 0.24) < 0.036 || Math.abs(v - 0.54) < 0.036 || Math.abs(v - 0.84) < 0.036;
        if (isBand) {
          lv -= 0.14;
          // Raised rivet dots spaced evenly around each band
          const rMod = ((u + 1.0) * 6.0) % 1;
          if (rMod > 0.32 && rMod < 0.68 && Math.abs((v * 100) % 30 - 24) < 2) {
            lv += 0.30;
          }
        }
        // Subtle horizontal band shadow directly underneath each strap
        if ((v > 0.27 && v < 0.30) || (v > 0.57 && v < 0.60) || (v > 0.87 && v < 0.90)) lv -= 0.16;
        // Upper shoulder highlight
        if (v < 0.08) lv += 0.14;
        setP(x, y, pick(BRASS, lv, x, y, 0.38), 2);
      }
    }
    // Round pressure gauge dial face mounted on side of boiler!
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.2) continue;
        if (d > 3.6) setP(bx - 11 + dx, 68 + dy + bob, pick(BRASS, 0.62 - dx * 0.08 - dy * 0.08, bx - 11 + dx, 68 + dy + bob, 0.3), 2);
        else setP(bx - 11 + dx, 68 + dy + bob, (dx === 0 && dy <= 0) || (dx === 1 && dy === -1) ? hex("#30070e") : DIAL_FACE, 2);
      }
    }
    // Ornate flared Victorian smokestack & soot crown!
    for (let y = 26 + bob; y <= bTop + 2; y++) {
      const k = (y - (26 + bob)) / Math.max(1, (bTop + 2) - (26 + bob));
      // Flared bell crown at top, slim waist, flared collar joining boiler
      const hw = k < 0.28 ? 11.5 - k * 14 : (k > 0.82 ? 7.5 + (k - 0.82) * 18 : 7.5);
      for (let x = Math.floor(bx - hw); x <= Math.ceil(bx + hw); x++) {
        const u = (x - bx) / hw;
        const spec = Math.exp(-Math.pow((u + 0.38) / 0.28, 2));
        const lv = 0.20 + 0.56 * spec + 0.18 * (1 - u * u);
        const col = (k < 0.18 || (k > 0.72 && k < 0.84))
          ? pick(BRASS, lv + 0.10, x, y, 0.35)
          : pick(IRON, lv, x, y, 0.35);
        setP(x, y, col, 3);
      }
    }

    // 6) LARGE REAR & SMALLER FRONT SPOKED WHEELS (drawn crisp in foreground!)
    drawSpokedWheel(45, 121, 19.5, 14.0, 10, spin * 1.35);
    drawSpokedWheel(109, 114, 26.5, 20.0, 12, spin);

    // 7) SELECTIVE CRISP OUTLINES (tight bounds for fast <1ms frames!)
    out.fill(0);
    for (let y = 7; y < 147; y++) {
      const row = y * N;
      for (let x = 12; x < 154; x++) {
        const i = row + x;
        if (tag[i]) { out[i] = part[i]; continue; }
        const nTag = tag[i - 1] || tag[i + 1] || tag[i - N] || tag[i + N];
        if (nTag) {
          out[i] = nTag === 5 ? hex("#5c6887") : OUT_DK;
        }
      }
    }
    // Slight firm shadow rim along bottom of both wheels
    for (let y = 132; y < 147; y++) {
      const row = y * N;
      for (let x = 22; x < 142; x++) {
        const i = row + x;
        if (!out[i] && tag[i - N] === 4 && !tag[i + N]) out[i] = OUT_DK;
      }
    }
  }

  return function(frame = 0) {
    renderPumper(((frame % PERIOD) + PERIOD) % PERIOD);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vintage_fire_pumper_hi;
},
function(){
const nesting_wooden_tables_hi = (() => {
  // 入れ子になる三連の木製小机　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Three graduated warm wood species ramps for distinct nested readability!
  // Rear tallest: dark rich espresso-walnut
  const WALNUT = R("#21120c", "#351c12", "#4e2918", "#683820", "#82492a", "#9e5c37", "#ba7448", "#d49161");
  // Middle: classic warm oak-chestnut
  const OAK = R("#2a160c", "#452414", "#63361c", "#834a26", "#a26132", "#c17b42", "#dc9757", "#f0b473");
  // Front smallest: honey-amber satin ash
  const HONEY = R("#331b0e", "#522c16", "#744120", "#97592c", "#ba743b", "#d9924f", "#eeb16b", "#fad08e", "#ffe8b8");
  const OUT_WD = hex("#1f110b");

  const part = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N);

  function fillQuad(p0, p1, p2, p3, shader, t) {
    // Convex quad scanline fill with bilinear (u, v) approx!
    const minY = Math.max(3, Math.floor(Math.min(p0[1], p1[1], p2[1], p3[1])));
    const maxY = Math.min(N - 4, Math.ceil(Math.max(p0[1], p1[1], p2[1], p3[1])));
    const poly = [p0, p1, p2, p3];
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < 4; i++) {
        const a = poly[i], b = poly[(i + 1) % 4];
        const sy = y + 0.01;
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((m, n) => m - n);
      const xStart = Math.max(3, Math.ceil(xs[0]));
      const xEnd = Math.min(N - 4, Math.floor(xs[xs.length - 1]));
      for (let x = xStart; x <= xEnd; x++) {
        const c = shader(x, y);
        if (c) {
          part[y * N + x] = c;
          tag[y * N + x] = t;
        }
      }
    }
  }

  function woodGrain(x, y, dirX, dirY, seed, knotX, knotY) {
    const u = x * dirX + y * dirY;
    const v = -x * dirY + y * dirX;
    let warp = smoothNoise(u * 0.03 + seed, v * 0.09 + seed * 1.7) * 4.2;
    if (knotX !== undefined) {
      const kd = Math.hypot(x - knotX, (y - knotY) * 1.6);
      warp += Math.exp(-(kd * kd) / 48) * 3.8;
    }
    const ring = Math.sin((v * 0.62 + warp) * 1.0);
    const fine = (hash2(x, y) - 0.5) * 0.06;
    return ring * 0.09 + fine;
  }

  // Draws one crisp 3/4 isometric wooden table!
  // Anchor: front-left top corner (ox, oy); depth vector (dx, dy) goes up-right; width vector (wx, 0) goes right
  function drawTable(ox, oy, w, depthX, depthY, legH, thick, ramp, seed, hasAO, aoBelowShift) {
    // 4 corners of tabletop surface (counter-clockwise / ordered top-back -> front)
    const FL = [ox, oy];
    const FR = [ox + w, oy];
    const BR = [ox + w + depthX, oy + depthY];
    const BL = [ox + depthX, oy + depthY];

    const legW = Math.max(5.5, w * 0.105);
    const legD = Math.max(3.5, Math.abs(depthY) * 0.22);

    // Draw one vertical tapered square leg (left side lit, right side shaded!)
    function drawLeg(lx, ly, h, shadeBias) {
      const fThick = legW;
      const sOffX = Math.round(depthX * 0.18);
      const sOffY = Math.round(depthY * 0.24);
      // Front face of leg
      fillQuad(
        [lx, ly], [lx + fThick, ly],
        [lx + fThick - 0.6, ly + h], [lx + 0.6, ly + h],
        (x, y) => {
          const u = (x - lx) / fThick;
          const v = (y - ly) / h;
          let lv = 0.56 - 0.22 * u - 0.10 * v + shadeBias;
          // Shadow right under tabletop apron
          if (v < 0.18) lv -= 0.24 * (1 - v / 0.18);
          // Soft bottom dark floor contact rim
          if (v > 0.90) lv -= 0.16;
          lv += woodGrain(x, y, 0.08, 0.98, seed + 3.1);
          return pick(ramp, lv, x, y, 0.42);
        }, 1
      );
      // Right shaded side face of leg
      fillQuad(
        [lx + fThick, ly], [lx + fThick + sOffX, ly + sOffY],
        [lx + fThick + sOffX - 0.6, ly + h + sOffY], [lx + fThick - 0.6, ly + h],
        (x, y) => {
          const v = (y - ly) / h;
          let lv = 0.28 - 0.10 * v + shadeBias;
          if (v < 0.20) lv -= 0.18 * (1 - v / 0.20);
          lv += woodGrain(x, y, 0.1, 0.98, seed + 7.4);
          return pick(ramp, lv, x, y, 0.42);
        }, 1
      );
    }

    // 1) Rear legs first (tucked cleanly behind!)
    drawLeg(BL[0] + 4, BL[1] + thick - 2, legH - 4, -0.18);
    drawLeg(BR[0] - legW - 4, BR[1] + thick - 2, legH - 4, -0.14);

    // 2) Wooden apron stretcher bar tucked beneath front/side tabletop
    const apronH = Math.round(thick * 1.15);
    fillQuad(
      [FL[0] + 3, FL[1] + thick], [FR[0] - 3, FR[1] + thick],
      [FR[0] - 3, FR[1] + thick + apronH], [FL[0] + 3, FL[1] + thick + apronH],
      (x, y) => pick(ramp, 0.30 - ((y - (FL[1] + thick)) / apronH) * 0.10 + woodGrain(x, y, 0.98, 0.08, seed + 1), x, y, 0.4), 1
    );
    fillQuad(
      [FR[0] - 3, FR[1] + thick], [BR[0] - 3, BR[1] + thick],
      [BR[0] - 3, BR[1] + thick + apronH], [FR[0] - 3, FR[1] + thick + apronH],
      (x, y) => pick(ramp, 0.20 + woodGrain(x, y, 0.85, -0.4, seed + 2), x, y, 0.4), 1
    );

    // 3) Front legs!
    drawLeg(FL[0] + 2.5, FL[1] + thick - 1, legH, 0.04);
    drawLeg(FR[0] - legW - 2.5, FR[1] + thick - 1, legH, -0.05);

    // 4) Tabletop right side edge thickness
    fillQuad(
      FR, BR,
      [BR[0], BR[1] + thick], [FR[0], FR[1] + thick],
      (x, y) => {
        const u = (x - FR[0]) / Math.max(1, depthX);
        let lv = 0.34 - 0.14 * u;
        lv += woodGrain(x, y, 0.88, -0.48, seed + 5);
        return pick(ramp, lv, x, y, 0.4);
      }, 2
    );
    // 5) Tabletop front edge thickness
    fillQuad(
      FL, FR,
      [FR[0], FR[1] + thick], [FL[0], FL[1] + thick],
      (x, y) => {
        const u = (x - FL[0]) / w;
        const v = (y - FL[1]) / thick;
        let lv = 0.48 - 0.16 * u - 0.14 * v;
        if (v < 0.25) lv += 0.16; // crisp beveled edge highlight!
        lv += woodGrain(x, y, 0.99, 0.06, seed + 9);
        return pick(ramp, lv, x, y, 0.4);
      }, 2
    );

    // 6) Main flat varnished tabletop surface!
    fillQuad(
      FL, FR, BR, BL,
      (x, y) => {
        // Compute normalized surface coordinates (su across width, sv into depth)
        const sv = clamp((y - FL[1]) / depthY, 0, 1);
        const lx = FL[0] + sv * depthX;
        const su = clamp((x - lx) / w, 0, 1);
        // Smooth top-left lighting + satin varnish sheen diagonal band!
        let lv = 0.72 - 0.16 * su - 0.14 * sv;
        const sheen = Math.exp(-Math.pow((su * 0.65 + sv * 0.55 - 0.36) / 0.28, 2));
        lv += sheen * 0.20;
        // Authentic plank seam & flowing wood grain!
        lv += woodGrain(x, y, 0.86, -0.32, seed, ox + w * 0.62, oy + depthY * 0.45);
        if (Math.abs(sv - 0.33) < 0.025 || Math.abs(sv - 0.67) < 0.025) lv -= 0.09;
        // Crisp bright front-left bevel rim
        if (sv < 0.09 || su < 0.04) lv += 0.14;
        // Subtle darker back edge
        if (su > 0.94) lv -= 0.10;
        // Ambient occlusion cast softly by the larger table hovering above!
        if (hasAO) {
          const aoBand = 1 - Math.max(0, (1 - sv) - aoBelowShift);
          if (sv > 0.58 - aoBelowShift) lv -= 0.28 * clamp((sv - (0.58 - aoBelowShift)) / 0.38, 0, 1);
        }
        return pick(ramp, lv, x, y, 0.42);
      }, 2
    );
  }

  // Precompute static large+middle tables buffer AND smallest sliding table buffer!
  function buildOutlined(drawFn) {
    part.fill(0);
    tag.fill(0);
    drawFn();
    const res = new Uint32Array(N * N);
    for (let y = 22; y < 152; y++) {
      const row = y * N;
      for (let x = 12; x < 156; x++) {
        const i = row + x;
        if (tag[i]) { res[i] = part[i]; continue; }
        if (tag[i - 1] || tag[i + 1] || tag[i - N] || tag[i + N]) res[i] = OUT_WD;
      }
    }
    for (let y = 108; y < 152; y++) {
      const row = y * N;
      for (let x = 12; x < 156; x++) {
        const i = row + x;
        if (!res[i] && tag[i - N] === 1 && !tag[i + N]) res[i] = OUT_WD;
      }
    }
    return res;
  }

  const staticBig = buildOutlined(() => {
    drawTable(54, 48, 66, 26, -18, 72, 6, WALNUT, 1.3, false, 0);
    drawTable(40, 72, 56, 23, -15, 58, 6, OAK, 4.7, true, 0.08);
  });

  // Small honey-ash table precomputed at base tucked position (30, 96)
  const smallBuf = buildOutlined(() => {
    drawTable(30, 96, 46, 19, -13, 38, 5, HONEY, 9.2, false, 0);
  });
  // Tight pixel span of small table for ultra-fast compositing (<0.15ms per frame!)
  const smallPixels = [];
  for (let y = 78; y < 146; y++) {
    const row = y * N;
    for (let x = 24; x < 104; x++) {
      const c = smallBuf[row + x];
      if (c) smallPixels.push([x, y, c]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const ph = (t / PERIOD) * Math.PI * 2;
    const slide = Math.pow(0.5 - 0.5 * Math.cos(ph), 0.85);
    const sx = -Math.round(slide * 13);
    const sy = Math.round(slide * 8);

    out.set(staticBig);
    // Subtle moving AO shadow cast onto middle oak table top when small table tucks under!
    for (let k = 0; k < smallPixels.length; k++) {
      const p = smallPixels[k];
      const nx = p[0] + sx, ny = p[1] + sy;
      if (nx > 2 && nx < N - 2 && ny > 2 && ny < N - 2) {
        out[ny * N + nx] = p[2];
      }
    }
    // Gentle warm sunlight glint drifting subtly along the honey tabletop edge
    const gx = 38 + sx + Math.round((0.5 + 0.5 * Math.sin(ph)) * 28);
    const gy = 91 + sy;
    if (gx > 20 && gx < 140 && gy > 70 && gy < 130) {
      out[gy * N + gx] = hex("#fff5d4");
      out[gy * N + (gx + 1)] = hex("#ffe8b8");
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nesting_wooden_tables_hi;
},
function(){
const carbon_transfer_sheet_hi = (() => {
  // 青く複写するカーボン紙セット　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Warm cream copy sheet underneath
  const CREAM = R("#7a6f5d", "#9e917a", "#c2b59b", "#dfd4bc", "#f2ead6", "#fff8e8");
  // Deep waxy indigo-ultramarine carbon transfer paper!
  const CARBON = R("#0b122b", "#13204a", "#1c3270", "#294796", "#3a60b8", "#5580d6", "#83aaf0");
  // Crisp white top stationery paper
  const WHITE = R("#8997b0", "#abb7cc", "#cbd4e3", "#e2e8f2", "#f2f5fa", "#ffffff");
  // Red lacquered hexagonal wooden pencil!
  const RED = R("#3d0914", "#661221", "#911e2e", "#bf2f3c", "#e34c54", "#f87978", "#ffb3ac");
  // Brass ferrule collar & soft pink eraser & cedar wood tip
  const BRASS = R("#4d2c0b", "#7d4c14", "#b57420", "#e2a63d", "#ffe388");
  const ERASER = R("#823e4f", "#b05f71", "#da8998", "#f7bac2");
  const CEDAR = R("#6e4422", "#9e6738", "#c9925c", "#e8be8c", "#fae0b8");
  const INK = R("#1a3585", "#2952bd", "#4677eb");
  const RULE_BL = hex("#a4c0e8");
  const MARGIN_PK = hex("#e6a2a8");
  const OUT_DK = hex("#161d33");
  const OUT_RD = hex("#3b0a12");

  const baseBuf = new Uint32Array(N * N);
  const baseTag = new Uint8Array(N * N);
  const paperMask = new Uint8Array(N * N); // 1=cream, 2=carbon, 3=white top

  // Helper to point-in-rotated-rect returning local (u, v) in 0..1
  function inSheet(x, y, cx, cy, hw, hh, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const dx = x - cx, dy = y - cy;
    const lx = dx * ca + dy * sa;
    const ly = -dx * sa + dy * ca;
    if (Math.abs(lx) > hw || Math.abs(ly) > hh) return null;
    return [(lx + hw) / (2 * hw), (ly + hh) / (2 * hh), lx, ly];
  }

  // Static layered sheet stack!
  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const idx = y * N + x;

      // 1) Bottom cream copy sheet (tilted slightly CCW, sitting lower-left!)
      const sCream = inSheet(x, y, 66, 108, 42, 34, -0.05);
      if (sCream) {
        const [u, v] = sCream;
        let lv = 0.78 - 0.14 * u - 0.16 * v + (hash2(x, y) - 0.5) * 0.05;
        if (u > 0.94 || v > 0.94) lv -= 0.12;
        baseBuf[idx] = pick(CREAM, lv, x, y, 0.45);
        baseTag[idx] = 1;
        paperMask[idx] = 1;
      }

      // 2) Deep waxy ultramarine carbon transfer paper peeking right & bottom-right!
      const sCarb = inSheet(x, y, 88, 96, 44, 40, -0.22);
      if (sCarb) {
        const [u, v, lx, ly] = sCarb;
        // Slight crisp curled-up lower-right corner!
        const cornerDist = (u + v) - 1.72;
        let lv = 0.36 - 0.14 * u + 0.10 * (1 - v);
        // Glossy waxy diagonal sheen band across carbon sheet!
        const sheen = Math.exp(-Math.pow((u * 0.65 - v * 0.55 + 0.10) / 0.22, 2));
        lv += sheen * 0.42;
        // Fine carbon pigment speckling
        lv += (hash2(x, y) - 0.5) * 0.07;
        // Bright periwinkle rim on curled corner edge
        if (cornerDist > 0) lv += 0.28 + cornerDist * 0.45;
        if (u < 0.04 || v < 0.04) lv -= 0.16;
        // Subtle blue copy shadow cast onto cream sheet edge
        if (paperMask[idx] === 1 && (v > 0.92 || u < 0.08)) lv -= 0.12;
        baseBuf[idx] = pick(CARBON, lv, x, y, 0.48);
        baseTag[idx] = 2;
        paperMask[idx] = 2;
      }

      // 3) Crisp white ruled stationery letter sheet on top (tilted slight right/CW!)
      const sTop = inSheet(x, y, 66, 72, 43, 45, 0.12);
      if (sTop) {
        const [u, v, lx, ly] = sTop;
        // Slight graceful page lift/curl at bottom-right corner casting shadow on carbon paper
        const lift = Math.max(0, (u + v) - 1.66);
        let lv = 0.88 - 0.12 * u - 0.10 * v + (hash2(x, y) - 0.5) * 0.04;
        if (lift > 0) lv -= 0.12 * lift * 3; // curled crease shade
        if (v < 0.03 || u < 0.03) lv = 0.98;
        let col = pick(WHITE, lv, x, y, 0.35);
        // Delicate horizontal light-blue ruled writing lines
        const ry = (v * 8.5) % 1;
        if (v > 0.16 && v < 0.92 && ry < 0.085) col = RULE_BL;
        // Classic soft pink vertical margin line
        if (Math.abs(u - 0.17) < 0.015) col = MARGIN_PK;
        // Two cute punched binder holes on upper-left margin
        if (Math.hypot(lx + 35, ly + 22) < 2.8 || Math.hypot(lx + 35, ly - 10) < 2.8) {
          col = pick(CARBON, 0.25, x, y, 0.3);
        }
        baseBuf[idx] = col;
        baseTag[idx] = 3;
        paperMask[idx] = 3;
      }
    }
  }

  // Selective crisp outline for the stacked paper sheets!
  const staticOut = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (baseTag[i]) { staticOut[i] = baseBuf[i]; continue; }
      const nT = baseTag[i - 1] || baseTag[i + 1] || baseTag[i - N] || baseTag[i + N];
      if (nT) staticOut[i] = OUT_DK;
    }
  }
  // Subtle crisp shadow line where top white sheet casts AO onto dark carbon sheet below
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (paperMask[i] === 2 && (paperMask[i - N] === 3 || paperMask[i - N * 2] === 3 || paperMask[i - 1] === 3)) {
        staticOut[i] = pick(CARBON, 0.05, x, y, 0.2);
      }
      if (paperMask[i] === 1 && (paperMask[i - N] === 2 || paperMask[i - N * 2] === 2)) {
        staticOut[i] = pick(CREAM, 0.22, x, y, 0.2);
      }
    }
  }

  // Graceful wavy cursive writing stroke path on top white paper!
  const strokePts = [];
  for (let i = 0; i <= 40; i++) {
    const k = i / 40;
    const x = 44 + k * 46;
    const y = 52 + k * 34 + Math.sin(k * Math.PI * 5.0) * 5.2;
    strokePts.push([x, y]);
  }
  // Pre-rendered matching transferred blue copy path peeking on lower cream sheet!
  const copyPts = [];
  for (let i = 0; i <= 26; i++) {
    const k = i / 26;
    const x = 32 + k * 34;
    const y = 122 + k * 11 + Math.sin(k * Math.PI * 4.0) * 2.5;
    copyPts.push([x, y]);
  }

  function drawLineSeg(x0, y0, x1, y1, col, rad, filterMask) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const px = Math.round(x0 + (x1 - x0) * k);
      const py = Math.round(y0 + (y1 - y0) * k);
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.4) continue;
          const xx = px + dx, yy = py + dy;
          if (xx < 3 || xx >= N - 3 || yy < 3 || yy >= N - 3) continue;
          const idx = yy * N + xx;
          if (!filterMask || paperMask[idx] === filterMask) out[idx] = col;
        }
      }
    }
  }

  // Hexagonal red lacquered pencil angled cleanly pointing to (tipX, tipY)!
  function drawPencil(tipX, tipY) {
    // Direction vector UP-RIGHT away from writing tip
    const ang = -0.78; // ~-45 deg up-right
    const dx = Math.cos(ang), dy = Math.sin(ang);
    const nx = -dy, ny = dx; // perpendicular width axis

    const pBuf = new Uint32Array(N * N);
    const pTag = new Uint8Array(N * N);
    const minX = Math.max(4, Math.floor(tipX - 18));
    const maxX = Math.min(N - 5, Math.ceil(tipX + 76));
    const minY = Math.max(4, Math.floor(tipY - 76));
    const maxY = Math.min(N - 5, Math.ceil(tipY + 18));

    // Soft cast shadow dropped onto paper beneath pencil!
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = (x - (tipX + 4)) * dx + (y - (tipY + 6)) * dy;
        const w = (x - (tipX + 4)) * nx + (y - (tipY + 6)) * ny;
        if (s > 3 && s < 68 && Math.abs(w) < 6.0 && paperMask[y * N + x]) {
          const c = out[y * N + x];
          out[y * N + x] = (0xff000000 | ((((c >> 16) & 255) * 0.72) << 16) | ((((c >> 8) & 255) * 0.72) << 8) | ((c & 255) * 0.72)) >>> 0;
        }
      }
    }

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = (x - tipX) * dx + (y - tipY) * dy;
        const w = (x - tipX) * nx + (y - tipY) * ny;
        if (s < 0 || s > 72) continue;

        let halfW = 7.4;
        if (s < 18) halfW = 0.8 + (s / 18) * 6.6;
        else if (s > 69) halfW = 7.4 * Math.sqrt(Math.max(0, 1 - ((s - 69) / 3.4) ** 2));
        if (Math.abs(w) > halfW) continue;

        const wn = w / Math.max(0.6, halfW);
        const idx = y * N + x;

        if (s < 5.5) {
          // Crisp indigo-blue carbon writing lead point!
          pBuf[idx] = pick(INK, 0.35 + (wn < 0 ? 0.45 : 0.0), x, y, 0.2);
          pTag[idx] = 1;
        } else if (s < 18.5) {
          // Freshly sharpened pale cedar wood cone with fine scalloped collar edge!
          const scallop = Math.sin(wn * 4.5) * 1.1;
          if (s > 17.0 + scallop) {
            pBuf[idx] = pick(RED, 0.58 - wn * 0.28, x, y, 0.3);
          } else {
            let lv = 0.66 - 0.30 * wn + Math.sin(s * 0.9) * 0.04;
            if (wn < -0.3) lv += 0.14;
            pBuf[idx] = pick(CEDAR, lv, x, y, 0.38);
          }
          pTag[idx] = 2;
        } else if (s < 54.5) {
          // Red hexagonal lacquered shaft with 3 crisp flat facets!
          let lv;
          if (wn < -0.33) lv = 0.78 + (hash2(x, y) - 0.5) * 0.04;      // bright top facet
          else if (wn < 0.33) lv = 0.48 + (hash2(x, y) - 0.5) * 0.04;  // mid side facet
          else lv = 0.22 + (hash2(x, y) - 0.5) * 0.04;                 // dark lower facet
          // Subtle crisp specular strip along ridge
          if (Math.abs(wn + 0.33) < 0.09) lv = 0.92;
          // Delicate white printed lettering dots along center facet
          if (Math.abs(wn) < 0.15 && s > 27 && s < 48 && ((Math.round(s) % 4) === 0)) lv += 0.22;
          pBuf[idx] = pick(RED, lv, x, y, 0.35);
          pTag[idx] = 2;
        } else if (s < 62.5) {
          // Crimped brass ferrule collar!
          const groove = Math.sin((s - 54.5) * 2.4) * 0.16;
          let lv = 0.58 - 0.36 * wn + groove;
          if (wn < -0.25 && wn > -0.68) lv += 0.24;
          pBuf[idx] = pick(BRASS, lv, x, y, 0.35);
          pTag[idx] = 2;
        } else {
          // Rounded dusty-pink eraser cap!
          const lv = 0.62 - 0.34 * wn - ((s - 62.5) / 10) * 0.12;
          pBuf[idx] = pick(ERASER, lv, x, y, 0.4);
          pTag[idx] = 2;
        }
      }
    }

    // Crisp colored outline around pencil only!
    for (let y = minY - 1; y <= maxY + 1; y++) {
      for (let x = minX - 1; x <= maxX + 1; x++) {
        if (x < 2 || x >= N - 2 || y < 2 || y >= N - 2) continue;
        const i = y * N + x;
        if (pTag[i]) { out[i] = pBuf[i]; continue; }
        if (pTag[i - 1] || pTag[i + 1] || pTag[i - N] || pTag[i + N]) {
          out[i] = OUT_RD;
        }
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    const w = hex("#ffffff"), c = hex("#8ac8ff");
    for (let k = -r; k <= r; k++) {
      if (cx + k > 2 && cx + k < N - 3) out[cy * N + (cx + k)] = Math.abs(k) < 2 ? w : c;
      if (cy + k > 2 && cy + k < N - 3) out[(cy + k) * N + cx] = Math.abs(k) < 2 ? w : c;
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const ph = ((t / PERIOD) + 0.36) % 1; // start frame 0 showing active blue carbon trace!
    out.set(staticOut);

    // Writing progress wraps cleanly back smoothly (writes 0..0.72, gently resets 0.72..1.0)
    const writeP = ph < 0.74 ? ph / 0.74 : 1 - (ph - 0.74) / 0.26;
    const topCount = Math.max(1, Math.floor(writeP * (strokePts.length - 1)));
    const copyCount = Math.max(1, Math.floor(writeP * (copyPts.length - 1)));

    // Crisp indigo carbon line appearing on the top white stationery!
    for (let i = 0; i < topCount; i++) {
      drawLineSeg(strokePts[i][0], strokePts[i][1], strokePts[i + 1][0], strokePts[i + 1][1], INK[1], 1, 3);
    }
    // Crisp matching blue carbon transferred line appearing on the cream sheet beneath!
    for (let i = 0; i < copyCount; i++) {
      drawLineSeg(copyPts[i][0], copyPts[i][1], copyPts[i + 1][0], copyPts[i + 1][1], INK[0], 1, 1);
    }

    // Little bright sparkle on the curled blue carbon corner showing magic transfer!
    const spPulse = Math.max(0, Math.sin(ph * Math.PI * 2) * 0.8 + 0.2);
    sparkle(96, 128, Math.round(spPulse * 5.2));

    // Pencil gliding smoothly across the tip of the active trace!
    const tip = strokePts[topCount];
    drawPencil(tip[0], tip[1]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return carbon_transfer_sheet_hi;
},
function(){
const enamel_bread_bin_box_hi = (() => {
  // 丸蓋が開くクリーム色のブレッド缶　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Glossy retro porcelain cream enamel ramp
  const CREAM = R(
    "#574a3e", "#746453", "#96836e", "#b8a58c", "#d4c4ab",
    "#e8dcc7", "#f4ece0", "#fcf8f0", "#ffffff"
  );
  // Subtle warm steel/chrome trim & hinge hardware
  const CHROME = R("#2d333d", "#4a5363", "#6d788c", "#95a1b5", "#c2ccd9", "#edf2f7");
  // Deep espresso-brown interior box cavity
  const CAV = R("#140b09", "#24130e", "#381e15", "#522d1d");
  // Crusty golden artisan bread loaf nestled inside!
  const BREAD = R(
    "#4f2209", "#73340d", "#9a4b13", "#c2691b", "#e08b28", "#f5b246", "#ffd375", "#ffebc2"
  );
  // Cherry-red glossy Bakelite round knob!
  const RED = R("#400912", "#691220", "#961e2e", "#c42e3b", "#e64a54", "#f8787a", "#ffbcb5", "#ffe8e6");
  const OUT_DK = hex("#2f231e");

  const part = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N); // 1=body/side, 2=cavity/bread, 3=roll shutter, 4=knob

  function renderBin(openK) {
    // openK in 0..1 smoothly rolls the cream front door UP into the curved housing!
    part.fill(0);
    tag.fill(0);

    // Overall crisp slightly 3/4 retro bread bin geometry:
    // Front mouth box: x 20..118, y 42..126; Rounded right side cheek extends x 118..146!
    const xL = 20, xMid = 118, xR = 146;
    const yTop = 36, yBot = 128;

    // 1) Small dark rubber feet under corners
    for (const fx of [30, 108, 128]) {
      for (let y = yBot; y <= yBot + 5; y++) {
        const hw = 6 - (y - yBot) * 0.35;
        for (let x = Math.floor(fx - hw); x <= Math.ceil(fx + hw); x++) {
          part[y * N + x] = pick(CHROME, 0.14 + (x < fx ? 0.16 : 0), x, y, 0.3);
          tag[y * N + x] = 1;
        }
      }
    }

    // 2) RIGHT SIDE CHEEK & ROUNDED BACK HOOD (creamy porcelain curve!)
    for (let y = yTop; y <= yBot; y++) {
      const v = (y - yTop) / (yBot - yTop);
      // Curved quarter-circle top profile tapering softly down to flat bottom
      const curveR = v < 0.42 ? Math.sqrt(Math.max(0, 1 - ((0.42 - v) / 0.42) ** 2)) : 1.0;
      const rightEdge = xMid + 28 * curveR;
      const leftEdge = xL + (v < 0.14 ? (0.14 - v) * 32 : 0);
      for (let x = Math.floor(leftEdge); x <= Math.ceil(rightEdge); x++) {
        const idx = y * N + x;
        if (x >= xMid) {
          // Right side cheek facing slightly away from top-left light!
          const su = (x - xMid) / Math.max(1, rightEdge - xMid);
          let lv = 0.56 - 0.24 * su - 0.18 * v;
          // Recessed vertical stamped cheek rib & subtle air vent slots!
          if (su > 0.25 && su < 0.72 && v > 0.24 && v < 0.80) {
            if (su < 0.30 || su > 0.67) lv -= 0.12;
          }
          // Three cute retro ventilation slots on the right cheek
          for (const vy of [0.36, 0.48, 0.60]) {
            if (Math.abs(v - vy) < 0.024 && su > 0.34 && su < 0.62) {
              lv = 0.12;
            }
          }
          // Crisp lower chrome trim skirt band wrapping right cheek
          if (v > 0.90) {
            part[idx] = pick(CHROME, 0.48 - 0.24 * su, x, y, 0.35);
          } else {
            lv += (hash2(x, y) - 0.5) * 0.03;
            part[idx] = pick(CREAM, lv, x, y, 0.42);
          }
          tag[idx] = 1;
        } else {
          // Top curved enamel shell roof behind the opening mouth
          const fu = (x - xL) / (xMid - xL);
          let lv = 0.76 - 0.14 * fu - 0.22 * v;
          if (v < 0.18) lv += 0.16; // glossy top-left porcelain highlight
          // Subtle speckle texture of vintage enamel
          lv += (hash2(x, y) - 0.5) * 0.035;
          part[idx] = v > 0.90 ? pick(CHROME, 0.66 - 0.22 * fu, x, y, 0.35) : pick(CREAM, lv, x, y, 0.42);
          tag[idx] = 1;
        }
      }
    }

    // 3) DARK INTERIOR CAVITY & CRUSTY GOLDEN ARTISAN BREAD LOAF!
    const mL = 26, mR = 112, mT = 58, mB = 116;
    for (let y = mT; y <= mB; y++) {
      const v = (y - mT) / (mB - mT);
      for (let x = mL; x <= mR; x++) {
        const u = (x - mL) / (mR - mL);
        // Dark interior walls shading deeper upward & back
        let lv = 0.10 + 0.38 * v - 0.16 * Math.abs(u - 0.5);
        // Subtle metallic floor tray edge inside mouth bottom
        if (v > 0.90) lv = 0.58;
        const idx = y * N + x;
        part[idx] = pick(CAV, lv, x, y, 0.45);
        tag[idx] = 2;
      }
    }
    // Golden domed loaf of fresh bread sitting plumply inside!
    const lCx = 68, lCy = 98, lRx = 34, lRy = 22;
    for (let y = mT + 8; y <= mB - 2; y++) {
      for (let x = mL + 4; x <= mR - 4; x++) {
        const dx = (x - lCx) / lRx;
        const dy = (y - lCy) / lRy;
        // Flattened bottom crust, rounded plump golden dome top
        const inTop = dy < 0 ? (dx * dx + dy * dy <= 1.0) : (Math.abs(dx) <= 0.92 && dy <= 0.72);
        if (!inTop) continue;
        const z = dy < 0 ? Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)) : 0.45;
        let lv = 0.30 + 0.56 * Math.max(0, -0.45 * dx - 0.62 * dy + 0.65 * z);
        // Three diagonal artisan baker score slashes across top crust!
        const slash1 = Math.abs((dx + 0.42) * 1.4 - (dy + 0.35));
        const slash2 = Math.abs((dx) * 1.4 - (dy + 0.42));
        const slash3 = Math.abs((dx - 0.42) * 1.4 - (dy + 0.30));
        if (dy < -0.15 && (slash1 < 0.12 || slash2 < 0.12 || slash3 < 0.12)) {
          lv = slash1 < 0.05 || slash2 < 0.05 || slash3 < 0.05 ? 0.88 : 0.24;
        }
        // Subtle flour-dusted speckles & crusty baking texture
        const grain = hash2(x, y);
        if (dy < -0.45 && grain > 0.78) lv += 0.16;
        else lv += (grain - 0.5) * 0.09;
        // Darker ambient shadow near side walls & bottom tray
        if (dy > 0.52) lv -= 0.24;
        const idx = y * N + x;
        part[idx] = pick(BREAD, lv, x, y, 0.52);
        tag[idx] = 2;
      }
    }

    // 4) FRONT ROLL-TOP CREAM ENAMEL SHUTTER (slides UP cleanly as openK increases!)
    // Closed bottom edge rests at y=114; open lifts up to y=74!
    const doorBot = Math.round(114 - openK * 40);
    const doorTop = 44;
    for (let y = doorTop; y <= doorBot; y++) {
      const v = (y - doorTop) / Math.max(1, 114 - doorTop);
      for (let x = mL - 2; x <= mR + 2; x++) {
        const u = (x - (mL - 2)) / (mR - mL + 4);
        // Roll-top curvature shading: bright glossy top curve dipping softly to front!
        let lv = 0.84 - 0.16 * u - 0.34 * Math.pow(v, 1.35);
        // Crisp glossy porcelain specular bar gliding gently across the curved surface
        const spec = Math.exp(-Math.pow((v - 0.24) / 0.10, 2)) * (1 - 0.35 * u);
        lv += spec * 0.22;
        // Crisp dark-cream horizontal trim bead & bottom chrome grip lip
        let col;
        if (y >= doorBot - 3) {
          col = pick(CHROME, 0.62 - 0.28 * u + (y === doorBot - 3 ? 0.18 : -0.10), x, y, 0.35);
        } else if (y === doorBot - 4) {
          col = pick(CREAM, 0.25, x, y, 0.3);
        } else {
          // Subtle vintage horizontal enamel ribbing on door
          if (Math.abs((y - doorBot) % 9) === 0 && y < doorBot - 6 && y > doorTop + 14) lv -= 0.06;
          // Recessed vertical brushed steel label plate badge in upper center!
          if (v > 0.28 && v < 0.44 && u > 0.28 && u < 0.72) {
            col = (u < 0.31 || u > 0.69 || v < 0.31 || v > 0.41)
              ? pick(CHROME, 0.56 - 0.2 * u, x, y, 0.3)
              : pick(CREAM, 0.90 - 0.1 * u, x, y, 0.3);
          } else {
            col = pick(CREAM, lv, x, y, 0.42);
          }
        }
        // Subtle side shadow inside door track channels
        if (x < mL + 2 || x > mR - 2) col = pick(CREAM, lv - 0.22, x, y, 0.35);
        const idx = y * N + x;
        part[idx] = col;
        tag[idx] = 3;
      }
    }
    // Crisp dark shadow strip cast by lifted door edge directly onto bread inside!
    for (let y = doorBot + 1; y <= Math.min(mB, doorBot + 5); y++) {
      const f = 0.52 + (y - doorBot) * 0.09;
      for (let x = mL; x <= mR; x++) {
        const c = part[y * N + x];
        part[y * N + x] = (0xff000000 | ((((c >> 16) & 255) * f) << 16) | ((((c >> 8) & 255) * f) << 8) | ((c & 255) * f)) >>> 0;
      }
    }

    // 5) PLUMP GLOSSY CHERRY-RED ROUND BAKELITE KNOB mounted to moving shutter lip!
    const kx = 69, ky = doorBot - 11;
    // Soft shadow directly below knob on cream door
    for (let dy = -9; dy <= 12; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx - 1, dy - 4);
        if (d < 9.5 && tag[(ky + dy) * N + (kx + dx)] === 3) {
          const c = part[(ky + dy) * N + (kx + dx)];
          part[(ky + dy) * N + (kx + dx)] = (0xff000000 | ((((c >> 16) & 255) * 0.72) << 16) | ((((c >> 8) & 255) * 0.72) << 8) | ((c & 255) * 0.72)) >>> 0;
        }
      }
    }
    // Round domed red knob + chrome collar shadow ring!
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 10.2) continue;
        const idx = (ky + dy) * N + (kx + dx);
        if (d > 8.6) {
          part[idx] = pick(CHROME, 0.35 - dx * 0.04, kx + dx, ky + dy, 0.3);
          tag[idx] = 4;
          continue;
        }
        const u = dx / 8.6, v = dy / 8.6;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        let lv = 0.24 + 0.72 * Math.max(0, -0.46 * u - 0.54 * v + 0.70 * z);
        // Glossy arched Bakelite highlight crescent!
        if (Math.hypot(u + 0.34, v + 0.36) < 0.24) lv = 1.0;
        part[idx] = pick(RED, lv, kx + dx, ky + dy, 0.35);
        tag[idx] = 4;
      }
    }

    // 6) SELECTIVE CRISP WARM-UMBER OUTLINES
    out.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tag[i]) { out[i] = part[i]; continue; }
        if (tag[i - 1] || tag[i + 1] || tag[i - N] || tag[i + N]) {
          out[i] = OUT_DK;
        }
      }
    }
    // Extra 1px shadow rim under bread bin base
    for (let y = 128; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (!out[i] && tag[i - N] && !tag[i + N]) out[i] = OUT_DK;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const ph = (t / PERIOD) * Math.PI * 2;
    // Offset phase so frame 0 shows the crusty golden loaf peeking cleanly inside!
    const raw = 0.5 - 0.5 * Math.cos(ph + Math.PI * 0.48);
    const openK = 0.14 + 0.86 * Math.pow(raw, 0.85);
    renderBin(openK);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return enamel_bread_bin_box_hi;
},
function(){
const convex_lens_ray_focus_hi = (() => {
  // 光を集める凸レンズ光路実験　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Brushed dark gunmetal optical bench rail ramp
  const BENCH = R("#141a29", "#222b40", "#34415c", "#4b5c7d", "#677c9e", "#889fc2", "#b0c3de", "#dce6f5");
  // Brass clamp thumbscrews & millimeter scale accents
  const BRASS = R("#4d2c0b", "#824e16", "#ba7722", "#e8aa3f", "#ffe38a");
  // Crystalline icy-aqua bi-convex glass lens ramp
  const GLASS = R("#173f66", "#236294", "#388cc2", "#62b9e6", "#96d8f5", "#c7ecff", "#eefaff", "#ffffff");
  // Luminous golden-amber parallel optical light ray ramp
  const RAY = R("#7a3908", "#b5610d", "#e08d16", "#f7b528", "#ffda52", "#fff09e", "#ffffff");
  const OUT_DK = hex("#131b2b");
  const OUT_RY = hex("#6b3609");

  // Geometry constants
  const lensX = 76, lensCy = 74, lensHalfH = 49, lensHalfW = 14.5;
  const focusX = 138, focusY = 74;
  const rayYs = [46, 74, 102];

  // Static optical bench base + central holder clamp + tall bi-convex lens!
  const benchBuf = new Uint32Array(N * N);
  const benchTag = new Uint8Array(N * N);
  const lensMask = new Uint8Array(N * N);
  const lensU = new Float32Array(N * N);

  // 1) Optical rail bench base across bottom
  for (let y = 124; y <= 140; y++) {
    const v = (y - 124) / 16;
    for (let x = 16; x <= 148; x++) {
      const u = (x - 16) / 132;
      let lv = 0.44 - 0.24 * v + (v < 0.2 ? 0.24 : 0);
      // Chamfered side rails & recessed metric ruler channel
      if (v > 0.34 && v < 0.66) {
        lv = 0.22 + (hash2(x, y) - 0.5) * 0.04;
        // Fine etched millimeter ruler tick marks!
        if ((x % 6) === 0 && v < 0.56) lv = 0.72;
        if ((x % 18) === 0 && v < 0.64) lv = 0.90;
      }
      if (x < 21 || x > 143) lv -= 0.12;
      benchBuf[y * N + x] = pick(BENCH, lv, x, y, 0.38);
      benchTag[y * N + x] = 1;
    }
  }
  // Rubber rail end caps
  for (const ex of [16, 144]) {
    for (let y = 123; y <= 141; y++) {
      for (let x = ex; x < ex + 5; x++) {
        benchBuf[y * N + x] = pick(BENCH, 0.28 - (y - 123) * 0.01, x, y, 0.3);
        benchTag[y * N + x] = 1;
      }
    }
  }
  // Right adjustable target pointer stand at exact focal distance!
  for (let y = 104; y <= 128; y++) {
    const hw = y > 118 ? 7 : 3;
    for (let x = focusX - hw; x <= focusX + hw; x++) {
      const u = (x - (focusX - hw)) / (2 * hw);
      benchBuf[y * N + x] = pick(BENCH, 0.52 - 0.3 * u, x, y, 0.35);
      benchTag[y * N + x] = 1;
    }
  }
  // Vertical lens pedestal clamp bracket & base collar
  for (let y = 114; y <= 130; y++) {
    const hw = y > 120 ? 11 : 6;
    for (let x = lensX - hw; x <= lensX + hw; x++) {
      const u = (x - (lensX - hw)) / (2 * hw);
      let lv = 0.58 - 0.36 * u + (u < 0.35 ? 0.16 : 0);
      if (y === 120) lv -= 0.18;
      benchBuf[y * N + x] = pick(BENCH, lv, x, y, 0.35);
      benchTag[y * N + x] = 1;
    }
  }
  // Brass knurled thumbscrew knob on lens mount collar
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      if (dx * dx + dy * dy <= 16) {
        benchBuf[(126 + dy) * N + (lensX + dx)] = pick(BRASS, 0.72 - dx * 0.08 - dy * 0.08 + ((dy & 1) ? 0.08 : -0.06), lensX + dx, 126 + dy, 0.3);
        benchTag[(126 + dy) * N + (lensX + dx)] = 1;
      }
    }
  }

  // 2) TALL GLEAMING BI-CONVEX GLASS LENS (crisp curved parabolic arcs!)
  for (let y = lensCy - lensHalfH; y <= lensCy + lensHalfH; y++) {
    const vn = (y - lensCy) / lensHalfH;
    const hw = lensHalfW * Math.max(0.10, Math.sqrt(Math.max(0, 1 - vn * vn * 0.96)));
    for (let x = Math.floor(lensX - hw); x <= Math.ceil(lensX + hw); x++) {
      const un = (x - lensX) / hw; // -1 left face .. +1 right face
      const idx = y * N + x;
      lensMask[idx] = 1;
      lensU[idx] = un;
      // Rich crisp optical glass shading: thick dark-cyan rim edge + curved bright specular band!
      let lv = 0.42 + 0.24 * (1 - Math.abs(un)) - 0.12 * Math.abs(vn);
      // Curved brilliant white-aqua left surface reflection ribbon!
      const refL = Math.exp(-Math.pow((un + 0.56) / 0.20, 2));
      lv += refL * 0.52;
      // Cool diagonal caustic rim highlight on right curve
      const refR = Math.exp(-Math.pow((un - 0.70) / 0.16, 2)) * 0.30;
      lv += refR;
      // Thick beveled edge thickness tint
      if (Math.abs(un) > 0.84) lv -= 0.26;
      // Upper crescent glass sparkle
      if (vn < -0.58 && un < -0.15) lv += 0.22;
      benchBuf[idx] = pick(GLASS, lv, x, y, 0.38);
      benchTag[idx] = 2;
    }
  }
  // Tiny brass lens retaining clips top & bottom
  for (const cy of [lensCy - lensHalfH - 1, lensCy + lensHalfH + 1]) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        benchBuf[(cy + dy) * N + (lensX + dx)] = pick(BRASS, 0.70 - dx * 0.06 - dy * 0.08, lensX + dx, cy + dy, 0.3);
        benchTag[(cy + dy) * N + (lensX + dx)] = 1;
      }
    }
  }

  // Selective outlines for bench & glass lens
  const staticOut = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (benchTag[i]) { staticOut[i] = benchBuf[i]; continue; }
      if (benchTag[i - 1] || benchTag[i + 1] || benchTag[i - N] || benchTag[i + N]) {
        staticOut[i] = OUT_DK;
      }
    }
  }

  function blendColor(base, overlay, mix) {
    const r0 = base & 255, g0 = (base >> 8) & 255, b0 = (base >> 16) & 255;
    const r1 = overlay & 255, g1 = (overlay >> 8) & 255, b1 = (overlay >> 16) & 255;
    const r = Math.min(255, Math.round(r0 + (r1 - r0) * mix));
    const g = Math.min(255, Math.round(g0 + (g1 - g0) * mix));
    const b = Math.min(255, Math.round(b0 + (b1 - b0) * mix));
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }

  function drawRaySegment(x0, y0, x1, y1, pulseS, segStart, segLen) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const sx = x0 + (x1 - x0) * k;
      const sy = y0 + (y1 - y0) * k;
      const sDist = segStart + k * segLen;
      // Traveling bright photon pulse packet racing left -> focal star!
      const p1 = Math.exp(-Math.pow((sDist - pulseS) / 14, 2));
      const p2 = Math.exp(-Math.pow((sDist - (pulseS - 64)) / 14, 2));
      const boost = Math.max(p1, p2);

      const px = Math.round(sx), py = Math.round(sy);
      for (let dy = -4; dy <= 4; dy++) {
        const yy = py + dy;
        if (yy < 4 || yy >= N - 4 || px < 4 || px >= N - 4) continue;
        const d = Math.abs(dy);
        const idx = yy * N + px;
        if (d >= 4) {
          if (!lensMask[idx] && out[idx] === 0) out[idx] = OUT_RY;
          continue;
        }
        // Bright pale white-gold core fading softly to vivid orange-amber edge!
        let lv = 0.88 - d * 0.24 + boost * 0.28;
        const rayCol = pick(RAY, lv, px, yy, 0.25);
        // Through glass lens: crisp luminous optical refraction blend (100% opaque!)
        if (lensMask[idx]) {
          out[idx] = blendColor(staticOut[idx], rayCol, d <= 1 ? 0.82 : 0.48);
        } else {
          out[idx] = rayCol;
        }
      }
    }
  }

  function drawArrowhead(cx, cy) {
    for (let dx = -6; dx <= 2; dx++) {
      const hw = Math.max(0, 6 + dx);
      for (let dy = -Math.ceil(hw * 0.72); dy <= Math.ceil(hw * 0.72); dy++) {
        const px = cx + dx, py = cy + dy;
        if (px < 4 || py < 4 || px >= N - 4 || py >= N - 4) continue;
        if (Math.abs(dy) >= hw * 0.72 - 1 || dx === -6) out[py * N + px] = OUT_RY;
        else out[py * N + px] = pick(RAY, 0.78 - Math.abs(dy) * 0.08, px, py, 0.2);
      }
    }
  }

  function drawStar(cx, cy, r, coreR) {
    cx = Math.round(cx); cy = Math.round(cy);
    const rr = Math.round(r);
    const w = hex("#ffffff"), g = hex("#ffea75"), o = hex("#eb8f1c");
    // Diagonal warm rays
    const dr = Math.round(rr * 0.56);
    for (let k = -dr; k <= dr; k++) {
      const c = Math.abs(k) < dr * 0.45 ? g : o;
      if (cx + k > 2 && cx + k < N - 3 && cy + k > 2 && cy + k < N - 3) out[(cy + k) * N + (cx + k)] = c;
      if (cx + k > 2 && cx + k < N - 3 && cy - k > 2 && cy - k < N - 3) out[(cy - k) * N + (cx + k)] = c;
    }
    // Crisp cardinal spikes
    for (let k = -rr; k <= rr; k++) {
      const c = Math.abs(k) < rr * 0.42 ? w : (Math.abs(k) < rr * 0.75 ? g : o);
      if (cx + k > 2 && cx + k < N - 3) {
        out[cy * N + (cx + k)] = c;
        if (Math.abs(k) < rr * 0.45) { out[(cy - 1) * N + (cx + k)] = g; out[(cy + 1) * N + (cx + k)] = g; }
      }
      if (cy + k > 2 && cy + k < N - 3) {
        out[(cy + k) * N + cx] = c;
        if (Math.abs(k) < rr * 0.45) { out[(cy + k) * N + (cx - 1)] = g; out[(cy + k) * N + (cx + 1)] = g; }
      }
    }
    // Radiant circular core
    for (let dy = -coreR; dy <= coreR; dy++) {
      for (let dx = -coreR; dx <= coreR; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= coreR) out[(cy + dy) * N + (cx + dx)] = d < coreR * 0.62 ? w : g;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const ph = t / PERIOD;
    out.set(staticOut);

    // Traveling photon pulse position sweeping cleanly 0..190 across rays & into focus!
    const pulseS = ph * 128;

    for (let i = 0; i < rayYs.length; i++) {
      const ry = rayYs[i];
      // Segment 1: horizontal parallel entry ray from left (x 18 -> lensX)
      drawRaySegment(18, ry, lensX, ry, pulseS, 0, lensX - 18);
      // Segment 2: refracted converging ray (lensX -> focusX, focusY)
      const rLen = Math.hypot(focusX - lensX, focusY - ry);
      drawRaySegment(lensX, ry, focusX, focusY, pulseS, lensX - 18, rLen);
      // Crisp golden entry arrow tips!
      drawArrowhead(24, ry);
    }

    // Pulsing crisp focal burst star where all 3 beams converge!
    const burst = 0.5 + 0.5 * Math.sin(ph * Math.PI * 4);
    drawStar(focusX, focusY, 10 + burst * 6.5, 4 + Math.round(burst * 2));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return convex_lens_ray_focus_hi;
},
function(){
const iced_plum_syrup_water_hi = (() => {
  // 青梅が一粒沈む冷たい梅ジュース　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }
  function blendCol(c0, c1, k) {
    const r = Math.round((c0 & 255) + ((c1 & 255) - (c0 & 255)) * k);
    const g = Math.round(((c0 >> 8) & 255) + (((c1 >> 8) & 255) - ((c0 >> 8) & 255)) * k);
    const b = Math.round(((c0 >> 16) & 255) + (((c1 >> 16) & 255) - ((c0 >> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }

  // Crystal cut-glass ramp (cool deep sapphire -> icy aqua -> brilliant white)
  const GLASS = R("#1a344d", "#2c5478", "#477ca6", "#70a8cc", "#a2cde6", "#cce7f5", "#ebf6fc", "#ffffff");
  // Luminous amber-honey ume plum syrup ramp
  const SYRUP = R("#6e2c07", "#94430c", "#be6112", "#e0811c", "#f5a62c", "#ffca52", "#ffe285", "#fff4c2");
  // Submerged glossy green ume plum (青梅) ramp
  const PLUM = R("#122b14", "#1f471c", "#346e23", "#50962c", "#74bd3f", "#9fdd66", "#d0f29e");
  // Chilled floating ice cubes ramp
  const ICE = R("#5a8ab0", "#82b4d6", "#b0d7ed", "#d9eef8", "#f2faff", "#ffffff");
  const OUT_GL = hex("#1b3147");

  // Flared tumbler dimensions (center x=82, y=20..146 -> 126px high!)
  const cx = 82, yTop = 22, yLiq = 48, yBase = 132, yBot = 146;
  function glassHalfW(y) {
    const k = clamp((y - yTop) / (yBot - yTop), 0, 1);
    return 44 - 11.5 * k;
  }

  const basePart = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);
  const staticGlass = new Uint32Array(N * N);
  const baseRowSpan = [];
  const C_WHITE = hex("#ffffff"), C_CREAM = hex("#fffbe0"), C_AQUA_LO = hex("#bceaff"), C_AQUA_HI = hex("#d6f2ff"), C_GOLD1 = hex("#ffd466"), C_GOLD2 = hex("#ffe89e"), C_KIRIKO_HI = hex("#f0fbff"), C_KIRIKO_LO = hex("#8fd0f2");

  // Precompute static glass body, submerged green plum, kiriko cut facets, vertical highlights, and outline
  for (let y = yTop - 6; y <= yBot; y++) {
    const hw = glassHalfW(y);
    const ryTop = 7.5;
    const xStart = Math.round(cx - hw), xEnd = Math.round(cx + hw);
    baseRowSpan[y] = [xStart, xEnd, hw];
    for (let x = xStart; x <= xEnd; x++) {
      const u = (x - cx) / hw;
      if (y > yBot - 5) {
        const dy = (y - (yBot - 5)) / 5;
        if (Math.abs(u) > 1 - dy * 0.14) continue;
      }
      if (y < yTop) {
        const dy = (yTop - y) / ryTop;
        if (u * u + dy * dy > 1) continue;
      }
      const idx = y * N + x;
      baseOcc[idx] = 1;
      const backSurfY = yLiq - Math.sqrt(Math.max(0, 1 - u * u)) * 5.2;
      if (y >= yBase) {
        const bv = (y - yBase) / (yBot - yBase);
        let lv = 0.42 + 0.36 * (1 - Math.abs(u)) - 0.18 * bv;
        if (bv < 0.25 && Math.abs(u) < 0.72) {
          basePart[idx] = blendCol(pick(GLASS, lv, x, y, 0.35), pick(SYRUP, 0.65 - Math.abs(u) * 0.3, x, y, 0.3), 0.50);
        } else if (bv > 0.78) {
          basePart[idx] = pick(GLASS, lv - 0.20 + (Math.abs(u) < 0.5 ? 0.18 : 0), x, y, 0.35);
        } else {
          basePart[idx] = pick(GLASS, lv + (Math.abs(u + 0.58) < 0.14 ? 0.35 : 0), x, y, 0.35);
        }
      } else if (y < backSurfY) {
        let lv = 0.52 + 0.26 * (1 - Math.abs(u)) * 0.45;
        if (Math.abs(u) > 0.84) lv -= 0.24;
        if (y < yTop + 3 && Math.abs(u) < 0.96) lv = 0.88 - 0.12 * Math.abs(u);
        const rimFront = yTop + Math.sqrt(Math.max(0, 1 - u * u)) * ryTop;
        if (Math.abs(y - rimFront) < 1.6) lv = 0.96;
        basePart[idx] = pick(GLASS, lv, x, y, 0.38);
      } else {
        const sv = (y - yLiq) / (yBase - yLiq);
        let lv = 0.78 - 0.36 * Math.pow(Math.abs(u), 1.6) - 0.22 * sv;
        basePart[idx] = Math.abs(u) > 0.82
          ? blendCol(pick(SYRUP, lv * 0.55, x, y, 0.35), pick(GLASS, 0.72, x, y, 0.35), 0.45)
          : pick(SYRUP, lv, x, y, 0.45);
      }
    }
  }
  const px0 = cx - 4, py0 = yBase - 19, prx = 18.5, pry = 16.5;
  for (let dy = -Math.ceil(pry); dy <= Math.ceil(pry); dy++) {
    for (let dx = -Math.ceil(prx); dx <= Math.ceil(prx); dx++) {
      const u = dx / prx, v = dy / pry, d = u * u + v * v;
      if (d > 1.0) continue;
      const xx = px0 + dx, yy = py0 + dy, idx = yy * N + xx;
      const z = Math.sqrt(Math.max(0, 1 - d));
      let lv = 0.24 + 0.66 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z);
      if (Math.abs(u - 0.18) < 0.08 && v > -0.25 && v < 0.72) lv -= 0.16;
      if (Math.hypot(u - 0.20, v + 0.68) < 0.16) lv = 0.08;
      if (Math.hypot(u + 0.38, v + 0.34) < 0.24) lv = 0.94;
      const pCol = pick(PLUM, lv, xx, yy, 0.42);
      const rimWrap = d > 0.72 ? (d - 0.72) / 0.28 : 0;
      basePart[idx] = rimWrap > 0.05 ? blendCol(pCol, pick(SYRUP, 0.58 - 0.25 * v, xx, yy, 0.3), rimWrap * 0.52) : pCol;
    }
  }
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!baseOcc[i] && (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - N] || baseOcc[i + N])) {
        staticGlass[i] = OUT_GL;
      }
    }
  }

  const part = new Uint32Array(N * N);
  const occ = baseOcc;

  function drawIceCube(ix, iy, sz, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let dy = -sz - 3; dy <= sz + 3; dy++) {
      const py = Math.round(iy + dy);
      if (py < 4 || py >= N - 4) continue;
      for (let dx = -sz - 3; dx <= sz + 3; dx++) {
        const px = Math.round(ix + dx);
        if (px < 4 || px >= N - 4) continue;
        const idx = py * N + px;
        if (!occ[idx]) continue;
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        const dMax = Math.max(Math.abs(lx), Math.abs(ly));
        if (dMax > sz) continue;
        if (Math.abs(lx) > sz - 2.5 && Math.abs(ly) > sz - 2.5 && Math.hypot(Math.abs(lx) - (sz - 2.5), Math.abs(ly) - (sz - 2.5)) > 2.5) continue;
        const u = lx / sz, v = ly / sz;
        if (v < -0.22) {
          part[idx] = pick(ICE, 0.80 - 0.14 * u + (Math.abs(v + 0.22) < 0.14 ? 0.18 : 0), px, py, 0.35);
        } else if (dMax > sz - 2.2) {
          part[idx] = pick(ICE, 0.90 - 0.20 * v, px, py, 0.25);
        } else if (py > yLiq + 2) {
          part[idx] = blendCol(pick(ICE, 0.36 - 0.16 * u - 0.14 * v, px, py, 0.35), pick(SYRUP, 0.62 - 0.14 * v, px, py, 0.35), 0.42);
        } else {
          part[idx] = pick(ICE, 0.56 - 0.22 * u - 0.14 * v, px, py, 0.35);
        }
      }
    }
  }

  function renderGlass(t) {
    const ph = (t / PERIOD) * Math.PI * 2;
    part.set(basePart);
    out.set(staticGlass);

    // 1) Animated meniscus wave band only
    for (let x = 38; x <= 126; x++) {
      const hw = baseRowSpan[yLiq][2], u = (x - cx) / hw;
      if (u < -1 || u > 1) continue;
      const sq = Math.sqrt(1 - u * u) * 5.2;
      const backSurfY = yLiq - sq;
      const surfY = yLiq + sq + Math.sin(u * 4.5 + ph * 2) * 1.4;
      const span = Math.max(1, surfY - backSurfY);
      for (let y = Math.ceil(backSurfY); y <= Math.floor(surfY); y++) {
        const idx = y * N + x;
        if (!occ[idx]) continue;
        const mv = (y - backSurfY) / span;
        let lv = 0.66 + 0.24 * Math.sin(mv * Math.PI) - 0.16 * Math.abs(u);
        if (Math.abs(y - surfY) < 1.6) lv = 0.95;
        part[idx] = blendCol(pick(SYRUP, lv, x, y, 0.35), C_CREAM, mv > 0.6 ? 0.42 : 0.18);
      }
    }

    // 2) Two bobbing ice cubes
    drawIceCube(cx - 15, yLiq + 2 + Math.sin(ph) * 2.8, 11.5, -0.18 + Math.sin(ph) * 0.06);
    drawIceCube(cx + 14, yLiq + 6 + Math.sin(ph + 2.4) * 2.6, 10.5, 0.22 + Math.cos(ph) * 0.07);

    // 3) Rising micro-bubbles
    for (let i = 0; i < 6; i++) {
      const bp = ((t / PERIOD) + i * 0.166) % 1;
      const by = Math.round(yBase - 32 - bp * 60);
      const bx = Math.round(cx - 14 + ((i * 11) % 28) + Math.sin(bp * Math.PI * 3 + i) * 3.5);
      if (by > yLiq + 4 && occ[by * N + bx]) {
        part[by * N + bx] = C_CREAM;
        if (i & 1) { part[by * N + bx + 1] = C_GOLD1; part[(by + 1) * N + bx] = C_GOLD2; }
      }
    }

    // 4) Kiriko diamond cuts + vertical highlights + sweeping sheen + copy to out
    const gleamX = cx - 46 + ((t / PERIOD) * 108);
    for (let y = yTop - 6; y <= yBot; y++) {
      const sp = baseRowSpan[y], x0 = sp[0], x1 = sp[1], hw = sp[2], row = y * N;
      const inKiriko = y > yLiq + 30 && y < yBase - 2;
      const inV1 = y > yTop + 8 && y < yBase - 4, inV2 = y > yTop + 12 && y < yBase - 8;
      const inGleam = y > yTop + 6 && y < yBase - 4;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (!occ[i]) continue;
        let c = part[i];
        const u = (x - cx) / hw;
        if (inKiriko) {
          const p1 = ((x - cx) + (y - yBase)) * 0.085, p2 = ((x - cx) - (y - yBase)) * 0.085;
          const d1 = Math.abs(p1 - Math.round(p1)), d2 = Math.abs(p2 - Math.round(p2));
          if (d1 < 0.065 || d2 < 0.065) {
            const bright = d1 < 0.032 || d2 < 0.032;
            c = blendCol(c, bright ? C_KIRIKO_HI : C_KIRIKO_LO, bright ? 0.68 : 0.38);
          }
        }
        if (inV1 && Math.abs(u + 0.68) < 0.07) c = blendCol(c, C_WHITE, 0.72);
        if (inV2 && Math.abs(u - 0.78) < 0.045) c = blendCol(c, C_AQUA_HI, 0.52);
        if (inGleam) {
          const gd = (x + y * 0.35) - (gleamX + 30);
          if (Math.abs(gd) < 6.5) c = blendCol(c, C_WHITE, (1 - Math.abs(gd) / 6.5) * 0.36);
        }
        out[i] = c;
      }
    }

    const spR = Math.round(2.5 + Math.max(0, Math.sin(ph * 2)) * 2.5);
    const sx = cx - 32, sy = yTop + 10;
    for (let k = -spR; k <= spR; k++) {
      out[sy * N + (sx + k)] = Math.abs(k) < 2 ? C_WHITE : C_AQUA_LO;
      out[(sy + k) * N + sx] = Math.abs(k) < 2 ? C_WHITE : C_AQUA_LO;
    }
  }

  return function(frame = 0) {
    renderGlass(((frame % PERIOD) + PERIOD) % PERIOD);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_plum_syrup_water_hi;
},
function(){
const electric_tea_kettle_brew_hi = (() => {
  // 茶こし内蔵のガラス電気ティー器　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }
  function blendCol(c0, c1, k) {
    const r = Math.round((c0 & 255) + ((c1 & 255) - (c0 & 255)) * k);
    const g = Math.round(((c0 >> 8) & 255) + (((c1 >> 8) & 255) - ((c0 >> 8) & 255)) * k);
    const b = Math.round(((c0 >> 16) & 255) + (((c1 >> 16) & 255) - ((c0 >> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }

  // Matte charcoal-slate body hardware (lid, handle, electric heating base)
  const BODY = R("#141720", "#222736", "#353c4f", "#4b556b", "#66738c", "#8996b0", "#b6c2d6", "#e4ebf5");
  // Brushed steel infuser cylinder & collar rim
  const STEEL = R("#222a36", "#394456", "#55637a", "#76869e", "#9aa9bf", "#c2cee0", "#e6edf5", "#ffffff");
  // Glowing rich amber-crimson brewed tea ramp!
  const TEA = R("#4d1706", "#78290a", "#a84410", "#d16818", "#ed9124", "#ffba42", "#ffdd82", "#fff5c4");
  // Clear borosilicate glass reflection tint
  const GLASS = R("#6b90ad", "#9ec1d9", "#cde5f2", "#eef7fc", "#ffffff");
  // Warm steam wisps
  const STEAM = R("#8e99b5", "#b8c1d6", "#dce1ed", "#ffffff");
  const OUT_DK = hex("#181c26");
  const LED_ON = hex("#ff5a3b");
  const LEAF_COL = R("#2b1c12", "#472c1a", "#664024");

  const part = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N); // 1=hardware, 2=glass/tea, 3=steam

  const cx = 78;
  const lidY = 38, teaTop = 64, baseTop = 122, baseBot = 140;

  function potHalfW(y) {
    // Graceful bulging rounded glass carafe tapering toward lid collar & base!
    const v = clamp((y - lidY) / (baseTop - lidY), 0, 1);
    return 33 + Math.sin(v * Math.PI * 0.88 + 0.14) * 14.5;
  }

  function renderKettle(t) {
    const ph = (t / PERIOD) * Math.PI * 2;
    part.fill(0);
    tag.fill(0);

    // 1) Delicate warm steam puffs curling out of the upper-left spout!
    for (let i = 0; i < 3; i++) {
      const u = ((t / PERIOD) + i * 0.333) % 1;
      const sx = 29 - u * 6 + Math.sin(u * Math.PI * 2 + i) * 3.5;
      const sy = 50 - u * 28;
      const rad = 3.5 + Math.sin(u * Math.PI) * 5.2;
      if (u > 0.90) continue;
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
        for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          const px = Math.round(sx + dx), py = Math.round(sy + dy);
          if (px < 10 || py < 12 || px >= N - 10 || py >= 60) continue;
          const lv = 0.45 + 0.55 * (1 - d / rad) - (dy > 0 ? 0.2 : 0) - u * 0.25;
          part[py * N + px] = pick(STEAM, lv, px, py, 0.5);
          tag[py * N + px] = 3;
        }
      }
    }

    // 2) Ergonomic arched matte-charcoal handle on the RIGHT!
    for (let y = 50; y <= 118; y++) {
      const v = (y - 50) / 68;
      // Graceful C-curve handle bowing out to x=142!
      const hOuter = 114 + Math.sin(v * Math.PI) * 28;
      const hInner = hOuter - 10.5 - (v < 0.14 || v > 0.86 ? 12 : 0);
      for (let x = Math.floor(Math.max(cx + potHalfW(y) - 6, hInner)); x <= Math.ceil(hOuter); x++) {
        const u = (x - hInner) / Math.max(1, hOuter - hInner);
        let lv = 0.26 + 0.44 * (1 - Math.abs(u - 0.35)) - 0.14 * v;
        if (u > 0.72) lv -= 0.14;
        // Subtle warm top sheen along handle grip curve
        if (v < 0.25 && u > 0.15 && u < 0.60) lv += 0.22;
        part[y * N + x] = pick(BODY, lv, x, y, 0.4);
        tag[y * N + x] = 1;
      }
    }

    // 3) Curved glass pouring spout jutting upper-left!
    for (let y = 50; y <= 84; y++) {
      const v = (y - 50) / 34;
      const spL = 24 + v * 12;
      const spR = cx - potHalfW(y) + 6;
      for (let x = Math.floor(spL); x <= Math.ceil(spR); x++) {
        const u = (x - spL) / Math.max(1, spR - spL);
        let lv = 0.56 + 0.32 * (1 - Math.abs(u - 0.42)) - 0.14 * v;
        if (y < 55) lv = 0.84;
        part[y * N + x] = pick(GLASS, lv, x, y, 0.38);
        tag[y * N + x] = 2;
      }
    }

    // 4) BOROSILICATE GLASS CARAFE + GLOWING BREWED TEA + INFUSER BASKET!
    for (let y = lidY + 6; y <= baseTop; y++) {
      const hw = potHalfW(y);
      const xStart = Math.round(cx - hw), xEnd = Math.round(cx + hw);
      const wave = Math.sin(((xStart - cx) * 0.08) + ph * 2) * 1.2;
      for (let x = xStart; x <= xEnd; x++) {
        const u = (x - cx) / hw;
        const idx = y * N + x;
        const surfY = teaTop + Math.sin(u * 4.2 + ph * 2) * 1.2;
        let col;
        if (y < surfY) {
          // Clear upper headspace glass above tea surface
          let lv = 0.55 + 0.25 * (1 - Math.abs(u));
          if (Math.abs(u) > 0.86) lv = 0.28;
          col = pick(GLASS, lv, x, y, 0.38);
        } else {
          // Rich glowing amber brewed tea!
          const tv = (y - teaTop) / (baseTop - teaTop);
          // Brightest luminous golden core right around the infuser, deep crimson-amber at edges!
          let lv = 0.84 - 0.48 * Math.pow(Math.abs(u), 1.5) - 0.22 * tv;
          if (y < surfY + 2.5) lv = 0.96; // crisp glossy meniscus foam edge!
          col = pick(TEA, lv, x, y, 0.45);
          // Subtle cool glass edge refraction right inside outer glass walls
          if (Math.abs(u) > 0.84) {
            col = blendCol(col, pick(GLASS, 0.72, x, y, 0.35), 0.48);
          }
        }
        part[idx] = col;
        tag[idx] = 2;
      }
    }

    // 5) Central perforated stainless steel tea infuser tube!
    const infHalf = 11.5;
    for (let y = lidY + 10; y <= baseTop - 8; y++) {
      for (let x = Math.round(cx - infHalf); x <= Math.round(cx + infHalf); x++) {
        const u = (x - cx) / infHalf;
        const idx = y * N + x;
        let lv = 0.46 - 0.24 * u + 0.28 * Math.exp(-Math.pow((u + 0.42) / 0.28, 2));
        if (y < lidY + 18 || y > baseTop - 13) lv -= 0.08;
        let col = pick(STEEL, lv, x, y, 0.35);
        // If submerged in tea, tint steel warmly with glowing amber reflections!
        if (y >= teaTop) col = blendCol(col, pick(TEA, 0.52 - Math.abs(u) * 0.25, x, y, 0.3), 0.32);
        // Crisp perforated filter micro-hole grid revealing dark steeped leaves inside!
        if (y > teaTop + 4 && y < baseTop - 16 && Math.abs(u) < 0.78) {
          if ((y % 5) === 0 && ((x - cx + 20) % 4) === 0) {
            col = pick(TEA, 0.14, x, y, 0.2);
          }
        }
        part[idx] = col;
        tag[idx] = 2;
      }
    }

    // 6) Dancing floating tea leaves swirling smoothly around the infuser tube!
    for (let i = 0; i < 12; i++) {
      const lp = ((t / PERIOD) + i * 0.083) % 1;
      const side = (i & 1) ? 1 : -1;
      const lx = Math.round(cx + side * (17 + Math.sin(lp * Math.PI * 2 + i * 1.4) * 11));
      const ly = Math.round(baseTop - 10 - (0.5 - 0.5 * Math.cos(lp * Math.PI * 2)) * 42);
      if (ly > teaTop + 3 && ly < baseTop - 3 && Math.abs(lx - cx) < potHalfW(ly) - 5) {
        part[ly * N + lx] = LEAF_COL[i % 3];
        part[ly * N + (lx + 1)] = LEAF_COL[(i + 1) % 3];
        if (i % 3 === 0) part[(ly - 1) * N + lx] = LEAF_COL[2];
      }
    }

    // 7) Rising streams of crisp boiling micro-bubbles from heating bottom ring!
    for (let i = 0; i < 14; i++) {
      const bp = ((t / PERIOD) + i * 0.071) % 1;
      const side = (i % 2 === 0) ? -1 : 1;
      const spread = 14 + (i % 5) * 4.5;
      const bx = Math.round(cx + side * spread + Math.sin(bp * Math.PI * 4 + i) * 2.5);
      const by = Math.round(baseTop - 4 - bp * 54);
      if (by > teaTop + 1 && Math.abs(bx - cx) < potHalfW(by) - 4) {
        part[by * N + bx] = hex("#fffce0");
        if (i % 3 === 0) {
          part[(by - 1) * N + bx] = hex("#ffeb99");
          part[by * N + (bx + 1)] = hex("#ffeb99");
        }
      }
    }

    // 8) Crisp curved borosilicate glass glossy reflection streaks drawn OVER tea!
    for (let y = lidY + 14; y <= baseTop - 6; y++) {
      const hw = potHalfW(y);
      const sx1 = Math.round(cx - hw * 0.66);
      for (let w = 0; w < 4; w++) {
        const px = sx1 + w;
        if (tag[y * N + px] === 2) {
          part[y * N + px] = blendCol(part[y * N + px], hex("#ffffff"), w === 1 || w === 2 ? 0.72 : 0.34);
        }
      }
      const sx2 = Math.round(cx + hw * 0.72);
      if (tag[y * N + sx2] === 2) {
        part[y * N + sx2] = blendCol(part[y * N + sx2], hex("#dff4ff"), 0.56);
      }
    }

    // 9) Matte charcoal-slate domed lid + round top finial knob!
    for (let y = lidY - 6; y <= lidY + 12; y++) {
      const v = (y - (lidY - 6)) / 18;
      const hw = y < lidY + 2 ? 26 + v * 12 : 38;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let lv = 0.54 - 0.28 * u - 0.24 * v;
        if (y >= lidY + 8) {
          part[y * N + x] = pick(STEEL, 0.72 - 0.36 * u, x, y, 0.3);
        } else {
          if (v < 0.28 && u < 0.2) lv += 0.24;
          part[y * N + x] = pick(BODY, lv, x, y, 0.38);
        }
        tag[y * N + x] = 1;
      }
    }
    // Top finial knob on lid
    for (let dy = -6; dy <= 5; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        if ((dx / 9) ** 2 + (dy / 5.5) ** 2 <= 1) {
          const u = dx / 9, v = dy / 5.5;
          part[(lidY - 10 + dy) * N + (cx + dx)] = pick(BODY, 0.52 - 0.32 * u - 0.34 * v, cx + dx, lidY - 10 + dy, 0.35);
          tag[(lidY - 10 + dy) * N + (cx + dx)] = 1;
        }
      }
    }

    // 10) Brushed stainless steel heater collar + matte charcoal electric power base!
    for (let y = baseTop; y <= baseBot; y++) {
      const v = (y - baseTop) / (baseBot - baseTop);
      const hw = 43 + v * 5.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let col;
        if (v < 0.30) {
          col = pick(STEEL, 0.68 - 0.38 * u + 0.16 * Math.exp(-Math.pow((u + 0.4) / 0.26, 2)), x, y, 0.35);
        } else {
          let lv = 0.36 - 0.20 * u - 0.18 * v;
          if (v > 0.85) lv -= 0.12;
          col = pick(BODY, lv, x, y, 0.38);
        }
        part[y * N + x] = col;
        tag[y * N + x] = 1;
      }
    }
    // Glowing tiny warm red/amber power LED indicator pulsing subtly on base front!
    const ledPulse = 0.6 + 0.4 * Math.sin(ph * 2);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.5) {
          part[(baseTop + 11 + dy) * N + (cx + 26 + dx)] = dx === 0 && dy === 0 ? hex("#fff0b8") : blendCol(LED_ON, hex("#ff9e42"), ledPulse * 0.45);
        }
      }
    }

    // 11) Selective crisp dark outline
    out.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tag[i]) { out[i] = part[i]; continue; }
        const nTag = tag[i - 1] || tag[i + 1] || tag[i - N] || tag[i + N];
        if (nTag) {
          out[i] = nTag === 3 ? hex("#6c7899") : OUT_DK;
        }
      }
    }
  }

  return function(frame = 0) {
    renderKettle(((frame % PERIOD) + PERIOD) % PERIOD);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_tea_kettle_brew_hi;
},
function(){
const moss_temple_rain_garden_hi = (() => {
  // 雨に濡れる苔庭と小さな濡れ縁　12fps・24コマ
  const N = 164;
  const PERIOD = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) * (1 / 4294967296);
  }
  // Fast precomputed 64x64 tiled smooth noise table (5x faster init!)
  const NT = 64;
  const noiseTbl = new Float32Array(NT * NT);
  for (let y = 0; y < NT; y++) {
    for (let x = 0; x < NT; x++) noiseTbl[y * NT + x] = hash2(x, y);
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi & 63, x1 = (xi + 1) & 63;
    const y0 = (yi & 63) * NT, y1 = ((yi + 1) & 63) * NT;
    const a = noiseTbl[y0 + x0], b = noiseTbl[y0 + x1];
    const c = noiseTbl[y1 + x0], d = noiseTbl[y1 + x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }
  function blendCol(c0, c1, k) {
    const r = Math.round((c0 & 255) + ((c1 & 255) - (c0 & 255)) * k);
    const g = Math.round(((c0 >> 8) & 255) + (((c1 >> 8) & 255) - ((c0 >> 8) & 255)) * k);
    const b = Math.round(((c0 >> 16) & 255) + (((c1 >> 16) & 255) - ((c0 >> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }

  // Kyoto Zen rainy moss & cedar palette ramps
  const FOREST = R("#071816", "#0d2621", "#16382d", "#214c3b", "#2e6348");
  const BAMBOO = R("#0f2b20", "#1a422b", "#295e37", "#3d7c44", "#599b52", "#82bd66");
  const MOSS = R(
    "#0c2419", "#143823", "#1e4e2b", "#2b6932", "#3e8539",
    "#57a343", "#76c052", "#9dd96c", "#c8eb91"
  );
  const STONE = R("#1d242e", "#2d3745", "#435061", "#5c6c80", "#7b8ca1", "#a2b4c7", "#cedbe8");
  const WOOD = R("#1b100b", "#2e1a11", "#472919", "#633b23", "#825232", "#a36d45");
  const PUDDLE = R("#0e1c2b", "#183045", "#274a66", "#3d6b8c", "#6ea0bd", "#bce3f5");
  const GLOW = R("#8f3e0b", "#d17316", "#f5a828", "#ffd452", "#fff6bd");
  const RAIN_HI = hex("#ccefff");
  const RAIN_MD = hex("#7eb5d6");
  const BORDER_WD = hex("#261712");
  const BORDER_HI = hex("#4f3326");

  // Rounded-rect diorama frame with 14px transparent margin on ALL sides (136x136 -> 83%!)
  const fMin = 14, fMax = 150, fRad = 22;
  const insideMask = new Uint8Array(N * N);
  const baseBuf = new Uint32Array(N * N);
  const frameBuf = new Uint32Array(N * N);

  function roundedRectDist(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  for (let y = fMin - 4; y <= fMax + 4; y++) {
    for (let x = fMin - 4; x <= fMax + 4; x++) {
      const d = roundedRectDist(x, y, fMin + 2, fMin + 2, fMax - 2, fMax - 2, fRad);
      const idx = y * N + x;
      if (d <= 0) insideMask[idx] = 1;
      else if (d <= 3.5) {
        // Beveled dark cedar/mossy diorama border frame!
        const topLeft = x + y < 164;
        frameBuf[idx] = d < 1.3 ? (topLeft ? BORDER_HI : BORDER_WD) : hex("#170f0e");
      }
    }
  }

  // Precompute static richly layered Kyoto moss temple garden scene!
  const bambooCols = [
    { x: 28, w: 6.5, s: 0.2 }, { x: 46, w: 5.5, s: 0.45 }, { x: 64, w: 7.5, s: 0.72 },
    { x: 92, w: 5.2, s: 0.35 }, { x: 112, w: 6.2, s: 0.6 }, { x: 132, w: 4.8, s: 0.15 }
  ];
  const steppingStones = [
    { cx: 52, cy: 96, rx: 14, ry: 6.5 },
    { cx: 80, cy: 84, rx: 12, ry: 5.5 },
    { cx: 100, cy: 98, rx: 16, ry: 7.2 },
    { cx: 70, cy: 112, rx: 15, ry: 6.8 }
  ];
  const lanX = 114, lanY = 66;

  for (let y = fMin; y <= fMax; y++) {
    for (let x = fMin; x <= fMax; x++) {
      const idx = y * N + x;
      if (!insideMask[idx]) continue;

      const u = (x - fMin) / (fMax - fMin);
      const v = (y - fMin) / (fMax - fMin);

      // 1) Misty rainy temple bamboo backdrop (deep emerald jade fog)
      let bgLv = 0.25 + 0.55 * (1 - v) + smoothNoise(x * 0.06, y * 0.06) * 0.18;
      let col = pick(FOREST, bgLv, x, y, 0.5);

      // Vertical bamboo grove stalks with crisp node rings!
      for (const b of bambooCols) {
        const dx = x - (b.x + Math.sin(y * 0.02 + b.s * 6) * 2.2);
        if (Math.abs(dx) <= b.w) {
          const bu = dx / b.w;
          const node = Math.abs(((y + b.s * 40) % 24) - 12) < 1.3;
          let lv = 0.42 - 0.34 * bu + 0.28 * Math.exp(-Math.pow((bu + 0.4) / 0.3, 2)) - v * 0.22;
          if (node) lv -= 0.28;
          col = pick(BAMBOO, lv, x, y, 0.45);
        }
      }
      // Feathery hanging bamboo leaf sprays along top third
      if (v < 0.40) {
        const nL = smoothNoise(x * 0.14 + y * 0.08, y * 0.12 - x * 0.04);
        if (nL > 0.60 - (0.36 - v) * 0.5) {
          col = pick(MOSS, 0.20 + nL * 0.48 - v * 0.35, x, y, 0.5);
        }
      }

      // 2) Rolling velvety moss garden mounds!
      const mound1 = 56 + Math.sin(u * Math.PI * 1.4 - 0.3) * 14 + Math.cos(u * Math.PI * 3.0) * 4;
      const mound2 = 76 + Math.sin(u * Math.PI * 1.9 + 1.2) * 10;
      const mound3 = 96 + Math.sin(u * Math.PI * 1.2 + 0.6) * 9;
      if (y >= mound1) {
        const n1 = smoothNoise(x * 0.11, y * 0.14);
        const n2 = hash2(x, y);
        const ridge1 = Math.exp(-Math.pow((y - mound1) / 8, 2));
        const ridge2 = Math.exp(-Math.pow((y - mound2) / 9, 2));
        const ridge3 = Math.exp(-Math.pow((y - mound3) / 10, 2));
        let lv = 0.22 + 0.38 * n1 + 0.24 * Math.max(ridge1, ridge2 * 0.85, ridge3 * 0.72);
        // Subtle moss tuft stippling clusters!
        if (n2 > 0.72 && n1 > 0.45) lv += 0.18;
        if (n2 < 0.18) lv -= 0.14;
        // Shadow trough behind foreground mounds
        if (y > mound2 - 5 && y < mound2) lv -= 0.20;
        if (y > mound3 - 6 && y < mound3) lv -= 0.22;
        col = pick(MOSS, lv, x, y, 0.55);
      }

      // 3) Quiet wet garden rain puddle / stone basin edge bottom-left!
      const pdDist = Math.hypot((x - 42) / 28, (y - 128) / 13);
      if (pdDist < 1.0) {
        let lv = 0.26 + 0.35 * (1 - pdDist) + smoothNoise(x * 0.16, y * 0.24) * 0.12;
        if (pdDist > 0.82) col = pick(STONE, 0.28 + (1 - pdDist) * 1.8, x, y, 0.4);
        else col = pick(PUDDLE, lv, x, y, 0.42);
      }

      // 4) Smooth wet river-slate stepping stones curving through the moss!
      for (const st of steppingStones) {
        const dx = (x - st.cx) / st.rx, dy = (y - st.cy) / st.ry;
        const d = dx * dx + dy * dy;
        if (d <= 1.24 && d > 1.0 && dy > 0) {
          // Soft dark wet ambient occlusion rim nestled in moss
          col = blendCol(col, hex("#0a1a12"), 0.55);
        } else if (d <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - d));
          let lv = 0.36 + 0.50 * Math.max(0, -0.35 * dx - 0.65 * dy + 0.65 * z);
          lv += (hash2(x, y) - 0.5) * 0.08;
          if (d > 0.78 && dy > 0.1) lv -= 0.24; // thick wet stone side skirt
          col = pick(STONE, lv, x, y, 0.45);
        }
      }

      // 5) Weathered Kyoto stone toro lantern (石灯籠) glowing warmly on right bank!
      const lx = x - lanX, ly = y - lanY;
      // Lantern base pedestal
      if (ly >= 14 && ly <= 25 && Math.abs(lx) <= 4.5 + (ly - 14) * 0.25) {
        col = pick(STONE, 0.44 - lx * 0.05 + (hash2(x, y) - 0.5) * 0.08, x, y, 0.4);
      }
      // Middle platform ledge
      if (ly >= 9 && ly <= 14 && Math.abs(lx) <= 8.5) {
        col = pick(STONE, 0.56 - (ly - 9) * 0.06 - lx * 0.04, x, y, 0.35);
      }
      // Glowing firebox lantern chamber!
      if (ly >= -1 && ly <= 9 && Math.abs(lx) <= 6.5) {
        if (Math.abs(lx) < 3.5 && ly >= 1 && ly <= 7) {
          col = pick(GLOW, 0.85 - Math.hypot(lx, ly - 4) * 0.16, x, y, 0.3);
        } else {
          col = pick(STONE, 0.38 - lx * 0.06, x, y, 0.35);
        }
      }
      // Iconic curved pagoda roof cap with mossy crest!
      if (ly >= -11 && ly <= -1) {
        const k = (ly + 11) / 10;
        const hw = 1.5 + k * 12.0;
        if (Math.abs(lx) <= hw) {
          let lv = 0.62 - 0.36 * k - (lx / hw) * 0.20;
          if (k < 0.35 && hash2(x, y) > 0.48) col = pick(MOSS, 0.55 - k, x, y, 0.4);
          else col = pick(STONE, lv, x, y, 0.4);
        }
      }

      // Soft warm golden light wash cast onto nearby wet moss around the lantern!
      const glDist = Math.hypot(x - lanX, y - (lanY + 4));
      if (glDist < 28 && glDist > 7 && y > mound1) {
        const f = Math.pow(1 - glDist / 28, 2) * 0.32;
        col = blendCol(col, hex("#ffd66b"), f);
      }

      // 6) Wet dark cedar engawa (濡れ縁) veranda deck planks in bottom-right corner!
      if (x >= 72 && y >= 118) {
        const pxEdge = (y - 118) * -1.15 + 94;
        if (x >= pxEdge) {
          const plank = Math.floor((y - 118) / 8);
          const pyMod = (y - 118) % 8;
          let lv = 0.48 - ((y - 118) / 36) * 0.22 + Math.sin(x * 0.28 + plank * 2) * 0.05;
          // Wet glossy rainwater reflection sheen along engawa planks!
          lv += Math.exp(-Math.pow((x - 122) / 18, 2)) * 0.20;
          if (pyMod === 0) lv = 0.06; // crisp dark plank seam gap!
          if (pyMod === 1) lv += 0.16; // wet plank bevel highlight!
          // Front deck drop-beam edge lip
          if (x < pxEdge + 5) lv = 0.20;
          col = pick(WOOD, lv, x, y, 0.42);
        }
      }

      baseBuf[idx] = col;
    }
  }

  // Deterministic raindrop streaks & puddle ripples!
  const drops = [];
  for (let i = 0; i < 34; i++) {
    drops.push({
      x0: fMin + 6 + ((i * 31 + 11) % (fMax - fMin - 12)),
      y0: fMin + ((i * 37 + 7) % (fMax - fMin)),
      len: 8 + (i % 4) * 3,
      phase: (i * 0.145) % 1
    });
  }
  const ripples = [
    { cx: 42, cy: 128, rx: 10, ry: 4.5, ph: 0.0 },
    { cx: 52, cy: 96, rx: 8, ry: 3.4, ph: 0.35 },
    { cx: 100, cy: 98, rx: 9, ry: 4.0, ph: 0.68 },
    { cx: 118, cy: 132, rx: 8.5, ry: 3.6, ph: 0.22 }
  ];

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const ph = t / PERIOD;
    out.set(frameBuf);
    for (let i = 0; i < N * N; i++) {
      if (insideMask[i]) out[i] = baseBuf[i];
    }

    // 1) Gentle warm candle flicker glowing inside the stone toro lantern!
    const flicker = 0.72 + 0.28 * Math.sin(ph * Math.PI * 4) * Math.cos(ph * Math.PI * 2);
    for (let dy = 1; dy <= 7; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const px = lanX + dx, py = lanY + dy;
        const lv = clamp(flicker * (0.98 - Math.hypot(dx, dy - 4) * 0.16), 0.3, 1);
        out[py * N + px] = pick(GLOW, lv, px, py, 0.25);
      }
    }

    // 2) Expanding glistening silver-aqua water ripple rings!
    for (const rp of ripples) {
      const k = (ph + rp.ph) % 1;
      const rScale = 0.25 + k * 0.95;
      const rx = rp.rx * rScale, ry = rp.ry * rScale;
      const steps = Math.ceil(rx * 6);
      const bright = k < 0.55 ? RAIN_HI : RAIN_MD;
      for (let s = 0; s < steps; s++) {
        const a = (s / steps) * Math.PI * 2;
        const px = Math.round(rp.cx + Math.cos(a) * rx);
        const py = Math.round(rp.cy + Math.sin(a) * ry);
        if (px > fMin && px < fMax && py > fMin && py < fMax && insideMask[py * N + px]) {
          out[py * N + px] = k > 0.80 ? blendCol(baseBuf[py * N + px], bright, 0.5) : bright;
        }
      }
    }

    // 3) Crisp diagonal falling rain streaks strictly clipped inside the diorama!
    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      const u = (ph + d.phase) % 1;
      const headY = fMin + u * (fMax - fMin + 14) - 6;
      const headX = d.x0 - u * 26;
      for (let s = 0; s < d.len; s++) {
        const px = Math.round(headX + s * 0.26);
        const py = Math.round(headY - s);
        if (px < fMin || px > fMax || py < fMin || py > fMax) continue;
        const idx = py * N + px;
        if (!insideMask[idx]) continue;
        const col = s < 3 ? RAIN_HI : (s < d.len * 0.65 ? RAIN_MD : blendCol(out[idx], RAIN_MD, 0.48));
        out[idx] = col;
      }
    }

    // 4) Soft diagonal glassy drizzle mist sheen glint on lower puddle!
    const spX = 36 + Math.round(Math.sin(ph * Math.PI * 2) * 8);
    if (insideMask[128 * N + spX]) out[128 * N + spX] = hex("#ffffff");

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moss_temple_rain_garden_hi;
},
function(){
const curled_goat_ears_hi = (() => {
  // ふわふわ横向きのヤギ耳　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Silky cream-oatmeal fluffy goat fur ramp
  const FUR = R(
    "#5c453a", "#7c6050", "#a1836f", "#c4a790", "#dfc6b0",
    "#f0ddca", "#f8eee2", "#fffaf2"
  );
  // Warm rosy-blush inner ear hollow ramp
  const PINK = R("#7a3e42", "#a3585a", "#c97b77", "#e3a198", "#f4c2b8", "#fce0d9");
  // Cute ridged chestnut-taupe goat horns
  const HORN = R("#2e2018", "#473326", "#664b39", "#876750", "#ab8a70", "#cdb198");
  const OUT_FR = hex("#453228");

  const part = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N); // 1=fur/crown, 2=ear, 3=horn

  function drawHorn(bx, by, side) {
    // side: -1 left horn, +1 right horn
    for (let s = 0; s <= 28; s++) {
      const k = s / 28;
      // Graceful curved sweep upward & slightly outward!
      const hx = bx + side * (k * 10.5 + k * k * 4.5);
      const hy = by - k * 25 + k * k * 3.5;
      const rad = 6.2 * (1 - k * 0.72) + 0.9;
      for (let dy = -Math.ceil(rad) - 1; dy <= Math.ceil(rad) + 1; dy++) {
        for (let dx = -Math.ceil(rad) - 1; dx <= Math.ceil(rad) + 1; dx++) {
          if (dx * dx + dy * dy > rad * rad) continue;
          const px = Math.round(hx + dx), py = Math.round(hy + dy);
          if (px < 4 || py < 4 || px >= N - 4 || py >= N - 4) continue;
          const u = dx / rad;
          // Keratin growth ridge bands wrapped around curved horn!
          const ridge = Math.sin(k * Math.PI * 10.5) * 0.14;
          let lv = 0.56 - 0.34 * u * (side === 1 ? 1 : 0.7) + ridge - k * 0.12;
          if (u < -0.3) lv += 0.18;
          if (k < 0.14) lv -= 0.20; // AO tucked into fluffy crown hair
          part[py * N + px] = pick(HORN, lv, px, py, 0.42);
          tag[py * N + px] = 3;
        }
      }
    }
  }

  function drawEar(pivotX, pivotY, side, flickAng) {
    // side: -1 left ear extending LEFT, +1 right ear extending RIGHT!
    // Base angle slightly arched sideways-down/horizontal like classic cute goat ears
    const baseAng = side === -1 ? (Math.PI - 0.08 + flickAng) : (0.08 - flickAng);
    const ca = Math.cos(baseAng), sa = Math.sin(baseAng);
    const nx = -sa, ny = ca;
    const len = 52;
    const minX = Math.max(4, Math.floor(pivotX - 66));
    const maxX = Math.min(N - 5, Math.ceil(pivotX + 66));
    const minY = Math.max(4, Math.floor(pivotY - 40));
    const maxY = Math.min(N - 5, Math.ceil(pivotY + 42));

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - pivotX, dy = y - pivotY;
        const s = dx * ca + dy * sa;
        if (s < -4 || s > len) continue;
        const u = clamp(s / len, 0, 1);
        // Gentle graceful curled tip drooping slightly upward at the very outer end!
        const curl = -side * (-4.5 * u * u + 8.5 * Math.pow(u, 3.2)) * -1;
        const w = (dx * nx + dy * ny) - curl * side;
        // Soft tapered leaf-paddle ear silhouette with slightly scalloped fluffy rim!
        const env = Math.sin(Math.pow(u, 0.62) * Math.PI);
        const fluffEdge = 1 + 0.08 * Math.sin(u * 22 + (side === 1 ? 1 : 0));
        const halfW = 19.5 * env * fluffEdge + 2.5 * (1 - u);
        if (Math.abs(w) > halfW) continue;

        const wn = w / Math.max(1, halfW);
        // Vertical world orientation (+1 bottom, -1 top)
        const upFactor = (ny * (w >= 0 ? 1 : -1)) * (side === -1 ? 1 : -1);
        const idx = y * N + x;

        // Soft curved inner ear rosy-peach hollow opening!
        const innerEnv = u > 0.10 && u < 0.84 && Math.abs(wn + (side === -1 ? -0.10 : 0.10)) < 0.62 && ((side === -1 ? -wn : wn) > -0.45);
        const innerD = Math.hypot((u - 0.46) / 0.36, (wn - (side === -1 ? 0.08 : -0.08)) / 0.52);

        // Directional silky fur strokes running outward along ear length!
        const furStroke = smoothNoise(u * 11, wn * 4.5 + side * 3) * 0.16;
        const fineFur = (hash2(x, y) - 0.5) * 0.05;

        if (innerD < 1.0 && innerEnv && !(u < 0.25 && Math.sin(wn * 18) > 0.35)) {
          // Plush warm rosy-peach inner ear hollow!
          let lv = 0.26 + 0.56 * (1 - innerD * 0.65) + (wn < 0 ? -0.14 : 0.16) * (side === -1 ? -1 : 1) + furStroke * 0.5;
          // Soft curled inner cartilage ear ridge fold!
          if (Math.abs(innerD - 0.56) < 0.12 && u > 0.32 && u < 0.72) lv -= 0.16;
          // Soft pale pink-white fuzzy down hairs near ear opening
          if (u < 0.32 && furStroke > 0.11) {
            part[idx] = pick(FUR, 0.76 + fineFur, x, y, 0.4);
          } else {
            part[idx] = pick(PINK, lv, x, y, 0.48);
          }
          tag[idx] = 2;
        } else {
          // Outer cream plush fur ear rim & curled fluffy edges!
          let lv = 0.64 + 0.20 * (1 - u * 0.35) + furStroke + fineFur;
          // Upper edge bright sunlit rim, lower edge soft warm taupe shadow!
          const worldY = (dy) / 19;
          lv -= worldY * 0.28;
          // Dark AO shadow tucked beneath curled ear fold
          if (Math.abs(wn) > 0.78 && worldY > 0.15) lv -= 0.20;
          if (u > 0.85) lv += 0.08; // light silky ear tip!
          part[idx] = pick(FUR, lv, x, y, 0.48);
          tag[idx] = 2;
        }
      }
    }
  }

  // Precompute static fluffy crown tuft, cheek locks, and ridged horns ONCE at init!
  const crownPart = new Uint32Array(N * N);
  const crownTag = new Uint8Array(N * N);

  function buildStaticCrown() {
    part.fill(0);
    tag.fill(0);
    drawHorn(69, 64, -1);
    drawHorn(95, 64, 1);

    const cx = 82, cy = 88;
    for (let y = 58; y <= 116; y++) {
      for (let x = 50; x <= 114; x++) {
        const dx = (x - cx) / 28;
        const dy = (y - cy) / 25;
        const ang = Math.atan2(dy, dx);
        const tuft = 1 + 0.10 * Math.cos(ang * 7) * (dy < 0.2 ? 1 : 0.4);
        const d = dx * dx + dy * dy;
        if (d > tuft * tuft) continue;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(1, d / (tuft * tuft))));
        const fur = smoothNoise(x * 0.18, y * 0.14) * 0.16;
        let lv = 0.42 + 0.48 * Math.max(0, -0.35 * dx - 0.55 * dy + 0.72 * z) + fur;
        if (dy < -0.45 && Math.abs(dx) < 0.45) lv += 0.14;
        if (dy > 0.65) lv -= 0.16;
        part[y * N + x] = pick(FUR, lv, x, y, 0.48);
        tag[y * N + x] = 1;
      }
    }
    const locks = [
      [82, 67, -2, 8], [76, 69, -4, 7], [88, 69, 4, 7],
      [64, 82, -5, 5], [100, 82, 5, 5]
    ];
    for (const [lx, ly, dirX, lLen] of locks) {
      for (let s = 0; s <= lLen; s++) {
        const k = s / lLen;
        const hw = 4.2 * (1 - k * 0.75);
        for (let wx = -Math.ceil(hw); wx <= Math.ceil(hw); wx++) {
          const px = Math.round(lx + dirX * k * 0.6 + wx);
          const py = Math.round(ly + s);
          part[py * N + px] = pick(FUR, 0.86 - k * 0.24 - Math.abs(wx) * 0.04, px, py, 0.4);
          tag[py * N + px] = 1;
        }
      }
    }
    crownPart.set(part);
    crownTag.set(tag);
  }
  buildStaticCrown();

  function renderEars(t) {
    part.fill(0);
    tag.fill(0);
    const ph = (t / PERIOD) * Math.PI * 2;
    const flickL = Math.max(0, Math.sin(ph)) ** 2 * 0.16 + Math.sin(ph * 2) * 0.03;
    const flickR = Math.max(0, Math.sin(ph + Math.PI)) ** 2 * 0.16 + Math.sin(ph * 2 + 1) * 0.03;

    // Only dynamically rasterize left/right animated ear zones!
    drawEar(66, 86, -1, flickL);
    drawEar(98, 86, 1, flickR);

    // Stamp precomputed crown & horns cleanly on top!
    for (let y = 34; y < 120; y++) {
      const row = y * N;
      for (let x = 50; x < 116; x++) {
        const i = row + x;
        if (crownTag[i]) {
          part[i] = crownPart[i];
          tag[i] = crownTag[i];
        }
      }
    }

    // Selective crisp warm-brown outline inside tight bounding box (fast <0.7ms!)
    out.fill(0);
    for (let y = 32; y < 124; y++) {
      const row = y * N;
      for (let x = 8; x < 156; x++) {
        const i = row + x;
        if (tag[i]) { out[i] = part[i]; continue; }
        if (tag[i - 1] || tag[i + 1] || tag[i - N] || tag[i + N]) {
          out[i] = OUT_FR;
        }
      }
    }
    for (let y = 92; y < 124; y++) {
      const row = y * N;
      for (let x = 12; x < 152; x++) {
        const i = row + x;
        if (!out[i] && tag[i - N] && !tag[i + N]) out[i] = OUT_FR;
      }
    }
  }

  return function(frame = 0) {
    renderEars(((frame % PERIOD) + PERIOD) % PERIOD);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return curled_goat_ears_hi;
},
function(){
const woven_wheat_harvest_knot_hi = (() => {
  // 黄金の麦穂で編んだ収穫の飾り　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Glossy sunlit golden wheat grain & braided straw ramp
  const WHEAT = R(
    "#3b2007", "#5c330b", "#854e12", "#b06e19", "#d69024",
    "#f0b237", "#ffd258", "#ffea88", "#fff7c4"
  );
  // Crimson satin holiday harvest ribbon ramp!
  const RED = R(
    "#360711", "#5c0d1d", "#87182a", "#b52a3b", "#db434f",
    "#f56c6e", "#ff9d98", "#ffd4cc"
  );
  const OUT_WH = hex("#3a2008");
  const OUT_RD = hex("#380812");

  // Precompute static braided golden wheat wreath ring & lower fan of wheat stalks!
  const baseBuf = new Uint32Array(N * N);
  const baseTag = new Uint8Array(N * N);
  const kernelGlow = new Float32Array(N * N); // position phase for traveling shimmer!

  function drawKernel(cx, cy, ang, len, wid, litBias, phase) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const rad = Math.ceil(Math.max(len, wid)) + 2;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const s = dx * ca + dy * sa;
        const w = dx * nx + dy * ny;
        const u = s / len;
        if (Math.abs(u) > 1.0) continue;
        // Plump teardrop wheat berry contour!
        const half = wid * Math.sqrt(Math.max(0, 1 - u * u)) * (0.85 + 0.15 * u);
        if (Math.abs(w) > half) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        if (px < 4 || py < 4 || px >= N - 4 || py >= N - 4) continue;
        const wn = w / Math.max(0.5, half);
        const z = Math.sqrt(Math.max(0, 1 - wn * wn));
        let lv = 0.24 + 0.62 * z * (0.72 + 0.28 * (1 - Math.abs(u))) + litBias;
        // Crisp dark husk crease edge wrapping individual wheat berry
        if (Math.abs(wn) > 0.78 || u < -0.78) lv -= 0.28;
        // Glossy top-left grain highlight
        if (wn < -0.1 && wn > -0.6 && Math.abs(u) < 0.55) lv += 0.18;
        const idx = py * N + px;
        baseBuf[idx] = pick(WHEAT, lv, px, py, 0.35);
        baseTag[idx] = 1;
        kernelGlow[idx] = phase;
      }
    }
  }

  function drawAwn(x0, y0, ang, len) {
    const steps = Math.ceil(len);
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const px = Math.round(x0 + Math.cos(ang) * len * k);
      const py = Math.round(y0 + Math.sin(ang) * len * k);
      if (px < 5 || py < 5 || px >= N - 5 || py >= N - 5) continue;
      const idx = py * N + px;
      if (baseTag[idx] === 0) {
        baseBuf[idx] = pick(WHEAT, 0.68 - k * 0.25, px, py, 0.3);
        baseTag[idx] = 2; // thin wispy awn
        kernelGlow[idx] = (px + py) * 0.005;
      }
    }
  }

  // 1) LOWER SPREAD FAN OF GOLDEN WHEAT EARS & STEMS (y 82..148)
  const numFan = 9;
  for (let i = 0; i < numFan; i++) {
    const fn = (i / (numFan - 1)) * 2 - 1; // -1 left .. +1 right
    const ang = Math.PI * 0.5 + fn * 0.44;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const sx = 82 + fn * 6.5, sy = 86;
    const stalkLen = 54 - Math.abs(fn) * 6.5;

    // Straight golden straw stem emerging from ribbon waist
    for (let s = 0; s < stalkLen * 0.55; s++) {
      const px = Math.round(sx + ca * s), py = Math.round(sy + sa * s);
      for (let w = -2; w <= 2; w++) {
        const xx = Math.round(px - sa * w), yy = Math.round(py + ca * w);
        baseBuf[yy * N + xx] = pick(WHEAT, 0.58 - w * 0.14 - Math.abs(fn) * 0.10, xx, yy, 0.35);
        baseTag[yy * N + xx] = 1;
      }
    }
    // Fine spiky wheat whisker awns radiating below fan tips
    const tipX = sx + ca * (stalkLen + 4), tipY = sy + sa * (stalkLen + 4);
    drawAwn(tipX, tipY, ang, 7 + (i & 1) * 3);
    drawAwn(tipX - sa * 3, tipY + ca * 3, ang - 0.12, 6);

    // Paired overlapping golden wheat berries along lower head!
    for (let r = 0; r < 6; r++) {
      const dist = 16 + r * 6.2;
      const hx = sx + ca * dist, hy = sy + sa * dist;
      const lit = -fn * 0.12 + (r / 6) * 0.12;
      const ph = (r * 0.12 + (i / numFan) * 0.4) % 1;
      drawKernel(hx - sa * 3.6, hy + ca * 3.6, ang - 0.38, 5.2, 2.7, lit, ph);
      drawKernel(hx + sa * 3.6, hy - ca * 3.6, ang + 0.38, 5.2, 2.7, lit - 0.08, ph);
    }
  }

  // 2) UPPER WOVEN CIRCULAR WHEAT WREATH RING!
  const wx = 82, wy = 56, wr = 29;
  // First lay down dark braided straw core under-layer for deep warm dimension
  for (let y = wy - 44; y <= wy + 44; y++) {
    for (let x = wx - 44; x <= wx + 44; x++) {
      const d = Math.hypot(x - wx, y - wy);
      if (d < 17 || d > 40) continue;
      const ringN = (d - 28.5) / 11.5;
      const ang = Math.atan2(y - wy, x - wx);
      const twist = Math.sin(ang * 14 + ringN * 4.5);
      let lv = 0.28 + 0.28 * (1 - ringN * ringN) + twist * 0.14 - Math.sin(ang) * 0.10;
      baseBuf[y * N + x] = pick(WHEAT, lv, x, y, 0.42);
      baseTag[y * N + x] = 1;
    }
  }

  // Crisp overlapping herringbone golden wheat kernels encircling the wreath!
  const numPairs = 26;
  for (let i = 0; i < numPairs; i++) {
    const a = -Math.PI * 0.5 + (i / numPairs) * Math.PI * 2;
    const kx = wx + Math.cos(a) * wr;
    const ky = wy + Math.sin(a) * wr;
    const tang = a + Math.PI * 0.5;
    const lit = -Math.cos(a) * 0.10 - Math.sin(a) * 0.14;
    const ph = i / numPairs;

    // Fine outer wheat whisker awns radiating gracefully around halo!
    if ((i & 1) === 0) {
      drawAwn(wx + Math.cos(a) * 38, wy + Math.sin(a) * 38, a + 0.22, 8 + (i % 3) * 2.5);
    }

    // Inner & outer herringbone overlapping kernels!
    drawKernel(kx - Math.cos(a) * 5.2, ky - Math.sin(a) * 5.2, tang - 0.52, 6.2, 3.1, lit - 0.08, ph);
    drawKernel(kx + Math.cos(a) * 5.2, ky + Math.sin(a) * 5.2, tang + 0.52, 6.2, 3.1, lit + 0.06, ph);
  }

  // Crisp static outline around wheat wreath & fan
  const wheatOut = new Uint32Array(N * N);
  const animWheatIdx = [];
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (baseTag[i]) {
        if (baseTag[i] === 1) animWheatIdx.push(i);
        continue;
      }
      if (baseTag[i - 1] === 1 || baseTag[i + 1] === 1 || baseTag[i - N] === 1 || baseTag[i + N] === 1) {
        wheatOut[i] = OUT_WH;
      }
    }
  }

  // Dynamic glossy crimson satin ribbon bow + gently swaying trailing tails!
  const ribBuf = new Uint32Array(N * N);
  const ribTag = new Uint8Array(N * N);

  function drawRibbonShape(swayL, swayR) {
    ribBuf.fill(0);
    ribTag.fill(0);
    const knotX = 82, knotY = 86;

    // 1) Two graceful swallow-tail ribbons hanging over the lower wheat fan!
    for (const side of [-1, 1]) {
      const sway = side === -1 ? swayL : swayR;
      const tailLen = 44;
      for (let s = 0; s <= tailLen; s++) {
        const k = s / tailLen;
        const cx = knotX + side * (7 + k * 14) + Math.sin(k * Math.PI) * sway * 4.5 + k * sway * 5.5;
        const cy = knotY + 4 + k * 42;
        const hw = 6.2 + k * 2.8;
        for (let w = -Math.ceil(hw); w <= Math.ceil(hw); w++) {
          // Swallow-tail V-notch cut out at bottom end!
          if (k > 0.80 && Math.abs(w) < (k - 0.80) / 0.20 * hw * 0.72) continue;
          const px = Math.round(cx + w), py = Math.round(cy);
          if (px < 4 || py < 4 || px >= N - 4 || py >= N - 4) continue;
          const wn = w / hw;
          // Satin ripple lighting + soft darker edge fold!
          let lv = 0.56 - 0.24 * Math.abs(wn) + Math.sin(k * 6.5) * 0.14 - (side === 1 ? 0.08 : -0.04);
          if (Math.abs(wn) < 0.25 && k > 0.15 && k < 0.75) lv += 0.18;
          if (k < 0.16) lv -= 0.26 * (1 - k / 0.16);
          ribBuf[py * N + px] = pick(RED, lv, px, py, 0.35);
          ribTag[py * N + px] = 1;
        }
      }
    }

    // 2) Two plump pleated crimson satin bow loops!
    for (const side of [-1, 1]) {
      const sway = (side === -1 ? swayL : swayR) * 1.6;
      const lx = knotX + side * 20;
      const ly = knotY - 4 + sway;
      for (let dy = -16; dy <= 16; dy++) {
        for (let dx = -22; dx <= 22; dx++) {
          const px = Math.round(lx + dx), py = Math.round(ly + dy);
          if (px < 4 || py < 4 || px >= N - 4 || py >= N - 4) continue;
          const u = dx / 20;
          // Tapered rounded teardrop bow loop anchored into center knot!
          const toKnot = side === -1 ? (1 - u) * 0.5 : (1 + u) * 0.5;
          const hh = 12.5 * Math.sqrt(Math.max(0.08, 1 - u * u)) * (0.58 + 0.52 * toKnot);
          if (Math.abs(dy) > hh) continue;
          const vn = dy / Math.max(1, hh);
          // Hollow pleated inner fold crease pointing into knot
          const pleat = Math.exp(-Math.pow(vn / 0.28, 2)) * (1 - toKnot * 0.65);
          let lv = 0.52 - 0.26 * vn - 0.16 * (side === 1 ? u : -u) - pleat * 0.36;
          // Glossy satin highlight curves along upper & lower bow swells!
          if (vn < -0.25 && vn > -0.78 && Math.abs(u) < 0.72) lv += 0.28;
          if (vn > 0.35 && vn < 0.70 && Math.abs(u) < 0.52) lv += 0.12;
          ribBuf[py * N + px] = pick(RED, lv, px, py, 0.38);
          ribTag[py * N + px] = 1;
        }
      }
    }

    // 3) Puffed crimson satin center knot!
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = (dx / 8.5) ** 2 + (dy / 8.8) ** 2;
        if (d > 1.0) continue;
        const px = knotX + dx, py = knotY + dy;
        const z = Math.sqrt(Math.max(0, 1 - d));
        let lv = 0.26 + 0.72 * Math.max(0, -0.45 * (dx / 8.5) - 0.55 * (dy / 8.8) + 0.70 * z);
        if (Math.abs(dy) < 1.8) lv += 0.12;
        ribBuf[py * N + px] = pick(RED, lv, px, py, 0.35);
        ribTag[py * N + px] = 2;
      }
    }

    // Stamp ribbon + crisp dark-crimson outline onto canvas buffer!
    for (let y = 62; y <= 148; y++) {
      for (let x = 36; x <= 128; x++) {
        const i = y * N + x;
        if (ribTag[i]) { out[i] = ribBuf[i]; continue; }
        if (ribTag[i - 1] || ribTag[i + 1] || ribTag[i - N] || ribTag[i + N]) {
          out[i] = OUT_RD;
        }
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    const w = hex("#fffce0"), g = hex("#ffd452");
    for (let k = -r; k <= r; k++) {
      if (cx + k > 2 && cx + k < N - 3) out[cy * N + (cx + k)] = Math.abs(k) < 2 ? w : g;
      if (cy + k > 2 && cy + k < N - 3) out[(cy + k) * N + cx] = Math.abs(k) < 2 ? w : g;
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const ph = t / PERIOD;
    const ang = ph * Math.PI * 2;

    out.set(wheatOut);
    for (let i = 0; i < N * N; i++) {
      if (baseTag[i] === 2) out[i] = baseBuf[i];
    }

    // Traveling golden sunlight glint cycling gracefully around wheat wreath!
    for (let k = 0; k < animWheatIdx.length; k++) {
      const i = animWheatIdx[k];
      const d = Math.abs(((kernelGlow[i] - ph + 1.5) % 1) - 0.5);
      if (d < 0.10) {
        const boost = Math.pow(1 - d / 0.10, 1.8) * 0.28;
        const x = i % N, y = (i / N) | 0;
        const base = baseBuf[i];
        // Lift golden luminance smoothly without losing dark husk creases
        const r = Math.min(255, Math.round((base & 255) + 55 * boost));
        const g = Math.min(255, Math.round(((base >> 8) & 255) + 46 * boost));
        const b = Math.min(255, Math.round(((base >> 16) & 255) + 26 * boost));
        out[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
      } else {
        out[i] = baseBuf[i];
      }
    }

    // Gentle autumn breeze sway on crimson satin ribbon bow & trailing tails!
    drawRibbonShape(Math.sin(ang) * 0.65, Math.sin(ang - 0.6) * 0.65);

    // Subtle tiny harvest sparkles twinkling around wreath halo!
    const spks = [[58, 30, 0.18], [108, 44, 0.52], [62, 118, 0.80]];
    for (const [sx, sy, sp] of spks) {
      const d = Math.abs(((ph - sp + 1.5) % 1) - 0.5);
      if (d < 0.10) sparkle(sx, sy, Math.round((1 - d / 0.10) * 3.8));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return woven_wheat_harvest_knot_hi;
}
]);
